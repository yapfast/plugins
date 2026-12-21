import { register, type Batch, type Event, type Json, post } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  div_ceil as divCeil,
  div_euclid as floorDiv,
  rem_euclid as modulo,
  format,
  find as findItem,
  rsplit,
  is_ascii_digit as isAsciiDigit,
  is_empty as isEmpty,
  as_array as asArray,
  as_str as asString,
  as_u64 as asUnsigned,
  insert,
  clone,
  has as hasField,
  equal,
  as_i64 as asInteger,
  get as getField,
  clamp,
  requireValue,
  propagate,
  clear,
  hydrate,
} from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host, appNowMs, integerSetting } from "../../kit/host";
import {
  AuthorBadge,
  DecorateRequest,
  Decoration,
  MemberRequest,
  ProfileOpen,
  redecorate,
  redecorate_members as redecorateMembers,
  tone_or as toneOr,
} from "../../kit/index";
import { room_parts as roomParts } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

/** The time left, `short` as `2h 13m` or `long` as `2 hours 13 minutes`. */
export function left(ms: number, long: boolean) {
  if (ms < MINUTE) return long ? "less than a minute" : "<1m";
  const minutes = divCeil(ms, MINUTE);
  const [days, hours, nextMinutes] = [
    Math.trunc(minutes / (24 * 60)),
    Math.trunc(minutes / 60) % 24,
    minutes % 60,
  ] as const;
  const unit = (n: number, one: string, short: string) => {
    if (long) return `${n} ${one}${n === 1 ? "" : "s"}`;
    return `${n}${short}`;
  };
  const parts = [];
  if (days) parts.push(unit(days, "day", "d"));
  if (hours) parts.push(unit(hours, "hour", "h"));
  if (!days && nextMinutes) parts.push(unit(nextMinutes, "minute", "m"));
  return parts.join(" ");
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

/** When it ends in this computer's time: `14:05` today, `3 Dec 14:05` on another day. */
export function ends(until: number, now: number, offsetMinutes: number) {
  const local = (ms: number) => Math.trunc(ms) + offsetMinutes * 60_000;
  const [end, today] = [local(until), local(now)] as const;
  const minutes = floorDiv(end, 60_000);
  const clock = `${format(modulo(floorDiv(minutes, 60), 24), "02")}:${format(modulo(minutes, 60), "02")}`;
  const day = floorDiv(end, Math.trunc(DAY));
  if (day === floorDiv(today, Math.trunc(DAY))) return clock;
  const selectedCivil = civil(day);
  const month = selectedCivil[1];
  const date = selectedCivil[2];
  return `${date} ${MONTHS[Math.trunc(month - 1)]} ${clock}`;
}

export function toneOf(tone: string) {
  if (tone === "red") return "danger";
  return toneOr(tone, "warning");
}

/** The author line's badge for a timeout that ends at `until`, or nothing once it has ended. */
export function authorBadge(until: number, now: number, shown: Shown) {
  if (until <= now) return;
  const rest = until - now;
  const end = ends(until, now, shown.offset_minutes);
  let words;
  const choice = shown.format;
  if (choice === "clock") {
    words = `until ${end}`;
  } else if (choice === "long") {
    words = `${left(rest, true)} left`;
  } else {
    const full = `${left(rest, false)} timeout remaining`;
    if (Array.from(full).length <= 24) {
      words = full;
    } else {
      words = `${left(rest, false)} left`;
    }
  }
  const tooltip = `Timed out for ${left(rest, true)} more, until ${end}`;
  const text = shown.style === "tooltip" ? "Timed out" : words;
  const badge = AuthorBadge.create(text, shown.tone === "red" ? "accent" : toneOr(shown.tone, "warning")).tip(
    tooltip,
  );
  let nextBadge;
  const entry = [shown.tone === "red", uiLib.hex_colour(shown.red)] as const;
  if (entry[0] === true && entry[1] != null) {
    const red = entry[1];
    const nextWords = uiLib.hex_colour(shown.red_text);
    if (nextWords != null) {
      nextBadge = badge.withColour(red).textColour(nextWords);
    } else {
      nextBadge = badge.withColour(red);
    }
  } else {
    nextBadge = badge;
  }
  return Decoration.author([nextBadge]).intoAnswer();
}

/** The member list's badge: when it ends, which stays true however long the list keeps it (the list doesn't ask again while it stays the same). */
export function memberBadge(until: number, now: number, shown: Shown) {
  if (until <= now) return;
  let tone;
  const choice = shown.tone;
  if (["warning", "muted", "accent"].includes(choice)) {
    tone = shown.tone;
  } else if (choice === "red") {
    tone = "danger";
  } else {
    tone = "warning";
  }
  return {
    text: uiLib.clip(`until ${ends(until, now, shown.offset_minutes)}`, 16),
    tone,
  };
}

/** The bare Discord id in a Yapfast id such as `discord:123`: its last run of digits, or the id as it is. */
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
export const SECTIONS = [
  ["On messages", ["chat", "style", "format"]],
  ["Member list and profiles", ["members", "profile"]],
  ["Badge and countdown", ["tone", "red_colour", "red_text_colour", "every"]],
];

export function drawPage() {
  showForm(undefined, SECTIONS);
}

export class Shown {
  /** `inline` puts the time on the badge; `tooltip` keeps it in the tooltip. */
  style = "";

  /** `short`, `long` or `clock`. */
  format = "";
  tone = "";

  /** The chip's ground and words for "red", `#rrggbb`; empty takes the theme's accent. */
  red = "";
  red_text = "";
  offset_minutes = 0;
}
const host = new Host();

/** The open conversation's timed-out members, by Discord id. */
let currentUntil: Record<string, number> = Object.create(null);

/** The server those members are of. */
let currentServer = "";

/** The time when they were last read, which decorations count from. */
let currentNow = 0;
let currentOffsetMinutes = 0;
let currentShown: Shown | undefined;

function withShown() {
  const nextShown = currentShown;
  if (nextShown != null) {
    return clone(nextShown);
  }
  const shown = Object.assign(new Shown(), {
    style: host.string("style"),
    format: host.string("format"),
    tone: host.string("tone"),
    red: host.string("red_colour"),
    red_text: host.string("red_text_colour"),
    offset_minutes: currentOffsetMinutes,
  });
  currentShown = clone(shown);
  return shown;
}

/** Reads the open member list again; whether anything changed that the rows on screen show. */
function read() {
  currentNow = appNowMs();
  let found: Record<string, number>;
  const reply = host.ask("people.members", {}, "members");
  if (reply != null && hasField(reply, "ok")) {
    const members = reply.ok;
    found = timeouts(members);
  } else {
    found = Object.create(null);
  }
  const now = currentNow;
  const nextFound = Object.fromEntries(Object.entries(found).filter(([, until]) => until > now));
  const changed = !equal(nextFound, currentUntil);
  currentUntil = nextFound;
  return changed;
}

function getLocale() {
  const reply = host.ask("app.locale", {}, "locale");
  if (reply && reply !== "unsupported" && "ok" in reply) {
    const offset = asInteger(getField(reply.ok, "utc_offset_minutes"));
    if (offset != null) {
      currentOffsetMinutes = offset;
      currentShown = undefined;
    }
  }
}

/** The timer's run: what is shown counts down, and a timeout that began or ended shows. */
function tick() {
  const had = !isEmpty(currentUntil);
  const changed = read();
  if ((changed || had || !isEmpty(currentUntil)) && host.boolean("chat")) {
    redecorate();
  }
  if (changed && host.boolean("members")) {
    redecorateMembers();
  }
}

function arm() {
  const seconds = Math.trunc(clamp(integerSetting(host, "every"), 5, 600));
  post("timers.every", {
    interval_ms: seconds * 1000,
    tag: "tick",
  });
}

/** A profile opened: a line on it when that person is timed out, none (and the last one taken away) when not. */
function profile(person: string) {
  const id = bare(person);
  if (!host.boolean("profile")) {
    uiLib.clear_slot_for("profile.section", person);
    return;
  }
  read();
  const now = currentNow;
  const until = getField(currentUntil, id);
  if (until != null && until > now) {
    const offset = withShown().offset_minutes;
    uiLib.set_slot_for(
      "profile.section",
      person,
      uiLib.tree([
        uiLib.row([
          uiLib.badge("Timed out", toneOf(host.string("tone"))),
          uiLib.muted(`${left(until - now, true)} more, until ${ends(until, now, offset)}`),
        ]),
      ]),
    );
  } else {
    uiLib.clear_slot_for("profile.section", person);
  }
}

function sameServer(room: string) {
  const server = roomParts(room)?.[0] ?? "";
  return currentServer.length === 0 || server === currentServer;
}

function decorate(request: DecorateRequest) {
  try {
    if (isEmpty(currentUntil) || !host.boolean("chat") || !sameServer(request.room)) return;
    const until = requireValue(getField(currentUntil, bare(request.author)));
    const shown = withShown();
    return authorBadge(until, currentNow, shown);
  } catch (error) {
    return propagate(error);
  }
}

function getMember(request: MemberRequest) {
  try {
    if (isEmpty(currentUntil) || !host.boolean("members")) return;
    const member = bare(request.member);
    const until = requireValue(getField(currentUntil, member));
    const shown = withShown();
    return memberBadge(until, currentNow, shown);
  } catch (error) {
    return propagate(error);
  }
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  if (answers.touched()) {
    currentShown = undefined;
    if (answers.settings.some((key) => key === "every")) {
      arm();
    }
    redecorate();
    if (host.boolean("members")) {
      redecorateMembers();
    }
  }
}

function handleTimer(tag: string) {
  if (tag === "tick") {
    getLocale();
    tick();
  }
}

function handleEvent(event: Event) {
  const kind = event.kind;
  if (kind === "room_selected") {
    currentServer = asString(getField(event.payload, "server")) ?? "";
    currentUntil = clear(currentUntil);
    tick();
  } else if (kind === "member_join" || kind === "member_leave") {
    tick();
  } else {
    const opened = ProfileOpen.of(event);
    if (opened != null) {
      profile(opened.person);
    }
  }
}

register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  member_decorate(request) {
    return getMember(hydrate(new MemberRequest(), request));
  },
  activate() {
    host.load(manifest);
    host.read_all();
    getLocale();
    read();
    arm();
    uiLib.clear_slot("profile.section");
    drawPage();
  },
  input(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      if (slot === "settings.page" && id === "#opened") {
        drawPage();
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
