import type { Overwrite } from "../../kit/server";
import type { Request } from "../../kit/request";
import { register, type Answer, type Batch, type Cell, type Event, type Json, post } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  MAX,
  and_then as andThen,
  as_array as asArray,
  as_bool as asBoolean,
  as_i64 as asInteger,
  as_str as asString,
  as_u64 as asUnsigned,
  bitAnd,
  bitOr,
  bitRemove,
  clamp,
  discord_snowflake_ms as discordSnowflakeMs,
  div_ceil as divCeil,
  div_euclid as floorDivide,
  filter as filterValue,
  format as dataFormat,
  get as getField,
  has as hasField,
  is_object as isObject,
  is_some_and as matchesValue,
  map as mapOptional,
  map_or as mapOr,
  parse as parseInteger,
  reason as answerReason,
  remove,
  retain,
  sort_by_key as sortByKey,
  split_once as splitOnce,
  strip_prefix as stripPrefix,
  to_string as stringify,
  zip,
} from "../../kit/helpers";
import { ASIDE } from "../../kit/beside";
import { formSections } from "../../kit/form";
import { Host, appNowMs, integerSetting } from "../../kit/host";
import {
  ban,
  end_timeout as moderateEndTimeout,
  kick,
  role as moderateRole,
  timeout as moderateTimeout,
} from "../../kit/moderate";
import { GROUPS } from "./perms";
import { refusal } from "../../kit/request";
import { Picker as ScopePicker, SERVERS_TAG } from "../../kit/scope";
import { overwrites as serverOverwrites, overwrites_answer } from "../../kit/server";
import { discord_id, room_parts, user_mention } from "../../kit/text";
import * as ui from "../../kit/ui";

export const KICK = 1;
export const BAN = 2;
export const ADMINISTRATOR = 3;
export const MANAGE_SERVER = 5;
export const MANAGE_NICKNAMES = 27;
export const MANAGE_ROLES = 28;
export const TIMEOUT = 40;
export const OPENS = [ADMINISTRATOR, MANAGE_SERVER, KICK, BAN, TIMEOUT, MANAGE_ROLES, MANAGE_NICKNAMES];
export const MOD_PERMISSIONS = [3, 1, 2, 5, 4, 28, 13, 30, 43, 33, 44, 40, 17, 53, 29, 34, 41];
export const ELEVATED = [1, 2, 3, 4, 5, 13, 28, 29, 30, 34, 41];
export const GREY = 0x99aab5;
export const DAY_MS = 86_400_000;

/** The bare id inside a Yapfast id such as `discord:123`. */
export function bare(id: string) {
  return discord_id(id) ?? id.slice(id.lastIndexOf(":") + 1);
}

/** Whether two ids (a server's, a role's, a person's) are the same one, in whatever form each was written. */
export function same(a: string | undefined, b: string | undefined) {
  return a != null && b != null && (a === b || bare(a) === bare(b));
}

/** Words for a markdown cell: the characters that would style them escaped. */
export function plain(words: string) {
  let out = "";
  for (const c of [...words]) {
    if ("\\`*_{}[]()#+-.!~<>|:@".includes(c)) {
      out += "\\";
    }
    out += c;
  }
  return out;
}

export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/** The calendar date of Unix milliseconds shifted by `offset_minutes`, as `format` writes it (`dmy_long`, `mdy_long`, `dmy_short`, `iso`). */
export function date(ms: number, offsetMinutes: number, format: string) {
  const days = floorDivide(Math.trunc(Math.trunc(ms) / 1000) + offsetMinutes * 60, 86_400);
  const z = days + 719_468;
  const era = floorDivide(z, 146_097);
  const doe = z - era * 146_097;
  const yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  const doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  const mp = Math.trunc((5 * doy + 2) / 153);
  const day = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  const year = yoe + era * 400 + Number(month <= 2);
  const name = MONTHS[Math.trunc(month - 1)];
  if (format === "mdy_long") return `${name} ${day}, ${year}`;
  if (format === "dmy_short") return `${day} ${name.slice(0, 3)} ${year}`;
  if (format === "iso") return `${year}-${dataFormat(month, "02")}-${dataFormat(day, "02")}`;
  return `${day} ${name} ${year}`;
}

/** When a Discord account was made, from its id, in Unix milliseconds. */
export function created(id: string) {
  return discordSnowflakeMs(bare(id)) ?? 0;
}

/** The time left of a timeout, as Discord counts it: `2h 3m 10s`. */
export function left(seconds: number) {
  const parts: [number, string][] = [
    [Math.trunc(seconds / 86_400), "d"],
    [Math.trunc(seconds / 3_600) % 24, "h"],
    [Math.trunc(seconds / 60) % 60, "m"],
    [seconds % 60, "s"],
  ];
  const first = parts.findIndex(([count]) => Number(count) > 0);
  return parts
    .slice(first < 0 ? 3 : first)
    .map(([count, unit]) => `${count}${unit}`)
    .join(" ");
}

/** How long ago, in the largest unit that fits: `3 days ago`. */
export function ago(ms: number) {
  const seconds = Math.trunc(ms / 1000);
  const [count, unit] =
    seconds >= 0 && seconds <= 59
      ? "just now"
      : seconds >= 60 && seconds <= 3599
        ? [Math.trunc(seconds / 60), "minute"]
        : seconds >= 3600 && seconds <= 86_399
          ? [Math.trunc(seconds / 3600), "hour"]
          : [Math.trunc(seconds / 86_400), "day"];
  return `${count} ${unit}${count === 1 ? "" : "s"} ago`;
}

/** The roles `servers.details` answered, highest first as it gives them. */
export function parseRoles(details: Json) {
  const roles: Role[] = [];
  for (const role of asArray(getField(details, "roles")) ?? []) {
    if (typeof role?.id !== "string") continue;
    roles.push({
      id: role.id,
      name: asString(role.name) ?? "",
      colour: asUnsigned(role.colour) || undefined,
      position: asInteger(role.position) ?? 0,
      permissions: bits(asString(role.permissions) ?? "0"),
      managed: role.managed === true,
    });
  }
  return roles;
}

/** `servers.details`' answer as the panel reads it. */
export function parseServer(details: Json) {
  return Object.assign(new Server(), {
    roles: parseRoles(details),
    owner: asString(getField(details, "owner")) || undefined,
    my_bits: bits(asString(getField(details, "permissions")) ?? "0"),
  });
}

/** A permission field, Discord's bit field as a decimal string. */
export function bits(text: string) {
  return parseInteger(text.trim()) ?? 0;
}

/** Whether a permission set may open Mod View. */
export function mayOpen(permissions: number) {
  return OPENS.some((bit) => bitAnd(permissions, 2 ** bit) !== 0);
}

/** The roles a member holds (by id; by name when the ids are not known), without @everyone, highest first. */
export function held(roles: Role[], server: string, ids: string[], names: string[]) {
  const found = roles
    .filter((role) => !same(role.id, server))
    .filter((role) => {
      if (ids.length === 0) return names.some((name) => name === role.name);
      return ids.some((id) => same(id, role.id));
    });
  sortByKey(found, (role) => -role.position);
  return found;
}

