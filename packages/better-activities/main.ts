import { post, register, type Answer, type Batch } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import { MemberRequest } from "../../kit/index";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_str as asString,
  eq_ignore_ascii_case as eqIgnoreAsciiCase,
  equal,
  get as getField,
  has as hasField,
  hydrate,
  insert,
  iter as sequence,
  parse as parseInteger,
  position as findPosition,
  remove,
  retain,
  sort_by_key as sortByKey,
  strip_prefix as stripPrefix,
  truncate,
} from "../../kit/helpers";
import { Host, getStored, putStored } from "../../kit/host";
import { MemberBadge } from "../../kit/look";
import { discord_id as discordId } from "../../kit/text";
import * as ui from "../../kit/ui";

export const FRESH_MS = 3000;

/** The member list's line, `Playing Factorio` or `Listening to Spotify`, as what it is and its name; a custom status is no activity. */
export function readLine(line: string) {
  const prefixes = [
    ["Listening to ", "listening"],
    ["Playing ", "playing"],
    ["Streaming ", "streaming"],
    ["Watching ", "watching"],
    ["Competing in ", "competing"],
  ];
  for (const [prefix, kind] of prefixes) {
    if (!line.startsWith(prefix)) continue;
    const name = line.slice(prefix.length).trim();
    if (name) return [Kind.of(kind, name), name] as const;
    return;
  }
}

/** The badge: each activity's mark, the special ones first if asked, and the first one's name too when asked, within 16 characters. */
export function badge(activities: [string, string][], specialFirst: boolean, names: boolean) {
  const sorted = [...activities];
  if (specialFirst) {
    sortByKey(sorted, (item) => {
      const kind = item[0];
      return !Kind.special(kind);
    });
  }
  const first = sorted?.[0];
  if (first == null) return;
  const marks = [...new Set(sorted.map(([kind]) => Kind.mark(kind)))];
  const text = names && marks.length === 1 ? `${marks[0]} ${first[1]}` : marks.join("");
  return ui.clip(text, 16);
}

/** The member list's mark as Yapfast draws it: the first activity's icon, with its name when asked (one kind only, within 16 characters) or `+N` for the other kinds. */
export function badgeParts(activities: [string, string][], specialFirst: boolean, names: boolean) {
  const sorted = [...activities];
  if (specialFirst) {
    sortByKey(sorted, (item) => {
      const kind = item[0];
      return !Kind.special(kind);
    });
  }
  const first = sorted?.[0];
  if (first == null) return;
  const kinds: string[] = [];
  for (const item of sorted) {
    const kind = item[0];
    if (!kinds.some((seen) => Kind.mark(seen) === Kind.mark(kind))) {
      kinds.push(kind);
    }
  }
  let text;
  if (kinds.length > 1) {
    text = `+${kinds.length - 1}`;
  } else if (names) {
    text = ui.clip(first[1], 16);
  } else {
    text = "";
  }
  return [Kind.withIcon(first[0]) ?? "", text] as const;
}

export class Person {
  toJSON() {
    const result: Partial<this> = {
      ...this,
    };
    if (this.avatar.length === 0) delete result.avatar;
    return result;
  }
  id = "";
  name = "";

  /** Their avatar's address, for the pickers' pictures; empty for none. */
  avatar = "";
}

const host = new Host();

let started = false;
/** The member list's lines by person. */
let lines: Record<string, string> = Object.create(null);
const currentNames: Record<string, string> = Object.create(null);
const avatars: Record<string, string> = Object.create(null);
/** Read within the last FRESH_MS: the timer read_members starts says when it isn't, so a member badge never asks the app for the time. */
let fresh = false;
let unsupported = false;
/** Activity names seen, for the ignore picker. */
const currentSeen: string[] = [];
let ignoredPeople: Person[] = [];
let ignoredActivities: string[] = [];
let currentFriends: Person[] = [];
let pickPerson = "";
let pickActivity = "";

function start() {
  if (started) return;
  started = true;
  host.load(manifest);
  host.read_all();
  ignoredPeople = getStored(host, "ignored_people") ?? [];
  ignoredActivities = getStored(host, "ignored_activities") ?? [];
  drawPage();
}

function readMembers() {
  if (unsupported || fresh) return;
  fresh = true;
  post("timers.after", {
    interval_ms: FRESH_MS,
    tag: "stale",
  });
  const reply = host.ask("people.members", {}, "members");
  if (reply != null && hasField(reply, "ok") && Array.isArray(reply.ok)) {
    const members = reply.ok;
    lines = Object.create(null);
    for (const member of members) {
      if (!member || typeof member !== "object" || Array.isArray(member)) continue;
      const selectedId = asString(member?.id);
      if (selectedId == null) continue;
      const id = selectedId;
      const nextId = discordId(id) ?? id;
      const entry = asString(member?.display_name) ?? asString(member?.name);
      if (entry != null) {
        currentNames[nextId] = entry;
      }
      const match = asString(member?.avatar) || undefined;
      if (match != null) {
        avatars[nextId] = match;
      }
      const line = asString(member?.activity);
      if (line != null) {
        const activity = readLine(line);
        if (activity != null) {
          const name = activity[1];
          if (currentSeen.length < 64) {
            insert(currentSeen, name);
          }
        }
        lines[nextId] = line;
      }
    }
  } else if (reply != null && reply === "unsupported") {
    unsupported = true;
  }
}

