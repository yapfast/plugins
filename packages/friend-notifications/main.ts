import { post, register, type Answer, type Batch, type Event, type Json, type Reply } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_array as asArray,
  as_i64 as asInteger,
  as_object as asObject,
  as_str as asString,
  filter as filterValue,
  format,
  get as getField,
  insert,
  is_empty as isEmpty,
  is_some_and as matchesValue,
  items,
  len as lengthOf,
  parse as parseInteger,
  rem_euclid as remEuclid,
  remove,
  split_once as splitOnce,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, getStored, integerSetting, removeStored, settingField, settingFlag } from "../../kit/host";
import { Picker, Labels } from "../../kit/people";
import { migrate } from "../../kit/settings";
import { fill } from "../../kit/text";
import * as ui from "../../kit/ui";
export const SECTIONS = [
  ["Who", ["friends_anywhere", "everyone"]],
  ["Statuses", ["online", "idle", "dnd", "offline"]],
  ["Notification", ["how", "words", "show_timestamp", "quiet", "toast_seconds"]],
  ["Message per status", ["words_online", "words_idle", "words_dnd", "words_offline"]],
];

export function wordsFor(template: string, user: string, status: string) {
  let words = template;
  for (const [name, value] of [
    ["$user", user],
    ["$status", status],
  ]) {
    for (const quoted of [`'${name}'`, `'${name}`, `${name}'`]) {
      words = words.replaceAll(quoted, name);
    }
    words = words.replaceAll(name, value);
  }
  return fill(words, [
    ["user", user],
    ["status", status],
  ]);
}

/** `at` (milliseconds since 1970) as the local time of day, `[HH:MM:SS]`. */
export function clock(at: number, offsetMinutes: number) {
  return `[${timeOfDay(at, offsetMinutes)}]`;
}

/** `at` as the local time of day, `HH:MM:SS`. */
export function timeOfDay(at: number, offsetMinutes: number) {
  const seconds = Math.trunc(at / 1000) + offsetMinutes * 60;
  const day = remEuclid(seconds, 86_400);
  return `${format(Math.trunc(day / 3600), "02")}:${format(Math.trunc((day % 3600) / 60), "02")}:${format(day % 60, "02")}`;
}

/** The words a status is said with. */
export function statusWords(status: string) {
  if (status === "online") return "online";
  if (status === "idle") return "idle";
  if (status === "dnd") return "do not disturb";
  if (status === "offline") return "offline";
  return status;
}

const host = new Host();
/** The people told about, picked by name with their avatars. */
const currentPeople = Picker.named("observed")
  .withFixed(true)
  .withLabels(
    Object.assign(Labels.defaults(), {
      list: "People",
      empty_only: "Nobody yet. Add someone here or from their menu's Notify me of their status.",
    }),
  );
const names: Record<string, string> = Object.create(null);
/** Avatars (`https://` addresses) by person, as presence and `people.get` name them. */
let avatars: Record<string, string> = Object.create(null);
const currentLast: Record<string, number> = Object.create(null);
/** The last changes told: when, who, and the words. */
const recent: [number, string, string][] = [];
/** Minutes the local clock is ahead of UTC, for the timelog. */
let offset = 0;

function rememberAvatar(person: string, value: unknown) {
  const candidate = filterValue(asString(getField(value, "avatar")), (avatar) =>
    avatar.startsWith("https://"),
  );
  if (candidate != null) {
    const avatar = candidate;
    if (Object.keys(avatars).length > 400) {
      avatars = Object.create(null);
    }
    insert(avatars, person, avatar);
  }
}
/** The people listed, with the name each was given. */
function listedPeople(): Record<string, string> {
  return Object.fromEntries(currentPeople.people.people.map((person) => [person.id, person.name]));
}
/** Older versions' People rows (on ones) and menu picks, moved into the list once. */
function migrateSettings() {
  migrate(host, "people", "observed", (old: Json) => {
    const rows = asArray(old);
    if (rows == null) return;
    const people = rows
      .map((row) => asObject(row))
      .filter((value) => value != null)
      .filter((row) => settingFlag(row, "on", true) && settingField(row, "id").length !== 0)
      .map((row) => ({
        id: settingField(row, "id"),
        name: settingField(row, "name"),
      }));
    return {
      allow: true,
      people,
    };
  });
  currentPeople.load(host);
  const picked = getStored(host, "picked");
  if (picked != null) {
    for (const [id, name] of items(picked)) {
      currentPeople.addFromMenu(host, id, name);
    }
    removeStored(host, "picked");
  }
}

function page() {
  const rows = currentPeople.rows("Whose status changes you're told about.");
  rows.push(...formSections(SECTIONS));
  ui.set_slot("settings.page", ui.tree(rows));
}