/** The permissions the roles hold together, @everyone's included. */
export function baseBits(roles: Role[], server: string, nextHeld: Role[]) {
  const everyone = mapOr(
    roles.find((role) => same(role.id, server)),
    0,
    (role) => role.permissions,
  );
  return nextHeld.reduce((base, role) => bitOr(base, role.permissions), everyone);
}

export function granted(roles: Role[], server: string, nextHeld: Role[], owner: boolean) {
  const everyone = roles.find((role) => same(role.id, server));
  const chain: [string, number][] = nextHeld.map((role) => [role.name, role.permissions]);
  chain.push(["@everyone", mapOr(everyone, 0, (role) => role.permissions)]);
  const base = chain.reduce((base, item) => {
    const nextBits = item[1];
    return bitOr(base, nextBits);
  }, 0);
  const all = owner || bitAnd(base, 2 ** ADMINISTRATOR) !== 0;
  return GROUPS.flatMap(([, list]) => list)
    .filter((item) => {
      const bit = item[0];
      return all || bitAnd(base, 2 ** bit) !== 0;
    })
    .map((item) => {
      const bit = item[0];
      return {
        bit,
        roles: chain
          .filter((nextItem) => {
            const nextBits = nextItem[1];
            return bitAnd(nextBits, 2 ** ADMINISTRATOR) !== 0 || bitAnd(nextBits, 2 ** bit) !== 0;
          })
          .map((nextItem) => nextItem[0]),
        owner,
      } satisfies Granted;
    });
}

/** A permission's group, title and description, by its bit. */
export function info(bit: number) {
  for (const [group, list] of GROUPS) {
    const permission = list.find(([id]) => id === bit);
    if (permission) return [group, permission[1], permission[2]];
  }
}

/** The highest role position among the roles with these ids (0 for none). */
export function top(roles: Role[], server: string, ids: string[], names: string[]) {
  return mapOr(held(roles, server, ids, names)[0], 0, (role) => role.position);
}

export function outranks(
  server: Server,
  me: string | undefined,
  myTop: number | undefined,
  theirTop: number,
  person: string,
) {
  const { owner } = server;
  if (owner != null && same(owner, person)) return false;
  if (owner != null && me != null && same(owner, me)) return true;
  if (myTop != null) return myTop > theirTop;
}

/** What the account's permissions and rank let it do to a member who isn't itself. `ranks`: [`outranks`]; `target_admin`: they hold Administrator. */
export function abilities(myBits: number, isMe: boolean, ranks: boolean | undefined, targetAdmin: boolean) {
  const has = (bit: number) => bitAnd(myBits, 2 ** bit) !== 0 || bitAnd(myBits, 2 ** ADMINISTRATOR) !== 0;
  const may = (bit: number) => !isMe && has(bit) && ranks !== false;
  return Object.assign(new Can(), {
    timeout: may(TIMEOUT) && !targetAdmin,
    kick: may(KICK),
    ban: may(BAN),
    roles: !isMe && has(MANAGE_ROLES) && ranks !== false,
  });
}

/** Whether the account may give or take this role: Manage Roles, a role of its own below the account's highest (the owner's is every one), nobody's by hand when it is managed. */
export function mayGrant(role: Role, server: Server, me: string | undefined, myTop: number | undefined) {
  const has =
    bitAnd(server.my_bits, 2 ** MANAGE_ROLES) !== 0 || bitAnd(server.my_bits, 2 ** ADMINISTRATOR) !== 0;
  if (!has || role.managed) return false;
  if (matchesValue(zip(server.owner, me), ([owner, nextMe]) => same(owner, nextMe))) return true;
  return matchesValue(myTop, (nextTop) => role.position < nextTop);
}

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

/** The permissions the channel changes for them: those it gives that their roles don't, and those it takes away (by bit, with whether it allows). */
export function channelChanges(base: number, nextEffective: number) {
  return GROUPS.flatMap(([, list]) => list)
    .map((item) => {
      const bit = item[0];
      const [had, has] = [bitAnd(base, 2 ** bit) !== 0, bitAnd(nextEffective, 2 ** bit) !== 0] as const;
      return had !== has ? ([bit, has] as const) : undefined;
    })
    .filter((value) => value != null);
}

export const TIMES = [60, 300, 600, 3600, 86_400, 604_800];
export const QUICK = ["60s", "5m", "10m", "1h", "1d", "1w"];
export const BAN_HISTORY = [0, 3600, 6 * 3600, 12 * 3600, 24 * 3600, 3 * 86_400, 7 * 86_400];

/** A timeout's length in words: "60 seconds", "1 hour", "1 week". */
export function span(seconds: number) {
  const units: [number, string][] = [
    [604800, "week"],
    [86400, "day"],
    [3600, "hour"],
    [60, "minute"],
  ];
  const [size, unit] = units.find(([size]) => seconds % size === 0 && (size !== 60 || seconds > 60)) ?? [
    1,
    "second",
  ];
  const count = seconds / size;
  return `${count} ${unit}${count === 1 ? "" : "s"}`;
}

/** A ban's message history in words, as Discord's client has it. */
export function history(seconds: number) {
  const durationHours = Math.trunc(seconds / 3600);
  if (durationHours === 0) return "Don't delete any";
  if (durationHours === 1) return "The last hour";
  if (durationHours <= 24) {
    const hours = durationHours;
    return `The last ${hours} hours`;
  } else {
    const hours = durationHours;
    return `The last ${Math.trunc(hours / 24)} days`;
  }
}

/** A dialog's words: title, text, heading over its choices, confirm button. */
export function prompt(ask: string, name: string) {
  const who = plain(name ?? "");
  if (ask === "Timeout")
    return [
      `Time out ${name}`,
      `Until it ends, ${who} can read the server but can't send messages, react, or join voice. The reason goes in the server's audit log.`,
      "DURATION",
      "Time out",
    ];
  if (ask === "Kick")
    return [
      `Kick ${name}?`,
      `${who} can join again with a new invite. The reason goes in the server's audit log.`,
      "",
      "Kick",
    ];
  if (ask === "Ban")
    return [
      `Ban ${name}?`,
      `${who} can't join again until unbanned. The reason goes in the server's audit log.`,
      "DELETE THEIR MESSAGES FROM",
      "Ban",
    ];
}

/** Pictures and videos together, the way Discord's media tab counts them. */

type Count =
  | "Waiting"
  | "Indexing"
  | { variant: "Failed"; data: string }
  | { variant: "Total"; data: number };

export function media(images: Count, videos: Count): Count {
  if (typeof images === "object" && images.variant === "Failed") return images;
  if (typeof videos === "object" && videos.variant === "Failed") return videos;
  if (images === "Indexing" || videos === "Indexing") return "Indexing";
  if (images === "Waiting" || videos === "Waiting") return "Waiting";
  return { variant: "Total", data: images.data + videos.data };
}

export const SEARCHES = ["", " has:link", " has:image", " has:video"];
export const SECTIONS = [
  ["Where it shows", ["menu_row", "only_mods"]],
  ["Moderating", ["actions", "quick_timeouts", "role_edits"]],
  [
    "What the panel shows",
    [
      "signals",
      "new_account_days",
      "timeout",
      "live_timeout",
      "activity",
      "mod_permissions",
      "all_permissions",
      "channel_access",
      "roles",
      "account",
    ],
  ],
  ["Dates", ["date_format"]],
];