function isIgnored(person: string) {
  return ignoredPeople.some((ignored) => (discordId(ignored.id) ?? ignored.id) === person);
}

function wanted(kind: string, name: string) {
  return (
    host.boolean(Kind.setting(kind) ?? "") &&
    !ignoredActivities.some((ignored) => eqIgnoreAsciiCase(ignored, name))
  );
}

function handleReply(tag: string, answer: Answer) {
  if (tag === "friends" && answer !== "unsupported" && "ok" in answer && Array.isArray(answer.ok)) {
    currentFriends = answer.ok
      .map((friend) => {
        const id = asString(getField(friend, "id"));
        if (id == null) return;
        const name = asString(getField(friend, "name"));
        if (name == null) return;
        return Object.assign(new Person(), {
          id,
          name,
          avatar: asString(getField(friend, "avatar")) ?? "",
        });
      })
      .filter((value) => value != null);
    drawPage();
  }
}
/** The plugin's page: its settings in two cards (the member list, which activities get a mark), then who and what is left out, as list rows with Remove, each with a picker to add to it. */
function drawPage() {
  const form = (keys: string[]) => ui.row([ui.settings_form(keys)]);
  const rows = ui.group("Member list", [form(["member_list", "names", "special_first", "bots"])]);
  rows.push(
    ...ui.group("Which activities get an icon", [
      form(["playing", "spotify", "listening", "streaming", "watching", "competing", "hang"]),
    ]),
  );
  const people = ignoredPeople.map((person, index) =>
    ui.row([
      ui.list_row(person.avatar, person.name, "", true, [ui.ghost(`remove.people.${index}`, "Remove")]),
    ]),
  );
  if (people.length === 0) {
    rows.push(
      ...ui.group("People left out", [
        ui.row([
          ui.empty_state(
            "users",
            "Nobody is left out",
            "Everyone's activities show. Pick someone below, or right-click them: Hide their activity icons.",
          ),
        ]),
      ]),
    );
  } else {
    rows.push(...ui.group(`People left out · ${people.length}`, people));
  }
  const candidates = personCandidates();
  if (!candidates?.length) {
    rows.push(ui.row([ui.muted("Your friends and the open member list appear here to pick from.")]));
  } else {
    const options = candidates.map((person) => [person.name, person.avatar]);
    const chosen = candidates.some((person) => person.name === pickPerson)
      ? pickPerson
      : asString(options[0][0]);
    rows.push(
      ui.row([
        ui.setting_with("Leave someone out", "", [
          ui.picker_with_icons("pick.people", "", options, chosen),
          ui.small(ui.secondary("add.people", "Add")),
        ]),
      ]),
    );
  }
  const activities = ignoredActivities.map((name, index) =>
    ui.row([ui.list_row("", name, "", false, [ui.ghost(`remove.activities.${index}`, "Remove")])]),
  );
  if (activities.length === 0) {
    rows.push(
      ...ui.group("Activities left out", [
        ui.row([
          ui.empty_state(
            "inbox",
            "No activities are left out",
            "Every activity shows. Pick one below to hide it everywhere.",
          ),
        ]),
      ]),
    );
  } else {
    rows.push(...ui.group(`Activities left out · ${activities.length}`, activities));
  }
  const seen = currentSeen.filter((name) => !ignoredActivities.includes(name));
  if (seen.length === 0) {
    rows.push(
      ui.row([ui.muted("Activities appear here to pick from once someone in the member list is doing one.")]),
    );
  } else {
    const chosen = seen.includes(pickActivity) ? pickActivity : seen[0];
    rows.push(
      ui.row([
        ui.setting_with("Leave an activity out", "", [
          ui.dropdown("pick.activities", "", seen, chosen),
          ui.small(ui.secondary("add.activities", "Add")),
        ]),
      ]),
    );
  }
  ui.set_slot("settings.page", ui.tree(rows));
}

function personCandidates() {
  const all = [...currentFriends];
  for (const [id, name] of Object.entries(currentNames)) {
    if (!all.some((person) => equal(discordId(person.id) ?? person.id, id))) {
      all.push(
        Object.assign(new Person(), {
          id: `discord:${id}`,
          name,
          avatar: avatars[id] ?? "",
        }),
      );
    }
  }
  retain(all, (person) => !isIgnored(discordId(person.id) ?? person.id));
  sortByKey(all, (person) => person.name.toLowerCase());
  truncate(all, 64);
  return all;
}

function saveLists() {
  putStored(host, "ignored_people", ignoredPeople);
  putStored(host, "ignored_activities", ignoredActivities);
  drawPage();
}

