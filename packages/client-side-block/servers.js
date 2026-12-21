import * as h from "../../kit/helpers";
import * as uiLib from "../../kit/ui";
export const SERVERS_TAG = "servers.list";
export const OPTIONS = 64;
export function store(host, key, ids) {
  host.ask("settings.set", { key: key, value: ids.join(", ") }, "servers.set");
}
export class Server {
  id = "";
  name = "";
  icon = "";
}
export class Servers {
  candidates = [];
  choosing = Object.create(null);
  finding = Object.create(null);
  redraw = false;
  $refresh(host) {
    let answer = host.ask("servers.list", {}, SERVERS_TAG);
    if (answer != null) {
      this.$servers_answered(answer);
    }
  }
  $servers_answered(answer) {
    try {
      let value2 = answer;
      if (!(h.has(value2, "ok") && Array.isArray(value2.ok))) {
        return false;
      }
      let servers = value2.ok;
      this.candidates = h.collect(
        h.filter_map(h.iter(servers), (server) => {
          try {
            return Object.assign(new Server(), {
              id: h.requireValue(h.as_str(server?.["id"])),
              name: h.requireValue(h.as_str(server?.["name"])),
              icon: h.filter(h.as_str(server?.["icon"]), (icon) => h.starts_with(icon, "https://")) ?? "",
            });
          } catch (error) {
            return h.propagate(error);
          }
        }),
      );
      h.sort_by(this.candidates, (a, b) => h.cmp(a.name.toLowerCase(), b.name.toLowerCase()));
      return true;
    } catch (error) {
      return h.propagate(error);
    }
  }
  $named(id) {
    return (
      h.clone(h.find(h.iter(this.candidates), (c) => h.equal(c.id, id))) ??
      Object.assign(new Server(), { id: id, name: id, icon: "" })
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
    let title3;
    if (h.is_empty(taken)) {
      title3 = caption;
    } else {
      title3 = `${caption} · ${h.len(taken)}`;
    }

    let rows = [uiLib.row([uiLib.caption(title3)])];
    if (!h.is_empty(description)) {
      rows = h.append(rows, uiLib.row([uiLib.muted(description)]));
    }

    if (h.is_empty(taken)) {
      rows = h.append(rows, uiLib.row([uiLib.muted(empty)]));
    }

    for (const item4 of h.items(h.enumerate(h.iter(taken)))) {
      let index = item4[0];
      let id = item4[1];
      let server = this.$named(id);
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.list_row(server.icon, server.name, "", false, [
            uiLib.ghost(`${list}.remove.${index}`, "Remove"),
          ]),
        ]),
      );
    }
    let value5 = this.$offered(list, taken);
    let free = value5[0];
    let more = value5[1];
    let finding = h.clone(h.get(this.finding, list)) ?? "";
    if (h.len(this.candidates) > 12) {
      rows = h.append(rows, uiLib.row([uiLib.input(`${list}.find`, "Search for a server", finding)]));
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
                  return "Your servers load here.";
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
          uiLib.setting_with("Add a server", "", [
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
        const value6 = rest;
        if (value6 === "pick") {
          h.insert(this.choosing, list, value);
          return undefined;
        } else if (value6 === "find") {
          h.insert(this.finding, list, value);
          this.redraw = true;
          return undefined;
        } else if (value6 === "add") {
          let chosen = h.clone(h.get(this.choosing, list));
          let value7 = this.$offered(list, taken);
          let free = value7[0];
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
