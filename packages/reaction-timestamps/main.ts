import { register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, getStored, integerSetting, putStored } from "../../kit/host";
import { Reaction } from "../../kit/message";
import * as uiLib from "../../kit/ui";

export function bare(id: string) {
  return h.rsplit(id, ":").next() ?? id;
}

export function stamp(
  at: number,
  offsetMinutes: number,
  date: boolean,
  seconds: boolean,
  twelve: boolean,
  monthFirst: boolean,
) {
  const total = Math.trunc(Math.trunc(at / 1000)) + offsetMinutes * 60;
  const entry = [h.div_euclid(total, 86_400), h.rem_euclid(total, 86_400)] as const;
  const [days, day] = entry;
  const z = days + 719_468;
  const era = h.div_euclid(z, 146_097);
  const doe = h.rem_euclid(z, 146_097);
  const yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  const doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  const mp = Math.trunc((5 * doy + 2) / 153);
  const d = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  const year = yoe + era * 400 + Number(month <= 2);
  const name = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][
    Math.trunc(month - 1)
  ];
  const nextEntry = [Math.trunc(day / 3600), Math.trunc((day % 3600) / 60), day % 60] as const;
  const h4 = nextEntry[0];
  const m = nextEntry[1];
  const s = nextEntry[2];
  let clock;
  if (twelve) {
    const hour = h4 % 12 === 0 ? 12 : h4 % 12;
    const ampm = h4 < 12 ? "AM" : "PM";
    if (seconds) {
      clock = `${hour}:${h.format(m, "02")}:${h.format(s, "02")} ${ampm}`;
    } else {
      clock = `${hour}:${h.format(m, "02")} ${ampm}`;
    }
  } else if (seconds) {
    clock = `${h.format(h4, "02")}:${h.format(m, "02")}:${h.format(s, "02")}`;
  } else {
    clock = `${h.format(h4, "02")}:${h.format(m, "02")}`;
  }
  if (!date) return clock;
  if (monthFirst) return `${name} ${d}, ${year}, ${clock}`;
  return `${d} ${name} ${year}, ${clock}`;
}

export class Stamp {
  message = "";
  key = "";
  person = "";
  at = 0;
}

export class ReactionTimestamps {
  host = new Host();
  stamps: Stamp[] = [];
  names: Record<string, [string, string]> = Object.create(null);
  asked: string[] = [];
  offset = 0;

  /** The system language is US English (month first, 12 hours), as the browser's `Intl` would write it. */
  us = false;

  /** The message whose dialog is open. */
  open: string | undefined = undefined;

  keep() {
    return Math.trunc(h.clamp(integerSetting(this.host, "keep"), 100, 20_000));
  }

  remember(reaction: any, add: boolean) {
    const same = (s: Stamp) =>
      h.equal(bare(s.message), bare(reaction.message)) &&
      s.key === reaction.key &&
      h.equal(bare(s.person), bare(reaction.person));
    h.retain(this.stamps, (s) => !same(s));
    if (add) {
      this.stamps.push(
        Object.assign(new Stamp(), {
          message: h.clone(reaction.message),
          key: h.clone(reaction.key),
          person: h.clone(reaction.person),
          at: appNowMs(),
        }),
      );
      const keep = this.keep();
      if (this.stamps.length > keep) {
        const over = this.stamps.length - keep;
        h.drain(this.stamps, h.range(0, over));
      }
    }
    if (this.host.boolean("remember_across_restarts")) {
      const stamps = h.clone(this.stamps);
      putStored(this.host, "stamps", stamps);
    }
  }

  lookup(person: string) {
    if (h.contains_key(this.names, person) || this.asked.some((one) => one === person)) return;
    this.asked.push(person);
    const answer = this.host.ask(
      "people.get",
      {
        person,
      },
      `who|${person}`,
    );
    if (answer != null) {
      this.named(person, answer);
    }
  }