/** Which of the timeout dialog's choices `words` is. */
export function timeIndex(words: string) {
  return Math.max(
    0,
    TIMES.findIndex((seconds) => span(seconds) === words),
  );
}

/** Which of the ban dialog's choices `words` is. */
export function historyIndex(words: string) {
  return Math.max(
    0,
    BAN_HISTORY.findIndex((seconds) => history(seconds) === words),
  );
}

/** A line of the panel: its icon and words, and what it says at its end. */
export function line(icon: string, words: string, value: Json, tone: string | undefined) {
  const label = ui.icon_text(icon, words);
  return ui.row([tone != null ? ui.toned(label, tone) : label, ui.at_end(value)]);
}

export function returnCell(words: string, why: string) {
  return ui.tip(ui.muted(words), why);
}

/** How a count reads at the end of its line. */
export function countCell(count: Count) {
  if (count === "Waiting") return ui.muted("…");
  if (typeof count !== "string" && count?.variant === "Total") {
    const total = count.data;
    return ui.muted(stringify(total));
  } else if (count === "Indexing") {
    return ui.tip(
      ui.muted("Indexing"),
      "Discord is still indexing this server's messages. Refresh in a while.",
    );
  } else if (typeof count !== "string" && count?.variant === "Failed") {
    const why = count.data;
    return ui.tip(ui.muted("?"), why);
  }
}

export class Role {
  id = "";
  name = "";
  colour: number | undefined = undefined;
  position = 0;
  permissions = 0;

  /** An integration's or booster's role, which nobody gives or takes by hand. */
  managed = false;
}

export class Server {
  roles: Role[] = [];
  owner: string | undefined = undefined;

  /** The account's permissions there (every bit for the owner or an administrator). */
  my_bits = 0;
}

export interface Granted {
  bit: number;

  /** Highest role first, @everyone last. */
  roles: string[];

  /** They own the server, which gives every permission. */
  owner: boolean;
}

export class Can {
  timeout = false;
  kick = false;
  ban = false;
  roles = false;
}

export interface MemberInfo {
  name: string;
  avatar: string | undefined;
  role_ids: string[];
  timed_out_until: number | undefined;
}

export interface ProfileInfo {
  name: string;
  username: string;
  created_ms: number;
  joined_ms: number | undefined;
  role_names: string[];
}

export interface Room {
  id: string;
  server: string;
  name: string;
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
  person = "";
  member: LoadState<MemberInfo> = "Waiting";
  profile: LoadState<ProfileInfo> = "Waiting";
  details: LoadState<Server> = "Waiting";
  counts: Count[] = [];

  /** Links and Media were asked for (the Count button was pressed). */
  counted = false;

  /** The searches still to ask, by index in [`SEARCHES`]; one at a time. */
  queue: number[] = [];
  asking: number | undefined = undefined;
  panel = "Info";

  /** The account's own role ids and names there, to tell who outranks whom. */
  my_role_ids: string[] = [];
  my_role_names: string[] = [];
  my_roles_known = false;

  /** What this panel changed itself, shown at once: a timeout's end (inner `undefined` is "ended"), and roles given or taken by id. */
  timeout: number | undefined = undefined;
  given: string[] = [];
  taken: string[] = [];

  /** The channel's overwrites, read when All Granted Permissions opens. */
  access?: LoadState<Overwrite[]>;
  access_room: Room | undefined = undefined;
}

export interface Dialog {
  ask: string;
  reason: string;
  choice: string;
}

export interface Pending {
  done: string;
  person: string;
  close: boolean;
  until: number | undefined;
  role: [string, boolean] | undefined;
}

const host = new Host();
const picker = ScopePicker.defaults();
let started = false;
let currentOffsetMinutes = 0;
let currentMe: string | undefined = undefined;

/** The open conversation, as `room_selected` said: its id, server and name (none in a DM). */
let currentRoom: Room | undefined = undefined;

/** The account's permissions in a server, by server id, as read. */
const account: Record<string, number> = Object.create(null);

/** Whether the person-menu row is drawn now. */
let rowShown = false;
let currentView: View | undefined = undefined;
let currentDialog: Dialog | undefined = undefined;
const currentPending: Record<string, Pending> = Object.create(null);
let currentSerial = 0;
let ticking = false;

function start() {
  if (started) return;
  started = true;
  host.load(manifest);
  host.read_all();
  picker.load(host);
  const reply = host.ask("app.locale", {}, "locale");
  if (reply != null && hasField(reply, "ok")) {
    const locale = reply.ok;
    currentOffsetMinutes = asInteger(getField(locale, "utc_offset_minutes")) ?? 0;
  }
  picker.refresh(host);
  getPage();
  checkRow();
}

/** Asks, and handles an answer that came at once. */
function call(method: string, payload: Json, tag: string) {
  const answer = host.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}

/** Works out whether the open conversation's server shows the row. */
function checkRow() {
  if (!host.boolean("menu_row")) {
    setRow(false);
    return;
  }
  if (currentRoom != null) {
    call("servers.list", {}, "perms");
  } else {
    setRow(false);
  }
}

function setRow(shown: boolean) {
  if (shown) {
    ui.set_slot("menu.user", ui.tree([ui.row([ui.menu_button("open", "Open in Mod View", "shield")])]));
  } else if (rowShown) {
    ui.clear_slot("menu.user");
  }
  rowShown = shown;
}

/** The row's decision for the server `room` is in, from the account's permissions there. */
function decide() {
  const room = currentRoom;
  if (room == null) {
    setRow(false);
    return;
  }
  const permissions = account[bare(room.server)];
  const allowed = picker.scope.covers(room.id);
  const may = !host.boolean("only_mods") || matchesValue(permissions, mayOpen);
  setRow(allowed && may);
}

function open(person: string) {
  currentSerial += 1;
  currentView = undefined;
  currentDialog = undefined;
  ui.clear_slot("dialog");
  begin(currentSerial, person);
}

/** The conversation is known: opens the panel on `person` in its server. */
function begin(serial: number, person: string) {
  const room = currentRoom;
  if (room == null) {
    ui.toast_icon("Open a channel of a server first", "shield");
    return;
  }
  const server = room.server;
  if (host.boolean("only_mods") && matchesValue(account[bare(server)], (nextBits) => !mayOpen(nextBits))) {
    ui.toast_icon("Mod View needs a moderation permission in this server", "shield");
    return;
  }
  currentView = Object.assign(new View(), {
    serial,
    server,
    person,
    member: "Waiting",
    profile: "Waiting",
    details: "Waiting",
    counts: ["Waiting", "Waiting", "Waiting", "Waiting"],
    counted: false,
    queue: [],
    asking: undefined,
    panel: "Info",
    my_role_ids: [],
    my_role_names: [],
    my_roles_known: false,
    timeout: undefined,
    given: [],
    taken: [],
    access: undefined,
    access_room: undefined,
  });
  draw();
  call(
    "people.member",
    {
      server,
      person,
    },
    `member:${serial}`,
  );
  call(
    "people.profile",
    {
      person,
      server,
    },
    `profile:${serial}`,
  );
  call(
    "servers.details",
    {
      server,
    },
    `details:${serial}`,
  );
  if (currentMe == null) {
    call("account.me", {}, "me");
  }
  const me = currentMe;
  if (me != null) {
    call(
      "people.member",
      {
        server,
        person: me,
      },
      `mine:${serial}`,
    );
  }
  if (host.boolean("activity")) {
    const nextView = currentView;
    if (nextView != null) {
      nextView.queue = [0];
    }
    nextSearch();
  }
}

