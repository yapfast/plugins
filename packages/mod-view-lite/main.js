import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as besideLib from "../../kit/beside";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as moderateLib from "../../kit/moderate";
import * as permsLib from "./perms";
import * as requestLib from "../../kit/request";
import * as scopeLib from "../../kit/scope";
import * as serverLib from "../../kit/server";
import * as textLib from "../../kit/text";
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
export function bare(id) {
  return h.otherwise(textLib.discord_id(id), () => h.rsplit(id, ":").next() ?? id);
}
export function same(a, b) {
  return h.equal(a, b) || h.equal(bare(a), bare(b));
}
export function plain(words) {
  let out = "";
  for (const item1 of h.items(h.chars(words))) {
    let c = item1;
    if (h.contains("\\`*_{}[]()#+-.!~<>|:@", c)) {
      out = h.append(out, "\\");
    }

    out = h.append(out, c);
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
export function date(ms, offset_minutes, format) {
  let days = h.div_euclid(Math.trunc(h.integer(ms) / 1000) + offset_minutes * 60, 86_400);
  let z = days + 719_468;
  let era = h.div_euclid(z, 146_097);
  let doe = z - era * 146_097;
  let yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  let doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  let mp = Math.trunc((5 * doy + 2) / 153);
  let day = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  let month2;
  if (mp < 10) {
    month2 = mp + 3;
  } else {
    month2 = mp - 9;
  }

  let year = yoe + era * 400 + Number(month2 <= 2);
  let name = MONTHS[h.integer(month2 - 1)];
  {
    const value3 = format;
    if (value3 === "mdy_long") {
      return `${name} ${day}, ${year}`;
    } else if (value3 === "dmy_short") {
      return `${day} ${name.slice(0, 3)} ${year}`;
    } else if (value3 === "iso") {
      return `${year}-${h.format(month2, "02")}-${h.format(day, "02")}`;
    } else {
      return `${day} ${name} ${year}`;
    }
  }
}
export function created(id) {
  return h.discord_snowflake_ms(bare(id)) ?? 0;
}
export function left(seconds) {
  let parts = [
    [Math.trunc(seconds / 86_400), "d"],
    [Math.trunc(seconds / 3_600) % 24, "h"],
    [Math.trunc(seconds / 60) % 60, "m"],
    [seconds % 60, "s"],
  ];
  let first =
    h.position(h.iter(parts), (arg4) => {
      let count = arg4[0];
      return count > 0;
    }) ?? 3;
  return h
    .collect(
      h.map(h.iter(parts.slice(first, undefined)), (arg5) => {
        let count = arg5[0];
        let unit = arg5[1];
        return `${count}${unit}`;
      }),
    )
    .join(" ");
}
export function ago(ms) {
  let seconds = Math.trunc(ms / 1000);
  let value7 = (() => {
    const value6 = seconds;
    if (value6 >= 0 && value6 <= 59) {
      return "just now";
    } else if (value6 >= 60 && value6 <= 3599) {
      return [Math.trunc(seconds / 60), "minute"];
    } else if (value6 >= 3600 && value6 <= 86_399) {
      return [Math.trunc(seconds / 3600), "hour"];
    } else {
      return [Math.trunc(seconds / 86_400), "day"];
    }
  })();
  let count = value7[0];
  let unit = value7[1];
  return `${count} ${unit}${(() => {
    if (h.equal(count, 1)) {
      return "";
    } else {
      return "s";
    }
  })()} ago`;
}
export function parse_roles(details) {
  try {
    return h.collect(
      h.filter_map(h.iter(h.as_array(details?.["roles"])), (role) => {
        try {
          return Object.assign(new Role(), {
            id: h.requireValue(h.as_str(role?.["id"])),
            name: h.as_str(role?.["name"]) ?? "",
            colour: h.filter(
              h.map(h.as_u64(role?.["colour"]), (colour) => h.integer(colour)),
              (colour) => !h.equal(colour, 0),
            ),
            position: h.as_i64(role?.["position"]) ?? 0,
            permissions: h.and_then(h.as_str(role?.["permissions"]), (bits8) => h.ok(h.parse(bits8))) ?? 0,
            managed: h.as_bool(role?.["managed"]) ?? false,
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
export function parse_server(details) {
  return Object.assign(new Server(), {
    roles: parse_roles(details),
    owner: h.map(
      h.filter(h.as_str(details?.["owner"]), (owner) => !h.is_empty(owner)),
      h.to_owned,
    ),
    my_bits: bits(h.as_str(details?.["permissions"]) ?? "0"),
  });
}
export function bits(text) {
  return h.parse(text.trim()) ?? 0;
}
export function may_open(permissions) {
  return h.any(h.iter(OPENS), (bit) => !h.equal(h.bitAnd(permissions, 2 ** bit), 0));
}
export function held(roles, server, ids, names) {
  let found = h.collect(
    h.filter(
      h.filter(h.iter(roles), (role) => !same(role.id, server)),
      (role) => {
        if (h.is_empty(ids)) {
          return h.any(h.iter(names), (name) => h.equal(name, role.name));
        } else {
          return h.any(h.iter(ids), (id) => same(id, role.id));
        }
      },
    ),
  );
  h.sort_by_key(found, (role) => -role.position);
  return found;
}
export function base_bits(roles, server, held9) {
  let everyone = h.map_or(
    h.find(h.iter(roles), (role) => same(role.id, server)),
    0,
    (role) => role.permissions,
  );
  return h.fold(h.iter(held9), everyone, (base, role) => h.bitOr(base, role.permissions));
}
export function granted(roles, server, held10, owner) {
  let everyone = h.find(h.iter(roles), (role) => same(role.id, server));
  let chain = h.collect(h.map(h.iter(held10), (role) => [h.as_str(role.name), role.permissions]));
  chain = h.append(chain, ["@everyone", h.map_or(everyone, 0, (role) => role.permissions)]);
  let base = h.fold(h.iter(chain), 0, (base, arg11) => {
    let bits12 = arg11[1];
    return h.bitOr(base, bits12);
  });
  let all = owner || !h.equal(h.bitAnd(base, 2 ** ADMINISTRATOR), 0);
  return h.collect(
    h.map(
      h.filter(
        h.flat_map(h.iter(permsLib.GROUPS), (arg18) => {
          let list = arg18[1];
          return h.iter(list);
        }),
        (arg17) => {
          let bit = arg17[0];
          return all || !h.equal(h.bitAnd(base, 2 ** bit), 0);
        },
      ),
      (arg13) => {
        let bit = arg13[0];
        return Object.assign(new Granted(), {
          bit: bit,
          roles: h.collect(
            h.map(
              h.filter(h.iter(chain), (arg15) => {
                let bits16 = arg15[1];
                return (
                  !h.equal(h.bitAnd(bits16, 2 ** ADMINISTRATOR), 0) || !h.equal(h.bitAnd(bits16, 2 ** bit), 0)
                );
              }),
              (arg14) => {
                let name = arg14[0];
                return name;
              },
            ),
          ),
          owner: owner,
        });
      },
    ),
  );
}
export function info(bit) {
  return h.find_map(h.iter(permsLib.GROUPS), (arg19) => {
    let group = arg19[0];
    let list = arg19[1];
    return h.map(
      h.find(h.iter(list), (arg21) => {
        let b = arg21[0];
        return h.equal(b, bit);
      }),
      (arg20) => {
        let title = arg20[1];
        let text = arg20[2];
        return [group, title, text];
      },
    );
  });
}
export function top(roles, server, ids, names) {
  return h.map_or(h.first(held(roles, server, ids, names)), 0, (role) => role.position);
}
export function outranks(server, me, my_top, their_top, person) {
  try {
    let owner = server.owner;
    if (h.is_some_and(owner, (owner22) => same(owner22, person))) {
      return false;
    }

    if (
      h.is_some_and(h.zip(owner, me), (arg23) => {
        let owner24 = arg23[0];
        let me25 = arg23[1];
        return same(owner24, me25);
      })
    ) {
      return true;
    }

    return h.requireValue(my_top) > their_top;
  } catch (error) {
    return h.propagate(error);
  }
}
export function abilities(my_bits, is_me, ranks, target_admin) {
  let has = (bit) =>
    !h.equal(h.bitAnd(my_bits, 2 ** bit), 0) || !h.equal(h.bitAnd(my_bits, 2 ** ADMINISTRATOR), 0);
  let may = (bit) => !is_me && has(bit) && !h.equal(ranks, false);
  return Object.assign(new Can(), {
    timeout: may(TIMEOUT) && !target_admin,
    kick: may(KICK),
    ban: may(BAN),
    roles: !is_me && has(MANAGE_ROLES) && !h.equal(ranks, false),
  });
}
export function may_grant(role, server, me, my_top) {
  let has =
    !h.equal(h.bitAnd(server.my_bits, 2 ** MANAGE_ROLES), 0) ||
    !h.equal(h.bitAnd(server.my_bits, 2 ** ADMINISTRATOR), 0);
  if (!has || role.managed) {
    return false;
  }

  if (
    h.is_some_and(h.zip(server.owner, me), (arg26) => {
      let owner = arg26[0];
      let me27 = arg26[1];
      return same(owner, me27);
    })
  ) {
    return true;
  }

  return h.is_some_and(my_top, (top28) => role.position < top28);
}
export function effective(base, server, ids, person, overwrites) {
  if (!h.equal(h.bitAnd(base, 2 ** ADMINISTRATOR), 0)) {
    return h.MAX;
  }

  let bits29 = base;
  {
    let value30;
    let everyone;
    if (
      ((value30 = h.find(h.iter(overwrites), (o) => o.$is_role() && same(o.id, server))), value30 != null) &&
      ((everyone = value30), true)
    ) {
      bits29 = h.bitOr(h.bitRemove(bits29, everyone.$deny_bits()), everyone.$allow_bits());
    }
  }
  let value31 = [0, 0];
  let allow = value31[0];
  let deny = value31[1];
  for (const item32 of h.items(
    h.filter(
      h.iter(overwrites),
      (o) => o.$is_role() && !same(o.id, server) && h.any(h.iter(ids), (id) => same(id, o.id)),
    ),
  )) {
    let overwrite = item32;
    allow = h.bitOr(allow, overwrite.$allow_bits());
    deny = h.bitOr(deny, overwrite.$deny_bits());
  }
  bits29 = h.bitOr(h.bitRemove(bits29, deny), allow);
  {
    let value33;
    let own;
    if (
      ((value33 = h.find(h.iter(overwrites), (o) => !o.$is_role() && same(o.id, person))), value33 != null) &&
      ((own = value33), true)
    ) {
      bits29 = h.bitOr(h.bitRemove(bits29, own.$deny_bits()), own.$allow_bits());
    }
  }
  return bits29;
}
export function channel_changes(base, effective34) {
  return h.collect(
    h.filter_map(
      h.flat_map(h.iter(permsLib.GROUPS), (arg37) => {
        let list = arg37[1];
        return h.iter(list);
      }),
      (arg35) => {
        let bit = arg35[0];
        let value36 = [!h.equal(h.bitAnd(base, 2 ** bit), 0), !h.equal(h.bitAnd(effective34, 2 ** bit), 0)];
        let had = value36[0];
        let has = value36[1];
        return !h.equal(had, has) ? [bit, has] : undefined;
      },
    ),
  );
}
export const TIMES = [60, 300, 600, 3600, 86_400, 604_800];
export const QUICK = ["60s", "5m", "10m", "1h", "1d", "1w"];
export const BAN_HISTORY = [0, 3600, 6 * 3600, 12 * 3600, 24 * 3600, 3 * 86_400, 7 * 86_400];
export function span(seconds) {
  let value39 = (() => {
    const value38 = seconds;
    if (
      true &&
      (() => {
        let s = value38;
        return h.equal(s % (7 * 86_400), 0);
      })()
    ) {
      let s = value38;
      return [Math.trunc(s / (7 * 86_400)), "week"];
    } else if (
      true &&
      (() => {
        let s = value38;
        return h.equal(s % 86_400, 0);
      })()
    ) {
      let s = value38;
      return [Math.trunc(s / 86_400), "day"];
    } else if (
      true &&
      (() => {
        let s = value38;
        return h.equal(s % 3600, 0);
      })()
    ) {
      let s = value38;
      return [Math.trunc(s / 3600), "hour"];
    } else if (
      true &&
      (() => {
        let s = value38;
        return h.equal(s % 60, 0) && s > 60;
      })()
    ) {
      let s = value38;
      return [Math.trunc(s / 60), "minute"];
    } else {
      let s = value38;
      return [s, "second"];
    }
  })();
  let count = value39[0];
  let unit = value39[1];
  return `${count} ${unit}${(() => {
    if (h.equal(count, 1)) {
      return "";
    } else {
      return "s";
    }
  })()}`;
}
export function history(seconds) {
  const value40 = Math.trunc(seconds / 3600);
  if (value40 === 0) {
    return "Don't delete any";
  } else if (value40 === 1) {
    return "The last hour";
  } else if (
    true &&
    (() => {
      let hours = value40;
      return hours <= 24;
    })()
  ) {
    let hours = value40;
    return `The last ${hours} hours`;
  } else {
    let hours = value40;
    return `The last ${Math.trunc(hours / 24)} days`;
  }
}
export function prompt(ask, name) {
  let who = plain(name);
  {
    const value41 = ask;
    if (value41 === "Timeout") {
      return [
        `Time out ${name}`,
        `Until it ends, ${who} can read the server but can't send messages, react, or join voice. The reason goes in the server's audit log.`,
        "DURATION",
        "Time out",
      ];
    } else if (value41 === "Kick") {
      return [
        `Kick ${name}?`,
        `${who} can join again with a new invite. The reason goes in the server's audit log.`,
        "",
        "Kick",
      ];
    } else if (value41 === "Ban") {
      return [
        `Ban ${name}?`,
        `${who} can't join again until unbanned. The reason goes in the server's audit log.`,
        "DELETE THEIR MESSAGES FROM",
        "Ban",
      ];
    }
  }
}
export function media(images, videos) {
  const value42 = [images, videos];
  if (value42[0]?.variant === "Total" && value42[1]?.variant === "Total") {
    let a = value42[0].data;
    let b = value42[1].data;
    return { variant: "Total", data: a + b };
  } else if (value42[0]?.variant === "Failed" || value42[1]?.variant === "Failed") {
    let why = value42[1].data;
    return { variant: "Failed", data: h.clone(why) };
  } else if (value42[0] === "Indexing" || value42[1] === "Indexing") {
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
export function time_index(words) {
  return h.position(h.iter(TIMES), (seconds) => h.equal(span(seconds), words)) ?? 0;
}
export function history_index(words) {
  return h.position(h.iter(BAN_HISTORY), (seconds) => h.equal(history(seconds), words)) ?? 0;
}
export function line(icon, words, value, tone) {
  let label = uiLib.icon_text(icon, words);
  return uiLib.row([
    (() => {
      let tone44 = tone;
      if (tone44 != null) {
        return uiLib.toned(label, tone44);
      } else {
        return label;
      }
    })(),
    uiLib.at_end(value),
  ]);
}
export function return_cell(words, why) {
  return uiLib.tip(uiLib.muted(words), why);
}
export function count_cell(count) {
  const value45 = count;
  if (value45 === "Waiting") {
    return uiLib.muted("…");
  } else if (value45?.variant === "Total") {
    let total = value45.data;
    return uiLib.muted(h.to_string(total));
  } else if (value45 === "Indexing") {
    return uiLib.tip(
      uiLib.muted("Indexing"),
      "Discord is still indexing this server's messages. Refresh in a while.",
    );
  } else if (value45?.variant === "Failed") {
    let why = value45.data;
    return uiLib.tip(uiLib.muted("?"), why);
  }
}
export class Role {
  id = "";
  name = "";
  colour = undefined;
  position = 0;
  permissions = 0;
  managed = false;
}
export class Server {
  roles = [];
  owner = undefined;
  my_bits = 0;
}
export class Granted {
  bit = 0;
  roles = [];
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
  avatar = undefined;
  role_ids = [];
  timed_out_until = undefined;
}
export class ProfileInfo {
  name = "";
  username = "";
  created_ms = 0;
  joined_ms = undefined;
  role_names = [];
}
export class Room {
  id = "";
  server = "";
  name = "";
}
export class View {
  serial = 0;
  server = "";
  person = "";
  member = "Waiting";
  profile = "Waiting";
  details = "Waiting";
  counts = [];
  counted = false;
  queue = [];
  asking = undefined;
  panel = "Info";
  my_role_ids = [];
  my_role_names = [];
  my_roles_known = false;
  timeout = undefined;
  given = [];
  taken = [];
  access = undefined;
  access_room = undefined;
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
  until = undefined;
  role = undefined;
}
export class ModViewLite {
  host = new hostLib.Host();
  picker = scopeLib.Picker.default_();
  started = false;
  offset_minutes = 0;
  me = undefined;
  room = undefined;
  account = Object.create(null);
  row_shown = false;
  view = undefined;
  dialog = undefined;
  pending = Object.create(null);
  serial = 0;
  ticking = false;
  $start() {
    if (this.started) {
      return;
    }

    this.started = true;
    this.host.load(manifest);
    this.host.read_all();
    this.picker.$load(this.host);
    {
      let value46;
      let locale;
      if (
        ((value46 = this.host.ask("app.locale", {}, "locale")), value46 != null && h.has(value46, "ok")) &&
        ((locale = value46.ok), true)
      ) {
        this.offset_minutes = h.as_i64(locale?.["utc_offset_minutes"]) ?? 0;
      }
    }
    this.picker.$refresh(this.host);
    this.$page();
    this.$check_row();
  }
  $call(method, payload, tag) {
    let answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.$reply(tag, answer);
    }
  }
  $check_row() {
    if (!this.host.boolean("menu_row")) {
      this.$set_row(false);
      return;
    }

    if (this.room != null) {
      this.$call("servers.list", {}, "perms");
    } else {
      this.$set_row(false);
    }
  }
  $set_row(shown) {
    if (shown) {
      uiLib.set_slot(
        "menu.user",
        uiLib.tree([uiLib.row([uiLib.menu_button("open", "Open in Mod View", "shield")])]),
      );
    } else {
      if (this.row_shown) {
        uiLib.clear_slot("menu.user");
      }
    }

    this.row_shown = shown;
  }
  $decide() {
    let value48 = h.clone(this.room);
    if (!(value48 != null)) {
      this.$set_row(false);
      return;
    }
    let room = value48;
    let permissions = h.get(this.account, bare(room.server));
    let allowed = this.picker.scope.$covers(room.id);
    let may = !this.host.boolean("only_mods") || h.is_some_and(permissions, may_open);
    this.$set_row(allowed && may);
  }
  $open(person) {
    this.serial += 1;
    this.view = undefined;
    this.dialog = undefined;
    uiLib.clear_slot("dialog");
    this.$begin(this.serial, person);
  }
  $begin(serial, person) {
    let value49 = h.clone(this.room);
    if (!(value49 != null)) {
      uiLib.toast_icon("Open a channel of a server first", "shield");
      return;
    }
    let room = value49;
    let server = h.clone(room.server);
    if (
      this.host.boolean("only_mods") &&
      h.is_some_and(h.get(this.account, bare(server)), (bits50) => !may_open(bits50))
    ) {
      uiLib.toast_icon("Mod View needs a moderation permission in this server", "shield");
      return;
    }

    this.view = Object.assign(new View(), {
      serial: serial,
      server: h.clone(server),
      person: person,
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
    this.$draw();
    this.$call("people.member", { server: server, person: person }, `member:${serial}`);
    this.$call("people.profile", { person: person, server: server }, `profile:${serial}`);
    this.$call("servers.details", { server: server }, `details:${serial}`);
    if (this.me == null) {
      this.$call("account.me", {}, "me");
    }

    {
      let value51;
      let me;
      if (((value51 = h.clone(this.me)), value51 != null) && ((me = value51), true)) {
        this.$call("people.member", { server: server, person: me }, `mine:${serial}`);
      }
    }
    if (this.host.boolean("activity")) {
      {
        let value52;
        let view;
        if (((value52 = this.view), value52 != null) && ((view = value52), true)) {
          view.queue = [0];
        }
      }
      this.$next_search();
    }
  }
  $next_search() {
    while (true) {
      let value53 = this.view;
      if (!(value53 != null)) {
        return;
      }
      let view = value53;
      if (view.asking != null) {
        return;
      }

      let value54 = view.queue.pop();
      if (!(value54 != null)) {
        return;
      }
      let index = value54;
      view.asking = index;
      let value55 = [view.serial, bare(view.server), bare(view.person)];
      let serial = value55[0];
      let place = value55[1];
      let who = value55[2];
      let tag = `search:${serial}:${index}`;
      let payload = { place: place, query: `from:${who}${SEARCHES[index]}`, offset: 0 };
      {
        const value56 = this.host.ask("messages.search", payload, tag);
        if (value56 != null) {
          let answer = value56;
          this.$reply(tag, answer);
        } else if (value56 == null) {
          return;
        }
      }
    }
  }
  $refresh() {
    let value57 = this.view;
    if (!(value57 != null)) {
      return;
    }
    let view = value57;
    let person = h.clone(view.person);
    this.$open(person);
  }
  $reply(tag, answer) {
    let words = (answer58) => {
      const value59 = answer58;
      if (value59 === "unsupported") {
        return "This Yapfast can't do that yet.";
      } else if (h.has(value59, "error")) {
        let message = value59.error?.message ?? value59.denied?.reason;
        return h.clone(message);
      } else if (h.has(value59, "denied")) {
        let reason = value59.error?.message ?? value59.denied?.reason;
        return h.clone(reason);
      } else {
        let other = value59;
        return `${h.format(other, "?")}`;
      }
    };
    if (h.equal(tag, "locale")) {
      {
        let value60;
        let locale;
        if (((value60 = answer), h.has(value60, "ok")) && ((locale = value60.ok), true)) {
          this.offset_minutes = h.as_i64(locale?.["utc_offset_minutes"]) ?? 0;
        }
      }
      return;
    }

    if (h.equal(tag, "me")) {
      {
        let value61;
        let me;
        if (((value61 = answer), h.has(value61, "ok")) && ((me = value61.ok), true)) {
          this.me = h.map(
            h.filter(h.as_str(me?.["id"]), (id) => !h.is_empty(id)),
            h.to_owned,
          );
          {
            let value62;
            let me63;
            let view;
            if (
              ((value62 = [h.clone(this.me), this.view]), value62[0] != null && value62[1] != null) &&
              ((me63 = value62[0]), true) &&
              ((view = value62[1]), true)
            ) {
              let value64 = [h.clone(view.server), view.serial];
              let server = value64[0];
              let serial = value64[1];
              this.$call("people.member", { server: server, person: me63 }, `mine:${serial}`);
            }
          }
        }
      }
      return;
    }

    if (h.equal(tag, "perms")) {
      {
        let value65;
        let servers;
        if (
          ((value65 = answer), h.has(value65, "ok") && Array.isArray(value65.ok)) &&
          ((servers = value65.ok), true)
        ) {
          for (const item66 of h.items(servers)) {
            let server = item66;
            {
              let value67;
              let id;
              if (((value67 = h.as_str(server?.["id"])), value67 != null) && ((id = value67), true)) {
                h.insert(this.account, bare(id), bits(h.as_str(server?.["permissions"]) ?? "0"));
              }
            }
          }
        }
      }
      this.$decide();
      return;
    }

    if (h.equal(tag, scopeLib.SERVERS_TAG)) {
      if (this.picker.$servers_answered(answer)) {
        this.$page();
      }

      return;
    }

    {
      let rest = h.strip_prefix(tag, "mod:");
      if (rest != null) {
        {
          let value69;
          let number;
          if (((value69 = h.parse(rest)), !h.failed(value69)) && ((number = value69), true)) {
            this.$moderated(number, answer);
          }
        }
        return;
      }
    }
    let value70 = h.split_once(tag, ":");
    if (!(value70 != null)) {
      return;
    }
    let kind = value70[0];
    let rest = value70[1];
    let value72 = (() => {
      const value71 = h.split_once(rest, ":");
      if (value71 != null) {
        let serial = value71[0];
        let extra = value71[1];
        return [serial, extra];
      } else if (value71 == null) {
        return [rest, undefined];
      }
    })();
    let serial = value72[0];
    let extra = value72[1];
    let value73 = h.parse(serial);
    if (!!h.failed(value73)) {
      return;
    }
    let serial74 = value73;
    let value75 = h.filter(this.view, (view) => h.equal(view.serial, serial74));
    if (!(value75 != null)) {
      return;
    }
    let view = value75;
    {
      const value76 = kind;
      if (value76 === "member") {
        view.member = (() => {
          const value77 = answer;
          if (
            h.has(value77, "ok") &&
            (() => {
              let member = value77.ok;
              return h.is_object(member);
            })()
          ) {
            let member = value77.ok;
            return {
              variant: "Done",
              data: Object.assign(new MemberInfo(), {
                name: h.as_str(member?.["display_name"]) ?? h.as_str(member?.["name"]) ?? "",
                avatar: h.map(
                  h.filter(h.as_str(member?.["avatar"]), (avatar) => !h.is_empty(avatar)),
                  h.to_owned,
                ),
                role_ids: h.collect(
                  h.filter_map(h.iter(h.as_array(member?.["roles"])), (role) =>
                    h.map(h.as_str(role), h.to_owned),
                  ),
                ),
                timed_out_until: h.as_u64(member?.["timed_out_until"]),
              }),
            };
          } else if (h.has(value77, "ok")) {
            return { variant: "Failed", data: "They are not in the member list Yapfast holds." };
          } else {
            let other = value77;
            return { variant: "Failed", data: words(other) };
          }
        })();
      } else if (value76 === "mine") {
        const value78 = answer;
        if (
          h.has(value78, "ok") &&
          (() => {
            let member = value78.ok;
            return h.is_object(member);
          })()
        ) {
          let member = value78.ok;

          view.my_role_ids = h.collect(
            h.filter_map(h.iter(h.as_array(member?.["roles"])), (role) => h.map(h.as_str(role), h.to_owned)),
          );
          view.my_roles_known = true;
        } else {
          {
            let value79;
            let me;
            if (((value79 = h.clone(this.me)), value79 != null) && ((me = value79), true)) {
              let server = h.clone(view.server);
              this.$call("people.profile", { person: me, server: server }, `myprofile:${serial74}`);
            }
          }
          return;
        }
      } else if (value76 === "myprofile") {
        let value80;
        let profile;
        if (((value80 = answer), h.has(value80, "ok")) && ((profile = value80.ok), true)) {
          view.my_role_names = h.collect(
            h.filter_map(h.iter(h.as_array(profile?.["role_names"])), (role) =>
              h.map(h.as_str(role), h.to_owned),
            ),
          );
          view.my_roles_known = true;
        }
      } else if (value76 === "profile") {
        view.profile = (() => {
          const value81 = answer;
          if (h.has(value81, "ok")) {
            let profile = value81.ok;
            return {
              variant: "Done",
              data: Object.assign(new ProfileInfo(), {
                name: h.as_str(profile?.["name"]) ?? "",
                username: h.as_str(profile?.["username"]) ?? "",
                created_ms: h.as_u64(profile?.["created_ms"]) ?? 0,
                joined_ms: h.filter(h.as_u64(profile?.["joined_ms"]), (joined) => !h.equal(joined, 0)),
                role_names: h.collect(
                  h.filter_map(h.iter(h.as_array(profile?.["role_names"])), (role) =>
                    h.map(h.as_str(role), h.to_owned),
                  ),
                ),
              }),
            };
          } else {
            let other = value81;
            return { variant: "Failed", data: words(other) };
          }
        })();
      } else if (value76 === "details") {
        view.details = (() => {
          const value82 = answer;
          if (h.has(value82, "ok")) {
            let details = value82.ok;
            return { variant: "Done", data: parse_server(details) };
          } else {
            let other = value82;
            return { variant: "Failed", data: words(other) };
          }
        })();
      } else if (value76 === "access") {
        view.access = (() => {
          const value83 = serverLib.overwrites_answer(answer);
          if (value83 != null) {
            let access = value83;
            return { variant: "Done", data: access.overwrites };
          } else if (value83 == null) {
            return { variant: "Failed", data: words(answer) };
          }
        })();
      } else if (value76 === "search") {
        let value84 = h.filter(
          h.and_then(extra, (index) => h.ok(h.parse(index))),
          (index) => index < h.len(SEARCHES),
        );
        if (!(value84 != null)) {
          return;
        }
        let index = value84;
        if (h.equal(view.asking, index)) {
          view.asking = undefined;
        }

        view.counts[index] = (() => {
          const value85 = answer;
          if (
            h.has(value85, "ok") &&
            (() => {
              let page = value85.ok;
              return (h.as_bool(page?.["indexing"]) ?? false) && h.equal(h.as_u64(page?.["total"]) ?? 0, 0);
            })()
          ) {
            let page = value85.ok;
            return "Indexing";
          } else if (h.has(value85, "ok")) {
            let page = value85.ok;
            return { variant: "Total", data: h.as_u64(page?.["total"]) ?? 0 };
          } else {
            let other = value85;
            return { variant: "Failed", data: words(other) };
          }
        })();
      } else {
        return;
      }
    }
    this.$sync_timer();
    this.$draw();
    if (h.equal(kind, "search")) {
      this.$next_search();
    }
  }
  $moderate(request, pending) {
    this.serial += 1;
    let number = this.serial;
    h.insert(this.pending, number, pending);
    {
      let answer = request.$ask(this.host, `mod:${number}`);
      if (answer != null) {
        this.$moderated(number, answer);
      }
    }
  }
  $moderated(number, answer) {
    let value87 = h.remove(this.pending, number);
    if (!(value87 != null)) {
      return;
    }
    let pending = value87;
    {
      let why = requestLib.refusal(answer);
      if (why != null) {
        let why89;
        if (h.is_empty(why.trim())) {
          why89 = "Discord refused.";
        } else {
          why89 = why;
        }

        uiLib.toast_icon(why89, "shield");
        return;
      }
    }
    uiLib.toast_icon(pending.done, "check");
    if (pending.close) {
      if (h.is_some_and(this.view, (view) => same(view.person, pending.person))) {
        this.$close();
        uiLib.clear_slot("aside");
      }

      return;
    }

    {
      let value90;
      let view;
      if (((value90 = this.view), value90 != null) && ((view = value90), true)) {
        {
          let value91;
          let until;
          if (((value91 = pending.until), value91 != null) && ((until = value91), true)) {
            view.timeout = until;
          }
        }
        {
          let value92;
          let role;
          let add;
          if (
            ((value92 = pending.role), value92 != null) &&
            ((role = value92[0]), true) &&
            ((add = value92[1]), true)
          ) {
            h.retain(view.given, (id) => !h.equal(id, role));
            h.retain(view.taken, (id) => !h.equal(id, role));
            if (add) {
              view.given = h.append(view.given, role);
            } else {
              view.taken = h.append(view.taken, role);
            }
          }
        }
      }
    }
    this.$sync_timer();
    this.$draw();
  }
  $confirm() {
    let value93 = h.take(this.dialog, (v) => (this.dialog = undefined));
    if (!(value93 != null)) {
      return;
    }
    let dialog = value93;
    uiLib.clear_slot("dialog");
    let value94 = this.view;
    if (!(value94 != null)) {
      return;
    }
    let view = value94;
    let value95 = [h.clone(view.server), h.clone(view.person)];
    let server = value95[0];
    let person = value95[1];
    let name = this.$who_name();
    {
      const value96 = dialog.ask;
      if (value96 === "Kick") {
        let request = moderateLib.kick(server, person).$reason(dialog.reason).$request();
        this.$moderate(
          request,
          Object.assign(new Pending(), {
            person: h.clone(person),
            done: `Kicked ${name}`,
            close: true,
            until: undefined,
            role: undefined,
          }),
        );
      } else if (value96 === "Ban") {
        let at = history_index(dialog.choice);
        let request = moderateLib
          .ban(server, person)
          .$delete_seconds(BAN_HISTORY[at])
          .$reason(dialog.reason)
          .$request();
        this.$moderate(
          request,
          Object.assign(new Pending(), {
            person: h.clone(person),
            done: `Banned ${name}`,
            close: true,
            until: undefined,
            role: undefined,
          }),
        );
      } else if (value96 === "Timeout") {
        let seconds = TIMES[time_index(dialog.choice)];
        this.$timeout(seconds, dialog.reason);
      }
    }
  }
  $timeout(seconds, reason) {
    let value97 = this.view;
    if (!(value97 != null)) {
      return;
    }
    let view = value97;
    let value98 = [h.clone(view.server), h.clone(view.person)];
    let server = value98[0];
    let person = value98[1];
    let name = this.$who_name();
    let request = moderateLib.timeout(server, person, h.div_ceil(seconds, 60)).$reason(reason).$request();
    let until = hostLib.now_ms() + Number(seconds) * 1000;
    this.$moderate(
      request,
      Object.assign(new Pending(), {
        person: h.clone(person),
        done: `Timed out ${name} for ${span(seconds)}`,
        close: false,
        until: until,
        role: undefined,
      }),
    );
  }
  $end_timeout() {
    let value99 = this.view;
    if (!(value99 != null)) {
      return;
    }
    let view = value99;
    let value100 = [h.clone(view.server), h.clone(view.person)];
    let server = value100[0];
    let person = value100[1];
    let name = this.$who_name();
    let request = moderateLib.end_timeout(server, person).$request();
    this.$moderate(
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
  $role(role, add) {
    let value101 = this.view;
    if (!(value101 != null)) {
      return;
    }
    let view = value101;
    let value102 = [h.clone(view.server), h.clone(view.person)];
    let server = value102[0];
    let person = value102[1];
    let name = this.$who_name();
    let words103;
    {
      const value104 = view.details;
      if (value104?.variant === "Done") {
        let details = value104.data;
        words103 = h.otherwise(
          h.map(
            h.find(h.iter(details.roles), (r) => same(r.id, role)),
            (r) => h.clone(r.name),
          ),
          () => "the role",
        );
      } else {
        words103 = "the role";
      }
    }
    let request = moderateLib.role(server, person, role, add).$request();
    let done105;
    if (add) {
      done105 = `Gave ${name} ${words103}`;
    } else {
      done105 = `Took ${words103} from ${name}`;
    }

    this.$moderate(
      request,
      Object.assign(new Pending(), {
        person: h.clone(person),
        done: done105,
        close: false,
        until: undefined,
        role: [role, add],
      }),
    );
  }
  $who_name() {
    const value106 = this.view;
    if (value106 != null) {
      let view = value106;
      return this.$who(view)[0];
    } else if (value106 == null) {
      return "";
    }
  }
  $timed_out(now) {
    try {
      let view = h.requireValue(this.view);
      {
        let until = view.timeout;
        if (until != null) {
          return h.filter(until, (until108) => until108 > now);
        }
      }
      {
        const value109 = view.member;
        if (value109?.variant === "Done") {
          let member = value109.data;
          return h.filter(member.timed_out_until, (until) => until > now);
        } else {
          return undefined;
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $sync_timer() {
    let wants =
      this.host.boolean("timeout") &&
      this.host.boolean("live_timeout") &&
      this.$timed_out(hostLib.now_ms()) != null;
    if (wants && !this.ticking) {
      h.timers_every(1000, "tick");
      this.ticking = true;
    } else {
      if (!wants && this.ticking) {
        h.timers_cancel("tick");
        this.ticking = false;
      }
    }
  }
  $close() {
    this.view = undefined;
    this.dialog = undefined;
    uiLib.clear_slot("dialog");
    this.$sync_timer();
  }
  $draw() {
    let value110 = this.view;
    if (!(value110 != null)) {
      return;
    }
    let view = value110;
    let tree111;
    {
      const value112 = view.panel;
      if (value112 === "Info") {
        tree111 = this.$info(view);
      } else if (value112 === "Permissions") {
        tree111 = this.$permissions(view);
      }
    }
    uiLib.set_slot(besideLib.ASIDE, tree111);
  }
  $who(view) {
    let value113 = ["", undefined];
    let name = value113[0];
    let avatar = value113[1];
    {
      let value114;
      let member;
      if (((value114 = view.member), value114?.variant === "Done") && ((member = value114.data), true)) {
        name = h.clone(member.name);
        avatar = h.clone(member.avatar);
      }
    }
    let value115 = ["", ""];
    let username = value115[0];
    let profile_name = value115[1];
    {
      let value116;
      let profile;
      if (((value116 = view.profile), value116?.variant === "Done") && ((profile = value116.data), true)) {
        username = h.clone(profile.username);
        profile_name = h.clone(profile.name);
      }
    }
    if (h.is_empty(name)) {
      name = (() => {
        if (h.is_empty(profile_name)) {
          return bare(view.person);
        } else {
          return profile_name;
        }
      })();
    }

    return [name, username, avatar];
  }
  $their_roles(view) {
    let ids117;
    {
      const value118 = view.member;
      if (value118?.variant === "Done") {
        let member = value118.data;
        ids117 = h.clone(member.role_ids);
      } else {
        ids117 = [];
      }
    }
    let names119;
    {
      const value120 = view.profile;
      if (value120?.variant === "Done") {
        let profile = value120.data;
        names119 = h.clone(profile.role_names);
      } else {
        names119 = [];
      }
    }
    if (!h.is_empty(view.given) || !h.is_empty(view.taken)) {
      if (h.is_empty(ids117)) {
        let value121;
        let details;
        if (((value121 = view.details), value121?.variant === "Done") && ((details = value121.data), true)) {
          ids117 = h.collect(
            h.map(h.iter(held(details.roles, view.server, [], names119)), (role) => h.clone(role.id)),
          );
        }
      }

      h.retain(ids117, (id) => !h.any(h.iter(view.taken), (taken) => same(taken, id)));
      for (const item122 of h.items(view.given)) {
        let role = item122;
        if (!h.any(h.iter(ids117), (id) => same(id, role))) {
          ids117 = h.append(ids117, h.clone(role));
        }
      }
    }

    return [ids117, names119];
  }
  $held_roles(view, roles) {
    let value123 = this.$their_roles(view);
    let ids = value123[0];
    let names = value123[1];
    return held(roles, view.server, ids, names);
  }
  $can(view) {
    let value124 = view.details;
    if (!(value124?.variant === "Done")) {
      return [new Can(), undefined];
    }
    let server = value124.data;
    let held125 = this.$held_roles(view, server.roles);
    let is_me = h.is_some_and(this.me, (me) => same(me, view.person));
    let their_top = h.map_or(h.first(held125), 0, (role) => role.position);
    let my_top = this.$my_top(view, server);
    let ranks = outranks(server, this.me, my_top, their_top, view.person);
    let admin = h.any(h.iter(held125), (role) => !h.equal(h.bitAnd(role.permissions, 2 ** ADMINISTRATOR), 0));
    return [abilities(server.my_bits, is_me, ranks, admin), my_top];
  }
  $my_top(view, server) {
    if (!view.my_roles_known) {
      return undefined;
    }

    return top(server.roles, view.server, view.my_role_ids, view.my_role_names);
  }
  $info(view) {
    try {
      let now = hostLib.now_ms();
      let format = this.host.string("date_format");
      let value126 = this.$who(view);
      let name = value126[0];
      let username = value126[1];
      let avatar = value126[2];
      let created_ms127;
      {
        const value128 = view.profile;
        if (
          value128?.variant === "Done" &&
          (() => {
            let profile = value128.data;
            return !h.equal(profile.created_ms, 0);
          })()
        ) {
          let profile = value128.data;
          created_ms127 = profile.created_ms;
        } else {
          created_ms127 = created(view.person);
        }
      }
      let value129 = this.$can(view);
      let can = value129[0];
      let my_top = value129[1];
      let acting = this.host.boolean("actions");
      let rows = [uiLib.row([uiLib.title("Mod View")])];
      let face = uiLib.image(avatar ?? "", name);
      face["round"] = true;
      face["width"] = 80;
      face["height"] = 80;
      let centre = (cells) => {
        let row = uiLib.row(cells);
        row["center"] = true;
        return row;
      };
      rows = h.append(rows, centre([face]));
      rows = h.append(rows, centre([uiLib.title(name)]));
      if (!h.is_empty(username)) {
        rows = h.append(rows, centre([uiLib.muted(plain(username))]));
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
      let timed = this.$timed_out(now);
      {
        let value130;
        let until;
        if (
          this.host.boolean("timeout") &&
          ((value130 = timed), value130 != null) &&
          ((until = value130), true)
        ) {
          let seconds = Math.trunc(h.saturating_sub(until, now) / 1000);
          let words131;
          if (h.equal(seconds, 0)) {
            words131 = "Timed Out · ending";
          } else {
            words131 = `Timed Out · ${left(seconds)} left`;
          }

          let cells = [uiLib.toned(uiLib.icon_text("clock", words131), "danger")];
          if (acting && can.timeout) {
            cells = h.append(cells, uiLib.at_end(uiLib.secondary("end_timeout", "Remove")));
          }

          rows = h.append(rows, uiLib.row(cells));
        } else {
          let value132;
          let why;
          if (
            this.host.boolean("timeout") &&
            ((value132 = view.member), value132?.variant === "Failed") &&
            ((why = value132.data), true)
          ) {
            rows = h.append(
              rows,
              uiLib.row([uiLib.tip(uiLib.icon_muted("clock", "Their timeout couldn't be read"), why)]),
            );
          }
        }
      }
      if (acting && can.timeout && timed == null) {
        rows = h.append(rows, uiLib.row([uiLib.secondary("timeout", "Timeout")]));
        if (this.host.boolean("quick_timeouts")) {
          rows = h.append(rows, uiLib.row([uiLib.muted("Time out for")]));
          let cells = h.collect(
            h.map(h.enumerate(h.iter(QUICK)), (arg133) => {
              let at = arg133[0];
              let words = arg133[1];
              return uiLib.tip(
                uiLib.small(uiLib.secondary(`quick:${at}`, words)),
                `Time out for ${span(TIMES[at])} at once`,
              );
            }),
          );
          rows = h.append(rows, uiLib.row([uiLib.grid(3, cells)]));
        }
      }

      let days = h.integer(h.clamp(hostLib.integer(this.host, "new_account_days"), 0, 90));
      let signals = [];
      if (
        this.host.boolean("signals") &&
        days > 0 &&
        !h.equal(created_ms127, 0) &&
        h.saturating_sub(now, created_ms127) < days * DAY_MS
      ) {
        signals = h.append(
          signals,
          line("calendar", "New account", uiLib.muted(ago(h.saturating_sub(now, created_ms127))), "warning"),
        );
      }

      if (!h.is_empty(signals)) {
        rows = h.append(rows, uiLib.row([uiLib.caption("Signals")]));
        rows = h.extended(rows, signals);
      }

      if (this.host.boolean("activity")) {
        rows = h.append(rows, uiLib.row([uiLib.caption("Server activity")]));
        rows = h.append(rows, line("message", "Messages", count_cell(view.counts[0]), undefined));
        if (view.counted) {
          rows = h.append(rows, line("chain", "Links", count_cell(view.counts[1]), undefined));
          rows = h.append(
            rows,
            line(
              "image",
              "Media",
              uiLib.tip(
                count_cell(media(view.counts[2], view.counts[3])),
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

      let server134;
      {
        const value135 = view.details;
        if (value135?.variant === "Done") {
          let server = value135.data;
          server134 = server;
        } else {
          server134 = undefined;
        }
      }
      let held137 = h.map(server134, (server136) => this.$held_roles(view, server136.roles)) ?? [];
      let owner = h.is_some_and(server134, (server138) =>
        h.is_some_and(server138.owner, (owner) => same(owner, view.person)),
      );
      if (this.host.boolean("mod_permissions")) {
        rows = h.append(rows, uiLib.row([uiLib.caption("Mod permissions")]));
        {
          const value139 = server134;
          if (value139 == null) {
            let words140;
            {
              const value141 = view.details;
              if (value141?.variant === "Failed") {
                let why = value141.data;
                words140 = return_cell("Their permissions couldn't be read", why);
              } else {
                words140 = uiLib.spinner("Reading the server's roles");
              }
            }
            rows = h.append(rows, uiLib.row([words140]));
          } else if (value139 != null) {
            let server142 = value139;
            {
              let all = granted(server142.roles, view.server, held137, owner);
              let mods = h.collect(
                h.filter(
                  h.iter(all),
                  (granted143) => h.contains(MOD_PERMISSIONS, granted143.bit) && info(granted143.bit) != null,
                ),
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

              if (h.is_empty(mods)) {
                rows = h.append(rows, uiLib.row([uiLib.muted("No Mod Permissions")]));
              } else {
                let chips = h.collect(
                  h.filter_map(h.iter(mods), (granted144) => {
                    try {
                      let value145 = h.requireValue(info(granted144.bit));
                      let title = value145[1];
                      let text = value145[2];
                      let chip = uiLib.tip(uiLib.icon_text("shield", title), text);
                      return (() => {
                        if (h.contains(ELEVATED, granted144.bit)) {
                          return uiLib.toned(chip, "danger");
                        } else {
                          return chip;
                        }
                      })();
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
                    uiLib.at_end(uiLib.muted(h.to_string(h.len(all)))),
                  ]),
                );
              }
            }
          }
        }
      }

      if (this.host.boolean("roles")) {
        rows = h.append(rows, uiLib.row([uiLib.caption("Roles")]));
        let editing = acting && this.host.boolean("role_edits") && can.roles;
        {
          const value146 = server134;
          if (value146 != null) {
            let server147 = value146;

            for (const item148 of h.items(held137)) {
              let role = item148;
              let chip = uiLib.swatch(`#${h.format(role.colour ?? GREY, "06x")}`, role.name);
              if (editing && may_grant(role, server147, this.me, my_top)) {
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
            if (h.is_empty(held137)) {
              let waiting = (() => {
                const value149 = view.profile;
                if (value149 === "Waiting") {
                  return true;
                } else {
                  return false;
                }
              })();
              rows = h.append(
                rows,
                uiLib.row([
                  (() => {
                    if (waiting) {
                      return uiLib.spinner("Reading their roles");
                    } else {
                      return uiLib.muted("No Roles");
                    }
                  })(),
                ]),
              );
            }

            if (editing) {
              for (const item151 of h.items(
                h
                  .filter(
                    h.iter(server147.roles),
                    (role) =>
                      !same(role.id, view.server) &&
                      !h.any(h.iter(held137), (h150) => h.equal(h150.id, role.id)) &&
                      may_grant(role, server147, this.me, my_top),
                  )
                  .take(60),
              )) {
                let role = item151;
                rows = h.append(
                  rows,
                  uiLib.row([uiLib.with_icon(uiLib.ghost(`add:${role.id}`, `Add ${role.name}`), "plus")]),
                );
              }
            }
          } else if (value146 == null) {
            let chips152;
            {
              const value153 = view.profile;
              if (value153?.variant === "Done") {
                let profile = value153.data;
                chips152 = h.collect(
                  h.map(h.iter(profile.role_names), (name154) =>
                    uiLib.swatch(`#${h.format(GREY, "06x")}`, name154),
                  ),
                );
              } else {
                chips152 = [];
              }
            }
            if (h.is_empty(chips152)) {
              let waiting =
                (() => {
                  const value155 = view.details;
                  if (value155 === "Waiting") {
                    return true;
                  } else {
                    return false;
                  }
                })() &&
                (() => {
                  const value156 = view.profile;
                  if (value156 === "Waiting") {
                    return true;
                  } else {
                    return false;
                  }
                })();
              rows = h.append(
                rows,
                uiLib.row([
                  (() => {
                    if (waiting) {
                      return uiLib.spinner("Reading their roles");
                    } else {
                      return uiLib.muted("No Roles");
                    }
                  })(),
                ]),
              );
            } else {
              rows = h.extended(
                rows,
                h.map(h.iter(chips152), (chip) => uiLib.row([chip])),
              );
            }
          }
        }
      }

      if (this.host.boolean("account")) {
        rows = h.append(rows, uiLib.row([uiLib.caption("Account")]));
        if (!h.equal(created_ms127, 0)) {
          rows = h.append(
            rows,
            line(
              "user",
              "Discord Join Date",
              uiLib.muted(date(created_ms127, this.offset_minutes, format)),
              undefined,
            ),
          );
        }

        let joined157;
        {
          const value158 = view.profile;
          if (value158?.variant === "Done") {
            let profile = value158.data;
            {
              const value159 = profile.joined_ms;
              if (value159 != null) {
                let joined = value159;
                joined157 = uiLib.muted(date(joined, this.offset_minutes, format));
              } else if (value159 == null) {
                joined157 = uiLib.muted("Unknown");
              }
            }
          } else if (value158?.variant === "Failed") {
            let why = value158.data;
            joined157 = uiLib.tip(uiLib.muted("Unknown"), why);
          } else if (value158 === "Waiting") {
            joined157 = uiLib.spinner("");
          }
        }
        rows = h.append(rows, line("users", "Server Join Date", joined157, undefined));
      }

      return uiLib.tree(rows);
    } catch (error) {
      return h.propagate(error);
    }
  }
  $permissions(view) {
    let value160 = this.$who(view);
    let name = value160[0];
    let rows = [uiLib.row([uiLib.title("All Granted Permissions")])];
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.icon_button("back", "chevron-left", "Back"),
        uiLib.muted(`Mod View · ${plain(name)}`),
      ]),
    );
    let value161 = view.details;
    if (!(value161?.variant === "Done")) {
      rows = h.append(rows, uiLib.row([uiLib.muted("The server's roles haven't been read.")]));
      return uiLib.tree(rows);
    }
    let server = value161.data;
    let held162 = this.$held_roles(view, server.roles);
    let owner = h.is_some_and(server.owner, (owner) => same(owner, view.person));
    let all = granted(server.roles, view.server, held162, owner);
    if (h.is_empty(all)) {
      rows = h.append(
        rows,
        uiLib.row([uiLib.empty_state("shield", "No permissions", "They hold none in this server.")]),
      );
    }

    {
      let value163;
      let room;
      let access;
      if (
        ((value163 = [view.access_room, view.access]), value163[0] != null && value163[1] != null) &&
        ((room = value163[0]), true) &&
        ((access = value163[1]), true)
      ) {
        let heading164;
        if (h.is_empty(room.name)) {
          heading164 = "In this channel";
        } else {
          heading164 = `In #${room.name}`;
        }

        rows = h.append(rows, uiLib.row([uiLib.caption(heading164)]));
        {
          const value165 = access;
          if (value165?.variant === "Done" && (() => owner)()) {
            rows = h.append(
              rows,
              uiLib.row([uiLib.muted("They own the server: no overwrite applies to them.")]),
            );
          } else if (value165?.variant === "Done") {
            let overwrites = value165.data;
            {
              let value166 = this.$their_roles(view);
              let ids = value166[0];
              let ids167;
              if (h.is_empty(ids)) {
                ids167 = h.collect(h.map(h.iter(held162), (role) => h.clone(role.id)));
              } else {
                ids167 = ids;
              }

              let base = base_bits(server.roles, view.server, held162);
              let now = effective(base, view.server, ids167, view.person, overwrites);
              let changes168;
              if (h.equal(now, h.MAX)) {
                changes168 = [];
              } else {
                changes168 = channel_changes(base, now);
              }

              if (h.is_empty(changes168)) {
                rows = h.append(rows, uiLib.row([uiLib.muted("Its overwrites change nothing for them.")]));
              }

              for (const item169 of h.items(changes168)) {
                let bit = item169[0];
                let allowed = item169[1];
                let value170 = info(bit);
                if (!(value170 != null)) {
                  continue;
                }
                let title = value170[1];
                let text = value170[2];
                let end171;
                if (allowed) {
                  end171 = uiLib.toned(uiLib.muted("Allowed here"), "success");
                } else {
                  end171 = uiLib.toned(uiLib.muted("Denied here"), "danger");
                }

                rows = h.append(
                  rows,
                  uiLib.row([
                    uiLib.tip(
                      uiLib.icon_text(
                        (() => {
                          if (allowed) {
                            return "check";
                          } else {
                            return "ban";
                          }
                        })(),
                        title,
                      ),
                      text,
                    ),
                    uiLib.at_end(end171),
                  ]),
                );
              }
            }
          } else if (value165?.variant === "Failed") {
            let why = value165.data;
            rows = h.append(
              rows,
              uiLib.row([return_cell("This channel's overwrites couldn't be read", why)]),
            );
          } else if (value165 === "Waiting") {
            rows = h.append(rows, uiLib.row([uiLib.spinner("Reading this channel's overwrites")]));
          }
        }
        rows = h.append(rows, uiLib.row([uiLib.caption("In the server")]));
      }
    }
    for (const item172 of h.items(all)) {
      let granted173 = item172;
      let value174 = info(granted173.bit);
      if (!(value174 != null)) {
        continue;
      }
      let group = value174[0];
      let title = value174[1];
      let text = value174[2];
      let marks = group;
      if (h.contains(ELEVATED, granted173.bit)) {
        marks += " · Elevated";
      }

      if (h.contains(MOD_PERMISSIONS, granted173.bit)) {
        marks += " · Moderator";
      }

      let who = h.clone(granted173.roles);
      if (granted173.owner) {
        h.insert(who, 0, "Server Owner");
      }

      let sub = `${marks}\n${text}\n${who.join(", ")}`;
      let count = `${h.len(who)} Role${(() => {
        if (h.equal(h.len(who), 1)) {
          return "";
        } else {
          return "s";
        }
      })()}`;
      rows = h.append(rows, uiLib.row([uiLib.list_row("", title, sub, false, [uiLib.muted(count)])]));
    }
    return uiLib.tree(rows);
  }
  $open_dialog(ask) {
    let name = this.$who_name();
    let value175 = prompt(ask, name);
    let title = value175[0];
    let text = value175[1];
    let heading = value175[2];
    let confirm = value175[3];
    let choices176;
    {
      const value177 = ask;
      if (value177 === "Timeout") {
        choices176 = h.collect(h.map(h.iter(TIMES), (seconds) => span(seconds)));
      } else if (value177 === "Ban") {
        choices176 = h.collect(h.map(h.iter(BAN_HISTORY), (seconds) => history(seconds)));
      } else if (value177 === "Kick") {
        choices176 = [];
      }
    }
    let choice = h.clone(h.first(choices176)) ?? "";
    let rows = [uiLib.row([uiLib.title(title)]), uiLib.row([uiLib.muted(text)])];
    if (!h.is_empty(choices176)) {
      rows = h.append(rows, uiLib.row([uiLib.caption(heading)]));
      let options = h.collect(h.map(h.iter(choices176), h.as_str));
      rows = h.append(rows, uiLib.row([uiLib.dropdown("choice", heading, options, choice)]));
    }

    rows = h.append(rows, uiLib.row([uiLib.input("reason", "Reason (optional)", "")]));
    rows = h.append(rows, uiLib.dialog_buttons(["cancel", "Cancel"], ["confirm", confirm], "danger"));
    let person = h.map(this.view, (view) => h.clone(view.person)) ?? "";
    this.dialog = Object.assign(new Dialog(), { ask: ask, reason: "", choice: choice });
    uiLib.dialog_about(person, uiLib.tree(rows));
  }
  $page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Moderation, in one panel beside the channel: it acts on a member as their menu does. Kick, Ban and Time out ask first, as Yapfast's own menu does, and the one-click times and role changes act at once, so each is the account's own action, in the server's audit log. It reads what Yapfast already knows, their profile from Discord and, with Server activity on, one search of messages when it opens (three more when you press Count).",
        ),
      ]),
    ];
    rows = h.extended(rows, formLib.sections(SECTIONS));
    rows = h.append(rows, uiLib.row([uiLib.caption("Servers")]));
    rows = h.extended(
      rows,
      this.picker.$rows("Where the Open in Mod View row shows. A server counts for all its channels."),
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
      this.$check_row();
      this.$sync_timer();
      this.$draw();
    }

    for (const item178 of h.items(answers.replies)) {
      let tag = item178[0];
      let answer = item178[1];
      this.$reply(tag, answer);
    }
  }
  $event(_ctx, event) {
    this.$start();
    {
      let value179;
      if (((value179 = event), value179?.kind === "room_selected")) {
        let room = event.room ?? "";
        this.room = h.and_then(event.payload, (view) => {
          const value180 = [view.dm, view.server];
          if (value180[0] === false && value180[1] != null) {
            let server = value180[1];
            return Object.assign(new Room(), { id: view.id, server: server, name: view.name });
          } else {
            return undefined;
          }
        });
        {
          let value181;
          let view;
          if (
            ((value181 = this.view), value181 != null) &&
            ((view = value181), true) &&
            !h.is_some_and(textLib.room_parts(room), (arg182) => {
              let server = arg182[0];
              return same(server, view.server);
            })
          ) {
            this.$close();
            uiLib.clear_slot(besideLib.ASIDE);
          }
        }
        this.$check_row();
      }
    }
    return undefined;
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "tick")) {
      this.$sync_timer();
      if (this.view != null) {
        this.$draw();
      }
    }

    return undefined;
  }
  $input(_ctx, input) {
    this.$start();
    {
      const value183 = input;
      if (
        value183?.kind === "widget" &&
        (() => {
          let slot = value183.slot;
          let id = value183.id;
          let subject = value183.subject;
          return h.equal(slot, "menu.user") && h.equal(id, "open");
        })()
      ) {
        let slot = value183.slot;
        let id = value183.id;
        let subject = value183.subject;
        this.$open(subject);
      } else if (
        value183?.kind === "widget" &&
        (() => {
          let slot = value183.slot;
          let id = value183.id;
          let value = value183.value;
          return h.equal(slot, "dialog");
        })()
      ) {
        let slot = value183.slot;
        let id = value183.id;
        let value = value183.value;
        {
          const value184 = h.as_str(id);
          if (value184 === "reason") {
            let value185;
            let dialog;
            if (((value185 = this.dialog), value185 != null) && ((dialog = value185), true)) {
              dialog.reason = value;
            }
          } else if (value184 === "choice") {
            let value186;
            let dialog;
            if (((value186 = this.dialog), value186 != null) && ((dialog = value186), true)) {
              dialog.choice = value;
            }
          } else if (value184 === "confirm") {
            this.$confirm();
          } else if (value184 === "cancel") {
            this.dialog = undefined;
            uiLib.clear_slot("dialog");
          } else {
          }
        }
      } else if (
        value183?.kind === "widget" &&
        (() => {
          let slot = value183.slot;
          let id = value183.id;
          return h.equal(slot, besideLib.ASIDE);
        })()
      ) {
        let slot = value183.slot;
        let id = value183.id;
        {
          let value187 = this.view;
          if (!(value187 != null)) {
            return;
          }
          let view = value187;
          let value188 = [h.clone(view.person), h.clone(view.server)];
          let person = value188[0];
          let server = value188[1];
          {
            const value189 = h.as_str(id);
            if (value189 === "profile") {
              uiLib.open_profile(person, server);
            } else if (value189 === "copy_id") {
              hostLib.post("clipboard.write", { text: bare(person) });
              uiLib.toast_icon("Copied their ID", "check");
            } else if (value189 === "copy_mention") {
              hostLib.post("clipboard.write", {
                text: h.otherwise(textLib.user_mention(person), () => `<@${bare(person)}>`),
              });
              uiLib.toast_icon("Copied their mention", "check");
            } else if (value189 === "refresh") {
              this.$refresh();
            } else if (value189 === "kick") {
              this.$open_dialog("Kick");
            } else if (value189 === "ban") {
              this.$open_dialog("Ban");
            } else if (value189 === "timeout") {
              this.$open_dialog("Timeout");
            } else if (value189 === "end_timeout") {
              this.$end_timeout();
            } else if (value189 === "count") {
              {
                let value190;
                let view191;
                if (
                  ((value190 = this.view), value190 != null) &&
                  ((view191 = value190), true) &&
                  !view191.counted
                ) {
                  view191.counted = true;
                  view191.queue = h.collect(h.rev(h.range(1, h.len(SEARCHES))));
                }
              }
              this.$draw();
              this.$next_search();
            } else if (value189 === "perms") {
              let room = h.clone(this.room);
              let channel = this.host.boolean("channel_access");
              let ask = undefined;
              {
                let view193 = this.view;
                if (view193 != null) {
                  view193.panel = "Permissions";
                  {
                    let value194;
                    let room195;
                    if (channel && ((value194 = room), value194 != null) && ((room195 = value194), true)) {
                      ask = [h.clone(room195.id), view193.serial];
                      view193.access = "Waiting";
                      view193.access_room = room195;
                    } else {
                      view193.access = undefined;
                      view193.access_room = undefined;
                    }
                  }
                }
              }
              this.$draw();
              {
                let value196;
                let room197;
                let serial;
                if (
                  ((value196 = ask), value196 != null) &&
                  ((room197 = value196[0]), true) &&
                  ((serial = value196[1]), true)
                ) {
                  let tag = `access:${serial}`;
                  {
                    let answer = serverLib.overwrites(room197).$ask(this.host, tag);
                    if (answer != null) {
                      this.$reply(tag, answer);
                    }
                  }
                }
              }
            } else if (value189 === "back") {
              {
                let view200 = this.view;
                if (view200 != null) {
                  view200.panel = "Info";
                }
              }
              this.$draw();
            } else {
              let other = value189;

              let value201;
              let index;
              if (
                ((value201 = h.filter(
                  h.and_then(h.strip_prefix(other, "quick:"), (index) => h.ok(h.parse(index))),
                  (index) => index < h.len(TIMES),
                )),
                value201 != null) &&
                ((index = value201), true)
              ) {
                this.$timeout(TIMES[index], "");
              } else {
                let role = h.strip_prefix(other, "rm:");
                if (role != null) {
                  this.$role(role, false);
                } else {
                  let role = h.strip_prefix(other, "add:");
                  if (role != null) {
                    this.$role(role, true);
                  }
                }
              }
            }
          }
        }
      } else if (
        value183?.kind === "widget" &&
        (() => {
          let slot = value183.slot;
          let id = value183.id;
          let value = value183.value;
          return h.equal(slot, "settings.page");
        })()
      ) {
        let slot = value183.slot;
        let id = value183.id;
        let value = value183.value;

        if (h.equal(id, "#opened")) {
          this.picker.$refresh(this.host);
          this.$page();
        } else {
          if (this.picker.$input(this.host, id, value) || this.picker.$take_redraw()) {
            this.$page();
            this.$check_row();
          }
        }
      } else if (
        value183?.kind === "dismissed" &&
        (() => {
          let slot = value183.slot;
          return h.equal(slot, besideLib.ASIDE);
        })()
      ) {
        let slot = value183.slot;
        this.$close();
      } else if (
        value183?.kind === "dismissed" &&
        (() => {
          let slot = value183.slot;
          return h.equal(slot, "dialog");
        })()
      ) {
        let slot = value183.slot;
        this.dialog = undefined;
      } else {
      }
    }
  }
}
const plugin = new ModViewLite();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
