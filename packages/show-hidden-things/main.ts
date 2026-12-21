import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  div_ceil as divCeil,
  div_euclid as floorDiv,
  rem_euclid as modulo,
  format as formatNumber,
  find as findItem,
  rsplit,
  is_ascii_digit as isAsciiDigit,
  is_empty as isEmpty,
  as_array as asArray,
  as_str as asString,
  as_u64 as asUnsigned,
  insert,
  parse as parseInteger,
  bitAnd,
  filter as filterValue,
  has as hasField,
  as_i64 as asInteger,
  get as getField,
  timers_every as scheduleEvery,
  items,
  clone,
  timers_after as after,
  strip_prefix as stripPrefix,
  equal,
  requireValue,
  propagate,
  map as mapValue,
  clear as clearValue,
  is_some_and as matchesValue,
  contains_key as hasKey,
  hydrate,
} from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, appNowMs } from "../../kit/host";
import { AuthorBadge, DecorateRequest, Decoration, redecorate } from "../../kit/index";
import { MemberBadge } from "../../kit/look";
import { clear, PlaceMark, clear_list as clearList } from "../../kit/rail";
import { Picker } from "../../kit/scope";
import { about_answer as aboutAnswer } from "../../kit/server";
import { discord_id as discordId, room_parts as roomParts } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const MINUTE = 60_000;
export const OPEN_AGAIN = 30_000;
export const PER_TICK = 5;
export const ADMINISTRATOR = 1 << 3;
export const MODERATE_MEMBERS = 2 ** 40;
export const SECTIONS = [
  ["Timeouts", ["show_timeouts", "timeout_words", "timeouts_for_moderators"]],
  [
    "Server tiles",
    [
      "show_invites_paused",
      "paused_format",
      "rail_badge",
      "show_age_restricted",
      "show_mfa",
      "refresh_minutes",
    ],
  ],
];
export const TILE_SETTINGS = [
  "show_invites_paused",
  "paused_format",
  "rail_badge",
  "show_age_restricted",
  "show_mfa",
];

/** The time left, `2h 13m` (rounded up to the minute, two parts at most). */
export function left(ms: number) {
  const minutes = Math.max(divCeil(ms, MINUTE), 1);
  const [days, hours, nextMinutes] = [
    Math.trunc(minutes / 1440),
    Math.trunc(minutes / 60) % 24,
    minutes % 60,
  ] as const;
  let parts: [number, string][];
  if (days > 0) {
    parts = [
      [days, "d"],
      [hours, "h"],
    ];
  } else if (hours > 0) {
    parts = [
      [hours, "h"],
      [nextMinutes, "m"],
    ];
  } else {
    parts = [[nextMinutes, "m"]];
  }
  return parts
    .filter((item) => {
      const n = item[0];
      return n > 0;
    })
    .map(([n, unit]) => `${n}${unit}`)
    .join(" ");
}

/** The day of a count of days since 1970-01-01: (year, month, day). */
export function civil(days: number) {
  const z = days + 719_468;
  const era = floorDiv(z, 146_097);
  const doe = modulo(z, 146_097);
  const yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  const doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  const mp = Math.trunc((5 * doy + 2) / 153);
  const day = Math.trunc(doy - Math.trunc((153 * mp + 2) / 5) + 1);
  const month = Math.trunc(mp < 10 ? mp + 3 : mp - 9);
  return [yoe + era * 400 + Number(month <= 2), month, day];
}
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const DAY_MS = 86_400_000;

/** When it ends in this computer's time: `14:05` today, `3 Dec 14:05` on another day. */
export function ends(until: number, now: number, offsetMinutes: number) {
  const local = (ms: number) => Math.trunc(ms) + offsetMinutes * 60_000;
  const [end, today] = [local(until), local(now)] as const;
  const minutes = floorDiv(end, 60_000);
  const clock = `${formatNumber(modulo(floorDiv(minutes, 60), 24), "02")}:${formatNumber(modulo(minutes, 60), "02")}`;
  const day = floorDiv(end, DAY_MS);
  if (day === floorDiv(today, DAY_MS)) return clock;
  const selectedCivil = civil(day);
  const month = selectedCivil[1];
  const date = selectedCivil[2];
  return `${date} ${MONTHS[Math.trunc(month - 1)]} ${clock}`;
}

/** The bare Discord id in a Yapfast id such as `discord:123`. */
export function bare(id: string) {
  return (
    findItem(
      rsplit(id, (c: string) => !isAsciiDigit(c)),
      (part) => !isEmpty(part),
    ) ?? id
  );
}

/** The timeouts in a `people.members` answer, by Discord id. */
export function timeouts(members: Json) {
  const out = Object.create(null);
  for (const member of asArray(members) ?? []) {
    const entry = [
      asString(member?.id) ?? asString(member?.person),
      asUnsigned(member?.timed_out_until),
    ] as const;
    if (!(entry[0] != null && entry[1] != null)) continue;
    const [id, until] = entry;
    insert(out, bare(id), until);
  }
  return out;
}

