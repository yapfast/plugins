import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as peopleLib from "../../kit/people";
import * as scopeLib from "../../kit/scope";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const HELD = 2000;
export function links(body) {
  let out = [];
  for (const item1 of h.items(
    h.split(
      body,
      (c) => h.is_whitespace(c) || h.equal(c, "<") || h.equal(c, ">") || h.equal(c, "(") || h.equal(c, ")"),
    ),
  )) {
    let word = item1;
    let value2 = h.find_map(
      h.iter([
        "https://discord.com/channels/",
        "https://canary.discord.com/channels/",
        "https://ptb.discord.com/channels/",
        "https://discordapp.com/channels/",
      ]),
      (prefix) => h.strip_prefix(word, prefix),
    );
    if (!(value2 != null)) {
      continue;
    }
    let rest = value2;
    let parts = h.collect(h.split(rest, ["/", "?", "#"]));
    if (h.len(parts) >= 3 && textLib.is_snowflake(parts[1]) && textLib.is_snowflake(parts[2])) {
      out = h.append(out, [`discord:${parts[0]}:${parts[1]}`, parts[2]]);
    }
  }
  h.dedup(out);
  return out;
}
export const SECTIONS = [["Previews", ["automod_embeds", "most", "length", "author", "jump", "own"]]];
export const LIST_MODES = [
  ["blacklist", "Blacklist"],
  ["whitelist", "Whitelist"],
];
export function stamp(at, offset_minutes) {
  let seconds = h.integer(Math.trunc(at / 1000)) + offset_minutes * 60;
  let value3 = [h.div_euclid(seconds, 86_400), h.rem_euclid(seconds, 86_400)];
  let days = value3[0];
  let day = value3[1];
  let z = days + 719_468;
  let era = h.div_euclid(z, 146_097);
  let doe = h.rem_euclid(z, 146_097);
  let yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  let doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  let mp = Math.trunc((5 * doy + 2) / 153);
  let date = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  let month4;
  if (mp < 10) {
    month4 = mp + 3;
  } else {
    month4 = mp - 9;
  }

  let year = yoe + era * 400 + Number(month4 <= 2);
  let name = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][
    h.integer(month4 - 1)
  ];
  return `${date} ${name} ${year}, ${h.format(Math.trunc(day / 3600), "02")}:${h.format(Math.trunc((day % 3600) / 60), "02")}`;
}
export function readable(text, names, time) {
  let out = "";
  let rest = text;
  {
    let value5;
    let open;
    while (((value5 = h.find(rest, "<")), value5 != null) && ((open = value5), true)) {
      out += rest.slice(0, open);
      let after = rest.slice(open + 1, undefined);
      let value6 = h.filter(h.find(after, ">"), (close) => close <= 64);
      if (!(value6 != null)) {
        out = h.append(out, "<");
        rest = after;
        continue;
      }
      let close = value6;
      let inside = after.slice(0, close);
      let digits = (s) => !h.is_empty(s) && /^[0-9]*$/.test(s);
      let replaced7;
      {
        let value8;
        let id;
        if (
          ((value8 = h.filter(h.strip_prefix(inside, "@&"), (id) => digits(id))), value8 != null) &&
          ((id = value8), true)
        ) {
          id;
          replaced7 = "@role";
        } else {
          let value9;
          let id;
          if (
            ((value9 = h.filter(
              h.map(h.strip_prefix(inside, "@"), (id) => h.strip_prefix(id, "!") ?? id),
              (id) => digits(id),
            )),
            value9 != null) &&
            ((id = value9), true)
          ) {
            replaced7 = h.map_or_else(
              h.get(names, id),
              () => "@user",
              (name) => `@${name}`,
            );
          } else {
            if (h.is_some_and(h.strip_prefix(inside, "#"), digits)) {
              replaced7 = "#channel";
            } else {
              let value10;
              let emoji;
              if (
                ((value10 = h.otherwise(h.strip_prefix(inside, "a:"), () => h.strip_prefix(inside, ":"))),
                value10 != null) &&
                ((emoji = value10), true)
              ) {
                replaced7 = h.map(
                  h.filter(h.split_once(emoji, ":"), (arg12) => {
                    let name = arg12[0];
                    let id = arg12[1];
                    return !h.is_empty(name) && digits(id);
                  }),
                  (arg11) => {
                    let name = arg11[0];
                    return `:${name}:`;
                  },
                );
              } else {
                let stamp14 = h.strip_prefix(inside, "t:");
                if (stamp14 != null) {
                  replaced7 = h.map(
                    h.and_then(h.split(stamp14, ":").next(), (unix) => h.ok(h.parse(unix))),
                    time,
                  );
                } else {
                  replaced7 = undefined;
                }
              }
            }
          }
        }
      }
      {
        const value15 = replaced7;
        if (value15 != null) {
          let words = value15;
          out += words;
        } else if (value15 == null) {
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
export function place_labels() {
  return Object.assign(scopeLib.Labels.default_(), { servers: "Servers", channels: "Channels and DMs" });
}
export function people_labels() {
  return Object.assign(peopleLib.Labels.default_(), {
    list: "Users",
    add: "Add a user",
    search: "Search for a user",
  });
}
export class Embeds {
  host = new hostLib.Host();
  places = scopeLib.Picker.default_();
  people = peopleLib.Picker.default_();
  held = Object.create(null);
  order = [];
  jumps = Object.create(null);
  asked = [];
  channels = Object.create(null);
  icons = Object.create(null);
  offset = 0;
  names = Object.create(null);
  $hold(message) {
    let value16 = h.map(textLib.message_id(message.id), h.to_owned);
    if (!(value16 != null)) {
      return;
    }
    let id = value16;
    let author = textLib.person_id(message.author.id);
    if (!h.is_empty(author)) {
      let name =
        h.filter(h.clone(message.author.display_name), (name) => !h.is_empty(name.trim())) ??
        h.clone(message.author.name);
      if (!h.is_empty(name) && h.len(this.names) < 4000) {
        h.insert(this.names, author, name);
      }
    }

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
  $decorate(request) {
    if (request.own && !this.host.boolean("own")) {
      return undefined;
    }

    let found = links(request.body);
    if (h.is_empty(found)) {
      return undefined;
    }

    let most = h.integer(h.clamp(hostLib.integer(this.host, "most"), 1, 5));
    let length = h.integer(h.clamp(hostLib.integer(this.host, "length"), 40, 2000));
    let automod = !h.equal(this.host.string("automod_embeds"), "never");
    let whitelist = h.equal(this.host.string("list_mode"), "whitelist");
    let poster_listed = this.people.people.$listed(request.author);
    let rows = [];
    let found19 = h.collect(
      h
        .filter(h.iter(found), (arg18) => {
          let room = arg18[0];
          return h.equal(poster_listed || this.places.scope.$covers(room), whitelist);
        })
        .take(most),
    );
    for (const item20 of h.items(found19)) {
      let room = item20[0];
      let message = item20[1];
      if (!h.contains_key(this.held, message) && !h.contains(this.asked, message)) {
        this.asked = h.append(this.asked, h.clone(message));
        this.$ask("messages.get", { room: room, message: message }, `get:${message}`);
      }

      {
        const value21 = h.get(this.held, message);
        if (value21 != null) {
          let linked = value21;
          {
            if (!h.is_empty(rows)) {
              rows = h.append(rows, uiLib.row([uiLib.divider()]));
            }

            let value22 = this.$place(room);
            let label = value22[0];
            let icon = value22[1];
            rows = h.append(
              rows,
              (() => {
                if (h.is_empty(icon)) {
                  return uiLib.row([uiLib.muted(label)]);
                } else {
                  return uiLib.row([
                    { kind: "image", src: icon, text: label, width: 16, height: 16, round: true },
                    uiLib.muted(label),
                  ]);
                }
              })(),
            );
            let actions = [];
            if (this.host.boolean("jump")) {
              h.insert(this.jumps, h.clone(request.message), [h.clone(room), h.clone(message)]);
              actions = h.append(actions, uiLib.ghost("jump", "Jump to message"));
            }

            let name = h.clone(linked.author.display_name) ?? h.clone(linked.author.name);
            let when23;
            if (linked.at > 0) {
              when23 = stamp(linked.at, this.offset);
            } else {
              when23 = "";
            }

            if (this.host.boolean("author") && !automod) {
              let avatar =
                h.filter(h.clone(linked.author.avatar), (src) => h.starts_with(src, "https://")) ?? "";
              let author = uiLib.small(uiLib.list_row(avatar, name, when23, true, actions));
              if (!h.is_empty(avatar)) {
                author["width"] = 24;
              }

              rows = h.append(rows, uiLib.row([author]));
            } else {
              if (!h.is_empty(actions)) {
                rows = h.append(rows, uiLib.end_buttons(actions));
              }
            }

            let offset = this.offset;
            let readable24 = readable(linked.body, this.names, (unix) =>
              stamp(h.integer(Math.max(unix, 0)) * 1000, offset),
            );
            let words = uiLib.clip(readable24, length);
            let words25;
            if (automod && this.host.boolean("author")) {
              words25 = `**${name}**: ${words}`;
            } else {
              words25 = words;
            }

            rows = h.append(rows, uiLib.row([uiLib.text(words25)]));
          }
        } else if (value21 == null) {
        }
      }
    }
    if (h.is_empty(rows)) {
      return undefined;
    }

    return indexLib.Decoration.card(uiLib.tree(rows)).$into_answer();
  }
  $place(room) {
    let channel = h.map(h.get(this.channels, room), (name) => `#${name}`);
    {
      const value26 = textLib.room_parts(room);
      if (value26 != null && value26[0] === "@me") {
        return [
          h.map_or_else(
            channel,
            () => "Direct Message",
            (name) => `Direct Message - ${h.trim_start_matches(name, "#")}`,
          ),
          "",
        ];
      } else if (value26 != null) {
        let server = value26[0];
        {
          let icon = h.clone(h.get(this.icons, server)) ?? "";
          return [
            h.map_or_else(
              channel,
              () => "Server",
              (name) => `Server - ${name}`,
            ),
            icon,
          ];
        }
      } else if (value26 == null) {
        return ["Server", ""];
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
    let value28 = answer;
    if (!h.has(value28, "ok")) {
      return;
    }
    let value = value28.ok;
    if (h.equal(tag, "rooms")) {
      for (const item29 of h.items(h.iter(h.as_array(value)))) {
        let room = item29;
        {
          let value30;
          let id;
          let name;
          if (
            ((value30 = [h.as_str(room?.["id"]), h.as_str(room?.["name"])]),
            value30[0] != null && value30[1] != null) &&
            ((id = value30[0]), true) &&
            ((name = value30[1]), true)
          ) {
            h.insert(this.channels, id, name);
          }
        }
      }
    } else {
      if (h.equal(tag, "locale")) {
        this.offset = h.as_i64(value?.["utc_offset_minutes"]) ?? 0;
      } else {
        if (h.equal(tag, "servers")) {
          for (const item31 of h.items(h.iter(h.as_array(value)))) {
            let server = item31;
            {
              let value32;
              let id;
              let icon;
              if (
                ((value32 = [
                  h.as_str(server?.["id"]),
                  h.filter(h.as_str(server?.["icon"]), (icon) => h.starts_with(icon, "https://")),
                ]),
                value32[0] != null && value32[1] != null) &&
                ((id = value32[0]), true) &&
                ((icon = value32[1]), true)
              ) {
                h.insert(this.icons, id, icon);
              }
            }
          }
        } else {
          if (h.equal(tag, "history")) {
            for (const item33 of h.items(h.clone(h.as_array(value)) ?? [])) {
              let message = item33;
              {
                let value34;
                let message35;
                if (((value34 = message), !h.failed(value34)) && ((message35 = value34), true)) {
                  this.$hold(message35);
                }
              }
            }
          } else {
            let value36;
            let message;
            if (
              h.starts_with(tag, "get:") &&
              ((value36 = value), !h.failed(value36)) &&
              ((message = value36), true)
            ) {
              this.$hold(message);
            }
          }
        }
      }
    }
  }
  $page() {
    let empty37;
    if (h.equal(this.host.string("list_mode"), "whitelist")) {
      empty37 = "None yet. With a whitelist, links are previewed only when something here is listed.";
    } else {
      empty37 = "None yet, so no links are left out.";
    }

    this.places.labels.empty_only = empty37;
    this.people.labels.empty_only = empty37;
    let rows = formLib.sections(SECTIONS);
    let words = h.collect(
      h.map(h.iter(LIST_MODES), (arg38) => {
        let words = arg38[1];
        return words;
      }),
    );
    let mode = this.host.string("list_mode");
    let chosen = (h.find(h.iter(LIST_MODES), (arg39) => {
      let value = arg39[0];
      return h.equal(value, mode);
    }) ?? LIST_MODES[0])[1];
    rows = h.extended(
      rows,
      uiLib.group("Lists", [
        uiLib.row([uiLib.setting("List mode", "", uiLib.segmented("seg.list_mode", words, chosen))]),
      ]),
    );
    rows = h.extended(rows, this.places.$rows(""));
    rows = h.extended(rows, this.people.$rows("Who posted the link."));
    rows = h.extended(
      rows,
      uiLib.group("Cache", [
        uiLib.row([
          uiLib.setting(
            "Clear the linked message cache",
            "Linked messages are kept while Yapfast runs; cleared, each is read again.",
            uiLib.small(uiLib.secondary("clear", "Clear")),
          ),
        ]),
      ]),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $refresh_page() {
    this.places.$refresh(this.host);
    this.people.$refresh(this.host);
    this.$page();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.places = scopeLib.Picker.default_().$labels(place_labels()).$fixed(true);
    this.people = peopleLib.Picker.default_().$labels(people_labels()).$fixed(true);
    this.places.$load(this.host);
    this.people.$load(this.host);
    this.$refresh_page();
    this.$ask("rooms.list", { limit: 1000 }, "rooms");
    this.$ask("servers.list", {}, "servers");
    this.$ask("app.locale", {}, "locale");
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let late = h.any(h.iter(answers.replies), (arg40) => {
      let tag = arg40[0];
      let answer = arg40[1];
      return (
        h.starts_with(tag, "get:") ||
        ((() => {
          const value41 = h.as_str(tag);
          if (value41 === "rooms" || value41 === "servers") {
            return true;
          } else {
            return false;
          }
        })() &&
          (() => {
            const value42 = answer;
            if (
              h.has(value42, "ok") &&
              Array.isArray(value42.ok) &&
              (() => {
                let list = value42.ok;
                return !h.is_empty(list);
              })()
            ) {
              let list = value42.ok;
              return true;
            } else {
              return false;
            }
          })())
      );
    });
    let redraw = answers.touched();
    for (const item43 of h.items(answers.replies)) {
      let tag = item43[0];
      let answer = item43[1];
      redraw |= this.places.$answered(tag, answer) | this.people.$answered(tag, answer);
    }
    if (answers.touched()) {
      indexLib.redecorate();
    }

    for (const item44 of h.items(answers.replies)) {
      let tag = item44[0];
      let answer = item44[1];
      this.$reply(tag, answer);
    }
    if (redraw) {
      this.$page();
    }

    if (late) {
      indexLib.redecorate();
    }
  }
  $event(_ctx, event) {
    {
      const value45 = event;
      if (value45?.kind === "room_selected") {
        let room = event.room ?? "";
        this.$ask("messages.history", { room: room, limit: 200 }, "history");
      } else if (value45?.kind === "message_create") {
        let value46;
        let message;
        if (((value46 = h.message(event)), value46 != null) && ((message = value46), true)) {
          let author = message.author;
          let name = h.otherwise(h.clone(author.display_name), () => h.clone(author.name));
          this.people.$seen(author.id, name, author.avatar ?? "");
          this.$hold(message);
        }
      } else {
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    {
      let value47;
      let slot;
      let id;
      let value;
      if (
        ((value47 = input), value47?.kind === "widget") &&
        ((slot = value47.slot), true) &&
        ((id = value47.id), true) &&
        ((value = value47.value), true) &&
        h.equal(slot, "settings.page")
      ) {
        if (h.equal(id, "#opened")) {
          this.$refresh_page();
        } else {
          if (h.equal(id, "seg.list_mode")) {
            {
              let value48;
              let mode;
              if (
                ((value48 = h.find(h.iter(LIST_MODES), (arg49) => {
                  let words = arg49[1];
                  return h.equal(words, h.as_str(value));
                })),
                value48 != null) &&
                ((mode = value48[0]), true)
              ) {
                this.host.set("list_mode", mode);
                indexLib.redecorate();
              }
            }
            this.$page();
          } else {
            if (h.equal(id, "clear")) {
              this.held = h.clear(this.held);
              this.order = h.clear(this.order);
              this.asked = h.clear(this.asked);
              this.jumps = h.clear(this.jumps);
              indexLib.redecorate();
              uiLib.toast("Cleared the linked message cache");
            } else {
              let changed =
                this.places.$input(this.host, id, value) || this.people.$input(this.host, id, value);
              if (changed) {
                indexLib.redecorate();
              }

              if (changed | this.places.$take_redraw() | this.people.$take_redraw()) {
                this.$page();
              }
            }
          }
        }

        return;
      }
    }
    {
      let value50;
      let id;
      let subject;
      let value51;
      let room;
      let message;
      if (
        ((value50 = input), value50?.kind === "widget") &&
        ((id = value50.id), true) &&
        ((subject = value50.subject), true) &&
        h.equal(id, "jump") &&
        ((value51 = h.get(this.jumps, h.strip_prefix(subject, "e:") ?? subject)), value51 != null) &&
        ((room = value51[0]), true) &&
        ((message = value51[1]), true)
      ) {
        hostLib.post("messages.jump_to", { room: room, message: message });
      }
    }
  }
}
const plugin = new Embeds();
register({
  decorate(request) {
    return plugin.$decorate(h.hydrate(new indexLib.DecorateRequest(), request));
  },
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