/** Asks the next count of the panel, when none is out. */
function nextSearch() {
  while (true) {
    const nextView = currentView;
    if (nextView == null) return;
    if (nextView.asking != null) return;
    const index = nextView.queue.pop();
    if (index == null) return;
    nextView.asking = index;
    const [serial, place, who] = [nextView.serial, bare(nextView.server), bare(nextView.person)] as const;
    const tag = `search:${serial}:${index}`;
    const payload = {
      place,
      query: `from:${who}${SEARCHES[index]}`,
      offset: 0,
    };
    const answer = host.ask("messages.search", payload, tag);
    if (answer != null) {
      handleReply(tag, answer);
    } else return;
  }
}

function refresh() {
  const nextView = currentView;
  if (nextView == null) return;
  const person = nextView.person;
  open(person);
}

function handleReply(tag: string, answer: Answer) {
  const words = (nextAnswer: Answer) => {
    if (nextAnswer === "unsupported") return "This Yapfast can't do that yet.";
    if (hasField(nextAnswer, "error")) {
      const message = answerReason(nextAnswer);
      return message;
    } else if (hasField(nextAnswer, "denied")) {
      const reason = answerReason(nextAnswer);
      return reason;
    } else {
      return `${dataFormat(nextAnswer, "?")}`;
    }
  };
  if (tag === "locale") {
    if (hasField(answer, "ok")) {
      const locale = answer.ok;
      currentOffsetMinutes = asInteger(getField(locale, "utc_offset_minutes")) ?? 0;
    }
    return;
  }
  if (tag === "me") {
    if (hasField(answer, "ok")) {
      const me = answer.ok;
      currentMe = asString(getField(me, "id")) || undefined;
      const entry = [currentMe, currentView] as const;
      if (entry[0] != null && entry[1] != null) {
        const [nextMe, view] = entry;
        const [server, serial] = [view.server, view.serial] as const;
        call(
          "people.member",
          {
            server,
            person: nextMe,
          },
          `mine:${serial}`,
        );
      }
    }
    return;
  }
  if (tag === "perms") {
    if (hasField(answer, "ok") && Array.isArray(answer.ok)) {
      const servers = answer.ok;
      for (const server of servers) {
        if (!server || typeof server !== "object" || Array.isArray(server)) continue;
        const serverId = asString(server?.id);
        if (serverId != null) {
          const id = serverId;
          account[bare(id)] = bits(asString(server?.permissions) ?? "0");
        }
      }
    }
    decide();
    return;
  }
  if (tag === SERVERS_TAG) {
    if (picker.serversAnswered(answer)) {
      getPage();
    }
    return;
  }
  {
    const rest = stripPrefix(tag, "mod:");
    if (rest != null) {
      const number = parseInteger(rest);
      if (number != null) {
        moderated(number, answer);
      }
      return;
    }
  }
  const parts = splitOnce(tag, ":");
  if (parts == null) return;
  const [kind, rest] = parts;
  const [serial, extra] = splitOnce(rest, ":") ?? [rest, undefined];
  const requestId = parseInteger(serial);
  const view = currentView;
  if (!view || requestId == null || view.serial !== requestId) return;
  if (kind === "member") {
    if (hasField(answer, "ok") && isObject(answer.ok)) {
      const member = answer.ok;
      view.member = {
        variant: "Done",
        data: {
          name: asString(getField(member, "display_name")) ?? asString(getField(member, "name")) ?? "",
          avatar: asString(getField(member, "avatar")) || undefined,
          role_ids: (asArray(getField(member, "roles")) ?? [])
            .map((role) => asString(role))
            .filter((value) => value != null),
          timed_out_until: asUnsigned(getField(member, "timed_out_until")),
        } satisfies MemberInfo,
      };
    } else if (hasField(answer, "ok")) {
      view.member = {
        variant: "Failed",
        data: "They are not in the member list Yapfast holds.",
      };
    } else {
      view.member = {
        variant: "Failed",
        data: words(answer),
      };
    }
  } else if (kind === "mine") {
    if (hasField(answer, "ok") && isObject(answer.ok)) {
      const member = answer.ok;
      view.my_role_ids = (asArray(getField(member, "roles")) ?? [])
        .map((role) => asString(role))
        .filter((value) => value != null);
      view.my_roles_known = true;
    } else {
      const me = currentMe;
      if (me != null) {
        const server = view.server;
        call(
          "people.profile",
          {
            person: me,
            server,
          },
          `myprofile:${requestId}`,
        );
      }
      return;
    }
  } else if (kind === "myprofile") {
    if (hasField(answer, "ok")) {
      const profile = answer.ok;
      view.my_role_names = (asArray(getField(profile, "role_names")) ?? [])
        .map((role) => asString(role))
        .filter((value) => value != null);
      view.my_roles_known = true;
    }
  } else if (kind === "profile") {
    if (hasField(answer, "ok")) {
      const profile = answer.ok;
      view.profile = {
        variant: "Done",
        data: {
          name: asString(getField(profile, "name")) ?? "",
          username: asString(getField(profile, "username")) ?? "",
          created_ms: asUnsigned(getField(profile, "created_ms")) ?? 0,
          joined_ms: filterValue(asUnsigned(getField(profile, "joined_ms")), (joined) => joined !== 0),
          role_names: (asArray(getField(profile, "role_names")) ?? [])
            .map((role) => asString(role))
            .filter((value) => value != null),
        } satisfies ProfileInfo,
      };
    } else {
      view.profile = {
        variant: "Failed",
        data: words(answer),
      };
    }
  } else if (kind === "details") {
    if (hasField(answer, "ok")) {
      const details = answer.ok;
      view.details = {
        variant: "Done",
        data: parseServer(details),
      };
    } else {
      view.details = {
        variant: "Failed",
        data: words(answer),
      };
    }
  } else if (kind === "access") {
    const access = overwrites_answer(answer);
    if (access != null) {
      view.access = {
        variant: "Done",
        data: access.overwrites,
      };
    } else
      view.access = {
        variant: "Failed",
        data: words(answer),
      };
  } else if (kind === "search") {
    const matchingIndex = filterValue(parseInteger(extra ?? ""), (index) => index < SEARCHES.length);
    if (matchingIndex == null) return;
    const index = matchingIndex;
    if (view.asking === index) {
      view.asking = undefined;
    }
    if (
      hasField(answer, "ok") &&
      (asBoolean(getField(answer.ok, "indexing")) ?? false) &&
      (asUnsigned(getField(answer.ok, "total")) ?? 0) === 0
    ) {
      view.counts[index] = "Indexing";
    } else if (hasField(answer, "ok")) {
      const page = answer.ok;
      view.counts[index] = {
        variant: "Total",
        data: asUnsigned(getField(page, "total")) ?? 0,
      };
    } else {
      view.counts[index] = {
        variant: "Failed",
        data: words(answer),
      };
    }
  } else {
    return;
  }
  syncTimer();
  draw();
  if (kind === "search") {
    nextSearch();
  }
}

