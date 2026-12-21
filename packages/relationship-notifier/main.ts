import { register, post, type Answer, type Batch, type Command, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_i64 as asInteger,
  as_str as asString,
  clamp,
  contains_key as containsKey,
  filter as filterValue,
  format,
  get as getField,
  has as hasField,
  insert,
  parse as parseInteger,
  rem_euclid as remEuclid,
} from "../../kit/helpers";
import { Host, appNowMs, getStored, integerSetting, putStored, removeStored } from "../../kit/host";
import * as ui from "../../kit/ui";

/** `at` (milliseconds since 1970) as the local time of day, `HH:MM`. */
export function timeOfDay(at: number, offsetMinutes: number) {
  const minutes = remEuclid(Math.trunc(Math.trunc(Math.trunc(at / 1000)) / 60) + offsetMinutes, 1440);
  return `${format(Math.trunc(minutes / 60), "02")}:${format(minutes % 60, "02")}`;
}
export const SHOWN = 250;
export const SETTLE_MS = 20_000;

/** `people.friends` or `servers.list` as id to name and picture. */
export function known(answer: Answer, picture: string) {
  if (!(hasField(answer, "ok") && Array.isArray(answer.ok))) return;
  const items = answer.ok;
  return Object.fromEntries(
    items
      .map((item) => {
        const id = asString(getField(item, "id"));
        if (id == null) return;
        const name = asString(getField(item, "display_name")) ?? asString(getField(item, "name")) ?? id;
        const nextPicture =
          filterValue(asString(getField(item, picture)), (p) => p.startsWith("https://")) ?? "";
        return [
          id,
          Object.assign(Object.create(null), {
            name,
            ...(nextPicture
              ? {
                  picture: nextPicture,
                }
              : {}),
          }),
        ];
      })
      .filter((value) => value != null),
  );
}

/** The ones in `before` and not in `now`, when `now` looks loaded: an empty list after a full one is Yapfast not having it yet, not everyone gone. */
export function gone(before: Record<string, Known>, now: Record<string, Known>) {
  if (!Object.keys(now).length) return [];
  return Object.entries(before)
    .filter((item) => {
      const id = item[0];
      return !containsKey(now, id);
    })
    .map((item) => item[1]);
}

export function what(kind: string, payload: Event["payload"]) {
  {
    if (kind === "relationship_remove" && getField(payload, "was") === "friend")
      return ["friend_removed", "{user} removed you as a friend."];
    if (kind === "relationship_remove")
      return ["request_gone", "A friend request from {user} has been removed."];
    if (kind === "server_remove") return ["server_gone", "You were removed from the server {user}."];
    if (kind === "group_dm_remove") return ["group_gone", "You were removed from the group {user}."];
    if (kind === "relationship_add") return ["friend_added", "{user} is your friend now."];
    if (kind === "relationship_request" && getField(payload, "incoming") === true)
      return ["request_in", "{user} sent you a friend request."];
  }
}
const host = new Host();
const names: Record<string, string> = Object.create(null);
const avatars: Record<string, string> = Object.create(null);

/** Who the toast on screen is about, which a click on it opens. */
let shown = "";

/** The lists as Yapfast answered them this time, for Offline Removals: `undefined` until answered. */
let friendsNow: Record<string, Known> | undefined = undefined;
let serversNow: Record<string, Known> | undefined = undefined;

/** Whether this start's lists are compared with the kept ones yet. */
let compared = false;

/** Minutes the local clock is ahead of UTC, for the log's times. */
let offset = 0;

