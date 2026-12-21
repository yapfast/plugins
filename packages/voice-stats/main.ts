import { register, type Batch, type Command, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, getStored, integerSetting, putStored, removeStored } from "../../kit/host";
import { ProfileOpen } from "../../kit/index";
import { discord_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

/** `3h 20m 5s`, `45m 0s`, `20s`, as the original writes a voice time. */
export function spoken(ms: number) {
  const seconds = Math.trunc(ms / 1000);
  const entry = [Math.trunc(seconds / 3600), Math.trunc((seconds % 3600) / 60), seconds % 60] as const;
  const h2 = entry[0];
  const m = entry[1];
  const s = entry[2];
  if (h2 > 0) return `${h2}h ${m}m ${s}s`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

export class Time {
  name = "";
  ms = 0;
  calls = 0;
}

export class Stats {
  host = new Host();
  totals: Record<string, Time> = Object.create(null);
  loaded = false;

  /** Who was with you when the call last changed, and when. */
  with: string[] = [];
  since = 0;
  in_call = false;
  dirty = false;

  load() {
    if (!this.loaded) {
      this.totals = getStored(this.host, "totals") ?? Object.create(null);
      this.loaded = true;
    }
  }

  save() {
    if (this.dirty) {
      putStored(this.host, "totals", this.totals);
      this.dirty = false;
    }
  }

  /** Adds the time since the last look to everyone who was with you. */
  accrue(now: number) {
    if (this.in_call && this.since > 0 && now > this.since) {
      const spent = now - this.since;
      for (const id of h.items(h.clone(this.with))) {
        const time = h.get_mut(this.totals, id);
        if (time != null) {
          time.ms += spent;
          this.dirty = true;
        }
      }
    }
    this.since = now;
  }

  voice(now: number, call: Json) {
    try {
      this.load();
      this.accrue(now);
      const people = h.collect(
        h.filter_map(h.iter(h.as_array(h.get(call, "people"))), (p) => {
          try {
            return [h.requireValue(h.as_str(p?.id)), h.as_str(p?.name) ?? "", h.as_bool(p?.own) ?? false];
          } catch (error) {
            return h.propagate(error);
          }
        }),
      );
      const wasIn = this.in_call;
      this.in_call = h.is_string(h.get(call, "room")) && h.as_str(h.get(call, "phase")) !== "joining";
      const with_: string[] = [];
      const count = people.length;
      if (this.in_call && (this.host.boolean("alone") || count >= 3)) {
        for (const item of people) {
          const id = item[0];
          const name = item[1];
          const own = item[2];
          if (own) continue;
          const time = h.entry(this.totals, h.clone(id)).orInsertWith(() => new Time());
          if (!h.is_empty(name)) {
            time.name = h.clone(name);
          }
          if (!h.contains(this.with, id)) {
            time.calls += 1;
            this.dirty = true;
          }
          h.insert(with_, h.clone(id));
        }
      }
      this.with = with_;
      if (this.in_call && !wasIn) {
        h.timers_every(60_000, "tick");
      } else if (!this.in_call && wasIn) {
        h.timers_cancel("tick");
      }
      this.save();
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** The time spent in calls with them, when there is any. */
  time(id: string) {
    return h.filter(h.get(this.totals, id), (time) => time.ms > 0);
  }

  /** A profile opened: the time spent in calls with that person, in a line drawn for them alone; nothing when there is none yet. */
  profile(person: string) {
    const id = discord_id(person) ?? person;
    this.load();
    let entry;
    let time;
    if (this.host.boolean("profile") && ((entry = this.time(id)), entry != null) && ((time = entry), true)) {
      const tree = uiLib.tree([uiLib.row([uiLib.icon_text("mic", spoken(time.ms))])]);
      uiLib.set_slot_for("profile.section", person, tree);
    } else {
      uiLib.clear_slot_for("profile.section", person);
    }
  }

  together(person: string) {
    this.load();
    const id = discord_id(person) ?? person;
    let rows = [uiLib.row([uiLib.title("Voice Time")])];
    const timeResult = this.time(id);
    if (timeResult != null) {
      const time = timeResult;
      const with_ = h.is_empty(time.name) ? "them" : h.replace(time.name, "*", "\\*");
      rows.push(uiLib.row([uiLib.text(spoken(time.ms))]));
      rows.push(
        uiLib.row([
          uiLib.muted(`In calls with ${with_}, over ${time.calls} call${time.calls === 1 ? "" : "s"}`),
        ]),
      );
    } else {
      rows.push(
        uiLib.row([
          uiLib.empty_state(
            "clock",
            "No voice time together yet",
            "It adds up while you're in a call with them.",
          ),
        ]),
      );
    }
    uiLib.dialog(uiLib.tree(rows));
  }

  activate() {
    this.host.load(manifest);
    uiLib.clear_slot("profile.section");
  }

  deactivate() {
    this.accrue(appNowMs());
    this.save();
  }

  handleResults(ctx: Batch) {
    this.host.absorb(ctx);
  }

  handleTimer(tag: string) {
    if (tag === "tick") {
      this.load();
      this.accrue(appNowMs());
      this.save();
    }
  }

  handleEvent(event: Event) {
    if (event.kind === "voice_state") {
      const entry = [event.at, h.clone(event.payload)] as const;
      const [at, payload] = entry;
      this.voice(at, payload);
    } else {
      const opened = ProfileOpen.of(event);
      if (opened != null) {
        this.profile(opened.person);
      }
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu" && input.action === "together") {
      const target = input.target;
      this.together(target);
    }
  }

  handleCommand(command: Command) {
    this.load();
    if (command.name === "voicestats-reset") {
      this.totals = h.clear(this.totals);
      removeStored(this.host, "totals");
      return {
        notice: {
          text: "Forgot all voice time",
        },
      };
    }
    const search = (h.as_str(command.options.search) ?? "").trim().toLowerCase();
    const found = h.collect(
      h.filter(h.iter(this.totals), (item) => {
        const [id, t] = item;
        return (
          t.ms > 0 &&
          (h.is_empty(search) || h.contains(id, search) || h.contains(t.name.toLowerCase(), search))
        );
      }),
    );
    h.sort_by(found, (a, b) => h.cmp(b[1].ms, a[1].ms));
    if (found.length === 0)
      return {
        notice: {
          text: "No voice time yet",
        },
      };
    const top = Math.trunc(h.clamp(integerSetting(this.host, "top"), 3, 30));
    const lines = h.collect(
      h.map(h.iter(found).take(top), (item) => {
        const [id, t] = item;
        return `**${h.replace(t.name, "*", "\\*")}** \`${id}\`: ${spoken(t.ms)} in ${t.calls} calls`;
      }),
    );
    return {
      notice: {
        text: lines.join("\n"),
      },
    };
  }
}

const plugin = new Stats();
register({
  activate() {
    plugin.activate();
  },

  deactivate() {
    plugin.deactivate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  command(command) {
    return plugin.handleCommand(command);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
