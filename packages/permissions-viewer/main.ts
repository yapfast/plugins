import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  MAX,
  and_then as andThen,
  as_array as asArray,
  as_i64 as asInteger,
  as_str as asString,
  as_u64 as asUnsigned,
  bitAnd,
  bitOr,
  bitRemove,
  clone,
  contains_key as containsKey,
  error as failure,
  failed,
  filter as filterValue,
  format,
  get as getField,
  has as hasField,
  insert,
  integer,
  is_some_and as matchesValue,
  map as mapValue,
  map_or as mapOr,
  map_or_else as mapOrElse,
  object as isRecord,
  ok as success,
  parse as parseInteger,
  ptr_eq as ptrEq,
  reason as answerReason,
  retain,
  rsplit_once as rsplitOnce,
  sort_by_key as sortByKey,
  split_once as splitOnce,
  strip_prefix as stripPrefix,
  sum as kitSum,
  values,
} from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, appNowMs } from "../../kit/host";
import { ProfileOpen } from "../../kit/index";
import { GROUPS } from "./perms";
import { Picker as ScopePicker } from "../../kit/scope";
import { overwrites_answer, type Overwrite, type RoomAccess } from "../../kit/server";
import { discord_id, room_parts } from "../../kit/text";
import * as ui from "../../kit/ui";

export const ADMINISTRATOR = 3;
export const KEY = [1, 2, 3, 4, 5, 13, 28, 29, 30, 34, 41];
export const FRESH_MS = 60_000;
export const MOST = 250;
export const OPTIONS = 64;
export const PROFILES = 32;

export function bare(id: string) {
  return discord_id(id) ?? id.split(":").at(-1) ?? id;
}

export function same(a: string, b: string) {
  return a === b || bare(a) === bare(b);
}

/** Every permission bit the viewer names. */
export function everyBit() {
  return GROUPS.flatMap((item) => {
    const list = item[1];
    return list;
  }).reduce((all, item) => {
    const bit = item[0];
    return bitOr(all, 2 ** bit);
  }, 0);
}

export function bits(text: string) {
  return parseInteger(text.trim()) ?? 0;
}

/** `#rrggbb` for a role's colour. */
export function hex(colour: number) {
  return `#${format(colour & 0xff_ffff, "06x")}`;
}

export function parseDetails(details: Json) {
  const roles = (asArray(getField(details, "roles")) ?? [])
    .map((role) => {
      const identifier = asString(role?.id);
      if (identifier == null) return;
      return Object.assign(new Role(), {
        id: identifier,
        name: asString(role?.name) ?? "",
        colour: filterValue(
          mapValue(asUnsigned(role?.colour), (colour) => integer(colour)),
          (colour) => colour !== 0,
        ),
        icon: asString(role?.icon) ?? "",
        position: asInteger(role?.position) ?? 0,
        permissions: bits(asString(role?.permissions) ?? "0"),
      });
    })
    .filter((value) => value != null);
  return Object.assign(new Details(), {
    roles,
    owner: asString(getField(details, "owner")) || undefined,
    mine: bits(asString(getField(details, "permissions")) ?? "0"),
  });
}

export function strings(value: Json) {
  return (asArray(value) ?? []).map(asString).filter((value) => value != null);
}

export function parseMember(member: Json) {
  return mapValue(asString(getField(member, "id")), (id) =>
    Object.assign(new Member(), {
      id,
      name: asString(getField(member, "name")) ?? "",
      avatar: asString(getField(member, "avatar")) ?? "",
      role_ids: strings(getField(member, "roles")),
      role_names: [],
    }),
  );
}

/** The roles a member holds, highest first, with @everyone (the server's own id) last. By id when the member list gave them, else by name. */
export function held(roles: Role[], server: string, member: Member) {
  const found = roles
    .filter((role) => !same(role.id, server))
    .filter((role) => {
      if (member.role_ids.length === 0) return member.role_names.some((name) => name === role.name);
      return member.role_ids.some((id) => same(id, role.id));
    });
  sortByKey(found, (role) => -role.position);
  found.push(...roles.filter((role) => same(role.id, server)));
  return found;
}

/** True when the roles came from names (no ids) and a name fits two roles: Discord allows that, so the member may be credited with a role they lack. */
export function nameClash(roles: Role[], server: string, member: Member) {
  return (
    member.role_ids.length === 0 &&
    member.role_names.some(
      (name) => roles.filter((role) => !same(role.id, server) && role.name === name).length > 1,
    )
  );
}

