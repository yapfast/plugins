import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host } from "../../kit/host";
import { MemberBadge } from "../../kit/look";
import { Request } from "../../kit/request";
import * as rowsLib from "../../kit/rows";
import * as uiLib from "../../kit/ui";

export const VIEW_CHANNEL = 1 << 10;

/** What a channel type number is called. */
export function kindName(kind: number) {
  if (kind === 2) return "voice";
  if (kind === 5) return "announcement";
  if (kind === 13) return "stage";
  if (kind === 15) return "forum";
  return "text";
}

export function kindIcon(kind: number) {
  if (kind === 2 || kind === 13) return "volume";
  if (kind === 5) return "bell";
  if (kind === 15) return "message";
  return "hash";
}

/** Who an overwrite list lets see the channel: role ids and a count of members. An allow of View Channel counts; the server's own id is `@everyone`. */
export function whoCanSee(overwrites: [string, boolean, number, number][]) {
  let roles = [];
  let members = 0;
  for (const item of overwrites) {
    const id = item[0];
    const member = item[1];
    const allow = item[2];
    if ((allow & VIEW_CHANNEL) === 0) continue;
    if (member) {
      members += 1;
    } else {
      roles = h.append(roles, h.clone(id));
    }
  }
  return [roles, members];
}

export function guildOf(server: string) {
  return h.discord_server_id(server);
}

