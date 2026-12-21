import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as stackLib from "./stack";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const KEEP_MS = 5500;
export function plain(id) {
  return textLib.discord_id(id) ?? id;
}
export function readable(body, name_of) {
  let out = "";
  let rest = body;
  {
    let value1;
    let open;
    while (((value1 = h.find(rest, "<")), value1 != null) && ((open = value1), true)) {
      out += rest.slice(0, open);
      let after = rest.slice(open + 1, undefined);
      let value2 = h.find(after, ">");
      if (!(value2 != null)) {
        out += rest.slice(open, undefined);
        return out;
      }
      let close = value2;
      let inner = after.slice(0, close);
      let words3;
      {
        let id = h.strip_prefix(inner, "@&");
        if (id != null) {
          words3 = textLib.is_snowflake(id) ? (() => "@role")() : undefined;
        } else {
          let value5;
          let id;
          if (
            ((value5 = h.otherwise(h.strip_prefix(inner, "@!"), () => h.strip_prefix(inner, "@"))),
            value5 != null) &&
            ((id = value5), true)
          ) {
            words3 = textLib.is_snowflake(id)
              ? (() => `@${h.otherwise(name_of(id), () => "someone")}`)()
              : undefined;
          } else {
            let stamp = h.strip_prefix(inner, "t:");
            if (stamp != null) {
              words3 = h.is_some_and(
                h.split(stamp, ":").next(),
                (n) =>
                  !h.is_empty(n) &&
                  h.all(h.bytes(n), (b) => h.is_ascii_digit(b) || h.equal(b, "-".charCodeAt(0))),
              )
                ? (() => "a date")()
                : undefined;
            } else {
              let id = h.strip_prefix(inner, "#");
              if (id != null) {
                words3 = textLib.is_snowflake(id) ? (() => "#channel")() : undefined;
              } else {
                let emoji = h.otherwise(h.strip_prefix(inner, "a:"), () => h.strip_prefix(inner, ":"));
                words3 = h.map(
                  h.filter(
                    h.and_then(emoji, (e) => h.split_once(e, ":")),
                    (arg9) => {
                      let id = arg9[1];
                      return textLib.is_snowflake(id);
                    },
                  ),
                  (arg8) => {
                    let name = arg8[0];
                    return `:${name}:`;
                  },
                );
              }
            }
          }
        }
      }
      {
        const value10 = words3;
        if (value10 != null) {
          let words11 = value10;
          out += words11;
        } else if (value10 == null) {
          out += rest.slice(open, open + close + 2);
        }
      }
      rest = after.slice(close + 1, undefined);
    }
  }
  out += rest;
  return out;
}
export class Ping {
  host = new hostLib.Host();
  stack = new stackLib.Stack();
  room = "";
  focused = false;
  names = Object.create(null);
  friends = [];
  muted_servers = [];
  muted_channels = [];
  asked_at = 0;
  $refresh() {
    let now = hostLib.now_ms();
    if (!h.equal(this.asked_at, 0) && h.saturating_sub(now, this.asked_at) < 60_000) {
      return;
    }

    this.asked_at = Math.max(now, 1);
    {
      let value12;
      let answer;
      if (
        this.host.boolean("friends") &&
        ((value12 = this.host.ask("people.friends", {}, "friends")), value12 != null) &&
        ((answer = value12), true)
      ) {
        this.$answer("friends", answer);
      }
    }
    {
      let value13;
      let answer;
      if (
        this.host.boolean("ignore_muted") &&
        ((value13 = this.host.ask("servers.list", {}, "servers")), value13 != null) &&
        ((answer = value13), true)
      ) {
        this.$answer("servers", answer);
      }
    }
  }
  $answer(tag, answer) {
    let value14 = answer;
    if (!(h.has(value14, "ok") && Array.isArray(value14.ok))) {
      return;
    }
    let items = value14.ok;
    {
      const value15 = tag;
      if (value15 === "friends") {
        this.friends = h.unique(
          h.map(
            h.filter_map(h.iter(items), (person) => h.as_str(person?.["id"])),
            plain,
          ),
        );
      } else if (value15 === "servers") {
        this.muted_servers = h.unique(
          h.map(
            h.filter_map(
              h.filter(h.iter(items), (server) => h.equal(server?.["muted"], true)),
              (server) => h.as_str(server?.["id"]),
            ),
            h.to_owned,
          ),
        );
        this.muted_channels = h.unique(
          h.filter_map(
            h.flat_map(h.iter(items), (server) => h.clone(h.as_array(server?.["muted_channels"])) ?? []),
            (channel) => h.map(h.as_str(channel), h.to_owned),
          ),
        );
      } else {
      }
    }
  }
  $muted(room) {
    let value16 = textLib.room_parts(room);
    if (!(value16 != null)) {
      return false;
    }
    let server = value16[0];
    let channel = value16[1];
    return h.contains(this.muted_servers, server) || h.contains(this.muted_channels, channel);
  }
  $input(_ctx, input) {
    const value17 = input;
    if (value17?.kind === "widget") {
      let id = value17.id;

      this.stack.$open(id);
    } else if (value17?.kind === "dismissed") {
      this.stack.$clear();
    } else {
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.focused = true;
    this.$refresh();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item18 of h.items(answers.replies)) {
      let tag = item18[0];
      let answer = item18[1];
      this.$answer(tag, answer);
    }
    if (h.any(h.iter(answers.settings), (key) => h.equal(key, "friends") || h.equal(key, "ignore_muted"))) {
      this.asked_at = 0;
      this.$refresh();
    }
  }
  $event(_ctx, event) {
    {
      const value19 = event;
      if (value19?.kind === "room_selected") {
        this.room = event.room ?? "";
        this.$refresh();
      } else if (value19?.kind === "message_create") {
        let value20 = h.message(event);
        if (!(value20 != null)) {
          return undefined;
        }
        let message = value20;
        h.insert(this.names, h.clone(message.author.id), h.clone(message.author.name));
        if (message.author.own || event.own) {
          return undefined;
        }

        if (!this.focused && !this.host.boolean("when_away")) {
          return undefined;
        }

        let direct = textLib.is_dm(message.room);
        if (this.host.boolean("ignore_muted") && this.$muted(message.room)) {
          return undefined;
        }

        let friend =
          !direct && this.host.boolean("friends") && h.contains(this.friends, plain(message.author.id));
        let wanted =
          (message.mentions_me && this.host.boolean("mentions")) ||
          friend ||
          (direct && this.host.boolean("dms"));
        if (!wanted || (h.equal(message.room, this.room) && !this.host.boolean("show_in_active"))) {
          return undefined;
        }

        let place21;
        {
          const value22 = this.host.ask("rooms.get", { room: message.room }, "room");
          if (value22 != null && h.has(value22, "ok")) {
            let room = value22.ok;
            place21 = h.map(h.as_str(room?.["name"]), h.to_owned);
          } else {
            place21 = undefined;
          }
        }
        let theirs = (name) =>
          h.equal(name, message.author.name) || h.equal(message.author.display_name, h.as_str(name));
        let place23 = h.otherwise(
          h.filter(place21, (name) => !h.is_empty(name) && !(direct && theirs(name))),
          () => "DM",
        );
        let names = this.names;
        let body = readable(message.body, (id) => h.clone(h.get(names, id)));
        let most = h.integer(Math.max(hostLib.integer(this.host, "length"), 20));
        let shown = uiLib.clip(body, most);
        let shown24;
        if (h.is_empty(shown) && !h.is_empty(message.attachments)) {
          shown24 = "sent an attachment";
        } else {
          shown24 = shown;
        }

        let title = `${message.author.display_name ?? message.author.name} in ${place23}`;
        let card = stackLib.Shown.card(message.author.avatar, title, shown24);
        let now = hostLib.now_ms();
        this.stack.$push(now, card, message.room, message.id, 3);
        this.stack.$draw(now, KEEP_MS);
      } else if (true && (() => h.equal(h.to_string(event.kind), "app_focus"))()) {
        this.focused = h.as_bool(event.payload?.["focused"]) ?? true;
      } else {
      }
    }
    return undefined;
  }
}
const plugin = new Ping();
register({
  input(input) {
    plugin.$input(input, input);
  },
  activate(data) {
    plugin.$activate({}, data);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
