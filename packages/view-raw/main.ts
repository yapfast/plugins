import { register, type Answer, type Batch, type Event, type Fields, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, post } from "../../kit/host";
import { discord_id, role_target, room_parts } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const CELL_BYTES = 3900;
export const MAX_CELLS = 24;
export const SENSITIVE = [
  "email",
  "phone",
  "storeCountry",
  "store_country",
  "personalConnectionId",
  "personal_connection_id",
];
export const LOGGER = [
  "editHistory",
  "edit_history",
  "deleted",
  "firstEditTimestamp",
  "first_edit_timestamp",
];

/** Removes `keys` from an object and, one level down, from `author`. */
export function strip(value: Json, keys: string[]) {
  const object = h.as_object_mut(value);
  if (object != null) {
    for (const key of keys) {
      h.remove(object, key);
    }
  }
}

export function canonical(data: Json) {
  if (Array.isArray(data)) {
    h.for_each(h.iter(data), canonical);
  } else if (data && typeof data === "object" && !Array.isArray(data)) {
    const filterResult = h.filter(h.and_then(h.get(data, "room"), h.as_str), (room) =>
      h.starts_with(room, "discord:"),
    );
    if (filterResult != null) {
      const room = filterResult;
      h.remove(data, "room");
      const roomPartsResult = room_parts(room);
      if (roomPartsResult != null) {
        const [server, channel] = roomPartsResult;
        h.insert(data, "channel_id", channel);
        if (server !== "@me") {
          h.insert(data, "guild_id", server);
        }
      }
    }
    for (const item of h.items(h.iter(data))) {
      const [key, value] = item;
      const entry = [h.as_str(key), h.map(h.as_str(value), bareId)] as const;
      if ((entry[0] === "id" || entry[0] === "reply_to" || entry[0] === "message") && entry[1] != null) {
        const id = entry[1];
        data[key] = id;
      } else {
        canonical(value);
      }
    }
  }
}

/** An id without Yapfast's prefix: `d:<id>` and `discord:<id>` are the snowflake, a room's is its channel's. */
export function bareId(id: string) {
  const filterResult = h.filter(room_parts(id), (item) => id.startsWith("discord:"));
  if (filterResult != null) {
    const channel = filterResult[1];
    return channel;
  }
  return h.otherwise(h.strip_prefix(id, "discord:"), () => h.strip_prefix(id, "d:")) ?? id;
}

/** The text cut into pieces a code cell can hold, at line ends where it can, with a last line saying so when it was cut short. */
export function chunks(text: string) {
  let out = [];
  let current = "";
  let cut = false;
  for (const line of h.items(h.split(text, "\n"))) {
    let rest = line;
    while (true) {
      const room = h.saturating_sub(CELL_BYTES, current.length + 1);
      if (h.len(rest) <= room) {
        if (current.length !== 0) {
          current += "\n";
        }
        current += rest;
        break;
      }
      if (current.length !== 0 && h.len(rest) <= CELL_BYTES) {
        out.push(h.take(current, (next) => (current = next)));
        continue;
      }
      const nextRoom = current.length === 0 ? CELL_BYTES : room;
      let end = Math.min(nextRoom, h.len(rest));
      while (end > 0 && !h.is_char_boundary(rest, end)) {
        end -= 1;
      }
      if (end === 0) {
        out.push(h.take(current, (next) => (current = next)));
        continue;
      }
      if (current.length !== 0) {
        current += "\n";
      }
      current += rest.slice(0, end);
      out.push(h.take(current, (next) => (current = next)));
      rest = rest.slice(end);
    }
    if (out.length >= MAX_CELLS) {
      cut = true;
      break;
    }
  }
  if (current.length !== 0 && out.length < MAX_CELLS) {
    out.push(current);
  } else if (current.length !== 0) {
    cut = true;
  }
  if (cut) {
    h.truncate(out, MAX_CELLS);
    out.push("… cut short here: Copy has all of it");
  }
  return out;
}

export class ViewRaw {
  host = new Host();
  room = "";

  /** Bumped by every open, so a late answer for an older one is dropped. */
  open = 0;

  /** "Message", "User", "Profile", "Channel", "Server" or "Role". */
  kind = "";
  data: Json | undefined = undefined;

  /** A message's raw text, shown above its data. */
  content: string | undefined = undefined;

  /** Whether the dialog is up for this open. */
  shown = false;