/** What a member may do in a channel, as Discord works it out: Administrator holds everything; else @everyone's overwrite, then their roles' together, then their own. */
export function effective(
  base: number,
  server: string,
  ids: string[],
  person: string,
  overwrites: Overwrite[],
) {
  if (bitAnd(base, 2 ** ADMINISTRATOR) !== 0) return MAX;
  let nextBits = base;
  const everyone = overwrites.find((o) => o.isRole() && same(o.id, server));
  if (everyone != null) {
    nextBits = bitOr(bitRemove(nextBits, everyone.denyBits()), everyone.allowBits());
  }
  let [allow, deny] = [0, 0];
  for (const overwrite of overwrites.filter(
    (o) => o.isRole() && !same(o.id, server) && ids.some((id) => same(id, o.id)),
  )) {
    allow = bitOr(allow, overwrite.allowBits());
    deny = bitOr(deny, overwrite.denyBits());
  }
  nextBits = bitOr(bitRemove(nextBits, deny), allow);
  const own = overwrites.find((o) => !o.isRole() && same(o.id, person));
  if (own != null) {
    nextBits = bitOr(bitRemove(nextBits, own.denyBits()), own.allowBits());
  }
  return nextBits;
}

/** A set of bits as allowed (and everything else denied), as Discord's effective permissions read. */
export function allOrNone(entity: Entity, nextHeld: number) {
  entity.allow = bitAnd(nextHeld, everyBit());
  entity.deny = bitRemove(everyBit(), nextHeld);
}

/** Roles by position, highest first, @everyone last. */
export function roleEntities(roles: Role[], server: string) {
  const list = roles.filter((role) => !same(role.id, server));
  sortByKey(list, (role) => -role.position);
  list.push(...roles.filter((role) => same(role.id, server)));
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
  const all = [];
  const mine = Entity.create("mine", "You", "Mine");
  allOrNone(mine, details.mine);
  all.push(mine);
  all.push(...roleEntities(details.roles, server));
  return all;
}

/** A member's window: their combined permissions, the owner's, in the open channel, then each role they hold. */
export function userEntities(
  details: Details,
  server: string,
  member: Member,
  here: [string, Overwrite[]] | undefined,
  highestFirst: boolean,
) {
  const roles = held(details.roles, server, member);
  const base = roles.reduce((all, role) => bitOr(all, role.permissions), 0);
  const owner = matchesValue(details.owner, (owner) => same(owner, member.id));
  const credit = roles.slice();
  if (!highestFirst) {
    credit.reverse();
  }
  const by = credit.map((role) =>
    Object.assign(new Giver(), {
      name: same(role.id, server) ? "@everyone" : role.name,
      permissions: role.permissions,
      colour: role.colour,
    }),
  );
  const allOfIt = owner || bitAnd(base, 2 ** ADMINISTRATOR) !== 0;
  const combined: Entity = Entity.create("combined", "Effective permissions", "Effective");
  allOrNone(combined, allOfIt ? MAX : base);
  combined.by = by;
  combined.owner = owner;
  const all = [combined];
  if (here != null) {
    const [name, overwrites] = here;
    if (!owner) {
      const ids = roles.map((role) => role.id);
      const channel = Entity.create("here", `In #${name}`, "Here");
      allOrNone(channel, effective(base, server, ids, member.id, overwrites));
      all.push(channel);
    }
  }
  if (owner) {
    const crown = Entity.create("owner", "Server owner", "Owner");
    allOrNone(crown, MAX);
    crown.owner = true;
    all.push(crown);
  }
  all.push(...roles.map((role) => roleEntity(role, server)));
  return all;
}

/** A channel's window: what the account may do there, then each overwrite, roles highest first, then members. */
export function channelEntities(
  details: Details,
  server: string,
  mine: number,
  overwrites: Overwrite[],
  people: Record<string, [string, string]>,
) {
  const all = [];
  const you = Entity.create("mine", "You here", "Mine");
  allOrNone(you, mine);
  all.push(you);
  const roles = overwrites
    .filter((o) => o.isRole())
    .map((o) => [o, details.roles.find((role) => same(role.id, o.id))] as const);
  sortByKey(roles, ([o, role]) => [
    same(o.id, server),
    {
      variant: "Reverse",
      data: mapOr(role, 0, (nextRole) => nextRole.position),
    },
  ]);
  for (const [overwrite, role] of roles) {
    const name = same(overwrite.id, server)
      ? "@everyone"
      : mapOrElse(
          role,
          () => "Unknown role",
          (nextRole) => nextRole.name,
        );
    const entity: Entity = Entity.create(overwrite.id, name, "Role");
    entity.colour = role?.colour;
    entity.picture = role?.icon ?? "";
    entity.allow = overwrite.allowBits();
    entity.deny = overwrite.denyBits();
    all.push(entity);
  }
  for (const overwrite of overwrites.filter((o) => !o.isRole())) {
    const otherwiseValue = getField(people, bare(overwrite.id)) ?? ["Unknown member", ""];
    const [name, avatar] = otherwiseValue;
    const entity: Entity = Entity.create(overwrite.id, name, "Member");
    entity.picture = avatar;
    entity.allow = overwrite.allowBits();
    entity.deny = overwrite.denyBits();
    all.push(entity);
  }
  return all;
}

