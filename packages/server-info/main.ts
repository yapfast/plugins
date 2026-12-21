import { register, type Answer, type Batch, type Cell, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  div_euclid as floorDiv,
  rem_euclid as modulo,
  to_string as toString,
  is_some_and as matchesValue,
  split as splitText,
  has as hasField,
  as_i64 as asInteger,
  get as getField,
  as_str as asString,
  eq_ignore_ascii_case as equalIgnoreCase,
  and_then as andThen,
  remove,
  contains_key as hasKey,
  insert,
  requireValue,
  propagate,
  strip_prefix as stripPrefix,
  clone,
  reason as answerReason,
  equal,
  contains,
  timers_after as after,
  joinText,
  chars,
  collect,
  keys,
  map as mapValue,
} from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host, appNowMs } from "../../kit/host";
import { clear, PlaceMark, clear_list as clearList } from "../../kit/rail";
import { about_answer as aboutAnswer } from "../../kit/server";
import { discord_id as discordId } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const PER_TICK = 5;
export const SECTIONS = [
  ["The dialog", ["show_icon", "show_banner"]],
  [
    "What it lists",
    ["owner", "creation_date", "join_date", "boosts", "members", "channels", "roles", "features"],
  ],
  ["Dates", ["date_format", "show_time"]],
  [
    "Rail tooltip",
    [
      "rail_tooltip",
      "tip_owner",
      "tip_creation_date",
      "tip_join_date",
      "tip_boosts",
      "tip_members",
      "tip_channels",
      "tip_roles",
      "tip_features",
    ],
  ],
];

