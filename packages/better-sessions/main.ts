import {
  post,
  register,
  type Activation,
  type Answer,
  type Batch,
  type Json,
  type Reply,
} from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_array as asArray,
  as_bytes as utf8Bytes,
  as_i64 as asInteger,
  as_str as asString,
  bytes,
  clamp,
  dedup,
  get as getField,
  insert,
  is_some_and as matchesValue,
  replace as replaceText,
  retain,
  strip_prefix as stripPrefix,
  trim,
  wrapping_mul as wrappingMul,
} from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, appNowMs, getStored, integerSetting, putStored } from "../../kit/host";
import * as ui from "../../kit/ui";

export const SECTIONS = [
  [
    "New devices",
    [
      "check_on_start",
      "background_check",
      "check_interval",
      "notify_new",
      "how",
      "new_text",
      "tell_existing",
    ],
  ],
  ["Device list", ["show_new", "time_style", "clock", "show_location", "show_icons"]],
  ["Names", ["default_name", "named_mark", "forget_gone"]],
  ["Requests", ["min_gap"]],
];
export const MOST_SEPARATE = 3;

export const REFRESH_GAP = 10;

export function daysFromCivil(y: number, m: number, d: number) {
  const y1 = m <= 2 ? y - 1 : y;
  const era = Math.floor(y1 / 400);
  const yoe = y1 - era * 400;
  const doy = Math.trunc((153 * (m > 2 ? m - 3 : m + 9) + 2) / 5) + d - 1;
  const doe = yoe * 365 + Math.trunc(yoe / 4) - Math.trunc(yoe / 100) + doy;
  return era * 146_097 + doe - 719_468;
}

export function civilFromDays(z: number) {
  const z2 = z + 719_468;
  const era = Math.floor(z2 / 146_097);
  const doe = z2 - era * 146_097;
  const yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  const doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  const mp = Math.trunc((5 * doy + 2) / 153);
  const d = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  const m3 = mp < 10 ? mp + 3 : mp - 9;
  return [yoe + era * 400 + Number(m3 <= 2), m3, d];
}

/** Discord's ISO 8601 time (`2026-11-20T10:00:00.123000+00:00`, `...Z`) as Unix milliseconds. */
export function parseIso(text: string) {
  const match =
    /^(\d+)-(\d+)-(\d+)[T ](\d+)(?::(\d+)(?::(\d+)(?:\.(\d*))?)?)?(?:[Zz]|([+-])(\d\d):?(\d\d))?$/.exec(
      text.trim(),
    );
  if (!match) return;
  const [, year, month, day, hour, minute = "0", second = "0", fraction = "", sign, zh = "0", zm = "0"] =
    match;
  const offset = (sign === "-" ? -1 : 1) * (Number(zh) * 60 + Number(zm));
  const days = daysFromCivil(Number(year), Number(month), Number(day));
  const seconds = days * 86400 + Number(hour) * 3600 + (Number(minute) - offset) * 60 + Number(second);
  return seconds * 1000 + Number(fraction.padEnd(3, "0").slice(0, 3));
}
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** `at` as the local date and time: `Nov 20, 2026, 10:00:00` (24-hour) or `Nov 20, 2026, 10:00:00 AM`. */
export function exact(at: number, offsetMinutes: number, twelve: boolean) {
  const seconds = Math.trunc(at / 1000) + offsetMinutes * 60;
  const [year, month, date] = civilFromDays(Math.floor(seconds / 86400));
  const day = ((seconds % 86400) + 86400) % 86400;
  const hour = Math.floor(day / 3600);
  const two = (n: number) => String(n).padStart(2, "0");
  const time = `${two(Math.floor(day / 60) % 60)}:${two(day % 60)}`;
  const label = `${MONTHS[month - 1]} ${date}, ${year}`;
  if (!twelve) return `${label}, ${two(hour)}:${time}`;
  return `${label}, ${hour % 12 || 12}:${time} ${hour < 12 ? "AM" : "PM"}`;
}

/** How long before `now` `at` was, in words. */
export function ago(at: number, now: number) {
  const secs = Math.trunc(Math.max(0, now - at) / 1000);
  const plural = (n: number, unit: string) => {
    if (n === 1) return `1 ${unit} ago`;
    return `${n} ${unit}s ago`;
  };
  if (secs >= 0 && secs <= 119) return "Active recently";
  if (secs >= 120 && secs <= 3599) return plural(Math.trunc(secs / 60), "minute");
  if (secs >= 3600 && secs <= 86_399) return plural(Math.trunc(secs / 3600), "hour");
  if (secs >= 86_400 && secs <= 2_591_999) return plural(Math.trunc(secs / 86_400), "day");
  if (secs >= 2_592_000 && secs <= 31_535_999) return plural(Math.trunc(secs / 2_592_000), "month");
  return plural(Math.trunc(secs / 31_536_000), "year");
}

