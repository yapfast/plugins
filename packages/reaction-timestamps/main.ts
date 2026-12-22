import { civilFromDays, twoDigits } from "../../kit/calendar";
import { register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  asInteger,
  asString,
  clamp,
  clone,
  getField,
  hasField,
  modulo as remEuclid,
  filterInPlace,
  stripPrefix,
  setField,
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
  const entry = [Math.floor(total / 86_400), remEuclid(total, 86_400)] as const;
  const [days, day] = entry;
  const [year, month, d] = civilFromDays(days);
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
      clock = `${hour}:${twoDigits(m)}:${twoDigits(s)} ${ampm}`;
    } else {
      clock = `${hour}:${twoDigits(m)} ${ampm}`;
    }
  } else if (seconds) {
    clock = `${twoDigits(h4)}:${twoDigits(m)}:${twoDigits(s)}`;
  } else {
    clock = `${twoDigits(h4)}:${twoDigits(m)}`;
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
  filterInPlace(currentStamps, (s) => !same(s));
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
      currentStamps.splice(0, over);
    }
  }
  if (host.boolean("remember_across_restarts")) {
    const stamps = clone(currentStamps);
    putStored(host, "stamps", stamps);
  }
}
function lookup(person: string) {
  if (Object.hasOwn(names, person) || asked.some((one) => one === person)) return;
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
    setField(names, person, [name, text("username")]);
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
        ui.emptyState(
          "clock",
          "No times for this message",
          "Only reactions added while Yapfast was open have a time; Discord does not say when an older one was added.",
        ),
      ]),
    );
  }
  const keys: string[] = [];
  for (const one of mine) {
    if (!keys.includes(one.key)) {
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
      rows.push(ui.row([ui.listRow("", nextName, sub, true, [])]));
    }
  }
  rows.push(ui.dialogButtons(undefined, ["close", "Close"], "primary"));
  ui.dialog(ui.tree(rows));
}
function activate(): undefined {
  host.load(manifest);
  host.readAll();
  if (host.boolean("remember_across_restarts")) {
    currentStamps = getStored(host, "stamps") ?? [];
  }
  const reply = host.ask("app.locale", {}, "locale");
  if (reply != null && hasField(reply, "ok")) {
    const value = reply.ok;
    offset = asInteger(getField(value, "utc_offset_minutes")) ?? 0;
    const locale = asString(getField(value, "locale"));
    us = locale != null && locale.toLowerCase() === "en-us".toLowerCase();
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
        const locale = asString(getField(value, "locale"));
        us = locale != null && locale.toLowerCase() === "en-us".toLowerCase();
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
    ui.clearSlot("dialog");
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