function pageInput(id: string, value: string) {
  if (id === "#opened") {
    readMembers();
    const answer = host.ask("people.friends", {}, "friends");
    if (answer != null) {
      handleReply("friends", answer);
    }
    drawPage();
  } else if (id === "pick.people") {
    pickPerson = value;
  } else if (id === "pick.activities") {
    pickActivity = value;
  } else if (id === "add.people") {
    const candidates = personCandidates();
    const entry = candidates.find((person) => person.name === pickPerson) ?? candidates?.[0];
    if (entry != null) {
      ignoredPeople.push(entry);
      saveLists();
    }
  } else if (id === "add.activities") {
    const seen = currentSeen.filter((name) => !ignoredActivities.includes(name));
    const entry = seen.find((name) => name === pickActivity) ?? seen?.[0];
    if (entry != null) {
      ignoredActivities.push(entry);
      saveLists();
    }
  } else {
    const match = andThen(stripPrefix(id, "remove.people."), (index) => parseInteger(index));
    if (match != null) {
      const index = match;
      if (index < ignoredPeople.length) {
        remove(ignoredPeople, index);
        saveLists();
      }
    } else {
      const candidate = andThen(stripPrefix(id, "remove.activities."), (index) => parseInteger(index));
      if (candidate != null) {
        const index = candidate;
        if (index < ignoredActivities.length) {
          remove(ignoredActivities, index);
          saveLists();
        }
      }
    }
  }
}

function onMember(request: MemberRequest) {
  start();
  if (!host.boolean("member_list") || (request.bot && host.boolean("bots"))) return;
  const person = discordId(request.member) ?? request.member;
  if (isIgnored(person)) return;
  readMembers();
  const activity = lines[person] && readLine(lines[person]);
  if (!activity) return;
  const [kind, name] = activity;
  if (!wanted(kind, name)) return;
  const badge = badgeParts([[kind, name]], host.boolean("special_first"), host.boolean("names"));
  if (!badge) return;
  const [icon, text] = badge;
  return MemberBadge.create(text, "success").withIcon(icon).withLook("Plain").intoAnswer();
}

function handleTimer(tag: string) {
  if (tag === "stale") {
    fresh = false;
  }
}

function handleResults(batch: Batch) {
  start();
  const answers = host.absorb(batch);
  if (answers.touched()) {
    drawPage();
  }
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
}

export class Kind {
  static of(kind: string, name: string) {
    if (kind === "listening" && name === "Spotify") return "Spotify";
    if (kind === "listening") return "Listening";
    if (kind === "streaming") return "Streaming";
    if (kind === "watching") return "Watching";
    if (kind === "competing") return "Competing";
    if (kind === "hang") return "Hang";
    return "Playing";
  }
  static mark(kind: string) {
    if (kind === "Playing") return "🎮";
    if (kind === "Spotify") return "🎵";
    if (kind === "Listening") return "🎧";
    if (kind === "Streaming") return "📡";
    if (kind === "Watching") return "📺";
    if (kind === "Competing") return "🏆";
    if (kind === "Hang") return "💬";
  }

  /** Yapfast's own icon for this kind, drawn bare in the member list as its native activity icon. */
  static withIcon(kind: string) {
    if (kind === "Playing") return "gamepad";
    if (kind === "Spotify") return "music";
    if (kind === "Listening") return "headphones";
    if (kind === "Streaming") return "globe";
    if (kind === "Watching") return "eye";
    if (kind === "Competing") return "crown";
    if (kind === "Hang") return "message";
  }

  /** The setting that turns this kind's icons on. */
  static setting(kind: string) {
    if (kind === "Playing") return "playing";
    if (kind === "Spotify") return "spotify";
    if (kind === "Listening") return "listening";
    if (kind === "Streaming") return "streaming";
    if (kind === "Watching") return "watching";
    if (kind === "Competing") return "competing";
    if (kind === "Hang") return "hang";
  }
  static special(kind: string) {
    return kind === "Spotify" || kind === "Streaming";
  }
}

register({
  member_decorate(request) {
    return onMember(hydrate(new MemberRequest(), request));
  },
  activate() {
    start();
  },
  input(input: Input) {
    start();
    if (input.kind === "menu" && input.action === "hide") {
      const target = input.target;
      const id = discordId(target) ?? target;
      const index = findPosition(sequence(ignoredPeople), (person) =>
        equal(discordId(person.id) ?? person.id, id),
      );
      if (index != null) {
        ignoredPeople.splice(index, 1);
        ui.toast("Their activity icons show again once the member list redraws");
      } else {
        readMembers();
        const name = currentNames[id] ?? "Someone";
        ui.toast(`Hid ${name}'s activity icons, once the member list redraws`);
        const avatar = avatars[id] ?? "";
        ignoredPeople.push(
          Object.assign(new Person(), {
            id: target,
            name,
            avatar,
          }),
        );
      }
      saveLists();
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const { id, value } = input;
      pageInput(id, value);
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
  },
});
