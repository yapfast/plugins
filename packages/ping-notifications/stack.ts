import { type Json, post } from "@yapfast/sdk";
import {
  and_then as andThen,
  as_array as asArray,
  as_str as asString,
  drain,
  filter as filterValue,
  get as getField,
  insert,
  parse as parseInteger,
  range,
  retain,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { room_parts, server_id } from "../../kit/text";
import * as ui from "../../kit/ui";

export const AVATAR = 40;

/** Only an `https://` picture, else none. */

export function picture(address: string | undefined) {
  return filterValue(address, (nextAddress) => nextAddress.startsWith("https://")) ?? "";
}

export class Entry {
  n = 0;
  at = 0;
  shown = new Shown();
  room = "";
  message = "";
}

export class Shown {
  header: [string, string] | undefined = undefined;
  picture = "";
  name = "";
  line = "";
  static create(avatar: string | undefined, name: string, line: string) {
    return Object.assign(new Shown(), {
      header: undefined,
      picture: picture(avatar),
      name,
      line,
    });
  }

  /** A notification titled as Vencord's card is; drawn like the others. */
  static card(avatar: string | undefined, title: string, line: string) {
    return Shown.create(avatar, title, line);
  }
}

export class Stack {
  entries: Entry[] = [];
  next = 0;
  names: Record<string, string> = Object.create(null);

  /** Servers' names and icons by id, from `servers.list`. */
  servers: Record<string, [string, string]> = Object.create(null);

  /** Whether `servers.list` was asked for, and whether it answered. */
  servers_asked = false;
  servers_answered = false;
  roomName(room: string) {
    return getField(this.names, room);
  }

  /** `servers.list`'s answer: each server's name and icon. */
  rememberServers(answer: Json) {
    for (const server of asArray(answer) ?? []) {
      const entry = [asString(server?.id), asString(server?.name)] as const;
      if (entry[0] != null && entry[1] != null) {
        const [id, name] = entry;
        const nextId = server_id(id);
        insert(this.servers, nextId, [name, picture(asString(server?.icon))]);
      }
    }
  }

  /** The name and icon of the server `room` is in, when known. */
  serverOf(room: string) {
    const result = room_parts(room);
    if (result == null) return;
    const server = result[0];
    return getField(this.servers, server);
  }
  rememberRoom(room: string, name: string) {
    if (Object.keys(this.names).length > 400) {
      this.names = Object.create(null);
    }
    insert(this.names, room, name);
  }

  /** Adds a toast; the oldest go when there are more than `most`. */
  push(at: number, shown: Shown, room: string, message: string, most: number) {
    this.next += 1;
    this.entries.push(
      Object.assign(new Entry(), {
        n: this.next,
        at,
        shown,
        room,
        message,
      }),
    );
    const over = Math.max(0, this.entries.length - Math.max(most, 1));
    drain(this.entries, range(0, over));
  }
  clear() {
    this.entries = [];
  }

  /** Draws the toasts that are still young, newest at the bottom. */
  draw(now: number, keepMs: number) {
    retain(this.entries, (entry) => Math.max(0, now - entry.at) < keepMs);
    if (this.entries.length === 0) {
      ui.clear_slot("toast");
      return;
    }
    const rows = [];
    for (const item of this.entries) {
      const shown = item.shown;
      if (rows.length !== 0) {
        rows.push(ui.row([ui.divider()]));
      }
      let sub;
      const header = shown.header;
      if (header != null && !!shown.line?.length) {
        const words = header[1];
        sub = `${words}\n${shown.line}`;
      } else if (header != null) {
        const words = header[1];
        sub = words;
      } else {
        sub = shown.line;
      }
      const message = ui.list_choice(`open.${item.n}`, shown.picture, shown.name, sub, true, false);
      message.width = AVATAR;
      rows.push(ui.row([message]));
    }
    ui.set_slot("toast", ui.tree(rows));
  }

  /** Opens the message a notification is about, for a click on it. */
  open(id: string) {
    const match = andThen(stripPrefix(id, "open."), (n) => parseInteger(n));
    if (match == null) return false;
    const n = match;
    const selected = this.entries.find((entry) => entry.n === n && entry.room.length !== 0);
    if (selected != null) {
      post("messages.jump_to", {
        room: selected.room,
        message: selected.message,
      });
    }
    return true;
  }
}
