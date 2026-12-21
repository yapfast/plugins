import { register, type Answer, type Batch, type Command, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, getStored, integerSetting, post, putStored, removeStored } from "../../kit/host";
import * as uiLib from "../../kit/ui";

/** `at` (milliseconds since 1970) as the local time of day, `HH:MM`. */
export function timeOfDay(at: number, offsetMinutes: number) {
  const minutes = h.rem_euclid(Math.trunc(Math.trunc(Math.trunc(at / 1000)) / 60) + offsetMinutes, 1440);
  return `${h.format(Math.trunc(minutes / 60), "02")}:${h.format(minutes % 60, "02")}`;
}
export const SHOWN = 250;
export const SETTLE_MS = 20_000;

/** `people.friends` or `servers.list` as id to name and picture. */
export function known(answer: Answer, picture: string) {
  try {
    if (!(h.has(answer, "ok") && Array.isArray(answer.ok))) return;
    const items = answer.ok;
    return h.dictionary(
      h.filter_map(h.iter(items), (item) => {
        try {
          const id = h.requireValue(h.as_str(h.get(item, "id")));
          const name = h.as_str(h.get(item, "display_name")) ?? h.as_str(h.get(item, "name")) ?? id;
          const nextPicture =
            h.filter(h.as_str(h.get(item, picture)), (p) => h.starts_with(p, "https://")) ?? "";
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
        } catch (error) {
          return h.propagate(error);
        }
      }),
    );
  } catch (error) {
    return h.propagate(error);
  }
}

/** The ones in `before` and not in `now`, when `now` looks loaded: an empty list after a full one is Yapfast not having it yet, not everyone gone. */
export function gone(before: Record<string, Known>, now: Record<string, Known>) {
  if (h.is_empty(now)) return [];
  return h.collect(
    h.map(
      h.filter(h.iter(before), (item) => {
        const id = item[0];
        return !h.contains_key(now, id);
      }),
      (item) => item[1],
    ),
  );
}

export function what(kind: string, payload: any) {
  return (() => {
    if (kind === "relationship_remove" && payload?.was === "friend")
      return ["friend_removed", "{user} removed you as a friend."];
    if (kind === "relationship_remove")
      return ["request_gone", "A friend request from {user} has been removed."];
    if (kind === "server_remove") return ["server_gone", "You were removed from the server {user}."];
    if (kind === "group_dm_remove") return ["group_gone", "You were removed from the group {user}."];
    if (kind === "relationship_add") return ["friend_added", "{user} is your friend now."];
    if (kind === "relationship_request" && payload?.incoming === true)
      return ["request_in", "{user} sent you a friend request."];
  })();
}

export class Notifier {
  host = new Host();
  names: Record<string, string> = Object.create(null);
  avatars: Record<string, string> = Object.create(null);

  /** Who the toast on screen is about, which a click on it opens. */
  shown = "";

  /** The lists as Yapfast answered them this time, for Offline Removals: `undefined` until answered. */
  friends_now: Record<string, Known> | undefined = undefined;
  servers_now: Record<string, Known> | undefined = undefined;

  /** Whether this start's lists are compared with the kept ones yet. */
  compared = false;

  /** Minutes the local clock is ahead of UTC, for the log's times. */
  offset = 0;