/** Tells of a change as the original does: a notification with the person's avatar or the server's icon, which opens the person's profile when clicked, and a notice at the top as well when asked for. */
function tell(words: string, at: number, picture: string, person: string) {
  const how = host.string("how");
  if (how === "notify" || how === "both") {
    post("notify.send", {
      text: words,
    });
  }
  const nextPicture = (picture ?? "").startsWith("https://") ? picture : "";
  const round = person.length !== 0;
  if (how === "toast" || how === "both") {
    const row =
      person.length === 0
        ? ui.list_row(nextPicture, words, "", false, [])
        : ui.list_choice("profile", nextPicture, words, "", true, false);
    row.width = 40;
    row.round = round;
    shown = person;
    ui.set_slot("toast", ui.tree([ui.row([row])]));
  }
  if (host.boolean("notices")) {
    ui.notice(words);
  }
  const keep = Math.trunc(clamp(integerSetting(host, "keep"), 0, 1000));
  if (keep > 0) {
    const log = getStored(host, "log") ?? [];
    log.push([at, words, nextPicture, round]);
    const over = Math.max(0, log.length - keep);
    log.splice(0, over);
    putStored(host, "log", log);
  }
}

function withName(person: string) {
  return getField(names, person) ?? `User ${person}`;
}

function ask(method: string, payload: Json | object, tag: string) {
  const answer = host.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}

function handleReply(tag: string, answer: Answer) {
  const [person, words, ...time] = tag.split("|");
  if (!time.length) return;
  const at = time.join("|");
  if (hasField(answer, "ok")) {
    const value = answer.ok;
    const name = asString(getField(value, "display_name")) ?? asString(getField(value, "name"));
    if (name != null) {
      insert(names, person, name);
    }
    const text = asString(getField(value, "avatar"));
    if (text != null) {
      const avatar = text;
      insert(avatars, person, avatar);
    }
  }
  const line = words.replaceAll("{user}", () => withName(person));
  const avatar = getField(avatars, person) ?? "";
  tell(line, parseInteger(at) ?? 0, avatar, person);
}

/** The settings page: Vencord's rows in its order, then the port's own. */
function page() {
  const rows = ui.group("General", [
    ui.row([ui.settings_form(["notices", "offline_removals", "how", "keep"])]),
  ]);
  rows.push(
    ...ui.group("Removed", [
      ui.row([ui.settings_form(["friend_removed", "request_gone", "server_gone", "group_gone"])]),
    ]),
  );
  rows.push(...ui.group("Added", [ui.row([ui.settings_form(["friend_added", "request_in"])])]));
  ui.set_slot("settings.page", ui.tree(rows));
}

/** Reads the friends and servers lists, for Offline Removals. */
function readLists() {
  friendsNow = undefined;
  serversNow = undefined;
  for (const [method, tag] of [
    ["people.friends", "snap.friends"],
    ["servers.list", "snap.servers"],
  ]) {
    const answer = host.ask(method, {}, tag);
    if (answer != null) {
      listed(tag, answer);
    }
  }
}

/** One list answered; with both, the first time this start, what went while Yapfast was closed is told, and the lists are kept. */
function listed(tag: string, answer: Answer) {
  if (tag === "snap.friends") {
    friendsNow = known(answer, "avatar") ?? "";
  } else if (tag === "snap.servers") {
    serversNow = known(answer, "icon") ?? "";
  } else {
    return;
  }
  const entry = [friendsNow, serversNow] as const;
  if (!(entry[0] != null && entry[1] != null)) return;
  const [friends, servers] = entry;
  const before = getStored(host, "snapshot") ?? new Snapshot();
  if (!compared) {
    compared = true;
    if (host.boolean("offline_removals")) {
      if (host.boolean("friend_removed")) {
        for (const friend of gone(before.friends, friends)) {
          tell(`You are no longer friends with ${friend.name}.`, appNowMs(), friend.picture, "");
        }
      }
      if (host.boolean("server_gone")) {
        for (const server of gone(before.servers, servers)) {
          tell(`You are no longer in the server ${server.name}.`, appNowMs(), server.picture, "");
        }
      }
    }
  }
  const nextFriends = !Object.keys(friends).length ? before.friends : friends;
  const nextServers = !Object.keys(servers).length ? before.servers : servers;
  putStored(
    host,
    "snapshot",
    Object.assign(new Snapshot(), {
      friends: nextFriends,
      servers: nextServers,
    }),
  );
}

