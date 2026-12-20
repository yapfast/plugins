import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const AVATAR = 40;
export function picture(address) {
  return h.filter(address, (address1) => h.starts_with(address1, "https://")) ?? "";
}
export class Entry {
  n = 0;
  at = 0;
  shown = new Shown();
  room = "";
  message = "";
}
export class Shown {
  header = undefined;
  picture = "";
  name = "";
  line = "";
  static new_(avatar, name, line) {
    return Object.assign(new Shown(), {
      header: undefined,
      picture: picture(avatar),
      name: name,
      line: line,
    });
  }
  static card(avatar, title, line) {
    return Shown.new_(avatar, title, line);
  }
}
export class Stack {
  entries = [];
  next = 0;
  names = Object.create(null);
  servers = Object.create(null);
  servers_asked = false;
  servers_answered = false;
  $room_name(room) {
    return h.get(this.names, room);
  }
  $remember_servers(answer) {
    for (const item2 of h.items(h.iter(h.as_array(answer)))) {
      let server = item2;
      {
        let value3;
        let id;
        let name;
        if (
          ((value3 = [h.as_str(server?.["id"]), h.as_str(server?.["name"])]),
          value3[0] != null && value3[1] != null) &&
          ((id = value3[0]), true) &&
          ((name = value3[1]), true)
        ) {
          let id4 = textLib.server_id(id);
          h.insert(this.servers, id4, [name, picture(h.as_str(server?.["icon"]))]);
        }
      }
    }
  }
  $server_of(room) {
    try {
      let value5 = h.requireValue(textLib.room_parts(room));
      let server = value5[0];
      return h.get(this.servers, server);
    } catch (error) {
      return h.propagate(error);
    }
  }
  $remember_room(room, name) {
    if (h.len(this.names) > 400) {
      this.names = h.clear(this.names);
    }

    h.insert(this.names, room, name);
  }
  $push(at, shown, room, message, most) {
    this.next += 1;
    this.entries = h.append(
      this.entries,
      Object.assign(new Entry(), { n: this.next, at: at, shown: shown, room: room, message: message }),
    );
    let over = h.saturating_sub(h.len(this.entries), Math.max(most, 1));
    h.drain(this.entries, h.range(0, over));
  }
  $clear() {
    this.entries = h.clear(this.entries);
  }
  $draw(now, keep_ms) {
    h.retain(this.entries, (entry) => h.saturating_sub(now, entry.at) < keep_ms);
    if (h.is_empty(this.entries)) {
      uiLib.clear_slot("toast");
      return;
    }

    let rows = [];
    for (const item6 of h.items(this.entries)) {
      let entry = item6;
      let shown = entry.shown;
      if (!h.is_empty(rows)) {
        rows = h.append(rows, uiLib.row([uiLib.divider()]));
      }

      let sub7;
      {
        const value8 = shown.header;
        if (
          value8 != null &&
          (() => {
            let words = value8[1];
            return !h.is_empty(shown.line);
          })()
        ) {
          let words = value8[1];
          sub7 = `${words}\n${shown.line}`;
        } else if (value8 != null) {
          let words = value8[1];
          sub7 = h.clone(words);
        } else if (value8 == null) {
          sub7 = h.clone(shown.line);
        }
      }
      let message = uiLib.list_choice(`open.${entry.n}`, shown.picture, shown.name, sub7, true, false);
      message["width"] = AVATAR;
      rows = h.append(rows, uiLib.row([message]));
    }
    uiLib.set_slot("toast", uiLib.tree(rows));
  }
  $open(id) {
    let value9 = h.and_then(h.strip_prefix(id, "open."), (n) => h.ok(h.parse(n)));
    if (!(value9 != null)) {
      return false;
    }
    let n = value9;
    {
      let value10;
      let entry;
      if (
        ((value10 = h.find(h.iter(this.entries), (entry) => h.equal(entry.n, n) && !h.is_empty(entry.room))),
        value10 != null) &&
        ((entry = value10), true)
      ) {
        hostLib.post("messages.jump_to", { room: entry.room, message: entry.message });
      }
    }
    return true;
  }
}