export function discordDate(ms: number, now: number, offsetMinutes: number, us: boolean, time: boolean) {
  const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const local = (at: number) => Math.trunc(Math.trunc(at) / 1000) + offsetMinutes * 60;
  const [then, today] = [local(ms), local(now)] as const;
  const [thenDay, todayDay] = [floorDiv(then, 86_400), floorDiv(today, 86_400)] as const;
  const ofDay = modulo(then, 86_400);
  const [hours, m] = [Math.trunc(ofDay / 3600), Math.trunc((ofDay % 3600) / 60)];
  const clock = us
    ? `${hours % 12 === 0 ? 12 : hours % 12}:${String(m).padStart(2, "0")} ${hours < 12 ? "AM" : "PM"}`
    : `${String(hours).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  const weekday = WEEKDAYS[Math.trunc(modulo(thenDay + 4, 7))];
  const daysAgo = todayDay - thenDay;
  if (daysAgo === 0) return `Today at ${clock}`;
  if (daysAgo === 1) return `Yesterday at ${clock}`;
  if (daysAgo >= 2 && daysAgo <= 6) return `Last ${weekday} at ${clock}`;
  const numeric = date(ms, offsetMinutes, us ? "us" : "eu", false);
  if (time) return `${numeric} ${clock}`;
  return numeric;
}

/** `3 Mar 2024`, `Mar 3, 2024` or `2024-03-03` for Unix milliseconds shifted by `offset_minutes`, with `14:05` after it when asked. */
export function date(ms: number, offsetMinutes: number, format: string, time: boolean) {
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const seconds = Math.trunc(Math.trunc(ms) / 1000) + offsetMinutes * 60;
  const days = floorDiv(seconds, 86_400);
  const z = days + 719_468;
  const era = floorDiv(z, 146_097);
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
  let dayPart;
  if (format === "mdy") {
    dayPart = `${name} ${day}, ${year}`;
  } else if (format === "iso") {
    dayPart = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  } else if (format === "us") {
    dayPart = `${String(month).padStart(2, "0")}/${String(day).padStart(2, "0")}/${year}`;
  } else if (format === "eu") {
    dayPart = `${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}/${year}`;
  } else {
    dayPart = `${day} ${name} ${year}`;
  }
  if (time) {
    const ofDay = modulo(seconds, 86_400);
    return `${dayPart} ${String(Math.trunc(ofDay / 3600)).padStart(2, "0")}:${String(Math.trunc((ofDay % 3600) / 60)).padStart(2, "0")}`;
  } else {
    return dayPart;
  }
}

/** `1,234,567`. */
export function grouped(n: number) {
  const digits = toString(n);
  let out = "";
  for (const [i, c] of Array.from(digits).entries()) {
    if (i > 0 && (digits.length - i) % 3 === 0) {
      out += ",";
    }
    out += c;
  }
  return out;
}

export function plural(n: number, one: string, many: string) {
  return `${grouped(n)} ${n === 1 ? one : many}`;
}

/** The boosts line: `14 boosts, level 2`. */
export function boostsLine(about: any) {
  return `${plural(Number(about.boosts), "boost", "boosts")}, level ${about.boost_tier}`;
}

/** The channels line: `5 text, 3 voice, 2 categories`. */
export function channelsLine(about: any) {
  return `${grouped(Number(about.text_channels)) + " text"}, ${grouped(Number(about.voice_channels)) + " voice"}, ${plural(Number(about.categories), "category", "categories")}`;
}

/** What the server is, as short words, each with the tone a badge gives it. */
export function features(about: any, nowMs: number) {
  const out: [string, string][] = [];
  if (about.verified) {
    out.push(["Verified", "success"]);
  }
  if (about.community) {
    out.push(["Community", "accent"]);
  }
  if (about.age_restricted) {
    out.push(["Age-restricted", "warning"]);
  }
  if (about.mfa) {
    out.push(["Two-factor for moderators", "muted"]);
  }
  if (about.invites_disabled) {
    out.push(["Invites off", "danger"]);
  } else if (matchesValue(about.invites_paused_until, (until) => until > nowMs)) {
    out.push(["Invites paused", "warning"]);
  }
  return out;
}

/** A server icon's address when it is a picture on Discord's CDN, at 128 px. */
export function iconSrc(address: string) {
  return cdn(address, 128);
}

/** A banner's address on Discord's CDN, at 1024 px. */
export function bannerSrc(address: string) {
  return cdn(address, 1024);
}

export function cdn(address: string, size: number) {
  const lower = address.toLowerCase();
  if (
    !(lower.startsWith("https://cdn.discordapp.com/") || lower.startsWith("https://media.discordapp.net/")) ||
    address.length > 2000
  )
    return;
  const bare = splitText(address, ["?", "#"]).next() ?? address;
  return `${bare}?size=${size}`;
}

export function drawPage() {
  showForm(
    "Server Info opens from a server's menu. Yapfast's own server card already shows the member and channel counts.",
    SECTIONS,
  );
}
const host = new Host();
let started = false;
let currentOffsetMinutes = 0;

/** The system language is US English, as Discord's own dates tell. */
let currentUs = false;

/** `servers.list`: bare id, name, icon address. */
let servers: [string, string, string | undefined][] = [];
let askedServers = false;
const currentAbout: Record<string, any> = Object.create(null);
const problems: Record<string, string> = Object.create(null);
const owners: Record<string, string> = Object.create(null);
const ownerAsked: string[] = [];

/** Owners `people.get` could not name (not a friend, not in the open member list). */
const ownerFailed: string[] = [];

/** Owners already asked of `people.profile` for the dialog. */
const ownerProfiled: string[] = [];

/** The server the dialog shows. */
let currentShown: string | undefined;
const queue: string[] = [];

/** Servers whose details were asked for the rail already. */
const fetched: string[] = [];

function start() {
  if (started) return;
  started = true;
  host.load(manifest);
  const reply = host.ask("app.locale", {}, "locale");
  if (reply != null && hasField(reply, "ok")) {
    const locale = reply.ok;
    currentOffsetMinutes = asInteger(getField(locale, "utc_offset_minutes")) ?? 0;
    currentUs = matchesValue(asString(getField(locale, "locale")), (l) => equalIgnoreCase(l, "en-us"));
  }
  if (host.boolean("rail_tooltip")) {
    readServers();
  }
}

function when(ms: number) {
  const format = host.string("date_format");
  if (format === "discord")
    return discordDate(ms, appNowMs(), currentOffsetMinutes, currentUs, host.boolean("show_time"));
  return date(ms, currentOffsetMinutes, format, host.boolean("show_time"));
}

function nameOf(id: string) {
  return servers.find((s) => s[0] === id)?.[1] ?? `Server ${id}`;
}

function iconOf(id: string) {
  return andThen(servers.find((s) => s[0] === id)?.[2], iconSrc) ?? "";
}

function readServers() {
  if (askedServers) return;
  askedServers = true;
  const answer = host.ask("servers.list", {}, "servers");
  if (answer != null) {
    handleReply("servers", answer);
  }
}

function readAbout(id: string) {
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

function open(target: string) {
  const id = discordId(target) ?? target;
  currentShown = id;
  remove(problems, id);
  draw();
  readServers();
  readAbout(id);
  ownerFallback();
}

/** Whether any owner line (dialog or tooltip) is on. */
function wantsOwner() {
  return host.boolean("owner") || (host.boolean("rail_tooltip") && host.boolean("tip_owner"));
}

function askOwner(owner: string) {
  if (!wantsOwner()) return;
  if (hasKey(owners, owner) || !insert(ownerAsked, owner)) return;
  const tag = `owner:${owner}`;
  const answer = host.ask(
    "people.get",
    {
      person: owner,
    },
    tag,
  );
  if (answer != null) {
    handleReply(tag, answer);
  }
}

function handleReply(tag: string, answer: Answer) {
  try {
    if (tag === "servers") {
      if (answer !== "unsupported" && "ok" in answer && Array.isArray(answer.ok)) {
        const list = answer.ok;
        servers = list
          .map((s) => {
            try {
              return [
                discordId(requireValue(asString(getField(s, "id")))) ?? "",
                requireValue(asString(getField(s, "name"))),
                asString(getField(s, "icon")),
              ];
            } catch (error) {
              return propagate(error);
            }
          })
          .filter((value) => value != null);
        if (host.boolean("rail_tooltip")) {
          queueAll();
        }
        draw();
        remark();
      }
    } else {
      const id = stripPrefix(tag, "about:");
      if (id != null) {
        if (answer !== "unsupported" && "ok" in answer) {
          const about = aboutAnswer(answer);
          if (about != null) {
            const owner = clone(about.owner);
            remove(problems, id);
            insert(currentAbout, id, about);
            if (typeof owner === "string") {
              askOwner(owner);
            }
          }
        } else if (hasField(answer, "denied") || hasField(answer, "error")) {
          const reason = answerReason(answer);
          insert(problems, id, reason);
        } else if (answer === "unsupported") {
          insert(problems, id, "This Yapfast can't read a server's details yet.");
        }
        ownerFallback();
        if (equal(currentShown, id)) {
          draw();
        }
        mark(id);
      } else {
        const owner = stripPrefix(tag, "owner:");
        if (typeof owner === "string") {
          if (answer !== "unsupported" && "ok" in answer) {
            const found = answer.ok;
            const name =
              asString(getField(found, "display_name")) ??
              asString(getField(found, "name")) ??
              "Unknown user";
            ownerKnown(owner, name);
          } else {
            insert(ownerFailed, owner);
            ownerFallback();
          }
        } else {
          const owner = stripPrefix(tag, "ownerp:");
          if (typeof owner === "string") {
            let name;
            if (answer !== "unsupported" && "ok" in answer) {
              const found = answer.ok;
              name =
                asString(getField(found, "name")) ?? asString(getField(found, "username")) ?? "Unknown user";
            } else {
              name = "Unknown user";
            }
            ownerKnown(owner, name);
          }
        }
      }
    }
  } catch (error) {
    return propagate(error);
  }
}

function ownerKnown(owner: string, name: string) {
  insert(owners, owner, name);
  draw();
  if (host.boolean("rail_tooltip") && host.boolean("tip_owner")) {
    const ids = Object.entries(currentAbout)
      .filter((item) => {
        const a = item[1];
        return a.owner === owner;
      })
      .map((item) => {
        const id = item[0];
        return id;
      });
    for (const id of ids) {
      mark(id);
    }
  }
}

/** `people.get` knows only friends and the open member list; for the server the dialog shows, `people.profile` with the server names the owner once. */
function ownerFallback() {
  if (!host.boolean("owner")) return;
  const match = andThen(
    andThen(currentShown, (id) => getField(currentAbout, id)),
    (a) => clone(a?.owner),
  );
  if (match == null) return;
  const owner = match;
  if (hasKey(owners, owner) || !contains(ownerFailed, owner) || !insert(ownerProfiled, clone(owner))) return;
  const tag = `ownerp:${owner}`;
  const server = currentShown ?? "";
  const answer = host.ask(
    "people.profile",
    {
      person: owner,
      server,
    },
    tag,
  );
  if (answer != null) {
    handleReply(tag, answer);
  }
}

function queueAll() {
  for (const item of servers) {
    const id = item[0];
    if (insert(fetched, id)) {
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

/** The server's tooltip on the rail, or nothing when they are off. */
function mark(id: string) {
  if (!host.boolean("rail_tooltip")) return;
  const about = getField(currentAbout, id);
  if (about == null) return;
  const lines = getLines(about, "tip_", false);
  if (lines.length === 0) {
    clear("Server", id).call();
  } else {
    const text = joinText(chars(lines.join("\n")).take(200));
    PlaceMark.server(id).withTooltip(text).send();
  }
}

function remark() {
  const ids = collect(clone(keys(currentAbout)));
  for (const id of ids) {
    mark(id);
  }
}

/** `Label: value` lines for the facts the settings (`prefix` + key) turn on. */
function getLines(about: any, prefix: string, Dialog: boolean) {
  const on = (key: string) => host.boolean(`${prefix}${key}`);
  const out: string[] = [];
  const ownerName = about.owner == null ? undefined : getField(owners, about.owner);
  if (on("owner") && ownerName != null) {
    out.push(`Owner: ${ownerName}`);
  }
  if (on("creation_date")) {
    out.push(`Created: ${when(about.created_ms)}`);
  }
  const joined = on("join_date") ? about.joined_ms : undefined;
  if (joined != null) {
    out.push(`Joined: ${when(joined)}`);
  }
  if (on("boosts")) {
    out.push(`Boosts: ${boostsLine(about)}`);
  }
  const members = on("members") ? about.member_count : undefined;
  if (members != null) {
    out.push(`Members: ${grouped(members)}`);
  }
  if (on("channels")) {
    out.push(`Channels: ${grouped(Number(about.text_channels + about.voice_channels))}`);
  }
  if (on("roles")) {
    out.push(`Roles: ${grouped(Number(about.role_count))}`);
  }
  if (on("features")) {
    const words = features(about, appNowMs()).map((f) => f[0]);
    if (words.length !== 0) {
      out.push(`Features: ${words.join(", ")}`);
    }
  }
  return out;
}

function draw() {
  const shown = currentShown;
  if (shown == null) return;
  const rows = [];
  const name = nameOf(shown);
  if (host.boolean("show_icon")) {
    rows.push(uiLib.row([uiLib.list_row(iconOf(shown), name, "", false, [])]));
  } else {
    rows.push(uiLib.row([uiLib.title(name)]));
  }
  const entry = [getField(currentAbout, shown), getField(problems, shown)] as const;
  if (entry[1] != null && !hasKey(currentAbout, shown)) {
    const why = entry[1];
    rows.push(uiLib.row([uiLib.muted(`Couldn't read this server: ${why}`)]));
  } else if (entry[0] == null) {
    rows.push(uiLib.row([uiLib.spinner("Reading the server")]));
  } else {
    const about = entry[0];
    facts(rows, shown, about);
  }
  uiLib.dialog(uiLib.tree(rows));
}

