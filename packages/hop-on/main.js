import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export function matches(pattern, body) {
  if (h.is_empty(pattern.trim())) {
    return false;
  }

  return h.is_ok_and(new h.Pattern(pattern).$case_insensitive(true).$build(), (re) => re.$is_match(body));
}
export function readable(raw) {
  let out = "";
  let rest = raw;
  {
    let value1;
    let at;
    while (((value1 = h.find(rest, "<")), value1 != null) && ((at = value1), true)) {
      out += rest.slice(0, at);
      let tail = rest.slice(at, undefined);
      let value2 = h.find(tail, ">");
      if (!(value2 != null)) {
        break;
      }
      let end = value2;
      let inner = tail.slice(1, end);
      let word3;
      if (h.starts_with(inner, "@&")) {
        word3 = "@role";
      } else {
        if (h.starts_with(inner, "@")) {
          word3 = "@user";
        } else {
          if (h.starts_with(inner, "#")) {
            word3 = "#channel";
          } else {
            let value4;
            let emoji;
            if (
              ((value4 = h.otherwise(h.strip_prefix(inner, "a:"), () => h.strip_prefix(inner, ":"))),
              value4 != null) &&
              ((emoji = value4), true)
            ) {
              word3 = h.map(
                h.filter(h.split(emoji, ":").next(), (name) => !h.is_empty(name)),
                (name) => `:${name}:`,
              );
            } else {
              if (h.starts_with(inner, "t:")) {
                word3 = "a date";
              } else {
                word3 = undefined;
              }
            }
          }
        }
      }

      {
        const value5 = word3;
        if (
          value5 != null &&
          (() => {
            let word6 = value5;
            return h.len(inner) < 80 && !h.contains(inner, h.is_whitespace);
          })()
        ) {
          let word6 = value5;

          out += word6;
          rest = tail.slice(end + 1, undefined);
        } else {
          out = h.append(out, "<");
          rest = tail.slice(1, undefined);
        }
      }
    }
  }
  out += rest;
  return out;
}
export function opens(url) {
  let url7 = url.trim();
  if (h.contains(url7.toLowerCase(), "fortnite")) {
    return "Fortnite";
  }

  let value8 = h.split_once(url7, ":");
  if (!(value8 != null)) {
    return "a link";
  }
  let scheme = value8[0];
  let rest = value8[1];
  {
    const value9 = h.as_str(scheme.toLowerCase());
    if (value9 === "com.epicgames.launcher") {
      return "the Epic Games Launcher";
    } else if (value9 === "steam") {
      return "Steam";
    } else if (value9 === "roblox") {
      return "Roblox";
    } else if (value9 === "spotify") {
      return "Spotify";
    } else if (value9 === "discord") {
      return "Discord";
    } else if (value9 === "minecraft") {
      return "Minecraft";
    } else if (value9 === "battlenet") {
      return "Battle.net";
    } else if (value9 === "origin2") {
      return "the EA app";
    } else if (value9 === "uplay") {
      return "Ubisoft Connect";
    } else {
      return (
        h.filter(
          h.split(h.trim_start_matches(rest, "/"), ["/", "?", "#"]).next(),
          (host) => !h.is_empty(host),
        ) ?? "a link"
      );
    }
  }
}
export class HopOn {
  host = new hostLib.Host();
  room = "";
  blocked = [];
  $refresh() {
    let value10;
    let list;
    if (
      ((value10 = this.host.ask("people.blocked", {}, "blocked")), value10 != null && h.has(value10, "ok")) &&
      ((list = value10.ok), true)
    ) {
      this.$keep(list);
    }
  }
  $keep(list) {
    this.blocked = h.unique(
      h.filter_map(h.iter(h.as_array(list)), (one) =>
        h.map(h.as_str(one?.["id"]), (id) => textLib.person_id(id)),
      ),
    );
  }
  $open_room() {}
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$refresh();
    return undefined;
  }
  $answered(ctx) {
    for (const item11 of h.items(this.host.absorb(ctx).replies)) {
      let tag = item11[0];
      let answer = item11[1];
      {
        let value12;
        let list;
        if (
          ((value12 = [h.equal(tag, "blocked"), answer]), value12[0] === true && h.has(value12[1], "ok")) &&
          ((list = value12[1].ok), true)
        ) {
          this.$keep(list);
        }
      }
    }
  }
  $event(_ctx, event) {
    {
      const value13 = event;
      if (value13?.kind === "room_selected") {
        this.room = event.room ?? "";
      } else if (value13?.kind === "message_create") {
        this.$open_room();
        if (!h.equal(event.room, h.as_str(this.room)) || (event.own && !this.host.boolean("own"))) {
          return undefined;
        }

        let value14 = h.message(event);
        if (!(value14 != null)) {
          return undefined;
        }
        let message = value14;
        if (matches(this.host.string("regex"), message.body)) {
          this.$refresh();
          if (!message.author.own && h.contains(this.blocked, textLib.person_id(message.author.id))) {
            return undefined;
          }

          let who = h.clone(message.author.display_name) ?? h.clone(message.author.name);
          let url = this.host.string("url");
          uiLib.set_slot(
            "toast",
            uiLib.tree([
              uiLib.row([
                uiLib.list_row(
                  "",
                  uiLib.clip(`${who}: ${readable(message.body.trim())}`, 80),
                  `Opens ${opens(url)}`,
                  false,
                  [uiLib.small(uiLib.primary("hop", "Open"))],
                ),
              ]),
            ]),
          );
        }
      } else {
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    let value15;
    let id;
    if (((value15 = input), value15?.kind === "widget") && ((id = value15.id), true) && h.equal(id, "hop")) {
      let url = this.host.string("url");
      if (!h.is_empty(url.trim())) {
        hostLib.post("open.url", { url: url.trim() });
      }

      uiLib.clear_slot("toast");
    }
  }
}
const plugin = new HopOn();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
