import { register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  all,
  and_then as andThen,
  as_array as asArray,
  as_bool as asBoolean,
  as_str as asString,
  bytes,
  filter as filterValue,
  find as findItem,
  get as getField,
  has as hasField,
  insert,
  is_ascii_digit as isAsciiDigit,
  is_some_and as matchesValue,
  map as mapValue,
  message as eventMessage,
  split_once as splitOnce,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { Host, appNowMs, integerSetting } from "../../kit/host";
import { Shown, Stack } from "./stack";
import { discord_id, is_dm, is_snowflake, room_parts } from "../../kit/text";
import * as ui from "../../kit/ui";

export const KEEP_MS = 5500;

/** A person's Discord id, however Yapfast wrote it. */
export function plain(id: string) {
  return discord_id(id) ?? id;
}

/** Turns `<@id>`, `<@!id>`, `<@&id>`, `<#id>` and `<:name:id>` into words. */
export function readable(body: string, nameOf: (id: string) => string | undefined) {
  let out = "";
  let rest = body;
  let open;
  while ((open = rest.indexOf("<")) >= 0) {
    out += rest.slice(0, open);
    const after = rest.slice(open + 1);
    const match = findItem(after, ">");
    if (match == null) {
      out += rest.slice(open);
      return out;
    }
    const close = match;
    const inner = after.slice(0, close);
    let words;
    const id = stripPrefix(inner, "@&");
    if (id != null) {
      words = is_snowflake(id) ? "@role" : undefined;
    } else {
      const otherwiseValue = stripPrefix(inner, "@!") ?? stripPrefix(inner, "@");
      if (otherwiseValue != null) {
        const id = otherwiseValue;
        words = is_snowflake(id) ? `@${nameOf(id) ?? "someone"}` : undefined;
      } else {
        const stamp = stripPrefix(inner, "t:");
        if (stamp != null) {
          words = matchesValue(
            stamp.split(":")[0],
            (n) => !!n?.length && all(bytes(n), (b) => isAsciiDigit(b) || b === "-".charCodeAt(0)),
          )
            ? "a date"
            : undefined;
        } else {
          const id = stripPrefix(inner, "#");
          if (id != null) {
            words = is_snowflake(id) ? "#channel" : undefined;
          } else {
            const emoji = stripPrefix(inner, "a:") ?? stripPrefix(inner, ":");
            words = mapValue(
              filterValue(
                andThen(emoji, (e) => splitOnce(e, ":")),
                (item) => {
                  const id = item[1];
                  return is_snowflake(id);
                },
              ),
              (item) => {
                const name = item[0];
                return `:${name}:`;
              },
            );
          }
        }
      }
    }
    const nextWords = words;
    if (nextWords != null) {
      out += nextWords;
    } else {
      out += rest.slice(open, open + close + 2);
    }
    rest = after.slice(close + 1);
  }
  out += rest;
  return out;
}
const host = new Host();

/** The in-app cards on screen. */
const stack = new Stack();
let currentRoom = "";

/** Whether Yapfast is in front (until it says otherwise, it is). */
let focused = false;
const currentNames: Record<string, string> = Object.create(null);

/** Your friends (Friends), and the muted servers and channels (Ignore Muted), as Yapfast last said. */
let friends: string[] = [];
let mutedServers: string[] = [];
let mutedChannels: string[] = [];

/** When they were last asked for. */
let askedAt = 0;

/** Asks for your friends and the muted servers and channels, at most once a minute. */
function refresh() {
  const now = appNowMs();
  if (askedAt !== 0 && Math.max(0, now - askedAt) < 60_000) return;
  askedAt = Math.max(now, 1);
  if (host.boolean("friends")) {
    const answer = host.ask("people.friends", {}, "friends");
    if (answer) processAnswer("friends", answer);
  }
  if (host.boolean("ignore_muted")) {
    const answer = host.ask("servers.list", {}, "servers");
    if (answer) processAnswer("servers", answer);
  }
}

function processAnswer(tag: string, answer: Answer) {
  if (!(hasField(answer, "ok") && Array.isArray(answer.ok))) return;
  const items = answer.ok;
  if (tag === "friends") {
    friends = [
      ...new Set(
        items
          .map((person) => asString(getField(person, "id")))
          .filter((value) => value != null)
          .map(plain),
      ),
    ];
  } else if (tag === "servers") {
    mutedServers = [
      ...new Set(
        items
          .filter((server) => getField(server, "muted") === true)
          .map((server) => asString(getField(server, "id")))
          .filter((value) => value != null),
      ),
    ];
    mutedChannels = [
      ...new Set(
        items
          .flatMap((server) => asArray(getField(server, "muted_channels")) ?? [])
          .map((channel) => asString(channel))
          .filter((value) => value != null),
      ),
    ];
  }
}

/** Ignore Muted: the room's server or the channel itself is muted. */
function withMuted(room: string) {
  const roomPartsValue = room_parts(room);
  if (roomPartsValue == null) return false;
  const [server, channel] = roomPartsValue;
  return mutedServers.includes(server) || mutedChannels.includes(channel);
}

function handleInput(input: Input): undefined {
  if (input.kind === "widget") {
    const id = input.id;
    stack.open(id);
  } else if (input.kind === "dismissed") {
    stack.clear();
  }
}

function activate(): undefined {
  host.load(manifest);
  focused = true;
  refresh();
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  for (const [tag, answer] of answers.replies) {
    processAnswer(tag, answer);
  }
  if (answers.settings.some((key) => key === "friends" || key === "ignore_muted")) {
    askedAt = 0;
    refresh();
  }
}

function handleEvent(event: Event) {
  if (event.kind === "room_selected") {
    currentRoom = event.room ?? "";
    refresh();
  } else if (event.kind === "message_create") {
    const messageValue = eventMessage(event);
    if (messageValue == null) return;
    const message = messageValue;
    insert(currentNames, message.author.id, message.author.name);
    if (message.author.own || event.own) return;
    if (!focused && !host.boolean("when_away")) return;
    const direct = is_dm(message.room);
    if (host.boolean("ignore_muted") && withMuted(message.room)) return;
    const friend = !direct && host.boolean("friends") && friends.includes(plain(message.author.id));
    const wanted =
      (message.mentions_me && host.boolean("mentions")) || friend || (direct && host.boolean("dms"));
    if (!wanted || (message.room === currentRoom && !host.boolean("show_in_active"))) return;
    let place;
    const reply = host.ask(
      "rooms.get",
      {
        room: message.room,
      },
      "room",
    );
    if (reply != null && hasField(reply, "ok")) {
      const room = reply.ok;
      place = asString(getField(room, "name"));
    } else {
      place = undefined;
    }
    const theirs = (name: string) => name === message.author.name || message.author.display_name === name;
    const nextPlace = filterValue(place, (name) => !!name?.length && !(direct && theirs(name))) ?? "DM";
    const names = currentNames;
    const body = readable(message.body, (id: string) => getField(names, id));
    const most = Math.trunc(Math.max(integerSetting(host, "length"), 20));
    const shown = ui.clip(body, most);
    const nextShown = !shown?.length && !!message.attachments?.length ? "sent an attachment" : shown;
    const title = `${message.author.display_name ?? message.author.name} in ${nextPlace}`;
    const card = Shown.card(message.author.avatar, title, nextShown);
    const now = appNowMs();
    stack.push(now, card, message.room, message.id, 3);
    stack.draw(now, KEEP_MS);
  } else if (event.kind === "app_focus") {
    focused = asBoolean(getField(event.payload, "focused")) ?? true;
  }
}

register({
  input: handleInput,
  activate,
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
