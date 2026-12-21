import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as lookLib from "../../kit/look";
import * as rolesLib from "./roles";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const FRESH_MS = 10 * 60_000;
export const IN_FLIGHT = 2;
export const KNOWN = 4000;
export function held(known, table) {
  if (!h.is_empty(known.ids)) {
    return h.collect(h.clone(h.filter(h.iter(table), (role) => h.contains(known.ids, role.id))));
  }

  return h.collect(
    h.map(h.iter(known.names), (name) =>
      h.otherwise(h.clone(h.find(h.iter(table), (role) => h.equal(role.name, name))), () =>
        Object.assign(new rolesLib.Role(), { name: h.clone(name) }),
      ),
    ),
  );
}
export function badges(look, server, person, held1, owner, listed) {
  let in_list = (role) =>
    h.any(
      h.iter(listed),
      (named) => h.equal(named.id, role.id) || (h.is_empty(named.id) && h.equal(named.name, role.name)),
    );
  let kept = h.collect(
    h.filter(h.iter(held1), (role) => {
      if (h.equal(look.mode, "only")) {
        return in_list(role);
      } else {
        return !in_list(role);
      }
    }),
  );
  let chosen2;
  {
    const value3 = h.as_str(look.which);
    if (value3 === "all") {
      chosen2 = h.collect(h.iter(kept).take(3));
    } else if (value3 === "top_coloured") {
      chosen2 = h.collect(h.optional(h.find(h.iter(kept), (role) => role.colour != null)));
    } else {
      chosen2 = h.collect(h.optional(h.first(kept)));
    }
  }
  let make = (name, colour, tooltip) => {
    let colour5 = h.map(
      h.filter(colour, (arg4) => look.dot),
      rolesLib.hex,
    );
    let text6;
    if (look.name || colour5 == null) {
      text6 = uiLib.clip(name, 24);
    } else {
      text6 = "\u{25cf}";
    }

    let tone7;
    if (h.equal(look.tone, "colour")) {
      tone7 = "muted";
    } else {
      tone7 = h.clone(look.tone);
    }

    return !h.is_empty(text6.trim())
      ? Object.assign(new Shown(), { text: text6, tone: tone7, colour: colour5, tooltip: tooltip })
      : undefined;
  };
  let out = [];
  if (look.owner && owner) {
    let colour = h.and_then(h.first(chosen2), (role) => role.colour);
    out = h.extended(out, make("Owner", colour, "Owns this server"));
  }

  for (const item8 of h.items(chosen2)) {
    let role = item8;
    let tooltip9;
    {
      const value10 = role.colour;
      if (value10 != null) {
        let colour = value10;
        tooltip9 = `${role.name} · role, ${rolesLib.hex(colour)}`;
      } else if (value10 == null) {
        tooltip9 = `${role.name} · role`;
      }
    }
    out = h.extended(out, make(role.name, role.colour, tooltip9));
  }
  if (h.is_empty(chosen2) && h.is_empty(held1) && look.everyone && !(look.owner && owner)) {
    out = h.extended(out, make("@everyone", undefined, "No role of their own"));
  }

  let id = Object.assign(new Shown(), { text: person, tone: "muted", colour: undefined, tooltip: "User ID" });
  let id_fits = !h.is_empty(person) && h.chars(person).count() <= 24;
  {
    const value11 = h.as_str(look.user_id);
    if (value11 === "before" && (() => id_fits)()) {
      h.insert(out, 0, id);
    } else if (value11 === "after" && (() => id_fits)()) {
      h.truncate(out, 2);
      out = h.append(out, id);
    } else {
    }
  }
  h.truncate(out, 3);
  server;
  return out;
}
export class Known {
  ids = [];
  names = [];
  owner = false;
  bot = false;
}
export class Named {
  id = "";
  name = "";
}
export class Look {
  which = "";
  name = false;
  dot = false;
  tone = "";
  owner = false;
  everyone = false;
  user_id = "";
  mode = "";
  static default_() {
    return Object.assign(new Look(), {
      which: "top",
      name: true,
      dot: true,
      tone: "muted",
      owner: false,
      everyone: false,
      user_id: "off",
      mode: "hide",
    });
  }
}
export class Shown {
  text = "";
  tone = "";
  colour = undefined;
  tooltip = "";
}
export class RolesInChat {
  host = new hostLib.Host();
  roles = Object.create(null);
  asked_roles = [];
  known = Object.create(null);
  order = [];
  queue = [];
  reading = [];
  tried = [];
  servers = [];
  asked_servers = false;
  server_icons = Object.create(null);
  page_server = "";
  page_role = "";
  page_off = "";
  toggling = undefined;
  open_server = undefined;
  $ask(method, payload, tag) {
    let answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.$reply(tag, answer);
    }
  }
  $look() {
    return Object.assign(new Look(), {
      which: this.host.string("which"),
      name: this.host.boolean("name"),
      dot: this.host.boolean("dot"),
      tone: this.host.string("tone"),
      owner: this.host.boolean("owner"),
      everyone: this.host.boolean("everyone"),
      user_id: this.host.string("user_id"),
      mode: this.host.string("mode"),
    });
  }
  $lists() {
    return hostLib.get(this.host, "lists") ?? Object.create(null);
  }
  $off() {
    return hostLib.get(this.host, "off") ?? [];
  }
  $table(server) {
    return h.map(h.get(this.roles, server), (arg13) => {
      let roles = arg13[1];
      return roles;
    });
  }
  $want_roles(server) {
    let now = hostLib.now_ms();
    let fresh = h.is_some_and(h.get(this.roles, server), (arg14) => {
      let at = arg14[0];
      return h.equal(now, 0) || h.saturating_sub(now, at) < FRESH_MS;
    });
    if (fresh || !h.insert(this.asked_roles, server)) {
      return;
    }

    this.$ask("servers.details", { server: server }, `details:${server}`);
  }
  $learn(server, person, edit) {
    let key = [server, person];
    let before = h.clone(h.get(this.known, key));
    if (before == null) {
      h.push_back(this.order, h.clone(key));
      while (h.len(this.order) > KNOWN) {
        let old = h.pop_front(this.order);
        if (old != null) {
          h.remove(this.known, old);
        }
      }
    }

    let entry = h.entry(this.known, key).$or_insert_with(() => new Known());
    edit(entry);
    return !h.equal(before, entry);
  }
  $read_members(server) {
    let value16 = this.host.ask("people.members", {}, "members");
    if (!(value16 != null && h.has(value16, "ok") && Array.isArray(value16.ok))) {
      return false;
    }
    let members = value16.ok;
    let changed = false;
    for (const item17 of h.items(members)) {
      let member = item17;
      let value18 = h.as_str(member?.["id"]) ?? h.as_str(member?.["person"]);
      if (!(value18 != null)) {
        continue;
      }
      let id = value18;
      let ids = h.collect(
        h.map(h.filter_map(h.iter(h.as_array(member?.["roles"])), h.as_str), (id19) => rolesLib.bare(id19)),
      );
      let bot = h.as_bool(member?.["bot"]) ?? false;
      changed |= this.$learn(server, rolesLib.bare(id), (known) => {
        known.ids = ids;
        known.bot = bot;
      });
    }
    return changed;
  }
  $room_opened(server) {
    let value20 = server;
    if (!(value20 != null)) {
      return;
    }
    let server21 = value20;
    this.$want_roles(server21);
    if (this.$read_members(server21)) {
      indexLib.redecorate();
    }
  }
  $pump() {
    while (h.len(this.reading) < IN_FLIGHT) {
      let value22 = h.pop_front(this.queue);
      if (!(value22 != null)) {
        return;
      }
      let server = value22[0];
      let person = value22[1];
      h.insert(this.reading, [h.clone(server), h.clone(person)]);
      this.$ask("people.profile", { person: person, server: server }, `profile:${server}:${person}`);
    }
  }
  $reply(tag, answer) {
    try {
      {
        let server = h.strip_prefix(tag, "details:");
        if (server != null) {
          h.remove(this.asked_roles, server);
          let roles24;
          {
            const value25 = answer;
            if (h.has(value25, "ok")) {
              let details = value25.ok;
              roles24 = rolesLib.roles_of(details);
            } else {
              roles24 = [];
            }
          }
          h.insert(this.roles, server, [hostLib.now_ms(), roles24]);
          indexLib.redecorate();
          if (h.equal(this.page_server, server)) {
            this.$draw_page();
          }

          {
            let value26;
            let waiting;
            let role;
            if (
              ((value26 = h.clone(this.toggling)), value26 != null) &&
              ((waiting = value26[0]), true) &&
              ((role = value26[1]), true) &&
              h.equal(waiting, server)
            ) {
              this.toggling = undefined;
              this.$toggle(server, role);
            }
          }
          return;
        }
      }
      {
        let rest = h.strip_prefix(tag, "profile:");
        if (rest != null) {
          let value28 = h.split_once(rest, ":");
          if (!(value28 != null)) {
            return;
          }
          let server = value28[0];
          let person = value28[1];
          let key = [server, person];
          h.remove(this.reading, key);
          {
            let value29;
            let profile;
            if (((value29 = answer), h.has(value29, "ok")) && ((profile = value29.ok), true)) {
              let names = h.collect(
                h.map(h.filter_map(h.iter(h.as_array(profile?.["role_names"])), h.as_str), h.to_owned),
              );
              if (
                this.$learn(server, person, (known) => {
                  if (h.is_empty(known.ids)) {
                    known.names = names;
                  }
                })
              ) {
                indexLib.redecorate();
              }
            }
          }
          this.$pump();
          return;
        }
      }
      if (h.equal(tag, "servers")) {
        {
          let value30;
          let servers;
          if (
            ((value30 = answer), h.has(value30, "ok") && Array.isArray(value30.ok)) &&
            ((servers = value30.ok), true)
          ) {
            for (const item31 of h.items(servers)) {
              let server = item31;
              {
                let value32;
                let id;
                let icon;
                if (
                  ((value32 = [
                    h.as_str(server?.["id"]),
                    h.filter(h.as_str(server?.["icon"]), (icon) => h.starts_with(icon, "https://")),
                  ]),
                  value32[0] != null && value32[1] != null) &&
                  ((id = value32[0]), true) &&
                  ((icon = value32[1]), true)
                ) {
                  h.insert(this.server_icons, rolesLib.bare(id), icon);
                }
              }
            }
            this.servers = h.collect(
              h.filter_map(h.iter(servers), (server) => {
                try {
                  return [
                    rolesLib.bare(h.requireValue(h.as_str(server?.["id"]))),
                    h.requireValue(h.as_str(server?.["name"])),
                  ];
                } catch (error) {
                  return h.propagate(error);
                }
              }),
            );
          }
        }
        this.$draw_page();
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $server_name(server) {
    return h.otherwise(
      h.map(
        h.find(h.iter(this.servers), (arg34) => {
          let id = arg34[0];
          return h.equal(id, server);
        }),
        (arg33) => {
          let name = arg33[1];
          return h.clone(name);
        },
      ),
      () => `Server ${server}`,
    );
  }
  $toggle(server, role) {
    let name = h.map(
      h.and_then(this.$table(server), (roles) => h.find(h.iter(roles), (r) => h.equal(r.id, role))),
      (r) => h.clone(r.name),
    );
    let value35 = name;
    if (!(value35 != null)) {
      uiLib.toast("Couldn't find the role: it isn't in its server any more");
      return;
    }
    let name36 = value35;
    let lists = this.$lists();
    let list = h.entry(lists, server).$or_default();
    let listed37;
    {
      let value38;
      let at;
      if (
        ((value38 = h.position(h.iter(list), (named) => h.equal(named.id, role))), value38 != null) &&
        ((at = value38), true)
      ) {
        h.remove(list, at);
        listed37 = false;
      } else {
        list = h.append(list, Object.assign(new Named(), { id: role, name: h.clone(name36) }));
        listed37 = true;
      }
    }
    h.retain(lists, (arg39, list40) => !h.is_empty(list40));
    hostLib.put(this.host, "lists", lists);
    let only = h.equal(this.host.string("mode"), "only");
    let shown = h.equal(listed37, only);
    uiLib.toast(
      `${name36} is ${(() => {
        if (shown) {
          return "shown";
        } else {
          return "hidden";
        }
      })()} in chat now`,
    );
    indexLib.redecorate();
    this.$draw_page();
  }
  $selected_server() {
    return h.clone(this.open_server);
  }
  $draw_page() {
    if (h.is_empty(this.servers) && !this.asked_servers) {
      this.asked_servers = true;
      this.$ask("servers.list", {}, "servers");
    }

    let only = h.equal(this.host.string("mode"), "only");
    let lists = this.$lists();
    let listed = [];
    for (const item41 of h.items(lists)) {
      let server = item41[0];
      let list = item41[1];
      for (const item42 of h.items(h.enumerate(h.iter(list)))) {
        let index = item42[0];
        let named = item42[1];
        listed = h.append(listed, [h.clone(server), index, h.clone(named)]);
      }
    }
    h.sort_by(listed, (a, b) =>
      h.cmp([this.$server_name(a[0]), a[2].name], [this.$server_name(b[0]), b[2].name]),
    );
    let title43;
    if (only) {
      title43 = "Roles shown";
    } else {
      title43 = "Roles hidden";
    }

    let caption44;
    if (h.is_empty(listed)) {
      caption44 = title43;
    } else {
      caption44 = `${title43} · ${h.len(listed)}`;
    }

    let roles_rows = [
      uiLib.row([
        uiLib.muted(
          (() => {
            if (only) {
              return "Only these roles are shown, per server; a server with none listed shows none.";
            } else {
              return "These roles are never shown. Right-click a role on a profile to hide or show it.";
            }
          })(),
        ),
      ]),
    ];
    if (h.is_empty(listed)) {
      roles_rows = h.append(
        roles_rows,
        uiLib.row([
          uiLib.empty_state("inbox", "No roles listed yet", "Pick a server and one of its roles below."),
        ]),
      );
    } else {
      for (const item45 of h.items(h.iter(listed).take(60))) {
        let server = item45[0];
        let index = item45[1];
        let named = item45[2];
        let icon = h.clone(h.get(this.server_icons, server)) ?? "";
        roles_rows = h.append(
          roles_rows,
          uiLib.row([
            uiLib.list_row(icon, named.name, this.$server_name(server), false, [
              uiLib.ghost(`remove.${server}.${index}`, "Remove"),
            ]),
          ]),
        );
      }
    }

    let server_options = h.collect(
      h.map(h.iter(this.servers).take(64), (arg46) => {
        let id = arg46[0];
        let name = arg46[1];
        return [uiLib.clip(name, 60), h.clone(h.get(this.server_icons, id)) ?? ""];
      }),
    );
    let server_labels = h.collect(
      h.map(h.iter(server_options), (arg47) => {
        let name = arg47[0];
        return h.clone(name);
      }),
    );
    if (h.is_empty(server_labels)) {
      roles_rows = h.append(
        roles_rows,
        uiLib.row([uiLib.muted("Your servers appear here once Yapfast has listed them.")]),
      );
    } else {
      {
        let value48;
        let id;
        if (
          h.is_empty(this.page_server) &&
          ((value48 = h.first(this.servers)), value48 != null) &&
          ((id = value48[0]), true)
        ) {
          this.page_server = h.clone(id);
        }
      }
      let chosen_server = uiLib.clip(this.$server_name(this.page_server), 60);
      roles_rows = h.append(
        roles_rows,
        uiLib.row([
          uiLib.setting(
            "Add a role from",
            "",
            uiLib.picker_with_icons("pick-server", "", server_options, chosen_server),
          ),
        ]),
      );
      let server = h.clone(this.page_server);
      {
        const value49 = h.clone(this.$table(server));
        if (
          value49 != null &&
          (() => {
            let roles = value49;
            return !h.is_empty(roles);
          })()
        ) {
          let roles = value49;
          {
            let names = h.collect(h.map(h.iter(roles).take(64), (role) => uiLib.clip(role.name, 60)));
            if (!h.contains(names, this.page_role)) {
              this.page_role = h.clone(names[0]);
            }

            let refs = h.collect(h.map(h.iter(names), h.as_str));
            roles_rows = h.append(
              roles_rows,
              uiLib.row([
                uiLib.setting_with("Role", "", [
                  uiLib.dropdown("pick-role", "", refs, this.page_role),
                  uiLib.small(uiLib.secondary("add-role", "Add")),
                ]),
              ]),
            );
          }
        } else if (value49 != null) {
          roles_rows = h.append(roles_rows, uiLib.row([uiLib.muted("This server has no roles of its own.")]));
        } else if (value49 == null) {
          this.$want_roles(server);
          roles_rows = h.append(roles_rows, uiLib.row([uiLib.spinner("Reading its roles")]));
        }
      }
    }

    let off = this.$off();
    let off_caption50;
    if (h.is_empty(off)) {
      off_caption50 = "Servers it stays off in";
    } else {
      off_caption50 = `Servers it stays off in · ${h.len(off)}`;
    }

    let off_rows = [uiLib.row([uiLib.muted("No roles are shown in these servers at all.")])];
    for (const item51 of h.items(h.enumerate(h.iter(off)))) {
      let index = item51[0];
      let named = item51[1];
      let icon = h.clone(h.get(this.server_icons, named.id)) ?? "";
      off_rows = h.append(
        off_rows,
        uiLib.row([
          uiLib.list_row(icon, named.name, "", false, [uiLib.ghost(`remove-off.${index}`, "Remove")]),
        ]),
      );
    }
    if (!h.is_empty(server_labels)) {
      let chosen52;
      if (h.contains(server_labels, this.page_off)) {
        chosen52 = h.clone(this.page_off);
      } else {
        chosen52 = h.clone(server_labels[0]);
      }

      off_rows = h.append(
        off_rows,
        uiLib.row([
          uiLib.setting_with("Add a server", "", [
            uiLib.picker_with_icons("pick-off", "", server_options, chosen52),
            uiLib.small(uiLib.secondary("add-off", "Add")),
          ]),
        ]),
      );
    }

    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Puts a person's roles beside their name in chat and in the member list. Who has which role comes from the member list and, for people it hasn't sent, their server profile.",
        ),
      ]),
    ];
    rows = h.extended(rows, uiLib.group("Where", [form(["chat", "member_list"])]));
    rows = h.extended(
      rows,
      uiLib.group("Which roles", [form(["bots", "which", "owner", "everyone", "lookup"])]),
    );
    rows = h.extended(rows, uiLib.group("How it looks", [form(["dot", "name", "tone", "user_id"])]));
    let modes = ["Hidden", "The only ones shown"];
    h.insert(
      roles_rows,
      0,
      uiLib.row([
        uiLib.setting(
          "The roles listed on this page are",
          "",
          uiLib.segmented("seg.mode", modes, modes[Number(only)]),
        ),
      ]),
    );
    rows = h.extended(rows, uiLib.group(caption44, roles_rows));
    rows = h.extended(rows, uiLib.group(off_caption50, off_rows));
    let tree = uiLib.tree(rows);
    uiLib.set_slot("settings.page", tree);
  }
  $page_input(id, value) {
    {
      const value53 = id;
      if (value53 === "#opened") {
      } else if (value53 === "pick-server") {
        let value54;
        let server;
        if (
          ((value54 = h.find(h.iter(this.servers), (arg55) => {
            let name = arg55[1];
            return h.equal(uiLib.clip(name, 60), value);
          })),
          value54 != null) &&
          ((server = value54[0]), true)
        ) {
          this.page_server = h.clone(server);
          this.page_role = h.clear(this.page_role);
        }
      } else if (value53 === "pick-role") {
        this.page_role = value;
      } else if (value53 === "seg.mode") {
        this.host.set(
          "mode",
          (() => {
            if (h.equal(value, "Hidden")) {
              return "hide";
            } else {
              return "only";
            }
          })(),
        );
        indexLib.redecorate();
      } else if (value53 === "pick-off") {
        this.page_off = value;
      } else if (value53 === "add-role") {
        let server = h.clone(this.page_server);
        let role = h.and_then(this.$table(server), (roles) =>
          h.clone(h.find(h.iter(roles), (role) => h.equal(uiLib.clip(role.name, 60), this.page_role))),
        );
        {
          let role57 = role;
          if (role57 != null) {
            let lists = this.$lists();
            let list = h.entry(lists, server).$or_default();
            if (!h.any(h.iter(list), (named) => h.equal(named.id, role57.id))) {
              list = h.append(list, Object.assign(new Named(), { id: role57.id, name: role57.name }));
            }

            hostLib.put(this.host, "lists", lists);
            indexLib.redecorate();
          }
        }
      } else if (value53 === "add-off") {
        let label58;
        if (h.is_empty(this.page_off)) {
          label58 =
            h.map(h.first(this.servers), (arg59) => {
              let name = arg59[1];
              return uiLib.clip(name, 60);
            }) ?? "";
        } else {
          label58 = h.clone(this.page_off);
        }

        {
          let value60;
          let server;
          let name;
          if (
            ((value60 = h.clone(
              h.find(h.iter(this.servers), (arg61) => {
                let name = arg61[1];
                return h.equal(uiLib.clip(name, 60), label58);
              }),
            )),
            value60 != null) &&
            ((server = value60[0]), true) &&
            ((name = value60[1]), true)
          ) {
            let off = this.$off();
            if (!h.any(h.iter(off), (named) => h.equal(named.id, server))) {
              off = h.append(off, Object.assign(new Named(), { id: server, name: name }));
            }

            hostLib.put(this.host, "off", off);
            indexLib.redecorate();
          }
        }
      } else {
        let rest = h.strip_prefix(id, "remove-off.");
        if (rest != null) {
          let off = this.$off();
          {
            let value63;
            let index;
            if (
              ((value63 = h.parse(rest)), !h.failed(value63)) &&
              ((index = value63), true) &&
              index < h.len(off)
            ) {
              h.remove(off, index);
              hostLib.put(this.host, "off", off);
              indexLib.redecorate();
            }
          }
        } else {
          let rest = h.strip_prefix(id, "remove.");
          if (rest != null) {
            let value65 = h.rsplit_once(rest, ".");
            if (!(value65 != null)) {
              return;
            }
            let server = value65[0];
            let index = value65[1];
            let lists = this.$lists();
            {
              let value66;
              let list;
              let index67;
              if (
                ((value66 = [h.get_mut(lists, server), h.parse(index)]),
                value66[0] != null && !h.failed(value66[1])) &&
                ((list = value66[0]), true) &&
                ((index67 = value66[1]), true) &&
                index67 < h.len(list)
              ) {
                h.remove(list, index67);
                h.retain(lists, (arg68, list69) => !h.is_empty(list69));
                hostLib.put(this.host, "lists", lists);
                indexLib.redecorate();
              }
            }
          } else {
            return;
          }
        }
      }
    }
    this.$draw_page();
  }
  $decorate(request) {
    try {
      if (!this.host.boolean("chat")) {
        return undefined;
      }

      let value70 = h.requireValue(textLib.room_parts(request.room));
      let server = value70[0];
      if (h.equal(server, "@me")) {
        return undefined;
      }

      let server71 = rolesLib.bare(server);
      if (h.any(h.iter(this.$off()), (named) => h.equal(named.id, server71))) {
        return undefined;
      }

      let person = rolesLib.bare(request.author);
      this.$want_roles(server71);
      let key = [h.clone(server71), h.clone(person)];
      let value72 = h.clone(h.get(this.known, key));
      if (!(value72 != null)) {
        if (this.host.boolean("lookup") && h.insert(this.tried, h.clone(key))) {
          h.push_back(this.queue, key);
          this.$pump();
        }

        return undefined;
      }
      let known = value72;
      if (known.bot && !this.host.boolean("bots")) {
        return undefined;
      }

      let table = h.clone(this.$table(server71)) ?? "";
      let held73 = held(known, table);
      let listed = h.remove(this.$lists(), server71) ?? "";
      let shown = badges(this.$look(), server71, person, held73, known.owner, listed);
      if (h.is_empty(shown)) {
        return undefined;
      }

      return indexLib.Decoration.author(
        h.map(h.iter(shown), (badge) => {
          let made = indexLib.AuthorBadge.new_(badge.text, badge.tone).$tip(badge.tooltip);
          {
            const value74 = badge.colour;
            if (value74 != null) {
              let colour = value74;
              return made.$text_colour(colour);
            } else if (value74 == null) {
              return made;
            }
          }
        }),
      ).$into_answer();
    } catch (error) {
      return h.propagate(error);
    }
  }
  $member(request) {
    try {
      let server = rolesLib.bare(request.server);
      let person = rolesLib.bare(request.member);
      let ids = h.collect(h.map(h.iter(request.roles), (id) => rolesLib.bare(id)));
      let changed = this.$learn(server, person, (known) => {
        known.ids = ids;
        known.owner = request.owner;
        known.bot = request.bot;
      });
      if (changed) {
        indexLib.redecorate();
      }

      if (
        !this.host.boolean("member_list") ||
        (request.bot && !this.host.boolean("bots")) ||
        h.any(h.iter(this.$off()), (named) => h.equal(named.id, server))
      ) {
        return undefined;
      }

      this.$want_roles(server);
      let table = h.clone(this.$table(server)) ?? "";
      let known = h.clone(h.get(this.known, [h.clone(server), h.clone(person)])) ?? "";
      let held75 = held(known, table);
      if (h.is_empty(held75) && h.is_empty(table)) {
        held75 = h.collect(
          h.map(h.iter(request.role_names), (name) =>
            Object.assign(new rolesLib.Role(), { name: h.clone(name) }),
          ),
        );
      }

      let listed = h.remove(this.$lists(), server) ?? "";
      let look = this.$look();
      look.user_id = "off";
      let first = h.requireValue(h.iter(badges(look, server, person, held75, request.owner, listed)).next());
      let tone76;
      if (h.equal(first.tone, "normal")) {
        tone76 = "muted";
      } else {
        tone76 = first.tone;
      }

      let made = lookLib.MemberBadge.new_(first.text, tone76);
      return (() => {
        const value77 = first.colour;
        if (value77 != null) {
          let colour = value77;
          return made.$text_colour(colour);
        } else if (value77 == null) {
          return made;
        }
      })().$into_answer();
    } catch (error) {
      return h.propagate(error);
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$lists();
    this.$off();
    this.$draw_page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      indexLib.redecorate();
      this.$draw_page();
    }

    for (const item78 of h.items(answers.replies)) {
      let tag = item78[0];
      let answer = item78[1];
      this.$reply(tag, answer);
    }
  }
  $event(_ctx, event) {
    {
      const value79 = event;
      if (value79?.kind === "room_selected") {
        let server = h.map(
          h.filter(
            h.and_then(event.payload, (room) => room.server),
            (server) => !h.is_empty(server),
          ),
          (server) => rolesLib.bare(server),
        );
        this.open_server = h.clone(server);
        this.asked_servers = false;
        this.$room_opened(server);
      } else if (value79?.kind != null) {
        let value80;
        let server;
        if (
          ((value80 = this.$selected_server()), value80 != null) &&
          ((server = value80), true) &&
          this.$read_members(server)
        ) {
          indexLib.redecorate();
        }
      } else {
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    const value81 = input;
    if (
      value81?.kind === "menu" &&
      (() => {
        let action = value81.action;
        let target = value81.target;
        return h.equal(action, "toggle-role");
      })()
    ) {
      let action = value81.action;
      let target = value81.target;
      {
        let value82 = textLib.role_target(target);
        let named = value82[0];
        let role = value82[1];
        let role83 = rolesLib.bare(role);
        let value84 = h.otherwise(
          h.map(named, (server) => rolesLib.bare(server)),
          () => this.$selected_server(),
        );
        if (!(value84 != null)) {
          uiLib.toast("Open one of the role's server's channels first");
          return;
        }
        let server = value84;
        if (this.$table(server) != null) {
          this.$toggle(server, role83);
        } else {
          this.toggling = [h.clone(server), role83];
          this.$want_roles(server);
        }
      }
    } else if (
      value81?.kind === "widget" &&
      (() => {
        let slot = value81.slot;
        let id = value81.id;
        let value = value81.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value81.slot;
      let id = value81.id;
      let value = value81.value;
      this.$page_input(id, value);
    } else {
    }
  }
}
const plugin = new RolesInChat();
register({
  decorate(request) {
    return plugin.$decorate(h.hydrate(new indexLib.DecorateRequest(), request));
  },
  member_decorate(request) {
    return plugin.$member(h.hydrate(new indexLib.MemberRequest(), request));
  },
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
