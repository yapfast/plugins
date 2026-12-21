import { register, type Answer, type Batch, type Event, type Fields, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_array as asArray,
  as_object as asObject,
  as_object_mut as asObjectMut,
  as_str as asString,
  clone,
  cmp,
  equal,
  extended,
  filter as filterValue,
  for_each as forEach,
  get as getField,
  get_mut as getMutableField,
  has as hasField,
  insert,
  is_char_boundary as isCharBoundary,
  is_empty as isEmpty,
  is_object as isObject,
  is_some_and as matchesValue,
  items,
  iter as sequence,
  map as mapValue,
  object as kitObject,
  ok as success,
  parse as parseInteger,
  remove,
  split_once as splitOnce,
  starts_with as startsWith,
  strip_prefix as stripPrefix,
  take,
  truncate,
} from "../../kit/helpers";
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
  const object = asObjectMut(value);
  if (object != null) {
    for (const key of keys) {
      remove(object, key);
    }
  }
}
export function canonical(data: Json) {
  if (Array.isArray(data)) {
    forEach(sequence(data), canonical);
  } else if (data && typeof data === "object" && !Array.isArray(data)) {
    const room = filterValue(andThen(data?.room, asString), (room) => startsWith(room, "discord:"));
    if (room != null) {
      delete data["room"];
      const parts = room_parts(room);
      if (parts != null) {
        const [server, channel] = parts;
        insert(data, "channel_id", channel);
        if (server !== "@me") {
          insert(data, "guild_id", server);
        }
      }
    }
    for (const [key, value] of Object.entries(data)) {
      const entry = [key, mapValue(asString(value), bareId)] as const;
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
  const filtered = filterValue(room_parts(id), (item) => id.startsWith("discord:"));
  if (filtered != null) {
    return filtered[1];
  }
  return (
    (id.startsWith("discord:") ? id.slice("discord:".length) : undefined) ??
    (id.startsWith("d:") ? id.slice("d:".length) : undefined) ??
    id
  );
}

/** The text cut into pieces a code cell can hold, at line ends where it can, with a last line saying so when it was cut short. */
export function chunks(text: string) {
  const out = [];
  let current = "";
  let cut = false;
  for (const line of text.split("\n")) {
    let rest = line;
    while (true) {
      const room = Math.max(0, CELL_BYTES - (current.length + 1));
      if (rest.length <= room) {
        if (current.length !== 0) {
          current += "\n";
        }
        current += rest;
        break;
      }
      if (current.length !== 0 && rest.length <= CELL_BYTES) {
        out.push(take(current, (next) => (current = next)));
        continue;
      }
      const nextRoom = current.length === 0 ? CELL_BYTES : room;
      let end = Math.min(nextRoom, rest.length);
      while (end > 0 && !isCharBoundary(rest, end)) {
        end -= 1;
      }
      if (end === 0) {
        out.push(take(current, (next) => (current = next)));
        continue;
      }
      if (current.length !== 0) {
        current += "\n";
      }
      current += rest.slice(0, end);
      out.push(take(current, (next) => (current = next)));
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
    truncate(out, MAX_CELLS);
    out.push("… cut short here: Copy has all of it");
  }
  return out;
}
const host = new Host();
let currentRoom = "";
/** Bumped by every open, so a late answer for an older one is dropped. */
let openRoom = 0;
/** "Message", "User", "Profile", "Channel", "Server" or "Role". */
let currentKind = "";
let currentData: Json | undefined = undefined;
/** A message's raw text, shown above its data. */
let currentContent: string | undefined = undefined;
/** Whether the dialog is up for this open. */
let shown = false;
/** The role asked for, inside the server's details. */
let currentRole = "";
/** The open conversation: the last one selected (a plugin that starts with one open hears of it first, with `start: true`). */
function getOpenRoom() {
  return currentRoom;
}
function getJson() {
  return (
    JSON.stringify(
      currentData,
      (_, v) => (kitObject(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => cmp(a, b))) : v),
      2,
    ) ?? ""
  );
}
function page() {
  const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
  const rows = uiLib.group("Message toolbar", [form(["hover_button", "click_method"])]);
  rows.push(
    ...uiLib.group("Menu rows", [
      form(["message_menu", "user_menu", "profile_menu", "channel_menu", "server_menu", "role_menu"]),
    ]),
  );
  rows.push(...uiLib.group("Data", [form(["strip_sensitive_data"])]));
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}
function drawButton() {
  if (host.boolean("hover_button")) {
    const [icon, label] =
      host.string("click_method") === "copy" ? ["copy", "Copy raw content"] : ["code", "View raw"];
    uiLib.set_slot(
      "message.actions",
      uiLib.tree([uiLib.row([uiLib.tip(uiLib.icon_button("raw", icon, label), label)])]),
    );
  } else {
    uiLib.clear_slot("message.actions");
  }
}
function show() {
  shown = true;
  canonical(currentData ?? null);
  const json = getJson();
  let rows = [uiLib.row([uiLib.title(`Raw ${currentKind} Data`)])];
  const content = filterValue(currentContent, (c) => c.length !== 0);
  if (content != null) {
    rows.push(uiLib.row([uiLib.caption("Message Content")]));
    rows = extended(
      rows,
      mapValue(sequence(chunks(content)), (c) => uiLib.row([uiLib.code(c)])),
    );
    rows.push(uiLib.row([uiLib.caption("Message Data")]));
  }
  rows = extended(
    rows,
    mapValue(sequence(chunks(json)), (c) => uiLib.row([uiLib.code(c)])),
  );
  const buttons = [uiLib.secondary("copy_data", `Copy ${currentKind} Data`)];
  if (matchesValue(currentContent, (c) => c.length !== 0)) {
    buttons.push(uiLib.secondary("copy_content", "Copy raw content"));
  }
  rows.push(uiLib.end_buttons(buttons));
  uiLib.dialog(uiLib.tree(rows));
}
function fail(what: string) {
  uiLib.toast(`Couldn't read the raw data of ${what}`);
}
function reset(kind: string) {
  openRoom += 1;
  currentKind = kind;
  currentData = null;
  currentContent = undefined;
  shown = false;
  currentRole = "";
}
function ask(method: string, payload: Json, part: string) {
  const tag = `${openRoom}:${part}`;
  const answer = host.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}
/** A message by its menu's subject; `copy` copies its text instead of showing it. */
function withMessage(target: string, copy: boolean) {
  reset("Message");
  const room = getOpenRoom();
  ask(
    "messages.get",
    {
      room,
      message: target,
    },
    copy ? "copy" : "message",
  );
}
function start(action: string, target: string) {
  const stripServer = (room: string) =>
    filterValue(
      mapValue(room_parts(room), (item) => item[0]),
      (s) => s !== "@me",
    );
  if (action === "message") {
    withMessage(target, false);
  } else if (action === "message_copy") {
    withMessage(target, true);
  } else if (action === "user") {
    reset("User");
    ask(
      "people.get",
      {
        person: target,
      },
      "user",
    );
  } else if (action === "profile") {
    reset("Profile");
    const payload: Fields = {
      person: target,
    };
    const room = getOpenRoom();
    const server = stripServer(room);
    if (server != null) {
      payload.server = server;
    }
    ask("people.profile", payload, "profile");
  } else if (action === "channel") {
    reset("Channel");
    ask(
      "rooms.get",
      {
        room: target,
      },
      "channel",
    );
  } else if (action === "server") {
    reset("Server");
    const id = discord_id(target) ?? target;
    ask("servers.list", {}, `server:${id}`);
    ask(
      "servers.details",
      {
        server: id,
      },
      "details",
    );
  } else if (action === "role") {
    reset("Role");
    const [server, role] = role_target(target);
    currentRole = discord_id(role) ?? role;
    if (server != null) {
      const server21 = discord_id(server) ?? server;
      ask(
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
function handleReply(tag: string, answer: Answer) {
  const splitOnceResult = splitOnce(tag, ":");
  if (splitOnceResult == null) return;
  const [generation, part] = splitOnceResult;
  if (success(parseInteger(generation)) !== openRoom) return;
  if (!hasField(answer, "ok")) {
    if (!shown) {
      fail(`that ${currentKind.toLowerCase()}`);
    }
    return;
  }
  const value = answer.ok;
  if (value == null) {
    if (!shown) {
      fail(`that ${currentKind.toLowerCase()}`);
    }
    return;
  }
  const stripPrivate = host.boolean("strip_sensitive_data");
  if (part === "message" || part === "copy") {
    strip(value, LOGGER);
    const author = stripPrivate ? getMutableField(value, "author") : undefined;
    if (author != null) strip(author, SENSITIVE);
    const raw =
      filterValue(asString(getField(value, "body_raw")), (b) => !isEmpty(b)) ??
      asString(getField(value, "body")) ??
      "";
    if (part === "copy") {
      if (isEmpty(raw)) {
        uiLib.toast("Can't copy empty message.");
      } else {
        post("clipboard.write", {
          text: raw,
        });
        uiLib.toast_icon("Content copied to clipboard!", "check");
      }
      return;
    }
    currentContent = raw;
    currentData = value;
  } else if (part === "user" || part === "profile") {
    if (stripPrivate) {
      strip(value, SENSITIVE);
    }
    currentData = value;
  } else if (part === "channel") {
    currentData = value;
  } else if (part === "details") {
    if (!isObject(currentData)) {
      currentData = {};
    }
    const entry = [asObjectMut(currentData), asObject(value)] as const;
    if (entry[0] != null && entry[1] != null) {
      const [into, from] = entry;
      for (const [key, item] of items(from)) {
        insert(into, clone(key), clone(item));
      }
    }
  } else if (part === "role") {
    const resolved = andThen(asArray(getField(value, "roles")), (all) =>
      all.find((r) => asString(r?.id) === currentRole),
    );
    if (resolved == null) {
      fail("that role");
      return;
    }
    currentData = clone(resolved);
  } else {
    const suffix = stripPrefix(part, "server:");
    if (suffix == null) return;
    const andThenResult = andThen(asArray(value), (all) => all.find((s) => equal(asString(s?.id), suffix)));
    if (andThenResult == null) {
      if (!shown) {
        fail("that server");
      }
      return;
    }
    const merged = clone(andThenResult);
    const entry = [asObjectMut(merged), asObject(currentData)] as const;
    if (entry[0] != null && entry[1] != null) {
      const [into, old] = entry;
      for (const [key, item] of items(old)) {
        insert(into, clone(key), clone(item));
      }
    }
    currentData = merged;
  }
  show();
}
function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  if (answers.touched()) {
    drawButton();
    page();
  }
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
}
function handleEvent(event: Event) {
  if (event?.kind === "room_selected") {
    currentRoom = event.room ?? "";
  }
}
register({
  activate() {
    host.load(manifest);
    drawButton();
    page();
  },
  input(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      start(action, target);
    } else if (input.kind === "widget" && input.slot === "message.actions" && input.id === "raw") {
      const subject = input.subject;
      const copy = host.string("click_method") === "copy";
      withMessage(subject, copy);
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      if (id === "#opened") {
        page();
      }
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      if (id === "copy_data" && currentData != null) {
        post("clipboard.write", {
          text: getJson(),
        });
        uiLib.toast_icon(`${currentKind} data copied to clipboard!`, "check");
      } else if (id === "copy_content") {
        const nextContent = currentContent;
        if (nextContent != null) {
          post("clipboard.write", {
            text: nextContent,
          });
          uiLib.toast_icon("Content copied to clipboard!", "check");
        }
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
