import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as lookLib from "../../kit/look";
import * as railLib from "../../kit/rail";
import * as scopeLib from "../../kit/scope";
import * as serverLib from "../../kit/server";
import * as textLib from "../../kit/text";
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
export function left(ms) {
  let minutes = Math.max(h.div_ceil(ms, MINUTE), 1);
  let value1 = [Math.trunc(minutes / 1440), Math.trunc(minutes / 60) % 24, minutes % 60];
  let days = value1[0];
  let hours = value1[1];
  let minutes2 = value1[2];
  let parts3;
  if (days > 0) {
    parts3 = [
      [days, "d"],
      [hours, "h"],
    ];
  } else {
    if (hours > 0) {
      parts3 = [
        [hours, "h"],
        [minutes2, "m"],
      ];
    } else {
      parts3 = [[minutes2, "m"]];
    }
  }

  return h
    .collect(
      h.map(
        h.filter(h.iter(parts3), (arg5) => {
          let n = arg5[0];
          return n > 0;
        }),
        (arg4) => {
          let n = arg4[0];
          let unit = arg4[1];
          return `${n}${unit}`;
        },
      ),
    )
    .join(" ");
}
export function civil(days) {
  let z = days + 719_468;
  let era = h.div_euclid(z, 146_097);
  let doe = h.rem_euclid(z, 146_097);
  let yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  let doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  let mp = Math.trunc((5 * doy + 2) / 153);
  let day = h.integer(doy - Math.trunc((153 * mp + 2) / 5) + 1);
  let month = h.integer(
    (() => {
      if (mp < 10) {
        return mp + 3;
      } else {
        return mp - 9;
      }
    })(),
  );
  return [yoe + era * 400 + Number(month <= 2), month, day];
}
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const DAY_MS = 86_400_000;
export function ends(until, now, offset_minutes) {
  let local = (ms) => h.integer(ms) + offset_minutes * 60_000;
  let value6 = [local(until), local(now)];
  let end = value6[0];
  let today = value6[1];
  let minutes = h.div_euclid(end, 60_000);
  let clock = `${h.format(h.rem_euclid(h.div_euclid(minutes, 60), 24), "02")}:${h.format(h.rem_euclid(minutes, 60), "02")}`;
  let day = h.div_euclid(end, DAY_MS);
  if (h.equal(day, h.div_euclid(today, DAY_MS))) {
    return clock;
  }

  let value7 = civil(day);
  let month = value7[1];
  let date = value7[2];
  return `${date} ${MONTHS[h.integer(month - 1)]} ${clock}`;
}
export function bare(id) {
  return (
    h.find(
      h.rsplit(id, (c) => !h.is_ascii_digit(c)),
      (part) => !h.is_empty(part),
    ) ?? id
  );
}
export function timeouts(members) {
  let out = Object.create(null);
  for (const item8 of h.items(h.iter(h.as_array(members)))) {
    let member = item8;
    let value9 = [
      h.as_str(member?.["id"]) ?? h.as_str(member?.["person"]),
      h.as_u64(member?.["timed_out_until"]),
    ];
    if (!(value9[0] != null && value9[1] != null)) {
      continue;
    }
    let id = value9[0];
    let until = value9[1];
    h.insert(out, bare(id), until);
  }
  return out;
}
export function may_time_out(permissions) {
  let bits = h.parse(permissions) ?? 0;
  return !h.equal(h.bitAnd(bits, ADMINISTRATOR + MODERATE_MEMBERS), 0);
}
export function tile(about, now, look) {
  let out = new Tile();
  if (look.invites) {
    if (about.invites_disabled) {
      out.lines = h.append(out.lines, "Invites are off");
      out.pill = ["Off", "danger"];
    } else {
      let value10;
      let until;
      if (
        ((value10 = h.filter(about.invites_paused_until, (until) => until > now)), value10 != null) &&
        ((until = value10), true)
      ) {
        out.lines = h.append(
          out.lines,
          (() => {
            if (h.equal(look.format, "left")) {
              return `Invites paused, ${left(until - now)} left`;
            } else {
              return `Invites paused until ${ends(until, now, look.offset_minutes)}`;
            }
          })(),
        );
        out.pill = ["Paused", "warning"];
      }
    }
  }

  if (look.age && about.age_restricted) {
    out.lines = h.append(out.lines, "Age-restricted");
  }

  if (look.mfa && about.mfa) {
    out.lines = h.append(out.lines, "Two-factor authentication needed for moderators");
  }

  if (!look.badge) {
    out.pill = undefined;
  }

  return out;
}
export class Tile {
  lines = [];
  pill = undefined;
}
export class TileLook {
  invites = false;
  format = "";
  badge = false;
  age = false;
  mfa = false;
  offset_minutes = 0;
}
export class HiddenThings {
  host = new hostLib.Host();
  started = false;
  picker = scopeLib.Picker.default_();
  offset_minutes = 0;
  until = Object.create(null);
  now = 0;
  server = "";
  moderator = Object.create(null);
  about = Object.create(null);
  servers = [];
  queue = [];
  asked = [];
  read_at = 0;
  tile_seen = "";
  read_for = Object.create(null);
  $start() {
    if (this.started) {
      return;
    }

    this.started = true;
    this.host.load(manifest);
    this.host.read_all();
    this.picker.$load(this.host);
    {
      let value11;
      let locale;
      if (
        ((value11 = this.host.ask("app.locale", {}, "locale")), value11 != null && h.has(value11, "ok")) &&
        ((locale = value11.ok), true)
      ) {
        this.offset_minutes = h.as_i64(locale?.["utc_offset_minutes"]) ?? 0;
      }
    }
    this.$read_members();
    h.timers_every(MINUTE, "tick");
    h.timers_every(5 * MINUTE, "tiles");
    this.$read_servers();
    this.$page();
  }
  $read_servers() {
    let answer = this.host.ask("servers.list", {}, "servers");
    if (answer != null) {
      this.$reply("servers", answer);
    }
  }
  $read_about(id) {
    h.insert(this.read_for, id, hostLib.now_ms());
    let tag = `about:${id}`;
    {
      let answer = this.host.ask("servers.details", { server: id }, tag);
      if (answer != null) {
        this.$reply(tag, answer);
      }
    }
  }
  $queue_all() {
    this.read_at = hostLib.now_ms();
    this.tile_seen = this.$tile_state();
    this.asked = h.clear(this.asked);
    for (const item14 of h.items(h.clone(this.servers))) {
      let id = item14;
      if (this.$wants_tiles() && h.insert(this.asked, h.clone(id))) {
        h.push_back(this.queue, id);
      }
    }
    this.$pump();
  }
  $pump() {
    for (const item15 of h.items(h.range(0, PER_TICK))) {
      let value16 = h.pop_front(this.queue);
      if (!(value16 != null)) {
        break;
      }
      let id = value16;
      this.$read_about(id);
    }
    if (!h.is_empty(this.queue)) {
      h.timers_after(400, "pump");
    }
  }
  $tile_state() {
    return h.joinText(
      h.map(h.iter(TILE_SETTINGS), (key) => `${key}=${this.host.boolean(key)}${this.host.string(key)};`),
    );
  }
  $wants_tiles() {
    return (
      this.host.boolean("show_invites_paused") ||
      this.host.boolean("show_age_restricted") ||
      this.host.boolean("show_mfa")
    );
  }
  $reply(tag, answer) {
    if (this.picker.$answered(tag, answer)) {
      this.$page();
    }

    if (h.equal(tag, "servers")) {
      let value17;
      let list;
      if (
        ((value17 = answer), h.has(value17, "ok") && Array.isArray(value17.ok)) &&
        ((list = value17.ok), true)
      ) {
        this.servers = h.collect(
          h.map(
            h.filter_map(h.iter(list), (s) => h.as_str(s?.["id"])),
            (id) => textLib.discord_id(id) ?? id,
          ),
        );
        for (const item18 of h.items(list)) {
          let server = item18;
          {
            let value19;
            let id;
            let permissions;
            if (
              ((value19 = [h.as_str(server?.["id"]), h.as_str(server?.["permissions"])]),
              value19[0] != null && value19[1] != null) &&
              ((id = value19[0]), true) &&
              ((permissions = value19[1]), true)
            ) {
              h.insert(this.moderator, textLib.discord_id(id) ?? id, may_time_out(permissions));
            }
          }
        }
        if (this.$wants_tiles()) {
          this.$queue_all();
        }
      }
    } else {
      let id = h.strip_prefix(tag, "about:");
      if (id != null) {
        let about = serverLib.about_answer(answer);
        if (about != null) {
          h.insert(this.moderator, id, may_time_out(about.permissions));
          h.insert(this.about, id, about);
          this.$mark(id);
        }
      } else {
        let value22;
        let members;
        if (
          h.equal(tag, "members") &&
          ((value22 = answer), h.has(value22, "ok")) &&
          ((members = value22.ok), true)
        ) {
          this.$absorb_members(members);
        }
      }
    }
  }
  $look() {
    return Object.assign(new TileLook(), {
      invites: this.host.boolean("show_invites_paused"),
      format: "",
      badge: this.host.boolean("rail_badge"),
      age: this.host.boolean("show_age_restricted"),
      mfa: this.host.boolean("show_mfa"),
      offset_minutes: this.offset_minutes,
    });
  }
  $mark(id) {
    let value23 = h.get(this.about, id);
    if (!(value23 != null)) {
      return;
    }
    let about = value23;
    let format = this.host.string("paused_format");
    let look = Object.assign(this.$look(), { format: format });
    let made24;
    if (this.picker.scope.$covers(`discord:${id}:0`)) {
      made24 = tile(about, hostLib.now_ms(), look);
    } else {
      made24 = new Tile();
    }

    if (h.is_empty(made24.lines)) {
      railLib.clear("Server", id).$call();
      return;
    }

    let mark = railLib.PlaceMark.server(id).$tooltip(made24.lines.join("\n"));
    {
      let value25;
      let words;
      let tone;
      if (
        ((value25 = made24.pill), value25 != null) &&
        ((words = value25[0]), true) &&
        ((tone = value25[1]), true)
      ) {
        mark = mark.$badge(lookLib.MemberBadge.new_(words, tone));
      }
    }
    mark.$send();
  }
  $remark() {
    if (!this.$wants_tiles()) {
      railLib.clear_list("Server").$call();
      return;
    }

    for (const item26 of h.items(h.keys(this.about))) {
      let id = item26;
      this.$mark(id);
    }
  }
  $read_members() {
    this.now = hostLib.now_ms();
    let found27;
    {
      const value28 = this.host.ask("people.members", {}, "members");
      if (value28 != null && h.has(value28, "ok")) {
        let members = value28.ok;
        found27 = timeouts(members);
      } else {
        found27 = Object.create(null);
      }
    }
    return this.$set_timeouts(found27);
  }
  $absorb_members(members) {
    this.now = hostLib.now_ms();
    let found = timeouts(members);
    if (this.$set_timeouts(found)) {
      this.$redraw();
    }
  }
  $set_timeouts(found) {
    let now = this.now;
    let found30 = h.dictionary(
      h.filter(h.iter(found), (arg29) => {
        let until = arg29[1];
        return until > now;
      }),
    );
    let changed = !h.equal(found30, this.until);
    this.until = found30;
    return changed;
  }
  $redraw() {
    if (this.host.boolean("show_timeouts")) {
      indexLib.redecorate();
    }
  }
  $wanted_in(server) {
    return this.host.boolean("timeouts_for_moderators") || !(h.get(this.moderator, server) ?? false);
  }
  $page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Shows what Discord keeps for moderators: the timeout clock and a server's paused invites. It reads the open member list and each server's details; nothing is sent.",
        ),
      ]),
    ];
    rows = h.extended(rows, formLib.sections(SECTIONS));
    rows = h.append(rows, uiLib.row([uiLib.caption("Servers")]));
    rows = h.extended(
      rows,
      this.picker.$rows("Where the clock and the tiles show. A server counts for all its channels."),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $decorate(request) {
    try {
      if (
        h.is_empty(this.until) ||
        !this.host.boolean("show_timeouts") ||
        !this.picker.scope.$covers(request.room)
      ) {
        return undefined;
      }

      let server =
        h.map(textLib.room_parts(request.room), (arg31) => {
          let server = arg31[0];
          return server;
        }) ?? "";
      if (!this.$wanted_in(server)) {
        return undefined;
      }

      let until = h.requireValue(h.get(this.until, bare(request.author)));
      if (until <= this.now) {
        return undefined;
      }

      let tip = `Timed out until ${ends(until, this.now, this.offset_minutes)}`;
      let badge32;
      if (h.equal(this.host.string("timeout_words"), "words")) {
        badge32 = indexLib.AuthorBadge.new_("Timed out", "warning").$icon("clock").$tip(tip);
      } else {
        badge32 = h.requireValue(indexLib.AuthorBadge.icon_only("clock", tip, "warning"));
      }

      return indexLib.Decoration.author([badge32]).$into_answer();
    } catch (error) {
      return h.propagate(error);
    }
  }
  $activate(_ctx, _activation) {
    this.$start();
    return undefined;
  }
  $answered(ctx) {
    this.$start();
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.$redraw();
      let named = h.any(h.iter(TILE_SETTINGS), (key) =>
        h.any(h.iter(answers.settings), (changed) => h.equal(changed, key)),
      );
      let tiles = named && !h.equal(this.$tile_state(), this.tile_seen);
      if (tiles && this.$wants_tiles()) {
        this.$queue_all();
      }

      this.$remark();
    }

    for (const item33 of h.items(answers.replies)) {
      let tag = item33[0];
      let answer = item33[1];
      this.$reply(tag, answer);
    }
  }
  $timer(_ctx, tag) {
    this.$start();
    {
      const value34 = tag;
      if (value34 === "pump") {
        this.$pump();
      } else if (value34 === "tick") {
        if (this.$read_members()) {
          this.$redraw();
        }
      } else if (value34 === "tiles") {
        let every = Math.max(h.parse(this.host.string("refresh_minutes")) ?? 60, 5) * MINUTE;
        if (this.$wants_tiles() && h.saturating_sub(hostLib.now_ms(), this.read_at) >= every) {
          this.$queue_all();
        }

        this.$remark();
      } else {
      }
    }
    return undefined;
  }
  $event(_ctx, event) {
    this.$start();
    {
      const value35 = h.as_str(h.to_string(event.kind));
      if (value35 === "room_selected") {
        this.server = h.map(h.as_str(event.payload?.["server"]), (s) => bare(s)) ?? "";
        this.until = h.clear(this.until);
        this.$read_members();
        let fresh = h.is_some_and(
          h.get(this.read_for, this.server),
          (at) => h.saturating_sub(hostLib.now_ms(), at) < OPEN_AGAIN,
        );
        if (
          !h.is_empty(this.server) &&
          !fresh &&
          (this.$wants_tiles() || !h.contains_key(this.moderator, this.server))
        ) {
          let server = h.clone(this.server);
          this.$read_about(server);
        }

        this.$redraw();
      } else if (value35 === "member_join" || value35 === "member_leave") {
        if (this.$read_members()) {
          this.$redraw();
        }
      } else {
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    this.$start();
    {
      let value36;
      let slot;
      let id;
      let value;
      if (
        ((value36 = input), value36?.kind === "widget") &&
        ((slot = value36.slot), true) &&
        ((id = value36.id), true) &&
        ((value = value36.value), true) &&
        h.equal(slot, "settings.page")
      ) {
        if (h.equal(id, "#opened")) {
          this.picker.$refresh(this.host);
          this.$page();
        } else {
          if (this.picker.$input(this.host, id, value) || this.picker.$take_redraw()) {
            this.$page();
            this.$remark();
            this.$redraw();
          }
        }
      }
    }
  }
}
const plugin = new HiddenThings();
register({
  decorate(request) {
    return plugin.$decorate(h.hydrate(new indexLib.DecorateRequest(), request));
  },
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