/** Asks Discord to moderate the member; `done` is what a success says. */
function moderate(request: Request, pending: Pending) {
  currentSerial += 1;
  const number = currentSerial;
  currentPending[number] = pending;
  const answer = request.ask(host, `mod:${number}`);
  if (answer != null) {
    moderated(number, answer);
  }
}

/** Discord answered a moderation: its own sentence when it refused. */
function moderated(number: number, answer: Answer) {
  const pending = remove(currentPending, number);
  if (pending == null) return;
  const why = refusal(answer);
  if (why != null) {
    const nextWhy = !why.trim()?.length ? "Discord refused." : why;
    ui.toast_icon(nextWhy, "shield");
    return;
  }
  ui.toast_icon(pending.done, "check");
  if (pending.close) {
    if (matchesValue(currentView, (view) => same(view.person, pending.person))) {
      close();
      ui.clear_slot("aside");
    }
    return;
  }
  const nextView = currentView;
  if (nextView != null) {
    const nextUntil = pending.until;
    if (nextUntil != null) {
      nextView.timeout = nextUntil;
    }
    const nextRole = pending.role;
    if (nextRole != null) {
      const [role, add] = nextRole;
      retain(nextView.given, (id) => id !== role);
      retain(nextView.taken, (id) => id !== role);
      if (add) {
        nextView.given.push(role);
      } else {
        nextView.taken.push(role);
      }
    }
  }
  syncTimer();
  draw();
}

/** The confirmed dialog: the call it makes. */
function getConfirm() {
  const dialog = currentDialog;
  currentDialog = undefined;
  if (dialog == null) return;
  ui.clear_slot("dialog");
  const nextView = currentView;
  if (nextView == null) return;
  const [server, person] = [nextView.server, nextView.person] as const;
  const name = whoName();
  const ask = dialog.ask;
  if (ask === "Kick") {
    const request = kick(server, person).withReason(dialog.reason).request();
    moderate(request, {
      person,
      done: `Kicked ${name}`,
      close: true,
      until: undefined,
      role: undefined,
    } satisfies Pending);
  } else if (ask === "Ban") {
    const at = historyIndex(dialog.choice);
    const request = ban(server, person).deleteSeconds(BAN_HISTORY[at]).withReason(dialog.reason).request();
    moderate(request, {
      person,
      done: `Banned ${name}`,
      close: true,
      until: undefined,
      role: undefined,
    } satisfies Pending);
  } else if (ask === "Timeout") {
    const seconds = TIMES[timeIndex(dialog.choice)];
    timeout(seconds, dialog.reason);
  }
}

/** Times them out for `seconds` (Discord counts minutes). */
function timeout(seconds: number, reason: string) {
  const nextView = currentView;
  if (nextView == null) return;
  const [server, person] = [nextView.server, nextView.person] as const;
  const name = whoName();
  const request = moderateTimeout(server, person, divCeil(seconds, 60)).withReason(reason).request();
  const until = appNowMs() + Number(seconds) * 1000;
  moderate(request, {
    person,
    done: `Timed out ${name} for ${span(seconds)}`,
    close: false,
    until,
    role: undefined,
  } satisfies Pending);
}

function endTimeout() {
  const nextView = currentView;
  if (nextView == null) return;
  const [server, person] = [nextView.server, nextView.person] as const;
  const name = whoName();
  const request = moderateEndTimeout(server, person).request();
  moderate(request, {
    person,
    done: `Removed ${name}'s timeout`,
    close: false,
    until: 0,
    role: undefined,
  } satisfies Pending);
}

function getRole(role: string, add: boolean) {
  const nextView = currentView;
  if (nextView == null) return;
  const [server, person] = [nextView.server, nextView.person] as const;
  const name = whoName();
  let words;
  const nextDetails = nextView.details;
  if (typeof nextDetails !== "string" && nextDetails?.variant === "Done") {
    const details = nextDetails.data;
    words = details.roles.find((r) => same(r.id, role))?.name ?? "the role";
  } else {
    words = "the role";
  }
  const request = moderateRole(server, person, role, add).request();
  const done = add ? `Gave ${name} ${words}` : `Took ${words} from ${name}`;
  moderate(request, {
    person,
    done,
    close: false,
    until: undefined,
    role: [role, add],
  } satisfies Pending);
}

function whoName() {
  const nextView = currentView;
  if (nextView != null) {
    return getWho(nextView)[0];
  } else return "";
}

/** The member's timeout end, while it is still ahead. */
function timedOut(now: number) {
  const view = currentView;
  if (view == null) return;
  {
    const until = view.timeout;
    if (until != null) return filterValue(until, (nextUntil) => nextUntil > now);
  }
  const nextMember = view.member;
  if (typeof nextMember !== "string" && nextMember?.variant === "Done") {
    const member = nextMember.data;
    return filterValue(member.timed_out_until, (until) => until > now);
  } else {
    return;
  }
}

/** Starts or stops the one-second timer: only while the panel is open on a timed-out member and the person chose to count down. */
function syncTimer() {
  const wants = host.boolean("timeout") && host.boolean("live_timeout") && timedOut(appNowMs()) != null;
  if (wants && !ticking) {
    post("timers.every", {
      tag: "tick",
      interval_ms: 1000,
    });
    ticking = true;
  } else if (!wants && ticking) {
    post("timers.cancel", {
      tag: "tick",
    });
    ticking = false;
  }
}

function close() {
  currentView = undefined;
  currentDialog = undefined;
  ui.clear_slot("dialog");
  syncTimer();
}

function draw() {
  const nextView = currentView;
  if (nextView == null) return;
  let tree;
  const panel = nextView.panel;
  if (panel === "Info") {
    tree = getInfo(nextView);
  } else if (panel === "Permissions") {
    tree = getPermissions(nextView);
  }
  ui.set_slot(ASIDE, tree);
}

/** Who the member is: the name Yapfast shows, their username, their avatar. */
function getWho(view: View) {
  let name = "";
  let avatar: string | undefined;
  const nextMember = view.member;
  if (typeof nextMember !== "string" && nextMember?.variant === "Done") {
    const member = nextMember.data;
    name = member.name;
    avatar = member.avatar;
  }
  let [username, profileName] = ["", ""];
  const nextProfile = view.profile;
  if (typeof nextProfile !== "string" && nextProfile?.variant === "Done") {
    const profile = nextProfile.data;
    username = profile.username;
    profileName = profile.name;
  }
  if (name.length === 0) {
    name = profileName.length === 0 ? bare(view.person) : profileName;
  }
  return [name, username, avatar];
}

/** Their role ids and names, from the member list and the profile, with what this panel gave or took since. */
function theirRoles(view: View) {
  let ids: string[];
  const nextMember = view.member;
  if (typeof nextMember !== "string" && nextMember?.variant === "Done") {
    const member = nextMember.data;
    ids = member.role_ids.slice();
  } else {
    ids = [];
  }
  let names: string[];
  const nextProfile = view.profile;
  if (typeof nextProfile !== "string" && nextProfile?.variant === "Done") {
    const profile = nextProfile.data;
    names = profile.role_names.slice();
  } else {
    names = [];
  }
  if (view.given.length !== 0 || view.taken.length !== 0) {
    if (!ids?.length) {
      const nextDetails = view.details;
      if (typeof nextDetails !== "string" && nextDetails?.variant === "Done") {
        const details = nextDetails.data;
        ids = held(details.roles, view.server, [], names).map((role) => role.id);
      }
    }
    retain(ids, (id) => !view.taken.some((taken) => same(taken, id)));
    for (const role of view.given) {
      if (!ids.some((id) => same(id, role))) {
        ids.push(role);
      }
    }
  }
  return [ids, names];
}

