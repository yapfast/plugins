import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const HELD = 2000;
export const FETCHES = 8;
export function addresses(text) {
  let lower = text.toLowerCase();
  let found = [];
  let from = 0;
  {
    let value1;
    let offset;
    while (
      ((value1 = h.find(lower.slice(from, undefined), "http")), value1 != null) &&
      ((offset = value1), true)
    ) {
      let start = from + offset;
      let scheme = h.find(h.iter(["https://", "http://"]), (scheme) =>
        h.starts_with(lower.slice(start, undefined), scheme),
      );
      let in_word = h.is_some_and(h.chars(text.slice(0, start)).next_back(), h.is_alphanumeric);
      let value3 = h.filter(scheme, (arg2) => !in_word);
      if (!(value3 != null)) {
        from = start + 4;
        continue;
      }
      let scheme4 = value3;
      let length =
        h.find(
          text.slice(start, undefined),
          (c) =>
            h.is_whitespace(c) ||
            h.is_control(c) ||
            (() => {
              const value5 = c;
              if (value5 === "<" || value5 === ">" || value5 === '"') {
                return true;
              } else {
                return false;
              }
            })(),
        ) ?? h.len(text) - start;
      let end = start + length;
      let count = (slice, wanted) => h.matches(slice, wanted).count();
      {
        let value6;
        let last;
        while (
          ((value6 = h.chars(text.slice(start, end)).next_back()), value6 != null) &&
          ((last = value6), true)
        ) {
          let slice = text.slice(start, end);
          if (
            (() => {
              const value7 = last;
              if (
                value7 === "." ||
                value7 === "," ||
                value7 === ":" ||
                value7 === ";" ||
                value7 === "!" ||
                value7 === "?" ||
                value7 === "'" ||
                value7 === "*" ||
                value7 === "~" ||
                value7 === "|"
              ) {
                return true;
              } else {
                return false;
              }
            })() ||
            (h.equal(last, ")") && count(slice, "(") < count(slice, ")")) ||
            (h.equal(last, "]") && count(slice, "[") < count(slice, "]"))
          ) {
            end -= h.len_utf8(last);
          } else {
            break;
          }
        }
      }
      if (end > start + h.len(scheme4)) {
        found = h.append(found, text.slice(start, end));
      }

      from = Math.max(end, start + h.len(scheme4));
    }
  }
  return found;
}
export function links(body) {
  let out = [];
  for (const item8 of h.items(addresses(body))) {
    let url = item8;
    let lower = url.toLowerCase();
    let rest = h.map(
      h.find(
        h.iter([
          "https://discord.com/channels/",
          "https://canary.discord.com/channels/",
          "https://ptb.discord.com/channels/",
          "https://discordapp.com/channels/",
          "https://www.discord.com/channels/",
        ]),
        (prefix) => h.starts_with(lower, prefix),
      ),
      (prefix) => url.slice(h.len(prefix), undefined),
    );
    let value9 = rest;
    if (!(value9 != null)) {
      continue;
    }
    let rest10 = value9;
    let parts = h.collect(h.split(rest10, ["/", "?", "#"]));
    if (
      h.len(parts) < 3 ||
      !(h.equal(parts[0], "@me") || textLib.is_snowflake(parts[0])) ||
      !textLib.is_snowflake(parts[1]) ||
      !textLib.is_snowflake(parts[2])
    ) {
      continue;
    }

    if (h.iter(out).any((link) => h.equal(link.url, url))) {
      continue;
    }

    out = h.append(
      out,
      Object.assign(new Link(), {
        url: url,
        room: `discord:${parts[0]}:${parts[1]}`,
        server: parts[0],
        message: parts[2],
      }),
    );
  }
  return out;
}
export function bare(id) {
  return textLib.discord_id(id) ?? id;
}
export function one_line(text) {
  let chars = h.collect(h.chars(text));
  let out = "";
  for (const item11 of h.items(h.iter(chars).enumerate())) {
    let at = item11[0];
    let c = item11[1];
    if (
      h.is_control(c) ||
      (() => {
        const value12 = c;
        if (value12 === "\u{2028}" || value12 === "\u{2029}") {
          return true;
        } else {
          return false;
        }
      })()
    ) {
      out = h.append(out, " ");
      continue;
    }

    let joins =
      h.equal(c, "\u{200D}") &&
      at > 0 &&
      at + 1 < h.len(chars) &&
      !h.is_ascii(chars[at - 1]) &&
      !h.is_ascii(chars[at + 1]);
    if (invisible(c) && !joins) {
      continue;
    }

    out = h.append(out, c);
  }
  return h.collect(h.split_whitespace(out)).join(" ");
}
export function invisible(c) {
  return (() => {
    const value13 = c;
    if (
      value13 === "\u{00AD}" ||
      value13 === "\u{034F}" ||
      value13 === "\u{061C}" ||
      value13 === "\u{115F}" ||
      value13 === "\u{1160}" ||
      value13 === "\u{17B4}" ||
      value13 === "\u{17B5}" ||
      value13 === "\u{180E}" ||
      (value13 >= "\u{200B}" && value13 <= "\u{200F}") ||
      (value13 >= "\u{202A}" && value13 <= "\u{202E}") ||
      (value13 >= "\u{2060}" && value13 <= "\u{2064}") ||
      (value13 >= "\u{2066}" && value13 <= "\u{206F}") ||
      value13 === "\u{3164}" ||
      value13 === "\u{FEFF}" ||
      value13 === "\u{FFA0}" ||
      (value13 >= "\u{FFF9}" && value13 <= "\u{FFFB}") ||
      (value13 >= "\u{E0000}" && value13 <= "\u{E007F}")
    ) {
      return true;
    } else {
      return false;
    }
  })();
}
export function clip(text, most) {
  return uiLib.clip(text, Math.max(most, 1));
}
export function when(at_ms, offset) {
  let seconds = h.integer(Math.trunc(at_ms / 1000)) + offset * 60;
  let days = h.div_euclid(seconds, 86_400);
  let of_day = h.rem_euclid(seconds, 86_400);
  let z = days + 719_468;
  let era = h.div_euclid(z, 146_097);
  let doe = z - era * 146_097;
  let yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  let doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  let mp = Math.trunc((5 * doy + 2) / 153);
  let day = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  let month14;
  if (mp < 10) {
    month14 = mp + 3;
  } else {
    month14 = mp - 9;
  }

  let year = yoe + era * 400 + Number(month14 <= 2);
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${day} ${MONTHS[h.integer(month14 - 1)]} ${year}, ${h.format(Math.trunc(of_day / 3600), "02")}:${h.format(Math.trunc((of_day % 3600) / 60), "02")}`;
}
export function readable(text, names, time) {
  let out = "";
  let rest = text;
  {
    let value15;
    let open;
    while (((value15 = h.find(rest, "<")), value15 != null) && ((open = value15), true)) {
      out += rest.slice(0, open);
      let after = rest.slice(open + 1, undefined);
      let value16 = h.filter(h.find(after, ">"), (close) => close <= 64);
      if (!(value16 != null)) {
        out = h.append(out, "<");
        rest = after;
        continue;
      }
      let close = value16;
      let inside = after.slice(0, close);
      let digits = (s) => !h.is_empty(s) && h.bytes(s).all((b) => h.is_ascii_digit(b));
      let replaced17;
      {
        let value18;
        let id;
        if (
          ((value18 = h.filter(h.strip_prefix(inside, "@&"), (id) => digits(id))), value18 != null) &&
          ((id = value18), true)
        ) {
          id;
          replaced17 = "@role";
        } else {
          let value19;
          let id;
          if (
            ((value19 = h.filter(
              h.map(h.strip_prefix(inside, "@"), (id) => h.strip_prefix(id, "!") ?? id),
              (id) => digits(id),
            )),
            value19 != null) &&
            ((id = value19), true)
          ) {
            replaced17 = h.map_or_else(
              h.get(names, id),
              () => "@user",
              (name) => `@${name}`,
            );
          } else {
            if (h.is_some_and(h.strip_prefix(inside, "#"), digits)) {
              replaced17 = "#channel";
            } else {
              let value20;
              let emoji;
              if (
                ((value20 = h.otherwise(h.strip_prefix(inside, "a:"), () => h.strip_prefix(inside, ":"))),
                value20 != null) &&
                ((emoji = value20), true)
              ) {
                replaced17 = h.map(
                  h.filter(h.split_once(emoji, ":"), (arg22) => {
                    let name = arg22[0];
                    let id = arg22[1];
                    return !h.is_empty(name) && digits(id);
                  }),
                  (arg21) => {
                    let name = arg21[0];
                    return `:${name}:`;
                  },
                );
              } else {
                let stamp = h.strip_prefix(inside, "t:");
                if (stamp != null) {
                  replaced17 = h.map(
                    h.and_then(h.split(stamp, ":").next(), (unix) => h.ok(h.parse(unix))),
                    time,
                  );
                } else {
                  replaced17 = undefined;
                }
              }
            }
          }
        }
      }
      {
        const value24 = replaced17;
        if (value24 != null) {
          let words = value24;
          out += words;
        } else if (value24 == null) {
          out = h.append(out, "<");
          out += inside;
          out = h.append(out, ">");
        }
      }
      rest = after.slice(close + 1, undefined);
    }
  }
  out += rest;
  return out;
}
export function describe(message, shape) {
  let head = [];
  {
    let value25;
    let place;
    if (((value25 = shape.place), value25 != null) && ((place = value25), true)) {
      head = h.append(head, one_line(place));
    }
  }
  {
    let value26;
    let time;
    if (((value26 = shape.time), value26 != null) && ((time = value26), true)) {
      head = h.append(head, h.clone(time));
    }
  }
  let line = "";
  if (!h.is_empty(head)) {
    line += `[${head.join(" · ")}] `;
  }

  if (shape.author) {
    let name =
      h.filter(h.clone(message.author.display_name), (name) => !h.is_empty(name.trim())) ??
      h.clone(message.author.name);
    let name27 = one_line(name);
    if (!h.is_empty(name27)) {
      line += `${clip(name27, 40)}: `;
    }
  }

  let body = one_line(message.body);
  let files = "";
  if (shape.attachments && !h.is_empty(message.attachments)) {
    let names = h.collect(h.map(h.iter(message.attachments), (file) => one_line(file.name)));
    files = `📎 ${clip(names.join(", "), 80)}`;
  }

  if (h.is_empty(body) && h.is_empty(files)) {
    line += "(no text)";
  } else {
    line += clip(body, shape.length);
    if (!h.is_empty(files)) {
      if (!h.is_empty(body)) {
        line = h.append(line, " ");
      }

      line += files;
    }
  }

  return clip(line.trim(), 280);
}
export function page() {
  let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
  let rows = uiLib.group("Tooltips", [form(["on_link", "own", "loading"])]);
  rows = h.extended(
    rows,
    uiLib.group("What a tooltip shows", [
      form(["length", "author", "channel", "server", "time", "attachments"]),
    ]),
  );
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}
export class Link {
  url = "";
  room = "";
  server = "";
  message = "";
}
export class Shape {
  length = 0;
  author = false;
  place = undefined;
  time = undefined;
  attachments = false;
}
export class Tooltips {
  host = new hostLib.Host();
  held = Object.create(null);
  order = [];
  asked = [];
  wanted = [];
  fetching = false;
  failed = [];
  rooms = Object.create(null);
  servers = Object.create(null);
  names = Object.create(null);
  open = "";
  offset = 0;
  $hold(message) {
    let id = bare(message.id);
    {
      let value28;
      let author;
      if (
        ((value28 = textLib.discord_id(message.author.id)), value28 != null) &&
        ((author = value28), true)
      ) {
        let name =
          h.filter(h.clone(message.author.display_name), (name) => !h.is_empty(name.trim())) ??
          h.clone(message.author.name);
        if (!h.is_empty(name) && h.len(this.names) < 4000) {
          h.insert(this.names, author, name);
        }
      }
    }
    h.remove(this.asked, id);
    h.remove(this.failed, id);
    if (h.insert(this.held, h.clone(id), message) == null) {
      h.push_back(this.order, id);
      while (h.len(this.order) > HELD) {
        let old = h.pop_front(this.order);
        if (old != null) {
          h.remove(this.held, old);
        }
      }
    }
  }
  $ask(method, payload, tag) {
    let answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.$reply(tag, answer);
    }
  }
  $reply(tag, answer) {
    {
      let id = h.strip_prefix(tag, "get:");
      if (id != null) {
        return (() => {
          const value32 = answer;
          if (h.has(value32, "ok")) {
            let value = value32.ok;
            {
              const value33 = value;
              if (!h.failed(value33)) {
                let message = value33;

                this.$hold(message);
                return true;
              } else if (h.failed(value33)) {
                h.remove(this.asked, id);
                h.insert(this.failed, id);
                return true;
              }
            }
          } else {
            h.remove(this.asked, id);
            h.insert(this.failed, id);
            return true;
          }
        })();
      }
    }
    let value34 = answer;
    if (!h.has(value34, "ok")) {
      return false;
    }
    let value = value34.ok;
    {
      const value35 = tag;
      if (value35 === "history") {
        for (const item36 of h.items(h.clone(h.as_array(value)) ?? [])) {
          let message = item36;
          {
            let value37;
            let message38;
            if (((value37 = message), !h.failed(value37)) && ((message38 = value37), true)) {
              this.$hold(message38);
            }
          }
        }
        return false;
      } else if (value35 === "rooms") {
        for (const item39 of h.items(h.iter(h.as_array(value)))) {
          let room = item39;
          {
            let value40;
            let id;
            let name;
            if (
              ((value40 = [h.as_str(room?.["id"]), h.as_str(room?.["name"])]),
              value40[0] != null && value40[1] != null) &&
              ((id = value40[0]), true) &&
              ((name = value40[1]), true)
            ) {
              h.insert(this.rooms, id, name);
            }
          }
        }
        return false;
      } else if (value35 === "servers") {
        for (const item41 of h.items(h.iter(h.as_array(value)))) {
          let server = item41;
          {
            let value42;
            let id;
            let name;
            if (
              ((value42 = [h.as_str(server?.["id"]), h.as_str(server?.["name"])]),
              value42[0] != null && value42[1] != null) &&
              ((id = value42[0]), true) &&
              ((name = value42[1]), true)
            ) {
              h.insert(this.servers, id, name);
            }
          }
        }
        return true;
      } else if (value35 === "locale") {
        this.offset = h.as_i64(value?.["utc_offset_minutes"]) ?? 0;
        return false;
      } else {
        return false;
      }
    }
  }
  $place(link) {
    let channel = this.host.boolean("channel");
    let server = this.host.boolean("server");
    let parts = [];
    if (channel) {
      const value43 = h.get(this.rooms, link.room);
      if (
        value43 != null &&
        (() => {
          let name = value43;
          return h.equal(link.server, "@me");
        })()
      ) {
        let name = value43;
        parts = h.append(parts, h.clone(name));
      } else if (value43 != null) {
        let name = value43;
        parts = h.append(parts, `#${name}`);
      } else if (value43 == null && (() => h.equal(link.server, "@me"))()) {
        parts = h.append(parts, "a DM");
      } else if (value43 == null) {
      }
    }

    let open_server =
      h.map(textLib.room_parts(this.open), (arg44) => {
        let server45 = arg44[0];
        return server45;
      }) ?? "";
    if (server && !h.equal(link.server, "@me") && !h.equal(link.server, open_server)) {
      let name = h.get(this.servers, link.server);
      if (name != null) {
        parts = h.append(parts, h.clone(name));
      } else {
        parts = h.append(parts, "another server");
      }
    }

    return !h.is_empty(parts) ? (() => parts.join(" in "))() : undefined;
  }
  $decorate(request) {
    if (!this.host.boolean("on_link") || (request.own && !this.host.boolean("own"))) {
      return undefined;
    }

    let found = links(request.body);
    if (h.is_empty(found)) {
      return undefined;
    }

    let shape = Object.assign(new Shape(), {
      length: h.integer(h.clamp(this.host.integer("length"), 20, 280)),
      author: this.host.boolean("author"),
      attachments: this.host.boolean("attachments"),
    });
    let time = this.host.boolean("time");
    let loading = this.host.boolean("loading");
    let tips = [];
    for (const item47 of h.items(h.iter(found).take(16))) {
      let link = item47;
      if (
        !h.contains_key(this.held, link.message) &&
        !h.contains(this.failed, link.message) &&
        h.insert(this.asked, h.clone(link.message))
      ) {
        h.push_back(this.wanted, [h.clone(link.room), h.clone(link.message)]);
        if (!this.fetching) {
          this.fetching = true;
          hostLib.post("timers.after", { interval_ms: 50, tag: "fetch" });
        }
      }

      let text48;
      {
        const value49 = h.get(this.held, link.message);
        if (value49 != null) {
          let message = value49;
          {
            let shape50 = Object.assign(h.clone(shape), {
              place: this.$place(link),
              time: time ? (() => when(message.at, this.offset))() : undefined,
            });
            let offset = this.offset;
            let shown = h.clone(message);
            shown.body = readable(message.body, this.names, (unix) =>
              when(h.integer(Math.max(unix, 0)) * 1000, offset),
            );
            text48 = describe(shown, shape50);
          }
        } else if (value49 == null && (() => h.contains(this.failed, link.message))()) {
          text48 = "Yapfast can't read this message: it may be deleted, or somewhere this account can't see";
        } else if (value49 == null && (() => loading)()) {
          text48 = "Loading the linked message…";
        } else if (value49 == null) {
          continue;
        }
      }
      tips = h.append(tips, indexLib.Tooltip.link(link.url, text48));
    }
    return Object.assign(new indexLib.Decoration(), { tooltips: tips }).$into_answer();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    page();
    this.$ask("app.locale", {}, "locale");
    this.$ask("rooms.list", { limit: 1000 }, "rooms");
    this.$ask("servers.list", {}, "servers");
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let changed = answers.touched();
    for (const item51 of h.items(answers.replies)) {
      let tag = item51[0];
      let answer = item51[1];
      changed |= this.$reply(tag, answer);
    }
    if (changed) {
      indexLib.redecorate();
    }
  }
  $timer(_ctx, tag) {
    if (!h.equal(tag, "fetch")) {
      return undefined;
    }

    this.fetching = false;
    let changed = false;
    for (const item52 of h.items(h.range(0, FETCHES))) {
      let value53 = h.pop_front(this.wanted);
      if (!(value53 != null)) {
        break;
      }
      let room = value53[0];
      let message = value53[1];
      let tag54 = `get:${message}`;
      {
        let answer = this.host.ask("messages.get", { room: room, message: message }, tag54);
        if (answer != null) {
          changed |= this.$reply(tag54, answer);
        }
      }
    }
    if (!h.is_empty(this.wanted)) {
      this.fetching = true;
      hostLib.post("timers.after", { interval_ms: 50, tag: "fetch" });
    }

    if (changed) {
      indexLib.redecorate();
    }

    return undefined;
  }
  $event(_ctx, event) {
    {
      const value56 = event;
      if (value56?.kind === "room_selected") {
        this.open = event.room ?? "";
        this.$ask("rooms.list", { limit: 1000 }, "rooms");
        let room = h.clone(this.open);
        this.$ask("messages.history", { room: room, limit: 100 }, "history");
      } else if (value56?.kind === "message_create" || value56?.kind === "message_update") {
        let value57;
        let message;
        if (((value57 = h.message(event)), value57 != null) && ((message = value57), true)) {
          let linked = h.contains_key(this.held, bare(message.id));
          this.$hold(message);
          if (
            linked &&
            (() => {
              const value58 = event;
              if (value58?.kind === "message_update") {
                return true;
              } else {
                return false;
              }
            })()
          ) {
            indexLib.redecorate();
          }
        }
      } else {
      }
    }
    return undefined;
  }
}
const plugin = new Tooltips();
register({
  decorate(request) {
    return plugin.$decorate(h.hydrate(new indexLib.DecorateRequest(), request));
  },
  activate(data) {
    plugin.$activate({}, data);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
