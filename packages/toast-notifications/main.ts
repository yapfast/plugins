import { register, type Answer, type Batch, type Event, type Json, type MessageView } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_bool as asBoolean,
  as_i64 as asInteger,
  as_str as asString,
  clone,
  filter as filterValue,
  filter_map as filterMap,
  get as getField,
  has as hasField,
  is_empty as isEmpty,
  items,
  iter as sequence,
  map as mapValue,
  message as kitMessage,
  otherwise,
  partition,
  replace as replaceText,
  rsplit,
  split as splitText,
  take,
  unique,
} from "../../kit/helpers";
import * as channelsLib from "./channels";
import { Host, appNowMs, integerSetting } from "../../kit/host";
import * as peopleLib from "../../kit/people";
import { migrate } from "../../kit/settings";
import { Shown, Stack } from "./stack";
import { Lookup, nameIn, readable } from "./tags";
import { discord_id, is_dm, room_parts } from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const KEEP_MS = 5500;

/** The ids in a comma separated setting. */
export function ids(text: string) {
  return unique(
    filterValue(
      mapValue(splitText(text, ","), (id) => id.trim()),
      (id) => !isEmpty(id),
    ),
  );
}

/** The channel id of a room (`discord:<server>:<channel>`). */
export function channelOf(room: string) {
  return rsplit(room, ":").next() ?? room;
}
const host = new Host();
const stack = new Stack();
let openRoom = "";
/** Whether Yapfast is in front (until it says otherwise, it is). */
let focused = true;
let waiting: any[] = [];
/** Notify For, as a list picked by name. */
let notifyFor: string[] = [];
const channels = new channelsLib.Channels();
/** Your friends, for Friend Server Notifications. */
let friends: string[] = [];
/** The original's Ignore Users, picked by name with their avatars. */
const ignored = peopleLib.Picker.named("ignored_users")
  .withFixed(false)
  .withLabels(
    Object.assign(peopleLib.Labels.defaults(), {
      list: "Ignore Users",
      empty_except: "Nobody yet.",
    }),
  );