/** Their roles, highest first, from the server's roles. */
function heldRoles(view: View, roles: Role[]) {
  const [ids, names] = theirRoles(view);
  return held(roles, view.server, ids, names);
}

/** What the account may do to them, from the server's roles and owner. */
function getCan(view: View) {
  const details = view.details;
  if (typeof details === "string" || details?.variant !== "Done") return [new Can(), undefined];
  const server = details.data;
  const nextHeld = heldRoles(view, server.roles);
  const isMe = matchesValue(currentMe, (me) => same(me, view.person));
  const theirTop = mapOr(nextHeld[0], 0, (role) => role.position);
  const myTop = getMyTop(view, server);
  const ranks = outranks(server, currentMe, myTop, theirTop, view.person);
  const admin = nextHeld.some((role) => bitAnd(role.permissions, 2 ** ADMINISTRATOR) !== 0);
  return [abilities(server.my_bits, isMe, ranks, admin), myTop];
}

/** The account's highest role position, when its roles are known. */
function getMyTop(view: View, server: Server) {
  if (!view.my_roles_known) return;
  return top(server.roles, view.server, view.my_role_ids, view.my_role_names);
}

function getInfo(view: View) {
  const now = appNowMs();
  const format = host.string("date_format");
  const [name, username, avatar] = getWho(view);
  let createdMs;
  const nextProfile = view.profile;
  if (
    typeof nextProfile !== "string" &&
    nextProfile?.variant === "Done" &&
    nextProfile.data.created_ms !== 0
  ) {
    const profile = nextProfile.data;
    createdMs = profile.created_ms;
  } else {
    createdMs = created(view.person);
  }
  const [can, myTop] = getCan(view);
  const acting = host.boolean("actions");
  const rows = [ui.row([ui.title("Mod View")])];
  const face = ui.image(avatar ?? "", name);
  face.round = true;
  face.width = 80;
  face.height = 80;
  const centre = (cells: Cell[]) => {
    const row = ui.row(cells);
    row.center = true;
    return row;
  };
  rows.push(centre([face]));
  rows.push(centre([ui.title(name)]));
  if ((username?.length ?? 0) > 0) {
    rows.push(centre([ui.muted(plain(username ?? ""))]));
  }
  const buttons = [ui.secondary("profile", "Profile")];
  if (acting && can.kick) {
    buttons.push(ui.danger("kick", "Kick"));
  }
  if (acting && can.ban) {
    buttons.push(ui.danger("ban", "Ban"));
  }
  rows.push(centre(buttons));
  rows.push(
    centre([
      ui.icon_button("copy_id", "id", "Copy ID"),
      ui.icon_button("copy_mention", "copy", "Copy mention"),
      ui.icon_button("refresh", "refresh", "Refresh"),
    ]),
  );
  const timed = timedOut(now);
  if (host.boolean("timeout") && timed != null) {
    const seconds = Math.trunc(Math.max(0, timed - now) / 1000);
    const words = seconds === 0 ? "Timed Out · ending" : `Timed Out · ${left(seconds)} left`;
    const cells = [ui.toned(ui.icon_text("clock", words), "danger")];
    if (acting && can.timeout) {
      cells.push(ui.at_end(ui.secondary("end_timeout", "Remove")));
    }
    rows.push(ui.row(cells));
  } else {
    if (host.boolean("timeout") && typeof view.member === "object" && view.member?.variant === "Failed") {
      const why = view.member.data;
      rows.push(ui.row([ui.tip(ui.icon_muted("clock", "Their timeout couldn't be read"), why)]));
    }
  }
  if (acting && can.timeout && timed == null) {
    rows.push(ui.row([ui.secondary("timeout", "Timeout")]));
    if (host.boolean("quick_timeouts")) {
      rows.push(ui.row([ui.muted("Time out for")]));
      const cells = Array.from(QUICK.entries()).map(([at, words]) =>
        ui.tip(ui.small(ui.secondary(`quick:${at}`, words)), `Time out for ${span(TIMES[at])} at once`),
      );
      rows.push(ui.row([ui.grid(3, cells)]));
    }
  }
  const days = Math.trunc(clamp(integerSetting(host, "new_account_days"), 0, 90));
  const signals = [];
  if (
    host.boolean("signals") &&
    days > 0 &&
    createdMs !== 0 &&
    Math.max(0, now - createdMs) < days * DAY_MS
  ) {
    signals.push(line("calendar", "New account", ui.muted(ago(Math.max(0, now - createdMs))), "warning"));
  }
  if (signals.length !== 0) {
    rows.push(ui.row([ui.caption("Signals")]));
    rows.push(...signals);
  }
  if (host.boolean("activity")) {
    rows.push(ui.row([ui.caption("Server activity")]));
    rows.push(line("message", "Messages", countCell(view.counts[0]), undefined));
    if (view.counted) {
      rows.push(line("chain", "Links", countCell(view.counts[1]), undefined));
      rows.push(
        line(
          "image",
          "Media",
          ui.tip(
            countCell(media(view.counts[2], view.counts[3])),
            "Pictures and videos (a message with both counts twice)",
          ),
          undefined,
        ),
      );
    } else {
      rows.push(line("chain", "Links", ui.small(ui.secondary("count", "Count")), undefined));
      rows.push(line("image", "Media", ui.small(ui.secondary("count", "Count")), undefined));
    }
  }
  let nextServer;
  const details = view.details;
  if (typeof details !== "string" && details?.variant === "Done") {
    const server = details.data;
    nextServer = server;
  } else {
    nextServer = undefined;
  }
  const nextHeld = mapOptional(nextServer, (server) => heldRoles(view, server.roles)) ?? [];
  const owner = matchesValue(nextServer, (server) =>
    matchesValue(server.owner, (owner) => same(owner, view.person)),
  );
  if (host.boolean("mod_permissions")) {
    rows.push(ui.row([ui.caption("Mod permissions")]));
    const nextEntry = nextServer;
    if (nextEntry == null) {
      let words;
      const nextDetails = view.details;
      if (typeof nextDetails !== "string" && nextDetails?.variant === "Failed") {
        const why = nextDetails.data;
        words = returnCell("Their permissions couldn't be read", why);
      } else {
        words = ui.spinner("Reading the server's roles");
      }
      rows.push(ui.row([words]));
    } else {
      const server = nextEntry;
      const all = granted(server.roles, view.server, nextHeld, owner);
      const mods = all.filter(
        (nextGranted) => MOD_PERMISSIONS.includes(nextGranted.bit) && info(nextGranted.bit) != null,
      );
      if (owner) {
        rows.push(
          ui.row([
            ui.tip(
              ui.icon_text("crown", "Server Owner"),
              "They own the server, which gives every permission.",
            ),
          ]),
        );
      }
      if (mods.length === 0) {
        rows.push(ui.row([ui.muted("No Mod Permissions")]));
      } else {
        const chips = mods
          .map((nextGranted) => {
            const permission = info(nextGranted.bit);
            if (permission == null) return;
            const title = permission[1];
            const text = permission[2];
            const chip = ui.tip(ui.icon_text("shield", title), text);
            return ELEVATED.includes(nextGranted.bit) ? ui.toned(chip, "danger") : chip;
          })
          .filter((value) => value != null);
        rows.push(ui.row(chips));
      }
      if (host.boolean("all_permissions")) {
        rows.push(
          ui.row([
            ui.icon_text("shield", "All Granted Permissions"),
            ui.at_end(ui.icon_button("perms", "chevron-right", "Every permission they hold")),
            ui.at_end(ui.muted(stringify(all.length))),
          ]),
        );
      }
    }
  }
  if (host.boolean("roles")) {
    rows.push(ui.row([ui.caption("Roles")]));
    const editing = acting && host.boolean("role_edits") && can.roles;
    const nextEntry = nextServer;
    if (nextEntry != null) {
      const server = nextEntry;
      for (const role of nextHeld) {
        const chip = ui.swatch(`#${dataFormat(role.colour ?? GREY, "06x")}`, role.name);
        if (editing && mayGrant(role, server, currentMe, myTop)) {
          rows.push(
            ui.row([
              chip,
              ui.at_end(
                ui.tip(
                  ui.icon_button(`rm:${role.id}`, "close", `Remove ${role.name}`),
                  `Take ${role.name} from them`,
                ),
              ),
            ]),
          );
        } else {
          rows.push(ui.row([chip]));
        }
      }
      if (nextHeld.length === 0) {
        const waiting = view.profile === "Waiting";
        rows.push(ui.row([waiting ? ui.spinner("Reading their roles") : ui.muted("No Roles")]));
      }
      if (editing) {
        for (const role of server.roles
          .filter(
            (role) =>
              !same(role.id, view.server) &&
              !nextHeld.some((heldRole) => heldRole.id === role.id) &&
              mayGrant(role, server, currentMe, myTop),
          )
          .slice(0, 60)) {
          rows.push(ui.row([ui.with_icon(ui.ghost(`add:${role.id}`, `Add ${role.name}`), "plus")]));
        }
      }
    } else {
      let chips: Cell[];
      const profileState = view.profile;
      if (typeof profileState !== "string" && profileState?.variant === "Done") {
        const profile = profileState.data;
        chips = profile.role_names.map((nextName) => ui.swatch(`#${dataFormat(GREY, "06x")}`, nextName));
      } else {
        chips = [];
      }
      if (chips.length === 0) {
        const waiting = view.details === "Waiting" && view.profile === "Waiting";
        rows.push(ui.row([waiting ? ui.spinner("Reading their roles") : ui.muted("No Roles")]));
      } else {
        rows.push(...chips.map((chip) => ui.row([chip])));
      }
    }
  }
  if (host.boolean("account")) {
    rows.push(ui.row([ui.caption("Account")]));
    if (createdMs !== 0) {
      rows.push(
        line("user", "Discord Join Date", ui.muted(date(createdMs, currentOffsetMinutes, format)), undefined),
      );
    }
    let nextJoined;
    const profileStatus = view.profile;
    if (typeof profileStatus !== "string" && profileStatus?.variant === "Done") {
      const profile = profileStatus.data;
      const joined_ms = profile.joined_ms;
      if (joined_ms != null) {
        nextJoined = ui.muted(date(joined_ms, currentOffsetMinutes, format));
      } else {
        nextJoined = ui.muted("Unknown");
      }
    } else if (typeof profileStatus !== "string" && profileStatus?.variant === "Failed") {
      const why = profileStatus.data;
      nextJoined = ui.tip(ui.muted("Unknown"), why);
    } else if (profileStatus === "Waiting") {
      nextJoined = ui.spinner("");
    }
    rows.push(line("users", "Server Join Date", nextJoined, undefined));
  }
  return ui.tree(rows);
}