  /** Tells of a change as the original does: a notification with the person's avatar or the server's icon, which opens the person's profile when clicked, and a notice at the top as well when asked for. */
  tell(words: string, at: number, picture: string, person: string) {
    const how = this.host.string("how");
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
          ? uiLib.list_row(nextPicture, words, "", false, [])
          : uiLib.list_choice("profile", nextPicture, words, "", true, false);
      row.width = 40;
      row.round = round;
      this.shown = person;
      uiLib.set_slot("toast", uiLib.tree([uiLib.row([row])]));
    }
    if (this.host.boolean("notices")) {
      uiLib.notice(words);
    }
    const keep = Math.trunc(h.clamp(integerSetting(this.host, "keep"), 0, 1000));
    if (keep > 0) {
      let log = getStored(this.host, "log") ?? [];
      log = h.append(log, [at, words, nextPicture, round]);
      const over = h.saturating_sub(h.len(log), keep);
      h.drain(log, h.range(0, over));
      putStored(this.host, "log", log);
    }
  }

  withName(person: string) {
    return h.otherwise(h.clone(h.get(this.names, person)), () => `User ${person}`);
  }

  ask(method: string, payload: Json | object, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    const parts = h.splitn(tag, 3, "|");
    const entry = [parts.next(), parts.next(), parts.next()] as const;
    if (!(entry[0] != null && entry[1] != null && entry[2] != null)) return;
    const person = entry[0];
    const words = entry[1];
    const at = entry[2];
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      const name = h.as_str(h.get(value, "display_name")) ?? h.as_str(h.get(value, "name"));
      if (name != null) {
        h.insert(this.names, person, name);
      }
      const asStrResult = h.as_str(h.get(value, "avatar"));
      if (asStrResult != null) {
        const avatar = asStrResult;
        h.insert(this.avatars, person, avatar);
      }
    }
    const line = h.replace(words, "{user}", this.withName(person));
    const avatar = h.clone(h.get(this.avatars, person)) ?? "";
    this.tell(line, h.parse(at) ?? 0, avatar, person);
  }

  /** The settings page: Vencord's rows in its order, then the port's own. */
  page() {
    let rows = uiLib.group("General", [
      uiLib.row([uiLib.settings_form(["notices", "offline_removals", "how", "keep"])]),
    ]);
    rows = h.extended(
      rows,
      uiLib.group("Removed", [
        uiLib.row([uiLib.settings_form(["friend_removed", "request_gone", "server_gone", "group_gone"])]),
      ]),
    );
    rows = h.extended(
      rows,
      uiLib.group("Added", [uiLib.row([uiLib.settings_form(["friend_added", "request_in"])])]),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  /** Reads the friends and servers lists, for Offline Removals. */
  readLists() {
    this.friends_now = undefined;
    this.servers_now = undefined;
    for (const item of [
      ["people.friends", "snap.friends"],
      ["servers.list", "snap.servers"],
    ]) {
      const [method, tag] = item;
      const answer = this.host.ask(method, {}, tag);
      if (answer != null) {
        this.listed(tag, answer);
      }
    }
  }

  /** One list answered; with both, the first time this start, what went while Yapfast was closed is told, and the lists are kept. */
  listed(tag: string, answer: Answer) {
    if (tag === "snap.friends") {
      this.friends_now = known(answer, "avatar") ?? "";
    } else if (tag === "snap.servers") {
      this.servers_now = known(answer, "icon") ?? "";
    } else {
      return;
    }
    const entry = [h.clone(this.friends_now), h.clone(this.servers_now)] as const;
    if (!(entry[0] != null && entry[1] != null)) return;
    const [friends, servers] = entry;
    const before = getStored(this.host, "snapshot") ?? new Snapshot();
    if (!this.compared) {
      this.compared = true;
      if (this.host.boolean("offline_removals")) {
        if (this.host.boolean("friend_removed")) {
          for (const friend of gone(before.friends, friends)) {
            this.tell(`You are no longer friends with ${friend.name}.`, appNowMs(), friend.picture, "");
          }
        }
        if (this.host.boolean("server_gone")) {
          for (const server of gone(before.servers, servers)) {
            this.tell(`You are no longer in the server ${server.name}.`, appNowMs(), server.picture, "");
          }
        }
      }
    }
    const nextFriends = h.is_empty(friends) ? before.friends : friends;
    const nextServers = h.is_empty(servers) ? before.servers : servers;
    putStored(
      this.host,
      "snapshot",
      Object.assign(new Snapshot(), {
        friends: nextFriends,
        servers: nextServers,
      }),
    );
  }

  activate() {
    this.host.load(manifest);
    this.page();
    const askResult = this.host.ask("app.locale", {}, "locale");
    if (askResult != null && h.has(askResult, "ok")) {
      const value = askResult.ok;
      this.offset = h.as_i64(h.get(value, "utc_offset_minutes")) ?? 0;
    }
    post("timers.after", {
      interval_ms: SETTLE_MS,
      tag: "offline",
    });
  }

  handleTimer(tag: string) {
    if (tag === "offline") {
      this.readLists();
    }
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (h.starts_with(tag, "snap.")) {
        this.listed(tag, answer);
      } else if (tag === "locale") {
        if (h.has(answer, "ok")) {
          const value = answer.ok;
          this.offset = h.as_i64(h.get(value, "utc_offset_minutes")) ?? 0;
        }
      } else {
        this.handleReply(tag, answer);
      }
    }
  }

  handleEvent(event: Event) {
    if (this.compared) {
      this.readLists();
    }
    const whatResult = what(event.kind, event.payload);
    if (whatResult == null) return;
    const [setting, words] = whatResult;
    if (!this.host.boolean(setting)) return;
    const payload = event.payload;
    const person = h.as_str(h.get(payload, "person")) ?? "";
    const filterResult = h.filter(h.as_str(h.get(payload, "avatar")), (item) => !h.is_empty(person));
    if (filterResult != null) {
      const picture = filterResult;
      h.insert(this.avatars, h.clone(person), picture);
    }
    const nextFilterResult = h.filter(h.as_str(h.get(payload, "name")), (name) => !h.is_empty(name));
    if (nextFilterResult != null) {
      const name = nextFilterResult;
      if (!h.is_empty(person)) {
        h.insert(this.names, h.clone(person), name);
      }
      const picture =
        h.otherwise(h.as_str(h.get(payload, "icon")), () => h.clone(h.get(this.avatars, person))) ?? "";
      const line = h.replace(words, "{user}", name);
      this.tell(line, event.at, picture, person);
      return;
    }
    if (h.contains_key(this.names, person)) {
      const line = h.replace(words, "{user}", this.withName(person));
      const avatar = h.clone(h.get(this.avatars, person)) ?? "";
      this.tell(line, event.at, avatar, person);
    } else {
      const tag = `${person}|${words}|${event.at}`;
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
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      if (slot === "settings.page") {
        if (id === "#opened") {
          this.page();
        }
        return;
      }
    }
    if (input.kind === "widget") {
      const id = input.id;
      if (id === "profile" && this.shown.length !== 0) {
        uiLib.open_profile(this.shown, undefined);
      }
    }
  }

  handleCommand(command: Command) {
    if (command.name === "relationships-clear") {
      removeStored(this.host, "log");
      return {
        notice: {
          text: "Cleared the log",
        },
      };
    }
    const log = getStored(this.host, "log") ?? [];
    let rows = [uiLib.row([uiLib.title("Friends and servers lately")])];
    if (h.is_empty(log)) {
      rows.push(
        uiLib.row([
          uiLib.empty_state(
            "users",
            "Nothing has happened yet",
            "Friends, requests, servers and groups you lose show up here.",
          ),
        ]),
      );
    } else {
      const said =
        h.len(log) > SHOWN
          ? `The newest ${SHOWN} of ${h.len(log)}, newest first. /relationships-clear forgets them.`
          : "The newest first. /relationships-clear forgets them.";
      rows.push(uiLib.row([uiLib.muted(said)]));
      rows = h.extended(
        rows,
        h.map(h.rev(h.iter(log)).take(SHOWN), (entry) => {
          const callResult = Logged.parts(
            Array.isArray(entry)
              ? {
                  variant: entry.length === 2 ? "Plain" : "Pictured",
                  data: entry,
                }
              : entry,
          );
          if (!callResult) return uiLib.row([]);
          const at = callResult[0];
          const words = callResult[1];
          const picture = callResult[2];
          const round = callResult[3];
          const row = uiLib.list_row(picture, words, timeOfDay(at, this.offset), round, []);
          row.width = 32;
          return uiLib.row([row]);
        }),
      );
    }
    uiLib.dialog(uiLib.tree(rows));
    return "none";
  }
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

export class Logged {
  static parts(kind: any) {
    const entry = kind;
    if (entry?.variant === "Pictured") {
      const at = entry.data[0];
      const words = entry.data[1];
      const picture = entry.data[2];
      const round = entry.data[3];
      return [at, words, picture, round];
    } else if (entry?.variant === "Plain") {
      const at = entry.data[0];
      const words = entry.data[1];
      return [at, words, "", true];
    }
  }
}

const plugin = new Notifier();
register({
  activate() {
    plugin.activate();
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