/** `$os`, `$platform`, `$location` and `$name` replaced. */
export function fillWords(template: string, session: Session, name: string) {
  return replaceText(
    replaceText(
      replaceText(replaceText(template, "$os", session.os), "$platform", session.platform),
      "$location",
      session.location,
    ),
    "$name",
    name,
  );
}

export function tidy(text: string) {
  const parts = text
    .split(" \u{b7} ")
    .map(trim)
    .filter((part) => !!part?.length);
  dedup(parts);
  return parts.join(" \u{b7} ");
}

/** The icon for the app or browser, one of Yapfast's. */
export function platformIcon(platform: string) {
  if (platform === "Discord Android" || platform === "Discord iOS" || platform === "Discord Client")
    return "message";
  if (platform === "Discord VR") return "headphones";
  if (
    platform === "Android Chrome" ||
    platform === "Chrome iOS" ||
    platform === "Chrome" ||
    platform === "Edge" ||
    platform === "Firefox" ||
    platform === "Internet Explorer" ||
    platform === "Opera Mini" ||
    platform === "Opera" ||
    platform === "Mobile Safari" ||
    platform === "Safari"
  )
    return "globe";
  if (platform === "BlackBerry" || platform === "Facebook Mobile" || platform === "Android Mobile")
    return "inbox";
  return "id";
}

/** The tone for the system, in place of the original's colours. */
export function osTone(os: string) {
  if (os === "Windows" || os === "Windows Mobile") return "accent";
  if (os === "Linux") return "warning";
  if (os === "Android") return "success";
  if (os === "Mac OS X" || os === "iOS") return "normal";
  if (os === "Horizon OS") return "link";
  return "muted";
}

export function hex(text: string) {
  if (text.length <= 24) return utf8Bytes(text).toHex();
  let hash = 0xcbf2_9ce4_8422_2325;
  for (const byte of bytes(text)) {
    hash ^= Number(byte);
    hash = wrappingMul(hash, 0x0100_0000_01b3);
  }
  return `${hash.toString(16).padStart(16, "0")}`;
}

export function readSessions(value: Json) {
  return (asArray(value) ?? [])
    .map((row) => {
      const text = (key: string) => (asString(row[key]) ?? "").trim();
      const idHash = asString(row?.id_hash);
      if (idHash == null) return;
      return {
        id: idHash,
        last_used: andThen(asString(row?.last_used), parseIso),
        os: text("os"),
        platform: text("platform"),
        location: text("location"),
      };
    })
    .filter((value) => value != null);
}

export type Session = {
  id: string;
  last_used: number | undefined;
  os: string;
  platform: string;
  location: string;
};

export class Saved {
  name = "";
  new = false;
}

const host = new Host();
let currentList: Session[] = [];
let currentSaved: Record<string, Saved> = Object.create(null);
let loaded = false;
/** Whether a list was ever kept (the first look only learns the devices). */
let known = false;
/** Devices drawn with NEW in the open list. */
let currentFresh: string[] = [];
let offset = 0;
let fetchedAt = 0;
let waiting = false;
let failed: string | undefined;
let renaming: string | undefined;
let draft = "";
let armed: number | undefined;
let dialogOpen = false;

function load() {
  if (loaded) return;
  loaded = true;
  const map = getStored(host, "sessions");
  if (map != null) {
    known = true;
    currentSaved = Object.create(null);
    for (const id of Object.keys(map)) {
      const value = map[id];
      currentSaved[id] = { name: asString(value?.name) ?? "", new: value?.new === true };
    }
  }
}

function saveSessions() {
  const map = Object.fromEntries(
    Object.entries(currentSaved).map(([id, s]) => [
      id,
      {
        name: s.name,
        new: s.new,
      },
    ]),
  );
  putStored(host, "sessions", map);
  known = true;
}

function nameOf(session: Session) {
  const own = currentSaved[session.id]?.name.trim() ?? "";
  if (!own?.length) {
    const name = tidy(fillWords(host.string("default_name"), session, ""));
    if (name.length === 0) return "Unknown device";
    return name;
  } else {
    return `${own}${host.string("named_mark")}`;
  }
}
/** Asks Discord for the list unless one was seen within the gap (`force` ignores the gap but not Refresh's own). */
function withLook(force: boolean) {
  if (waiting) return;
  const now = appNowMs();
  const gap = (force ? REFRESH_GAP : Math.trunc(Math.max(integerSetting(host, "min_gap"), 5))) * 1000;
  if (fetchedAt !== 0 && Math.max(0, now - fetchedAt) < gap) return;
  waiting = true;
  const answer = host.ask("account.sessions", {}, "sessions");
  if (answer != null) {
    handleReply("sessions", answer);
  }
}