/** All Granted Permissions: each permission they hold, what it allows and the roles that give it; first what this channel's overwrites change. */
function getPermissions(view: View) {
  const [name] = getWho(view);
  const rows = [ui.row([ui.title("All Granted Permissions")])];
  rows.push(
    ui.row([ui.icon_button("back", "chevron-left", "Back"), ui.muted(`Mod View · ${plain(name ?? "")}`)]),
  );
  const details = view.details;
  if (typeof details === "string" || details?.variant !== "Done") {
    rows.push(ui.row([ui.muted("The server's roles haven't been read.")]));
    return ui.tree(rows);
  }
  const server = details.data;
  const nextHeld = heldRoles(view, server.roles);
  const owner = matchesValue(server.owner, (owner) => same(owner, view.person));
  const all = granted(server.roles, view.server, nextHeld, owner);
  if (all.length === 0) {
    rows.push(ui.row([ui.empty_state("shield", "No permissions", "They hold none in this server.")]));
  }
  const entry = [view.access_room, view.access] as const;
  if (entry[0] != null && entry[1] != null) {
    const [room, access] = entry;
    const heading = room.name.length === 0 ? "In this channel" : `In #${room.name}`;
    rows.push(ui.row([ui.caption(heading)]));
    if (typeof access !== "string" && access?.variant === "Done" && owner) {
      rows.push(ui.row([ui.muted("They own the server: no overwrite applies to them.")]));
    } else if (typeof access !== "string" && access?.variant === "Done") {
      const overwrites = access.data;
      const [ids] = theirRoles(view);
      const nextIds = !ids?.length ? nextHeld.map((role) => role.id) : ids;
      const base = baseBits(server.roles, view.server, nextHeld);
      const now = effective(base, view.server, nextIds, view.person, overwrites);
      const changes = now === MAX ? [] : channelChanges(base, now);
      if (changes.length === 0) {
        rows.push(ui.row([ui.muted("Its overwrites change nothing for them.")]));
      }
      for (const [bit, allowed] of changes) {
        const permission = info(bit);
        if (permission == null) continue;
        const title = permission[1];
        const text = permission[2];
        const end = allowed
          ? ui.toned(ui.muted("Allowed here"), "success")
          : ui.toned(ui.muted("Denied here"), "danger");
        rows.push(ui.row([ui.tip(ui.icon_text(allowed ? "check" : "ban", title), text), ui.at_end(end)]));
      }
    } else if (typeof access !== "string" && access?.variant === "Failed") {
      const why = access.data;
      rows.push(ui.row([returnCell("This channel's overwrites couldn't be read", why)]));
    } else if (access === "Waiting") {
      rows.push(ui.row([ui.spinner("Reading this channel's overwrites")]));
    }
    rows.push(ui.row([ui.caption("In the server")]));
  }
  for (const nextGranted of all) {
    const permission = info(nextGranted.bit);
    if (permission == null) continue;
    const group = permission[0];
    const title = permission[1];
    const text = permission[2];
    let marks = group;
    if (ELEVATED.includes(nextGranted.bit)) {
      marks += " · Elevated";
    }
    if (MOD_PERMISSIONS.includes(nextGranted.bit)) {
      marks += " · Moderator";
    }
    const who = nextGranted.roles.slice();
    if (nextGranted.owner) {
      who.unshift("Server Owner");
    }
    const sub = `${marks}\n${text}\n${who.join(", ")}`;
    const count = `${who.length} Role${who.length === 1 ? "" : "s"}`;
    rows.push(ui.row([ui.list_row("", title, sub, false, [ui.muted(count)])]));
  }
  return ui.tree(rows);
}