/** Whether the account may time members out in a server, from its permission bits. */
export function mayTimeOut(permissions: string) {
  const bits = parseInteger(permissions) ?? 0;
  return bitAnd(bits, ADMINISTRATOR + MODERATE_MEMBERS) !== 0;
}

export function tile(about: any, now: number, look: TileLook) {
  const out = new Tile();
  if (look.invites) {
    if (about.invites_disabled) {
      out.lines.push("Invites are off");
      out.pill = ["Off", "danger"];
    } else {
      const until = filterValue(about.invites_paused_until, (until) => until > now);
      if (until != null) {
        out.lines.push(
          look.format === "left"
            ? `Invites paused, ${left(until - now)} left`
            : `Invites paused until ${ends(until, now, look.offset_minutes)}`,
        );
        out.pill = ["Paused", "warning"];
      }
    }
  }
  if (look.age && about.age_restricted) {
    out.lines.push("Age-restricted");
  }
  if (look.mfa && about.mfa) {
    out.lines.push("Two-factor authentication needed for moderators");
  }
  if (!look.badge) {
    out.pill = undefined;
  }
  return out;
}

export class Tile {
  lines: string[] = [];

  /** The pill's words and tone, when the badge is on and invites are paused or off. */
  pill: [string, string] | undefined = undefined;
}

export class TileLook {
  invites = false;
  format = "";
  badge = false;
  age = false;
  mfa = false;
  offset_minutes = 0;
}
const host = new Host();
let started = false;
const picker = Picker.defaults();
let currentOffsetMinutes = 0;

/** The open conversation's timed-out members, by Discord id. */
let currentUntil: Record<string, number> = Object.create(null);
let currentNow = 0;

/** The open server, and whether the account may time members out there. */
let currentServer = "";
const moderator: Record<string, boolean> = Object.create(null);
const currentAbout: Record<string, any> = Object.create(null);
let servers: string[] = [];
const queue: string[] = [];
let asked: string[] = [];
let readAt = 0;

/** The tile settings' values at the last server read, so only a real change reads again. */
let tileSeen = "";

/** When each server's details were last asked for. */
const readFor: Record<string, number> = Object.create(null);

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
  readMembers();
  scheduleEvery(MINUTE, "tick");
  scheduleEvery(5 * MINUTE, "tiles");
  readServers();
  page();
}

function readServers() {
  const answer = host.ask("servers.list", {}, "servers");
  if (answer != null) {
    handleReply("servers", answer);
  }
}

function readAbout(id: string) {
  insert(readFor, id, appNowMs());
  const tag = `about:${id}`;
  const answer = host.ask(
    "servers.details",
    {
      server: id,
    },
    tag,
  );
  if (answer != null) {
    handleReply(tag, answer);
  }
}

function queueAll() {
  readAt = appNowMs();
  tileSeen = tileState();
  asked = [];
  for (const id of items(clone(servers))) {
    if (wantsTiles() && insert(asked, id)) {
      queue.push(id);
    }
  }
  pump();
}

function pump() {
  for (let remaining = PER_TICK; remaining > 0; remaining--) {
    const queued = queue.shift();
    if (queued == null) break;
    const id = queued;
    readAbout(id);
  }
  if (queue.length !== 0) {
    after(400, "pump");
  }
}

function tileState() {
  return TILE_SETTINGS.map((key) => `${key}=${host.boolean(key)}${host.string(key)};`).join("");
}

function wantsTiles() {
  return (
    host.boolean("show_invites_paused") || host.boolean("show_age_restricted") || host.boolean("show_mfa")
  );
}

function handleReply(tag: string, answer: Answer) {
  if (picker.handleResults(tag, answer)) {
    page();
  }
  if (tag === "servers") {
    if (answer !== "unsupported" && "ok" in answer && Array.isArray(answer.ok)) {
      const list = answer.ok;
      servers = list
        .map((s) => asString(getField(s, "id")))
        .filter((value) => value != null)
        .map((id) => discordId(id) ?? id);
      for (const server of list) {
        if (!server || typeof server !== "object" || Array.isArray(server)) continue;
        const entry = [asString(server?.id), asString(server?.permissions)] as const;
        if (entry[0] != null && entry[1] != null) {
          const [id, permissions] = entry;
          insert(moderator, discordId(id) ?? id, mayTimeOut(permissions));
        }
      }
      if (wantsTiles()) {
        queueAll();
      }
    }
  } else {
    const id = stripPrefix(tag, "about:");
    if (id != null) {
      const about = aboutAnswer(answer);
      if (about != null) {
        insert(moderator, id, typeof about.permissions === "string" && mayTimeOut(about.permissions));
        insert(currentAbout, id, about);
        getMark(id);
      }
    } else {
      if (tag === "members" && answer !== "unsupported" && "ok" in answer) {
        const members = answer.ok;
        absorbMembers(members);
      }
    }
  }
}

function withLook() {
  return Object.assign(new TileLook(), {
    invites: host.boolean("show_invites_paused"),
    format: "",
    badge: host.boolean("rail_badge"),
    age: host.boolean("show_age_restricted"),
    mfa: host.boolean("show_mfa"),
    offset_minutes: currentOffsetMinutes,
  });
}