/** Whether a channel's overwrites change anything: none, or only an empty one for @everyone, is "no permission overrides" to BetterDiscord. */
export function hasOverwrites(overwrites: Overwrite[], server: string) {
  return overwrites.some(
    (o) => !(o.isRole() && same(o.id, server)) || o.allowBits() !== 0 || o.denyBits() !== 0,
  );
}

/** The dropdown's option for each entity, told apart when two share a name. */
export function labels(entities: Entity[]) {
  return entities.map((entity) => {
    const twins = entities.filter((other) => other.name === entity.name).length;
    if (twins > 1) return `${entity.name} (${bare(entity.id)})`;
    return entity.name;
  });
}

/** How many cells and rows a tree holds, as Yapfast counts toward its limit. */
export function count(tree: Json): number {
  if (isRecord(tree)) {
    return (
      Number(containsKey(tree, "kind") || containsKey(tree, "cells")) + kitSum(mapValue(values(tree), count))
    );
  } else if (Array.isArray(tree)) {
    return tree.map(count).reduce((sum, n) => sum + n, 0);
  } else {
    return 0;
  }
}

/** The rows of one entity's permissions, by Discord's groups. `by` puts the role that gives a permission at the row's end. Neutral rows show only when `neutral` is on; `find` narrows by title. */
export function permissionRows(entity: Entity, find: string, neutral: boolean, by: boolean) {
  const nextFind = find.trim().toLowerCase();
  const rows = [];
  for (const [group, list] of GROUPS) {
    const lines = [];
    for (const nextItem of list) {
      const bit = nextItem[0];
      const title = nextItem[1];
      const text = nextItem[2];
      if (nextFind.length !== 0 && !title.toLowerCase().includes(nextFind)) continue;
      const stateValue = entity.state(bit);
      if (stateValue === "Allowed" || stateValue === "Denied") {
        const allowed = entity.state(bit) === "Allowed";
        const cells = [
          ui.glyph(allowed ? "check" : "close", allowed ? "success" : "danger"),
          ui.tip(ui.text(title), text),
        ];
        if (by && allowed) {
          const givers = entity.grantedBy(bit);
          const first = givers?.[0];
          if (first != null) {
            cells.push(ui.at_end(ui.tip(ui.muted(first), `Granted by ${givers.join(", ")}`)));
          }
        }
        lines.push(ui.row(cells));
      } else if (stateValue === "Neutral" && neutral) {
        lines.push(ui.row([ui.tip(ui.muted(title), `${text} Not set here.`)]));
      }
    }
    if (!!lines?.length) {
      rows.push(ui.row([ui.caption(group)]));
      rows.push(...lines);
    }
  }
  return rows;
}

