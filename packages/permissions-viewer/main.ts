import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, appNowMs } from "../../kit/host";
import { ProfileOpen } from "../../kit/index";
import { GROUPS } from "./perms";
import * as scopeLib from "../../kit/scope";
import { overwrites_answer, type RoomAccess } from "../../kit/server";
import { discord_id, room_parts } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const ADMINISTRATOR = 3;
export const KEY = [1, 2, 3, 4, 5, 13, 28, 29, 30, 34, 41];
export const FRESH_MS = 60_000;
export const MOST = 250;
export const OPTIONS = 64;
export const PROFILES = 32;

export function bare(id: string) {
  return h.otherwise(discord_id(id), () => h.rsplit(id, ":").next() ?? id);
}

export function same(a: string, b: string) {
  return a === b || h.equal(bare(a), bare(b));
}

/** Every permission bit the viewer names. */
export function everyBit() {
  return h.fold(
    h.flat_map(h.iter(GROUPS), (item) => {
      const list = item[1];
      return h.iter(list);
    }),
    0,
    (all, item) => {
      const bit = item[0];
      return h.bitOr(all, 2 ** bit);
    },
  );
}

export function bits(text: string) {
  return h.parse(text.trim()) ?? 0;
}

/** `#rrggbb` for a role's colour. */
export function hex(colour: number) {
  return `#${h.format(colour & 0xff_ffff, "06x")}`;
}

export function parseDetails(details: Json) {
  try {
    const roles = h.collect(
      h.filter_map(h.iter(h.as_array(h.get(details, "roles"))), (role) => {
        try {
          return Object.assign(new Role(), {
            id: h.requireValue(h.as_str(role?.id)),
            name: h.as_str(role?.name) ?? "",
            colour: h.filter(
              h.map(h.as_u64(role?.colour), (colour) => h.integer(colour)),
              (colour) => colour !== 0,
            ),
            icon: h.as_str(role?.icon) ?? "",
            position: h.as_i64(role?.position) ?? 0,
            permissions: bits(h.as_str(role?.permissions) ?? "0"),
          });
        } catch (error) {
          return h.propagate(error);
        }
      }),
    );
    return Object.assign(new Details(), {
      roles,
      owner: h.filter(h.as_str(h.get(details, "owner")), (owner) => !h.is_empty(owner)),
      mine: bits(h.as_str(h.get(details, "permissions")) ?? "0"),
    });
  } catch (error) {
    return h.propagate(error);
  }
}

export function strings(value: Json) {
  return h.collect(h.filter_map(h.iter(h.as_array(value)), h.as_str));
}

export function parseMember(member: Json) {
  return h.map(h.as_str(h.get(member, "id")), (id) =>
    Object.assign(new Member(), {
      id,
      name: h.as_str(h.get(member, "name")) ?? "",
      avatar: h.as_str(h.get(member, "avatar")) ?? "",
      role_ids: strings(h.get(member, "roles")),
      role_names: [],
    }),
  );
}

