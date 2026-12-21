import { register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_i64 as asInteger,
  as_str as asString,
  clamp,
  clone,
  contains_key as containsKey,
  div_euclid as divEuclid,
  drain,
  eq_ignore_ascii_case as eqIgnoreAsciiCase,
  format,
  get as getField,
  has as hasField,
  insert,
  is_some_and as matchesValue,
  range,
  rem_euclid as remEuclid,
  retain,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { Host, appNowMs, getStored, integerSetting, putStored } from "../../kit/host";
import { Reaction } from "../../kit/message";
import * as ui from "../../kit/ui";

export function bare(id: string) {
  return id.split(":").at(-1) ?? id;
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
  const entry = [divEuclid(total, 86_400), remEuclid(total, 86_400)] as const;
  const [days, day] = entry;
  const z = days + 719_468;
  const era = divEuclid(z, 146_097);
  const doe = remEuclid(z, 146_097);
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
      clock = `${hour}:${format(m, "02")}:${format(s, "02")} ${ampm}`;
    } else {
      clock = `${hour}:${format(m, "02")} ${ampm}`;
    }
  } else if (seconds) {
    clock = `${format(h4, "02")}:${format(m, "02")}:${format(s, "02")}`;
  } else {
    clock = `${format(h4, "02")}:${format(m, "02")}`;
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
const host = new Host();
let currentStamps: Stamp[] = [];
const names: Record<string, [string, string]> = Object.create(null);
const asked: string[] = [];
let offset = 0;

/** The system language is US English (month first, 12 hours), as the browser's `Intl` would write it. */
let us = false;

/** The message whose dialog is open. */
let currentOpen: string | undefined = undefined;

function saveStamps() {
  return Math.trunc(clamp(integerSetting(host, "keep"), 100, 20_000));
}

function remember(reaction: Reaction, add: boolean) {
  const same = (s: Stamp) =>
    bare(s.message) === bare(reaction.message) &&
    s.key === reaction.key &&
    bare(s.person) === bare(reaction.person);
  retain(currentStamps, (s) => !same(s));
  if (add) {
    currentStamps.push(
      Object.assign(new Stamp(), {
        message: reaction.message,
        key: reaction.key,
        person: reaction.person,
        at: appNowMs(),
      }),
    );
    const keep = saveStamps();
    if (currentStamps.length > keep) {
      const over = currentStamps.length - keep;
      drain(currentStamps, range(0, over));
    }
  }
  if (host.boolean("remember_across_restarts")) {
    const stamps = clone(currentStamps);
    putStored(host, "stamps", stamps);
  }
}

function lookup(person: string) {
  if (containsKey(names, person) || asked.some((one) => one === person)) return;
  asked.push(person);
  const answer = host.ask(
    "people.get",
    {
      person,
    },
    `who|${person}`,
  );
  if (answer != null) {
    resolveName(person, answer);
  }
}

function resolveName(person: string, answer: Answer) {
  if (hasField(answer, "ok")) {
    const value = answer.ok;
    const text = (key: string) => asString(getField(value, key)) ?? "";
    const name = !!text("display_name")?.length ? text("display_name") : text("name");
    insert(names, person, [name, text("username")]);
  }
}

function dialog(message: string) {
  currentOpen = message;
  const mine = currentStamps.filter((s) => bare(s.message) === bare(message));
  for (const one of mine) {
    lookup(one.person);
  }
  const entry = [host.boolean("show_date"), host.boolean("show_seconds")] as const;
  const [date, seconds] = entry;
  let twelve;
  const text = host.string("clock");
  if (text === "12") {
    twelve = true;
  } else if (text === "24") {
    twelve = false;
  } else {
    twelve = us;
  }
  let monthFirst;
  const nextAsStrValue = host.string("date_order");
  if (nextAsStrValue === "mdy") {
    monthFirst = true;
  } else if (nextAsStrValue === "dmy") {
    monthFirst = false;
  } else {
    monthFirst = us;
  }
  const rows = [ui.row([ui.title("Reaction times")])];
  if (mine.length === 0) {
    rows.push(
      ui.row([
        ui.empty_state(
          "clock",
          "No times for this message",
          "Only reactions added while Yapfast was open have a time; Discord does not say when an older one was added.",
        ),
      ]),
    );
  }
  const keys: string[] = [];
  for (const one of mine) {
    if (!keys.includes(asString(one.key))) {
      keys.push(one.key);
    }
  }
  for (const key of keys) {
    rows.push(ui.row([ui.caption(key)]));
    for (const one of mine.filter((s) => s.key === key)) {
      const nextEntry = getField(names, one.person) ?? "";
      const [name, username] = nextEntry;
      const nextName = !name?.length ? "Someone" : name;
      const who = !username?.length ? "" : `${username} at `;
      const sub = `${who}${stamp(one.at, offset, date, seconds, twelve, monthFirst)}`;
      rows.push(ui.row([ui.list_row("", nextName, sub, true, [])]));
    }
  }
  rows.push(ui.dialog_buttons(undefined, ["close", "Close"], "primary"));
  ui.dialog(ui.tree(rows));
}

function activate(): undefined {
  host.load(manifest);
  host.read_all();
  if (host.boolean("remember_across_restarts")) {
    currentStamps = getStored(host, "stamps") ?? [];
  }
  const reply = host.ask("app.locale", {}, "locale");
  if (reply != null && hasField(reply, "ok")) {
    const value = reply.ok;
    offset = asInteger(getField(value, "utc_offset_minutes")) ?? 0;
    us = matchesValue(asString(getField(value, "locale")), (l) => eqIgnoreAsciiCase(l, "en-us"));
  }
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  let named = false;
  for (const [tag, answer] of answers.replies) {
    if (tag === "locale") {
      if (hasField(answer, "ok")) {
        const value = answer.ok;
        offset = asInteger(getField(value, "utc_offset_minutes")) ?? 0;
        us = matchesValue(asString(getField(value, "locale")), (l) => eqIgnoreAsciiCase(l, "en-us"));
      }
    } else {
      const person = stripPrefix(tag, "who|");
      if (person != null) {
        resolveName(person, answer);
        named = true;
      }
    }
  }
  if (named && currentOpen != null) dialog(currentOpen);
}
function handleEvent(event: Event) {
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
    remember(reaction, add);
  }
}

function handleInput(input: Input): undefined {
  if (input.kind === "menu" && input.action === "times") {
    const target = input.target;
    dialog(target);
  } else if (input.kind === "widget" && input.slot === "dialog" && input.id === "close") {
    currentOpen = undefined;
    ui.clear_slot("dialog");
  }
}

register({
  activate,
  input: handleInput,
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
