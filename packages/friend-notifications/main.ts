import { register, type Answer, type Batch, type Event, type Json, type Reply } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import {
  Host,
  getStored,
  integerSetting,
  post,
  removeStored,
  settingField,
  settingFlag,
} from "../../kit/host";
import * as peopleLib from "../../kit/people";
import { migrate } from "../../kit/settings";
import { fill } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const SECTIONS = [
  ["Who", ["friends_anywhere", "everyone"]],
  ["Statuses", ["online", "idle", "dnd", "offline"]],
  ["Notification", ["how", "words", "show_timestamp", "quiet", "toast_seconds"]],
  ["Message per status", ["words_online", "words_idle", "words_dnd", "words_offline"]],
];

export function wordsFor(template: string, user: string, status: string) {
  let words = template;
  for (const item of [
    ["$user", user],
    ["$status", status],
  ]) {
    const [name, value] = item;
    for (const quoted of [`'${name}'`, `'${name}`, `${name}'`]) {
      words = h.replace(words, quoted, name);
    }
    words = h.replace(words, name, value);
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
  const seconds = Math.trunc(Math.trunc(at / 1000)) + offsetMinutes * 60;
  const day = h.rem_euclid(seconds, 86_400);
  return `${h.format(Math.trunc(day / 3600), "02")}:${h.format(Math.trunc((day % 3600) / 60), "02")}:${h.format(day % 60, "02")}`;
}

/** The words a status is said with. */
export function statusWords(status: string) {
  if (status === "online") return "online";
  if (status === "idle") return "idle";
  if (status === "dnd") return "do not disturb";
  if (status === "offline") return "offline";
  return status;
}

export class Friends {
  host = new Host();

  /** The people told about, picked by name with their avatars. */
  people = peopleLib.Picker.defaults();
  names: Record<string, string> = Object.create(null);

  /** Avatars (`https://` addresses) by person, as presence and `people.get` name them. */
  avatars: Record<string, string> = Object.create(null);
  last: Record<string, number> = Object.create(null);

  /** The last changes told: when, who, and the words. */
  recent: [number, string, string][] = [];

  /** Minutes the local clock is ahead of UTC, for the timelog. */
  offset = 0;

  static defaults() {
    return Object.assign(new Friends(), {
      host: new Host(),
      people: peopleLib.Picker.named("observed")
        .withFixed(true)
        .withLabels(
          Object.assign(peopleLib.Labels.defaults(), {
            list: "People",
            empty_only: "Nobody yet. Add someone here or from their menu's Notify me of their status.",
          }),
        ),
      names: Object.create(null),
      avatars: Object.create(null),
      last: Object.create(null),
      recent: [],
      offset: 0,
    });
  }

  rememberAvatar(person: string, value: any) {
    const filterResult = h.filter(h.as_str(value?.avatar), (avatar) => h.starts_with(avatar, "https://"));
    if (filterResult != null) {
      const avatar = filterResult;
      if (h.len(this.avatars) > 400) {
        this.avatars = h.clear(this.avatars);
      }
      h.insert(this.avatars, person, avatar);
    }
  }

  /** The people listed, with the name each was given. */
  listed() {
    return h.dictionary(
      h.map(h.iter(this.people.people.people), (person) => [h.clone(person.id), h.clone(person.name)]),
    );
  }

  /** Older versions' People rows (on ones) and menu picks, moved into the list once. */
  migrate() {
    try {
      migrate(this.host, "people", "observed", (old: Json) => {
        try {
          const rows = h.requireValue(h.as_array(old));
          const people = h.collect(
            h.map(
              h.filter(
                h.filter_map(h.iter(rows), (row) => h.as_object(row)),
                (row) => settingFlag(row, "on", true) && settingField(row, "id").length !== 0,
              ),
              (row) => ({
                id: settingField(row, "id"),
                name: settingField(row, "name"),
              }),
            ),
          );
          return {
            allow: true,
            people,
          };
        } catch (error) {
          return h.propagate(error);
        }
      });
      this.people.load(this.host);
      const picked = getStored(this.host, "picked");
      if (picked != null) {
        for (const item of h.items(picked)) {
          const [id, name] = item;
          this.people.addFromMenu(this.host, id, name);
        }
        removeStored(this.host, "picked");
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  page() {
    let rows = this.people.rows("Whose status changes you're told about.");
    rows = h.extended(rows, formSections(SECTIONS));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  tell(person: string, status: string, at: number) {
    const name = h.otherwise(
      h.otherwise(h.clone(h.filter(h.get(this.listed(), person), (name) => !h.is_empty(name))), () =>
        h.clone(h.get(this.names, person)),
      ),
      () => `User ${person}`,
    );
    const own = this.host.string(`words_${status}`);
    const template = own.trim().length === 0 ? this.host.string("words") : own;
    const bare = wordsFor(template, name, statusWords(status));
    const stamped = this.host.boolean("show_timestamp");
    const words = stamped ? `${clock(at, this.offset)} ${bare}` : bare;
    const how = this.host.string("how");
    if (how !== "toast") {
      post("notify.send", {
        text: words,
      });
    }
    if (how !== "notify") {
      const avatar = h.clone(h.get(this.avatars, person)) ?? "";
      const seconds = Math.trunc(h.clamp(integerSetting(this.host, "toast_seconds"), 1, 60));
      let toast = uiLib.Toast.create(bare).timeoutMs(seconds * 1000);
      if (stamped) {
        toast = toast.withFrom(timeOfDay(at, this.offset));
      }
      if (h.is_empty(avatar)) {
        toast = toast.withPerson(person);
      } else {
        toast = toast.withAvatar(avatar);
      }
      toast.show();
    }
    this.recent.push([at, person, bare]);
    if (this.recent.length > 20) {
      h.remove(this.recent, 0);
    }
    h.insert(this.last, person, at);
  }

  ask(method: string, payload: Json | object, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    if (tag === "locale") {
      if (h.has(answer, "ok")) {
        const value = answer.ok;
        this.offset = h.as_i64(h.get(value, "utc_offset_minutes")) ?? 0;
      }
      return;
    }
    const stripPrefixResult = h.strip_prefix(tag, "name:");
    if (stripPrefixResult == null) return;
    const rest = stripPrefixResult;
    const entry = h.split_once(rest, "|") ?? [rest, "online|0"];
    const [person, statusAt] = entry;
    const nextEntry = h.split_once(statusAt, "|") ?? [statusAt, "0"];
    const [status, at] = nextEntry;
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      this.rememberAvatar(person, value);
      const name = h.as_str(h.get(value, "display_name")) ?? h.as_str(h.get(value, "name"));
      if (name != null) {
        h.insert(this.names, person, name);
      }
    }
    this.tell(person, status, h.parse(at) ?? 0);
  }

  activate() {
    this.host.load(manifest);
    this.migrate();
    this.page();
    this.ask("app.locale", {}, "locale");
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    let redraw = false;
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (this.people.handleResults(tag, answer)) {
        redraw = true;
      } else {
        this.handleReply(tag, answer);
      }
    }
    if (redraw) {
      this.page();
    }
  }

  handleEvent(event: Event) {
    if (event.kind !== "presence") return;
    const payload = event.payload;
    const entry = [h.as_str(h.get(payload, "person")), h.as_str(h.get(payload, "presence"))] as const;
    if (!(entry[0] != null && entry[1] != null)) return;
    const [person, status] = entry;
    const filterResult = h.filter(h.as_str(h.get(payload, "name")), (name) => !h.is_empty(name));
    if (filterResult != null) {
      const name = filterResult;
      h.insert(this.names, person, name);
    }
    this.rememberAvatar(person, payload);
    const name = h.clone(h.get(this.names, person)) ?? "";
    if (!h.is_empty(name)) {
      const avatar = h.clone(h.get(this.avatars, person)) ?? "";
      this.people.seen(person, name, avatar);
    }
    if (h.get(payload, "friend") === true && !this.host.boolean("friends_anywhere") && event.room == null)
      return;
    const listed = this.listed();
    if (!this.host.boolean("everyone") && !h.contains_key(listed, person)) return;
    if (!this.host.boolean(status)) return;
    const quiet = Math.trunc(Math.max(integerSetting(this.host, "quiet"), 0)) * 1000;
    if (h.is_some_and(h.get(this.last, person), (last) => h.saturating_sub(event.at, last) < quiet)) return;
    const named =
      h.is_some_and(h.get(listed, person), (nextName) => !h.is_empty(nextName)) ||
      h.contains_key(this.names, person);
    if (named) {
      this.tell(person, status, event.at);
    } else {
      const tag = `name:${person}|${status}|${event.at}`;
      this.ask(
        "people.get",
        {
          person,
        },
        tag,
      );
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu" && input.action === "watch") {
      const target = input.target;
      if (this.people.remove(this.host, target)) {
        uiLib.toast("You won't be told about their status any more");
      } else {
        const name = h.clone(h.get(this.names, target)) ?? "";
        this.people.addFromMenu(this.host, target, name);
        uiLib.toast("You'll be told when their status changes");
      }
      this.page();
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        this.people.refresh(this.host);
        this.page();
      } else if (this.people.handleInput(this.host, id, value) || this.people.takeRedraw()) {
        this.page();
      }
    }
  }

  handleCommand(): Reply {
    let rows = [uiLib.row([uiLib.title("Status timelog")])];
    if (this.recent.length === 0) {
      rows.push(
        uiLib.row([
          uiLib.empty_state("users", "Nothing yet", "Status changes you're told about are listed here."),
        ]),
      );
    } else {
      rows = h.extended(
        rows,
        h.map(h.rev(h.iter(this.recent)), (item) => {
          const at = item[0];
          const person = item[1];
          const words = item[2];
          const avatar = h.map(h.get(this.avatars, person), h.as_str) ?? "";
          const row = uiLib.list_row(avatar, words, timeOfDay(at, this.offset), true, []);
          row.width = 32;
          return uiLib.row([row]);
        }),
      );
    }
    const listed = this.listed();
    if (!h.is_empty(listed)) {
      rows.push(uiLib.row([uiLib.divider()]));
      const people = h.map(h.iter(listed), (item) => {
        const [id, name] = item;
        const nextName = h.is_empty(name) ? (h.clone(h.get(this.names, id)) ?? "") : h.clone(name);
        const avatar = h.map(h.get(this.avatars, id), h.as_str) ?? "";
        const name24 = h.is_empty(nextName) ? `User ${id}` : nextName;
        const row = uiLib.list_row(avatar, name24, "", true, []);
        row.width = 32;
        return uiLib.row([row]);
      });
      rows = h.extended(rows, uiLib.group(`Observed · ${h.len(listed)}`, people));
    }
    uiLib.dialog(uiLib.tree(rows));
    return "none";
  }
}

const plugin = Friends.defaults();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  command(command) {
    return plugin.handleCommand();
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