function getMark(id: string) {
  const about = getField(currentAbout, id);
  if (about == null) return;
  const format = host.string("paused_format");
  const look = Object.assign(withLook(), {
    format,
  });
  const made = picker.scope.covers(`discord:${id}:0`) ? tile(about, appNowMs(), look) : new Tile();
  if (made.lines.length === 0) {
    clear("Server", id).call();
    return;
  }
  let mark = PlaceMark.server(id).withTooltip(made.lines.join("\n"));
  const pill = made.pill;
  if (pill != null) {
    const [words, tone] = pill;
    mark = mark.badge(MemberBadge.create(words, tone));
  }
  mark.send();
}

function remark() {
  if (!wantsTiles()) {
    clearList("Server").call();
    return;
  }
  for (const id of Object.keys(currentAbout)) {
    getMark(id);
  }
}

function readMembers() {
  currentNow = appNowMs();
  let found;
  const reply = host.ask("people.members", {}, "members");
  if (reply != null && hasField(reply, "ok")) {
    const members = reply.ok;
    found = timeouts(members);
  } else {
    found = Object.create(null);
  }
  return setTimeouts(found);
}

function absorbMembers(members: Json) {
  currentNow = appNowMs();
  const found = timeouts(members);
  if (setTimeouts(found)) {
    redraw();
  }
}

function setTimeouts(found: Record<string, number>) {
  const now = currentNow;
  const nextFound = Object.fromEntries(Object.entries(found).filter(([, until]) => until > now));
  const changed = !equal(nextFound, currentUntil);
  currentUntil = nextFound;
  return changed;
}

function redraw() {
  if (host.boolean("show_timeouts")) {
    redecorate();
  }
}

/** Whether the clock is wanted for this server: not where Yapfast draws its own. */
function wantedIn(server: string) {
  return host.boolean("timeouts_for_moderators") || !(getField(moderator, server) ?? false);
}

function page() {
  const rows = [
    uiLib.row([
      uiLib.muted(
        "Shows what Discord keeps for moderators: the timeout clock and a server's paused invites. It reads the open member list and each server's details; nothing is sent.",
      ),
    ]),
  ];
  rows.push(...formSections(SECTIONS));
  rows.push(uiLib.row([uiLib.caption("Servers")]));
  rows.push(...picker.rows("Where the clock and the tiles show. A server counts for all its channels."));
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}

function decorate(request: DecorateRequest) {
  try {
    if (isEmpty(currentUntil) || !host.boolean("show_timeouts") || !picker.scope.covers(request.room)) return;
    const server = roomParts(request.room)?.[0] ?? "";
    if (!wantedIn(server)) return;
    const until = requireValue(getField(currentUntil, bare(request.author)));
    if (until <= currentNow) return;
    const tip = `Timed out until ${ends(until, currentNow, currentOffsetMinutes)}`;
    const badge =
      host.string("timeout_words") === "words"
        ? AuthorBadge.create("Timed out", "warning").withIcon("clock").tip(tip)
        : requireValue(AuthorBadge.icon_only("clock", tip, "warning"));
    return Decoration.author([badge]).intoAnswer();
  } catch (error) {
    return propagate(error);
  }
}

function handleResults(ctx: Batch) {
  start();
  const answers = host.absorb(ctx);
  if (answers.touched()) {
    redraw();
    const named = TILE_SETTINGS.some((key) => answers.settings.some((changed) => changed === key));
    const tiles = named && tileState() !== tileSeen;
    if (tiles && wantsTiles()) {
      queueAll();
    }
    remark();
  }
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
}

function handleTimer(tag: string) {
  start();
  if (tag === "pump") {
    pump();
  } else if (tag === "tick") {
    if (readMembers()) {
      redraw();
    }
  } else if (tag === "tiles") {
    const every = Math.max(parseInteger(host.string("refresh_minutes")) ?? 60, 5) * MINUTE;
    if (wantsTiles() && Math.max(0, appNowMs() - readAt) >= every) {
      queueAll();
    }
    remark();
  }
}

function handleEvent(event: Event) {
  start();
  const kind = event.kind;
  if (kind === "room_selected") {
    currentServer = mapValue(asString(getField(event.payload, "server")), (s) => bare(s)) ?? "";
    currentUntil = clearValue(currentUntil);
    readMembers();
    const fresh = matchesValue(
      getField(readFor, currentServer),
      (at) => Math.max(0, appNowMs() - at) < OPEN_AGAIN,
    );
    if (currentServer.length !== 0 && !fresh && (wantsTiles() || !hasKey(moderator, currentServer))) {
      const server = currentServer;
      readAbout(server);
    }
    redraw();
  } else if (kind === "member_join" || kind === "member_leave") {
    if (readMembers()) {
      redraw();
    }
  }
}

register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    start();
  },
  input(input: Input) {
    start();
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const value = input.value;
      if (slot === "settings.page") {
        if (id === "#opened") {
          picker.refresh(host);
          page();
        } else if (picker.handleInput(host, id, value) || picker.takeRedraw()) {
          page();
          remark();
          redraw();
        }
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