function facts(rows: Json[], id: string, about: any) {
  const banner = host.boolean("show_banner") ? andThen(about.banner, bannerSrc) : undefined;
  if (banner != null) {
    rows.push(uiLib.row([uiLib.image(banner, "Server banner")]));
  }
  const on = (key: string) => host.boolean(key);
  const pair = (label: string, value: Cell) => rows.push(uiLib.row([uiLib.muted(label), value]));
  const owner = on("owner") ? about.owner : undefined;
  if (typeof owner === "string") {
    let shown;
    const name = getField(owners, owner);
    if (name != null) {
      shown = name;
    } else if (name == null && (contains(ownerProfiled, owner) || !contains(ownerFailed, owner))) {
      shown = "Loading";
    } else if (name == null) {
      shown = "Not loaded";
    }
    pair("Server owner", uiLib.link("owner", shown));
  }
  if (on("creation_date")) {
    pair("Created", uiLib.text(when(about.created_ms)));
  }
  if (on("join_date")) {
    pair("Joined", uiLib.text(mapValue(about.joined_ms, (ms) => when(ms)) ?? "-"));
  }
  if (on("boosts")) {
    pair("Server boosts", uiLib.text(boostsLine(about)));
  }
  if (on("members")) {
    pair("Members", uiLib.text(mapValue(about.member_count, grouped) ?? "-"));
  }
  if (on("channels")) {
    pair("Channels", uiLib.text(channelsLine(about)));
  }
  if (on("roles")) {
    pair("Roles", uiLib.text(grouped(Number(about.role_count))));
  }
  if (on("features")) {
    const marks = features(about, appNowMs());
    if (marks.length === 0) {
      pair("Features", uiLib.muted("None"));
    } else {
      rows.push(uiLib.row(marks.map(([words, tone]) => uiLib.badge(words, tone))));
    }
  }
}

function handleResults(ctx: Batch) {
  start();
  const answers = host.absorb(ctx);
  if (answers.touched()) {
    draw();
    const known = Object.values(currentAbout)
      .map((a) => clone(a.owner))
      .filter((value) => value != null);
    for (const owner of known) {
      askOwner(owner);
    }
    if (host.boolean("rail_tooltip")) {
      readServers();
      if (servers.length !== 0) {
        queueAll();
      }
      remark();
    } else {
      clearList("Server").call();
    }
  }
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
}

function handleTimer(tag: string) {
  if (tag === "pump") {
    pump();
  }
}

register({
  activate() {
    start();
  },
  input(input: Input) {
    start();
    if (input.kind === "menu" && input.action === "info") {
      const target = input.target;
      open(target);
    } else if (input.kind === "widget" && input.slot === "dialog" && input.id === "owner") {
      const shown = currentShown;
      if (shown != null) {
        const owner = getField(currentAbout, shown)?.owner;
        if (typeof owner === "string") {
          uiLib.open_profile(owner, shown);
        }
      }
    } else if (input.kind === "widget" && input.slot === "settings.page" && input.id === "#opened") {
      drawPage();
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      currentShown = undefined;
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
  },
});
