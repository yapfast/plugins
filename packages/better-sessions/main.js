import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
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
export function days_from_civil(y, m, d) {
  let y1;
  if (m <= 2) {
    y1 = y - 1;
  } else {
    y1 = y;
  }

  let era = h.div_euclid(y1, 400);
  let yoe = y1 - era * 400;
  let doy =
    Math.trunc(
      (153 *
        (() => {
          if (m > 2) {
            return m - 3;
          } else {
            return m + 9;
          }
        })() +
        2) /
        5,
    ) +
    d -
    1;
  let doe = yoe * 365 + Math.trunc(yoe / 4) - Math.trunc(yoe / 100) + doy;
  return era * 146_097 + doe - 719_468;
}
export function civil_from_days(z) {
  let z2 = z + 719_468;
  let era = h.div_euclid(z2, 146_097);
  let doe = z2 - era * 146_097;
  let yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  let doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  let mp = Math.trunc((5 * doy + 2) / 153);
  let d = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  let m3;
  if (mp < 10) {
    m3 = mp + 3;
  } else {
    m3 = mp - 9;
  }

  return [yoe + era * 400 + Number(m3 <= 2), m3, d];
}
export function parse_iso(text) {
  try {
    let text4 = text.trim();
    let value5 = h.requireValue(h.split_once(text4, ["T", " "]));
    let date = value5[0];
    let rest = value5[1];
    let d = h.split(date, "-");
    let value6 = [
      h.requireValue(h.ok(h.parse(h.requireValue(d.next())))),
      h.requireValue(h.ok(h.parse(h.requireValue(d.next())))),
      h.requireValue(h.ok(h.parse(h.requireValue(d.next())))),
    ];
    let y = value6[0];
    let m = value6[1];
    let day = value6[2];
    let value8 = (() => {
      const value7 = h.otherwise(h.find(rest, ["Z", "z", "+"]), () => h.rfind(rest, "-"));
      if (value7 != null) {
        let at = value7;
        return [rest.slice(0, at), rest.slice(at, undefined)];
      } else if (value7 == null) {
        return [rest, "Z"];
      }
    })();
    let clock = value8[0];
    let zone = value8[1];
    let t = h.split(clock, ":");
    let h9 = h.requireValue(h.ok(h.parse(h.requireValue(t.next()))));
    let min = h.requireValue(h.ok(h.parse(t.next() ?? "0")));
    let sec_text = t.next() ?? "0";
    let value10 = h.split_once(sec_text, ".") ?? [sec_text, ""];
    let whole = value10[0];
    let frac = value10[1];
    let sec = h.requireValue(h.ok(h.parse(whole)));
    let millis = h.requireValue(h.ok(h.parse(`${h.format(frac, "0<3")}`.slice(0, 3))));
    let zone_minutes11;
    {
      const value12 = h.first(h.as_bytes(zone));
      if (
        (value12 != null && value12 === "+".charCodeAt(0)) ||
        (value12 != null && value12 === "-".charCodeAt(0))
      ) {
        let sign13;
        if (h.starts_with(zone, "-")) {
          sign13 = -1;
        } else {
          sign13 = 1;
        }

        let body = h.replace(zone.slice(1, undefined), ":", "");
        if (h.len(body) < 4) {
          return undefined;
        }

        let value14 = [
          h.requireValue(h.ok(h.parse(body.slice(0, 2)))),
          h.requireValue(h.ok(h.parse(body.slice(2, 4)))),
        ];
        let zh = value14[0];
        let zm = value14[1];
        zone_minutes11 = sign13 * (zh * 60 + zm);
      } else {
        zone_minutes11 = 0;
      }
    }
    let seconds = days_from_civil(y, m, day) * 86_400 + h9 * 3600 + (min - zone_minutes11) * 60 + sec;
    return h.ok(Number(seconds * 1000 + millis));
  } catch (error) {
    return h.propagate(error);
  }
}
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function exact(at, offset_minutes, twelve) {
  let seconds = h.integer(Math.trunc(at / 1000)) + offset_minutes * 60;
  let value15 = civil_from_days(h.div_euclid(seconds, 86_400));
  let y = value15[0];
  let m = value15[1];
  let d = value15[2];
  let day = h.rem_euclid(seconds, 86_400);
  let value16 = [Math.trunc(day / 3600), Math.trunc((day % 3600) / 60), day % 60];
  let h17 = value16[0];
  let min = value16[1];
  let s = value16[2];
  let date = `${MONTHS[h.integer(m - 1)]} ${d}, ${y}`;
  if (twelve) {
    let value19 = (() => {
      const value18 = h17;
      if (value18 === 0) {
        return [12, "AM"];
      } else if (value18 >= 1 && value18 <= 11) {
        return [h17, "AM"];
      } else if (value18 === 12) {
        return [12, "PM"];
      } else {
        return [h17 - 12, "PM"];
      }
    })();
    let h12 = value19[0];
    let ampm = value19[1];
    return `${date}, ${h12}:${h.format(min, "02")}:${h.format(s, "02")} ${ampm}`;
  } else {
    return `${date}, ${h.format(h17, "02")}:${h.format(min, "02")}:${h.format(s, "02")}`;
  }
}
export function ago(at, now) {
  let secs = Math.trunc(h.saturating_sub(now, at) / 1000);
  let plural = (n, unit) => {
    if (h.equal(n, 1)) {
      return `1 ${unit} ago`;
    } else {
      return `${n} ${unit}s ago`;
    }
  };
  {
    const value20 = secs;
    if (value20 >= 0 && value20 <= 119) {
      return "Active recently";
    } else if (value20 >= 120 && value20 <= 3599) {
      return plural(Math.trunc(secs / 60), "minute");
    } else if (value20 >= 3600 && value20 <= 86_399) {
      return plural(Math.trunc(secs / 3600), "hour");
    } else if (value20 >= 86_400 && value20 <= 2_591_999) {
      return plural(Math.trunc(secs / 86_400), "day");
    } else if (value20 >= 2_592_000 && value20 <= 31_535_999) {
      return plural(Math.trunc(secs / 2_592_000), "month");
    } else {
      return plural(Math.trunc(secs / 31_536_000), "year");
    }
  }
}
export function fill_words(template, session, name) {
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
export function tidy(text) {
  let parts = h.collect(h.filter(h.map(h.split(text, " \u{b7} "), h.trim), (part) => !h.is_empty(part)));
  h.dedup(parts);
  return parts.join(" \u{b7} ");
}
export function platform_icon(platform) {
  const value21 = platform;
  if (value21 === "Discord Android" || value21 === "Discord iOS" || value21 === "Discord Client") {
    return "message";
  } else if (value21 === "Discord VR") {
    return "headphones";
  } else if (
    value21 === "Android Chrome" ||
    value21 === "Chrome iOS" ||
    value21 === "Chrome" ||
    value21 === "Edge" ||
    value21 === "Firefox" ||
    value21 === "Internet Explorer" ||
    value21 === "Opera Mini" ||
    value21 === "Opera" ||
    value21 === "Mobile Safari" ||
    value21 === "Safari"
  ) {
    return "globe";
  } else if (value21 === "BlackBerry" || value21 === "Facebook Mobile" || value21 === "Android Mobile") {
    return "inbox";
  } else {
    return "id";
  }
}
export function os_tone(os) {
  const value22 = os;
  if (value22 === "Windows" || value22 === "Windows Mobile") {
    return "accent";
  } else if (value22 === "Linux") {
    return "warning";
  } else if (value22 === "Android") {
    return "success";
  } else if (value22 === "Mac OS X" || value22 === "iOS") {
    return "normal";
  } else if (value22 === "Horizon OS") {
    return "link";
  } else {
    return "muted";
  }
}
export function hex(text) {
  if (h.len(text) <= 24) {
    return h.as_bytes(text).toHex();
  }

  let hash = 0xcbf2_9ce4_8422_2325;
  for (const item23 of h.items(h.bytes(text))) {
    let byte = item23;
    hash ^= Number(byte);
    hash = h.wrapping_mul(hash, 0x0100_0000_01b3);
  }
  return `${h.format(hash, "016x")}`;
}
export function read_sessions(value) {
  try {
    return h.collect(
      h.filter_map(h.iter(h.as_array(value)), (row) => {
        try {
          let text = (key) => (h.as_str(row[key]) ?? "").trim();
          return Object.assign(new Session(), {
            id: h.requireValue(h.as_str(row?.["id_hash"])),
            last_used: h.and_then(h.as_str(row?.["last_used"]), parse_iso),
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
  last_used = undefined;
  os = "";
  platform = "";
  location = "";
}
export class Saved {
  name = "";
  new = false;
}
export class Sessions {
  host = new hostLib.Host();
  list = [];
  saved = Object.create(null);
  loaded = false;
  known = false;
  fresh = [];
  offset = 0;
  fetched_at = 0;
  waiting = false;
  failed = undefined;
  renaming = undefined;
  draft = "";
  armed = undefined;
  dialog_open = false;
  $load() {
    if (this.loaded) {
      return;
    }

    this.loaded = true;
    {
      let map = hostLib.get(this.host, "sessions");
      if (map != null) {
        this.known = true;
        this.saved = h.dictionary(
          h.map(h.iter(map), (arg25) => {
            let id = arg25[0];
            let v = arg25[1];
            return [
              id,
              Object.assign(new Saved(), {
                name: h.as_str(v?.["name"]) ?? "",
                new: h.as_bool(v?.["new"]) ?? false,
              }),
            ];
          }),
        );
      }
    }
  }
  $save() {
    let map = h.dictionary(
      h.map(h.iter(this.saved), (arg26) => {
        let id = arg26[0];
        let s = arg26[1];
        return [id, { name: s.name, new: s.new }];
      }),
    );
    hostLib.put(this.host, "sessions", map);
    this.known = true;
  }
  $name_of(session) {
    let own = h.map(h.get(this.saved, session.id), (s) => s.name.trim()) ?? "";
    if (h.is_empty(own)) {
      let name = tidy(fill_words(this.host.string("default_name"), session, ""));
      if (h.is_empty(name)) {
        return "Unknown device";
      } else {
        return name;
      }
    } else {
      return `${own}${this.host.string("named_mark")}`;
    }
  }
  $look(force) {
    if (this.waiting) {
      return;
    }

    let now = hostLib.now_ms();
    let gap =
      (() => {
        if (force) {
          return REFRESH_GAP;
        } else {
          return h.integer(Math.max(hostLib.integer(this.host, "min_gap"), 5));
        }
      })() * 1000;
    if (!h.equal(this.fetched_at, 0) && h.saturating_sub(now, this.fetched_at) < gap) {
      return;
    }

    this.waiting = true;
    {
      let answer = this.host.ask("account.sessions", {}, "sessions");
      if (answer != null) {
        this.$reply("sessions", answer);
      }
    }
  }
  $reply(tag, answer) {
    const value28 = tag;
    if (value28 === "locale") {
      let value29;
      let value;
      if (((value29 = answer), h.has(value29, "ok")) && ((value = value29.ok), true)) {
        this.offset = h.as_i64(value?.["utc_offset_minutes"]) ?? 0;
      }
    } else if (value28 === "sessions") {
      this.waiting = false;
      {
        const value30 = answer;
        if (h.has(value30, "ok")) {
          let value = value30.ok;

          this.failed = undefined;
          this.fetched_at = hostLib.now_ms();
          this.$seen(read_sessions(value));
        } else if (h.has(value30, "denied")) {
          this.failed = "Yapfast hasn't been allowed to read your devices.";
        } else {
          this.failed = "Discord didn't answer; try again in a moment.";
        }
      }
      this.$draw();
    } else {
    }
  }
  $seen(list) {
    this.$load();
    let first = !this.known;
    let fresh = [];
    for (const item31 of h.items(list)) {
      let session = item31;
      if (!h.contains_key(this.saved, session.id)) {
        h.insert(this.saved, h.clone(session.id), Object.assign(new Saved(), { name: "", new: true }));
        fresh = h.append(fresh, h.clone(session));
      }
    }
    if (this.host.boolean("forget_gone") && !h.is_empty(list)) {
      h.retain(this.saved, (id, arg32) => h.any(h.iter(list), (s) => h.equal(s.id, id)));
    }

    this.list = list;
    this.$save();
    if (this.host.boolean("notify_new") && (!first || this.host.boolean("tell_existing"))) {
      this.$tell(fresh);
    }
  }
  $tell(fresh) {
    if (h.is_empty(fresh)) {
      return;
    }

    let words33;
    if (h.len(fresh) > MOST_SEPARATE) {
      words33 = [`${h.len(fresh)} new sessions signed in to your account`];
    } else {
      let template = this.host.string("new_text");
      let template34;
      if (h.is_empty(template.trim())) {
        template34 = "New session: $os \u{b7} $platform \u{b7} $location";
      } else {
        template34 = template;
      }

      words33 = h.collect(h.map(h.iter(fresh), (s) => tidy(fill_words(template34, s, this.$name_of(s)))));
    }

    let how = this.host.string("how");
    for (const item35 of h.items(words33)) {
      let text = item35;
      if (!h.equal(how, "toast")) {
        hostLib.post("notify.send", { text: text, id: "new-session" });
      }

      if (!h.equal(how, "system")) {
        uiLib.toast_full(text, "shield", undefined, "new-session");
      }
    }
  }
  $device_rows(rename) {
    let rows = [];
    {
      let message = this.failed;
      if (message != null) {
        rows = h.append(
          rows,
          uiLib.row([uiLib.empty_state("shield", "Couldn't read your devices", message)]),
        );
      } else {
        if (h.is_empty(this.list)) {
          let value37 = (() => {
            if (this.waiting || h.equal(this.fetched_at, 0)) {
              return ["Looking at your devices", "This takes a moment."];
            } else {
              return ["No devices", "Discord listed none."];
            }
          })();
          let title = value37[0];
          let text = value37[1];
          rows = h.append(rows, uiLib.row([uiLib.empty_state("shield", title, text)]));
        }
      }
    }
    let now = hostLib.now_ms();
    let twelve = h.equal(this.host.string("clock"), "12h");
    let style = this.host.string("time_style");
    let show_new = this.host.boolean("show_new");
    for (const item38 of h.items(this.list)) {
      let session = item38;
      let saved = h.get(this.saved, session.id);
      let is_new = show_new && (h.is_some_and(saved, (s) => s.new) || h.contains(this.fresh, session.id));
      let head = [];
      if (this.host.boolean("show_icons")) {
        head = h.append(head, uiLib.glyph(platform_icon(session.platform), os_tone(session.os)));
      }

      head = h.append(head, uiLib.heading(this.$name_of(session)));
      if (is_new) {
        head = h.append(head, uiLib.solid_badge("NEW", "danger"));
      }

      if (rename) {
        let button = uiLib.small(uiLib.secondary(`rename.${hex(session.id)}`, "Rename"));
        button["icon"] = "pencil";
        head = h.append(head, uiLib.at_end(button));
      }

      rows = h.append(rows, uiLib.row(head));
      let line = [];
      let place = "";
      if (this.host.boolean("show_location") && !h.is_empty(session.location)) {
        place = h.clone(session.location);
      }

      if (h.is_some_and(h.get(this.saved, session.id), (saved39) => !h.is_empty(saved39.name.trim()))) {
        place = tidy(`${place} · ${session.os} · ${session.platform}`);
      }

      if (!h.is_empty(place)) {
        line = h.append(line, uiLib.muted(place));
      }

      {
        let at = session.last_used;
        if (at != null) {
          let relative = ago(at, now);
          let full = exact(at, this.offset, twelve);
          let value42 = (() => {
            const value41 = h.as_str(style);
            if (value41 === "exact") {
              return [full, undefined];
            } else if (value41 === "relative") {
              return [relative, undefined];
            } else {
              return [relative, full];
            }
          })();
          let shown = value42[0];
          let tip = value42[1];
          let cell = uiLib.muted(`· ${shown}`);
          line = h.append(
            line,
            (() => {
              const value43 = tip;
              if (value43 != null) {
                let tip44 = value43;
                return uiLib.tip(cell, tip44);
              } else if (value43 == null) {
                return cell;
              }
            })(),
          );
        }
      }
      let row = uiLib.row(line);
      row["indent"] = 1;
      rows = h.append(rows, row);
    }
    return rows;
  }
  static refresh_button() {
    let button = uiLib.small(uiLib.secondary("refresh", "Refresh"));
    button["icon"] = "refresh";
    return button;
  }
  $page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "The devices signed in to your account, read from Discord. Names you give are kept here only, and nothing on this page can sign a device out.",
        ),
      ]),
    ];
    rows = h.append(
      rows,
      uiLib.row([uiLib.caption(`Devices · ${h.len(this.list)}`), uiLib.at_end(Sessions.refresh_button())]),
    );
    rows = h.extended(rows, this.$device_rows(true));
    rows = h.extended(rows, formLib.sections(SECTIONS));
    return uiLib.tree(rows);
  }
  $draw() {
    uiLib.set_slot("settings.page", this.$page());
    if (this.dialog_open) {
      this.$list_dialog();
    }
  }
  $list_dialog() {
    let rows = [uiLib.row([uiLib.title("Devices")])];
    rows = h.append(
      rows,
      uiLib.row([uiLib.caption(`Devices · ${h.len(this.list)}`), uiLib.at_end(Sessions.refresh_button())]),
    );
    rows = h.extended(rows, this.$device_rows(true));
    uiLib.dialog(uiLib.tree(rows));
  }
  $rename_dialog(session) {
    let default_ = tidy(fill_words(this.host.string("default_name"), session, ""));
    let rows = [
      uiLib.row([uiLib.title("Rename")]),
      uiLib.row([uiLib.muted("New device name")]),
      uiLib.row([uiLib.input("name", default_, this.draft)]),
      uiLib.row([uiLib.ghost("reset", "Reset name")]),
      uiLib.dialog_buttons(["cancel", "Cancel"], ["save", "Save"], "primary"),
    ];
    uiLib.dialog(uiLib.tree(rows));
  }
  $viewed() {
    this.$load();
    this.fresh = h.collect(
      h.map(
        h.filter(h.iter(this.saved), (arg46) => {
          let s = arg46[1];
          return s.new;
        }),
        (arg45) => {
          let id = arg45[0];
          return h.clone(id);
        },
      ),
    );
    let changed = false;
    for (const item47 of h.items(h.values_mut(this.saved))) {
      let saved = item47;
      changed |= h.take(saved.new, (next) => (saved.new = next));
    }
    if (changed) {
      this.$save();
    }
  }
  $arm() {
    let wanted = this.host.boolean("background_check")
      ? (() => h.integer(h.clamp(hostLib.integer(this.host, "check_interval"), 1, 1440)) * 60_000)()
      : undefined;
    if (h.equal(wanted, this.armed)) {
      return;
    }

    if (this.armed != null) {
      hostLib.post("timers.cancel", { tag: "check" });
    }

    {
      let interval = wanted;
      if (interval != null) {
        hostLib.post("timers.every", { interval_ms: interval, tag: "check" });
      }
    }
    this.armed = wanted;
  }
  $rename_from(hexed) {
    let value49 = h.clone(h.find(h.iter(this.list), (s) => h.equal(hex(s.id), hexed)));
    if (!(value49 != null)) {
      return;
    }
    let session = value49;
    this.$load();
    this.draft = h.map(h.get(this.saved, session.id), (s) => h.clone(s.name)) ?? "";
    this.renaming = h.clone(session.id);
    this.$rename_dialog(session);
  }
  $finish_rename(save, reset) {
    {
      let id = h.take(this.renaming, (v) => (this.renaming = undefined));
      if (id != null) {
        if (save || reset) {
          let name51;
          if (reset) {
            name51 = "";
          } else {
            name51 = this.draft.trim();
          }

          h.entry(this.saved, id).$or_insert_with(() => new Saved()).name = name51;
          this.$save();
        }
      }
    }
    this.draft = h.clear(this.draft);
    if (this.dialog_open) {
      this.$list_dialog();
    } else {
      uiLib.clear_slot("dialog");
    }

    this.$draw_page_only();
  }
  $draw_page_only() {
    uiLib.set_slot("settings.page", this.$page());
  }
  $activate(_ctx, activation) {
    activation;
    this.host.load(manifest);
    this.$load();
    this.$draw_page_only();
    {
      let answer = this.host.ask("app.locale", {}, "locale");
      if (answer != null) {
        this.$reply("locale", answer);
      }
    }
    this.$arm();
    if (this.host.boolean("check_on_start")) {
      this.$look(true);
    }

    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let touched = answers.touched();
    for (const item53 of h.items(answers.replies)) {
      let tag = item53[0];
      let answer = item53[1];
      this.$reply(tag, answer);
    }
    if (touched) {
      this.$arm();
      this.$draw();
    }
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "check")) {
      this.$look(false);
    }

    return undefined;
  }
  $input(_ctx, input) {
    const value54 = input;
    if (value54?.kind === "clicked") {
      this.dialog_open = true;
      this.$viewed();
      this.$look(false);
      this.$list_dialog();
    } else if (
      value54?.kind === "dismissed" &&
      (() => {
        let slot = value54.slot;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value54.slot;

      if (h.take(this.renaming, (v) => (this.renaming = undefined)) != null && this.dialog_open) {
        this.$list_dialog();
      } else {
        this.dialog_open = false;
      }
    } else if (
      value54?.kind === "widget" &&
      (() => {
        let slot = value54.slot;
        let id = value54.id;
        let value = value54.value;
        return h.equal(slot, "settings.page") && h.equal(id, "#opened");
      })()
    ) {
      let slot = value54.slot;
      let id = value54.id;
      let value = value54.value;

      value;
      this.$viewed();
      this.$look(false);
      this.$draw_page_only();
    } else if (value54?.kind === "widget") {
      let id = value54.id;
      let value = value54.value;
      {
        const value55 = h.as_str(id);
        if (value55 === "refresh") {
          this.$look(true);
          this.$draw();
        } else if (value55 === "name") {
          this.draft = value;
        } else if (value55 === "save") {
          this.$finish_rename(true, false);
        } else if (value55 === "reset") {
          this.$finish_rename(false, true);
        } else if (value55 === "cancel") {
          this.$finish_rename(false, false);
        } else {
          let other = value55;

          let hexed = h.strip_prefix(other, "rename.");
          if (hexed != null) {
            this.$rename_from(hexed);
          }
        }
      }
    } else {
    }
  }
  $command(_ctx, _command) {
    this.dialog_open = true;
    this.$viewed();
    this.$look(false);
    this.$list_dialog();
    return "none";
  }
}
const plugin = new Sessions();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  command(command) {
    return plugin.$command({}, command);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
  },
});