/** Names by bare id, from the authors seen and `people.get`, to read a mention. */
const names: Record<string, string> = Object.create(null);
/** Minutes the local clock is east of UTC, for a date in a message. */
let offset = 0;
/** A person's Discord id, however Yapfast wrote it. */
function plain(id: string) {
  return discord_id(id) ?? id;
}
function askFriends() {
  if (!host.boolean("friends")) return;
  const answer = host.ask("people.friends", {}, "friends");
  if (answer != null) handleReply("friends", answer);
}
/** The settings page: the manifest's rows, Notify For as channels picked by name, then the original's Show Example Notification. */
function page() {
  const rows = [uiLib.row([uiLib.settings_form(["max", "dms", "mentions", "friends"])])];
  rows.push(...ignored.rows("People to ignore displaying notifications for."));
  rows.push(
    ...channels.rows(
      "channels",
      "Notify For",
      "Channels to always receive notifications from.",
      "None yet.",
      notifyFor,
    ),
  );
  rows.push(uiLib.row([uiLib.settings_form(["when_away"])]));
  rows.push(
    uiLib.row([
      uiLib.setting(
        "Example Button",
        "Show an example toast notification.",
        uiLib.small(uiLib.secondary("example", "Show example")),
      ),
    ]),
  );
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}
/** The open room: the last one selected, or asked for when this instance never heard one. */
function getOpenRoom() {}
function wanted(message: MessageView) {
  if (message.author.own || ignored.listed(message.author.id)) return false;
  if (message.room === openRoom) return false;
  if (!focused && !host.boolean("when_away")) return false;
  const direct = is_dm(message.room);
  return (
    (host.boolean("dms") && direct) ||
    (host.boolean("mentions") && message.mentions_me) ||
    (!direct && host.boolean("friends") && friends.includes(plain(message.author.id))) ||
    notifyFor.some((id) => id === channelOf(message.room))
  );
}
function show(message: MessageView) {
  const who = message.author.display_name ?? message.author.name;
  const roomName = filterValue(clone(stack.roomName(message.room)), (item) => !is_dm(message.room));
  let body;
  if (message.body.length !== 0) {
    const lookup = Object.assign(new Lookup(), {
      host,
      users: names,
      server: mapValue(room_parts(message.room), (item) => item[0]),
      offset,
    });
    body = uiLib.clip(replaceText(readable(message.body, lookup), "\n", " "), 500);
  } else if (!isEmpty(message.attachments)) {
    body = "Sent a file";
  } else {
    body = "";
  }
  let header;
  const entry = [stack.serverOf(message.room), roomName] as const;
  if (entry[0] != null && entry[1] != null) {
    const server = entry[0][0];
    const icon = entry[0][1];
    const name = entry[1];
    header = [clone(icon), `${uiLib.clip(server, 32)} › #${uiLib.clip(name, 40)}`];
  } else if (entry[0] == null && entry[1] != null) {
    const name = entry[1];
    header = ["", `#${uiLib.clip(name, 60)}`];
  } else {
    header = undefined;
  }
  const shown = Object.assign(Shown.create(message.author.avatar, who, body), {
    header,
  });
  const most = Math.trunc(Math.min(5, Math.max(1, integerSetting(host, "max"))));
  const now = appNowMs();
  stack.push(now, shown, message.room, message.id, most);
  stack.draw(now, KEEP_MS);
}
function arrived(message: MessageView) {
  const name = otherwise(message.author.display_name, () => message.author.name);
  if (ignored.seen(message.author.id, name, message.author.avatar ?? "")) {
    page();
  }
  if (Object.keys(names).length < 4000 && message.author.id.length !== 0) {
    names[plain(message.author.id)] = clone(name);
  }
  getOpenRoom();
  if (!wanted(message)) return;
  place(message);
}
/** Shows `message` once the names of its server and channel are known, asking for them first. */
function place(message: MessageView) {
  if (!is_dm(message.room) && !stack.servers_answered) {
    waiting.push(message);
    if (!stack.servers_asked) {
      stack.servers_asked = true;
      const answer = host.ask("servers.list", {}, "servers");
      if (answer != null) {
        handleReply("servers", answer);
      }
    }
    return;
  }
  if (is_dm(message.room) || stack.roomName(message.room) != null) {
    show(message);
    return;
  }
  const room = message.room;
  waiting.push(message);
  {
    const answer = host.ask(
      "rooms.get",
      {
        room,
      },
      `room:${room}`,
    );
    if (answer != null) {
      handleReply(`room:${room}`, answer);
    }
  }
}
function handleReply(tag: string, answer: Answer) {
  {
    const id = tag.startsWith("person:") ? tag.slice("person:".length) : undefined;
    if (id != null) {
      const result = (() => {
        if (hasField(answer, "ok")) {
          const found = answer.ok;
          return nameIn(found);
        }
      })();
      if (result != null) {
        names[id] = result;
      }
      return;
    }
  }
  if (tag === "locale") {
    if (hasField(answer, "ok")) {
      const value = answer.ok;
      offset = asInteger(getField(value, "utc_offset_minutes")) ?? 0;
    }
    return;
  }
  if (tag === "friends") {
    if (hasField(answer, "ok") && Array.isArray(answer.ok)) {
      const people = answer.ok;
      friends = unique(
        mapValue(
          filterMap(sequence(people), (person) => asString(getField(person, "id"))),
          plain,
        ),
      );
    }
    return;
  }
  if (tag === channelsLib.SERVERS_TAG) {
    if (channels.serversAnswered(answer)) {
      page();
    }
    return;
  }
  if (tag === "servers") {
    if (hasField(answer, "ok")) {
      const value = answer.ok;
      stack.rememberServers(value);
    }
    stack.servers_answered = true;
    for (const message of items(take(waiting, (next) => (waiting = next)))) {
      place(message);
    }
    return;
  }
  const suffix = tag.startsWith("room:") ? tag.slice("room:".length) : undefined;
  if (suffix == null) return;
  if (hasField(answer, "ok")) {
    const value = answer.ok;
    const name = asString(getField(value, "name"));
    if (name != null) {
      stack.rememberRoom(suffix, name);
    }
  }
  const [ready, rest] = partition(
    sequence(take(waiting, (next) => (waiting = next))),
    (m: { room: string }) => m.room === suffix,
  );
  waiting = rest;
  for (const message of ready) {
    show(message);
  }
}
/** The original's example: the account's avatar, a title and a line. */
function example() {
  let avatar;
  const reply = host.ask("account.me", {}, "me");
  if (reply != null && hasField(reply, "ok")) {
    const me = reply.ok;
    avatar = asString(getField(me, "avatar"));
  } else {
    avatar = undefined;
  }
  const shown = Shown.create(avatar, "Example Notification", "This is an example toast notification!");
  const most = Math.trunc(Math.min(5, Math.max(1, integerSetting(host, "max"))));
  const now = appNowMs();
  stack.push(now, shown, "", "", most);
  stack.draw(now, KEEP_MS);
}
function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  const touched = answers.touched();
  const friendsChanged = answers.settings.some((key) => key === "friends");
  let redraw = false;
  for (const [tag, answer] of answers.replies) {
    if (ignored.handleResults(tag, answer)) {
      redraw = true;
    } else {
      handleReply(tag, answer);
    }
  }
  if (redraw && !touched) {
    page();
  }
  if (touched) {
    notifyFor = channelsLib.ids(host.string("channels"));
    if (friendsChanged) {
      askFriends();
    }
    page();
  }
}
function handleEvent(event: Event) {
  if (event?.kind === "room_selected") {
    openRoom = event.room ?? "";
  } else if (event?.kind === "message_create") {
    const message = kitMessage(event);
    if (message != null) {
      arrived(message);
    }
  } else if (event.kind === "app_focus") {
    focused = asBoolean(getField(event.payload, "focused")) ?? true;
  }
}
register({
  activate() {
    host.load(manifest);
    notifyFor = channelsLib.ids(host.string("channels"));
    migrate(host, "ignored", "ignored_users", (old: Json) => {
      const text = asString(old);
      if (text == null) return;
      const people = ids(text).map((id) => ({
        id,
        name: "",
      }));
      return {
        allow: false,
        people,
      };
    });
    ignored.load(host);
    askFriends();
    const answer = host.ask("app.locale", {}, "locale");
    if (answer != null) {
      handleReply("locale", answer);
    }
    page();
    return;
  },
  input(input: Input) {
    if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        ignored.refresh(host);
        channels.refresh(host);
        askFriends();
        page();
      } else if (id === "example") {
        example();
      } else if (ignored.handleInput(host, id, value) || ignored.takeRedraw()) {
        page();
      } else {
        const taken = clone(notifyFor);
        const changed = channels.handleInput("channels", id, value, taken);
        if (changed != null) {
          channelsLib.store(host, "channels", changed);
          notifyFor = changed;
          page();
        } else if (channels.takeRedraw()) {
          page();
        }
      }
    } else if (input.kind === "widget") {
      const id = input.id;
      stack.open(id);
    } else if (input.kind === "dismissed") {
      stack.clear();
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
