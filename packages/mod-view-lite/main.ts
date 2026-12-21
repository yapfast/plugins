import { register, type Answer, type Batch, type Cell, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as besideLib from "../../kit/beside";
import { formSections } from "../../kit/form";
import { Host, appNowMs, integerSetting, post } from "../../kit/host";
import * as moderateLib from "../../kit/moderate";
import { GROUPS } from "./perms";
import { refusal } from "../../kit/request";
import * as scopeLib from "../../kit/scope";
import { overwrites as serverOverwrites, overwrites_answer } from "../../kit/server";
import { discord_id, room_parts, user_mention } from "../../kit/text";
import * as uiLib from "../../kit/ui";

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
  return h.otherwise(discord_id(id), () => h.rsplit(id, ":").next() ?? id);
}

/** Whether two ids (a server's, a role's, a person's) are the same one, in whatever form each was written. */
export function same(a: string | undefined, b: string | undefined) {
  return a != null && b != null && (a === b || bare(a) === bare(b));
}

/** Words for a markdown cell: the characters that would style them escaped. */
export function plain(words: string) {
  let out = "";
  for (const c of h.items(h.chars(words))) {
    if (h.contains("\\`*_{}[]()#+-.!~<>|:@", c)) {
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
  const days = h.div_euclid(Math.trunc(Math.trunc(ms) / 1000) + offsetMinutes * 60, 86_400);
  const z = days + 719_468;
  const era = h.div_euclid(z, 146_097);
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
  if (format === "iso") return `${year}-${h.format(month, "02")}-${h.format(day, "02")}`;
  return `${day} ${name} ${year}`;
}

/** When a Discord account was made, from its id, in Unix milliseconds. */
export function created(id: string) {
  return h.discord_snowflake_ms(bare(id)) ?? 0;
}

/** The time left of a timeout, as Discord counts it: `2h 3m 10s`. */
export function left(seconds: number) {
  const parts: [number, string][] = [
    [Math.trunc(seconds / 86_400), "d"],
    [Math.trunc(seconds / 3_600) % 24, "h"],
    [Math.trunc(seconds / 60) % 60, "m"],
    [seconds % 60, "s"],
  ];
  const first =
    h.position(h.iter(parts), (item) => {
      const count = item[0];
      return count > 0;
    }) ?? 3;
  return parts
    .slice(first)
    .map((item) => {
      const [count, unit] = item;
      return `${count}${unit}`;
    })
    .join(" ");
}

/** How long ago, in the largest unit that fits: `3 days ago`. */
export function ago(ms: number) {
  const seconds = Math.trunc(ms / 1000);
  const result = (() => {
    if (seconds >= 0 && seconds <= 59) return "just now";
    if (seconds >= 60 && seconds <= 3599) return [Math.trunc(seconds / 60), "minute"];
    if (seconds >= 3600 && seconds <= 86_399) return [Math.trunc(seconds / 3600), "hour"];
    return [Math.trunc(seconds / 86_400), "day"];
  })();
  const [count, unit] = result;
  return `${count} ${unit}${count === 1 ? "" : "s"} ago`;
}

/** The roles `servers.details` answered, highest first as it gives them. */
export function parseRoles(details: Json) {
  try {
    return h.collect(
      h.filter_map(h.iter(h.as_array(h.get(details, "roles"))), (role) => {
        try {
          return Object.assign(new Role(), {
            id: h.requireValue(h.as_str(role?.id)),
            name: h.as_str(role?.name) ?? "",
            colour: h.filter(
              h.map(h.as_u64(role?.colour), (colour) => h.integer(colour)),
              (colour) => colour !== 0,
            ),
            position: h.as_i64(role?.position) ?? 0,
            permissions: h.and_then(h.as_str(role?.permissions), (nextBits) => h.ok(h.parse(nextBits))) ?? 0,
            managed: h.as_bool(role?.managed) ?? false,
          });
        } catch (error) {
          return h.propagate(error);
        }
      }),
    );
  } catch (error) {
    return h.propagate(error);
  }
}

/** `servers.details`' answer as the panel reads it. */
export function parseServer(details: Json) {
  return Object.assign(new Server(), {
    roles: parseRoles(details),
    owner: h.filter(h.as_str(h.get(details, "owner")), (owner) => !h.is_empty(owner)),
    my_bits: bits(h.as_str(h.get(details, "permissions")) ?? "0"),
  });
}

/** A permission field, Discord's bit field as a decimal string. */
export function bits(text: string) {
  return h.parse(text.trim()) ?? 0;
}

/** Whether a permission set may open Mod View. */
export function mayOpen(permissions: number) {
  return OPENS.some((bit) => h.bitAnd(permissions, 2 ** bit) !== 0);
}

/** The roles a member holds (by id; by name when the ids are not known), without @everyone, highest first. */
export function held(roles: Role[], server: string, ids: string[], names: string[]) {
  const found = h.collect(
    h.filter(
      h.filter(h.iter(roles), (role) => !same(role.id, server)),
      (role) => {
        if (ids.length === 0) return names.some((name) => name === role.name);
        return ids.some((id) => same(id, role.id));
      },
    ),
  );
  h.sort_by_key(found, (role) => -role.position);
  return found;
}

/** The permissions the roles hold together, @everyone's included. */
export function baseBits(roles: Role[], server: string, nextHeld: Role[]) {
  const everyone = h.map_or(
    roles.find((role) => same(role.id, server)),
    0,
    (role) => role.permissions,
  );
  return h.fold(h.iter(nextHeld), everyone, (base, role) => h.bitOr(base, role.permissions));
}

export function granted(roles: Role[], server: string, nextHeld: Role[], owner: boolean) {
  const everyone = roles.find((role) => same(role.id, server));
  let chain = nextHeld.map((role) => [role.name, role.permissions]);
  chain = h.append(chain, ["@everyone", h.map_or(everyone, 0, (role) => role.permissions)]);
  const base = h.fold(h.iter(chain), 0, (base, item) => {
    const nextBits = item[1];
    return h.bitOr(base, nextBits);
  });
  const all = owner || h.bitAnd(base, 2 ** ADMINISTRATOR) !== 0;
  return h.collect(
    h.map(
      h.filter(
        h.flat_map(h.iter(GROUPS), (item) => {
          const list = item[1];
          return h.iter(list);
        }),
        (item) => {
          const bit = item[0];
          return all || h.bitAnd(base, 2 ** bit) !== 0;
        },
      ),
      (item) => {
        const bit = item[0];
        return Object.assign(new Granted(), {
          bit,
          roles: h.collect(
            h.map(
              h.filter(h.iter(chain), (nextItem) => {
                const nextBits = nextItem[1];
                return h.bitAnd(nextBits, 2 ** ADMINISTRATOR) !== 0 || h.bitAnd(nextBits, 2 ** bit) !== 0;
              }),
              (nextItem) => nextItem[0],
            ),
          ),
          owner,
        });
      },
    ),
  );
}

/** A permission's group, title and description, by its bit. */
export function info(bit: number) {
  return h.find_map(h.iter(GROUPS), (item) => {
    const [group, list] = item;
    return h.map(
      h.find(h.iter(list), (nextItem) => {
        const b = nextItem[0];
        return h.equal(b, bit);
      }),
      (nextItem) => {
        const title = nextItem[1];
        const text = nextItem[2];
        return [group, title, text];
      },
    );
  });
}

/** The highest role position among the roles with these ids (0 for none). */
export function top(roles: Role[], server: string, ids: string[], names: string[]) {
  return h.map_or(h.first(held(roles, server, ids, names)), 0, (role) => role.position);
}

export function outranks(
  server: Server,
  me: string | undefined,
  myTop: number | undefined,
  theirTop: number,
  person: string,
) {
  try {
    const owner = server.owner;
    if (h.is_some_and(owner, (nextOwner) => same(nextOwner, person))) return false;
    if (
      h.is_some_and(h.zip(owner, me), (item) => {
        const [nextOwner, nextMe] = item;
        return same(nextOwner, nextMe);
      })
    )
      return true;
    return h.requireValue(myTop) > theirTop;
  } catch (error) {
    return h.propagate(error);
  }
}

/** What the account's permissions and rank let it do to a member who isn't itself. `ranks`: [`outranks`]; `target_admin`: they hold Administrator. */
export function abilities(myBits: number, isMe: boolean, ranks: boolean | undefined, targetAdmin: boolean) {
  const has = (bit: number) => h.bitAnd(myBits, 2 ** bit) !== 0 || h.bitAnd(myBits, 2 ** ADMINISTRATOR) !== 0;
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
    h.bitAnd(server.my_bits, 2 ** MANAGE_ROLES) !== 0 || h.bitAnd(server.my_bits, 2 ** ADMINISTRATOR) !== 0;
  if (!has || role.managed) return false;
  if (
    h.is_some_and(h.zip(server.owner, me), (item) => {
      const [owner, nextMe] = item;
      return same(owner, nextMe);
    })
  )
    return true;
  return h.is_some_and(myTop, (nextTop) => role.position < nextTop);
}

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

/** The permissions the channel changes for them: those it gives that their roles don't, and those it takes away (by bit, with whether it allows). */
export function channelChanges(base: number, nextEffective: number) {
  return h.collect(
    h.filter_map(
      h.flat_map(h.iter(GROUPS), (item) => {
        const list = item[1];
        return h.iter(list);
      }),
      (item) => {
        const bit = item[0];
        const entry = [h.bitAnd(base, 2 ** bit) !== 0, h.bitAnd(nextEffective, 2 ** bit) !== 0] as const;
        const [had, has] = entry;
        return had !== has ? [bit, has] : undefined;
      },
    ),
  );
}
export const TIMES = [60, 300, 600, 3600, 86_400, 604_800];
export const QUICK = ["60s", "5m", "10m", "1h", "1d", "1w"];
export const BAN_HISTORY = [0, 3600, 6 * 3600, 12 * 3600, 24 * 3600, 3 * 86_400, 7 * 86_400];

/** A timeout's length in words: "60 seconds", "1 hour", "1 week". */
export function span(seconds: number) {
  const result = (() => {
    if (seconds % (7 * 86_400) === 0) {
      return [Math.trunc(seconds / (7 * 86_400)), "week"];
    } else if (seconds % 86_400 === 0) {
      return [Math.trunc(seconds / 86_400), "day"];
    } else if (seconds % 3600 === 0) {
      return [Math.trunc(seconds / 3600), "hour"];
    } else if (seconds % 60 === 0 && seconds > 60) {
      return [Math.trunc(seconds / 60), "minute"];
    } else {
      return [seconds, "second"];
    }
  })();
  const [count, unit] = result;
  return `${count} ${unit}${count === 1 ? "" : "s"}`;
}

/** A ban's message history in words, as Discord's client has it. */
export function history(seconds: number) {
  const truncResult = Math.trunc(seconds / 3600);
  if (truncResult === 0) return "Don't delete any";
  if (truncResult === 1) return "The last hour";
  if (truncResult <= 24) {
    const hours = truncResult;
    return `The last ${hours} hours`;
  } else {
    const hours = truncResult;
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
export function media(images: any, videos: any) {
  const entry = [images, videos] as const;
  if (entry[0]?.variant === "Total" && entry[1]?.variant === "Total") {
    const a = entry[0].data;
    const b = entry[1].data;
    return {
      variant: "Total",
      data: a + b,
    };
  } else if (entry[0]?.variant === "Failed" || entry[1]?.variant === "Failed") {
    const why = entry[1].data;
    return {
      variant: "Failed",
      data: h.clone(why),
    };
  } else if (entry[0] === "Indexing" || entry[1] === "Indexing") {
    return "Indexing";
  } else {
    return "Waiting";
  }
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
  return h.position(h.iter(TIMES), (seconds) => span(seconds) === words) ?? 0;
}

/** Which of the ban dialog's choices `words` is. */
export function historyIndex(words: string) {
  return h.position(h.iter(BAN_HISTORY), (seconds) => history(seconds) === words) ?? 0;
}

/** A line of the panel: its icon and words, and what it says at its end. */
export function line(icon: string, words: string, value: Json, tone: string | undefined) {
  const label = uiLib.icon_text(icon, words);
  return uiLib.row([
    (() => {
      if (tone != null) return uiLib.toned(label, tone);
      return label;
    })(),
    uiLib.at_end(value),
  ]);
}

export function returnCell(words: string, why: string) {
  return uiLib.tip(uiLib.muted(words), why);
}

/** How a count reads at the end of its line. */
export function countCell(count: any) {
  if (count === "Waiting") return uiLib.muted("…");
  if (typeof count !== "string" && count?.variant === "Total") {
    const total = count.data;
    return uiLib.muted(h.to_string(total));
  } else if (count === "Indexing") {
    return uiLib.tip(
      uiLib.muted("Indexing"),
      "Discord is still indexing this server's messages. Refresh in a while.",
    );
  } else if (typeof count !== "string" && count?.variant === "Failed") {
    const why = count.data;
    return uiLib.tip(uiLib.muted("?"), why);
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

export class Granted {
  bit = 0;

  /** Highest role first, @everyone last. */
  roles: string[] = [];

  /** They own the server, which gives every permission. */
  owner = false;
}

export class Can {
  timeout = false;
  kick = false;
  ban = false;
  roles = false;
}

export class MemberInfo {
  name = "";
  avatar: string | undefined = undefined;
  role_ids: string[] = [];
  timed_out_until: number | undefined = undefined;
}

export class ProfileInfo {
  name = "";
  username = "";
  created_ms = 0;
  joined_ms: number | undefined = undefined;
  role_names: string[] = [];
}

export class Room {
  id = "";
  server = "";
  name = "";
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
  counts: any[] = [];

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
  timeout: number | undefined | undefined = undefined;
  given: string[] = [];
  taken: string[] = [];

  /** The channel's overwrites, read when All Granted Permissions opens. */
  access: any = undefined;
  access_room: Room | undefined = undefined;
}

export class Dialog {
  ask = "Timeout";
  reason = "";
  choice = "";
}

export class Pending {
  done = "";
  person = "";
  close = false;
  until: number | undefined | undefined = undefined;
  role: [string, boolean] | undefined = undefined;
}

export class ModViewLite {
  host = new Host();
  picker = scopeLib.Picker.defaults();
  started = false;
  offset_minutes = 0;
  me: string | undefined = undefined;

  /** The open conversation, as `room_selected` said: its id, server and name (none in a DM). */
  room: Room | undefined = undefined;

  /** The account's permissions in a server, by server id, as read. */
  account: Record<string, number> = Object.create(null);

  /** Whether the person-menu row is drawn now. */
  row_shown = false;
  view: View | undefined = undefined;
  dialog: Dialog | undefined = undefined;
  pending: Record<string, Pending> = Object.create(null);
  serial = 0;
  ticking = false;

  start() {
    if (this.started) return;
    this.started = true;
    this.host.load(manifest);
    this.host.read_all();
    this.picker.load(this.host);
    const askResult = this.host.ask("app.locale", {}, "locale");
    if (askResult != null && h.has(askResult, "ok")) {
      const locale = askResult.ok;
      this.offset_minutes = h.as_i64(h.get(locale, "utc_offset_minutes")) ?? 0;
    }
    this.picker.refresh(this.host);
    this.page();
    this.checkRow();
  }

  /** Asks, and handles an answer that came at once. */
  call(method: string, payload: Json, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  /** Works out whether the open conversation's server shows the row. */
  checkRow() {
    if (!this.host.boolean("menu_row")) {
      this.setRow(false);
      return;
    }
    if (this.room != null) {
      this.call("servers.list", {}, "perms");
    } else {
      this.setRow(false);
    }
  }

  setRow(shown: boolean) {
    if (shown) {
      uiLib.set_slot(
        "menu.user",
        uiLib.tree([uiLib.row([uiLib.menu_button("open", "Open in Mod View", "shield")])]),
      );
    } else if (this.row_shown) {
      uiLib.clear_slot("menu.user");
    }
    this.row_shown = shown;
  }

  /** The row's decision for the server `room` is in, from the account's permissions there. */
  decide() {
    const cloneResult = h.clone(this.room);
    if (cloneResult == null) {
      this.setRow(false);
      return;
    }
    const room = cloneResult;
    const permissions = h.get(this.account, bare(room.server));
    const allowed = this.picker.scope.covers(room.id);
    const may = !this.host.boolean("only_mods") || h.is_some_and(permissions, mayOpen);
    this.setRow(allowed && may);
  }

  open(person: string) {
    this.serial += 1;
    this.view = undefined;
    this.dialog = undefined;
    uiLib.clear_slot("dialog");
    this.begin(this.serial, person);
  }

  /** The conversation is known: opens the panel on `person` in its server. */
  begin(serial: number, person: string) {
    const cloneResult = h.clone(this.room);
    if (cloneResult == null) {
      uiLib.toast_icon("Open a channel of a server first", "shield");
      return;
    }
    const room = cloneResult;
    const server = h.clone(room.server);
    if (
      this.host.boolean("only_mods") &&
      h.is_some_and(h.get(this.account, bare(server)), (nextBits) => !mayOpen(nextBits))
    ) {
      uiLib.toast_icon("Mod View needs a moderation permission in this server", "shield");
      return;
    }
    this.view = Object.assign(new View(), {
      serial,
      server: h.clone(server),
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
    this.draw();
    this.call(
      "people.member",
      {
        server,
        person,
      },
      `member:${serial}`,
    );
    this.call(
      "people.profile",
      {
        person,
        server,
      },
      `profile:${serial}`,
    );
    this.call(
      "servers.details",
      {
        server,
      },
      `details:${serial}`,
    );
    if (this.me == null) {
      this.call("account.me", {}, "me");
    }
    const nextCloneResult = h.clone(this.me);
    if (nextCloneResult != null) {
      const me = nextCloneResult;
      this.call(
        "people.member",
        {
          server,
          person: me,
        },
        `mine:${serial}`,
      );
    }
    if (this.host.boolean("activity")) {
      const nextView = this.view;
      if (nextView != null) {
        nextView.queue = [0];
      }
      this.nextSearch();
    }
  }

  /** Asks the next count of the panel, when none is out. */
  nextSearch() {
    while (true) {
      const nextView = this.view;
      if (nextView == null) return;
      if (nextView.asking != null) return;
      const popResult = nextView.queue.pop();
      if (popResult == null) return;
      const index = popResult;
      nextView.asking = index;
      const entry = [nextView.serial, bare(nextView.server), bare(nextView.person)] as const;
      const serial = entry[0];
      const place = entry[1];
      const who = entry[2];
      const tag = `search:${serial}:${index}`;
      const payload = {
        place,
        query: `from:${who}${SEARCHES[index]}`,
        offset: 0,
      };
      const answer = this.host.ask("messages.search", payload, tag);
      if (answer != null) {
        this.handleReply(tag, answer);
      } else return;
    }
  }

  refresh() {
    const nextView = this.view;
    if (nextView == null) return;
    const person = nextView.person;
    this.open(person);
  }

  handleReply(tag: string, answer: Answer) {
    const words = (nextAnswer: Answer) => {
      if (nextAnswer === "unsupported") return "This Yapfast can't do that yet.";
      if (h.has(nextAnswer, "error")) {
        const message = h.reason(nextAnswer);
        return h.clone(message);
      } else if (h.has(nextAnswer, "denied")) {
        const reason = h.reason(nextAnswer);
        return h.clone(reason);
      } else {
        return `${h.format(nextAnswer, "?")}`;
      }
    };
    if (tag === "locale") {
      if (h.has(answer, "ok")) {
        const locale = answer.ok;
        this.offset_minutes = h.as_i64(h.get(locale, "utc_offset_minutes")) ?? 0;
      }
      return;
    }
    if (tag === "me") {
      if (h.has(answer, "ok")) {
        const me = answer.ok;
        this.me = h.filter(h.as_str(h.get(me, "id")), (id) => !h.is_empty(id));
        const entry = [h.clone(this.me), this.view] as const;
        if (entry[0] != null && entry[1] != null) {
          const [nextMe, view] = entry;
          const nextEntry = [view.server, view.serial] as const;
          const [server, serial] = nextEntry;
          this.call(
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
      if (h.has(answer, "ok") && Array.isArray(answer.ok)) {
        const servers = answer.ok;
        for (const item of h.items(servers)) {
          const server = item;
          const asStrResult = h.as_str(server?.id);
          if (asStrResult != null) {
            const id = asStrResult;
            h.insert(this.account, bare(id), bits(h.as_str(server?.permissions) ?? "0"));
          }
        }
      }
      this.decide();
      return;
    }
    if (tag === scopeLib.SERVERS_TAG) {
      if (this.picker.serversAnswered(answer)) {
        this.page();
      }
      return;
    }
    {
      const rest = h.strip_prefix(tag, "mod:");
      if (rest != null) {
        const number = h.parse(rest);
        if (number != null) {
          this.moderated(number, answer);
        }
        return;
      }
    }
    const splitOnceResult = h.split_once(tag, ":");
    if (splitOnceResult == null) return;
    const [kind, rest] = splitOnceResult;
    const result = (() => {
      const nextSplitOnceResult = h.split_once(rest, ":");
      if (nextSplitOnceResult != null) {
        const [serial, extra] = nextSplitOnceResult;
        return [serial, extra];
      } else return [rest, undefined];
    })();
    const [serial, extra] = result;
    const parseResult = h.parse(serial);
    if (parseResult == null) return;
    const filterResult = h.filter(this.view, (view) => view.serial === parseResult);
    if (filterResult == null) return;
    const view = filterResult;
    if (kind === "member") {
      view.member = (() => {
        if (h.has(answer, "ok") && h.is_object(answer.ok)) {
          const member = answer.ok;
          return {
            variant: "Done",
            data: Object.assign(new MemberInfo(), {
              name: h.as_str(h.get(member, "display_name")) ?? h.as_str(h.get(member, "name")) ?? "",
              avatar: h.filter(h.as_str(h.get(member, "avatar")), (avatar) => !h.is_empty(avatar)),
              role_ids: h.collect(
                h.filter_map(h.iter(h.as_array(h.get(member, "roles"))), (role) => h.as_str(role)),
              ),
              timed_out_until: h.as_u64(h.get(member, "timed_out_until")),
            }),
          };
        } else if (h.has(answer, "ok")) {
          return {
            variant: "Failed",
            data: "They are not in the member list Yapfast holds.",
          };
        } else {
          return {
            variant: "Failed",
            data: words(answer),
          };
        }
      })();
    } else if (kind === "mine") {
      if (h.has(answer, "ok") && h.is_object(answer.ok)) {
        const member = answer.ok;
        view.my_role_ids = h.collect(
          h.filter_map(h.iter(h.as_array(h.get(member, "roles"))), (role) => h.as_str(role)),
        );
        view.my_roles_known = true;
      } else {
        const cloneResult = h.clone(this.me);
        if (cloneResult != null) {
          const me = cloneResult;
          const server = view.server;
          this.call(
            "people.profile",
            {
              person: me,
              server,
            },
            `myprofile:${parseResult}`,
          );
        }
        return;
      }
    } else if (kind === "myprofile") {
      if (h.has(answer, "ok")) {
        const profile = answer.ok;
        view.my_role_names = h.collect(
          h.filter_map(h.iter(h.as_array(h.get(profile, "role_names"))), (role) => h.as_str(role)),
        );
        view.my_roles_known = true;
      }
    } else if (kind === "profile") {
      view.profile = (() => {
        if (h.has(answer, "ok")) {
          const profile = answer.ok;
          return {
            variant: "Done",
            data: Object.assign(new ProfileInfo(), {
              name: h.as_str(h.get(profile, "name")) ?? "",
              username: h.as_str(h.get(profile, "username")) ?? "",
              created_ms: h.as_u64(h.get(profile, "created_ms")) ?? 0,
              joined_ms: h.filter(h.as_u64(h.get(profile, "joined_ms")), (joined) => joined !== 0),
              role_names: h.collect(
                h.filter_map(h.iter(h.as_array(h.get(profile, "role_names"))), (role) => h.as_str(role)),
              ),
            }),
          };
        } else {
          return {
            variant: "Failed",
            data: words(answer),
          };
        }
      })();
    } else if (kind === "details") {
      view.details = (() => {
        if (h.has(answer, "ok")) {
          const details = answer.ok;
          return {
            variant: "Done",
            data: parseServer(details),
          };
        } else {
          return {
            variant: "Failed",
            data: words(answer),
          };
        }
      })();
    } else if (kind === "access") {
      view.access = (() => {
        const access = overwrites_answer(answer);
        if (access != null) {
          return {
            variant: "Done",
            data: access.overwrites,
          };
        } else
          return {
            variant: "Failed",
            data: words(answer),
          };
      })();
    } else if (kind === "search") {
      const nextFilterResult = h.filter(
        h.and_then(extra, (index) => h.ok(h.parse(index))),
        (index) => index < SEARCHES.length,
      );
      if (nextFilterResult == null) return;
      const index = nextFilterResult;
      if (h.equal(view.asking, index)) {
        view.asking = undefined;
      }
      view.counts[index] = (() => {
        if (
          h.has(answer, "ok") &&
          (h.as_bool(h.get(answer.ok, "indexing")) ?? false) &&
          (h.as_u64(h.get(answer.ok, "total")) ?? 0) === 0
        ) {
          return "Indexing";
        } else if (h.has(answer, "ok")) {
          const page = answer.ok;
          return {
            variant: "Total",
            data: h.as_u64(h.get(page, "total")) ?? 0,
          };
        } else {
          return {
            variant: "Failed",
            data: words(answer),
          };
        }
      })();
    } else {
      return;
    }
    this.syncTimer();
    this.draw();
    if (kind === "search") {
      this.nextSearch();
    }
  }

  /** Asks Discord to moderate the member; `done` is what a success says. */
  moderate(request: any, pending: Pending) {
    this.serial += 1;
    const number = this.serial;
    h.insert(this.pending, number, pending);
    const answer = request.ask(this.host, `mod:${number}`);
    if (answer != null) {
      this.moderated(number, answer);
    }
  }

  /** Discord answered a moderation: its own sentence when it refused. */
  moderated(number: number, answer: Answer) {
    const removeResult = h.remove(this.pending, number);
    if (removeResult == null) return;
    const pending = removeResult;
    const why = refusal(answer);
    if (why != null) {
      const nextWhy = h.is_empty(why.trim()) ? "Discord refused." : why;
      uiLib.toast_icon(nextWhy, "shield");
      return;
    }
    uiLib.toast_icon(pending.done, "check");
    if (pending.close) {
      if (h.is_some_and(this.view, (view) => same(view.person, pending.person))) {
        this.close();
        uiLib.clear_slot("aside");
      }
      return;
    }
    const nextView = this.view;
    if (nextView != null) {
      const nextUntil = pending.until;
      if (nextUntil != null) {
        nextView.timeout = nextUntil;
      }
      const nextRole = pending.role;
      if (nextRole != null) {
        const [role, add] = nextRole;
        h.retain(nextView.given, (id) => id !== role);
        h.retain(nextView.taken, (id) => id !== role);
        if (add) {
          nextView.given = h.append(nextView.given, role);
        } else {
          nextView.taken = h.append(nextView.taken, role);
        }
      }
    }
    this.syncTimer();
    this.draw();
  }

  /** The confirmed dialog: the call it makes. */
  confirm() {
    const takeResult = h.take(this.dialog, (v) => (this.dialog = undefined));
    if (takeResult == null) return;
    const dialog = takeResult;
    uiLib.clear_slot("dialog");
    const nextView = this.view;
    if (nextView == null) return;
    const entry = [nextView.server, nextView.person] as const;
    const [server, person] = entry;
    const name = this.whoName();
    const ask = dialog.ask;
    if (ask === "Kick") {
      const request = moderateLib.kick(server, person).withReason(dialog.reason).request();
      this.moderate(
        request,
        Object.assign(new Pending(), {
          person: h.clone(person),
          done: `Kicked ${name}`,
          close: true,
          until: undefined,
          role: undefined,
        }),
      );
    } else if (ask === "Ban") {
      const at = historyIndex(dialog.choice);
      const request = moderateLib
        .ban(server, person)
        .deleteSeconds(BAN_HISTORY[at])
        .withReason(dialog.reason)
        .request();
      this.moderate(
        request,
        Object.assign(new Pending(), {
          person: h.clone(person),
          done: `Banned ${name}`,
          close: true,
          until: undefined,
          role: undefined,
        }),
      );
    } else if (ask === "Timeout") {
      const seconds = TIMES[timeIndex(dialog.choice)];
      this.timeout(seconds, dialog.reason);
    }
  }

  /** Times them out for `seconds` (Discord counts minutes). */
  timeout(seconds: number, reason: string) {
    const nextView = this.view;
    if (nextView == null) return;
    const entry = [nextView.server, nextView.person] as const;
    const [server, person] = entry;
    const name = this.whoName();
    const request = moderateLib.timeout(server, person, h.div_ceil(seconds, 60)).withReason(reason).request();
    const until = appNowMs() + Number(seconds) * 1000;
    this.moderate(
      request,
      Object.assign(new Pending(), {
        person: h.clone(person),
        done: `Timed out ${name} for ${span(seconds)}`,
        close: false,
        until,
        role: undefined,
      }),
    );
  }

  endTimeout() {
    const nextView = this.view;
    if (nextView == null) return;
    const entry = [nextView.server, nextView.person] as const;
    const [server, person] = entry;
    const name = this.whoName();
    const request = moderateLib.end_timeout(server, person).request();
    this.moderate(
      request,
      Object.assign(new Pending(), {
        person: h.clone(person),
        done: `Removed ${name}'s timeout`,
        close: false,
        until: 0,
        role: undefined,
      }),
    );
  }

  role(role: string, add: boolean) {
    const nextView = this.view;
    if (nextView == null) return;
    const entry = [nextView.server, nextView.person] as const;
    const [server, person] = entry;
    const name = this.whoName();
    let words;
    const nextDetails = nextView.details;
    if (typeof nextDetails !== "string" && nextDetails?.variant === "Done") {
      const details = nextDetails.data;
      words = h.otherwise(
        h.map(
          details.roles.find((r) => same(r.id, role)),
          (r) => h.clone(r.name),
        ),
        () => "the role",
      );
    } else {
      words = "the role";
    }
    const request = moderateLib.role(server, person, role, add).request();
    const done = add ? `Gave ${name} ${words}` : `Took ${words} from ${name}`;
    this.moderate(
      request,
      Object.assign(new Pending(), {
        person: h.clone(person),
        done,
        close: false,
        until: undefined,
        role: [role, add],
      }),
    );
  }

  whoName() {
    const nextView = this.view;
    if (nextView != null) {
      return this.who(nextView)[0];
    } else return "";
  }

  /** The member's timeout end, while it is still ahead. */
  timedOut(now: number) {
    try {
      const view = h.requireValue(this.view);
      {
        const until = view.timeout;
        if (until != null) return h.filter(until, (nextUntil) => nextUntil > now);
      }
      const nextMember = view.member;
      if (typeof nextMember !== "string" && nextMember?.variant === "Done") {
        const member = nextMember.data;
        return h.filter(member.timed_out_until, (until) => until > now);
      } else {
        return;
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** Starts or stops the one-second timer: only while the panel is open on a timed-out member and the person chose to count down. */
  syncTimer() {
    const wants =
      this.host.boolean("timeout") && this.host.boolean("live_timeout") && this.timedOut(appNowMs()) != null;
    if (wants && !this.ticking) {
      h.timers_every(1000, "tick");
      this.ticking = true;
    } else if (!wants && this.ticking) {
      h.timers_cancel("tick");
      this.ticking = false;
    }
  }

  close() {
    this.view = undefined;
    this.dialog = undefined;
    uiLib.clear_slot("dialog");
    this.syncTimer();
  }

  draw() {
    const nextView = this.view;
    if (nextView == null) return;
    let tree;
    const panel = nextView.panel;
    if (panel === "Info") {
      tree = this.info(nextView);
    } else if (panel === "Permissions") {
      tree = this.permissions(nextView);
    }
    uiLib.set_slot(besideLib.ASIDE, tree);
  }

  /** Who the member is: the name Yapfast shows, their username, their avatar. */
  who(view: View) {
    let [name, avatar] = ["", undefined];
    const nextMember = view.member;
    if (typeof nextMember !== "string" && nextMember?.variant === "Done") {
      const member = nextMember.data;
      name = member.name;
      avatar = h.clone(member.avatar);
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
  theirRoles(view: View) {
    let ids;
    const nextMember = view.member;
    if (typeof nextMember !== "string" && nextMember?.variant === "Done") {
      const member = nextMember.data;
      ids = h.clone(member.role_ids);
    } else {
      ids = [];
    }
    let names;
    const nextProfile = view.profile;
    if (typeof nextProfile !== "string" && nextProfile?.variant === "Done") {
      const profile = nextProfile.data;
      names = h.clone(profile.role_names);
    } else {
      names = [];
    }
    if (view.given.length !== 0 || view.taken.length !== 0) {
      if (h.is_empty(ids)) {
        const nextDetails = view.details;
        if (typeof nextDetails !== "string" && nextDetails?.variant === "Done") {
          const details = nextDetails.data;
          ids = held(details.roles, view.server, [], names).map((role) => h.clone(role.id));
        }
      }
      h.retain(ids, (id) => !view.taken.some((taken) => same(taken, id)));
      for (const item of h.items(view.given)) {
        const role = item;
        if (!h.any(h.iter(ids), (id) => same(id, role))) {
          ids = h.append(ids, h.clone(role));
        }
      }
    }
    return [ids, names];
  }

  /** Their roles, highest first, from the server's roles. */
  heldRoles(view: View, roles: Role[]) {
    const theirRolesResult = this.theirRoles(view);
    const [ids, names] = theirRolesResult;
    return held(roles, view.server, ids, names);
  }

  /** What the account may do to them, from the server's roles and owner. */
  can(view: View) {
    const details = view.details;
    if (typeof details === "string" || details?.variant !== "Done") return [new Can(), undefined];
    const server = details.data;
    const nextHeld = this.heldRoles(view, server.roles);
    const isMe = h.is_some_and(this.me, (me) => same(me, view.person));
    const theirTop = h.map_or(h.first(nextHeld), 0, (role) => role.position);
    const myTop = this.myTop(view, server);
    const ranks = outranks(server, this.me, myTop, theirTop, view.person);
    const admin = nextHeld.some((role) => h.bitAnd(role.permissions, 2 ** ADMINISTRATOR) !== 0);
    return [abilities(server.my_bits, isMe, ranks, admin), myTop];
  }

  /** The account's highest role position, when its roles are known. */
  myTop(view: View, server: Server) {
    if (!view.my_roles_known) return;
    return top(server.roles, view.server, view.my_role_ids, view.my_role_names);
  }

  info(view: View) {
    try {
      const now = appNowMs();
      const format = this.host.string("date_format");
      const whoResult = this.who(view);
      const name = whoResult[0];
      const username = whoResult[1];
      const avatar = whoResult[2];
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
      const canResult = this.can(view);
      const [can, myTop] = canResult;
      const acting = this.host.boolean("actions");
      let rows = [uiLib.row([uiLib.title("Mod View")])];
      const face = uiLib.image(avatar ?? "", name);
      face.round = true;
      face.width = 80;
      face.height = 80;
      const centre = (cells: Cell[]) => {
        const row = uiLib.row(cells);
        row.center = true;
        return row;
      };
      rows = h.append(rows, centre([face]));
      rows = h.append(rows, centre([uiLib.title(name)]));
      if (!h.is_empty(username)) {
        rows = h.append(rows, centre([uiLib.muted(plain(username ?? ""))]));
      }
      let buttons = [uiLib.secondary("profile", "Profile")];
      if (acting && can.kick) {
        buttons = h.append(buttons, uiLib.danger("kick", "Kick"));
      }
      if (acting && can.ban) {
        buttons = h.append(buttons, uiLib.danger("ban", "Ban"));
      }
      rows = h.append(rows, centre(buttons));
      rows = h.append(
        rows,
        centre([
          uiLib.icon_button("copy_id", "id", "Copy ID"),
          uiLib.icon_button("copy_mention", "copy", "Copy mention"),
          uiLib.icon_button("refresh", "refresh", "Refresh"),
        ]),
      );
      const timed = this.timedOut(now);
      let entry;
      let until;
      if (this.host.boolean("timeout") && ((entry = timed), entry != null) && ((until = entry), true)) {
        const seconds = Math.trunc(h.saturating_sub(until, now) / 1000);
        const words = seconds === 0 ? "Timed Out · ending" : `Timed Out · ${left(seconds)} left`;
        let cells = [uiLib.toned(uiLib.icon_text("clock", words), "danger")];
        if (acting && can.timeout) {
          cells = h.append(cells, uiLib.at_end(uiLib.secondary("end_timeout", "Remove")));
        }
        rows = h.append(rows, uiLib.row(cells));
      } else {
        let nextEntry;
        let why;
        if (
          this.host.boolean("timeout") &&
          ((nextEntry = view.member), typeof nextEntry !== "string" && nextEntry?.variant === "Failed") &&
          ((why = h.get(nextEntry, "data")), true)
        ) {
          rows = h.append(
            rows,
            uiLib.row([uiLib.tip(uiLib.icon_muted("clock", "Their timeout couldn't be read"), why)]),
          );
        }
      }
      if (acting && can.timeout && timed == null) {
        rows = h.append(rows, uiLib.row([uiLib.secondary("timeout", "Timeout")]));
        if (this.host.boolean("quick_timeouts")) {
          rows = h.append(rows, uiLib.row([uiLib.muted("Time out for")]));
          const cells = h.collect(
            h.map(h.enumerate(h.iter(QUICK)), (item) => {
              const [at, words] = item;
              return uiLib.tip(
                uiLib.small(uiLib.secondary(`quick:${at}`, words)),
                `Time out for ${span(TIMES[at])} at once`,
              );
            }),
          );
          rows = h.append(rows, uiLib.row([uiLib.grid(3, cells)]));
        }
      }
      const days = Math.trunc(h.clamp(integerSetting(this.host, "new_account_days"), 0, 90));
      let signals = [];
      if (
        this.host.boolean("signals") &&
        days > 0 &&
        createdMs !== 0 &&
        h.saturating_sub(now, createdMs) < days * DAY_MS
      ) {
        signals.push(
          line("calendar", "New account", uiLib.muted(ago(h.saturating_sub(now, createdMs))), "warning"),
        );
      }
      if (signals.length !== 0) {
        rows = h.append(rows, uiLib.row([uiLib.caption("Signals")]));
        rows = h.extended(rows, signals);
      }
      if (this.host.boolean("activity")) {
        rows = h.append(rows, uiLib.row([uiLib.caption("Server activity")]));
        rows = h.append(rows, line("message", "Messages", countCell(view.counts[0]), undefined));
        if (view.counted) {
          rows = h.append(rows, line("chain", "Links", countCell(view.counts[1]), undefined));
          rows = h.append(
            rows,
            line(
              "image",
              "Media",
              uiLib.tip(
                countCell(media(view.counts[2], view.counts[3])),
                "Pictures and videos (a message with both counts twice)",
              ),
              undefined,
            ),
          );
        } else {
          rows = h.append(
            rows,
            line("chain", "Links", uiLib.small(uiLib.secondary("count", "Count")), undefined),
          );
          rows = h.append(
            rows,
            line("image", "Media", uiLib.small(uiLib.secondary("count", "Count")), undefined),
          );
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
      const nextHeld = h.map(nextServer, (server) => this.heldRoles(view, server.roles)) ?? [];
      const owner = h.is_some_and(nextServer, (server) =>
        h.is_some_and(server.owner, (owner) => same(owner, view.person)),
      );
      if (this.host.boolean("mod_permissions")) {
        rows = h.append(rows, uiLib.row([uiLib.caption("Mod permissions")]));
        const nextEntry = nextServer;
        if (nextEntry == null) {
          let words;
          const nextDetails = view.details;
          if (typeof nextDetails !== "string" && nextDetails?.variant === "Failed") {
            const why = nextDetails.data;
            words = returnCell("Their permissions couldn't be read", why);
          } else {
            words = uiLib.spinner("Reading the server's roles");
          }
          rows = h.append(rows, uiLib.row([words]));
        } else {
          const server = nextEntry;
          const all = granted(server.roles, view.server, nextHeld, owner);
          const mods = all.filter(
            (nextGranted) => h.contains(MOD_PERMISSIONS, nextGranted.bit) && info(nextGranted.bit) != null,
          );
          if (owner) {
            rows = h.append(
              rows,
              uiLib.row([
                uiLib.tip(
                  uiLib.icon_text("crown", "Server Owner"),
                  "They own the server, which gives every permission.",
                ),
              ]),
            );
          }
          if (mods.length === 0) {
            rows = h.append(rows, uiLib.row([uiLib.muted("No Mod Permissions")]));
          } else {
            const chips = h.collect(
              h.filter_map(h.iter(mods), (nextGranted) => {
                try {
                  const requireValueResult = h.requireValue(info(nextGranted.bit));
                  const title = requireValueResult[1];
                  const text = requireValueResult[2];
                  const chip = uiLib.tip(uiLib.icon_text("shield", title), text);
                  return h.contains(ELEVATED, nextGranted.bit) ? uiLib.toned(chip, "danger") : chip;
                } catch (error) {
                  return h.propagate(error);
                }
              }),
            );
            rows = h.append(rows, uiLib.row(chips));
          }
          if (this.host.boolean("all_permissions")) {
            rows = h.append(
              rows,
              uiLib.row([
                uiLib.icon_text("shield", "All Granted Permissions"),
                uiLib.at_end(uiLib.icon_button("perms", "chevron-right", "Every permission they hold")),
                uiLib.at_end(uiLib.muted(h.to_string(all.length))),
              ]),
            );
          }
        }
      }
      if (this.host.boolean("roles")) {
        rows = h.append(rows, uiLib.row([uiLib.caption("Roles")]));
        const editing = acting && this.host.boolean("role_edits") && can.roles;
        const nextEntry = nextServer;
        if (nextEntry != null) {
          const server = nextEntry;
          for (const item of h.items(nextHeld)) {
            const role = item;
            const chip = uiLib.swatch(`#${h.format(role.colour ?? GREY, "06x")}`, role.name);
            if (editing && mayGrant(role, server, this.me, myTop)) {
              rows = h.append(
                rows,
                uiLib.row([
                  chip,
                  uiLib.at_end(
                    uiLib.tip(
                      uiLib.icon_button(`rm:${role.id}`, "close", `Remove ${role.name}`),
                      `Take ${role.name} from them`,
                    ),
                  ),
                ]),
              );
            } else {
              rows = h.append(rows, uiLib.row([chip]));
            }
          }
          if (nextHeld.length === 0) {
            const waiting = view.profile === "Waiting";
            rows = h.append(
              rows,
              uiLib.row([waiting ? uiLib.spinner("Reading their roles") : uiLib.muted("No Roles")]),
            );
          }
          if (editing) {
            for (const item of h.items(
              h
                .filter(
                  h.iter(server.roles),
                  (role) =>
                    !same(role.id, view.server) &&
                    !nextHeld.some((h150) => h.equal(h150.id, role.id)) &&
                    mayGrant(role, server, this.me, myTop),
                )
                .take(60),
            )) {
              const role = item;
              rows = h.append(
                rows,
                uiLib.row([uiLib.with_icon(uiLib.ghost(`add:${role.id}`, `Add ${role.name}`), "plus")]),
              );
            }
          }
        } else {
          let chips: Cell[];
          const value153 = view.profile;
          if (typeof value153 !== "string" && value153?.variant === "Done") {
            const profile = value153.data;
            chips = profile.role_names.map((nextName) => uiLib.swatch(`#${h.format(GREY, "06x")}`, nextName));
          } else {
            chips = [];
          }
          if (chips.length === 0) {
            const waiting = view.details === "Waiting" && view.profile === "Waiting";
            rows = h.append(
              rows,
              uiLib.row([waiting ? uiLib.spinner("Reading their roles") : uiLib.muted("No Roles")]),
            );
          } else {
            rows = h.extended(
              rows,
              h.map(h.iter(chips), (chip) => uiLib.row([chip])),
            );
          }
        }
      }
      if (this.host.boolean("account")) {
        rows = h.append(rows, uiLib.row([uiLib.caption("Account")]));
        if (createdMs !== 0) {
          rows = h.append(
            rows,
            line(
              "user",
              "Discord Join Date",
              uiLib.muted(date(createdMs, this.offset_minutes, format)),
              undefined,
            ),
          );
        }
        let nextJoined;
        const value158 = view.profile;
        if (typeof value158 !== "string" && value158?.variant === "Done") {
          const profile = value158.data;
          const joined_ms = profile.joined_ms;
          if (joined_ms != null) {
            nextJoined = uiLib.muted(date(joined_ms, this.offset_minutes, format));
          } else {
            nextJoined = uiLib.muted("Unknown");
          }
        } else if (typeof value158 !== "string" && value158?.variant === "Failed") {
          const why = value158.data;
          nextJoined = uiLib.tip(uiLib.muted("Unknown"), why);
        } else if (value158 === "Waiting") {
          nextJoined = uiLib.spinner("");
        }
        rows = h.append(rows, line("users", "Server Join Date", nextJoined, undefined));
      }
      return uiLib.tree(rows);
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** All Granted Permissions: each permission they hold, what it allows and the roles that give it; first what this channel's overwrites change. */
  permissions(view: View) {
    const whoResult = this.who(view);
    const name = whoResult[0];
    let rows = [uiLib.row([uiLib.title("All Granted Permissions")])];
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.icon_button("back", "chevron-left", "Back"),
        uiLib.muted(`Mod View · ${plain(name ?? "")}`),
      ]),
    );
    const details = view.details;
    if (typeof details === "string" || details?.variant !== "Done") {
      rows = h.append(rows, uiLib.row([uiLib.muted("The server's roles haven't been read.")]));
      return uiLib.tree(rows);
    }
    const server = details.data;
    const nextHeld = this.heldRoles(view, server.roles);
    const owner = h.is_some_and(server.owner, (owner) => same(owner, view.person));
    const all = granted(server.roles, view.server, nextHeld, owner);
    if (all.length === 0) {
      rows = h.append(
        rows,
        uiLib.row([uiLib.empty_state("shield", "No permissions", "They hold none in this server.")]),
      );
    }
    const entry = [view.access_room, view.access] as const;
    if (entry[0] != null && entry[1] != null) {
      const [room, access] = entry;
      const heading = room.name.length === 0 ? "In this channel" : `In #${room.name}`;
      rows = h.append(rows, uiLib.row([uiLib.caption(heading)]));
      if (typeof access !== "string" && access?.variant === "Done" && owner) {
        rows = h.append(rows, uiLib.row([uiLib.muted("They own the server: no overwrite applies to them.")]));
      } else if (typeof access !== "string" && access?.variant === "Done") {
        const overwrites = access.data;
        const theirRolesResult = this.theirRoles(view);
        const ids = theirRolesResult[0];
        const nextIds = h.is_empty(ids) ? nextHeld.map((role) => h.clone(role.id)) : ids;
        const base = baseBits(server.roles, view.server, nextHeld);
        const now = effective(base, view.server, nextIds, view.person, overwrites);
        const changes = now === h.MAX ? [] : channelChanges(base, now);
        if (changes.length === 0) {
          rows = h.append(rows, uiLib.row([uiLib.muted("Its overwrites change nothing for them.")]));
        }
        for (const item of h.items(changes)) {
          const [bit, allowed] = item;
          const infoResult = info(bit);
          if (infoResult == null) continue;
          const title = infoResult[1];
          const text = infoResult[2];
          const end = allowed
            ? uiLib.toned(uiLib.muted("Allowed here"), "success")
            : uiLib.toned(uiLib.muted("Denied here"), "danger");
          rows = h.append(
            rows,
            uiLib.row([
              uiLib.tip(uiLib.icon_text(allowed ? "check" : "ban", title), text),
              uiLib.at_end(end),
            ]),
          );
        }
      } else if (typeof access !== "string" && access?.variant === "Failed") {
        const why = access.data;
        rows = h.append(rows, uiLib.row([returnCell("This channel's overwrites couldn't be read", why)]));
      } else if (access === "Waiting") {
        rows = h.append(rows, uiLib.row([uiLib.spinner("Reading this channel's overwrites")]));
      }
      rows = h.append(rows, uiLib.row([uiLib.caption("In the server")]));
    }
    for (const nextGranted of h.items(all)) {
      const infoResult = info(nextGranted.bit);
      if (infoResult == null) continue;
      const group = infoResult[0];
      const title = infoResult[1];
      const text = infoResult[2];
      let marks = group;
      if (h.contains(ELEVATED, nextGranted.bit)) {
        marks += " · Elevated";
      }
      if (h.contains(MOD_PERMISSIONS, nextGranted.bit)) {
        marks += " · Moderator";
      }
      const who = h.clone(nextGranted.roles);
      if (nextGranted.owner) {
        h.insert(who, 0, "Server Owner");
      }
      const sub = `${marks}\n${text}\n${who.join(", ")}`;
      const count = `${h.len(who)} Role${h.len(who) === 1 ? "" : "s"}`;
      rows = h.append(rows, uiLib.row([uiLib.list_row("", title, sub, false, [uiLib.muted(count)])]));
    }
    return uiLib.tree(rows);
  }

  /** The Kick, Ban or Time out dialog, as Yapfast's own member menu words it. */
  openDialog(ask: string) {
    const name = this.whoName();
    const promptResult = prompt(ask, name ?? "");
    if (!promptResult) return;
    const title = promptResult[0];
    const text = promptResult[1];
    const heading = promptResult[2];
    const confirm = promptResult[3];
    let choices;
    if (ask === "Timeout") {
      choices = TIMES.map((seconds) => span(seconds));
    } else if (ask === "Ban") {
      choices = BAN_HISTORY.map((seconds) => history(seconds));
    } else if (ask === "Kick") {
      choices = [];
    }
    const choice = h.clone(h.first(choices)) ?? "";
    let rows = [uiLib.row([uiLib.title(title)]), uiLib.row([uiLib.muted(text)])];
    if (!h.is_empty(choices)) {
      rows = h.append(rows, uiLib.row([uiLib.caption(heading)]));
      const options = h.collect(h.map(h.iter(choices), h.as_str));
      rows = h.append(rows, uiLib.row([uiLib.dropdown("choice", heading, options, choice)]));
    }
    rows = h.append(rows, uiLib.row([uiLib.input("reason", "Reason (optional)", "")]));
    rows = h.append(rows, uiLib.dialog_buttons(["cancel", "Cancel"], ["confirm", confirm], "danger"));
    const person = h.map(this.view, (view) => view.person) ?? "";
    this.dialog = Object.assign(new Dialog(), {
      ask,
      reason: "",
      choice,
    });
    uiLib.dialog_about(person, uiLib.tree(rows));
  }

  page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Moderation, in one panel beside the channel: it acts on a member as their menu does. Kick, Ban and Time out ask first, as Yapfast's own menu does, and the one-click times and role changes act at once, so each is the account's own action, in the server's audit log. It reads what Yapfast already knows, their profile from Discord and, with Server activity on, one search of messages when it opens (three more when you press Count).",
        ),
      ]),
    ];
    rows = h.extended(rows, formSections(SECTIONS));
    rows = h.append(rows, uiLib.row([uiLib.caption("Servers")]));
    rows = h.extended(
      rows,
      this.picker.rows("Where the Open in Mod View row shows. A server counts for all its channels."),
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
      this.checkRow();
      this.syncTimer();
      this.draw();
    }
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleEvent(event: Event) {
    this.start();
    if (event?.kind === "room_selected") {
      const room = event.room ?? "";
      this.room = h.and_then(event.payload, (view) => {
        const entry = [h.get(view, "dm"), h.get(view, "server")] as const;
        if (entry[0] === false && entry[1] != null) {
          const server = entry[1];
          return Object.assign(new Room(), {
            id: h.get(view, "id"),
            server,
            name: h.get(view, "name"),
          });
        } else {
          return;
        }
      });
      const nextView = this.view;
      if (nextView != null) {
        if (
          !h.is_some_and(room_parts(room), (item) => {
            const server = item[0];
            return same(server, nextView.server);
          })
        ) {
          this.close();
          uiLib.clear_slot(besideLib.ASIDE);
        }
      }
      this.checkRow();
    }
  }

  handleTimer(tag: string) {
    if (tag === "tick") {
      this.syncTimer();
      if (this.view != null) {
        this.draw();
      }
    }
  }

  handleInput(input: Input) {
    this.start();
    if (input.kind === "widget" && input.slot === "menu.user" && input.id === "open") {
      const subject = input.subject;
      this.open(subject);
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const value = input.value;
      if (id === "reason") {
        const nextDialog = this.dialog;
        if (nextDialog != null) {
          nextDialog.reason = value;
        }
      } else if (id === "choice") {
        const nextDialog = this.dialog;
        if (nextDialog != null) {
          nextDialog.choice = value;
        }
      } else if (id === "confirm") {
        this.confirm();
      } else if (id === "cancel") {
        this.dialog = undefined;
        uiLib.clear_slot("dialog");
      }
    } else if (input.kind === "widget" && input.slot === besideLib.ASIDE) {
      const id = input.id;
      const nextView = this.view;
      if (nextView == null) return;
      const entry = [nextView.person, nextView.server] as const;
      const [person, server] = entry;
      if (id === "profile") {
        uiLib.open_profile(person, server);
      } else if (id === "copy_id") {
        post("clipboard.write", {
          text: bare(person),
        });
        uiLib.toast_icon("Copied their ID", "check");
      } else if (id === "copy_mention") {
        post("clipboard.write", {
          text: h.otherwise(user_mention(person), () => `<@${bare(person)}>`),
        });
        uiLib.toast_icon("Copied their mention", "check");
      } else if (id === "refresh") {
        this.refresh();
      } else if (id === "kick") {
        this.openDialog("Kick");
      } else if (id === "ban") {
        this.openDialog("Ban");
      } else if (id === "timeout") {
        this.openDialog("Timeout");
      } else if (id === "end_timeout") {
        this.endTimeout();
      } else if (id === "count") {
        const view191 = this.view;
        if (view191 != null) {
          if (!view191.counted) {
            view191.counted = true;
            view191.queue = h.collect(h.rev(h.range(1, SEARCHES.length)));
          }
        }
        this.draw();
        this.nextSearch();
      } else if (id === "perms") {
        const room = h.clone(this.room);
        const channel = this.host.boolean("channel_access");
        let ask = undefined;
        const view193 = this.view;
        if (view193 != null) {
          view193.panel = "Permissions";
          let value194;
          let nextRoom;
          if (channel && ((value194 = room), value194 != null) && ((nextRoom = value194), true)) {
            ask = [h.clone(nextRoom.id), view193.serial];
            view193.access = "Waiting";
            view193.access_room = nextRoom;
          } else {
            view193.access = undefined;
            view193.access_room = undefined;
          }
        }
        this.draw();
        const nextEntry = ask;
        if (nextEntry != null) {
          const [nextRoom, serial] = nextEntry;
          const tag = `access:${serial}`;
          const answer = serverOverwrites(nextRoom).ask(this.host, tag);
          if (answer != null) {
            this.handleReply(tag, answer);
          }
        }
      } else if (id === "back") {
        const view200 = this.view;
        if (view200 != null) {
          view200.panel = "Info";
        }
        this.draw();
      } else {
        const filterResult = h.filter(
          h.and_then(h.strip_prefix(id, "quick:"), (index) => h.ok(h.parse(index))),
          (index) => index < TIMES.length,
        );
        if (filterResult != null) {
          const index = filterResult;
          this.timeout(TIMES[index], "");
        } else {
          const role = h.strip_prefix(id, "rm:");
          if (role != null) {
            this.role(role, false);
          } else {
            const role = h.strip_prefix(id, "add:");
            if (role != null) {
              this.role(role, true);
            }
          }
        }
      }
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        this.picker.refresh(this.host);
        this.page();
      } else if (this.picker.handleInput(this.host, id, value) || this.picker.takeRedraw()) {
        this.page();
        this.checkRow();
      }
    } else if (input.kind === "dismissed" && input.slot === besideLib.ASIDE) {
      this.close();
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      this.dialog = undefined;
    }
  }
}

const plugin = new ModViewLite();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