/** The roles a member holds, highest first, with @everyone (the server's own id) last. By id when the member list gave them, else by name. */
export function held(roles: Role[], server: string, member: Member) {
  let found = h.collect(
    h.filter(
      h.filter(h.iter(roles), (role) => !same(role.id, server)),
      (role) => {
        if (member.role_ids.length === 0) return member.role_names.some((name) => name === role.name);
        return member.role_ids.some((id) => same(id, role.id));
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

/** True when the roles came from names (no ids) and a name fits two roles: Discord allows that, so the member may be credited with a role they lack. */
export function nameClash(roles: Role[], server: string, member: Member) {
  return (
    member.role_ids.length === 0 &&
    member.role_names.some(
      (name) => h.filter(h.iter(roles), (role) => !same(role.id, server) && role.name === name).count() > 1,
    )
  );
}

/** What a member may do in a channel, as Discord works it out: Administrator holds everything; else @everyone's overwrite, then their roles' together, then their own. */
export function effective(base: number, server: string, ids: string[], person: string, overwrites: any[]) {
  if (h.bitAnd(base, 2 ** ADMINISTRATOR) !== 0) return h.MAX;
  let nextBits = base;
  const everyone = overwrites.find((o) => o.isRole() && same(o.id, server));
  if (everyone != null) {
    nextBits = h.bitOr(h.bitRemove(nextBits, everyone.denyBits()), everyone.allowBits());
  }
  let [allow, deny] = [0, 0];
  for (const overwrite of h.items(
    h.filter(
      h.iter(overwrites),
      (o) => o.isRole() && !same(o.id, server) && ids.some((id) => same(id, o.id)),
    ),
  )) {
    allow = h.bitOr(allow, overwrite.allowBits());
    deny = h.bitOr(deny, overwrite.denyBits());
  }
  nextBits = h.bitOr(h.bitRemove(nextBits, deny), allow);
  const own = overwrites.find((o) => !o.isRole() && same(o.id, person));
  if (own != null) {
    nextBits = h.bitOr(h.bitRemove(nextBits, own.denyBits()), own.allowBits());
  }
  return nextBits;
}

/** A set of bits as allowed (and everything else denied), as Discord's effective permissions read. */
export function allOrNone(entity: Entity, nextHeld: number) {
  entity.allow = h.bitAnd(nextHeld, everyBit());
  entity.deny = h.bitRemove(everyBit(), nextHeld);
}

/** Roles by position, highest first, @everyone last. */
export function roleEntities(roles: Role[], server: string) {
  let list = roles.filter((role) => !same(role.id, server));
  h.sort_by_key(list, (role) => -role.position);
  list = h.extended(
    list,
    h.filter(h.iter(roles), (role) => same(role.id, server)),
  );
  return list.map((role) => roleEntity(role, server));
}

export function roleEntity(role: Role, server: string) {
  const name = same(role.id, server) ? "@everyone" : role.name;
  const entity: Entity = Entity.create(role.id, name, "Role");
  entity.colour = role.colour;
  entity.picture = role.icon;
  entity.allow = role.permissions;
  return entity;
}

/** Everything a server's window can look at: what the account may do, then each role. */
export function serverEntities(details: Details, server: string) {
  let all = [];
  const mine = Entity.create("mine", "You", "Mine");

  allOrNone(mine, details.mine);
  all.push(mine);
  all = h.extended(all, roleEntities(details.roles, server));
  return all;
}

/** A member's window: their combined permissions, the owner's, in the open channel, then each role they hold. */
export function userEntities(
  details: Details,
  server: string,
  member: Member,
  here: [string, any[]] | undefined,
  highestFirst: boolean,
) {
  const roles = held(details.roles, server, member);
  const base = h.fold(h.iter(roles), 0, (all, role) => h.bitOr(all, role.permissions));
  const owner = h.is_some_and(details.owner, (owner) => same(owner, member.id));
  const credit = h.clone(roles);
  if (!highestFirst) {
    credit.reverse();
  }
  const by = h.collect(
    h.map(h.iter(credit), (role) =>
      Object.assign(new Giver(), {
        name: same(role.id, server) ? "@everyone" : h.clone(role.name),
        permissions: role.permissions,
        colour: role.colour,
      }),
    ),
  );
  const allOfIt = owner || h.bitAnd(base, 2 ** ADMINISTRATOR) !== 0;
  const combined: Entity = Entity.create("combined", "Effective permissions", "Effective");

  allOrNone(combined, allOfIt ? h.MAX : base);
  combined.by = by;
  combined.owner = owner;
  let all = [combined];
  if (here != null) {
    const [name, overwrites] = here;
    if (!owner) {
      const ids = roles.map((role) => h.clone(role.id));
      const channel = Entity.create("here", `In #${name}`, "Here");
      allOrNone(channel, effective(base, server, ids, member.id, overwrites));
      all.push(channel);
    }
  }
  if (owner) {
    const crown = Entity.create("owner", "Server owner", "Owner");
    allOrNone(crown, h.MAX);
    crown.owner = true;
    all.push(crown);
  }
  all = h.extended(
    all,
    h.map(h.iter(roles), (role) => roleEntity(role, server)),
  );
  return all;
}

/** A channel's window: what the account may do there, then each overwrite, roles highest first, then members. */
export function channelEntities(
  details: Details,
  server: string,
  mine: number,
  overwrites: any[],
  people: Record<string, [string, string]>,
) {
  let all = [];
  const you = Entity.create("mine", "You here", "Mine");

  allOrNone(you, mine);
  all.push(you);
  const roles = h.collect(
    h.map(
      h.filter(h.iter(overwrites), (o) => o.isRole()),
      (o) => [o, details.roles.find((role) => same(role.id, o.id))],
    ),
  );
  h.sort_by_key(roles, (item) => {
    const [o, role] = item;
    return [
      same(o.id, server),
      {
        variant: "Reverse",
        data: h.map_or(role, 0, (nextRole) => nextRole.position),
      },
    ];
  });
  for (const item of roles) {
    const [overwrite, role] = item;
    const name = same(overwrite.id, server)
      ? "@everyone"
      : h.map_or_else(
          role,
          () => "Unknown role",
          (nextRole) => h.clone(nextRole.name),
        );
    const entity: Entity = Entity.create(overwrite.id, name, "Role");
    entity.colour = h.and_then(role, (nextRole) => nextRole.colour);
    entity.picture = h.map(role, (nextRole) => h.clone(nextRole.icon)) ?? "";
    entity.allow = overwrite.allowBits();
    entity.deny = overwrite.denyBits();
    all.push(entity);
  }
  for (const item of h.items(h.filter(h.iter(overwrites), (o) => !o.isRole()))) {
    const overwrite = item;
    const otherwiseResult = h.otherwise(h.clone(h.get(people, bare(overwrite.id))), () => [
      "Unknown member",
      "",
    ]);
    const [name, avatar] = otherwiseResult;
    const entity: Entity = Entity.create(overwrite.id, name, "Member");
    entity.picture = avatar;
    entity.allow = overwrite.allowBits();
    entity.deny = overwrite.denyBits();
    all.push(entity);
  }
  return all;
}

/** Whether a channel's overwrites change anything: none, or only an empty one for @everyone, is "no permission overrides" to BetterDiscord. */
export function hasOverwrites(overwrites: any[], server: string) {
  return overwrites.some(
    (o) => !(o.isRole() && same(o.id, server)) || o.allowBits() !== 0 || o.denyBits() !== 0,
  );
}

/** The dropdown's option for each entity, told apart when two share a name. */
export function labels(entities: Entity[]) {
  return entities.map((entity) => {
    const twins = h.filter(h.iter(entities), (other) => other.name === entity.name).count();
    if (twins > 1) return `${entity.name} (${bare(entity.id)})`;
    return entity.name;
  });
}

/** How many cells and rows a tree holds, as Yapfast counts toward its limit. */
export function count(tree: Json): number {
  if (h.object(tree)) {
    return (
      Number(h.contains_key(tree, "kind") || h.contains_key(tree, "cells")) +
      h.sum(h.map(h.values(tree), count))
    );
  } else if (Array.isArray(tree)) {
    return h.sum(h.map(h.iter(tree), count));
  } else {
    return 0;
  }
}

/** The rows of one entity's permissions, by Discord's groups. `by` puts the role that gives a permission at the row's end. Neutral rows show only when `neutral` is on; `find` narrows by title. */
export function permissionRows(entity: Entity, find: string, neutral: boolean, by: boolean) {
  const nextFind = find.trim().toLowerCase();
  let rows = [];
  for (const item of GROUPS) {
    const [group, list] = item;
    let lines = [];
    for (const nextItem of h.items(list)) {
      const bit = nextItem[0];
      const title = nextItem[1];
      const text = nextItem[2];
      if (nextFind.length !== 0 && !h.contains(title.toLowerCase(), nextFind)) continue;
      const stateResult = entity.state(bit);
      if (stateResult === "Allowed" || stateResult === "Denied") {
        const allowed = entity.state(bit) === "Allowed";
        let cells = [
          uiLib.glyph(allowed ? "check" : "close", allowed ? "success" : "danger"),
          uiLib.tip(uiLib.text(title), text),
        ];
        if (by && allowed) {
          const givers = entity.grantedBy(bit);
          const firstResult = h.first(givers);
          if (firstResult != null) {
            const first = firstResult;
            cells.push(uiLib.at_end(uiLib.tip(uiLib.muted(first), `Granted by ${givers.join(", ")}`)));
          }
        }
        lines = h.append(lines, uiLib.row(cells));
      } else if (stateResult === "Neutral" && neutral) {
        lines = h.append(lines, uiLib.row([uiLib.tip(uiLib.muted(title), `${text} Not set here.`)]));
      } else if (stateResult === "Neutral") {
      }
    }
    if (!h.is_empty(lines)) {
      rows.push(uiLib.row([uiLib.caption(group)]));
      rows = h.extended(rows, lines);
    }
  }
  return rows;
}

export function why(answer: Answer) {
  if (h.has(answer, "error")) {
    const message = h.reason(answer);
    return h.clone(message);
  } else if (h.has(answer, "denied")) {
    const reason = h.reason(answer);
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
  colour: number | undefined = undefined;
  icon = "";
  position = 0;
  permissions = 0;
}

export class Details {
  /** Highest first, as the host gives them. */
  roles: Role[] = [];
  owner: string | undefined = undefined;
  mine = 0;
}

export class Member {
  id = "";
  name = "";
  avatar = "";

  /** Role ids, when the member list has them. */
  role_ids: string[] = [];

  /** Role names, from their profile, when it doesn't. */
  role_names: string[] = [];
}

export class Giver {
  name = "";
  permissions = 0;
  colour: number | undefined = undefined;
}

export class Entity {
  id = "";
  name = "";
  kind = "Mine";
  colour: number | undefined = undefined;
  picture = "";
  allow = 0;
  deny = 0;

  /** The roles behind a member's combined permissions, in the order the sort setting gives the credit. */
  by: Giver[] = [];
  owner = false;

  static create(id: any, name: any, kind: any) {
    return Object.assign(new Entity(), {
      id,
      name,
      kind,
      colour: undefined,
      picture: "",
      allow: 0,
      deny: 0,
      by: [],
      owner: false,
    });
  }

  state(bit: number) {
    const flag = 2 ** bit;
    if (h.bitAnd(this.allow, flag) !== 0) return "Allowed";
    if (h.bitAnd(this.deny, flag) !== 0) return "Denied";
    return "Neutral";
  }

  /** The roles (or the owner) that give a member `bit`, in order. */
  grantedBy(bit: number) {
    if (this.owner) return ["Server owner"];
    const flag = 2 ** bit;
    return h.collect(
      h.map(
        h.filter(
          h.iter(this.by),
          (giver) =>
            h.bitAnd(giver.permissions, flag) !== 0 || h.bitAnd(giver.permissions, 2 ** ADMINISTRATOR) !== 0,
        ),
        (giver) => giver.name,
      ),
    );
  }
}
type LoadState<T> =
  | "Waiting"
  | {
      variant: "Done";
      data: T;
    }
  | {
      variant: "Failed";
      data: string;
    };

export class View {
  serial = 0;
  server = "";
  target:
    | "Server"
    | {
        variant: "User" | "Channel";
        data: string;
      } = {
    variant: "User",
    data: "",
  };

  /** What the window looks at now: an entity's id. */
  pick: string | undefined = undefined;
  find = "";
  pfind = "";
  header = "";
  details: LoadState<Details> = "Waiting";
  member: LoadState<Member> = "Waiting";
  access: LoadState<RoomAccess> = "Waiting";
  here: LoadState<RoomAccess> = "Waiting";
  here_name = "";

  /** Members with an overwrite: bare id to name and avatar. */
  people: Record<string, [string, string]> = Object.create(null);
}

export class Profile {
  person = "";
  server = "";
  member: LoadState<Member> = "Waiting";
}

export class PermissionsViewer {
  host = new Host();
  picker = scopeLib.Picker.defaults();
  started = false;

  /** The open conversation: its id, name and server. */
  room: [string, string, string] | undefined = undefined;
  serial = 0;
  view: View | undefined = undefined;

  /** Servers' roles and when they were read. */
  cache: Record<string, [number, Details]> = Object.create(null);
  servers: Record<string, [string, string]> = Object.create(null);
  profiles: Profile[] = [];

  start() {
    if (this.started) return;
    this.started = true;
    this.host.load(manifest);
    this.host.read_all();
    this.picker.load(this.host);
    this.picker.refresh(this.host);
    this.page();
  }

  call(method: string, payload: Json, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  /** A server's roles: from the last read when a minute has not passed. */
  wantDetails(server: string) {
    const now = appNowMs();
    const getResult = h.get(this.cache, server);
    if (getResult != null) {
      const [at, details] = getResult;
      if (h.saturating_sub(now, at) < FRESH_MS) {
        const nextDetails = h.clone(details);
        this.haveDetails(server, nextDetails);
        return;
      }
    }
    this.call(
      "servers.details",
      {
        server,
      },
      `d:${server}`,
    );
  }

  haveDetails(server: string, details: Details) {
    const nextView = this.view;
    if (nextView != null) {
      if (nextView.server === server) {
        nextView.details = {
          variant: "Done",
          data: h.clone(details),
        };
      }
    }
    this.draw();
    this.drawProfiles(server);
  }

  open(target: any, server: string, pick: string | undefined) {
    this.serial += 1;
    const serial = this.serial;
    const nextServer = bare(server);
    const header =
      target === "Server"
        ? (h.map(h.get(this.servers, nextServer), (item) => {
            const name = item[0];
            return h.clone(name);
          }) ?? "")
        : "";
    this.view = Object.assign(new View(), {
      serial,
      server: h.clone(nextServer),
      target: h.clone(target),
      pick,
      find: "",
      pfind: "",
      header,
      details: "Waiting",
      member: "Waiting",
      access: "Waiting",
      here: "Waiting",
      here_name: "",
      people: Object.create(null),
    });
    this.drawOpen();
    if (target === "Server") {
      if (h.is_empty(this.servers)) {
        this.call("servers.list", {}, "servers");
      }
    } else if (typeof target !== "string" && target?.variant === "Channel") {
      const room = target.data;
      this.call(
        "rooms.get",
        {
          room,
        },
        `r:${serial}`,
      );
      this.call(
        "rooms.overwrites",
        {
          room,
        },
        `a:${serial}`,
      );
    } else if (typeof target !== "string" && target?.variant === "User") {
      const person = target.data;
      this.call(
        "people.member",
        {
          server: nextServer,
          person,
        },
        `m:${serial}`,
      );
      let entry;
      let room;
      let name;
      let roomServer;
      if (
        this.host.boolean("channel_effective") &&
        ((entry = h.clone(this.room)), entry != null) &&
        ((room = entry[0]), true) &&
        ((name = entry[1]), true) &&
        ((roomServer = entry[2]), true) &&
        same(roomServer, nextServer)
      ) {
        const nextView = this.view;
        if (nextView != null) {
          nextView.here_name = name;
        }
        this.call(
          "rooms.overwrites",
          {
            room,
          },
          `h:${serial}`,
        );
      }
    }
    this.wantDetails(nextServer);
  }

  /** The window's entities, or what it is waiting for or couldn't read. */
  entities(view: View) {
    if (view.details === "Waiting") return h.error("");
    if (view.details.variant === "Failed")
      return h.error("The server's roles couldn't be read: " + view.details.data);
    const nextDetails = view.details.data;
    return (() => {
      const target = view.target;
      if (target === "Server") return serverEntities(nextDetails, view.server);
      if (typeof target !== "string" && target?.variant === "Channel") {
        const nextAccess = view.access;
        if (typeof nextAccess !== "string" && nextAccess?.variant === "Done") {
          const access = nextAccess.data;
          return channelEntities(
            nextDetails,
            view.server,
            bits(access.permissions),
            access.overwrites,
            view.people,
          );
        } else if (typeof nextAccess !== "string" && nextAccess?.variant === "Failed") {
          const nextWhy = nextAccess.data;
          return h.error(`The channel's overwrites couldn't be read: ${nextWhy}`);
        } else if (nextAccess === "Waiting") return h.error("");
      } else if (typeof target !== "string" && target?.variant === "User") {
        const nextMember = view.member;
        if (typeof nextMember === "string" || nextMember?.variant !== "Done")
          return h.error(
            h.map(Loaded.failed(view.member), (nextWhy) => `Their roles couldn't be read: ${nextWhy}`) ?? "",
          );
        const member = nextMember.data;
        const here = h.map(Loaded.done(view.here), (access) => [view.here_name, access.overwrites]);
        return userEntities(
          nextDetails,
          view.server,
          member,
          here,
          this.host.string("permissions_sort_order") !== "lowest",
        );
      }
    })();
  }

  withTitle(view: View) {
    let name;
    const target = view.target;
    if (typeof target !== "string" && target?.variant === "User") {
      name = h.map(Loaded.done(view.member), (member) => h.clone(member.name)) ?? "";
    } else {
      name = view.header;
    }
    if (h.is_empty(name)) return "Permissions";
    return `${name} permissions`;
  }

  viewTree(view: View) {
    let rows = [uiLib.row([uiLib.title(this.withTitle(view))])];
    let subtitle;
    const target = view.target;
    if (target === "Server") {
      subtitle = "What each role of the server allows. Pick one to see its permissions.";
    } else if (typeof target !== "string" && target?.variant === "Channel") {
      subtitle =
        "What the channel's overwrites allow or deny each role and member, over what their roles give.";
    } else if (typeof target !== "string" && target?.variant === "User") {
      subtitle = "What their roles let them do, and which role gives each permission.";
    }
    rows.push(uiLib.row([uiLib.muted(subtitle)]));
    const entry = [view.target, Loaded.done(view.member), Loaded.done(view.details)] as const;
    if (entry[0] !== "Server" && entry[0]?.variant === "User" && entry[1] != null && entry[2] != null) {
      const member = entry[1];
      const details = entry[2];
      if (nameClash(details.roles, view.server, member)) {
        rows.push(uiLib.row([uiLib.muted("Roles matched by name; two roles share a name.")]));
      }
    }
    let nextEntities;
    const entitiesResult = this.entities(view);
    if (!h.failed(entitiesResult)) {
      const entities = entitiesResult;
      nextEntities = entities;
    } else if (h.failed(entitiesResult) && entitiesResult.failure.length === 0) {
      rows.push(uiLib.row([uiLib.spinner("Reading the roles")]));
      return uiLib.tree(rows);
    } else if (h.failed(entitiesResult)) {
      const nextWhy = entitiesResult.failure;
      rows.push(uiLib.row([uiLib.empty_state("shield", "Couldn't read the permissions", nextWhy)]));
      return uiLib.tree(rows);
    }
    if (h.is_empty(nextEntities)) {
      rows.push(
        uiLib.row([
          uiLib.empty_state("shield", "No permissions to display", "Nothing here allows or denies anything."),
        ]),
      );
      return uiLib.tree(rows);
    }
    const find = view.find.trim().toLowerCase();
    const shown = h.collect(
      h.filter(
        h.iter(nextEntities),
        (entity) => find.length === 0 || h.contains(entity.name.toLowerCase(), find),
      ),
    );
    const chosen = h.otherwise(
      h.and_then(view.pick, (pick) => shown.find((entity) => same(entity.id, pick))),
      () => h.first(shown),
    );
    if (h.len(nextEntities) > 8 || find.length !== 0) {
      rows.push(uiLib.row([uiLib.input("find", "Search roles and members", view.find)]));
    }
    if (chosen == null) {
      rows.push(uiLib.row([uiLib.empty_state("search", "Nothing matches", "Try another name.")]));
      return uiLib.tree(rows);
    }
    const names = labels(shown);
    const picked = h.position(h.iter(shown), (entity) => h.ptr_eq(entity, chosen)) ?? 0;
    const options = h.collect(
      h.map(h.zip(h.iter(shown), names).take(OPTIONS), (item) => {
        const [entity, name] = item;
        return [h.clone(name), h.clone(entity.picture)];
      }),
    );
    let value = h.clone(names[picked]);
    if (picked >= OPTIONS) {
      value =
        h.map(h.first(options), (item) => {
          const name = item[0];
          return h.clone(name);
        }) ?? "";
    }
    rows.push(uiLib.row([uiLib.fill(uiLib.picker_with_icons("pick", "Looking at", options, value))]));
    if (shown.length > OPTIONS) {
      rows.push(uiLib.row([uiLib.muted(`${shown.length - OPTIONS} more: search to narrow the list.`)]));
    }
    let head;
    const kind = chosen.kind;
    if ((kind === "Role" || kind === "Owner") && chosen.colour != null) {
      head = uiLib.swatch(hex(chosen.colour ?? 0), chosen.name);
    } else if (kind === "Role") {
      head = uiLib.icon_text("shield", chosen.name);
    } else if (kind === "Owner") {
      head = uiLib.icon_text("crown", chosen.name);
    } else if (kind === "Member") {
      head = uiLib.text(chosen.name);
    } else {
      head = uiLib.icon_text("shield", chosen.name);
    }
    let headRow = [head, uiLib.at_end(uiLib.plain_badge(Kind.word(chosen.kind), "muted"))];
    if (chosen.kind === "Role" || chosen.kind === "Member") {
      headRow.push(uiLib.at_end(uiLib.small(uiLib.secondary("copy", "Copy ID"))));
    }
    rows.push(uiLib.row(headRow));
    rows.push(
      uiLib.row([
        uiLib.input("pfind", "Search permissions", view.pfind),
        uiLib.switch_("neutral", "Show neutral permissions", "", this.host.boolean("show_neutral")),
      ]),
    );
    const neutral = this.host.boolean("show_neutral");
    let lines = permissionRows(chosen, view.pfind, neutral, true);
    let tree = uiLib.tree(h.chain(h.clone(h.iter(rows)), h.clone(h.iter(lines))));
    if (count(tree) > MOST) {
      lines = permissionRows(chosen, view.pfind, neutral, false);
      tree = uiLib.tree(h.chain(h.clone(h.iter(rows)), h.clone(h.iter(lines))));
    }
    if (h.is_empty(lines)) {
      rows.push(
        uiLib.row([
          uiLib.empty_state(
            "search",
            "No permissions to display",
            neutral
              ? "No permission matches."
              : "Nothing is allowed or denied here. Show neutral permissions lists the rest.",
          ),
        ]),
      );
      return uiLib.tree(rows);
    }
    if (count(tree) > MOST) {
      h.truncate(lines, Math.max(h.saturating_sub(h.len(lines), count(tree) - MOST), 1));
      rows = h.extended(rows, lines);
      rows.push(uiLib.row([uiLib.muted("More permissions match: search to narrow the list.")]));
      return uiLib.tree(rows);
    }
    return tree;
  }

  drawOpen() {
    const nextView = this.view;
    if (nextView != null) {
      uiLib.dialog_about(nextView.server, this.viewTree(nextView));
    }
  }

  draw() {
    const nextView = this.view;
    if (nextView != null) {
      uiLib.set_slot("dialog", this.viewTree(nextView));
    }
  }

  /** A profile opened: its section, once the server's roles and their membership are known. */
  profileOpened(opened: any) {
    const mapResult = h.map(opened.server, (server) => bare(server));
    if (mapResult == null) {
      uiLib.clear_slot_for("profile.section", opened.person);
      return;
    }
    const server = mapResult;
    const covered = this.picker.scope.covers(`discord:${server}:0`);
    if (
      !this.host.boolean("popouts") ||
      !covered ||
      (this.host.string("popout_where") === "full" && !opened.large)
    ) {
      uiLib.clear_slot_for("profile.section", opened.person);
      return;
    }
    h.retain(this.profiles, (profile) => !same(profile.person, opened.person));
    this.profiles.push(
      Object.assign(new Profile(), {
        person: h.clone(opened.person),
        server: h.clone(server),
        member: "Waiting",
      }),
    );
    if (this.profiles.length > PROFILES) {
      const gone = h.remove(this.profiles, 0);
      uiLib.clear_slot_for("profile.section", gone.person);
    }
    const tag = `pm:${opened.person}`;
    this.call(
      "people.member",
      {
        server,
        person: opened.person,
      },
      tag,
    );
    this.wantDetails(server);
  }

  profileTree(profile: Profile) {
    try {
      const details = h.requireValue(h.get(this.cache, profile.server))[1];
      const member = h.requireValue(Loaded.done(profile.member));
      const roles = held(details.roles, profile.server, member);
      const owner = h.is_some_and(details.owner, (owner) => same(owner, member.id));
      const highest = this.host.string("permissions_sort_order") !== "lowest";
      const credit = h.clone(roles);
      if (!highest) {
        credit.reverse();
      }
      const keyOnly = this.host.string("popout_which") === "key";
      let chips = [];
      for (const item of GROUPS) {
        const list = item[1];
        for (const nextItem of h.items(list)) {
          const [bit, title] = nextItem;
          if (keyOnly && !h.contains(KEY, bit)) continue;
          const findResult = h.find(h.iter(credit), (role) => h.bitAnd(role.permissions, 2 ** bit) !== 0);
          if (findResult == null) continue;
          const role = findResult;
          const name = same(role.id, profile.server) ? "@everyone" : h.as_str(role.name);
          const swatch = uiLib.tip(uiLib.swatch(h.map(role.colour, hex) ?? "", title), `Granted by ${name}`);
          chips.push([role.position, swatch]);
        }
      }
      h.sort_by_key(chips, (item) => {
        const position = item[0];
        return -position;
      });
      let cells = [];
      if (owner) {
        cells.push(
          uiLib.tip(
            uiLib.with_icon(uiLib.badge("Server owner", "warning"), "crown"),
            "Owns the server, which gives every permission",
          ),
        );
      }
      cells = h.extended(
        cells,
        h.map(h.iter(chips), (item) => item[1]),
      );
      if (h.is_empty(cells)) return;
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

  drawProfile(profile: Profile) {
    const tree = this.profileTree(profile);
    if (tree != null) {
      uiLib.set_slot_for("profile.section", profile.person, tree);
    } else {
      uiLib.clear_slot_for("profile.section", profile.person);
    }
  }

  drawProfiles(server: string) {
    for (const item of h.items(h.filter(h.iter(this.profiles), (profile) => profile.server === server))) {
      const profile = item;
      this.drawProfile(profile);
    }
  }

  redrawProfiles() {
    for (const profile of this.profiles) {
      this.drawProfile(profile);
    }
  }

  handleReply(tag: string, answer: Answer) {
    if (this.picker.handleResults(tag, answer)) {
      this.page();
      return;
    }
    if (tag === "servers") {
      if (h.has(answer, "ok")) {
        const list = answer.ok;
        for (const item of h.items(h.iter(h.as_array(list)))) {
          const server = item;
          const asStrResult = h.as_str(server?.id);
          if (asStrResult != null) {
            const id = asStrResult;
            h.insert(this.servers, bare(id), [h.as_str(server?.name) ?? "", h.as_str(server?.icon) ?? ""]);
          }
        }
        {
          const nextView = this.view;
          let entry;
          let name;
          if (nextView != null) {
            if (
              nextView.target === "Server" &&
              ((entry = h.get(this.servers, nextView.server)), entry != null) &&
              ((name = entry[0]), true)
            ) {
              nextView.header = h.clone(name);
            }
          }
        }
        this.draw();
      }
      return;
    }
    {
      const server = h.strip_prefix(tag, "d:");
      if (server != null) {
        if (h.has(answer, "ok")) {
          const value = answer.ok;
          const details = parseDetails(value);
          h.insert(this.cache, server, [appNowMs(), h.clone(details)]);
          this.haveDetails(server, details);
        } else {
          const nextView = this.view;
          if (nextView != null) {
            if (nextView.server === server) {
              nextView.details = {
                variant: "Failed",
                data: why(answer),
              };
            }
          }
          this.draw();
        }
        return;
      }
    }
    {
      const person = h.strip_prefix(tag, "pm:");
      if (person != null) {
        let member;
        if (h.has(answer, "ok")) {
          const value = answer.ok;
          member = parseMember(value);
        } else {
          member = undefined;
        }
        const entry = member;
        if (entry != null) {
          const findResult = this.profiles.find((profile) => profile.person === person);
          if (findResult != null) {
            const profile = findResult;
            profile.member = {
              variant: "Done",
              data: entry,
            };
          }
          this.redrawProfiles();
        } else {
          const server = h.map(
            this.profiles.find((profile) => profile.person === person),
            (profile) => h.clone(profile.server),
          );
          if (server != null) {
            this.call(
              "people.profile",
              {
                person,
                server,
              },
              `pp:${person}`,
            );
          }
        }
        return;
      }
    }
    {
      const person = h.strip_prefix(tag, "pp:");
      if (person != null) {
        if (h.has(answer, "ok")) {
          const value = answer.ok;
          const member = Object.assign(new Member(), {
            id: person,
            name: h.as_str(h.get(value, "name")) ?? "",
            avatar: "",
            role_ids: [],
            role_names: strings(h.get(value, "role_names")),
          });
          const findResult = this.profiles.find((profile) => profile.person === person);
          if (findResult != null) {
            const profile = findResult;
            profile.member = {
              variant: "Done",
              data: member,
            };
          }
          this.redrawProfiles();
        }
        return;
      }
    }
    const splitOnceResult = h.split_once(tag, ":");
    if (splitOnceResult == null) return;
    const [kind, rest] = splitOnceResult;
    const mapOrResult = h.map_or(h.split_once(rest, ":"), [rest, ""], (item) => {
      const [serial, id] = item;
      return [serial, id];
    });
    const [serial, id] = mapOrResult;
    if (
      !h.equal(
        h.ok(h.parse(serial)),
        h.map(this.view, (view) => view.serial),
      )
    )
      return;
    const server = h.map(this.view, (view) => view.server) ?? "";
    if (kind === "m") {
      let member;
      if (h.has(answer, "ok")) {
        const value = answer.ok;
        member = parseMember(value);
      } else {
        member = undefined;
      }
      const nextMember = member;
      if (nextMember != null) {
        const nextView = this.view;
        if (nextView != null) {
          nextView.member = {
            variant: "Done",
            data: nextMember,
          };
        }
      } else {
        let nextPerson;
        const mapResult = h.map(this.view, (view) => h.clone(view.target));
        if (mapResult != null && typeof mapResult !== "string" && mapResult?.variant === "User") {
          const person = h.get(mapResult, "data");
          nextPerson = person;
        } else {
          return;
        }
        this.call(
          "people.profile",
          {
            person: nextPerson,
            server,
          },
          `f:${serial}`,
        );
        return;
      }
    } else if (kind === "f") {
      const nextView = this.view;
      if (nextView != null) {
        nextView.member = (() => {
          if (h.has(answer, "ok")) {
            const value = answer.ok;
            let nextPerson;
            const target = nextView.target;
            if (typeof target !== "string" && target?.variant === "User") {
              const person = target.data;
              nextPerson = person;
            } else {
              nextPerson = "";
            }
            return {
              variant: "Done",
              data: Object.assign(new Member(), {
                id: nextPerson,
                name: h.as_str(h.get(value, "name")) ?? "",
                avatar: "",
                role_ids: [],
                role_names: strings(h.get(value, "role_names")),
              }),
            };
          } else {
            return {
              variant: "Failed",
              data: "they are not in the member list Yapfast has",
            };
          }
        })();
      }
    } else if (kind === "r") {
      let entry;
      let view;
      if (h.has(answer, "ok")) {
        const room = answer.ok;
        if (((entry = this.view), entry != null) && ((view = entry), true)) {
          view.header = `#${h.as_str(h.get(room, "name")) ?? ""}`;
        }
      }
    } else if (kind === "a") {
      const access = overwrites_answer(answer);
      const people = h.collect(
        h.flat_map(h.optional(access), (nextAccess) =>
          h.map(
            h.filter(h.iter(nextAccess.overwrites), (o) => !o.isRole()),
            (o) => h.clone(o.id),
          ),
        ),
      );
      if (access != null) {
        if (!hasOverwrites(access.overwrites, server)) {
          const name = h.map(this.view, (view) => view.header) ?? "";
          this.view = undefined;
          uiLib.clear_slot("dialog");
          uiLib.toast_icon(
            `${h.is_empty(name) ? "The channel" : name} has no permission overrides`,
            "shield",
          );
          return;
        }
      }
      const nextView = this.view;
      if (nextView != null) {
        nextView.access = (() => {
          if (access != null) {
            return {
              variant: "Done",
              data: access,
            };
          } else
            return {
              variant: "Failed",
              data: why(answer),
            };
        })();
      }
      for (const item of people) {
        const person = item;
        this.call(
          "people.get",
          {
            person,
          },
          `w:${serial}:${bare(person)}`,
        );
      }
    } else if (kind === "h") {
      const nextView = this.view;
      if (nextView != null) {
        nextView.here = (() => {
          const access = overwrites_answer(answer);
          if (access != null) {
            return {
              variant: "Done",
              data: access,
            };
          } else
            return {
              variant: "Failed",
              data: why(answer),
            };
        })();
      }
    } else if (kind === "w") {
      let entry;
      let view;
      if (h.has(answer, "ok")) {
        const person = answer.ok;
        if (((entry = this.view), entry != null) && ((view = entry), true)) {
          h.insert(view.people, id, [
            h.as_str(h.get(person, "name")) ?? "",
            h.as_str(h.get(person, "avatar")) ?? "",
          ]);
        }
      }
    } else {
      return;
    }
    this.draw();
  }

  menu(action: string, target: string) {
    if (action === "user") {
      const cloneResult = h.clone(this.room);
      if (cloneResult == null) {
        uiLib.toast_icon("Open a server's channel first", "shield");
        return;
      }
      const server = cloneResult[2];
      this.open(
        {
          variant: "User",
          data: bare(target),
        },
        server,
        undefined,
      );
    } else if (action === "channel") {
      const roomPartsResult = room_parts(target);
      if (roomPartsResult == null) return;
      const server = roomPartsResult[0];
      this.open(
        {
          variant: "Channel",
          data: target,
        },
        server,
        undefined,
      );
    } else if (action === "server") {
      this.open("Server", bare(target), undefined);
    } else if (action === "role") {
      const result = (() => {
        const rsplitOnceResult = h.rsplit_once(target, ":");
        if (
          rsplitOnceResult != null &&
          (() => {
            const [server] = rsplitOnceResult;
            return !h.is_empty(server);
          })()
        ) {
          const [server, role] = rsplitOnceResult;
          return [bare(server), bare(role)];
        } else {
          const room = this.room;
          if (room != null) {
            const server = room[2];
            return [server, bare(target)];
          } else {
            uiLib.toast_icon("Open a server's channel first", "shield");
            return;
          }
        }
      })();
      if (!result) return;
      const [server, role] = result;
      this.open("Server", server, role);
    }
  }

  close() {
    this.view = undefined;
  }

  dialogInput(id: string, value: string) {
    const nextView = this.view;
    if (nextView == null) return;
    if (id === "find") {
      nextView.find = value;
    } else if (id === "pfind") {
      nextView.pfind = value;
    } else if (id === "neutral") {
      const on = value === "true";
      this.host.set("show_neutral", on);
    } else if (id === "pick") {
      const picked = this.picked(value);
      const view131 = this.view;
      if (view131 != null) {
        view131.pick = picked;
        view131.pfind = "";
      }
    } else if (id === "copy") {
      const pick = h.and_then(this.view, (view132) =>
        h.otherwise(h.clone(view132.pick), () => this.firstId(view132)),
      );
      if (pick != null) {
        const nextId = bare(pick);
        const answer = this.host.ask(
          "clipboard.write",
          {
            text: nextId,
          },
          "copy",
        );
        if (answer != null && h.has(answer, "ok")) {
          uiLib.toast_icon(`Copied the ID ${nextId}`, "copy");
        } else if (answer != null) {
          uiLib.toast(`Couldn't copy: ${why(answer)}`);
        }
      }
      return;
    } else {
      return;
    }
    this.draw();
  }

  /** The first entity of the window, which shows when none was picked. */
  firstId(view: View) {
    try {
      const entities = h.requireValue(h.ok(this.entities(view)));
      const find = view.find.trim().toLowerCase();
      return h.map(
        h.find(
          h.iter(entities),
          (entity) => find.length === 0 || h.contains(entity.name.toLowerCase(), find),
        ),
        (entity) => h.clone(entity.id),
      );
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** The entity a drop-down option names. */
  picked(option: string) {
    try {
      const view = h.requireValue(this.view);
      const entities = h.requireValue(h.ok(this.entities(view)));
      const find = view.find.trim().toLowerCase();
      const shown = h.collect(
        h.filter(
          h.iter(entities),
          (entity) => h.is_empty(find) || h.contains(entity.name.toLowerCase(), find),
        ),
      );
      const names = labels(shown);
      return h.map(
        h.position(h.iter(names), (name) => h.equal(name, option)),
        (at) => h.clone(shown[at].id),
      );
    } catch (error) {
      return h.propagate(error);
    }
  }

  page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "See what a member, a channel or a server's roles may do. View permissions is on their menus; a member's profile can list it too. It reads what Yapfast already holds of the server, once when you open it.",
        ),
      ]),
    ];
    rows = h.extended(rows, formSections(SECTIONS));
    rows.push(uiLib.row([uiLib.caption("Servers")]));
    rows = h.extended(
      rows,
      this.picker.rows("Where profiles show permissions. A server counts for all its channels."),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  activate() {
    this.start();
  }

  handleResults(ctx: Batch) {
    this.start();
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.page();
      this.draw();
      this.redrawProfiles();
    }
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleEvent(event: Event) {
    this.start();
    if (event?.kind === "room_selected") {
      this.room = h.and_then(event.payload, (view): [string, string, string] | undefined => {
        const entry = [h.get(view, "dm"), h.get(view, "server")] as const;
        if (entry[0] === false && entry[1] != null) {
          const server = entry[1];
          return [h.get(view, "id"), h.get(view, "name"), bare(server)];
        } else {
          return;
        }
      });
    }
    const opened = ProfileOpen.of(event);
    if (opened != null) {
      this.profileOpened(opened);
    }
  }

  handleInput(input: Input) {
    this.start();
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      this.menu(action, target);
    } else if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const value = input.value;
      const subject = input.subject;
      if (slot === "dialog") {
        this.dialogInput(id, value);
      } else if (slot === "profile.section" && id === "details") {
        const mapResult = h.map(
          this.profiles.find((profile) => same(profile.person, subject)),
          (profile) => h.clone(profile.server),
        );
        if (mapResult != null) {
          const server = mapResult;
          this.open(
            {
              variant: "User",
              data: bare(subject),
            },
            server,
            undefined,
          );
        }
      } else if (slot === "settings.page") {
        if (id === "#opened") {
          this.picker.refresh(this.host);
          this.page();
        } else if (this.picker.handleInput(this.host, id, value) || this.picker.takeRedraw()) {
          this.page();
          this.redrawProfiles();
        }
      }
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      this.close();
    }
  }
}

export class Kind {
  static word(kind: string) {
    if (kind === "Mine") return "Your account";
    if (kind === "Effective") return "Combined";
    if (kind === "Here") return "In this channel";
    if (kind === "Owner") return "Server owner";
    if (kind === "Role") return "Role";
    if (kind === "Member") return "Member";
  }
}

export class Loaded {
  static done(kind: any) {
    if (typeof kind !== "string" && kind?.variant === "Done") {
      const value = kind.data;
      return value;
    } else {
      return;
    }
  }

  static failed(kind: any) {
    if (typeof kind !== "string" && kind?.variant === "Failed") {
      const nextWhy = kind.data;
      return nextWhy;
    } else {
      return;
    }
  }
}

const plugin = new PermissionsViewer();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