function handleReply(tag: string, answer: Answer) {
  if (tag === "locale") {
    if (answer !== "unsupported" && "ok" in answer) {
      const value = answer.ok;
      offset = asInteger(getField(value, "utc_offset_minutes")) ?? 0;
    }
  } else if (tag === "sessions") {
    waiting = false;
    if (answer !== "unsupported" && "ok" in answer) {
      const value = answer.ok;
      failed = undefined;
      fetchedAt = appNowMs();
      seen(readSessions(value));
    } else if (answer !== "unsupported" && "denied" in answer) {
      failed = "Yapfast hasn't been allowed to read your devices.";
    } else {
      failed = "Discord didn't answer; try again in a moment.";
    }
    draw();
  }
}
/** A new list: devices not seen before are saved as new and told about. */
function seen(list: Session[]) {
  load();
  const first = !known;
  const fresh = [];
  for (const session of list) {
    if (!Object.hasOwn(currentSaved, session.id)) {
      insert(
        currentSaved,
        session.id,
        Object.assign(new Saved(), {
          name: "",
          new: true,
        }),
      );
      fresh.push(session);
    }
  }
  if (host.boolean("forget_gone") && list.length !== 0) {
    retain(currentSaved, (id, item) => list.some((s) => s.id === id));
  }
  currentList = list;
  saveSessions();
  if (host.boolean("notify_new") && (!first || host.boolean("tell_existing"))) {
    tell(fresh);
  }
}

function tell(fresh: Session[]) {
  if (fresh.length === 0) return;
  let words;
  if (fresh.length > MOST_SEPARATE) {
    words = [`${fresh.length} new sessions signed in to your account`];
  } else {
    const template = host.string("new_text");
    const nextTemplate =
      template.trim().length === 0 ? "New session: $os \u{b7} $platform \u{b7} $location" : template;
    words = fresh.map((s) => tidy(fillWords(nextTemplate, s, nameOf(s))));
  }
  const how = host.string("how");
  for (const text of words) {
    if (how !== "toast") {
      post("notify.send", {
        text,
        id: "new-session",
      });
    }
    if (how !== "system") {
      ui.toast_full(text, "shield", undefined, "new-session");
    }
  }
}

function deviceRows(rename: boolean) {
  const rows = [];
  const message = failed;
  if (message != null) {
    rows.push(ui.row([ui.empty_state("shield", "Couldn't read your devices", message)]));
  } else if (currentList.length === 0) {
    const [title, text] =
      waiting || fetchedAt === 0
        ? ["Looking at your devices", "This takes a moment."]
        : ["No devices", "Discord listed none."];
    rows.push(ui.row([ui.empty_state("shield", title, text)]));
  }
  const now = appNowMs();
  const twelve = host.string("clock") === "12h";
  const style = host.string("time_style");
  const showNew = host.boolean("show_new");
  for (const session of currentList) {
    const saved = currentSaved[session.id];
    const isNew = showNew && (matchesValue(saved, (s) => s.new) || currentFresh.includes(session.id));
    const head = [];
    if (host.boolean("show_icons")) {
      head.push(ui.glyph(platformIcon(session.platform), osTone(session.os)));
    }
    head.push(ui.heading(nameOf(session)));
    if (isNew) {
      head.push(ui.solid_badge("NEW", "danger"));
    }
    if (rename) {
      const button = ui.small(ui.secondary(`rename.${hex(session.id)}`, "Rename"));
      button.icon = "pencil";
      head.push(ui.at_end(button));
    }
    rows.push(ui.row(head));
    const line = [];
    let place = "";
    if (host.boolean("show_location") && session.location.length !== 0) {
      place = session.location;
    }
    if (matchesValue(currentSaved[session.id], (nextSaved) => !!nextSaved.name.trim()?.length)) {
      place = tidy(`${place} · ${session.os} · ${session.platform}`);
    }
    if (place.length !== 0) {
      line.push(ui.muted(place));
    }
    const at = session.last_used;
    if (at != null) {
      const relative = ago(at, now);
      const full = exact(at, offset, twelve);
      const shown = style === "exact" ? full : relative;
      const tip = style === "exact" || style === "relative" ? undefined : full;
      const cell = ui.muted(`· ${shown}`);
      line.push(tip != null ? ui.tip(cell, tip) : cell);
    }
    const row = ui.row(line);
    row.indent = 1;
    rows.push(row);
  }
  return rows;
}

function refreshButton() {
  const button = ui.small(ui.secondary("refresh", "Refresh"));
  button.icon = "refresh";
  return button;
}