function tell(person: string, status: string, at: number) {
  const name = (getField(listedPeople(), person) || undefined) ?? names[person] ?? `User ${person}`;
  const own = host.string(`words_${status}`);
  const template = own.trim().length === 0 ? host.string("words") : own;
  const bare = wordsFor(template, name, statusWords(status));
  const stamped = host.boolean("show_timestamp");
  const words = stamped ? `${clock(at, offset)} ${bare}` : bare;
  const how = host.string("how");
  if (how !== "toast") {
    post("notify.send", {
      text: words,
    });
  }
  if (how !== "notify") {
    const avatar = avatars[person] ?? "";
    const seconds = Math.trunc(Math.min(60, Math.max(1, integerSetting(host, "toast_seconds"))));
    let toast = ui.Toast.create(bare).timeoutMs(seconds * 1000);
    if (stamped) {
      toast = toast.withFrom(timeOfDay(at, offset));
    }
    if (isEmpty(avatar)) {
      toast = toast.withPerson(person);
    } else {
      toast = toast.withAvatar(avatar);
    }
    toast.show();
  }
  recent.push([at, person, bare]);
  if (recent.length > 20) {
    remove(recent, 0);
  }
  insert(currentLast, person, at);
}

function ask(method: string, payload: Json | object, tag: string) {
  const answer = host.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}

function handleReply(tag: string, answer: Answer) {
  if (tag === "locale") {
    if (answer !== "unsupported" && "ok" in answer) {
      const value = answer.ok;
      offset = asInteger(getField(value, "utc_offset_minutes")) ?? 0;
    }
    return;
  }
  const rest = stripPrefix(tag, "name:");
  if (rest == null) return;
  const [person, statusAt] = splitOnce(rest, "|") ?? [rest, "online|0"];
  const [status, at] = splitOnce(statusAt, "|") ?? [statusAt, "0"];
  if (answer !== "unsupported" && "ok" in answer) {
    const value = answer.ok;
    rememberAvatar(person, value);
    const name = asString(getField(value, "display_name")) ?? asString(getField(value, "name"));
    if (name != null) {
      insert(names, person, name);
    }
  }
  tell(person, status, parseInteger(at) ?? 0);
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  let redraw = false;
  for (const [tag, answer] of answers.replies) {
    if (currentPeople.handleResults(tag, answer)) {
      redraw = true;
    } else {
      handleReply(tag, answer);
    }
  }
  if (redraw) {
    page();
  }
}

function handleEvent(event: Event) {
  if (event.kind !== "presence") return;
  if (!("person" in event.payload)) return;
  const { person, presence: status } = event.payload;
  const candidate = event.payload.name || undefined;
  if (candidate != null) {
    const name = candidate;
    insert(names, person, name);
  }
  rememberAvatar(person, event.payload);
  const name = names[person] ?? "";
  if (!isEmpty(name)) {
    const avatar = avatars[person] ?? "";
    currentPeople.seen(person, name, avatar);
  }
  if (event.payload.friend === true && !host.boolean("friends_anywhere") && event.room == null) return;
  const listed = listedPeople();
  if (!host.boolean("everyone") && !Object.hasOwn(listed, person)) return;
  if (!host.boolean(status)) return;
  const quiet = Math.trunc(Math.max(integerSetting(host, "quiet"), 0)) * 1000;
  if (matchesValue(getField(currentLast, person), (last) => Math.max(0, event.at - last) < quiet)) return;
  const named =
    matchesValue(getField(listed, person), (nextName) => !isEmpty(nextName)) || Object.hasOwn(names, person);
  if (named) {
    tell(person, status, event.at);
  } else {
    const tag = `name:${person}|${status}|${event.at}`;
    ask(
      "people.get",
      {
        person,
      },
      tag,
    );
  }
}

register({
  activate() {
    host.load(manifest);
    migrateSettings();
    page();
    ask("app.locale", {}, "locale");
  },
  input(input: Input) {
    if (input.kind === "menu" && input.action === "watch") {
      const target = input.target;
      if (currentPeople.remove(host, target)) {
        ui.toast("You won't be told about their status any more");
      } else {
        const name = names[target] ?? "";
        currentPeople.addFromMenu(host, target, name);
        ui.toast("You'll be told when their status changes");
      }
      page();
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        currentPeople.refresh(host);
        page();
      } else if (currentPeople.handleInput(host, id, value) || currentPeople.takeRedraw()) {
        page();
      }
    }
  },
  command(): Reply {
    const rows = [ui.row([ui.title("Status timelog")])];
    if (recent.length === 0) {
      rows.push(
        ui.row([ui.empty_state("users", "Nothing yet", "Status changes you're told about are listed here.")]),
      );
    } else {
      rows.push(
        ...recent
          .slice()
          .reverse()
          .map((item) => {
            const at = item[0];
            const person = item[1];
            const words = item[2];
            const avatar = asString(avatars[person]) ?? "";
            const row = ui.list_row(avatar, words, timeOfDay(at, offset), true, []);
            row.width = 32;
            return ui.row([row]);
          }),
      );
    }
    const listed = listedPeople();
    if (!isEmpty(listed)) {
      rows.push(ui.row([ui.divider()]));
      const people = Object.entries(listed).map(([id, name]) => {
        const nextName = isEmpty(name) ? (names[id] ?? "") : name;
        const avatar = asString(avatars[id]) ?? "";
        const displayName = isEmpty(nextName) ? `User ${id}` : nextName;
        const row = ui.list_row(avatar, displayName, "", true, []);
        row.width = 32;
        return ui.row([row]);
      });
      rows.push(...ui.group(`Observed · ${lengthOf(listed)}`, people));
    }
    ui.dialog(ui.tree(rows));
    return "none";
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