function activate(): undefined {
  host.load(manifest);
  page();
  const reply = host.ask("app.locale", {}, "locale");
  if (reply != null && hasField(reply, "ok")) {
    const value = reply.ok;
    offset = asInteger(getField(value, "utc_offset_minutes")) ?? 0;
  }
  post("timers.after", {
    interval_ms: SETTLE_MS,
    tag: "offline",
  });
}

function handleTimer(tag: string) {
  if (tag === "offline") {
    readLists();
  }
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  for (const [tag, answer] of answers.replies) {
    if (tag.startsWith("snap.")) {
      listed(tag, answer);
    } else if (tag === "locale") {
      if (hasField(answer, "ok")) {
        const value = answer.ok;
        offset = asInteger(getField(value, "utc_offset_minutes")) ?? 0;
      }
    } else {
      handleReply(tag, answer);
    }
  }
}

function handleEvent(event: Event) {
  if (compared) {
    readLists();
  }
  const whatValue = what(event.kind, event.payload);
  if (whatValue == null) return;
  const [setting, words] = whatValue;
  if (!host.boolean(setting)) return;
  const payload = event.payload;
  const person = asString(getField(payload, "person")) ?? "";
  const picture = filterValue(asString(getField(payload, "avatar")), (item) => !!person?.length);
  if (picture != null) {
    insert(avatars, person, picture);
  }
  const name = asString(getField(payload, "name")) || undefined;
  if (name != null) {
    if (!!person?.length) {
      insert(names, person, name);
    }
    const picture = asString(getField(payload, "icon")) ?? getField(avatars, person) ?? "";
    const line = words.replaceAll("{user}", () => name);
    tell(line, event.at, picture, person);
    return;
  }
  if (containsKey(names, person)) {
    const line = words.replaceAll("{user}", () => withName(person));
    const avatar = getField(avatars, person) ?? "";
    tell(line, event.at, avatar, person);
  } else {
    const tag = `${person}|${words}|${event.at}`;
    ask(
      "people.get",
      {
        person,
      },
      tag,
    );
  }
}

function handleInput(input: Input): undefined {
  if (input.kind === "widget") {
    const slot = input.slot;
    const id = input.id;
    if (slot === "settings.page") {
      if (id === "#opened") {
        page();
      }
      return;
    }
  }
  if (input.kind === "widget") {
    const id = input.id;
    if (id === "profile" && shown.length !== 0) {
      ui.open_profile(shown, undefined);
    }
  }
}

function handleCommand(command: Command) {
  if (command.name === "relationships-clear") {
    removeStored(host, "log");
    return {
      notice: {
        text: "Cleared the log",
      },
    };
  }
  const log = getStored(host, "log") ?? [];
  const rows = [ui.row([ui.title("Friends and servers lately")])];
  if (!log?.length) {
    rows.push(
      ui.row([
        ui.empty_state(
          "users",
          "Nothing has happened yet",
          "Friends, requests, servers and groups you lose show up here.",
        ),
      ]),
    );
  } else {
    const said =
      log.length > SHOWN
        ? `The newest ${SHOWN} of ${log.length}, newest first. /relationships-clear forgets them.`
        : "The newest first. /relationships-clear forgets them.";
    rows.push(ui.row([ui.muted(said)]));
    rows.push(
      ...[...log]
        .reverse()
        .slice(0, SHOWN)
        .map((entry) => {
          const values = Array.isArray(entry) ? entry : getField(entry, "data");
          if (!Array.isArray(values)) return ui.row([]);
          const [at, words, picture = "", round = true] = values;
          const row = ui.list_row(picture, words, timeOfDay(at, offset), round, []);
          row.width = 32;
          return ui.row([row]);
        }),
    );
  }
  ui.dialog(ui.tree(rows));
  return "none";
}

export class Known {
  toJSON() {
    const result: Partial<this> = {
      ...this,
    };
    if (this.picture.length === 0) delete result.picture;
    return result;
  }
  name = "";
  picture = "";
}

export class Snapshot {
  friends: Record<string, Known> = Object.create(null);
  servers: Record<string, Known> = Object.create(null);
}

register({
  activate,
  input: handleInput,
  command: handleCommand,
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