  named(person: string, answer: Answer) {
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      const text = (key: string) => h.as_str(h.get(value, key)) ?? "";
      const name = !h.is_empty(text("display_name")) ? text("display_name") : text("name");
      h.insert(this.names, person, [name, text("username")]);
    }
  }

  dialog(message: string) {
    this.open = message;
    const mine = h.collect(
      h.clone(h.filter(h.iter(this.stamps), (s) => h.equal(bare(s.message), bare(message)))),
    );
    for (const item of mine) {
      const one = item;
      this.lookup(one.person);
    }
    const entry = [this.host.boolean("show_date"), this.host.boolean("show_seconds")] as const;
    const [date, seconds] = entry;
    let twelve;
    const asStrResult = this.host.string("clock");
    if (asStrResult === "12") {
      twelve = true;
    } else if (asStrResult === "24") {
      twelve = false;
    } else {
      twelve = this.us;
    }
    let monthFirst;
    const nextAsStrResult = this.host.string("date_order");
    if (nextAsStrResult === "mdy") {
      monthFirst = true;
    } else if (nextAsStrResult === "dmy") {
      monthFirst = false;
    } else {
      monthFirst = this.us;
    }
    let rows = [uiLib.row([uiLib.title("Reaction times")])];
    if (mine.length === 0) {
      rows.push(
        uiLib.row([
          uiLib.empty_state(
            "clock",
            "No times for this message",
            "Only reactions added while Yapfast was open have a time; Discord does not say when an older one was added.",
          ),
        ]),
      );
    }
    let keys = [];
    for (const item of mine) {
      const one = item;
      if (!h.contains(keys, h.as_str(one.key))) {
        keys.push(one.key);
      }
    }
    for (const item of keys) {
      const key = item;
      rows.push(uiLib.row([uiLib.caption(key)]));
      for (const nextItem of h.items(h.filter(h.iter(mine), (s) => h.equal(s.key, key)))) {
        const one = nextItem;
        const nextEntry = h.clone(h.get(this.names, one.person)) ?? "";
        const [name, username] = nextEntry;
        const nextName = h.is_empty(name) ? "Someone" : name;
        const who = h.is_empty(username) ? "" : `${username} at `;
        const sub = `${who}${stamp(one.at, this.offset, date, seconds, twelve, monthFirst)}`;
        rows.push(uiLib.row([uiLib.list_row("", nextName, sub, true, [])]));
      }
    }
    rows.push(uiLib.dialog_buttons(undefined, ["close", "Close"], "primary"));
    uiLib.dialog(uiLib.tree(rows));
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    if (this.host.boolean("remember_across_restarts")) {
      this.stamps = getStored(this.host, "stamps") ?? [];
    }
    const askResult = this.host.ask("app.locale", {}, "locale");
    if (askResult != null && h.has(askResult, "ok")) {
      const value = askResult.ok;
      this.offset = h.as_i64(h.get(value, "utc_offset_minutes")) ?? 0;
      this.us = h.is_some_and(h.as_str(h.get(value, "locale")), (l) => h.eq_ignore_ascii_case(l, "en-us"));
    }
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    let named = false;
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (tag === "locale") {
        if (h.has(answer, "ok")) {
          const value = answer.ok;
          this.offset = h.as_i64(h.get(value, "utc_offset_minutes")) ?? 0;
          this.us = h.is_some_and(h.as_str(h.get(value, "locale")), (l) =>
            h.eq_ignore_ascii_case(l, "en-us"),
          );
        }
      } else {
        const person = h.strip_prefix(tag, "who|");
        if (person != null) {
          this.named(person, answer);
          named = true;
        }
      }
    }
    let entry;
    let open;
    if (named && ((entry = h.clone(this.open)), entry != null) && ((open = entry), true)) {
      this.dialog(open);
    }
  }

  handleEvent(event: Event) {
    let add;
    const kind = event.kind;
    if (kind === "reaction_add") {
      add = true;
    } else if (kind === "reaction_remove") {
      add = false;
    } else {
      return;
    }
    const reaction = Reaction.read(event.payload);
    if (reaction != null) {
      this.remember(reaction, add);
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu" && input.action === "times") {
      const target = input.target;
      this.dialog(target);
    } else if (input.kind === "widget" && input.slot === "dialog" && input.id === "close") {
      this.open = undefined;
      uiLib.clear_slot("dialog");
    }
  }
}

const plugin = new ReactionTimestamps();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
