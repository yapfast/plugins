import type { Json } from "@yapfast/sdk";
import {
  and_then as andThen,
  as_array as asArray,
  as_str as asString,
  drain,
  filter as filterValue,
  get as getField,
  ok as success,
  parse as parseInteger,
  range,
  retain,
} from "../../kit/helpers";
import { post } from "../../kit/host";
import { room_parts, server_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";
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
        this.servers[nextId] = [name, picture(asString(server?.icon))];
      }
    }
  }

  /** The name and icon of the server `room` is in, when known. */
  serverOf(room: string) {
    const requireValueResult = room_parts(room);
    if (requireValueResult == null) return;
    const server = requireValueResult[0];
    return getField(this.servers, server);
  }
  rememberRoom(room: string, name: string) {
    if (Object.keys(this.names).length > 400) {
      this.names = Object.create(null);
    }
    this.names[room] = name;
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
      uiLib.clear_slot("toast");
      return;
    }
    const rows = [];
    for (const item of this.entries) {
      const shown = item.shown;
      if (rows.length !== 0) {
        rows.push(uiLib.row([uiLib.divider()]));
      }
      let sub;
      const header = shown.header;
      if (header != null && shown.line.length !== 0) {
        const words = header[1];
        sub = `${words}\n${shown.line}`;
      } else if (header != null) {
        const words = header[1];
        sub = words;
      } else {
        sub = shown.line;
      }
      const message = uiLib.list_choice(`open.${item.n}`, shown.picture, shown.name, sub, true, false);
      message.width = AVATAR;
      rows.push(uiLib.row([message]));
    }
    uiLib.set_slot("toast", uiLib.tree(rows));
  }

  /** Opens the message a notification is about, for a click on it. */
  open(id: string) {
    const resolved = andThen(id.startsWith("open.") ? id.slice("open.".length) : undefined, (n) =>
      success(parseInteger(n)),
    );
    if (resolved == null) return false;
    const match = this.entries.find((entry) => entry.n === resolved && entry.room.length !== 0);
    if (match != null) {
      post("messages.jump_to", {
        room: match.room,
        message: match.message,
      });
    }
    return true;
  }
}
