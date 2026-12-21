import * as hostLib from "./host";
import * as h from "./helpers";
import * as uiLib from "./ui";
export const EXCEPT = "Every role except these";
export const ONLY = "Only these roles";
export const CHOOSE = "Choose a server";
export const OPTIONS = 64;
export function sub_line(server, colour) {
  const value1 = [h.is_empty(server), colour];
  if (value1[0] === true && value1[1] == null) {
    return "";
  } else if (value1[0] === true && value1[1] != null) {
    let colour2 = value1[1];
    return `#${h.format(colour2, "06x")}`;
  } else if (value1[0] === false && value1[1] == null) {
    return server;
  } else if (value1[0] === false && value1[1] != null) {
    let colour3 = value1[1];
    return `${server} · #${h.format(colour3, "06x")}`;
  }
}
export class Role {
  toJSON() {
    const result = { ...this };
    if (this.colour == null) delete result.colour;
    if (h.is_empty(this.icon)) delete result.icon;
    return result;
  }
  server = "";
  server_name = "";
  id = "";
  name = "";
  colour = undefined;
  icon = "";
}
export class Roles {
  allow = false;
  roles = [];
  $listed(server, role) {
    return h.any(h.iter(this.roles), (listed) => h.equal(listed.id, role) && h.equal(listed.server, server));
  }
  $covers(server, role) {
    return h.equal(this.$listed(server, role), this.allow);
  }
  $covers_any(server, roles) {
    return h.equal(
      h.any(h.iter(roles), (role) => this.$listed(server, role)),
      this.allow,
    );
  }
}
export class Labels {
  mode = "";
  except = "";
  only = "";
  list = "";
  server = "";
  add = "";
  empty_except = "";
  empty_only = "";
  static default_() {
    return Object.assign(new Labels(), {
      mode: "Which roles",
      except: EXCEPT,
      only: ONLY,
      list: "Roles",
      server: "Server",
      add: "Add a role",
      empty_except: "None yet, so every role counts.",
      empty_only: "None yet. No role counts until you add one.",
    });
  }
}
export class Server {
  id = "";
  name = "";
  icon = "";
}
export class Picker {
  name = "";
  labels = Labels.default_();
  fixed = undefined;
  default_allow = false;
  roles = new Roles();
  servers = [];
  server = undefined;
  details = Object.create(null);
  asked = [];
  choosing = "";
  finding = "";
  loaded = false;
  redraw = false;
  want = undefined;
  static default_() {
    return Picker.named("roles");
  }
  static named(name) {
    return Object.assign(new Picker(), {
      name: name,
      labels: Labels.default_(),
      fixed: undefined,
      default_allow: false,
      roles: new Roles(),
      servers: [],
      server: undefined,
      details: Object.create(null),
      asked: [],
      choosing: "",
      finding: "",
      loaded: false,
      redraw: false,
      want: undefined,
    });
  }
  $labels(labels) {
    this.labels = labels;
    return this;
  }
  $fixed(allow) {
    this.fixed = allow;
    this.default_allow = allow;
    this.roles.allow = allow;
    return this;
  }
  $only_at_first() {
    this.default_allow = true;
    this.roles.allow = true;
    return this;
  }
  $name() {
    return this.name;
  }
  $covers(server, role) {
    return this.roles.$covers(server, role);
  }
  $covers_any(server, roles) {
    return this.roles.$covers_any(server, roles);
  }
  $load(host) {
    if (this.loaded) {
      return;
    }

    this.loaded = true;
    this.roles = h.hydrate(
      Object.assign(new Roles(), { allow: this.default_allow }),
      hostLib.get(host, this.name),
    );
    {
      let allow = this.fixed;
      if (allow != null) {
        this.roles.allow = allow;
      }
    }
  }
  $tag(what) {
    return `${this.name}.${what}`;
  }
  $refresh(host) {
    {
      let answer = host.ask("servers.list", {}, this.$tag("servers"));
      if (answer != null) {
        this.$take_servers(answer);
      }
    }
    {
      let value6;
      let server;
      if (((value6 = h.clone(this.server)), value6 != null) && ((server = value6), true)) {
        this.$ask_roles(host, server);
      }
    }
  }
  $choose_server(host, server) {
    if (h.is_empty(server) || h.equal(server, "@me")) {
      return;
    }

    this.server = server;
    this.$ask_roles(host, server);
  }
  $ask_roles(host, server) {
    if (h.contains_key(this.details, server) || !h.insert(this.asked, server)) {
      return;
    }

    {
      let answer = host.ask("servers.details", { server: server }, this.$tag(`roles.${server}`));
      if (answer != null) {
        this.$take_roles(server, answer);
      }
    }
  }
  $answered(tag, answer) {
    let value8 = h.and_then(h.strip_prefix(tag, h.as_str(this.name)), (rest) => h.strip_prefix(rest, "."));
    if (!(value8 != null)) {
      return false;
    }
    let what = value8;
    if (h.equal(what, "servers")) {
      return this.$take_servers(answer);
    }

    {
      const value9 = h.strip_prefix(what, "roles.");
      if (value9 != null) {
        let server = value9;
        {
          let server10 = server;
          return this.$take_roles(server10, answer);
        }
      } else if (value9 == null) {
        return false;
      }
    }
  }
  $take_servers(answer) {
    try {
      let value11 = answer;
      if (!(h.has(value11, "ok") && Array.isArray(value11.ok))) {
        return false;
      }
      let servers = value11.ok;
      this.servers = h.collect(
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
      h.sort_by(this.servers, (a, b) => h.cmp(a.name.toLowerCase(), b.name.toLowerCase()));
      for (const item12 of h.items(h.values_mut(this.details))) {
        let roles = item12;
        for (const item13 of h.items(roles)) {
          let role = item13;
          {
            let value14;
            let server;
            if (
              ((value14 = h.find(h.iter(this.servers), (server) => h.equal(server.id, role.server))),
              value14 != null) &&
              ((server = value14), true)
            ) {
              role.server_name = h.clone(server.name);
            }
          }
        }
      }
      return true;
    } catch (error) {
      return h.propagate(error);
    }
  }
  $take_roles(server, answer) {
    try {
      let value15 = answer;
      if (!h.has(value15, "ok")) {
        h.insert(this.details, server, []);
        return true;
      }
      let details = value15.ok;
      let server_name = this.$server_name(server);
      let roles = h.collect(
        h.filter_map(h.iter(h.as_array(details?.["roles"])), (role) => {
          try {
            let id = h.requireValue(h.as_str(role?.["id"]));
            if (h.equal(id, server)) {
              return undefined;
            }

            return [
              h.as_i64(role?.["position"]) ?? 0,
              Object.assign(new Role(), {
                server: server,
                server_name: h.clone(server_name),
                id: id,
                name: h.as_str(role?.["name"]) ?? id,
                colour: h.filter(
                  h.map(h.as_u64(role?.["colour"]), (colour) => h.integer(colour)),
                  (colour) => !h.equal(colour, 0),
                ),
                icon: h.filter(h.as_str(role?.["icon"]), (icon) => h.starts_with(icon, "https://")) ?? "",
              }),
            ];
          } catch (error) {
            return h.propagate(error);
          }
        }),
      );
      h.sort_by(roles, (a, b) => h.cmp(b[0], a[0]));
      h.insert(
        this.details,
        server,
        h.collect(
          h.map(h.iter(roles), (arg16) => {
            let role = arg16[1];
            return role;
          }),
        ),
      );
      return true;
    } catch (error) {
      return h.propagate(error);
    }
  }
  $server_name(server) {
    return (
      h.map(
        h.find(h.iter(this.servers), (known) => h.equal(known.id, server)),
        (known) => h.clone(known.name),
      ) ?? ""
    );
  }
  $server_icon(server) {
    return (
      h.map(
        h.find(h.iter(this.servers), (known) => h.equal(known.id, server)),
        (known) => h.clone(known.icon),
      ) ?? ""
    );
  }
  $offered() {
    let value17 = this.server;
    if (!(value17 != null)) {
      return [[], 0];
    }
    let server = value17;
    let find = this.finding.trim().toLowerCase();
    let all = h.map(h.get(this.details, server), h.as_slice) ?? [];
    let seen = Object.create(null);
    let matching = [];
    for (const item18 of h.items(all)) {
      let role = item18;
      let n = h.entry(seen, h.as_str(role.name)).$or_default();
      n += 1;
      if (
        this.roles.$listed(role.server, role.id) ||
        !(h.is_empty(find) || h.contains(role.name.toLowerCase(), find))
      ) {
        continue;
      }

      let label19;
      if (n > 1) {
        label19 = `${role.name} (${n})`;
      } else {
        label19 = h.clone(role.name);
      }

      matching = h.append(matching, [label19, role]);
    }
    let more = h.saturating_sub(h.len(matching), OPTIONS);
    h.truncate(matching, OPTIONS);
    return [matching, more];
  }
  $take_redraw() {
    return h.take(this.redraw, (next) => (this.redraw = next));
  }
  $rows(what) {
    let labels = this.labels;
    let name = this.name;
    let rows = [];
    if (this.fixed == null) {
      let mode20;
      if (this.roles.allow) {
        mode20 = labels.only;
      } else {
        mode20 = labels.except;
      }

      rows = h.append(
        rows,
        uiLib.row([
          uiLib.setting(
            labels.mode,
            what,
            uiLib.segmented(`${name}.mode`, [h.as_str(labels.except), h.as_str(labels.only)], mode20),
          ),
        ]),
      );
    }

    let listed = this.roles.roles;
    let caption21;
    if (h.is_empty(listed)) {
      caption21 = h.clone(labels.list);
    } else {
      caption21 = `${labels.list} · ${h.len(listed)}`;
    }

    rows = h.append(rows, uiLib.row([uiLib.caption(caption21)]));
    if (this.fixed != null && !h.is_empty(what)) {
      rows = h.append(rows, uiLib.row([uiLib.muted(what)]));
    }

    if (h.is_empty(listed)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.muted(
            (() => {
              if (this.roles.allow) {
                return labels.empty_only;
              } else {
                return labels.empty_except;
              }
            })(),
          ),
        ]),
      );
    }

    for (const item22 of h.items(h.enumerate(h.iter(listed)))) {
      let index = item22[0];
      let role = item22[1];
      let picture23;
      if (h.is_empty(role.icon)) {
        picture23 = this.$server_icon(role.server);
      } else {
        picture23 = h.clone(role.icon);
      }

      let server_name24;
      if (h.is_empty(role.server_name)) {
        server_name24 = this.$server_name(role.server);
      } else {
        server_name24 = h.clone(role.server_name);
      }

      rows = h.append(
        rows,
        uiLib.row([
          uiLib.list_row(picture23, role.name, sub_line(server_name24, role.colour), false, [
            uiLib.ghost(`${name}.remove.${index}`, "Remove"),
          ]),
        ]),
      );
    }
    if (h.is_empty(this.servers)) {
      rows = h.append(rows, uiLib.row([uiLib.muted("Your servers show up here once Yapfast lists them.")]));
      return rows;
    }

    let options = [];
    if (this.server == null) {
      options = h.append(options, [CHOOSE, ""]);
    }

    options = h.extended(
      options,
      h.map(h.iter(this.servers).take(200), (server) => [h.clone(server.name), h.clone(server.icon)]),
    );
    let chosen = h.otherwise(
      h.filter(
        h.map(this.server, (id) => this.$server_name(id)),
        (name25) => !h.is_empty(name25),
      ),
      () => CHOOSE,
    );
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.setting(labels.server, "", uiLib.picker_with_icons(`${name}.server`, "", options, chosen)),
      ]),
    );
    let value26 = this.server;
    if (!(value26 != null)) {
      return rows;
    }
    let server = value26;
    let value27 = h.get(this.details, server);
    if (!(value27 != null)) {
      rows = h.append(rows, uiLib.row([uiLib.spinner("Reading the server's roles")]));
      return rows;
    }
    let all = value27;
    if (h.len(all) > 12) {
      rows = h.append(rows, uiLib.row([uiLib.input(`${name}.find`, "Search for a role", this.finding)]));
    }

    let value28 = this.$offered();
    let free = value28[0];
    let more = value28[1];
    if (h.is_empty(free)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.muted(
            (() => {
              if (h.is_empty(all)) {
                return "This server has no roles to pick.";
              } else {
                if (!h.is_empty(this.finding.trim())) {
                  return "No role matches the search.";
                } else {
                  return "Every role of this server is listed.";
                }
              }
            })(),
          ),
        ]),
      );
      return rows;
    }

    let options30 = h.collect(
      h.map(h.iter(free), (arg29) => {
        let label = arg29[0];
        let role = arg29[1];
        return [h.clone(label), h.clone(role.icon)];
      }),
    );
    let chosen32 = h.clone(
      (h.find(h.iter(free), (arg31) => {
        let label = arg31[0];
        return h.equal(label, this.choosing);
      }) ?? free[0])[0],
    );
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.setting_with(labels.add, "", [
          uiLib.picker_with_icons(`${name}.pick`, "", options30, chosen32),
          uiLib.small(uiLib.secondary(`${name}.add`, "Add")),
        ]),
      ]),
    );
    if (more > 0) {
      rows = h.append(rows, uiLib.row([uiLib.muted(`${more} more: search to find them.`)]));
    }

    return rows;
  }
  $input(host, id, value) {
    let edit = this.$edit(id, value);
    {
      let server = h.take(this.want, (v) => (this.want = undefined));
      if (server != null) {
        this.$ask_roles(host, server);
      }
    }
    {
      const value34 = edit;
      if (value34 === "Changed") {
        hostLib.put(host, this.name, this.roles);
        return true;
      } else if (value34 === "Redraw") {
        this.redraw = true;
        return false;
      } else if (value34 === "None") {
        return false;
      }
    }
  }
  $edit(id, value) {
    let value35 = h.and_then(h.strip_prefix(id, h.as_str(this.name)), (rest) => h.strip_prefix(rest, "."));
    if (!(value35 != null)) {
      return "None";
    }
    let rest = value35;
    {
      const value36 = rest;
      if (value36 === "mode" && (() => this.fixed == null)()) {
        let allow = h.equal(value, this.labels.only);
        if (h.equal(allow, this.roles.allow)) {
          return "None";
        }

        this.roles.allow = allow;
      } else if (value36 === "server") {
        let value37 = h.map(
          h.find(h.iter(this.servers), (server) => h.equal(server.name, value)),
          (server) => h.clone(server.id),
        );
        if (!(value37 != null)) {
          return "None";
        }
        let server = value37;
        if (!h.equal(this.server, server)) {
          this.server = h.clone(server);
          this.choosing = h.clear(this.choosing);
          this.finding = h.clear(this.finding);
          this.want = server;
        }

        return "Redraw";
      } else if (value36 === "pick") {
        this.choosing = value;
        return "None";
      } else if (value36 === "find") {
        this.finding = value;
        return "Redraw";
      } else if (value36 === "add") {
        let value38 = this.$offered();
        let free = value38[0];
        let value41 = h.map(
          h.find(h.iter(free), (arg40) => {
            let label = arg40[0];
            return h.equal(label, this.choosing);
          }) ?? h.first(free),
          (arg39) => {
            let role = arg39[1];
            return h.clone(role);
          },
        );
        if (!(value41 != null)) {
          return "None";
        }
        let pick = value41;
        this.roles.roles = h.append(this.roles.roles, pick);
        this.choosing = h.clear(this.choosing);
      } else {
        let value42 = h.and_then(h.strip_prefix(rest, "remove."), (index) => h.ok(h.parse(index)));
        if (!(value42 != null)) {
          return "None";
        }
        let index = value42;
        if (index >= h.len(this.roles.roles)) {
          return "None";
        }

        h.remove(this.roles.roles, index);
      }
    }
    return "Changed";
  }
}