  /** The role asked for, inside the server's details. */
  role = "";

  /** The open conversation: the last one selected (a plugin that starts with one open hears of it first, with `start: true`). */
  openRoom() {
    return this.room;
  }

  json() {
    return (
      JSON.stringify(
        this.data,
        (_, v) => (h.object(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => h.cmp(a, b))) : v),
        2,
      ) ?? ""
    );
  }

  page() {
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Message toolbar", [form(["hover_button", "click_method"])]);
    rows = h.extended(
      rows,
      uiLib.group("Menu rows", [
        form(["message_menu", "user_menu", "profile_menu", "channel_menu", "server_menu", "role_menu"]),
      ]),
    );
    rows = h.extended(rows, uiLib.group("Data", [form(["strip_sensitive_data"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  drawButton() {
    if (this.host.boolean("hover_button")) {
      const entry =
        this.host.string("click_method") === "copy" ? ["copy", "Copy raw content"] : ["code", "View raw"];
      const [icon, label] = entry;
      uiLib.set_slot(
        "message.actions",
        uiLib.tree([uiLib.row([uiLib.tip(uiLib.icon_button("raw", icon, label), label)])]),
      );
    } else {
      uiLib.clear_slot("message.actions");
    }
  }

  show() {
    this.shown = true;
    canonical(this.data ?? null);
    const json = this.json();
    let rows = [uiLib.row([uiLib.title(`Raw ${this.kind} Data`)])];
    const filterResult = h.filter(this.content, (c) => c.length !== 0);
    if (filterResult != null) {
      const content = filterResult;
      rows.push(uiLib.row([uiLib.caption("Message Content")]));
      rows = h.extended(
        rows,
        h.map(h.iter(chunks(content)), (c) => uiLib.row([uiLib.code(c)])),
      );
      rows.push(uiLib.row([uiLib.caption("Message Data")]));
    }
    rows = h.extended(
      rows,
      h.map(h.iter(chunks(json)), (c) => uiLib.row([uiLib.code(c)])),
    );
    let buttons = [uiLib.secondary("copy_data", `Copy ${this.kind} Data`)];
    if (h.is_some_and(this.content, (c) => c.length !== 0)) {
      buttons.push(uiLib.secondary("copy_content", "Copy raw content"));
    }
    rows.push(uiLib.end_buttons(buttons));
    uiLib.dialog(uiLib.tree(rows));
  }

  fail(what: string) {
    uiLib.toast(`Couldn't read the raw data of ${what}`);
  }

  reset(kind: string) {
    this.open += 1;
    this.kind = kind;
    this.data = null;
    this.content = undefined;
    this.shown = false;
    this.role = h.clear(this.role);
  }

  ask(method: string, payload: Json, part: string) {
    const tag = `${this.open}:${part}`;
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  /** A message by its menu's subject; `copy` copies its text instead of showing it. */
  withMessage(target: string, copy: boolean) {
    this.reset("Message");
    const room = this.openRoom();
    this.ask(
      "messages.get",
      {
        room,
        message: target,
      },
      copy ? "copy" : "message",
    );
  }

  start(action: string, target: string) {
    const stripServer = (room: string) =>
      h.filter(
        h.map(room_parts(room), (item) => item[0]),
        (s) => s !== "@me",
      );
    if (action === "message") {
      this.withMessage(target, false);
    } else if (action === "message_copy") {
      this.withMessage(target, true);
    } else if (action === "user") {
      this.reset("User");
      this.ask(
        "people.get",
        {
          person: target,
        },
        "user",
      );
    } else if (action === "profile") {
      this.reset("Profile");
      const payload: Fields = {
        person: target,
      };
      const room = this.openRoom();
      const server = stripServer(room);
      if (server != null) {
        payload.server = server;
      }
      this.ask("people.profile", payload, "profile");
    } else if (action === "channel") {
      this.reset("Channel");
      this.ask(
        "rooms.get",
        {
          room: target,
        },
        "channel",
      );
    } else if (action === "server") {
      this.reset("Server");
      const id = discord_id(target) ?? target;
      this.ask("servers.list", {}, `server:${id}`);
      this.ask(
        "servers.details",
        {
          server: id,
        },
        "details",
      );
    } else if (action === "role") {
      this.reset("Role");
      const roleTargetResult = role_target(target);
      const [server, role] = roleTargetResult;
      this.role = discord_id(role) ?? role;
      if (server != null) {
        const server21 = discord_id(server) ?? server;
        this.ask(
          "servers.details",
          {
            server: server21,
          },
          "role",
        );
      } else {
        uiLib.toast("Open the role from a server to view its raw data");
      }
    }
  }

  handleReply(tag: string, answer: Answer) {
    const splitOnceResult = h.split_once(tag, ":");
    if (splitOnceResult == null) return;
    const [generation, part] = splitOnceResult;
    if (!h.equal(h.ok(h.parse(generation)), this.open)) return;
    if (!h.has(answer, "ok")) {
      if (!this.shown) {
        this.fail(`that ${this.kind.toLowerCase()}`);
      }
      return;
    }
    const value = answer.ok;
    if (value == null) {
      if (!this.shown) {
        this.fail(`that ${this.kind.toLowerCase()}`);
      }
      return;
    }
    const stripPrivate = this.host.boolean("strip_sensitive_data");
    if (part === "message" || part === "copy") {
      strip(value, LOGGER);
      let entry;
      let author;
      if (stripPrivate && ((entry = h.get_mut(value, "author")), entry != null) && ((author = entry), true)) {
        strip(author, SENSITIVE);
      }
      const raw =
        h.filter(h.as_str(h.get(value, "body_raw")), (b) => !h.is_empty(b)) ??
        h.as_str(h.get(value, "body")) ??
        "";
      if (part === "copy") {
        if (h.is_empty(raw)) {
          uiLib.toast("Can't copy empty message.");
        } else {
          post("clipboard.write", {
            text: raw,
          });
          uiLib.toast_icon("Content copied to clipboard!", "check");
        }
        return;
      }
      this.content = raw;
      this.data = value;
    } else if (part === "user" || part === "profile") {
      if (stripPrivate) {
        strip(value, SENSITIVE);
      }
      this.data = value;
    } else if (part === "channel") {
      this.data = value;
    } else if (part === "details") {
      if (!h.is_object(this.data)) {
        this.data = {};
      }
      const entry = [h.as_object_mut(this.data), h.as_object(value)] as const;
      if (entry[0] != null && entry[1] != null) {
        const [into, from] = entry;
        for (const nextItem of h.items(from)) {
          const [key, item] = nextItem;
          h.insert(into, h.clone(key), h.clone(item));
        }
      }
    } else if (part === "role") {
      const andThenResult = h.and_then(h.as_array(h.get(value, "roles")), (all) =>
        all.find((r) => h.equal(h.as_str(r?.id), this.role)),
      );
      if (andThenResult == null) {
        this.fail("that role");
        return;
      }
      const found = andThenResult;
      this.data = h.clone(found);
    } else {
      const stripPrefixResult = h.strip_prefix(part, "server:");
      if (stripPrefixResult == null) return;
      const id = stripPrefixResult;
      const andThenResult = h.and_then(h.as_array(value), (all) =>
        all.find((s) => h.equal(h.as_str(s?.id), id)),
      );
      if (andThenResult == null) {
        if (!this.shown) {
          this.fail("that server");
        }
        return;
      }
      const found = andThenResult;
      const merged = h.clone(found);
      const entry = [h.as_object_mut(merged), h.as_object(this.data)] as const;
      if (entry[0] != null && entry[1] != null) {
        const [into, old] = entry;
        for (const nextItem of h.items(old)) {
          const [key, item] = nextItem;
          h.insert(into, h.clone(key), h.clone(item));
        }
      }
      this.data = merged;
    }
    this.show();
  }

  activate() {
    this.host.load(manifest);
    this.drawButton();
    this.page();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.drawButton();
      this.page();
    }
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      this.start(action, target);
    } else if (input.kind === "widget" && input.slot === "message.actions" && input.id === "raw") {
      const subject = input.subject;
      const copy = this.host.string("click_method") === "copy";
      this.withMessage(subject, copy);
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      if (id === "#opened") {
        this.page();
      }
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      if (id === "copy_data" && this.data != null) {
        post("clipboard.write", {
          text: this.json(),
        });
        uiLib.toast_icon(`${this.kind} data copied to clipboard!`, "check");
      } else if (id === "copy_content") {
        const nextContent = this.content;
        if (nextContent != null) {
          post("clipboard.write", {
            text: nextContent,
          });
          uiLib.toast_icon("Content copied to clipboard!", "check");
        }
      }
    }
  }
}

const plugin = new ViewRaw();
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