/** The Kick, Ban or Time out dialog, as Yapfast's own member menu words it. */
function openDialog(ask: string) {
  const name = whoName();
  const dialogText = prompt(ask, name ?? "");
  if (!dialogText) return;
  const title = dialogText[0];
  const text = dialogText[1];
  const heading = dialogText[2];
  const confirm = dialogText[3];
  let choices: string[] = [];
  if (ask === "Timeout") {
    choices = TIMES.map((seconds) => span(seconds));
  } else if (ask === "Ban") {
    choices = BAN_HISTORY.map((seconds) => history(seconds));
  } else if (ask === "Kick") {
    choices = [];
  }
  const choice = choices[0] ?? "";
  const rows = [ui.row([ui.title(title)]), ui.row([ui.muted(text)])];
  if ((choices?.length ?? 0) > 0) {
    rows.push(ui.row([ui.caption(heading)]));
    const options = choices;
    rows.push(ui.row([ui.dropdown("choice", heading, options, choice)]));
  }
  rows.push(ui.row([ui.input("reason", "Reason (optional)", "")]));
  rows.push(ui.dialog_buttons(["cancel", "Cancel"], ["confirm", confirm], "danger"));
  const person = currentView?.person ?? "";
  currentDialog = {
    ask,
    reason: "",
    choice,
  } satisfies Dialog;
  ui.dialog_about(person, ui.tree(rows));
}

function getPage() {
  const rows = [
    ui.row([
      ui.muted(
        "Moderation, in one panel beside the channel: it acts on a member as their menu does. Kick, Ban and Time out ask first, as Yapfast's own menu does, and the one-click times and role changes act at once, so each is the account's own action, in the server's audit log. It reads what Yapfast already knows, their profile from Discord and, with Server activity on, one search of messages when it opens (three more when you press Count).",
      ),
    ]),
  ];
  rows.push(...formSections(SECTIONS));
  rows.push(ui.row([ui.caption("Servers")]));
  rows.push(...picker.rows("Where the Open in Mod View row shows. A server counts for all its channels."));
  ui.set_slot("settings.page", ui.tree(rows));
}

function handleResults(ctx: Batch) {
  start();
  const answers = host.absorb(ctx);
  if (answers.touched()) {
    checkRow();
    syncTimer();
    draw();
  }
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
}

function handleEvent(event: Event) {
  start();
  if (event.kind === "room_selected") {
    const room = event.room ?? "";
    currentRoom = andThen(event.payload, (view) => {
      const entry = [getField(view, "dm"), getField(view, "server")] as const;
      if (entry[0] === false && entry[1] != null) {
        const server = entry[1];
        return {
          id: getField(view, "id"),
          server,
          name: getField(view, "name"),
        } satisfies Room;
      } else {
        return;
      }
    });
    const nextView = currentView;
    if (nextView != null) {
      if (
        !matchesValue(room_parts(room), (item) => {
          const server = item[0];
          return same(server, nextView.server);
        })
      ) {
        close();
        ui.clear_slot(ASIDE);
      }
    }
    checkRow();
  }
}

function handleTimer(tag: string) {
  if (tag === "tick") {
    syncTimer();
    if (currentView != null) {
      draw();
    }
  }
}

function handleInput(input: Input) {
  start();
  if (input.kind === "widget" && input.slot === "menu.user" && input.id === "open") {
    const subject = input.subject;
    open(subject);
  } else if (input.kind === "widget" && input.slot === "dialog") {
    const id = input.id;
    const value = input.value;
    if (id === "reason") {
      const nextDialog = currentDialog;
      if (nextDialog != null) {
        nextDialog.reason = value;
      }
    } else if (id === "choice") {
      const nextDialog = currentDialog;
      if (nextDialog != null) {
        nextDialog.choice = value;
      }
    } else if (id === "confirm") {
      getConfirm();
    } else if (id === "cancel") {
      currentDialog = undefined;
      ui.clear_slot("dialog");
    }
  } else if (input.kind === "widget" && input.slot === ASIDE) {
    const id = input.id;
    const nextView = currentView;
    if (nextView == null) return;
    const [person, server] = [nextView.person, nextView.server] as const;
    if (id === "profile") {
      ui.open_profile(person, server);
    } else if (id === "copy_id") {
      post("clipboard.write", {
        text: bare(person),
      });
      ui.toast_icon("Copied their ID", "check");
    } else if (id === "copy_mention") {
      post("clipboard.write", {
        text: user_mention(person) ?? `<@${bare(person)}>`,
      });
      ui.toast_icon("Copied their mention", "check");
    } else if (id === "refresh") {
      refresh();
    } else if (id === "kick") {
      openDialog("Kick");
    } else if (id === "ban") {
      openDialog("Ban");
    } else if (id === "timeout") {
      openDialog("Timeout");
    } else if (id === "end_timeout") {
      endTimeout();
    } else if (id === "count") {
      const summaryView = currentView;
      if (summaryView != null) {
        if (!summaryView.counted) {
          summaryView.counted = true;
          summaryView.queue = Array.from(
            {
              length: SEARCHES.length - 1,
            },
            (_, i) => SEARCHES.length - i - 1,
          );
        }
      }
      draw();
      nextSearch();
    } else if (id === "perms") {
      const room = currentRoom;
      const channel = host.boolean("channel_access");
      let ask = undefined;
      const permissionsView = currentView;
      if (permissionsView != null) {
        permissionsView.panel = "Permissions";
        if (channel && room != null) {
          const nextRoom = room;
          ask = [nextRoom.id, permissionsView.serial];
          permissionsView.access = "Waiting";
          permissionsView.access_room = nextRoom;
        } else {
          permissionsView.access = undefined;
          permissionsView.access_room = undefined;
        }
      }
      draw();
      const nextEntry = ask;
      if (nextEntry != null) {
        const [nextRoom, serial] = nextEntry;
        const tag = `access:${serial}`;
        const answer = serverOverwrites(nextRoom).ask(host, tag);
        if (answer != null) {
          handleReply(tag, answer);
        }
      }
    } else if (id === "back") {
      const infoView = currentView;
      if (infoView != null) {
        infoView.panel = "Info";
      }
      draw();
    } else {
      const choiceIndex = filterValue(
        parseInteger(stripPrefix(id, "quick:") ?? ""),
        (index) => index < TIMES.length,
      );
      if (choiceIndex != null) {
        const index = choiceIndex;
        timeout(TIMES[index], "");
      } else {
        const role = stripPrefix(id, "rm:");
        if (role != null) {
          getRole(role, false);
        } else {
          const role = stripPrefix(id, "add:");
          if (role != null) {
            getRole(role, true);
          }
        }
      }
    }
  } else if (input.kind === "widget" && input.slot === "settings.page") {
    const id = input.id;
    const value = input.value;
    if (id === "#opened") {
      picker.refresh(host);
      getPage();
    } else if (picker.handleInput(host, id, value) || picker.takeRedraw()) {
      getPage();
      checkRow();
    }
  } else if (input.kind === "dismissed" && input.slot === ASIDE) {
    close();
  } else if (input.kind === "dismissed" && input.slot === "dialog") {
    currentDialog = undefined;
  }
}

register({
  activate() {
    start();
  },
  input(input: Input) {
    handleInput(input);
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