function page() {
  const rows = [
    ui.row([
      ui.muted(
        "The devices signed in to your account, read from Discord. Names you give are kept here only, and nothing on this page can sign a device out.",
      ),
    ]),
  ];
  rows.push(ui.row([ui.caption(`Devices · ${currentList.length}`), ui.at_end(refreshButton())]));
  rows.push(...deviceRows(true));
  rows.push(...formSections(SECTIONS));
  return ui.tree(rows);
}

function draw() {
  ui.set_slot("settings.page", page());
  if (dialogOpen) {
    listDialog();
  }
}

function listDialog() {
  const rows = [ui.row([ui.title("Devices")])];
  rows.push(ui.row([ui.caption(`Devices · ${currentList.length}`), ui.at_end(refreshButton())]));
  rows.push(...deviceRows(true));
  ui.dialog(ui.tree(rows));
}

function renameDialog(session: Session) {
  const fallback = tidy(fillWords(host.string("default_name"), session, ""));
  const rows = [
    ui.row([ui.title("Rename")]),
    ui.row([ui.muted("New device name")]),
    ui.row([ui.input("name", fallback, draft)]),
    ui.row([ui.ghost("reset", "Reset name")]),
    ui.dialog_buttons(["cancel", "Cancel"], ["save", "Save"], "primary"),
  ];
  ui.dialog(ui.tree(rows));
}
/** The list is on screen: what was unseen is shown with NEW once, and counts as seen from now on. */
function viewed() {
  load();
  currentFresh = Object.entries(currentSaved)
    .filter((item) => {
      const s = item[1];
      return s.new;
    })
    .map((item) => {
      const id = item[0];
      return id;
    });
  let changed = false;
  for (const saved of Object.values(currentSaved)) {
    changed ||= saved.new;
    saved.new = false;
  }
  if (changed) {
    saveSessions();
  }
}

function arm() {
  const wanted = host.boolean("background_check")
    ? Math.trunc(clamp(integerSetting(host, "check_interval"), 1, 1440)) * 60_000
    : undefined;
  if (wanted === armed) return;
  if (armed != null) {
    post("timers.cancel", {
      tag: "check",
    });
  }
  if (wanted != null) {
    post("timers.every", {
      interval_ms: wanted,
      tag: "check",
    });
  }
  armed = wanted;
}

function renameFrom(hexed: string) {
  const session = currentList.find((s) => hex(s.id) === hexed);
  if (session == null) return;
  load();
  draft = currentSaved[session.id]?.name ?? "";
  renaming = session.id;
  renameDialog(session);
}

function finishRename(save: boolean, reset: boolean) {
  const id = renaming;
  renaming = undefined;
  if (id != null) {
    if (save || reset) {
      const name = reset ? "" : draft.trim();
      (currentSaved[id] ??= new Saved()).name = name;
      saveSessions();
    }
  }
  draft = "";
  if (dialogOpen) {
    listDialog();
  } else {
    ui.clear_slot("dialog");
  }
  drawPageOnly();
}

function drawPageOnly() {
  ui.set_slot("settings.page", page());
}

function handleResults(batch: Batch) {
  const answers = host.absorb(batch);
  const touched = answers.touched();
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
  if (touched) {
    arm();
    draw();
  }
}

function handleTimer(tag: string) {
  if (tag === "check") {
    withLook(false);
  }
}

function handleCommand(): Reply {
  dialogOpen = true;
  viewed();
  withLook(false);
  listDialog();
  return "none";
}

register({
  activate(activation: Activation) {
    host.load(manifest);
    load();
    drawPageOnly();
    const answer = host.ask("app.locale", {}, "locale");
    if (answer != null) {
      handleReply("locale", answer);
    }
    arm();
    if (host.boolean("check_on_start")) {
      withLook(true);
    }
  },
  input(input: Input) {
    if (input.kind === "clicked") {
      dialogOpen = true;
      viewed();
      withLook(false);
      listDialog();
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      const wasRenaming = renaming != null;
      renaming = undefined;
      if (wasRenaming && dialogOpen) {
        listDialog();
      } else {
        dialogOpen = false;
      }
    } else if (input.kind === "widget" && input.slot === "settings.page" && input.id === "#opened") {
      viewed();
      withLook(false);
      drawPageOnly();
    } else if (input.kind === "widget") {
      const { id, value } = input;
      if (id === "refresh") {
        withLook(true);
        draw();
      } else if (id === "name") {
        draft = value;
      } else if (id === "save") {
        finishRename(true, false);
      } else if (id === "reset") {
        finishRename(false, true);
      } else if (id === "cancel") {
        finishRename(false, false);
      } else {
        const hexed = stripPrefix(id, "rename.");
        if (hexed != null) {
          renameFrom(hexed);
        }
      }
    }
  },
  command(command) {
    return handleCommand();
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
  },
});