export function serverOfRoom(room: string) {
  try {
    const requireValueResult = h.requireValue(h.discord_room_parts(room));
    const server = requireValueResult[0];
    return server !== "@me" ? `discord:${server}` : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}

export function read(list: Json[]) {
  try {
    return h.collect(
      h.filter_map(h.iter(list), (r) => {
        try {
          return Object.assign(new Hidden(), {
            room: h.requireValue(h.as_str(h.get(r, "room"))),
            name: h.as_str(h.get(r, "name")) ?? "",
            kind: h.as_u64(h.get(r, "kind")) ?? 0,
            parent: h.as_str(h.get(r, "parent")),
            position: h.as_i64(h.get(r, "position")) ?? 0,
            voice: h.as_bool(h.get(r, "voice")) ?? false,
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
  parent: string | undefined = undefined;
  position = 0;
  voice = false;
}

export class ShowHiddenChannels {
  host = new Host();

  /** The server the sidebar shows, as `discord:<guild>`. */
  server = "";

  /** Names of the account's servers by id, for the list's heading. */
  servers: Record<string, string> = Object.create(null);

  /** The channels of the server the list is about. */
  listed: Hidden[] = [];
  listed_server = "";

  /** The channels whose details are open, and what Discord said about their overwrites. */
  open: string[] = [];
  access: Record<string, [string, boolean, number, number][]> = Object.create(null);

  /** Role names by role id, for the server the list is about. */
  roles: Record<string, string> = Object.create(null);

  marking() {
    return (
      this.host.string("show_mode") !== "lock_icon" ||
      this.host.boolean("info_button") ||
      this.host.string("channel_style") === "muted"
    );
  }

  mark(hidden: Hidden[]) {
    const mode = this.host.string("show_mode");
    const muted = this.host.string("channel_style") === "muted";
    for (const h6 of hidden) {
      let mark = rowsLib.RowMark.room(h6.room).withMuted(muted);
      if (mode === "eye_right") {
        mark = mark.badge(MemberBadge.create("", "muted").withIcon("eye-off")).withTooltip("Hidden channel");
      } else if (mode === "lock_right") {
        mark = mark.badge(MemberBadge.create("", "muted").withIcon("lock")).withTooltip("Hidden channel");
      }
      if (this.host.boolean("info_button")) {
        mark = mark.button("info", "eye", "What is known of this channel");
      }
      mark.send();
    }
  }

  askHidden(server: string, tag: string) {
    const nextTag = `${tag}:${server}`;
    const answer = this.host.ask(
      "rooms.hidden",
      {
        server,
      },
      nextTag,
    );
    if (answer != null) {
      this.handleReply(nextTag, answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    try {
      const entry = h.split_once(tag, ":") ?? [tag, ""];
      const [what, rest] = entry;
      if (what === "mark") {
        let list;
        if (
          h.equal(rest, this.server) &&
          h.has(answer, "ok") &&
          Array.isArray(answer.ok) &&
          ((list = answer.ok), true)
        ) {
          this.mark(read(list));
        }
      } else if (what === "list") {
        if (h.has(answer, "ok") && Array.isArray(answer.ok)) {
          const list = answer.ok;
          this.listed = read(list);
          this.listed_server = rest;
          this.dialog();
        }
      } else if (what === "overwrites") {
        if (h.has(answer, "ok")) {
          const access = answer.ok;
          const list =
            h.map(h.as_array(h.get(access, "overwrites")), (a) => {
              try {
                return h.collect(
                  h.filter_map(h.iter(a), (o) => {
                    try {
                      return [
                        h.requireValue(h.as_str(o?.id)),
                        h.as_str(o?.kind) === "member",
                        h.and_then(h.as_str(o?.allow), (n) => h.ok(h.parse(n))) ?? 0,
                        h.and_then(h.as_str(o?.deny), (n) => h.ok(h.parse(n))) ?? 0,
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
          this.dialog();
        }
      } else if (what === "roles") {
        if (h.has(answer, "ok")) {
          const details = answer.ok;
          this.roles =
            h.map(h.as_array(h.get(details, "roles")), (r) => {
              try {
                return h.collect(
                  h.filter_map(h.iter(r), (r16) => {
                    try {
                      return [h.requireValue(h.as_str(r16?.id)), h.requireValue(h.as_str(r16?.name))];
                    } catch (error) {
                      return h.propagate(error);
                    }
                  }),
                );
              } catch (error) {
                return h.propagate(error);
              }
            }) ?? Object.create(null);
          this.dialog();
        }
      } else if (what === "servers") {
        if (h.has(answer, "ok") && Array.isArray(answer.ok)) {
          const list = answer.ok;
          this.servers = h.dictionary(
            h.filter_map(h.iter(list), (s) => {
              try {
                return [
                  guildOf(h.requireValue(h.as_str(h.get(s, "id")))),
                  h.requireValue(h.as_str(h.get(s, "name"))),
                ];
              } catch (error) {
                return h.propagate(error);
              }
            }),
          );
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** Opens the list for a server (`discord:<guild>` or the bare id). */
  show(server: string) {
    const nextServer = `discord:${guildOf(server)}`;
    this.open = h.clear(this.open);
    this.access = h.clear(this.access);
    this.listed = h.clear(this.listed);
    this.listed_server = nextServer;
    this.askHidden(nextServer, "list");
    let entry;
    let answer;
    if (
      this.host.boolean("show_access") &&
      ((entry = this.host.ask(
        "servers.details",
        {
          server: nextServer,
        },
        "roles:",
      )),
      entry != null) &&
      ((answer = entry), true)
    ) {
      this.handleReply("roles:", answer);
    }
    this.dialog();
  }

  /** Opens one channel's details in the list, from its row's button. */
  showRoom(room: string) {
    const serverOfRoomResult = serverOfRoom(room);
    if (serverOfRoomResult == null) return;
    const server = serverOfRoomResult;
    this.show(server);
    this.toggle(room);
  }

  toggle(room: string) {
    const at = h.position(h.iter(this.open), (r) => r === room);
    if (at != null) {
      h.remove(this.open, at);
    } else {
      this.open.push(room);
      if (this.host.boolean("show_access") && !h.contains_key(this.access, room)) {
        const tag = `overwrites:${room}`;
        const answer = this.host.ask(
          "rooms.overwrites",
          {
            room,
          },
          tag,
        );
        if (answer != null) {
          this.handleReply(tag, answer);
        }
      }
    }
    this.dialog();
  }

  categoryName(hidden: Hidden) {
    const nextParent = hidden.parent;
    if (nextParent == null) return "No category";
    const guild = guildOf(this.listed_server);
    const callResult = Request.create("rooms.get", {
      room: `discord:${guild}:${nextParent}`,
    }).call();
    if (h.has(callResult, "ok")) {
      const v = callResult.ok;
      return h.filter(h.as_str(h.get(v, "name")), (n) => !h.is_empty(n)) ?? "Category";
    } else {
      return "Category";
    }
  }

  connected(room: string) {
    const callResult = Request.create("rooms.get", {
      room,
    }).call();
    if (h.has(callResult, "ok")) {
      const v = callResult.ok;
      return (
        h.map(h.as_array(h.get(v, "voice")), (a) =>
          h.collect(h.filter_map(h.iter(a), (p) => h.as_str(p?.name))),
        ) ?? []
      );
    } else {
      return [];
    }
  }

  details(h26: Hidden) {
    const kind = kindName(h26.kind);
    let rows = [uiLib.row([uiLib.muted(`This is a hidden ${kind} channel.`)])];
    if (!h26.voice) {
      const what = h26.kind === 15 ? "posts" : "messages";
      rows.push(uiLib.row([uiLib.muted(`You can not see the name or ${what} of this channel.`)]));
    }
    if (this.host.boolean("show_connected") && h26.voice) {
      const people = this.connected(h26.room);
      rows.push(
        uiLib.row([
          uiLib.muted(
            people.length === 0
              ? "Nobody is connected, as far as Yapfast knows."
              : `Connected: ${people.join(", ")}`,
          ),
        ]),
      );
    }
    if (this.host.boolean("show_access")) {
      const guild = guildOf(this.listed_server);
      let line;
      const list = h.get(this.access, h26.room);
      if (list == null) {
        line = "Looking up who can see it...";
      } else {
        const whoCanSeeResult = whoCanSee(list);
        const [roles, members] = whoCanSeeResult;
        let names = h.collect(
          h.map(h.iter(roles), (id) => {
            if (h.equal(id, guild)) return "@everyone";
            return h.otherwise(h.clone(h.get(this.roles, id)), () => "a role");
          }),
        );
        if (members > 0) {
          names.push(members === 1 ? "1 person" : `${members} people`);
        }
        if (names.length === 0) {
          line = "Discord doesn't say who can see it.";
        } else {
          line = `Can be seen by ${names.join(", ")}`;
        }
      }
      rows.push(uiLib.row([uiLib.muted(line)]));
    }
    return rows;
  }

  dialog() {
    const name = h.otherwise(h.clone(h.get(this.servers, guildOf(this.listed_server))), () => "this server");
    let rows = [uiLib.row([uiLib.title("Hidden channels")])];
    const count = this.listed.length;
    rows.push(
      uiLib.row([
        uiLib.muted(
          (() => {
            if (count === 0) return `No channel of ${name} is hidden from you.`;
            if (count === 1) return `1 channel of ${name} is hidden from you.`;
            return `${count} channels of ${name} are hidden from you.`;
          })(),
        ),
      ]),
    );
    if (count > 0) {
      rows.push(
        uiLib.row([
          uiLib.muted(
            "Discord only says that these channels exist: their names, topics and messages are not sent to you.",
          ),
        ]),
      );
    }
    const listed = h.clone(this.listed);
    h.sort_by_key(listed, (h32) => [h.clone(h32.parent), h32.voice, h32.position]);
    let last = undefined;
    for (const h34 of h.items(listed)) {
      if (this.host.boolean("group_by_category") && !h.equal(last, h34.parent)) {
        rows.push(uiLib.row([uiLib.caption(this.categoryName(h34))]));
      }
      last = h.clone(h34.parent);
      const open = h.contains(this.open, h34.room);
      const shown = h.is_empty(h34.name.trim()) ? "No Access" : h.clone(h34.name);
      rows.push(
        uiLib.row([
          uiLib.glyph(kindIcon(h34.kind), "muted"),
          uiLib.text(uiLib.clip(shown, 80)),
          uiLib.at_end(uiLib.small(uiLib.ghost(`toggle:${h34.room}`, open ? "Hide details" : "Details"))),
        ]),
      );
      if (open) {
        rows = h.extended(rows, this.details(h34));
      }
    }
    uiLib.set_slot("dialog", uiLib.tree(rows));
  }

  roomSelected(room: string) {
    const serverOfRoomResult = serverOfRoom(room);
    if (serverOfRoomResult == null) return;
    const server = serverOfRoomResult;
    if (h.equal(server, this.server)) return;
    this.server = h.clone(server);
    if (this.marking()) {
      this.askHidden(server, "mark");
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    const answer = this.host.ask("servers.list", {}, "servers:");
    if (answer != null) {
      this.handleReply("servers:", answer);
    }
    const callResult = Request.create("rooms.selected", {}).call();
    let entry;
    let id;
    if (h.has(callResult, "ok")) {
      const room = callResult.ok;
      if (((entry = h.as_str(h.get(room, "id"))), entry != null) && ((id = entry), true)) {
        this.roomSelected(id);
      }
    }
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    const touched = answers.touched();
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
    if (touched) {
      rowsLib.clear(undefined).post();
      if (this.marking() && this.server.length !== 0) {
        const server = this.server;
        this.askHidden(server, "mark");
      }
    }
  }

  handleEvent(event: Event) {
    let entry;
    let room;
    if (event.kind === "room_selected" && ((entry = event.room), entry != null) && ((room = entry), true)) {
      const nextRoom = room;
      this.roomSelected(nextRoom);
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu" && input.action === "list") {
      const target = input.target;
      this.show(target);
    } else if (input.kind === "widget" && input.slot === rowsLib.SLOT && input.id === "info") {
      const subject = input.subject;
      this.showRoom(subject);
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const room = h.strip_prefix(id, "toggle:");
      if (room != null) {
        this.toggle(room);
      }
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      this.open = h.clear(this.open);
    }
  }
}

const plugin = new ShowHiddenChannels();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