export function why(answer: Answer) {
  if (hasField(answer, "error")) {
    const message = answerReason(answer);
    return message;
  } else if (hasField(answer, "denied")) {
    const reason = answerReason(answer);
    return reason;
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
  static create(id: string, name: string, kind: string): Entity {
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
    if (bitAnd(this.allow, flag) !== 0) return "Allowed";
    if (bitAnd(this.deny, flag) !== 0) return "Denied";
    return "Neutral";
  }

  /** The roles (or the owner) that give a member `bit`, in order. */
  grantedBy(bit: number) {
    if (this.owner) return ["Server owner"];
    const flag = 2 ** bit;
    return this.by
      .filter(
        (giver) =>
          bitAnd(giver.permissions, flag) !== 0 || bitAnd(giver.permissions, 2 ** ADMINISTRATOR) !== 0,
      )
      .map((giver) => giver.name);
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
const host = new Host();
const picker = ScopePicker.defaults();
let started = false;

/** The open conversation: its id, name and server. */
let currentRoom: [string, string, string] | undefined = undefined;
let currentSerial = 0;
let currentView: View | undefined = undefined;

/** Servers' roles and when they were read. */
const cache: Record<string, [number, Details]> = Object.create(null);
const servers: Record<string, [string, string]> = Object.create(null);
const profiles: Profile[] = [];

function start() {
  if (started) return;
  started = true;
  host.load(manifest);
  host.read_all();
  picker.load(host);
  picker.refresh(host);
  page();
}

function call(method: string, payload: Json, tag: string) {
  const answer = host.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}

/** A server's roles: from the last read when a minute has not passed. */
function wantDetails(server: string) {
  const now = appNowMs();
  const stored = getField(cache, server);
  if (stored != null) {
    const [at, details] = stored;
    if (Math.max(0, now - at) < FRESH_MS) {
      const nextDetails = clone(details);
      haveDetails(server, nextDetails);
      return;
    }
  }
  call(
    "servers.details",
    {
      server,
    },
    `d:${server}`,
  );
}

function haveDetails(server: string, details: Details) {
  const nextView = currentView;
  if (nextView != null) {
    if (nextView.server === server) {
      nextView.details = {
        variant: "Done",
        data: clone(details),
      };
    }
  }
  draw();
  drawProfiles(server);
}

function open(target: View["target"], server: string, pick: string | undefined) {
  currentSerial += 1;
  const serial = currentSerial;
  const nextServer = bare(server);
  const header =
    target === "Server"
      ? (mapValue(getField(servers, nextServer), (item) => {
          const name = item[0];
          return name;
        }) ?? "")
      : "";
  currentView = Object.assign(new View(), {
    serial,
    server: nextServer,
    target: target,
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
  drawOpen();
  if (target === "Server") {
    if (!servers?.length) {
      call("servers.list", {}, "servers");
    }
  } else if (typeof target !== "string" && target?.variant === "Channel") {
    const room = target.data;
    call(
      "rooms.get",
      {
        room,
      },
      `r:${serial}`,
    );
    call(
      "rooms.overwrites",
      {
        room,
      },
      `a:${serial}`,
    );
  } else if (typeof target !== "string" && target?.variant === "User") {
    const person = target.data;
    call(
      "people.member",
      {
        server: nextServer,
        person,
      },
      `m:${serial}`,
    );
    if (host.boolean("channel_effective") && currentRoom && same(currentRoom[2], nextServer)) {
      const [room, name] = currentRoom;
      const nextView = currentView;
      if (nextView != null) {
        nextView.here_name = name;
      }
      call(
        "rooms.overwrites",
        {
          room,
        },
        `h:${serial}`,
      );
    }
  }
  wantDetails(nextServer);
}

/** The window's entities, or what it is waiting for or couldn't read. */
function visibleEntities(view: View) {
  if (view.details === "Waiting") return failure("");
  if (view.details.variant === "Failed")
    return failure("The server's roles couldn't be read: " + view.details.data);
  const nextDetails = view.details.data;
  {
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
        return failure(`The channel's overwrites couldn't be read: ${nextWhy}`);
      } else if (nextAccess === "Waiting") return failure("");
    } else if (typeof target !== "string" && target?.variant === "User") {
      const nextMember = view.member;
      if (typeof nextMember === "string" || nextMember?.variant !== "Done")
        return failure(
          mapValue(Loaded.failed(view.member), (nextWhy) => `Their roles couldn't be read: ${nextWhy}`) ?? "",
        );
      const member = nextMember.data;
      const access = Loaded.done(view.here);
      const here: [string, Overwrite[]] | undefined = access
        ? [view.here_name, access.overwrites]
        : undefined;
      return userEntities(
        nextDetails,
        view.server,
        member,
        here,
        host.string("permissions_sort_order") !== "lowest",
      );
    }
  }
}

function withTitle(view: View) {
  let name;
  const target = view.target;
  if (typeof target !== "string" && target?.variant === "User") {
    name = Loaded.done(view.member)?.name ?? "";
  } else {
    name = view.header;
  }
  if (!name?.length) return "Permissions";
  return `${name} permissions`;
}

function viewTree(view: View) {
  const rows = [ui.row([ui.title(withTitle(view))])];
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
  rows.push(ui.row([ui.muted(subtitle)]));
  const entry = [view.target, Loaded.done(view.member), Loaded.done(view.details)] as const;
  if (entry[0] !== "Server" && entry[0]?.variant === "User" && entry[1] != null && entry[2] != null) {
    const member = entry[1];
    const details = entry[2];
    if (nameClash(details.roles, view.server, member)) {
      rows.push(ui.row([ui.muted("Roles matched by name; two roles share a name.")]));
    }
  }
  const nextEntities = visibleEntities(view);
  if (failed(nextEntities)) {
    rows.push(
      ui.row([
        nextEntities.failure
          ? ui.empty_state("shield", "Couldn't read the permissions", nextEntities.failure)
          : ui.spinner("Reading the roles"),
      ]),
    );
    return ui.tree(rows);
  }
  if (!nextEntities?.length) {
    rows.push(
      ui.row([
        ui.empty_state("shield", "No permissions to display", "Nothing here allows or denies anything."),
      ]),
    );
    return ui.tree(rows);
  }
  const find = view.find.trim().toLowerCase();
  const shown = nextEntities.filter(
    (entity) => find.length === 0 || entity.name.toLowerCase().includes(find),
  );
  const chosen = andThen(view.pick, (pick) => shown.find((entity) => same(entity.id, pick))) ?? shown?.[0];
  if (nextEntities.length > 8 || find.length !== 0) {
    rows.push(ui.row([ui.input("find", "Search roles and members", view.find)]));
  }
  if (chosen == null) {
    rows.push(ui.row([ui.empty_state("search", "Nothing matches", "Try another name.")]));
    return ui.tree(rows);
  }
  const names = labels(shown);
  const picked = Math.max(
    0,
    shown.findIndex((entity) => ptrEq(entity, chosen)),
  );
  const options = shown.slice(0, OPTIONS).map((entity, index) => [names[index], entity.picture]);
  let value = clone(names[picked]);
  if (picked >= OPTIONS) {
    value =
      mapValue(options?.[0], (item) => {
        const name = item[0];
        return name;
      }) ?? "";
  }
  rows.push(ui.row([ui.fill(ui.picker_with_icons("pick", "Looking at", options, value))]));
  if (shown.length > OPTIONS) {
    rows.push(ui.row([ui.muted(`${shown.length - OPTIONS} more: search to narrow the list.`)]));
  }
  let head;
  const kind = chosen.kind;
  if ((kind === "Role" || kind === "Owner") && chosen.colour != null) {
    head = ui.swatch(hex(chosen.colour ?? 0), chosen.name);
  } else if (kind === "Role") {
    head = ui.icon_text("shield", chosen.name);
  } else if (kind === "Owner") {
    head = ui.icon_text("crown", chosen.name);
  } else if (kind === "Member") {
    head = ui.text(chosen.name);
  } else {
    head = ui.icon_text("shield", chosen.name);
  }
  const headRow = [head, ui.at_end(ui.plain_badge(Kind.word(chosen.kind), "muted"))];
  if (chosen.kind === "Role" || chosen.kind === "Member") {
    headRow.push(ui.at_end(ui.small(ui.secondary("copy", "Copy ID"))));
  }
  rows.push(ui.row(headRow));
  rows.push(
    ui.row([
      ui.input("pfind", "Search permissions", view.pfind),
      ui.switch_("neutral", "Show neutral permissions", "", host.boolean("show_neutral")),
    ]),
  );
  const neutral = host.boolean("show_neutral");
  let lines = permissionRows(chosen, view.pfind, neutral, true);
  let tree = ui.tree([...rows, ...lines]);
  if (count(tree) > MOST) {
    lines = permissionRows(chosen, view.pfind, neutral, false);
    tree = ui.tree([...rows, ...lines]);
  }
  if (!lines?.length) {
    rows.push(
      ui.row([
        ui.empty_state(
          "search",
          "No permissions to display",
          neutral
            ? "No permission matches."
            : "Nothing is allowed or denied here. Show neutral permissions lists the rest.",
        ),
      ]),
    );
    return ui.tree(rows);
  }
  if (count(tree) > MOST) {
    lines.splice(Math.max(Math.max(0, lines.length - (count(tree) - MOST)), 1));
    rows.push(...lines);
    rows.push(ui.row([ui.muted("More permissions match: search to narrow the list.")]));
    return ui.tree(rows);
  }
  return tree;
}

function drawOpen() {
  const nextView = currentView;
  if (nextView != null) {
    ui.dialog_about(nextView.server, viewTree(nextView));
  }
}

function draw() {
  const nextView = currentView;
  if (nextView != null) {
    ui.set_slot("dialog", viewTree(nextView));
  }
}

/** A profile opened: its section, once the server's roles and their membership are known. */
function profileOpened(opened: ProfileOpen) {
  const mapped = mapValue(opened.server, (server) => bare(server));
  if (mapped == null) {
    ui.clear_slot_for("profile.section", opened.person);
    return;
  }
  const server = mapped;
  const covered = picker.scope.covers(`discord:${server}:0`);
  if (!host.boolean("popouts") || !covered || (host.string("popout_where") === "full" && !opened.large)) {
    ui.clear_slot_for("profile.section", opened.person);
    return;
  }
  retain(profiles, (profile) => !same(profile.person, opened.person));
  profiles.push(
    Object.assign(new Profile(), {
      person: opened.person,
      server,
      member: "Waiting",
    }),
  );
  if (profiles.length > PROFILES) {
    const gone = profiles.shift();
    ui.clear_slot_for("profile.section", gone!.person);
  }
  const tag = `pm:${opened.person}`;
  call(
    "people.member",
    {
      server,
      person: opened.person,
    },
    tag,
  );
  wantDetails(server);
}

function profileTree(profile: Profile) {
  const details = cache[profile.server]?.[1];
  if (!details) return;
  const member = Loaded.done(profile.member);
  if (member == null) return;
  const roles = held(details.roles, profile.server, member);
  const owner = matchesValue(details.owner, (owner) => same(owner, member.id));
  const highest = host.string("permissions_sort_order") !== "lowest";
  const credit = roles.slice();
  if (!highest) {
    credit.reverse();
  }
  const keyOnly = host.string("popout_which") === "key";
  const chips = [];
  for (const item of GROUPS) {
    const list = item[1];
    for (const [bit, title] of list) {
      if (keyOnly && !KEY.includes(bit)) continue;
      const match = credit.find((role) => bitAnd(role.permissions, 2 ** bit) !== 0);
      if (match == null) continue;
      const role = match;
      const name = same(role.id, profile.server) ? "@everyone" : asString(role.name);
      const swatch = ui.tip(ui.swatch(mapValue(role.colour, hex) ?? "", title), `Granted by ${name}`);
      chips.push([role.position, swatch]);
    }
  }
  sortByKey(chips, (item) => {
    const position = item[0];
    return -position;
  });
  const cells = [];
  if (owner) {
    cells.push(
      ui.tip(
        ui.with_icon(ui.badge("Server owner", "warning"), "crown"),
        "Owns the server, which gives every permission",
      ),
    );
  }
  cells.push(...chips.map((item) => item[1]));
  if (!cells?.length) return;
  cells.splice(MOST - 10);
  return ui.tree([
    ui.row([ui.caption("Permissions")]),
    ui.row(cells),
    ui.row([ui.small(ui.secondary("details", "Details"))]),
  ]);
}

function drawProfile(profile: Profile) {
  const tree = profileTree(profile);
  if (tree != null) {
    ui.set_slot_for("profile.section", profile.person, tree);
  } else {
    ui.clear_slot_for("profile.section", profile.person);
  }
}

function drawProfiles(server: string) {
  for (const profile of profiles.filter((profile) => profile.server === server)) {
    drawProfile(profile);
  }
}

function redrawProfiles() {
  for (const profile of profiles) {
    drawProfile(profile);
  }
}

function handleReply(tag: string, answer: Answer) {
  if (picker.handleResults(tag, answer)) {
    page();
    return;
  }
  if (tag === "servers") {
    if (hasField(answer, "ok")) {
      const list = answer.ok;
      for (const server of asArray(list) ?? []) {
        const serverId = asString(server?.id);
        if (serverId != null) {
          const id = serverId;
          insert(servers, bare(id), [asString(server?.name) ?? "", asString(server?.icon) ?? ""]);
        }
      }
      if (currentView?.target === "Server") {
        const server = servers[currentView.server];
        if (server) currentView.header = server[0];
      }
      draw();
    }
    return;
  }
  {
    const server = stripPrefix(tag, "d:");
    if (server != null) {
      if (hasField(answer, "ok")) {
        const value = answer.ok;
        const details = parseDetails(value);
        insert(cache, server, [appNowMs(), clone(details)]);
        haveDetails(server, details);
      } else {
        const nextView = currentView;
        if (nextView != null) {
          if (nextView.server === server) {
            nextView.details = {
              variant: "Failed",
              data: why(answer),
            };
          }
        }
        draw();
      }
      return;
    }
  }
  {
    const person = stripPrefix(tag, "pm:");
    if (person != null) {
      let member;
      if (hasField(answer, "ok")) {
        const value = answer.ok;
        member = parseMember(value);
      } else {
        member = undefined;
      }
      const entry = member;
      if (entry != null) {
        const profile = profiles.find((profile) => profile.person === person);
        if (profile != null) {
          profile.member = {
            variant: "Done",
            data: entry,
          };
        }
        redrawProfiles();
      } else {
        const server = profiles.find((profile) => profile.person === person)?.server;
        if (server != null) {
          call(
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
    const person = stripPrefix(tag, "pp:");
    if (person != null) {
      if (hasField(answer, "ok")) {
        const value = answer.ok;
        const member = Object.assign(new Member(), {
          id: person,
          name: asString(getField(value, "name")) ?? "",
          avatar: "",
          role_ids: [],
          role_names: strings(getField(value, "role_names")),
        });
        const profile = profiles.find((profile) => profile.person === person);
        if (profile != null) {
          profile.member = {
            variant: "Done",
            data: member,
          };
        }
        redrawProfiles();
      }
      return;
    }
  }
  const parts = splitOnce(tag, ":");
  if (parts == null) return;
  const [kind, rest] = parts;
  const mapOrValue = mapOr(splitOnce(rest, ":"), [rest, ""], ([serial, id]) => [serial, id]);
  const [serial, id] = mapOrValue;
  if (parseInteger(serial) !== currentView?.serial) return;
  const server = currentView?.server ?? "";
  if (kind === "m") {
    let member;
    if (hasField(answer, "ok")) {
      const value = answer.ok;
      member = parseMember(value);
    } else {
      member = undefined;
    }
    const nextMember = member;
    if (nextMember != null) {
      const nextView = currentView;
      if (nextView != null) {
        nextView.member = {
          variant: "Done",
          data: nextMember,
        };
      }
    } else {
      let nextPerson;
      const mapped = currentView?.target;
      if (mapped != null && typeof mapped !== "string" && mapped?.variant === "User") {
        const person = getField(mapped, "data");
        nextPerson = person;
      } else {
        return;
      }
      call(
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
    const nextView = currentView;
    if (nextView != null) {
      const { target } = nextView;
      const id = typeof target !== "string" && target.variant === "User" ? target.data : "";
      nextView.member = hasField(answer, "ok")
        ? {
            variant: "Done",
            data: Object.assign(new Member(), {
              id,
              name: asString(getField(answer.ok, "name")) ?? "",
              role_names: strings(getField(answer.ok, "role_names")),
            }),
          }
        : {
            variant: "Failed",
            data: "they are not in the member list Yapfast has",
          };
    }
  } else if (kind === "r") {
    if (hasField(answer, "ok")) {
      const room = answer.ok;
      if (currentView) {
        const view = currentView;
        view.header = `#${asString(getField(room, "name")) ?? ""}`;
      }
    }
  } else if (kind === "a") {
    const access = overwrites_answer(answer);
    const people = access?.overwrites.filter((o: Overwrite) => !o.isRole()).map((o: Overwrite) => o.id) ?? [];
    if (access != null) {
      if (!hasOverwrites(access.overwrites, server)) {
        const name = currentView?.header ?? "";
        currentView = undefined;
        ui.clear_slot("dialog");
        ui.toast_icon(`${!name?.length ? "The channel" : name} has no permission overrides`, "shield");
        return;
      }
    }
    const nextView = currentView;
    if (nextView != null) {
      nextView.access =
        access != null
          ? {
              variant: "Done",
              data: access,
            }
          : {
              variant: "Failed",
              data: why(answer),
            };
    }
    for (const person of people) {
      call(
        "people.get",
        {
          person,
        },
        `w:${serial}:${bare(person)}`,
      );
    }
  } else if (kind === "h") {
    const nextView = currentView;
    if (nextView != null) {
      const access = overwrites_answer(answer);
      nextView.here =
        access != null
          ? {
              variant: "Done",
              data: access,
            }
          : {
              variant: "Failed",
              data: why(answer),
            };
    }
  } else if (kind === "w") {
    if (hasField(answer, "ok")) {
      const person = answer.ok;
      if (currentView) {
        const view = currentView;
        insert(view.people, id, [
          asString(getField(person, "name")) ?? "",
          asString(getField(person, "avatar")) ?? "",
        ]);
      }
    }
  } else {
    return;
  }
  draw();
}

function menu(action: string, target: string) {
  if (action === "user") {
    const saved = currentRoom;
    if (saved == null) {
      ui.toast_icon("Open a server's channel first", "shield");
      return;
    }
    const server = saved[2];
    open(
      {
        variant: "User",
        data: bare(target),
      },
      server,
      undefined,
    );
  } else if (action === "channel") {
    const roomPartsValue = room_parts(target);
    if (roomPartsValue == null) return;
    const server = roomPartsValue[0];
    open(
      {
        variant: "Channel",
        data: target,
      },
      server,
      undefined,
    );
  } else if (action === "server") {
    open("Server", bare(target), undefined);
  } else if (action === "role") {
    const parts = rsplitOnce(target, ":");
    if (parts?.[0]) open("Server", bare(parts[0]), bare(parts[1]));
    else if (currentRoom) open("Server", currentRoom[2], bare(target));
    else ui.toast_icon("Open a server's channel first", "shield");
  }
}

function close() {
  currentView = undefined;
}

function dialogInput(id: string, value: string) {
  const nextView = currentView;
  if (nextView == null) return;
  if (id === "find") {
    nextView.find = value;
  } else if (id === "pfind") {
    nextView.pfind = value;
  } else if (id === "neutral") {
    const on = value === "true";
    host.set("show_neutral", on);
  } else if (id === "pick") {
    const picked = selectedId(value);
    const openView = currentView;
    if (openView != null) {
      openView.pick = picked;
      openView.pfind = "";
    }
  } else if (id === "copy") {
    const pick = andThen(currentView, (activeView) => activeView.pick ?? firstId(activeView));
    if (pick != null) {
      const nextId = bare(pick);
      const answer = host.ask(
        "clipboard.write",
        {
          text: nextId,
        },
        "copy",
      );
      if (answer != null && hasField(answer, "ok")) {
        ui.toast_icon(`Copied the ID ${nextId}`, "copy");
      } else if (answer != null) {
        ui.toast(`Couldn't copy: ${why(answer)}`);
      }
    }
    return;
  } else {
    return;
  }
  draw();
}

/** The first entity of the window, which shows when none was picked. */
function firstId(view: View) {
  const entities = success(visibleEntities(view));
  if (!entities) return;
  const find = view.find.trim().toLowerCase();
  return entities.find((entity: Entity) => find.length === 0 || entity.name.toLowerCase().includes(find))?.id;
}

/** The entity a drop-down option names. */
function selectedId(option: string) {
  const view = currentView;
  if (view == null) return;
  const entities = success(visibleEntities(view));
  if (!entities) return;
  const find = view.find.trim().toLowerCase();
  const shown = entities.filter(
    (entity: Entity) => !find?.length || entity.name.toLowerCase().includes(find),
  );
  const names = labels(shown);
  return mapValue(foundIndex(names.findIndex((name) => name === option)), (at) => shown[at].id);
}

function page() {
  const rows = [
    ui.row([
      ui.muted(
        "See what a member, a channel or a server's roles may do. View permissions is on their menus; a member's profile can list it too. It reads what Yapfast already holds of the server, once when you open it.",
      ),
    ]),
  ];
  rows.push(...formSections(SECTIONS));
  rows.push(ui.row([ui.caption("Servers")]));
  rows.push(...picker.rows("Where profiles show permissions. A server counts for all its channels."));
  ui.set_slot("settings.page", ui.tree(rows));
}

function activate(): undefined {
  start();
}

function handleResults(ctx: Batch) {
  start();
  const answers = host.absorb(ctx);
  if (answers.touched()) {
    page();
    draw();
    redrawProfiles();
  }
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
}

function handleEvent(event: Event) {
  start();
  if (event.kind === "room_selected") {
    currentRoom = andThen(event.payload, (view): [string, string, string] | undefined => {
      const entry = [getField(view, "dm"), getField(view, "server")] as const;
      if (entry[0] === false && entry[1] != null) {
        const server = entry[1];
        return [getField(view, "id"), getField(view, "name"), bare(server)];
      } else {
        return;
      }
    });
  }
  const opened = ProfileOpen.of(event);
  if (opened != null) {
    profileOpened(opened);
  }
}

function handleInput(input: Input): undefined {
  start();
  if (input.kind === "menu") {
    const action = input.action;
    const target = input.target;
    menu(action, target);
  } else if (input.kind === "widget") {
    const slot = input.slot;
    const id = input.id;
    const value = input.value;
    const subject = input.subject;
    if (slot === "dialog") {
      dialogInput(id, value);
    } else if (slot === "profile.section" && id === "details") {
      const server = profiles.find((profile) => same(profile.person, subject))?.server;
      if (server != null) {
        open(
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
        picker.refresh(host);
        page();
      } else if (picker.handleInput(host, id, value) || picker.takeRedraw()) {
        page();
        redrawProfiles();
      }
    }
  } else if (input.kind === "dismissed" && input.slot === "dialog") {
    close();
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
  static done<T>(kind: LoadState<T>) {
    if (typeof kind !== "string" && kind?.variant === "Done") {
      const value = kind.data;
      return value;
    } else {
      return;
    }
  }
  static failed<T>(kind: LoadState<T>) {
    if (typeof kind !== "string" && kind?.variant === "Failed") {
      const nextWhy = kind.data;
      return nextWhy;
    } else {
      return;
    }
  }
}

register({
  activate,
  input: handleInput,
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});

function foundIndex(index: number) {
  return index < 0 ? undefined : index;
}
