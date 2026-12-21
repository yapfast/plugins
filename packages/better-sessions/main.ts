import { register, type Activation, type Answer, type Batch, type Json, type Reply } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, appNowMs, getStored, integerSetting, post, putStored } from "../../kit/host";
import * as uiLib from "../../kit/ui";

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
  const era = h.div_euclid(y1, 400);
  const yoe = y1 - era * 400;
  const doy = Math.trunc((153 * (m > 2 ? m - 3 : m + 9) + 2) / 5) + d - 1;
  const doe = yoe * 365 + Math.trunc(yoe / 4) - Math.trunc(yoe / 100) + doy;
  return era * 146_097 + doe - 719_468;
}

export function civilFromDays(z: number) {
  const z2 = z + 719_468;
  const era = h.div_euclid(z2, 146_097);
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
  try {
    const nextText = text.trim();
    const requireValueResult = h.requireValue(h.split_once(nextText, ["T", " "]));
    const [date, rest] = requireValueResult;
    const d = h.split(date, "-");
    const entry = [
      h.requireValue(h.ok(h.parse(h.requireValue(d.next())))),
      h.requireValue(h.ok(h.parse(h.requireValue(d.next())))),
      h.requireValue(h.ok(h.parse(h.requireValue(d.next())))),
    ] as const;
    const y = entry[0];
    const m = entry[1];
    const day = entry[2];
    const result = (() => {
      const at = h.otherwise(h.find(rest, ["Z", "z", "+"]), () => h.rfind(rest, "-"));
      if (at != null) {
        return [rest.slice(0, at), rest.slice(at)];
      } else return [rest, "Z"];
    })();
    const [clock, zone] = result;
    const t = h.split(clock, ":");
    const h9 = h.requireValue(h.ok(h.parse(h.requireValue(t.next()))));
    const min = h.requireValue(h.ok(h.parse(t.next() ?? "0")));
    const secText = t.next() ?? "0";
    const nextEntry = h.split_once(secText, ".") ?? [secText, ""];
    const [whole, frac] = nextEntry;
    const sec = h.requireValue(h.ok(h.parse(whole)));
    const millis = h.requireValue(h.ok(h.parse(`${h.format(frac, "0<3")}`.slice(0, 3))));
    let zoneMinutes;
    const firstResult = h.first(h.as_bytes(zone));
    if (
      (firstResult != null && firstResult === "+".charCodeAt(0)) ||
      (firstResult != null && firstResult === "-".charCodeAt(0))
    ) {
      const sign = h.starts_with(zone, "-") ? -1 : 1;
      const body = h.replace(zone.slice(1), ":", "");
      if (h.len(body) < 4) return;
      const value14 = [
        h.requireValue(h.ok(h.parse(body.slice(0, 2)))),
        h.requireValue(h.ok(h.parse(body.slice(2, 4)))),
      ];
      const [zh, zm] = value14;
      zoneMinutes = sign * (zh * 60 + zm);
    } else {
      zoneMinutes = 0;
    }
    const seconds = daysFromCivil(y, m, day) * 86_400 + h9 * 3600 + (min - zoneMinutes) * 60 + sec;
    return h.ok(Number(seconds * 1000 + millis));
  } catch (error) {
    return h.propagate(error);
  }
}
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** `at` as the local date and time: `Nov 20, 2026, 10:00:00` (24-hour) or `Nov 20, 2026, 10:00:00 AM`. */
export function exact(at: number, offsetMinutes: number, twelve: boolean) {
  const seconds = Math.trunc(Math.trunc(at / 1000)) + offsetMinutes * 60;
  const civilFromDaysResult = civilFromDays(h.div_euclid(seconds, 86_400));
  const y = civilFromDaysResult[0];
  const m = civilFromDaysResult[1];
  const d = civilFromDaysResult[2];
  const day = h.rem_euclid(seconds, 86_400);
  const entry = [Math.trunc(day / 3600), Math.trunc((day % 3600) / 60), day % 60] as const;
  const h17 = entry[0];
  const min = entry[1];
  const s = entry[2];
  const date = `${MONTHS[Math.trunc(m - 1)]} ${d}, ${y}`;
  if (twelve) {
    const result = (() => {
      if (h17 === 0) return [12, "AM"];
      if (h17 >= 1 && h17 <= 11) return [h17, "AM"];
      if (h17 === 12) return [12, "PM"];
      return [h17 - 12, "PM"];
    })();
    const [h12, ampm] = result;
    return `${date}, ${h12}:${h.format(min, "02")}:${h.format(s, "02")} ${ampm}`;
  } else {
    return `${date}, ${h.format(h17, "02")}:${h.format(min, "02")}:${h.format(s, "02")}`;
  }
}

