import { post, register, type Answer, type Batch, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_str as asString,
  clone,
  discord_person_id as discordPersonId,
  filter as filterValue,
  get as getField,
  hydrate,
  increment,
  insert,
  retain,
  rsplit,
  sort_by_key as sortByKey,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { remove } from "../../kit/friends";
import { Host, getStored, numericSetting, putStored } from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import { Request, refusal } from "../../kit/request";
import * as ui from "../../kit/ui";

export const REGROUP_MS = 1000;

export function bare(id: string) {
  return rsplit(id, ":").next() ?? id;
}

/** "and 1 more blocked message" / "and 3 more blocked messages". */
export function moreLine(n: number) {
  if (n === 1) return "and 1 more blocked message";
  return `and ${n} more blocked messages`;
}

/** The original's `getFilteredUsers`: the whole ID, or the words anywhere in a name or username (any case). */
export function matches(person: Blocked, search: string, fields: Fields) {
  const nextSearch = search.trim().toLowerCase();
  if (nextSearch.length === 0) return true;
  return (
    (fields.ids && discordPersonId(person.id) === discordPersonId(nextSearch)) ||
    (fields.names && person.name.toLowerCase().includes(nextSearch)) ||
    (fields.usernames && person.username.toLowerCase().includes(nextSearch))
  );
}

export function read(list: Json[]) {
  return list
    .map((p) => {
      const id = asString(getField(p, "id"));
      if (id == null) return;
      return {
        id,
        name: asString(getField(p, "name")) ?? "",
        username: asString(getField(p, "username")) ?? "",
        avatar: filterValue(asString(getField(p, "avatar")), (a) => a.startsWith("https://")) ?? "",
      };
    })
    .filter((value) => value != null);
}

export function copyLabel(what: string) {
  if (what === "id") return "user ID";
  if (what === "name") return "display name";
  return "username";
}

export type Blocked = {
  id: string;
  name: string;
  username: string;
  avatar: string;
};

const host = new Host();

let people: Blocked[] = [];
let loaded = false;
let currentSearch = "";
let shown = 0;
/** The list's last answer is being waited for. */
/** A hidden blocked row -> the first row of its run (by bare message id), and each run's hidden count. */
let runs: Record<string, string> = Object.create(null);
let counts: Record<string, number> = Object.create(null);
/** A run grew since the last redraw. */
let regroup = false;

function isBlocked(person: string) {
  const nextPerson = discordPersonId(person);
  return nextPerson.length !== 0 && people.some((p) => discordPersonId(p.id) === nextPerson);
}

function decorate(request: DecorateRequest) {
  if (!host.boolean("group_messages") || request.own || !isBlocked(request.author)) return;
  const message = bare(request.message);
  if (request.previous_author.length !== 0 && isBlocked(request.previous_author)) {
    const previous = bare(request.previous_message);
    const head = runs[previous] ?? previous;
    if (insert(runs, message, head) == null) {
      increment(counts, head, 1);
      if (!regroup) {
        regroup = true;
        post("timers.after", {
          interval_ms: REGROUP_MS,
          tag: "regroup",
        });
      }
    }
    return Object.assign(new Decoration(), {
      hide: true,
    }).intoAnswer();
  }
  runs[message] = message;
  const entry = counts[message] ?? 0;
  if (entry === 0) return;
  return Decoration.annotation(moreLine(entry), "muted").intoAnswer();
}

function readFields(): Fields {
  return {
    names: host.boolean("search_names"),
    usernames: host.boolean("search_usernames"),
    ids: host.boolean("search_ids"),
  };
}

function ask() {
  const answer = host.ask("people.blocked", {}, "blocked");
  if (answer != null) {
    handleReply("blocked", answer);
  }
}

function handleReply(tag: string, answer: Answer) {
  const person = stripPrefix(tag, "unblock:");
  if (person != null) return unblocked(person, answer);
  if (tag === "blocked") {
    if (answer !== "unsupported" && "ok" in answer && Array.isArray(answer.ok)) {
      const list = answer.ok;
      people = read(list);
      loaded = true;
      if (host.boolean("group_messages")) {
        runs = Object.create(null);
        counts = Object.create(null);
        redecorate();
      }
    }
    page();
  }
}

function visible() {
  const found = people.filter((p) => matches(p, currentSearch, readFields()));
  const sort = host.string("sort");
  if (sort === "name") {
    sortByKey(found, (p) => p.name.toLowerCase());
  } else if (sort === "username") {
    sortByKey(found, (p) => p.username.toLowerCase());
  }
  return found;
}

function row(p: Blocked) {
  const actions = [];
  if (host.boolean("show_profile_button")) {
    actions.push(ui.small(ui.secondary(`profile:${p.id}`, "Show profile")));
  }
  if (host.boolean("show_copy_button")) {
    actions.push(
      ui.small(
        ui.tip(ui.icon_button(`copy:${p.id}`, "copy", "Copy"), `Copy ${copyLabel(host.string("copy_what"))}`),
      ),
    );
  }
  if (host.boolean("show_unblock_button")) {
    actions.push(ui.small(ui.ghost(`unblock:${p.id}`, "Unblock")));
  }
  const name = p.name.length === 0 ? p.username : p.name;
  let sub = p.username;
  if (host.boolean("show_ids")) {
    const id = discordPersonId(p.id);
    sub = sub.length === 0 ? id : `${sub} · ${id}`;
  }
  return ui.list_row(p.avatar, name, sub, true, actions);
}

function page() {
  const rows = [ui.row([ui.caption("Blocked users")])];
  const found = visible();
  const total = people.length;
  let summary;
  if (!loaded) {
    summary = "Loading...";
  } else if (currentSearch.trim().length === 0) {
    summary = `${total} blocked`;
  } else {
    summary = `${found.length} of ${total} blocked`;
  }
  rows.push(ui.row([ui.muted(summary)]));
  rows.push(ui.row([ui.input("search", "Search users...", currentSearch)]));
  if (loaded && found.length === 0) {
    rows.push(
      total === 0
        ? ui.row([ui.empty_state("ban", "No one is blocked", "People you block show up here.")])
        : ui.row([ui.empty_state("search", "No one found", "Nobody blocked matches that search.")]),
    );
  }
  const most = Math.max(shown, 1);
  for (const p of found.slice(0, most)) {
    rows.push(ui.row([row(p)]));
  }
  if (found.length > most) {
    rows.push(ui.row([ui.small(ui.ghost("more", `See ${found.length - most} more`))]));
  }
  rows.push(
    ...ui.group("Settings", [
      ui.row([
        ui.settings_form([
          "search_names",
          "search_usernames",
          "search_ids",
          "remember_search",
          "sort",
          "page_size",
          "show_profile_button",
          "show_copy_button",
          "copy_what",
          "show_unblock_button",
          "show_ids",
        ]),
      ]),
    ]),
  );
  ui.set_slot("settings.page", ui.tree(rows));
}

function withPerson(id: string) {
  return people.find((p) => p.id === id);
}

function act(id: string, value: string) {
  if (id === "search") {
    currentSearch = value;
    shown = pageSize();
    if (host.boolean("remember_search")) {
      putStored(host, "last_search", currentSearch);
    }
    return page();
  }
  if (id === "more") {
    shown += pageSize();
    return page();
  }
  const person = stripPrefix(id, "profile:");
  if (person != null) {
    Request.create("ui.open_profile", {
      person,
    }).post();
  } else {
    const person = stripPrefix(id, "copy:");
    if (person != null) {
      const p = clone(withPerson(person));
      if (p == null) return;
      let text;
      const copyWhat = host.string("copy_what");
      if (copyWhat === "id") {
        text = discordPersonId(p.id);
      } else if (copyWhat === "name") {
        text = p.name;
      } else {
        text = p.username;
      }
      const why = refusal(
        Request.create("clipboard.write", {
          text,
        }).call(),
      );
      if (why == null) {
        ui.toast_icon(`Copied ${ui.clip(text, 60)}`, "copy");
      } else {
        ui.toast_icon(`Couldn't copy: ${why}`, "close");
      }
    } else {
      const person = stripPrefix(id, "unblock:");
      if (person != null) {
        const answer = remove(person).ask(host, `unblock:${person}`);
        if (answer != null) {
          unblocked(person, answer);
        }
      }
    }
  }
}

function unblocked(person: string, answer: Answer) {
  const name = withPerson(person)?.name ?? "";
  const why = refusal(answer);
  if (why == null) {
    ui.toast_icon(`Unblocked ${name}`, "check");
    retain(people, (p) => p.id !== person);
    page();
    ask();
  } else {
    ui.toast_icon(`Couldn't unblock ${name}: ${why}`, "close");
  }
}

function pageSize() {
  return Math.trunc(Math.max(numericSetting(host, "page_size"), 1.0));
}

function handleResults(batch: Batch) {
  const answers = host.absorb(batch);
  const touched = answers.touched();
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
  if (touched) {
    shown = pageSize();
    page();
  }
}

function handleTimer(tag: string) {
  if (tag === "regroup" && regroup) {
    regroup = false;
    redecorate();
  }
}

export type Fields = {
  names: boolean;
  usernames: boolean;
  ids: boolean;
};

register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    host.load(manifest);
    host.read_all();
    shown = pageSize();
    if (host.boolean("remember_search")) {
      currentSearch = getStored(host, "last_search") ?? "";
    }
    page();
    ask();
  },
  input(input: Input) {
    if (input.kind === "widget") {
      const { slot, id, value } = input;
      if (slot === "settings.page") {
        if (id === "#opened") {
          ask();
        } else {
          act(id, value);
        }
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
  },
});
