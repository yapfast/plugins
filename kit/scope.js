import * as hostLib from "./host";
import * as h from "./helpers";
import * as textLib from "./text";
import * as uiLib from "./ui";
export const EXCEPT = "Everywhere except these";
export const ONLY = "Only in these";
export const OPTIONS = 64;
export const SERVERS_TAG = "scope.servers";
export class Named {
  toJSON() {
    const result = { ...this };
    if (h.is_empty(this.icon)) delete result.icon;
    return result;
  }
  id = "";
  name = "";
  icon = "";
}
export class Scope {
  allow = false;
  servers = [];
  channels = [];
  $covers(room) {
    let server = h.filter(
      h.map(textLib.room_parts(room), (arg1) => {
        let server = arg1[0];
        return server;
      }),
      (server) => !h.equal(server, "@me"),
    );
    let listed =
      h.any(h.iter(this.channels), (channel) => h.equal(channel.id, room)) ||
      h.is_some_and(server, (server2) =>
        h.any(h.iter(this.servers), (listed) => h.equal(listed.id, server2)),
      );
    if (this.allow) {
      return listed;
    } else {
      return !listed;
    }
  }
  $list_mut(list) {
    const value3 = list;
    if (value3 === "servers") {
      return this.servers;
    } else if (value3 === "channels") {
      return this.channels;
    } else {
      return undefined;
    }
  }
  $list(list) {
    const value4 = list;
    if (value4 === "servers") {
      return this.servers;
    } else {
      return this.channels;
    }
  }
}
export class Labels {
  mode = "";
  except = "";
  only = "";
  servers = "";
  channels = "";
  empty_except = "";
  empty_only = "";
  static default_() {
    return Object.assign(new Labels(), {
      mode: "Where it works",
      except: EXCEPT,
      only: ONLY,
      servers: "Servers",
      channels: "Channels and DMs",
      empty_except: "None yet, so it works in all of them.",
      empty_only: "None yet. It works nowhere until you add one.",
    });
  }
}
export class Picker {
  server_names = Object.create(null);
  server_icons = Object.create(null);
  candidates = Object.create(null);
  rooms = [];
  choosing = Object.create(null);
  finding = Object.create(null);
  scope = new Scope();
  loaded = false;
  redraw = false;
  name = "";
  labels = Labels.default_();
  fixed = undefined;
  static default_() {
    return Picker.named("scope");
  }
  static named(name) {
    return Object.assign(new Picker(), {
      server_names: Object.create(null),
      server_icons: Object.create(null),
      candidates: Object.create(null),
      rooms: [],
      choosing: Object.create(null),
      finding: Object.create(null),
      scope: new Scope(),
      loaded: false,
      redraw: false,
      name: name,
      labels: Labels.default_(),
      fixed: undefined,
    });
  }
  $labels(labels) {
    this.labels = labels;
    return this;
  }
  $fixed(allow) {
    this.fixed = allow;
    this.scope.allow = allow;
    return this;
  }
  $name() {
    return this.name;
  }
  $servers_tag() {
    return `${this.name}.servers`;
  }
  $answered(tag, answer) {
    return h.equal(tag, this.$servers_tag()) && this.$servers_answered(answer);
  }
  $load(host) {
    if (!this.loaded) {
      this.loaded = true;
      this.scope = Object.assign(new Scope(), hostLib.get(host, this.name));
      {
        let allow = this.fixed;
        if (allow != null) {
          this.scope.allow = allow;
        }
      }
    }
  }
  $refresh(host) {
    this.rooms = (() => {
      const value6 = host.ask("rooms.list", { limit: 400 }, `${this.name}.rooms`);
      if (value6 != null && h.has(value6, "ok") && Array.isArray(value6.ok)) {
        let rooms = value6.ok;
        return rooms;
      } else {
        return [];
      }
    })();
    {
      let answer = host.ask("servers.list", {}, this.$servers_tag());
      if (answer != null) {
        this.$servers_answered(answer);
      }
    }
    this.$build();
  }
  $build() {
    let rooms = this.rooms;
    let servers = [];
    let channels = [];
    let dms = [];
    for (const item8 of h.items(rooms)) {
      let room = item8;
      let id = h.as_str(room?.["id"]) ?? "";
      let name = h.as_str(room?.["name"]) ?? "";
      if (h.is_empty(id)) {
        continue;
      }

      if (h.equal(room?.["dm"], true)) {
        dms = h.append(dms, Object.assign(new Named(), { id: id, name: name, icon: "" }));
      } else {
        let value9;
        let server;
        if (((value9 = h.as_str(room?.["server"])), value9 != null) && ((server = value9), true)) {
          if (!h.any(h.iter(servers), (known) => h.equal(known.id, server))) {
            servers = h.append(servers, Object.assign(new Named(), { id: server }));
          }

          let server_name = h.clone(h.get(this.server_names, server)) ?? "";
          let label10;
          if (h.is_empty(server_name)) {
            label10 = `#${name}`;
          } else {
            label10 = `#${name} · ${server_name}`;
          }

          let icon = h.clone(h.get(this.server_icons, server)) ?? "";
          channels = h.append(channels, Object.assign(new Named(), { id: id, name: label10, icon: icon }));
        }
      }
    }
    let named = h.collect(
      h.map(h.iter(this.server_names), (arg11) => {
        let id = arg11[0];
        let name = arg11[1];
        return Object.assign(new Named(), {
          id: h.clone(id),
          name: h.clone(name),
          icon: h.clone(h.get(this.server_icons, id)) ?? "",
        });
      }),
    );
    h.sort_by(named, (a, b) => h.cmp(a.name.toLowerCase(), b.name.toLowerCase()));
    for (const item12 of h.items(servers)) {
      let server = item12;
      if (!h.any(h.iter(named), (known) => h.equal(known.id, server.id))) {
        let first =
          h.and_then(
            h.find(h.iter(rooms), (room) => h.equal(room?.["server"], h.as_str(server.id))),
            (room) => h.as_str(room?.["name"]),
          ) ?? "";
        named = h.append(named, Object.assign(server, { name: `Server with #${first}` }));
      }
    }
    channels = h.extended(channels, dms);
    this.candidates = h.std_collections_HashMap_from([
      ["servers", named],
      ["channels", channels],
    ]);
  }
  $servers_answered(answer) {
    let value13 = answer;
    if (!(h.has(value13, "ok") && Array.isArray(value13.ok))) {
      return false;
    }
    let servers = value13.ok;
    for (const item14 of h.items(servers)) {
      let server = item14;
      {
        let value15;
        let id;
        let name;
        if (
          ((value15 = [h.as_str(server?.["id"]), h.as_str(server?.["name"])]),
          value15[0] != null && value15[1] != null) &&
          ((id = value15[0]), true) &&
          ((name = value15[1]), true)
        ) {
          h.insert(this.server_names, id, name);
          {
            let value16;
            let icon;
            if (
              ((value16 = h.filter(h.as_str(server?.["icon"]), (icon) => h.starts_with(icon, "https://"))),
              value16 != null) &&
              ((icon = value16), true)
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
  $candidate(list, id) {
    try {
      return h.clone(
        h.find(h.iter(h.requireValue(h.get(this.candidates, list))), (candidate) =>
          h.equal(candidate.id, id),
        ),
      );
    } catch (error) {
      return h.propagate(error);
    }
  }
  $offered(list) {
    let taken = this.scope.$list(list);
    let find = h.map(h.get(this.finding, list), (find) => find.trim().toLowerCase()) ?? "";
    let matching =
      h.map(h.get(this.candidates, list), (all) =>
        h.collect(
          h.filter(
            h.filter(h.iter(all), (c) => !h.any(h.iter(taken), (t) => h.equal(t.id, c.id))),
            (c) => h.is_empty(find) || h.contains(c.name.toLowerCase(), find),
          ),
        ),
      ) ?? [];
    let more = h.saturating_sub(h.len(matching), OPTIONS);
    return [h.collect(h.iter(matching).take(OPTIONS)), more];
  }
  $take_redraw() {
    return h.take(this.redraw, (next) => (this.redraw = next));
  }
  $rows(what) {
    let scope = this.scope;
    let labels = this.labels;
    let name = this.name;
    let mode17;
    if (scope.allow) {
      mode17 = labels.only;
    } else {
      mode17 = labels.except;
    }

    let rows = [];
    if (this.fixed == null) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.setting(
            labels.mode,
            what,
            uiLib.segmented(`${name}.mode`, [h.as_str(labels.except), h.as_str(labels.only)], mode17),
          ),
        ]),
      );
    }

    for (const item18 of h.items([
      ["servers", h.as_str(labels.servers), "a server"],
      ["channels", h.as_str(labels.channels), "a channel or DM"],
    ])) {
      let list = item18[0];
      let title = item18[1];
      let singular = item18[2];
      let entries = scope.$list(list);
      if (!h.is_empty(rows)) {
        rows = h.append(rows, uiLib.row([uiLib.divider()]));
      }

      let count19;
      if (h.is_empty(entries)) {
        count19 = title;
      } else {
        count19 = `${title} · ${h.len(entries)}`;
      }

      rows = h.append(rows, uiLib.row([uiLib.caption(count19)]));
      if (h.is_empty(entries)) {
        rows = h.append(
          rows,
          uiLib.row([
            uiLib.muted(
              (() => {
                if (scope.allow) {
                  return labels.empty_only;
                } else {
                  return labels.empty_except;
                }
              })(),
            ),
          ]),
        );
      } else {
        for (const item20 of h.items(h.enumerate(h.iter(entries)))) {
          let index = item20[0];
          let entry = item20[1];
          rows = h.append(
            rows,
            uiLib.row([
              uiLib.list_row(entry.icon, entry.name, "", h.equal(list, "servers"), [
                uiLib.ghost(`${name}.remove.${list}.${index}`, "Remove"),
              ]),
            ]),
          );
        }
      }

      let value21 = this.$offered(list);
      let free = value21[0];
      let more = value21[1];
      let finding = h.clone(h.get(this.finding, list)) ?? "";
      if (h.is_some_and(h.get(this.candidates, list), (all) => h.len(all) > 12)) {
        rows = h.append(
          rows,
          uiLib.row([uiLib.input(`${name}.find.${list}`, `Search for ${singular}`, finding)]),
        );
      }

      if (h.is_empty(free)) {
        rows = h.append(
          rows,
          uiLib.row([
            uiLib.muted(
              (() => {
                if (h.is_empty(finding)) {
                  return "Nothing more to add.";
                } else {
                  return "Nothing matches the search.";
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
        let label = `Add ${singular}`;
        rows = h.append(
          rows,
          uiLib.row([
            uiLib.setting_with(label, "", [
              uiLib.picker_with_icons(`${name}.pick.${list}`, "", options, chosen),
              uiLib.small(uiLib.secondary(`${name}.add.${list}`, "Add")),
            ]),
          ]),
        );
        if (more > 0) {
          rows = h.append(rows, uiLib.row([uiLib.muted(`${more} more: search to find them.`)]));
        }
      }
    }
    return rows;
  }
  $input(host, id, value) {
    let value22 = h.and_then(h.strip_prefix(id, h.as_str(this.name)), (rest) => h.strip_prefix(rest, "."));
    if (!(value22 != null)) {
      return false;
    }
    let rest = value22;
    {
      const value23 = rest;
      if (
        (value23 === "mode" || value23 === "mode.block" || value23 === "mode.allow") &&
        (() => this.fixed != null)()
      ) {
        return false;
      } else if (value23 === "mode") {
        this.scope.allow = h.equal(value, this.labels.only);
      } else if (value23 === "mode.block") {
        this.scope.allow = false;
      } else if (value23 === "mode.allow") {
        this.scope.allow = true;
      } else {
        {
          let list = h.strip_prefix(rest, "pick.");
          if (list != null) {
            h.insert(this.choosing, list, value);
            return false;
          }
        }
        {
          let list = h.strip_prefix(rest, "find.");
          if (list != null) {
            h.insert(this.finding, list, value);
            this.redraw = true;
            return false;
          }
        }
        {
          let list = h.strip_prefix(rest, "add.");
          if (list != null) {
            let chosen = h.clone(h.get(this.choosing, list));
            let value27 = this.$offered(list);
            let free = value27[0];
            let pick = h.map(h.find(h.iter(free), (c) => h.equal(c.name, chosen)) ?? h.first(free), (c) =>
              h.clone(c),
            );
            let value28 = pick;
            if (!(value28 != null)) {
              return false;
            }
            let pick29 = value28;
            {
              let items = this.scope.$list_mut(list);
              if (items != null) {
                items = h.append(items, pick29);
              }
            }
          } else {
            let rest32 = h.strip_prefix(rest, "remove.");
            if (rest32 != null) {
              let value33 = h.split_once(rest32, ".");
              if (!(value33 != null)) {
                return false;
              }
              let list = value33[0];
              let index = value33[1];
              let value34 = h.parse(index);
              if (!!h.failed(value34)) {
                return false;
              }
              let index35 = value34;
              {
                const value36 = this.scope.$list_mut(list);
                if (
                  value36 != null &&
                  (() => {
                    let items = value36;
                    return index35 < h.len(items);
                  })()
                ) {
                  let items = value36;

                  h.remove(items, index35);
                } else {
                  return false;
                }
              }
            } else {
              return false;
            }
          }
        }
      }
    }
    hostLib.put(host, this.name, this.scope);
    return true;
  }
}