/** How long before `now` `at` was, in words. */
export function ago(at: number, now: number) {
  const secs = Math.trunc(h.saturating_sub(now, at) / 1000);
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
  return h.replace(
    h.replace(
      h.replace(h.replace(template, "$os", session.os), "$platform", session.platform),
      "$location",
      session.location,
    ),
    "$name",
    name,
  );
}

export function tidy(text: string) {
  const parts = h.collect(h.filter(h.map(h.split(text, " \u{b7} "), h.trim), (part) => !h.is_empty(part)));
  h.dedup(parts);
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
  if (text.length <= 24) return h.as_bytes(text).toHex();
  let hash = 0xcbf2_9ce4_8422_2325;
  for (const byte of h.items(h.bytes(text))) {
    hash ^= Number(byte);
    hash = h.wrapping_mul(hash, 0x0100_0000_01b3);
  }
  return `${h.format(hash, "016x")}`;
}

export function readSessions(value: Json) {
  try {
    return h.collect(
      h.filter_map(h.iter(h.as_array(value)), (row) => {
        try {
          const text = (key: string) => (h.as_str(row[key]) ?? "").trim();
          return Object.assign(new Session(), {
            id: h.requireValue(h.as_str(row?.id_hash)),
            last_used: h.and_then(h.as_str(row?.last_used), parseIso),
            os: text("os"),
            platform: text("platform"),
            location: text("location"),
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

export class Session {
  id = "";
  last_used: number | undefined = undefined;
  os = "";
  platform = "";
  location = "";
}

export class Saved {
  name = "";
  new = false;
}

export class Sessions {
  host = new Host();
  list: Session[] = [];
  saved: Record<string, Saved> = Object.create(null);
  loaded = false;

  /** Whether a list was ever kept (the first look only learns the devices). */
  known = false;

  /** Devices drawn with NEW in the open list. */
  fresh: string[] = [];
  offset = 0;
  fetched_at = 0;
  waiting = false;
  failed: string | undefined = undefined;
  renaming: string | undefined = undefined;
  draft = "";
  armed: number | undefined = undefined;
  dialog_open = false;

  load() {
    if (this.loaded) return;
    this.loaded = true;
    const map = getStored(this.host, "sessions");
    if (map != null) {
      this.known = true;
      this.saved = h.dictionary(
        h.map(h.iter(map), (item) => {
          const [id, v] = item;
          return [
            id,
            Object.assign(new Saved(), {
              name: h.as_str(v?.name) ?? "",
              new: h.as_bool(v?.new) ?? false,
            }),
          ];
        }),
      );
    }
  }

  save() {
    const map = h.dictionary(
      h.map(h.iter(this.saved), (item) => {
        const [id, s] = item;
        return [
          id,
          {
            name: s.name,
            new: s.new,
          },
        ];
      }),
    );
    putStored(this.host, "sessions", map);
    this.known = true;
  }

  nameOf(session: Session) {
    const own = h.map(h.get(this.saved, session.id), (s) => s.name.trim()) ?? "";
    if (h.is_empty(own)) {
      const name = tidy(fillWords(this.host.string("default_name"), session, ""));
      if (name.length === 0) return "Unknown device";
      return name;
    } else {
      return `${own}${this.host.string("named_mark")}`;
    }
  }

  /** Asks Discord for the list unless one was seen within the gap (`force` ignores the gap but not Refresh's own). */
  withLook(force: boolean) {
    if (this.waiting) return;
    const now = appNowMs();
    const gap = (force ? REFRESH_GAP : Math.trunc(Math.max(integerSetting(this.host, "min_gap"), 5))) * 1000;
    if (this.fetched_at !== 0 && h.saturating_sub(now, this.fetched_at) < gap) return;
    this.waiting = true;
    const answer = this.host.ask("account.sessions", {}, "sessions");
    if (answer != null) {
      this.handleReply("sessions", answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    if (tag === "locale") {
      if (h.has(answer, "ok")) {
        const value = answer.ok;
        this.offset = h.as_i64(h.get(value, "utc_offset_minutes")) ?? 0;
      }
    } else if (tag === "sessions") {
      this.waiting = false;
      if (h.has(answer, "ok")) {
        const value = answer.ok;
        this.failed = undefined;
        this.fetched_at = appNowMs();
        this.seen(readSessions(value));
      } else if (h.has(answer, "denied")) {
        this.failed = "Yapfast hasn't been allowed to read your devices.";
      } else {
        this.failed = "Discord didn't answer; try again in a moment.";
      }
      this.draw();
    }
  }

  /** A new list: devices not seen before are saved as new and told about. */
  seen(list: Session[]) {
    this.load();
    const first = !this.known;
    let fresh = [];
    for (const session of list) {
      if (!h.contains_key(this.saved, session.id)) {
        h.insert(
          this.saved,
          h.clone(session.id),
          Object.assign(new Saved(), {
            name: "",
            new: true,
          }),
        );
        fresh.push(h.clone(session));
      }
    }
    if (this.host.boolean("forget_gone") && list.length !== 0) {
      h.retain(this.saved, (id, item) => list.some((s) => s.id === id));
    }
    this.list = list;
    this.save();
    if (this.host.boolean("notify_new") && (!first || this.host.boolean("tell_existing"))) {
      this.tell(fresh);
    }
  }

  tell(fresh: Session[]) {
    if (fresh.length === 0) return;
    let words;
    if (fresh.length > MOST_SEPARATE) {
      words = [`${fresh.length} new sessions signed in to your account`];
    } else {
      const template = this.host.string("new_text");
      const nextTemplate =
        template.trim().length === 0 ? "New session: $os \u{b7} $platform \u{b7} $location" : template;
      words = fresh.map((s) => tidy(fillWords(nextTemplate, s, this.nameOf(s))));
    }
    const how = this.host.string("how");
    for (const item of words) {
      const text = item;
      if (how !== "toast") {
        post("notify.send", {
          text,
          id: "new-session",
        });
      }
      if (how !== "system") {
        uiLib.toast_full(text, "shield", undefined, "new-session");
      }
    }
  }

  deviceRows(rename: boolean) {
    let rows = [];
    const message = this.failed;
    if (message != null) {
      rows.push(uiLib.row([uiLib.empty_state("shield", "Couldn't read your devices", message)]));
    } else if (this.list.length === 0) {
      const entry =
        this.waiting || this.fetched_at === 0
          ? ["Looking at your devices", "This takes a moment."]
          : ["No devices", "Discord listed none."];
      const [title, text] = entry;
      rows.push(uiLib.row([uiLib.empty_state("shield", title, text)]));
    }
    const now = appNowMs();
    const twelve = this.host.string("clock") === "12h";
    const style = this.host.string("time_style");
    const showNew = this.host.boolean("show_new");
    for (const session of this.list) {
      const saved = h.get(this.saved, session.id);
      const isNew = showNew && (h.is_some_and(saved, (s) => s.new) || h.contains(this.fresh, session.id));
      let head = [];
      if (this.host.boolean("show_icons")) {
        head.push(uiLib.glyph(platformIcon(session.platform), osTone(session.os)));
      }
      head.push(uiLib.heading(this.nameOf(session)));
      if (isNew) {
        head.push(uiLib.solid_badge("NEW", "danger"));
      }
      if (rename) {
        const button = uiLib.small(uiLib.secondary(`rename.${hex(session.id)}`, "Rename"));
        button.icon = "pencil";
        head.push(uiLib.at_end(button));
      }
      rows.push(uiLib.row(head));
      let line = [];
      let place = "";
      if (this.host.boolean("show_location") && !h.is_empty(session.location)) {
        place = h.clone(session.location);
      }
      if (h.is_some_and(h.get(this.saved, session.id), (nextSaved) => !h.is_empty(nextSaved.name.trim()))) {
        place = tidy(`${place} · ${session.os} · ${session.platform}`);
      }
      if (place.length !== 0) {
        line.push(uiLib.muted(place));
      }
      const at = session.last_used;
      if (at != null) {
        const relative = ago(at, now);
        const full = exact(at, this.offset, twelve);
        const result = (() => {
          if (style === "exact") return [full, undefined];
          if (style === "relative") return [relative, undefined];
          return [relative, full];
        })();
        const [shown, tip] = result;
        const cell = uiLib.muted(`· ${shown}`);
        line.push(
          (() => {
            if (tip != null) {
              return uiLib.tip(cell, tip);
            } else return cell;
          })(),
        );
      }
      const row = uiLib.row(line);
      row.indent = 1;
      rows.push(row);
    }
    return rows;
  }

  static refresh_button() {
    const button = uiLib.small(uiLib.secondary("refresh", "Refresh"));
    button.icon = "refresh";
    return button;
  }

  page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "The devices signed in to your account, read from Discord. Names you give are kept here only, and nothing on this page can sign a device out.",
        ),
      ]),
    ];
    rows.push(
      uiLib.row([uiLib.caption(`Devices · ${this.list.length}`), uiLib.at_end(Sessions.refresh_button())]),
    );
    rows = h.extended(rows, this.deviceRows(true));
    rows = h.extended(rows, formSections(SECTIONS));
    return uiLib.tree(rows);
  }

  draw() {
    uiLib.set_slot("settings.page", this.page());
    if (this.dialog_open) {
      this.listDialog();
    }
  }

  listDialog() {
    let rows = [uiLib.row([uiLib.title("Devices")])];
    rows.push(
      uiLib.row([uiLib.caption(`Devices · ${this.list.length}`), uiLib.at_end(Sessions.refresh_button())]),
    );
    rows = h.extended(rows, this.deviceRows(true));
    uiLib.dialog(uiLib.tree(rows));
  }

  renameDialog(session: Session) {
    const default_ = tidy(fillWords(this.host.string("default_name"), session, ""));
    const rows = [
      uiLib.row([uiLib.title("Rename")]),
      uiLib.row([uiLib.muted("New device name")]),
      uiLib.row([uiLib.input("name", default_, this.draft)]),
      uiLib.row([uiLib.ghost("reset", "Reset name")]),
      uiLib.dialog_buttons(["cancel", "Cancel"], ["save", "Save"], "primary"),
    ];
    uiLib.dialog(uiLib.tree(rows));
  }

  /** The list is on screen: what was unseen is shown with NEW once, and counts as seen from now on. */
  viewed() {
    this.load();
    this.fresh = h.collect(
      h.map(
        h.filter(h.iter(this.saved), (item) => {
          const s = item[1];
          return s.new;
        }),
        (item) => {
          const id = item[0];
          return id;
        },
      ),
    );
    let changed = false;
    for (const item of h.items(h.values_mut(this.saved))) {
      const saved = item;
      changed = h.take(saved.new, (next) => (saved.new = next)) || changed;
    }
    if (changed) {
      this.save();
    }
  }

  arm() {
    const wanted = this.host.boolean("background_check")
      ? Math.trunc(h.clamp(integerSetting(this.host, "check_interval"), 1, 1440)) * 60_000
      : undefined;
    if (h.equal(wanted, this.armed)) return;
    if (this.armed != null) {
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
    this.armed = wanted;
  }

  renameFrom(hexed: string) {
    const cloneResult = h.clone(this.list.find((s) => hex(s.id) === hexed));
    if (cloneResult == null) return;
    const session = cloneResult;
    this.load();
    this.draft = h.map(h.get(this.saved, session.id), (s) => h.clone(s.name)) ?? "";
    this.renaming = h.clone(session.id);
    this.renameDialog(session);
  }

  finishRename(save: boolean, reset: boolean) {
    const id = h.take(this.renaming, (v) => (this.renaming = undefined));
    if (id != null) {
      if (save || reset) {
        const name = reset ? "" : this.draft.trim();
        h.entry(this.saved, id).orInsertWith(() => new Saved()).name = name;
        this.save();
      }
    }
    this.draft = h.clear(this.draft);
    if (this.dialog_open) {
      this.listDialog();
    } else {
      uiLib.clear_slot("dialog");
    }
    this.drawPageOnly();
  }

  drawPageOnly() {
    uiLib.set_slot("settings.page", this.page());
  }

  activate(activation: Activation) {
    this.host.load(manifest);
    this.load();
    this.drawPageOnly();
    const answer = this.host.ask("app.locale", {}, "locale");
    if (answer != null) {
      this.handleReply("locale", answer);
    }
    this.arm();
    if (this.host.boolean("check_on_start")) {
      this.withLook(true);
    }
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    const touched = answers.touched();
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
    if (touched) {
      this.arm();
      this.draw();
    }
  }

  handleTimer(tag: string) {
    if (tag === "check") {
      this.withLook(false);
    }
  }

  handleInput(input: Input) {
    if (input.kind === "clicked") {
      this.dialog_open = true;
      this.viewed();
      this.withLook(false);
      this.listDialog();
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      if (h.take(this.renaming, (v) => (this.renaming = undefined)) != null && this.dialog_open) {
        this.listDialog();
      } else {
        this.dialog_open = false;
      }
    } else if (input.kind === "widget" && input.slot === "settings.page" && input.id === "#opened") {
      this.viewed();
      this.withLook(false);
      this.drawPageOnly();
    } else if (input.kind === "widget") {
      const id = input.id;
      const value = input.value;
      if (id === "refresh") {
        this.withLook(true);
        this.draw();
      } else if (id === "name") {
        this.draft = value;
      } else if (id === "save") {
        this.finishRename(true, false);
      } else if (id === "reset") {
        this.finishRename(false, true);
      } else if (id === "cancel") {
        this.finishRename(false, false);
      } else {
        const hexed = h.strip_prefix(id, "rename.");
        if (hexed != null) {
          this.renameFrom(hexed);
        }
      }
    }
  }

  handleCommand(): Reply {
    this.dialog_open = true;
    this.viewed();
    this.withLook(false);
    this.listDialog();
    return "none";
  }
}

const plugin = new Sessions();
register({
  activate(data) {
    plugin.activate(data);
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  command(command) {
    return plugin.handleCommand();
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
  },
});
