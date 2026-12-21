import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export function spoken(ms) {
  let seconds = Math.trunc(ms / 1000);
  let value1 = [Math.trunc(seconds / 3600), Math.trunc((seconds % 3600) / 60), seconds % 60];
  let h2 = value1[0];
  let m = value1[1];
  let s = value1[2];
  if (h2 > 0) {
    return `${h2}h ${m}m ${s}s`;
  } else {
    if (m > 0) {
      return `${m}m ${s}s`;
    } else {
      return `${s}s`;
    }
  }
}
export class Time {
  name = "";
  ms = 0;
  calls = 0;
}
export class Stats {
  host = new hostLib.Host();
  totals = Object.create(null);
  loaded = false;
  with = [];
  since = 0;
  in_call = false;
  dirty = false;
  $load() {
    if (!this.loaded) {
      this.totals = hostLib.get(this.host, "totals") ?? Object.create(null);
      this.loaded = true;
    }
  }
  $save() {
    if (this.dirty) {
      hostLib.put(this.host, "totals", this.totals);
      this.dirty = false;
    }
  }
  $accrue(now) {
    if (this.in_call && this.since > 0 && now > this.since) {
      let spent = now - this.since;
      for (const item3 of h.items(h.clone(this.with))) {
        let id = item3;
        {
          let time = h.get_mut(this.totals, id);
          if (time != null) {
            time.ms += spent;
            this.dirty = true;
          }
        }
      }
    }

    this.since = now;
  }
  $voice(now, call) {
    try {
      this.$load();
      this.$accrue(now);
      let people = h.collect(
        h.filter_map(h.iter(h.as_array(call?.["people"])), (p) => {
          try {
            return [
              h.requireValue(h.as_str(p?.["id"])),
              h.as_str(p?.["name"]) ?? "",
              h.as_bool(p?.["own"]) ?? false,
            ];
          } catch (error) {
            return h.propagate(error);
          }
        }),
      );
      let was_in = this.in_call;
      this.in_call = h.is_string(call?.["room"]) && !h.equal(h.as_str(call?.["phase"]), "joining");
      let with_ = [];
      let count = h.len(people);
      if (this.in_call && (this.host.boolean("alone") || count >= 3)) {
        for (const item5 of h.items(people)) {
          let id = item5[0];
          let name = item5[1];
          let own = item5[2];
          if (own) {
            continue;
          }

          let time = h.entry(this.totals, h.clone(id)).$or_insert_with(() => new Time());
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
      if (this.in_call && !was_in) {
        h.timers_every(60_000, "tick");
      } else {
        if (!this.in_call && was_in) {
          h.timers_cancel("tick");
        }
      }

      this.$save();
    } catch (error) {
      return h.propagate(error);
    }
  }
  $time(id) {
    return h.filter(h.get(this.totals, id), (time) => time.ms > 0);
  }
  $profile(person) {
    let id = textLib.discord_id(person) ?? person;
    this.$load();
    {
      let value6;
      let time;
      if (
        this.host.boolean("profile") &&
        ((value6 = this.$time(id)), value6 != null) &&
        ((time = value6), true)
      ) {
        let tree = uiLib.tree([uiLib.row([uiLib.icon_text("mic", spoken(time.ms))])]);
        uiLib.set_slot_for("profile.section", person, tree);
      } else {
        uiLib.clear_slot_for("profile.section", person);
      }
    }
  }
  $together(person) {
    this.$load();
    let id = textLib.discord_id(person) ?? person;
    let rows = [uiLib.row([uiLib.title("Voice Time")])];
    {
      const value7 = this.$time(id);
      if (value7 != null) {
        let time = value7;
        {
          let with_8;
          if (h.is_empty(time.name)) {
            with_8 = "them";
          } else {
            with_8 = h.replace(time.name, "*", "\\*");
          }

          rows = h.append(rows, uiLib.row([uiLib.text(spoken(time.ms))]));
          rows = h.append(
            rows,
            uiLib.row([
              uiLib.muted(
                `In calls with ${with_8}, over ${time.calls} call${(() => {
                  if (h.equal(time.calls, 1)) {
                    return "";
                  } else {
                    return "s";
                  }
                })()}`,
              ),
            ]),
          );
        }
      } else if (value7 == null) {
        rows = h.append(
          rows,
          uiLib.row([
            uiLib.empty_state(
              "clock",
              "No voice time together yet",
              "It adds up while you're in a call with them.",
            ),
          ]),
        );
      }
    }
    uiLib.dialog(uiLib.tree(rows));
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    uiLib.clear_slot("profile.section");
    return undefined;
  }
  $deactivate(_ctx) {
    this.$accrue(hostLib.now_ms());
    this.$save();
    return undefined;
  }
  $answered(ctx) {
    this.host.absorb(ctx);
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "tick")) {
      this.$load();
      this.$accrue(hostLib.now_ms());
      this.$save();
    }

    return undefined;
  }
  $event(_ctx, event) {
    if (h.equal(h.to_string(event.kind), "voice_state")) {
      let value9 = [event.at, h.clone(event.payload)];
      let at = value9[0];
      let payload = value9[1];
      this.$voice(at, payload);
    } else {
      let opened = indexLib.ProfileOpen.of(event);
      if (opened != null) {
        this.$profile(opened.person);
      }
    }

    return undefined;
  }
  $input(_ctx, input) {
    const value11 = input;
    if (
      value11?.kind === "menu" &&
      (() => {
        let action = value11.action;
        let target = value11.target;
        return h.equal(action, "together");
      })()
    ) {
      let action = value11.action;
      let target = value11.target;
      this.$together(target);
    } else {
    }
  }
  $command(_ctx, command) {
    this.$load();
    if (h.equal(command.name, "voicestats-reset")) {
      this.totals = h.clear(this.totals);
      hostLib.remove(this.host, "totals");
      return { notice: { text: "Forgot all voice time" } };
    }

    let search = (command.options["search"] ?? "").trim().toLowerCase();
    let found = h.collect(
      h.filter(h.iter(this.totals), (arg12) => {
        let id = arg12[0];
        let t = arg12[1];
        return (
          t.ms > 0 &&
          (h.is_empty(search) || h.contains(id, search) || h.contains(t.name.toLowerCase(), search))
        );
      }),
    );
    h.sort_by(found, (a, b) => h.cmp(b[1].ms, a[1].ms));
    if (h.is_empty(found)) {
      return { notice: { text: "No voice time yet" } };
    }

    let top = h.integer(h.clamp(hostLib.integer(this.host, "top"), 3, 30));
    let lines = h.collect(
      h.map(h.iter(found).take(top), (arg13) => {
        let id = arg13[0];
        let t = arg13[1];
        return `**${h.replace(t.name, "*", "\\*")}** \`${id}\`: ${spoken(t.ms)} in ${t.calls} calls`;
      }),
    );
    return { notice: { text: lines.join("\n") } };
  }
}
const plugin = new Stats();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  deactivate() {
    return { state: plugin.$deactivate({}) };
  },
  input(input) {
    plugin.$input(input, input);
  },
  command(command) {
    return plugin.$command({}, command);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
