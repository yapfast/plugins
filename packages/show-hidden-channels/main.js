import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as lookLib from "../../kit/look";
import * as requestLib from "../../kit/request";
import * as rowsLib from "../../kit/rows";
import * as uiLib from "../../kit/ui";
export const VIEW_CHANNEL = 1 << 10;
export function kind_name(kind) {
  const value1 = kind;
  if (value1 === 2) {
    return "voice";
  } else if (value1 === 5) {
    return "announcement";
  } else if (value1 === 13) {
    return "stage";
  } else if (value1 === 15) {
    return "forum";
  } else {
    return "text";
  }
}
export function kind_icon(kind) {
  const value2 = kind;
  if (value2 === 2 || value2 === 13) {
    return "volume";
  } else if (value2 === 5) {
    return "bell";
  } else if (value2 === 15) {
    return "message";
  } else {
    return "hash";
  }
}
export function who_can_see(overwrites) {
  let roles = [];
  let members = 0;
  for (const item3 of h.items(overwrites)) {
    let id = item3[0];
    let member = item3[1];
    let allow = item3[2];
    if (h.equal(allow & VIEW_CHANNEL, 0)) {
      continue;
    }

    if (member) {
      members += 1;
    } else {
      roles = h.append(roles, h.clone(id));
    }
  }
  return [roles, members];
}
export function guild_of(server) {
  return h.discord_server_id(server);
}
export function server_of_room(room) {
  try {
    let value4 = h.requireValue(h.discord_room_parts(room));
    let server = value4[0];
    return !h.equal(server, "@me") ? (() => `discord:${server}`)() : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export function read(list) {
  try {
    return h.collect(
      h.filter_map(h.iter(list), (r) => {
        try {
          return Object.assign(new Hidden(), {
            room: h.requireValue(h.as_str(r?.["room"])),
            name: h.as_str(r?.["name"]) ?? "",
            kind: h.as_u64(r?.["kind"]) ?? 0,
            parent: h.map(h.as_str(r?.["parent"]), h.to_owned),
            position: h.as_i64(r?.["position"]) ?? 0,
            voice: h.as_bool(r?.["voice"]) ?? false,
          });
        } catch (error) {
          return h.propagate(error);
        }
      }),
    );
  } catch (error) {
    return h.propagate(error);
  }
}
export class Hidden {
  room = "";
  name = "";
  kind = 0;
  parent = undefined;
  position = 0;
  voice = false;
}
export class ShowHiddenChannels {
  host = new hostLib.Host();
  server = "";
  servers = Object.create(null);
  listed = [];
  listed_server = "";
  open = [];
  access = Object.create(null);
  roles = Object.create(null);
  $marking() {
    return (
      !h.equal(this.host.string("show_mode"), "lock_icon") ||
      this.host.boolean("info_button") ||
      h.equal(this.host.string("channel_style"), "muted")
    );
  }
  $mark(hidden) {
    let mode = this.host.string("show_mode");
    let muted = h.equal(this.host.string("channel_style"), "muted");
    for (const item5 of h.items(hidden)) {
      let h6 = item5;
      let mark = rowsLib.RowMark.room(h6.room).$muted(muted);
      {
        const value7 = h.as_str(mode);
        if (value7 === "eye_right") {
          mark = mark
            .$badge(lookLib.MemberBadge.new_("", "muted").$icon("eye-off"))
            .$tooltip("Hidden channel");
        } else if (value7 === "lock_right") {
          mark = mark.$badge(lookLib.MemberBadge.new_("", "muted").$icon("lock")).$tooltip("Hidden channel");
        } else {
        }
      }
      if (this.host.boolean("info_button")) {
        mark = mark.$button("info", "eye", "What is known of this channel");
      }

      mark.$send();
    }
  }
  $ask_hidden(server, tag) {
    let tag8 = `${tag}:${server}`;
    {
      let answer = this.host.ask("rooms.hidden", { server: server }, tag8);
      if (answer != null) {
        this.$reply(tag8, answer);
      }
    }
  }
  $reply(tag, answer) {
    try {
      let value10 = h.split_once(tag, ":") ?? [tag, ""];
      let what = value10[0];
      let rest = value10[1];
      {
        const value11 = what;
        if (value11 === "mark") {
          let value12;
          let list;
          if (
            h.equal(rest, this.server) &&
            ((value12 = answer), h.has(value12, "ok") && Array.isArray(value12.ok)) &&
            ((list = value12.ok), true)
          ) {
            this.$mark(read(list));
          }
        } else if (value11 === "list") {
          let value13;
          let list;
          if (
            ((value13 = answer), h.has(value13, "ok") && Array.isArray(value13.ok)) &&
            ((list = value13.ok), true)
          ) {
            this.listed = read(list);
            this.listed_server = rest;
            this.$dialog();
          }
        } else if (value11 === "overwrites") {
          let value14;
          let access;
          if (((value14 = answer), h.has(value14, "ok")) && ((access = value14.ok), true)) {
            let list =
              h.map(h.as_array(access?.["overwrites"]), (a) => {
                try {
                  return h.collect(
                    h.filter_map(h.iter(a), (o) => {
                      try {
                        return [
                          h.requireValue(h.as_str(o?.["id"])),
                          h.equal(h.as_str(o?.["kind"]), "member"),
                          h.and_then(h.as_str(o?.["allow"]), (n) => h.ok(h.parse(n))) ?? 0,
                          h.and_then(h.as_str(o?.["deny"]), (n) => h.ok(h.parse(n))) ?? 0,
                        ];
                      } catch (error) {
                        return h.propagate(error);
                      }
                    }),
                  );
                } catch (error) {
                  return h.propagate(error);
                }
              }) ?? [];
            h.insert(this.access, rest, list);
            this.$dialog();
          }
        } else if (value11 === "roles") {
          let value15;
          let details;
          if (((value15 = answer), h.has(value15, "ok")) && ((details = value15.ok), true)) {
            this.roles =
              h.map(h.as_array(details?.["roles"]), (r) => {
                try {
                  return h.collect(
                    h.filter_map(h.iter(r), (r16) => {
                      try {
                        return [
                          h.requireValue(h.as_str(r16?.["id"])),
                          h.requireValue(h.as_str(r16?.["name"])),
                        ];
                      } catch (error) {
                        return h.propagate(error);
                      }
                    }),
                  );
                } catch (error) {
                  return h.propagate(error);
                }
              }) ?? Object.create(null);
            this.$dialog();
          }
        } else if (value11 === "servers") {
          let value17;
          let list;
          if (
            ((value17 = answer), h.has(value17, "ok") && Array.isArray(value17.ok)) &&
            ((list = value17.ok), true)
          ) {
            this.servers = h.dictionary(
              h.filter_map(h.iter(list), (s) => {
                try {
                  return [
                    guild_of(h.requireValue(h.as_str(s?.["id"]))),
                    h.requireValue(h.as_str(s?.["name"])),
                  ];
                } catch (error) {
                  return h.propagate(error);
                }
              }),
            );
          }
        } else {
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $show(server) {
    let server18 = `discord:${guild_of(server)}`;
    this.open = h.clear(this.open);
    this.access = h.clear(this.access);
    this.listed = h.clear(this.listed);
    this.listed_server = h.clone(server18);
    this.$ask_hidden(server18, "list");
    {
      let value19;
      let answer;
      if (
        this.host.boolean("show_access") &&
        ((value19 = this.host.ask("servers.details", { server: server18 }, "roles:")), value19 != null) &&
        ((answer = value19), true)
      ) {
        this.$reply("roles:", answer);
      }
    }
    this.$dialog();
  }
  $show_room(room) {
    let value20 = server_of_room(room);
    if (!(value20 != null)) {
      return;
    }
    let server = value20;
    this.$show(server);
    this.$toggle(room);
  }
  $toggle(room) {
    {
      let value21;
      let at;
      if (
        ((value21 = h.position(h.iter(this.open), (r) => h.equal(r, room))), value21 != null) &&
        ((at = value21), true)
      ) {
        h.remove(this.open, at);
      } else {
        this.open = h.append(this.open, room);
        if (this.host.boolean("show_access") && !h.contains_key(this.access, room)) {
          let tag = `overwrites:${room}`;
          {
            let answer = this.host.ask("rooms.overwrites", { room: room }, tag);
            if (answer != null) {
              this.$reply(tag, answer);
            }
          }
        }
      }
    }
    this.$dialog();
  }
  $category_name(hidden) {
    let value23 = hidden.parent;
    if (!(value23 != null)) {
      return "No category";
    }
    let parent = value23;
    let guild = guild_of(this.listed_server);
    {
      const value24 = requestLib.Request.new_("rooms.get", { room: `discord:${guild}:${parent}` }).$call();
      if (h.has(value24, "ok")) {
        let v = value24.ok;
        return h.filter(h.as_str(v?.["name"]), (n) => !h.is_empty(n)) ?? "Category";
      } else {
        return "Category";
      }
    }
  }
  $connected(room) {
    const value25 = requestLib.Request.new_("rooms.get", { room: room }).$call();
    if (h.has(value25, "ok")) {
      let v = value25.ok;
      return (
        h.map(h.as_array(v?.["voice"]), (a) =>
          h.collect(h.filter_map(h.iter(a), (p) => h.map(h.as_str(p?.["name"]), h.to_owned))),
        ) ?? []
      );
    } else {
      return [];
    }
  }
  $details(h26) {
    let kind = kind_name(h26.kind);
    let rows = [uiLib.row([uiLib.muted(`This is a hidden ${kind} channel.`)])];
    if (!h26.voice) {
      let what27;
      if (h.equal(h26.kind, 15)) {
        what27 = "posts";
      } else {
        what27 = "messages";
      }

      rows = h.append(
        rows,
        uiLib.row([uiLib.muted(`You can not see the name or ${what27} of this channel.`)]),
      );
    }

    if (this.host.boolean("show_connected") && h26.voice) {
      let people = this.$connected(h26.room);
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.muted(
            (() => {
              if (h.is_empty(people)) {
                return "Nobody is connected, as far as Yapfast knows.";
              } else {
                return `Connected: ${people.join(", ")}`;
              }
            })(),
          ),
        ]),
      );
    }

    if (this.host.boolean("show_access")) {
      let guild = guild_of(this.listed_server);
      let line28;
      {
        const value29 = h.get(this.access, h26.room);
        if (value29 == null) {
          line28 = "Looking up who can see it...";
        } else if (value29 != null) {
          let list = value29;
          {
            let value30 = who_can_see(list);
            let roles = value30[0];
            let members = value30[1];
            let names = h.collect(
              h.map(h.iter(roles), (id) => {
                if (h.equal(id, guild)) {
                  return "@everyone";
                } else {
                  return h.otherwise(h.clone(h.get(this.roles, id)), () => "a role");
                }
              }),
            );
            if (members > 0) {
              names = h.append(
                names,
                (() => {
                  if (h.equal(members, 1)) {
                    return "1 person";
                  } else {
                    return `${members} people`;
                  }
                })(),
              );
            }

            if (h.is_empty(names)) {
              line28 = "Discord doesn't say who can see it.";
            } else {
              line28 = `Can be seen by ${names.join(", ")}`;
            }
          }
        }
      }
      rows = h.append(rows, uiLib.row([uiLib.muted(line28)]));
    }

    return rows;
  }
  $dialog() {
    let name = h.otherwise(h.clone(h.get(this.servers, guild_of(this.listed_server))), () => "this server");
    let rows = [uiLib.row([uiLib.title("Hidden channels")])];
    let count = h.len(this.listed);
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.muted(
          (() => {
            const value31 = count;
            if (value31 === 0) {
              return `No channel of ${name} is hidden from you.`;
            } else if (value31 === 1) {
              return `1 channel of ${name} is hidden from you.`;
            } else {
              let n = value31;
              return `${n} channels of ${name} are hidden from you.`;
            }
          })(),
        ),
      ]),
    );
    if (count > 0) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.muted(
            "Discord only says that these channels exist: their names, topics and messages are not sent to you.",
          ),
        ]),
      );
    }

    let listed = h.clone(this.listed);
    h.sort_by_key(listed, (h32) => [h.clone(h32.parent), h32.voice, h32.position]);
    let last = undefined;
    for (const item33 of h.items(listed)) {
      let h34 = item33;
      if (this.host.boolean("group_by_category") && !h.equal(last, h34.parent)) {
        rows = h.append(rows, uiLib.row([uiLib.caption(this.$category_name(h34))]));
      }

      last = h.clone(h34.parent);
      let open = h.contains(this.open, h34.room);
      let shown35;
      if (h.is_empty(h34.name.trim())) {
        shown35 = "No Access";
      } else {
        shown35 = h.clone(h34.name);
      }

      rows = h.append(
        rows,
        uiLib.row([
          uiLib.glyph(kind_icon(h34.kind), "muted"),
          uiLib.text(uiLib.clip(shown35, 80)),
          uiLib.at_end(
            uiLib.small(
              uiLib.ghost(
                `toggle:${h34.room}`,
                (() => {
                  if (open) {
                    return "Hide details";
                  } else {
                    return "Details";
                  }
                })(),
              ),
            ),
          ),
        ]),
      );
      if (open) {
        rows = h.extended(rows, this.$details(h34));
      }
    }
    uiLib.set_slot("dialog", uiLib.tree(rows));
  }
  $room_selected(room) {
    let value36 = server_of_room(room);
    if (!(value36 != null)) {
      return;
    }
    let server = value36;
    if (h.equal(server, this.server)) {
      return;
    }

    this.server = h.clone(server);
    if (this.$marking()) {
      this.$ask_hidden(server, "mark");
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    {
      let answer = this.host.ask("servers.list", {}, "servers:");
      if (answer != null) {
        this.$reply("servers:", answer);
      }
    }
    {
      let value38;
      let room;
      let value39;
      let id;
      if (
        ((value38 = requestLib.Request.new_("rooms.selected", {}).$call()), h.has(value38, "ok")) &&
        ((room = value38.ok), true) &&
        ((value39 = h.as_str(room?.["id"])), value39 != null) &&
        ((id = value39), true)
      ) {
        this.$room_selected(id);
      }
    }
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let touched = answers.touched();
    for (const item40 of h.items(answers.replies)) {
      let tag = item40[0];
      let answer = item40[1];
      this.$reply(tag, answer);
    }
    if (touched) {
      rowsLib.clear(undefined).$post();
      if (this.$marking() && !h.is_empty(this.server)) {
        let server = h.clone(this.server);
        this.$ask_hidden(server, "mark");
      }
    }
  }
  $event(_ctx, event) {
    {
      let value41;
      let room;
      if (
        h.equal(h.to_string(event.kind), "room_selected") &&
        ((value41 = event.room), value41 != null) &&
        ((room = value41), true)
      ) {
        let room42 = room;
        this.$room_selected(room42);
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    const value43 = input;
    if (
      value43?.kind === "menu" &&
      (() => {
        let action = value43.action;
        let target = value43.target;
        return h.equal(action, "list");
      })()
    ) {
      let action = value43.action;
      let target = value43.target;
      this.$show(target);
    } else if (
      value43?.kind === "widget" &&
      (() => {
        let slot = value43.slot;
        let id = value43.id;
        let subject = value43.subject;
        return h.equal(slot, rowsLib.SLOT) && h.equal(id, "info");
      })()
    ) {
      let slot = value43.slot;
      let id = value43.id;
      let subject = value43.subject;
      this.$show_room(subject);
    } else if (
      value43?.kind === "widget" &&
      (() => {
        let slot = value43.slot;
        let id = value43.id;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value43.slot;
      let id = value43.id;

      let room = h.strip_prefix(id, "toggle:");
      if (room != null) {
        this.$toggle(room);
      }
    } else if (
      value43?.kind === "dismissed" &&
      (() => {
        let slot = value43.slot;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value43.slot;

      this.open = h.clear(this.open);
    } else {
    }
  }
}
const plugin = new ShowHiddenChannels();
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
