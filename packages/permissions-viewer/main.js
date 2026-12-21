import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as permsLib from "./perms";
import * as scopeLib from "../../kit/scope";
import * as serverLib from "../../kit/server";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const ADMINISTRATOR = 3;
export const KEY = [1, 2, 3, 4, 5, 13, 28, 29, 30, 34, 41];
export const FRESH_MS = 60_000;
export const MOST = 250;
export const OPTIONS = 64;
export const PROFILES = 32;
export function bare(id) {
  return h.otherwise(textLib.discord_id(id), () => h.rsplit(id, ":").next() ?? id);
}
export function same(a, b) {
  return h.equal(a, b) || h.equal(bare(a), bare(b));
}
export function every_bit() {
  return h.fold(
    h.flat_map(h.iter(permsLib.GROUPS), (arg2) => {
      let list = arg2[1];
      return h.iter(list);
    }),
    0,
    (all, arg1) => {
      let bit = arg1[0];
      return h.bitOr(all, 2 ** bit);
    },
  );
}
export function bits(text) {
  return h.parse(text.trim()) ?? 0;
}
export function hex(colour) {
  return `#${h.format(colour & 0xff_ffff, "06x")}`;
}
export function parse_details(details) {
  try {
    let roles = h.collect(
      h.filter_map(h.iter(h.as_array(details?.["roles"])), (role) => {
        try {
          return Object.assign(new Role(), {
            id: h.requireValue(h.as_str(role?.["id"])),
            name: h.as_str(role?.["name"]) ?? "",
            colour: h.filter(
              h.map(h.as_u64(role?.["colour"]), (colour) => h.integer(colour)),
              (colour) => !h.equal(colour, 0),
            ),
            icon: h.as_str(role?.["icon"]) ?? "",
            position: h.as_i64(role?.["position"]) ?? 0,
            permissions: bits(h.as_str(role?.["permissions"]) ?? "0"),
          });
        } catch (error) {
          return h.propagate(error);
        }
      }),
    );
    return Object.assign(new Details(), {
      roles: roles,
      owner: h.map(
        h.filter(h.as_str(details?.["owner"]), (owner) => !h.is_empty(owner)),
        h.to_owned,
      ),
      mine: bits(h.as_str(details?.["permissions"]) ?? "0"),
    });
  } catch (error) {
    return h.propagate(error);
  }
}
export function strings(value) {
  return h.collect(h.map(h.filter_map(h.iter(h.as_array(value)), h.as_str), h.to_owned));
}
export function parse_member(member) {
  return h.map(h.as_str(member?.["id"]), (id) =>
    Object.assign(new Member(), {
      id: id,
      name: h.as_str(member?.["name"]) ?? "",
      avatar: h.as_str(member?.["avatar"]) ?? "",
      role_ids: strings(member?.["roles"]),
      role_names: [],
    }),
  );
}
export function held(roles, server, member) {
  let found = h.collect(
    h.filter(
      h.filter(h.iter(roles), (role) => !same(role.id, server)),
      (role) => {
        if (h.is_empty(member.role_ids)) {
          return h.any(h.iter(member.role_names), (name) => h.equal(name, role.name));
        } else {
          return h.any(h.iter(member.role_ids), (id) => same(id, role.id));
        }
      },
    ),
  );
  h.sort_by_key(found, (role) => -role.position);
  found = h.extended(
    found,
    h.filter(h.iter(roles), (role) => same(role.id, server)),
  );
  return found;
}
export function name_clash(roles, server, member) {
  return (
    h.is_empty(member.role_ids) &&
    h.any(
      h.iter(member.role_names),
      (name) =>
        h.filter(h.iter(roles), (role) => !same(role.id, server) && h.equal(role.name, name)).count() > 1,
    )
  );
}
export function effective(base, server, ids, person, overwrites) {
  if (!h.equal(h.bitAnd(base, 2 ** ADMINISTRATOR), 0)) {
    return h.MAX;
  }

  let bits3 = base;
  {
    let value4;
    let everyone;
    if (
      ((value4 = h.find(h.iter(overwrites), (o) => o.$is_role() && same(o.id, server))), value4 != null) &&
      ((everyone = value4), true)
    ) {
      bits3 = h.bitOr(h.bitRemove(bits3, everyone.$deny_bits()), everyone.$allow_bits());
    }
  }
  let value5 = [0, 0];
  let allow = value5[0];
  let deny = value5[1];
  for (const item6 of h.items(
    h.filter(
      h.iter(overwrites),
      (o) => o.$is_role() && !same(o.id, server) && h.any(h.iter(ids), (id) => same(id, o.id)),
    ),
  )) {
    let overwrite = item6;
    allow = h.bitOr(allow, overwrite.$allow_bits());
    deny = h.bitOr(deny, overwrite.$deny_bits());
  }
  bits3 = h.bitOr(h.bitRemove(bits3, deny), allow);
  {
    let value7;
    let own;
    if (
      ((value7 = h.find(h.iter(overwrites), (o) => !o.$is_role() && same(o.id, person))), value7 != null) &&
      ((own = value7), true)
    ) {
      bits3 = h.bitOr(h.bitRemove(bits3, own.$deny_bits()), own.$allow_bits());
    }
  }
  return bits3;
}
export function all_or_none(entity, held8) {
  entity.allow = h.bitAnd(held8, every_bit());
  entity.deny = h.bitRemove(every_bit(), held8);
}
export function role_entities(roles, server) {
  let list = h.collect(h.filter(h.iter(roles), (role) => !same(role.id, server)));
  h.sort_by_key(list, (role) => -role.position);
  list = h.extended(
    list,
    h.filter(h.iter(roles), (role) => same(role.id, server)),
  );
  return h.collect(h.map(h.iter(list), (role) => role_entity(role, server)));
}
export function role_entity(role, server) {
  let name9;
  if (same(role.id, server)) {
    name9 = "@everyone";
  } else {
    name9 = h.as_str(role.name);
  }

  let entity = Entity.new_(role.id, name9, "Role");
  entity.colour = role.colour;
  entity.picture = h.clone(role.icon);
  entity.allow = role.permissions;
  return entity;
}
export function server_entities(details, server) {
  let all = [];
  let mine = Entity.new_("mine", "You", "Mine");
  all_or_none(mine, details.mine);
  all = h.append(all, mine);
  all = h.extended(all, role_entities(details.roles, server));
  return all;
}
export function user_entities(details, server, member, here, highest_first) {
  let roles = held(details.roles, server, member);
  let base = h.fold(h.iter(roles), 0, (all, role) => h.bitOr(all, role.permissions));
  let owner = h.is_some_and(details.owner, (owner) => same(owner, member.id));
  let credit = h.clone(roles);
  if (!highest_first) {
    credit.reverse();
  }

  let by = h.collect(
    h.map(h.iter(credit), (role) =>
      Object.assign(new Giver(), {
        name: (() => {
          if (same(role.id, server)) {
            return "@everyone";
          } else {
            return h.clone(role.name);
          }
        })(),
        permissions: role.permissions,
        colour: role.colour,
      }),
    ),
  );
  let all_of_it = owner || !h.equal(h.bitAnd(base, 2 ** ADMINISTRATOR), 0);
  let combined = Entity.new_("combined", "Effective permissions", "Effective");
  all_or_none(
    combined,
    (() => {
      if (all_of_it) {
        return h.MAX;
      } else {
        return base;
      }
    })(),
  );
  combined.by = by;
  combined.owner = owner;
  let all = [combined];
  {
    let value10;
    let name;
    let overwrites;
    if (
      ((value10 = here), value10 != null) &&
      ((name = value10[0]), true) &&
      ((overwrites = value10[1]), true) &&
      !owner
    ) {
      let ids = h.collect(h.map(h.iter(roles), (role) => h.clone(role.id)));
      let channel = Entity.new_("here", `In #${name}`, "Here");
      all_or_none(channel, effective(base, server, ids, member.id, overwrites));
      all = h.append(all, channel);
    }
  }
  if (owner) {
    let crown = Entity.new_("owner", "Server owner", "Owner");
    all_or_none(crown, h.MAX);
    crown.owner = true;
    all = h.append(all, crown);
  }

  all = h.extended(
    all,
    h.map(h.iter(roles), (role) => role_entity(role, server)),
  );
  return all;
}
export function channel_entities(details, server, mine, overwrites, people) {
  let all = [];
  let you = Entity.new_("mine", "You here", "Mine");
  all_or_none(you, mine);
  all = h.append(all, you);
  let roles = h.collect(
    h.map(
      h.filter(h.iter(overwrites), (o) => o.$is_role()),
      (o) => [o, h.find(h.iter(details.roles), (role) => same(role.id, o.id))],
    ),
  );
  h.sort_by_key(roles, (arg11) => {
    let o = arg11[0];
    let role = arg11[1];
    return [same(o.id, server), { variant: "Reverse", data: h.map_or(role, 0, (role12) => role12.position) }];
  });
  for (const item13 of h.items(roles)) {
    let overwrite = item13[0];
    let role = item13[1];
    let name14;
    if (same(overwrite.id, server)) {
      name14 = "@everyone";
    } else {
      name14 = h.map_or_else(
        role,
        () => "Unknown role",
        (role15) => h.clone(role15.name),
      );
    }

    let entity = Entity.new_(overwrite.id, name14, "Role");
    entity.colour = h.and_then(role, (role16) => role16.colour);
    entity.picture = h.map(role, (role17) => h.clone(role17.icon)) ?? "";
    entity.allow = overwrite.$allow_bits();
    entity.deny = overwrite.$deny_bits();
    all = h.append(all, entity);
  }
  for (const item18 of h.items(h.filter(h.iter(overwrites), (o) => !o.$is_role()))) {
    let overwrite = item18;
    let value19 = h.otherwise(h.clone(h.get(people, bare(overwrite.id))), () => ["Unknown member", ""]);
    let name = value19[0];
    let avatar = value19[1];
    let entity = Entity.new_(overwrite.id, name, "Member");
    entity.picture = avatar;
    entity.allow = overwrite.$allow_bits();
    entity.deny = overwrite.$deny_bits();
    all = h.append(all, entity);
  }
  return all;
}
export function has_overwrites(overwrites, server) {
  return h.any(
    h.iter(overwrites),
    (o) =>
      !(o.$is_role() && same(o.id, server)) || !h.equal(o.$allow_bits(), 0) || !h.equal(o.$deny_bits(), 0),
  );
}
export function labels(entities) {
  return h.collect(
    h.map(h.iter(entities), (entity) => {
      let twins = h.filter(h.iter(entities), (other) => h.equal(other.name, entity.name)).count();
      if (twins > 1) {
        return `${entity.name} (${bare(entity.id)})`;
      } else {
        return h.clone(entity.name);
      }
    }),
  );
}
export function count(tree) {
  const value20 = tree;
  if (h.object(value20)) {
    let map = value20;
    return (
      Number(h.contains_key(map, "kind") || h.contains_key(map, "cells")) + h.sum(h.map(h.values(map), count))
    );
  } else if (Array.isArray(value20)) {
    let list = value20;
    return h.sum(h.map(h.iter(list), count));
  } else {
    return 0;
  }
}
export function permission_rows(entity, find, neutral, by) {
  let find21 = find.trim().toLowerCase();
  let rows = [];
  for (const item22 of h.items(permsLib.GROUPS)) {
    let group = item22[0];
    let list = item22[1];
    let lines = [];
    for (const item23 of h.items(list)) {
      let bit = item23[0];
      let title = item23[1];
      let text = item23[2];
      if (!h.is_empty(find21) && !h.contains(title.toLowerCase(), find21)) {
        continue;
      }

      {
        const value24 = entity.$state(bit);
        if (value24 === "Allowed" || value24 === "Denied") {
          let allowed = h.equal(entity.$state(bit), "Allowed");
          let cells = [
            uiLib.glyph(
              (() => {
                if (allowed) {
                  return "check";
                } else {
                  return "close";
                }
              })(),
              (() => {
                if (allowed) {
                  return "success";
                } else {
                  return "danger";
                }
              })(),
            ),
            uiLib.tip(uiLib.text(title), text),
          ];
          if (by && allowed) {
            let givers = entity.$granted_by(bit);
            {
              let value25;
              let first;
              if (((value25 = h.first(givers)), value25 != null) && ((first = value25), true)) {
                cells = h.append(
                  cells,
                  uiLib.at_end(uiLib.tip(uiLib.muted(first), `Granted by ${givers.join(", ")}`)),
                );
              }
            }
          }

          lines = h.append(lines, uiLib.row(cells));
        } else if (value24 === "Neutral" && (() => neutral)()) {
          lines = h.append(lines, uiLib.row([uiLib.tip(uiLib.muted(title), `${text} Not set here.`)]));
        } else if (value24 === "Neutral") {
        }
      }
    }
    if (!h.is_empty(lines)) {
      rows = h.append(rows, uiLib.row([uiLib.caption(group)]));
      rows = h.extended(rows, lines);
    }
  }
  return rows;
}
export function why(answer) {
  const value26 = answer;
  if (h.has(value26, "error")) {
    let message = value26.error?.message ?? value26.denied?.reason;
    return h.clone(message);
  } else if (h.has(value26, "denied")) {
    let reason = value26.error?.message ?? value26.denied?.reason;
    return h.clone(reason);
  } else {
    return "no answer";
  }
}
export const SECTIONS = [
  ["Where it shows", ["context_menus", "popouts", "popout_where", "popout_which"]],
  ["In the window", ["permissions_sort_order", "show_neutral"]],
  ["Members", ["channel_effective"]],
];
export class Role {
  id = "";
  name = "";
  colour = undefined;
  icon = "";
  position = 0;
  permissions = 0;
}
export class Details {
  roles = [];
  owner = undefined;
  mine = 0;
}
export class Member {
  id = "";
  name = "";
  avatar = "";
  role_ids = [];
  role_names = [];
}
export class Giver {
  name = "";
  permissions = 0;
  colour = undefined;
}
export class Entity {
  id = "";
  name = "";
  kind = "Mine";
  colour = undefined;
  picture = "";
  allow = 0;
  deny = 0;
  by = [];
  owner = false;
  static new_(id, name, kind) {
    return Object.assign(new Entity(), {
      id: id,
      name: name,
      kind: kind,
      colour: undefined,
      picture: "",
      allow: 0,
      deny: 0,
      by: [],
      owner: false,
    });
  }
  $state(bit) {
    let flag = 2 ** bit;
    if (!h.equal(h.bitAnd(this.allow, flag), 0)) {
      return "Allowed";
    } else {
      if (!h.equal(h.bitAnd(this.deny, flag), 0)) {
        return "Denied";
      } else {
        return "Neutral";
      }
    }
  }
  $granted_by(bit) {
    if (this.owner) {
      return ["Server owner"];
    }

    let flag = 2 ** bit;
    return h.collect(
      h.map(
        h.filter(
          h.iter(this.by),
          (giver) =>
            !h.equal(h.bitAnd(giver.permissions, flag), 0) ||
            !h.equal(h.bitAnd(giver.permissions, 2 ** ADMINISTRATOR), 0),
        ),
        (giver) => h.clone(giver.name),
      ),
    );
  }
}
export class View {
  serial = 0;
  server = "";
  target = "User";
  pick = undefined;
  find = "";
  pfind = "";
  header = "";
  details = "Waiting";
  member = "Waiting";
  access = "Waiting";
  here = "Waiting";
  here_name = "";
  people = Object.create(null);
}
export class Profile {
  person = "";
  server = "";
  member = "Waiting";
}
export class PermissionsViewer {
  host = new hostLib.Host();
  picker = scopeLib.Picker.default_();
  started = false;
  room = undefined;
  serial = 0;
  view = undefined;
  cache = Object.create(null);
  servers = Object.create(null);
  profiles = [];
  $start() {
    if (this.started) {
      return;
    }

    this.started = true;
    this.host.load(manifest);
    this.host.read_all();
    this.picker.$load(this.host);
    this.picker.$refresh(this.host);
    this.$page();
  }
  $call(method, payload, tag) {
    let answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.$reply(tag, answer);
    }
  }
  $want_details(server) {
    let now = hostLib.now_ms();
    {
      let value28;
      let at;
      let details;
      if (
        ((value28 = h.get(this.cache, server)), value28 != null) &&
        ((at = value28[0]), true) &&
        ((details = value28[1]), true) &&
        h.saturating_sub(now, at) < FRESH_MS
      ) {
        let details29 = h.clone(details);
        this.$have_details(server, details29);
        return;
      }
    }
    this.$call("servers.details", { server: server }, `d:${server}`);
  }
  $have_details(server, details) {
    {
      let value30;
      let view;
      if (
        ((value30 = this.view), value30 != null) &&
        ((view = value30), true) &&
        h.equal(view.server, server)
      ) {
        view.details = { variant: "Done", data: h.clone(details) };
      }
    }
    details;
    this.$draw();
    this.$draw_profiles(server);
  }
  $open(target, server, pick) {
    this.serial += 1;
    let serial = this.serial;
    let server31 = bare(server);
    let header32;
    {
      const value33 = target;
      if (value33 === "Server") {
        header32 =
          h.map(h.get(this.servers, server31), (arg34) => {
            let name = arg34[0];
            return h.clone(name);
          }) ?? "";
      } else {
        header32 = "";
      }
    }
    this.view = Object.assign(new View(), {
      serial: serial,
      server: h.clone(server31),
      target: h.clone(target),
      pick: pick,
      find: "",
      pfind: "",
      header: header32,
      details: "Waiting",
      member: "Waiting",
      access: "Waiting",
      here: "Waiting",
      here_name: "",
      people: Object.create(null),
    });
    this.$draw_open();
    {
      const value35 = target;
      if (value35 === "Server") {
        if (h.is_empty(this.servers)) {
          this.$call("servers.list", {}, "servers");
        }
      } else if (value35?.variant === "Channel") {
        let room = value35.data;

        this.$call("rooms.get", { room: room }, `r:${serial}`);
        this.$call("rooms.overwrites", { room: room }, `a:${serial}`);
      } else if (value35?.variant === "User") {
        let person = value35.data;

        this.$call("people.member", { server: server31, person: person }, `m:${serial}`);
        {
          let value36;
          let room;
          let name;
          let room_server;
          if (
            this.host.boolean("channel_effective") &&
            ((value36 = h.clone(this.room)), value36 != null) &&
            ((room = value36[0]), true) &&
            ((name = value36[1]), true) &&
            ((room_server = value36[2]), true) &&
            same(room_server, server31)
          ) {
            {
              let value37;
              let view;
              if (((value37 = this.view), value37 != null) && ((view = value37), true)) {
                view.here_name = name;
              }
            }
            this.$call("rooms.overwrites", { room: room }, `h:${serial}`);
          }
        }
      }
    }
    this.$want_details(server31);
  }
  $entities(view) {
    let details38;
    {
      const value39 = view.details;
      if (value39?.variant === "Done") {
        let details = value39.data;
        details38 = details;
      } else if (value39?.variant === "Failed") {
        let why40 = value39.data;
        return h.error(`The server's roles couldn't be read: ${why40}`);
      } else if (value39 === "Waiting") {
        return h.error("");
      }
    }
    return (() => {
      const value41 = view.target;
      if (value41 === "Server") {
        return server_entities(details38, view.server);
      } else if (value41?.variant === "Channel") {
        const value42 = view.access;
        if (value42?.variant === "Done") {
          let access = value42.data;
          return channel_entities(
            details38,
            view.server,
            bits(access.permissions),
            access.overwrites,
            view.people,
          );
        } else if (value42?.variant === "Failed") {
          let why43 = value42.data;
          return h.error(`The channel's overwrites couldn't be read: ${why43}`);
        } else if (value42 === "Waiting") {
          return h.error("");
        }
      } else if (value41?.variant === "User") {
        let value44 = view.member;
        if (!(value44?.variant === "Done")) {
          return h.error(
            h.map(
              Loaded.prototype.$failed.call(view.member),
              (why45) => `Their roles couldn't be read: ${why45}`,
            ) ?? "",
          );
        }
        let member = value44.data;
        let here = h.map(Loaded.prototype.$done.call(view.here), (access) => [
          h.as_str(view.here_name),
          access.overwrites,
        ]);
        return user_entities(
          details38,
          view.server,
          member,
          here,
          !h.equal(this.host.string("permissions_sort_order"), "lowest"),
        );
      }
    })();
  }
  $title(view) {
    let name46;
    {
      const value47 = view.target;
      if (value47?.variant === "User") {
        name46 = h.map(Loaded.prototype.$done.call(view.member), (member) => h.clone(member.name)) ?? "";
      } else {
        name46 = h.clone(view.header);
      }
    }
    if (h.is_empty(name46)) {
      return "Permissions";
    } else {
      return `${name46} permissions`;
    }
  }
  $view_tree(view) {
    let rows = [uiLib.row([uiLib.title(this.$title(view))])];
    let subtitle48;
    {
      const value49 = view.target;
      if (value49 === "Server") {
        subtitle48 = "What each role of the server allows. Pick one to see its permissions.";
      } else if (value49?.variant === "Channel") {
        subtitle48 =
          "What the channel's overwrites allow or deny each role and member, over what their roles give.";
      } else if (value49?.variant === "User") {
        subtitle48 = "What their roles let them do, and which role gives each permission.";
      }
    }
    rows = h.append(rows, uiLib.row([uiLib.muted(subtitle48)]));
    {
      let value50;
      let member;
      let details;
      if (
        ((value50 = [
          view.target,
          Loaded.prototype.$done.call(view.member),
          Loaded.prototype.$done.call(view.details),
        ]),
        value50[0]?.variant === "User" && value50[1] != null && value50[2] != null) &&
        ((member = value50[1]), true) &&
        ((details = value50[2]), true) &&
        name_clash(details.roles, view.server, member)
      ) {
        rows = h.append(rows, uiLib.row([uiLib.muted("Roles matched by name; two roles share a name.")]));
      }
    }
    let entities51;
    {
      const value52 = this.$entities(view);
      if (!h.failed(value52)) {
        let entities = value52;
        entities51 = entities;
      } else if (
        h.failed(value52) &&
        (() => {
          let why53 = value52.failure;
          return h.is_empty(why53);
        })()
      ) {
        let why53 = value52.failure;

        rows = h.append(rows, uiLib.row([uiLib.spinner("Reading the roles")]));
        return uiLib.tree(rows);
      } else if (h.failed(value52)) {
        let why54 = value52.failure;

        rows = h.append(
          rows,
          uiLib.row([uiLib.empty_state("shield", "Couldn't read the permissions", why54)]),
        );
        return uiLib.tree(rows);
      }
    }
    if (h.is_empty(entities51)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.empty_state("shield", "No permissions to display", "Nothing here allows or denies anything."),
        ]),
      );
      return uiLib.tree(rows);
    }

    let find = view.find.trim().toLowerCase();
    let shown = h.collect(
      h.filter(
        h.iter(entities51),
        (entity) => h.is_empty(find) || h.contains(entity.name.toLowerCase(), find),
      ),
    );
    let chosen = h.otherwise(
      h.and_then(view.pick, (pick) => h.find(h.iter(shown), (entity) => same(entity.id, pick))),
      () => h.first(shown),
    );
    if (h.len(entities51) > 8 || !h.is_empty(find)) {
      rows = h.append(rows, uiLib.row([uiLib.input("find", "Search roles and members", view.find)]));
    }

    let value55 = chosen;
    if (!(value55 != null)) {
      rows = h.append(rows, uiLib.row([uiLib.empty_state("search", "Nothing matches", "Try another name.")]));
      return uiLib.tree(rows);
    }
    let chosen56 = value55;
    let names = labels(shown);
    let picked = h.position(h.iter(shown), (entity) => h.ptr_eq(entity, chosen56)) ?? 0;
    let options = h.collect(
      h.map(h.zip(h.iter(shown), names).take(OPTIONS), (arg57) => {
        let entity = arg57[0];
        let name = arg57[1];
        return [h.clone(name), h.clone(entity.picture)];
      }),
    );
    let value = h.clone(names[picked]);
    if (picked >= OPTIONS) {
      value =
        h.map(h.first(options), (arg58) => {
          let name = arg58[0];
          return h.clone(name);
        }) ?? "";
    }

    rows = h.append(
      rows,
      uiLib.row([uiLib.fill(uiLib.picker_with_icons("pick", "Looking at", options, value))]),
    );
    if (h.len(shown) > OPTIONS) {
      rows = h.append(
        rows,
        uiLib.row([uiLib.muted(`${h.len(shown) - OPTIONS} more: search to narrow the list.`)]),
      );
    }

    let head59;
    {
      const value60 = chosen56.kind;
      if ((value60 === "Role" || value60 === "Owner") && (() => chosen56.colour != null)()) {
        head59 = uiLib.swatch(hex(chosen56.colour ?? 0), chosen56.name);
      } else if (value60 === "Role") {
        head59 = uiLib.icon_text("shield", chosen56.name);
      } else if (value60 === "Owner") {
        head59 = uiLib.icon_text("crown", chosen56.name);
      } else if (value60 === "Member") {
        head59 = uiLib.text(chosen56.name);
      } else {
        head59 = uiLib.icon_text("shield", chosen56.name);
      }
    }
    let head_row = [
      head59,
      uiLib.at_end(uiLib.plain_badge(Kind.prototype.$word.call(chosen56.kind), "muted")),
    ];
    if (
      (() => {
        const value61 = chosen56.kind;
        if (value61 === "Role" || value61 === "Member") {
          return true;
        } else {
          return false;
        }
      })()
    ) {
      head_row = h.append(head_row, uiLib.at_end(uiLib.small(uiLib.secondary("copy", "Copy ID"))));
    }

    rows = h.append(rows, uiLib.row(head_row));
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.input("pfind", "Search permissions", view.pfind),
        uiLib.switch_("neutral", "Show neutral permissions", "", this.host.boolean("show_neutral")),
      ]),
    );
    let neutral = this.host.boolean("show_neutral");
    let lines = permission_rows(chosen56, view.pfind, neutral, true);
    let tree = uiLib.tree(h.chain(h.clone(h.iter(rows)), h.clone(h.iter(lines))));
    if (count(tree) > MOST) {
      lines = permission_rows(chosen56, view.pfind, neutral, false);
      tree = uiLib.tree(h.chain(h.clone(h.iter(rows)), h.clone(h.iter(lines))));
    }

    if (h.is_empty(lines)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.empty_state(
            "search",
            "No permissions to display",
            (() => {
              if (neutral) {
                return "No permission matches.";
              } else {
                return "Nothing is allowed or denied here. Show neutral permissions lists the rest.";
              }
            })(),
          ),
        ]),
      );
      return uiLib.tree(rows);
    }

    if (count(tree) > MOST) {
      h.truncate(lines, Math.max(h.saturating_sub(h.len(lines), count(tree) - MOST), 1));
      rows = h.extended(rows, lines);
      rows = h.append(rows, uiLib.row([uiLib.muted("More permissions match: search to narrow the list.")]));
      return uiLib.tree(rows);
    }

    return tree;
  }
  $draw_open() {
    let value62;
    let view;
    if (((value62 = this.view), value62 != null) && ((view = value62), true)) {
      uiLib.dialog_about(view.server, this.$view_tree(view));
    }
  }
  $draw() {
    let value63;
    let view;
    if (((value63 = this.view), value63 != null) && ((view = value63), true)) {
      uiLib.set_slot("dialog", this.$view_tree(view));
    }
  }
  $profile_opened(opened) {
    let value64 = h.map(opened.server, (server) => bare(server));
    if (!(value64 != null)) {
      uiLib.clear_slot_for("profile.section", opened.person);
      return;
    }
    let server = value64;
    let covered = this.picker.scope.$covers(`discord:${server}:0`);
    if (
      !this.host.boolean("popouts") ||
      !covered ||
      (h.equal(this.host.string("popout_where"), "full") && !opened.large)
    ) {
      uiLib.clear_slot_for("profile.section", opened.person);
      return;
    }

    h.retain(this.profiles, (profile) => !same(profile.person, opened.person));
    this.profiles = h.append(
      this.profiles,
      Object.assign(new Profile(), {
        person: h.clone(opened.person),
        server: h.clone(server),
        member: "Waiting",
      }),
    );
    if (h.len(this.profiles) > PROFILES) {
      let gone = h.remove(this.profiles, 0);
      uiLib.clear_slot_for("profile.section", gone.person);
    }

    let tag = `pm:${opened.person}`;
    this.$call("people.member", { server: server, person: opened.person }, tag);
    this.$want_details(server);
  }
  $profile_tree(profile) {
    try {
      let details = h.requireValue(h.get(this.cache, profile.server))[1];
      let member = h.requireValue(Loaded.prototype.$done.call(profile.member));
      let roles = held(details.roles, profile.server, member);
      let owner = h.is_some_and(details.owner, (owner) => same(owner, member.id));
      let highest = !h.equal(this.host.string("permissions_sort_order"), "lowest");
      let credit = h.clone(roles);
      if (!highest) {
        credit.reverse();
      }

      let key_only = h.equal(this.host.string("popout_which"), "key");
      let chips = [];
      for (const item65 of h.items(permsLib.GROUPS)) {
        let list = item65[1];
        for (const item66 of h.items(list)) {
          let bit = item66[0];
          let title = item66[1];
          if (key_only && !h.contains(KEY, bit)) {
            continue;
          }

          let value67 = h.find(h.iter(credit), (role) => !h.equal(h.bitAnd(role.permissions, 2 ** bit), 0));
          if (!(value67 != null)) {
            continue;
          }
          let role = value67;
          let name68;
          if (same(role.id, profile.server)) {
            name68 = "@everyone";
          } else {
            name68 = h.as_str(role.name);
          }

          let swatch = uiLib.tip(uiLib.swatch(h.map(role.colour, hex) ?? "", title), `Granted by ${name68}`);
          chips = h.append(chips, [role.position, swatch]);
        }
      }
      h.sort_by_key(chips, (arg69) => {
        let position = arg69[0];
        return -position;
      });
      let cells = [];
      if (owner) {
        cells = h.append(
          cells,
          uiLib.tip(
            uiLib.with_icon(uiLib.badge("Server owner", "warning"), "crown"),
            "Owns the server, which gives every permission",
          ),
        );
      }

      cells = h.extended(
        cells,
        h.map(h.iter(chips), (arg70) => {
          let chip = arg70[1];
          return chip;
        }),
      );
      if (h.is_empty(cells)) {
        return undefined;
      }

      h.truncate(cells, MOST - 10);
      return uiLib.tree([
        uiLib.row([uiLib.caption("Permissions")]),
        uiLib.row(cells),
        uiLib.row([uiLib.small(uiLib.secondary("details", "Details"))]),
      ]);
    } catch (error) {
      return h.propagate(error);
    }
  }
  $draw_profile(profile) {
    const value71 = this.$profile_tree(profile);
    if (value71 != null) {
      let tree = value71;
      uiLib.set_slot_for("profile.section", profile.person, tree);
    } else if (value71 == null) {
      uiLib.clear_slot_for("profile.section", profile.person);
    }
  }
  $draw_profiles(server) {
    for (const item72 of h.items(
      h.filter(h.iter(this.profiles), (profile) => h.equal(profile.server, server)),
    )) {
      let profile = item72;
      this.$draw_profile(profile);
    }
  }
  $redraw_profiles() {
    for (const item73 of h.items(this.profiles)) {
      let profile = item73;
      this.$draw_profile(profile);
    }
  }
  $reply(tag, answer) {
    if (this.picker.$answered(tag, answer)) {
      this.$page();
      return;
    }

    if (h.equal(tag, "servers")) {
      {
        let value74;
        let list;
        if (((value74 = answer), h.has(value74, "ok")) && ((list = value74.ok), true)) {
          for (const item75 of h.items(h.iter(h.as_array(list)))) {
            let server = item75;
            {
              let value76;
              let id;
              if (((value76 = h.as_str(server?.["id"])), value76 != null) && ((id = value76), true)) {
                h.insert(this.servers, bare(id), [
                  h.as_str(server?.["name"]) ?? "",
                  h.as_str(server?.["icon"]) ?? "",
                ]);
              }
            }
          }
          {
            let value77;
            let view;
            let value78;
            let name;
            if (
              ((value77 = this.view), value77 != null) &&
              ((view = value77), true) &&
              h.equal(view.target, "Server") &&
              ((value78 = h.get(this.servers, view.server)), value78 != null) &&
              ((name = value78[0]), true)
            ) {
              view.header = h.clone(name);
            }
          }
          this.$draw();
        }
      }
      return;
    }

    {
      let server = h.strip_prefix(tag, "d:");
      if (server != null) {
        {
          const value80 = answer;
          if (h.has(value80, "ok")) {
            let value = value80.ok;
            {
              let details = parse_details(value);
              h.insert(this.cache, server, [hostLib.now_ms(), h.clone(details)]);
              this.$have_details(server, details);
            }
          } else {
            {
              let value81;
              let view;
              if (
                ((value81 = this.view), value81 != null) &&
                ((view = value81), true) &&
                h.equal(view.server, server)
              ) {
                view.details = { variant: "Failed", data: why(answer) };
              }
            }
            this.$draw();
          }
        }
        return;
      }
    }
    {
      let person = h.strip_prefix(tag, "pm:");
      if (person != null) {
        let member83;
        {
          const value84 = answer;
          if (h.has(value84, "ok")) {
            let value = value84.ok;
            member83 = parse_member(value);
          } else {
            member83 = undefined;
          }
        }
        {
          const value85 = member83;
          if (value85 != null) {
            let member86 = value85;

            {
              let value87;
              let profile;
              if (
                ((value87 = h.find(h.iter(this.profiles), (profile) => h.equal(profile.person, person))),
                value87 != null) &&
                ((profile = value87), true)
              ) {
                profile.member = { variant: "Done", data: member86 };
              }
            }
            this.$redraw_profiles();
          } else if (value85 == null) {
            let server = h.map(
              h.find(h.iter(this.profiles), (profile) => h.equal(profile.person, person)),
              (profile) => h.clone(profile.server),
            );
            {
              let server89 = server;
              if (server89 != null) {
                this.$call("people.profile", { person: person, server: server89 }, `pp:${person}`);
              }
            }
          }
        }
        return;
      }
    }
    {
      let person = h.strip_prefix(tag, "pp:");
      if (person != null) {
        {
          let value91;
          let value;
          if (((value91 = answer), h.has(value91, "ok")) && ((value = value91.ok), true)) {
            let member = Object.assign(new Member(), {
              id: person,
              name: h.as_str(value?.["name"]) ?? "",
              avatar: "",
              role_ids: [],
              role_names: strings(value?.["role_names"]),
            });
            {
              let value92;
              let profile;
              if (
                ((value92 = h.find(h.iter(this.profiles), (profile) => h.equal(profile.person, person))),
                value92 != null) &&
                ((profile = value92), true)
              ) {
                profile.member = { variant: "Done", data: member };
              }
            }
            this.$redraw_profiles();
          }
        }
        return;
      }
    }
    let value93 = h.split_once(tag, ":");
    if (!(value93 != null)) {
      return;
    }
    let kind = value93[0];
    let rest = value93[1];
    let value95 = h.map_or(h.split_once(rest, ":"), [rest, ""], (arg94) => {
      let serial = arg94[0];
      let id = arg94[1];
      return [serial, id];
    });
    let serial = value95[0];
    let id = value95[1];
    if (
      !h.equal(
        h.ok(h.parse(serial)),
        h.map(this.view, (view) => view.serial),
      )
    ) {
      return;
    }

    let server = h.map(this.view, (view) => h.clone(view.server)) ?? "";
    {
      const value96 = kind;
      if (value96 === "m") {
        let member97;
        {
          const value98 = answer;
          if (h.has(value98, "ok")) {
            let value = value98.ok;
            member97 = parse_member(value);
          } else {
            member97 = undefined;
          }
        }
        {
          const value99 = member97;
          if (value99 != null) {
            let member100 = value99;

            let value101;
            let view;
            if (((value101 = this.view), value101 != null) && ((view = value101), true)) {
              view.member = { variant: "Done", data: member100 };
            }
          } else if (value99 == null) {
            let person102;
            {
              const value103 = h.map(this.view, (view) => h.clone(view.target));
              if (value103 != null && value103?.variant === "User") {
                let person = value103.data;
                person102 = person;
              } else {
                return;
              }
            }
            this.$call("people.profile", { person: person102, server: server }, `f:${serial}`);
            return;
          }
        }
      } else if (value96 === "f") {
        let value104;
        let view;
        if (((value104 = this.view), value104 != null) && ((view = value104), true)) {
          view.member = (() => {
            const value105 = answer;
            if (h.has(value105, "ok")) {
              let value = value105.ok;
              {
                let person106;
                {
                  const value107 = view.target;
                  if (value107?.variant === "User") {
                    let person = value107.data;
                    person106 = h.clone(person);
                  } else {
                    person106 = "";
                  }
                }
                return {
                  variant: "Done",
                  data: Object.assign(new Member(), {
                    id: person106,
                    name: h.as_str(value?.["name"]) ?? "",
                    avatar: "",
                    role_ids: [],
                    role_names: strings(value?.["role_names"]),
                  }),
                };
              }
            } else {
              return { variant: "Failed", data: "they are not in the member list Yapfast has" };
            }
          })();
        }
      } else if (value96 === "r") {
        let value108;
        let room;
        let value109;
        let view;
        if (
          ((value108 = answer), h.has(value108, "ok")) &&
          ((room = value108.ok), true) &&
          ((value109 = this.view), value109 != null) &&
          ((view = value109), true)
        ) {
          view.header = `#${h.as_str(room?.["name"]) ?? ""}`;
        }
      } else if (value96 === "a") {
        let access = serverLib.overwrites_answer(answer);
        let people = h.collect(
          h.flat_map(h.optional(access), (access110) =>
            h.map(
              h.filter(h.iter(access110.overwrites), (o) => !o.$is_role()),
              (o) => h.clone(o.id),
            ),
          ),
        );
        {
          let value111;
          let access112;
          if (
            ((value111 = access), value111 != null) &&
            ((access112 = value111), true) &&
            !has_overwrites(access112.overwrites, server)
          ) {
            let name = h.map(this.view, (view) => h.clone(view.header)) ?? "";
            this.view = undefined;
            uiLib.clear_slot("dialog");
            uiLib.toast_icon(
              `${(() => {
                if (h.is_empty(name)) {
                  return "The channel";
                } else {
                  return name;
                }
              })()} has no permission overrides`,
              "shield",
            );
            return;
          }
        }
        {
          let value113;
          let view;
          if (((value113 = this.view), value113 != null) && ((view = value113), true)) {
            view.access = (() => {
              const value114 = access;
              if (value114 != null) {
                let access115 = value114;
                return { variant: "Done", data: access115 };
              } else if (value114 == null) {
                return { variant: "Failed", data: why(answer) };
              }
            })();
          }
        }
        let serial_number = serial;
        for (const item116 of h.items(people)) {
          let person = item116;
          this.$call("people.get", { person: person }, `w:${serial_number}:${bare(person)}`);
        }
      } else if (value96 === "h") {
        let value117;
        let view;
        if (((value117 = this.view), value117 != null) && ((view = value117), true)) {
          view.here = (() => {
            const value118 = serverLib.overwrites_answer(answer);
            if (value118 != null) {
              let access = value118;
              return { variant: "Done", data: access };
            } else if (value118 == null) {
              return { variant: "Failed", data: why(answer) };
            }
          })();
        }
      } else if (value96 === "w") {
        let value119;
        let person;
        let value120;
        let view;
        if (
          ((value119 = answer), h.has(value119, "ok")) &&
          ((person = value119.ok), true) &&
          ((value120 = this.view), value120 != null) &&
          ((view = value120), true)
        ) {
          h.insert(view.people, id, [h.as_str(person?.["name"]) ?? "", h.as_str(person?.["avatar"]) ?? ""]);
        }
      } else {
        return;
      }
    }
    this.$draw();
  }
  $menu(action, target) {
    const value121 = action;
    if (value121 === "user") {
      let value122 = h.clone(this.room);
      if (!(value122 != null)) {
        uiLib.toast_icon("Open a server's channel first", "shield");
        return;
      }
      let server = value122[2];
      this.$open({ variant: "User", data: bare(target) }, server, undefined);
    } else if (value121 === "channel") {
      let value123 = textLib.room_parts(target);
      if (!(value123 != null)) {
        return;
      }
      let server = value123[0];
      let server124 = server;
      this.$open({ variant: "Channel", data: target }, server124, undefined);
    } else if (value121 === "server") {
      this.$open("Server", bare(target), undefined);
    } else if (value121 === "role") {
      let value127 = (() => {
        const value125 = h.rsplit_once(target, ":");
        if (
          value125 != null &&
          (() => {
            let server = value125[0];
            let role = value125[1];
            return !h.is_empty(server);
          })()
        ) {
          let server = value125[0];
          let role = value125[1];
          return [bare(server), bare(role)];
        } else {
          const value126 = this.room;
          if (value126 != null) {
            let server = value126[2];
            return [h.clone(server), bare(target)];
          } else if (value126 == null) {
            uiLib.toast_icon("Open a server's channel first", "shield");
            return;
          }
        }
      })();
      let server = value127[0];
      let role = value127[1];
      this.$open("Server", server, role);
    } else {
    }
  }
  $close() {
    this.view = undefined;
  }
  $dialog_input(id, value) {
    let value128 = this.view;
    if (!(value128 != null)) {
      return;
    }
    let view = value128;
    {
      const value129 = id;
      if (value129 === "find") {
        view.find = value;
      } else if (value129 === "pfind") {
        view.pfind = value;
      } else if (value129 === "neutral") {
        let on = h.equal(value, "true");
        this.host.set("show_neutral", on);
      } else if (value129 === "pick") {
        let picked = this.$picked(value);
        {
          let view131 = this.view;
          if (view131 != null) {
            view131.pick = picked;
            view131.pfind = "";
          }
        }
      } else if (value129 === "copy") {
        let pick = h.and_then(this.view, (view132) =>
          h.otherwise(h.clone(view132.pick), () => this.$first_id(view132)),
        );
        {
          let pick134 = pick;
          if (pick134 != null) {
            let id135 = bare(pick134);
            {
              const value136 = this.host.ask("clipboard.write", { text: id135 }, "copy");
              if (value136 != null && h.has(value136, "ok")) {
                uiLib.toast_icon(`Copied the ID ${id135}`, "copy");
              } else if (value136 != null) {
                let answer = value136;
                uiLib.toast(`Couldn't copy: ${why(answer)}`);
              } else if (value136 == null) {
              }
            }
          }
        }
        return;
      } else {
        return;
      }
    }
    this.$draw();
  }
  $first_id(view) {
    try {
      let entities = h.requireValue(h.ok(this.$entities(view)));
      let find = view.find.trim().toLowerCase();
      return h.map(
        h.find(h.iter(entities), (entity) => h.is_empty(find) || h.contains(entity.name.toLowerCase(), find)),
        (entity) => h.clone(entity.id),
      );
    } catch (error) {
      return h.propagate(error);
    }
  }
  $picked(option) {
    try {
      let view = h.requireValue(this.view);
      let entities = h.requireValue(h.ok(this.$entities(view)));
      let find = view.find.trim().toLowerCase();
      let shown = h.collect(
        h.filter(
          h.iter(entities),
          (entity) => h.is_empty(find) || h.contains(entity.name.toLowerCase(), find),
        ),
      );
      let names = labels(shown);
      return h.map(
        h.position(h.iter(names), (name) => h.equal(name, option)),
        (at) => h.clone(shown[at].id),
      );
    } catch (error) {
      return h.propagate(error);
    }
  }
  $page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "See what a member, a channel or a server's roles may do. View permissions is on their menus; a member's profile can list it too. It reads what Yapfast already holds of the server, once when you open it.",
        ),
      ]),
    ];
    rows = h.extended(rows, formLib.sections(SECTIONS));
    rows = h.append(rows, uiLib.row([uiLib.caption("Servers")]));
    rows = h.extended(
      rows,
      this.picker.$rows("Where profiles show permissions. A server counts for all its channels."),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $activate(_ctx, _activation) {
    this.$start();
    return undefined;
  }
  $answered(ctx) {
    this.$start();
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.$page();
      this.$draw();
      this.$redraw_profiles();
    }

    for (const item137 of h.items(answers.replies)) {
      let tag = item137[0];
      let answer = item137[1];
      this.$reply(tag, answer);
    }
  }
  $event(_ctx, event) {
    this.$start();
    {
      let value138;
      if (((value138 = event), value138?.kind === "room_selected")) {
        this.room = h.and_then(event.payload, (view) => {
          const value139 = [view.dm, view.server];
          if (value139[0] === false && value139[1] != null) {
            let server = value139[1];
            return [view.id, view.name, bare(server)];
          } else {
            return undefined;
          }
        });
      }
    }
    {
      let opened = indexLib.ProfileOpen.of(event);
      if (opened != null) {
        this.$profile_opened(opened);
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    this.$start();
    {
      const value141 = input;
      if (value141?.kind === "menu") {
        let action = value141.action;
        let target = value141.target;
        this.$menu(action, target);
      } else if (value141?.kind === "widget") {
        let slot = value141.slot;
        let id = value141.id;
        let value = value141.value;
        let subject = value141.subject;
        {
          const value142 = h.as_str(slot);
          if (value142 === "dialog") {
            this.$dialog_input(id, value);
          } else if (value142 === "profile.section" && (() => h.equal(id, "details"))()) {
            let value143;
            let server;
            if (
              ((value143 = h.map(
                h.find(h.iter(this.profiles), (profile) => same(profile.person, subject)),
                (profile) => h.clone(profile.server),
              )),
              value143 != null) &&
              ((server = value143), true)
            ) {
              this.$open({ variant: "User", data: bare(subject) }, server, undefined);
            }
          } else if (value142 === "settings.page") {
            if (h.equal(id, "#opened")) {
              this.picker.$refresh(this.host);
              this.$page();
            } else {
              if (this.picker.$input(this.host, id, value) || this.picker.$take_redraw()) {
                this.$page();
                this.$redraw_profiles();
              }
            }
          } else {
          }
        }
      } else if (
        value141?.kind === "dismissed" &&
        (() => {
          let slot = value141.slot;
          return h.equal(slot, "dialog");
        })()
      ) {
        let slot = value141.slot;
        this.$close();
      } else {
      }
    }
  }
}
export class Kind {
  $word() {
    const value144 = this;
    if (value144 === "Mine") {
      return "Your account";
    } else if (value144 === "Effective") {
      return "Combined";
    } else if (value144 === "Here") {
      return "In this channel";
    } else if (value144 === "Owner") {
      return "Server owner";
    } else if (value144 === "Role") {
      return "Role";
    } else if (value144 === "Member") {
      return "Member";
    }
  }
}
export class Loaded {
  $done() {
    const value145 = this;
    if (value145?.variant === "Done") {
      let value = value145.data;
      return value;
    } else {
      return undefined;
    }
  }
  $failed() {
    const value146 = this;
    if (value146?.variant === "Failed") {
      let why147 = value146.data;
      return why147;
    } else {
      return undefined;
    }
  }
}
const plugin = new PermissionsViewer();
register({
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
