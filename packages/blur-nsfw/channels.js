import * as h from "../../kit/helpers";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const SERVERS_TAG = "channels.servers";
export const OPTIONS = 64;
export function ids(value) {
  let out = [];
  for (const item1 of h.items(
    h.filter(h.map(h.split(value, [",", " ", "\n"]), h.trim), (id) => !h.is_empty(id)),
  )) {
    let id = item1;
    if (!h.any(h.iter(out), (known) => h.equal(known, id))) {
      out = h.append(out, id);
    }
  }
  return out;
}
export function channel_of(room) {
  return (
    h.map(textLib.room_parts(room), (arg2) => {
      let channel = arg2[1];
      return channel;
    }) ?? room
  );
}
export function store(host, key, ids3) {
  host.ask("settings.set", { key: key, value: ids3.join(", ") }, "channels.set");
}
export class Channel {
  id = "";
  name = "";
  icon = "";
}
export class Channels {
  rooms = [];
  server_names = Object.create(null);
  server_icons = Object.create(null);
  candidates = [];
  choosing = Object.create(null);
  finding = Object.create(null);
  redraw = false;
  $refresh(host) {
    {
      let value4;
      let rooms;
      if (
        ((value4 = host.ask("rooms.list", { limit: 400 }, "channels.rooms")),
        value4 != null && h.has(value4, "ok") && Array.isArray(value4.ok)) &&
        ((rooms = value4.ok), true)
      ) {
        this.rooms = rooms;
      }
    }
    {
      let answer = host.ask("servers.list", {}, SERVERS_TAG);
      if (answer != null) {
        this.$servers_answered(answer);
      }
    }
    this.$build();
  }
  $servers_answered(answer) {
    let value6 = answer;
    if (!(h.has(value6, "ok") && Array.isArray(value6.ok))) {
      return false;
    }
    let servers = value6.ok;
    for (const item7 of h.items(servers)) {
      let server = item7;
      {
        let value8;
        let id;
        let name;
        if (
          ((value8 = [h.as_str(server?.["id"]), h.as_str(server?.["name"])]),
          value8[0] != null && value8[1] != null) &&
          ((id = value8[0]), true) &&
          ((name = value8[1]), true)
        ) {
          h.insert(this.server_names, id, name);
          {
            let value9;
            let icon;
            if (
              ((value9 = h.filter(h.as_str(server?.["icon"]), (icon) => h.starts_with(icon, "https://"))),
              value9 != null) &&
              ((icon = value9), true)
            ) {
              h.insert(this.server_icons, id, icon);
            }
          }
        }
      }
    }
    this.$build();
    return true;
  }
  $build() {
    try {
      this.candidates = h.collect(
        h.filter_map(
          h.filter(h.iter(this.rooms), (room) => !h.equal(room?.["dm"], true)),
          (room) => {
            try {
              let id = h.requireValue(h.as_str(room?.["id"]));
              let server = h.requireValue(h.as_str(room?.["server"]));
              let name = h.as_str(room?.["name"]) ?? "";
              let server_name = h.clone(h.get(this.server_names, server)) ?? "";
              return Object.assign(new Channel(), {
                id: channel_of(id),
                name: (() => {
                  if (h.is_empty(server_name)) {
                    return `#${name}`;
                  } else {
                    return `#${name} · ${server_name}`;
                  }
                })(),
                icon: h.clone(h.get(this.server_icons, server)) ?? "",
              });
            } catch (error) {
              return h.propagate(error);
            }
          },
        ),
      );
    } catch (error) {
      return h.propagate(error);
    }
  }
  $named(id) {
    return (
      h.clone(h.find(h.iter(this.candidates), (c) => h.equal(c.id, id))) ??
      Object.assign(new Channel(), { id: id, name: id, icon: "" })
    );
  }
  $offered(list, taken) {
    let find = h.map(h.get(this.finding, list), (find) => find.trim().toLowerCase()) ?? "";
    let matching = h.collect(
      h.filter(
        h.filter(h.iter(this.candidates), (c) => !h.contains(taken, c.id)),
        (c) => h.is_empty(find) || h.contains(c.name.toLowerCase(), find),
      ),
    );
    let more = h.saturating_sub(h.len(matching), OPTIONS);
    return [h.collect(h.iter(matching).take(OPTIONS)), more];
  }
  $rows(list, caption, description, empty, taken) {
    let title10;
    if (h.is_empty(taken)) {
      title10 = caption;
    } else {
      title10 = `${caption} · ${h.len(taken)}`;
    }

    let rows = [uiLib.row([uiLib.caption(title10)])];
    if (!h.is_empty(description)) {
      rows = h.append(rows, uiLib.row([uiLib.muted(description)]));
    }

    if (h.is_empty(taken)) {
      rows = h.append(rows, uiLib.row([uiLib.muted(empty)]));
    }

    for (const item11 of h.items(h.enumerate(h.iter(taken)))) {
      let index = item11[0];
      let id = item11[1];
      let channel = this.$named(id);
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.list_row(channel.icon, channel.name, "", false, [
            uiLib.ghost(`${list}.remove.${index}`, "Remove"),
          ]),
        ]),
      );
    }
    let value12 = this.$offered(list, taken);
    let free = value12[0];
    let more = value12[1];
    let finding = h.clone(h.get(this.finding, list)) ?? "";
    if (h.len(this.candidates) > 12) {
      rows = h.append(rows, uiLib.row([uiLib.input(`${list}.find`, "Search for a channel", finding)]));
    }

    if (h.is_empty(free)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.muted(
            (() => {
              if (!h.is_empty(finding)) {
                return "Nothing matches the search.";
              } else {
                if (h.is_empty(this.candidates)) {
                  return "Your channels load here.";
                } else {
                  return "Nothing more to add.";
                }
              }
            })(),
          ),
        ]),
      );
    } else {
      let options = h.collect(h.map(h.iter(free), (c) => [h.clone(c.name), h.clone(c.icon)]));
      let chosen = h.otherwise(
        h.clone(
          h.filter(h.get(this.choosing, list), (chosen) =>
            h.any(h.iter(free), (c) => h.equal(c.name, chosen)),
          ),
        ),
        () => h.clone(free[0].name),
      );
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.setting_with("Add a channel", "", [
            uiLib.picker_with_icons(`${list}.pick`, "", options, chosen),
            uiLib.small(uiLib.secondary(`${list}.add`, "Add")),
          ]),
        ]),
      );
      if (more > 0) {
        rows = h.append(rows, uiLib.row([uiLib.muted(`${more} more: search to find them.`)]));
      }
    }

    return rows;
  }
  $input(list, id, value, taken) {
    try {
      let rest = h.requireValue(h.strip_prefix(h.requireValue(h.strip_prefix(id, list)), "."));
      {
        const value13 = rest;
        if (value13 === "pick") {
          h.insert(this.choosing, list, value);
          return undefined;
        } else if (value13 === "find") {
          h.insert(this.finding, list, value);
          this.redraw = true;
          return undefined;
        } else if (value13 === "add") {
          let chosen = h.clone(h.get(this.choosing, list));
          let value14 = this.$offered(list, taken);
          let free = value14[0];
          let pick = h.clone(
            h.requireValue(h.find(h.iter(free), (c) => h.equal(c.name, chosen)) ?? h.first(free)).id,
          );
          let out = h.clone(taken);
          out = h.append(out, pick);
          return out;
        } else {
          let index = h.requireValue(h.ok(h.parse(h.requireValue(h.strip_prefix(rest, "remove.")))));
          return index < h.len(taken)
            ? (() => {
                let out = h.clone(taken);
                h.remove(out, index);
                return out;
              })()
            : undefined;
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $take_redraw() {
    return h.take(this.redraw, (next) => (this.redraw = next));
  }
}
