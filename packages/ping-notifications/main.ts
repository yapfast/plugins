import { register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, integerSetting } from "../../kit/host";
import { Shown, Stack } from "./stack";
import { discord_id, is_dm, is_snowflake, room_parts } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const KEEP_MS = 5500;

/** A person's Discord id, however Yapfast wrote it. */
export function plain(id: string) {
  return discord_id(id) ?? id;
}

/** Turns `<@id>`, `<@!id>`, `<@&id>`, `<#id>` and `<:name:id>` into words. */
export function readable(body: string, nameOf: any) {
  let out = "";
  let rest = body;
  let entry;
  let open;
  while (((entry = h.find(rest, "<")), entry != null) && ((open = entry), true)) {
    out += rest.slice(0, open);
    const after = rest.slice(open + 1);
    const findResult = h.find(after, ">");
    if (findResult == null) {
      out += rest.slice(open);
      return out;
    }
    const close = findResult;
    const inner = after.slice(0, close);
    let words;
    const id = h.strip_prefix(inner, "@&");
    if (id != null) {
      words = is_snowflake(id) ? "@role" : undefined;
    } else {
      const otherwiseResult = h.otherwise(h.strip_prefix(inner, "@!"), () => h.strip_prefix(inner, "@"));
      if (otherwiseResult != null) {
        const id = otherwiseResult;
        words = is_snowflake(id) ? `@${h.otherwise(nameOf(id), () => "someone")}` : undefined;
      } else {
        const stamp = h.strip_prefix(inner, "t:");
        if (stamp != null) {
          words = h.is_some_and(
            h.split(stamp, ":").next(),
            (n) => !h.is_empty(n) && h.all(h.bytes(n), (b) => h.is_ascii_digit(b) || b === "-".charCodeAt(0)),
          )
            ? "a date"
            : undefined;
        } else {
          const id = h.strip_prefix(inner, "#");
          if (id != null) {
            words = is_snowflake(id) ? "#channel" : undefined;
          } else {
            const emoji = h.otherwise(h.strip_prefix(inner, "a:"), () => h.strip_prefix(inner, ":"));
            words = h.map(
              h.filter(
                h.and_then(emoji, (e) => h.split_once(e, ":")),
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

export class Ping {
  host = new Host();

  /** The in-app cards on screen. */
  stack = new Stack();
  room = "";

  /** Whether Yapfast is in front (until it says otherwise, it is). */
  focused = false;
  names: Record<string, string> = Object.create(null);

  /** Your friends (Friends), and the muted servers and channels (Ignore Muted), as Yapfast last said. */
  friends: string[] = [];
  muted_servers: string[] = [];
  muted_channels: string[] = [];

  /** When they were last asked for. */
  asked_at = 0;

  /** Asks for your friends and the muted servers and channels, at most once a minute. */
  refresh() {
    const now = appNowMs();
    if (this.asked_at !== 0 && h.saturating_sub(now, this.asked_at) < 60_000) return;
    this.asked_at = Math.max(now, 1);
    {
      let entry;
      let answer;
      if (
        this.host.boolean("friends") &&
        ((entry = this.host.ask("people.friends", {}, "friends")), entry != null) &&
        ((answer = entry), true)
      ) {
        this.answer("friends", answer);
      }
    }
    {
      let entry;
      let answer;
      if (
        this.host.boolean("ignore_muted") &&
        ((entry = this.host.ask("servers.list", {}, "servers")), entry != null) &&
        ((answer = entry), true)
      ) {
        this.answer("servers", answer);
      }
    }
  }

  answer(tag: string, answer: Answer) {
    if (!(h.has(answer, "ok") && Array.isArray(answer.ok))) return;
    const items = answer.ok;
    if (tag === "friends") {
      this.friends = h.unique(
        h.map(
          h.filter_map(h.iter(items), (person) => h.as_str(h.get(person, "id"))),
          plain,
        ),
      );
    } else if (tag === "servers") {
      this.muted_servers = h.unique(
        h.filter_map(
          h.filter(h.iter(items), (server) => h.get(server, "muted") === true),
          (server) => h.as_str(h.get(server, "id")),
        ),
      );
      this.muted_channels = h.unique(
        h.filter_map(
          h.flat_map(h.iter(items), (server) => h.clone(h.as_array(h.get(server, "muted_channels"))) ?? []),
          (channel) => h.as_str(channel),
        ),
      );
    }
  }

  /** Ignore Muted: the room's server or the channel itself is muted. */
  withMuted(room: string) {
    const roomPartsResult = room_parts(room);
    if (roomPartsResult == null) return false;
    const [server, channel] = roomPartsResult;
    return h.contains(this.muted_servers, server) || h.contains(this.muted_channels, channel);
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const id = input.id;
      this.stack.open(id);
    } else if (input.kind === "dismissed") {
      this.stack.clear();
    }
  }

  activate() {
    this.host.load(manifest);
    this.focused = true;
    this.refresh();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.answer(tag, answer);
    }
    if (answers.settings.some((key) => key === "friends" || key === "ignore_muted")) {
      this.asked_at = 0;
      this.refresh();
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
      this.refresh();
    } else if (event?.kind === "message_create") {
      const messageResult = h.message(event);
      if (messageResult == null) return;
      const message = messageResult;
      h.insert(this.names, h.clone(message.author.id), h.clone(message.author.name));
      if (message.author.own || event.own) return;
      if (!this.focused && !this.host.boolean("when_away")) return;
      const direct = is_dm(message.room);
      if (this.host.boolean("ignore_muted") && this.withMuted(message.room)) return;
      const friend =
        !direct && this.host.boolean("friends") && h.contains(this.friends, plain(message.author.id));
      const wanted =
        (message.mentions_me && this.host.boolean("mentions")) ||
        friend ||
        (direct && this.host.boolean("dms"));
      if (!wanted || (h.equal(message.room, this.room) && !this.host.boolean("show_in_active"))) return;
      let place;
      const askResult = this.host.ask(
        "rooms.get",
        {
          room: message.room,
        },
        "room",
      );
      if (askResult != null && h.has(askResult, "ok")) {
        const room = askResult.ok;
        place = h.as_str(h.get(room, "name"));
      } else {
        place = undefined;
      }
      const theirs = (name: string) =>
        name === message.author.name || h.equal(message.author.display_name, name);
      const nextPlace = h.otherwise(
        h.filter(place, (name) => !h.is_empty(name) && !(direct && theirs(name))),
        () => "DM",
      );
      const names = this.names;
      const body = readable(message.body, (id: string) => h.clone(h.get(names, id)));
      const most = Math.trunc(Math.max(integerSetting(this.host, "length"), 20));
      const shown = uiLib.clip(body, most);
      const nextShown = h.is_empty(shown) && !h.is_empty(message.attachments) ? "sent an attachment" : shown;
      const title = `${message.author.display_name ?? message.author.name} in ${nextPlace}`;
      const card = Shown.card(message.author.avatar, title, nextShown);
      const now = appNowMs();
      this.stack.push(now, card, message.room, message.id, 3);
      this.stack.draw(now, KEEP_MS);
    } else if (event.kind === "app_focus") {
      this.focused = h.as_bool(h.get(event.payload, "focused")) ?? true;
    }
  }
}

const plugin = new Ping();
register({
  input(input: Input) {
    plugin.handleInput(input);
  },

  activate() {
    plugin.activate();
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
