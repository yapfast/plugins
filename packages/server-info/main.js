import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as railLib from "../../kit/rail";
import * as serverLib from "../../kit/server";
import * as textLib from "../../kit/text";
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
export function discord_date(ms, now, offset_minutes, us, time) {
  const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  let local = (at) => Math.trunc(h.integer(at) / 1000) + offset_minutes * 60;
  let value1 = [local(ms), local(now)];
  let then = value1[0];
  let today = value1[1];
  let value2 = [h.div_euclid(then, 86_400), h.div_euclid(today, 86_400)];
  let then_day = value2[0];
  let today_day = value2[1];
  let of_day = h.rem_euclid(then, 86_400);
  let value3 = [Math.trunc(of_day / 3600), Math.trunc((of_day % 3600) / 60)];
  let h4 = value3[0];
  let m = value3[1];
  let clock5;
  if (us) {
    clock5 = `${(() => {
      if (h.equal(h4 % 12, 0)) {
        return 12;
      } else {
        return h4 % 12;
      }
    })()}:${h.format(m, "02")} ${(() => {
      if (h4 < 12) {
        return "AM";
      } else {
        return "PM";
      }
    })()}`;
  } else {
    clock5 = `${h.format(h4, "02")}:${h.format(m, "02")}`;
  }

  let weekday = WEEKDAYS[h.integer(h.rem_euclid(then_day + 4, 7))];
  {
    const value6 = today_day - then_day;
    if (value6 === 0) {
      return `Today at ${clock5}`;
    } else if (value6 === 1) {
      return `Yesterday at ${clock5}`;
    } else if (value6 >= 2 && value6 <= 6) {
      return `Last ${weekday} at ${clock5}`;
    } else {
      let numeric = date(
        ms,
        offset_minutes,
        (() => {
          if (us) {
            return "us";
          } else {
            return "eu";
          }
        })(),
        false,
      );
      if (time) {
        return `${numeric} ${clock5}`;
      } else {
        return numeric;
      }
    }
  }
}
export function date(ms, offset_minutes, format, time) {
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  let seconds = Math.trunc(h.integer(ms) / 1000) + offset_minutes * 60;
  let days = h.div_euclid(seconds, 86_400);
  let z = days + 719_468;
  let era = h.div_euclid(z, 146_097);
  let doe = z - era * 146_097;
  let yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  let doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  let mp = Math.trunc((5 * doy + 2) / 153);
  let day = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  let month7;
  if (mp < 10) {
    month7 = mp + 3;
  } else {
    month7 = mp - 9;
  }

  let year = yoe + era * 400 + Number(month7 <= 2);
  let name = MONTHS[h.integer(month7 - 1)];
  let day_part8;
  {
    const value9 = format;
    if (value9 === "mdy") {
      day_part8 = `${name} ${day}, ${year}`;
    } else if (value9 === "iso") {
      day_part8 = `${year}-${h.format(month7, "02")}-${h.format(day, "02")}`;
    } else if (value9 === "us") {
      day_part8 = `${h.format(month7, "02")}/${h.format(day, "02")}/${year}`;
    } else if (value9 === "eu") {
      day_part8 = `${h.format(day, "02")}/${h.format(month7, "02")}/${year}`;
    } else {
      day_part8 = `${day} ${name} ${year}`;
    }
  }
  if (time) {
    let of_day = h.rem_euclid(seconds, 86_400);
    return `${day_part8} ${h.format(Math.trunc(of_day / 3600), "02")}:${h.format(Math.trunc((of_day % 3600) / 60), "02")}`;
  } else {
    return day_part8;
  }
}
export function grouped(n) {
  let digits = h.to_string(n);
  let out = "";
  for (const item10 of h.items(h.enumerate(h.chars(digits)))) {
    let i = item10[0];
    let c = item10[1];
    if (i > 0 && h.equal((h.len(digits) - i) % 3, 0)) {
      out = h.append(out, ",");
    }

    out = h.append(out, c);
  }
  return out;
}
export function plural(n, one, many) {
  return `${grouped(n)} ${(() => {
    if (h.equal(n, 1)) {
      return one;
    } else {
      return many;
    }
  })()}`;
}
export function boosts_line(about) {
  return `${plural(Number(about.boosts), "boost", "boosts")}, level ${about.boost_tier}`;
}
export function channels_line(about) {
  return `${grouped(Number(about.text_channels)) + " text"}, ${grouped(Number(about.voice_channels)) + " voice"}, ${plural(Number(about.categories), "category", "categories")}`;
}
export function features(about, now_ms) {
  let out = [];
  if (about.verified) {
    out = h.append(out, ["Verified", "success"]);
  }

  if (about.community) {
    out = h.append(out, ["Community", "accent"]);
  }

  if (about.age_restricted) {
    out = h.append(out, ["Age-restricted", "warning"]);
  }

  if (about.mfa) {
    out = h.append(out, ["Two-factor for moderators", "muted"]);
  }

  if (about.invites_disabled) {
    out = h.append(out, ["Invites off", "danger"]);
  } else {
    if (h.is_some_and(about.invites_paused_until, (until) => until > now_ms)) {
      out = h.append(out, ["Invites paused", "warning"]);
    }
  }

  return out;
}
export function icon_src(address) {
  return cdn(address, 128);
}
export function banner_src(address) {
  return cdn(address, 1024);
}
export function cdn(address, size) {
  let lower = address.toLowerCase();
  if (
    !(
      h.starts_with(lower, "https://cdn.discordapp.com/") ||
      h.starts_with(lower, "https://media.discordapp.net/")
    ) ||
    h.len(address) > 2000
  ) {
    return undefined;
  }

  let bare = h.split(address, ["?", "#"]).next() ?? address;
  return `${bare}?size=${size}`;
}
export function draw_page() {
  formLib.show(
    "Server Info opens from a server's menu. Yapfast's own server card already shows the member and channel counts.",
    SECTIONS,
  );
}
export class ServerInfo {
  host = new hostLib.Host();
  started = false;
  offset_minutes = 0;
  us = false;
  servers = [];
  asked_servers = false;
  about = Object.create(null);
  problems = Object.create(null);
  owners = Object.create(null);
  owner_asked = [];
  owner_failed = [];
  owner_profiled = [];
  shown = undefined;
  queue = [];
  fetched = [];
  $start() {
    if (this.started) {
      return;
    }

    this.started = true;
    this.host.load(manifest);
    {
      let value11;
      let locale;
      if (
        ((value11 = this.host.ask("app.locale", {}, "locale")), value11 != null && h.has(value11, "ok")) &&
        ((locale = value11.ok), true)
      ) {
        this.offset_minutes = h.as_i64(locale?.["utc_offset_minutes"]) ?? 0;
        this.us = h.is_some_and(h.as_str(locale?.["locale"]), (l) => h.eq_ignore_ascii_case(l, "en-us"));
      }
    }
    if (this.host.boolean("rail_tooltip")) {
      this.$read_servers();
    }
  }
  $when(ms) {
    let format = this.host.string("date_format");
    if (h.equal(format, "discord")) {
      return discord_date(ms, hostLib.now_ms(), this.offset_minutes, this.us, this.host.boolean("show_time"));
    }

    return date(ms, this.offset_minutes, format, this.host.boolean("show_time"));
  }
  $name_of(id) {
    return h.otherwise(
      h.map(
        h.find(h.iter(this.servers), (s) => h.equal(s[0], id)),
        (s) => h.clone(s[1]),
      ),
      () => `Server ${id}`,
    );
  }
  $icon_of(id) {
    return (
      h.and_then(
        h.and_then(
          h.find(h.iter(this.servers), (s) => h.equal(s[0], id)),
          (s) => s[2],
        ),
        icon_src,
      ) ?? ""
    );
  }
  $read_servers() {
    if (this.asked_servers) {
      return;
    }

    this.asked_servers = true;
    {
      let answer = this.host.ask("servers.list", {}, "servers");
      if (answer != null) {
        this.$reply("servers", answer);
      }
    }
  }
  $read_about(id) {
    let tag = `about:${id}`;
    {
      let answer = this.host.ask("servers.details", { server: id }, tag);
      if (answer != null) {
        this.$reply(tag, answer);
      }
    }
  }
  $open(target) {
    let id = textLib.discord_id(target) ?? target;
    this.shown = h.clone(id);
    h.remove(this.problems, id);
    this.$draw();
    this.$read_servers();
    this.$read_about(id);
    this.$owner_fallback();
  }
  $wants_owner() {
    return (
      this.host.boolean("owner") || (this.host.boolean("rail_tooltip") && this.host.boolean("tip_owner"))
    );
  }
  $ask_owner(owner) {
    if (!this.$wants_owner()) {
      return;
    }

    if (h.contains_key(this.owners, owner) || !h.insert(this.owner_asked, owner)) {
      return;
    }

    let tag = `owner:${owner}`;
    {
      let answer = this.host.ask("people.get", { person: owner }, tag);
      if (answer != null) {
        this.$reply(tag, answer);
      }
    }
  }
  $reply(tag, answer) {
    try {
      if (h.equal(tag, "servers")) {
        let value15;
        let list;
        if (
          ((value15 = answer), h.has(value15, "ok") && Array.isArray(value15.ok)) &&
          ((list = value15.ok), true)
        ) {
          this.servers = h.collect(
            h.filter_map(h.iter(list), (s) => {
              try {
                return [
                  textLib.discord_id(h.requireValue(h.as_str(s?.["id"]))) ?? "",
                  h.requireValue(h.as_str(s?.["name"])),
                  h.map(h.as_str(s?.["icon"]), h.to_owned),
                ];
              } catch (error) {
                return h.propagate(error);
              }
            }),
          );
          if (this.host.boolean("rail_tooltip")) {
            this.$queue_all();
          }

          this.$draw();
          this.$remark();
        }
      } else {
        let id = h.strip_prefix(tag, "about:");
        if (id != null) {
          {
            const value17 = answer;
            if (h.has(value17, "ok")) {
              let about = serverLib.about_answer(answer);
              if (about != null) {
                let owner = h.clone(about.owner);
                h.remove(this.problems, id);
                h.insert(this.about, id, about);
                {
                  let owner20 = owner;
                  if (owner20 != null) {
                    this.$ask_owner(owner20);
                  }
                }
              }
            } else if (h.has(value17, "denied") || h.has(value17, "error")) {
              let reason = value17.error?.message ?? value17.denied?.reason;

              h.insert(this.problems, id, reason);
            } else if (value17 === "unsupported") {
              h.insert(this.problems, id, "This Yapfast can't read a server's details yet.");
            } else {
            }
          }
          this.$owner_fallback();
          if (h.equal(this.shown, id)) {
            this.$draw();
          }

          this.$mark(id);
        } else {
          let value21;
          let owner;
          if (((value21 = h.strip_prefix(tag, "owner:")), value21 != null) && ((owner = value21), true)) {
            let value22;
            let found;
            if (((value22 = answer), h.has(value22, "ok")) && ((found = value22.ok), true)) {
              let name = h.as_str(found?.["display_name"]) ?? h.as_str(found?.["name"]) ?? "Unknown user";
              this.$owner_known(owner, name);
            } else {
              h.insert(this.owner_failed, owner);
              this.$owner_fallback();
            }
          } else {
            let owner = h.strip_prefix(tag, "ownerp:");
            if (owner != null) {
              let name24;
              {
                const value25 = answer;
                if (h.has(value25, "ok")) {
                  let found = value25.ok;
                  name24 = h.as_str(found?.["name"]) ?? h.as_str(found?.["username"]) ?? "Unknown user";
                } else {
                  name24 = "Unknown user";
                }
              }
              this.$owner_known(owner, name24);
            }
          }
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $owner_known(owner, name) {
    h.insert(this.owners, owner, name);
    this.$draw();
    if (this.host.boolean("rail_tooltip") && this.host.boolean("tip_owner")) {
      let ids = h.collect(
        h.map(
          h.filter(h.iter(this.about), (arg27) => {
            let a = arg27[1];
            return h.equal(a.owner, owner);
          }),
          (arg26) => {
            let id = arg26[0];
            return h.clone(id);
          },
        ),
      );
      for (const item28 of h.items(ids)) {
        let id = item28;
        this.$mark(id);
      }
    }
  }
  $owner_fallback() {
    if (!this.host.boolean("owner")) {
      return;
    }

    let value29 = h.and_then(
      h.and_then(this.shown, (id) => h.get(this.about, id)),
      (a) => h.clone(a.owner),
    );
    if (!(value29 != null)) {
      return;
    }
    let owner = value29;
    if (
      h.contains_key(this.owners, owner) ||
      !h.contains(this.owner_failed, owner) ||
      !h.insert(this.owner_profiled, h.clone(owner))
    ) {
      return;
    }

    let tag = `ownerp:${owner}`;
    let server = h.clone(this.shown) ?? "";
    {
      let answer = this.host.ask("people.profile", { person: owner, server: server }, tag);
      if (answer != null) {
        this.$reply(tag, answer);
      }
    }
  }
  $queue_all() {
    for (const item31 of h.items(this.servers)) {
      let id = item31[0];
      if (h.insert(this.fetched, h.clone(id))) {
        h.push_back(this.queue, h.clone(id));
      }
    }
    this.$pump();
  }
  $pump() {
    for (const item32 of h.items(h.range(0, PER_TICK))) {
      let value33 = h.pop_front(this.queue);
      if (!(value33 != null)) {
        break;
      }
      let id = value33;
      this.$read_about(id);
    }
    if (!h.is_empty(this.queue)) {
      h.timers_after(400, "pump");
    }
  }
  $mark(id) {
    if (!this.host.boolean("rail_tooltip")) {
      return;
    }

    let value34 = h.get(this.about, id);
    if (!(value34 != null)) {
      return;
    }
    let about = value34;
    let lines = this.$lines(about, "tip_", false);
    if (h.is_empty(lines)) {
      railLib.clear("Server", id).$call();
    } else {
      let text = h.joinText(h.chars(lines.join("\n")).take(200));
      railLib.PlaceMark.server(id).$tooltip(text).$send();
    }
  }
  $remark() {
    let ids = h.collect(h.clone(h.keys(this.about)));
    for (const item35 of h.items(ids)) {
      let id = item35;
      this.$mark(id);
    }
  }
  $lines(about, prefix, _dialog) {
    let on = (key) => this.host.boolean(`${prefix}${key}`);
    let out = [];
    {
      let value36;
      let owner;
      let value37;
      let name;
      if (
        on("owner") &&
        ((value36 = about.owner), value36 != null) &&
        ((owner = value36), true) &&
        ((value37 = h.get(this.owners, owner)), value37 != null) &&
        ((name = value37), true)
      ) {
        out = h.append(out, `Owner: ${name}`);
      }
    }
    if (on("creation_date")) {
      out = h.append(out, `Created: ${this.$when(about.created_ms)}`);
    }

    {
      let value38;
      let joined;
      if (on("join_date") && ((value38 = about.joined_ms), value38 != null) && ((joined = value38), true)) {
        out = h.append(out, `Joined: ${this.$when(joined)}`);
      }
    }
    if (on("boosts")) {
      out = h.append(out, `Boosts: ${boosts_line(about)}`);
    }

    {
      let value39;
      let members;
      if (on("members") && ((value39 = about.member_count), value39 != null) && ((members = value39), true)) {
        out = h.append(out, `Members: ${grouped(members)}`);
      }
    }
    if (on("channels")) {
      out = h.append(out, `Channels: ${grouped(Number(about.text_channels + about.voice_channels))}`);
    }

    if (on("roles")) {
      out = h.append(out, `Roles: ${grouped(Number(about.role_count))}`);
    }

    if (on("features")) {
      let words = h.collect(h.map(h.iter(features(about, hostLib.now_ms())), (f) => f[0]));
      if (!h.is_empty(words)) {
        out = h.append(out, `Features: ${words.join(", ")}`);
      }
    }

    return out;
  }
  $draw() {
    let value40 = this.shown;
    if (!(value40 != null)) {
      return;
    }
    let id = value40;
    let rows = [];
    let name = this.$name_of(id);
    if (this.host.boolean("show_icon")) {
      rows = h.append(rows, uiLib.row([uiLib.list_row(this.$icon_of(id), name, "", false, [])]));
    } else {
      rows = h.append(rows, uiLib.row([uiLib.title(name)]));
    }

    {
      const value41 = [h.get(this.about, id), h.get(this.problems, id)];
      if (
        value41[1] != null &&
        (() => {
          let why = value41[1];
          return !h.contains_key(this.about, id);
        })()
      ) {
        let why = value41[1];
        rows = h.append(rows, uiLib.row([uiLib.muted(`Couldn't read this server: ${why}`)]));
      } else if (value41[0] == null) {
        rows = h.append(rows, uiLib.row([uiLib.spinner("Reading the server")]));
      } else if (value41[0] != null) {
        let about = value41[0];
        this.$facts(rows, id, about);
      }
    }
    uiLib.dialog(uiLib.tree(rows));
  }
  $facts(rows, id, about) {
    id;
    {
      let value42;
      let banner;
      if (
        this.host.boolean("show_banner") &&
        ((value42 = h.and_then(about.banner, banner_src)), value42 != null) &&
        ((banner = value42), true)
      ) {
        rows = h.append(rows, uiLib.row([uiLib.image(banner, "Server banner")]));
      }
    }
    let on = (key) => this.host.boolean(key);
    let pair = (label, value) => (rows = h.append(rows, uiLib.row([uiLib.muted(label), value])));
    {
      let value43;
      let owner;
      if (on("owner") && ((value43 = about.owner), value43 != null) && ((owner = value43), true)) {
        let shown44;
        {
          const value45 = h.get(this.owners, owner);
          if (value45 != null) {
            let name = value45;
            shown44 = h.clone(name);
          } else if (
            value45 == null &&
            (() => h.contains(this.owner_profiled, owner) || !h.contains(this.owner_failed, owner))()
          ) {
            shown44 = "Loading";
          } else if (value45 == null) {
            shown44 = "Not loaded";
          }
        }
        pair("Server owner", uiLib.link("owner", shown44));
      }
    }
    if (on("creation_date")) {
      pair("Created", uiLib.text(this.$when(about.created_ms)));
    }

    if (on("join_date")) {
      pair(
        "Joined",
        uiLib.text(
          h.otherwise(
            h.map(about.joined_ms, (ms) => this.$when(ms)),
            () => "-",
          ),
        ),
      );
    }

    if (on("boosts")) {
      pair("Server boosts", uiLib.text(boosts_line(about)));
    }

    if (on("members")) {
      pair("Members", uiLib.text(h.otherwise(h.map(about.member_count, grouped), () => "-")));
    }

    if (on("channels")) {
      pair("Channels", uiLib.text(channels_line(about)));
    }

    if (on("roles")) {
      pair("Roles", uiLib.text(grouped(Number(about.role_count))));
    }

    if (on("features")) {
      let marks = features(about, hostLib.now_ms());
      if (h.is_empty(marks)) {
        pair("Features", uiLib.muted("None"));
      } else {
        rows = h.append(
          rows,
          uiLib.row(
            h.map(h.iter(marks), (arg46) => {
              let words = arg46[0];
              let tone = arg46[1];
              return uiLib.badge(words, tone);
            }),
          ),
        );
      }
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
      this.$draw();
      let known = h.collect(h.filter_map(h.values(this.about), (a) => h.clone(a.owner)));
      for (const item47 of h.items(known)) {
        let owner = item47;
        this.$ask_owner(owner);
      }
      if (this.host.boolean("rail_tooltip")) {
        this.$read_servers();
        if (h.is_empty(this.servers)) {
        } else {
          this.$queue_all();
        }

        this.$remark();
      } else {
        railLib.clear_list("Server").$call();
      }
    }

    for (const item48 of h.items(answers.replies)) {
      let tag = item48[0];
      let answer = item48[1];
      this.$reply(tag, answer);
    }
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "pump")) {
      this.$pump();
    }

    return undefined;
  }
  $input(_ctx, input) {
    this.$start();
    {
      const value49 = input;
      if (
        value49?.kind === "menu" &&
        (() => {
          let action = value49.action;
          let target = value49.target;
          return h.equal(action, "info");
        })()
      ) {
        let action = value49.action;
        let target = value49.target;
        this.$open(target);
      } else if (
        value49?.kind === "widget" &&
        (() => {
          let slot = value49.slot;
          let id = value49.id;
          return h.equal(slot, "dialog") && h.equal(id, "owner");
        })()
      ) {
        let slot = value49.slot;
        let id = value49.id;

        let value50;
        let server;
        let value51;
        let owner;
        if (
          ((value50 = this.shown), value50 != null) &&
          ((server = value50), true) &&
          ((value51 = h.and_then(h.get(this.about, server), (a) => h.clone(a.owner))), value51 != null) &&
          ((owner = value51), true)
        ) {
          uiLib.open_profile(owner, server);
        }
      } else if (
        value49?.kind === "widget" &&
        (() => {
          let slot = value49.slot;
          let id = value49.id;
          return h.equal(slot, "settings.page") && h.equal(id, "#opened");
        })()
      ) {
        let slot = value49.slot;
        let id = value49.id;
        draw_page();
      } else if (
        value49?.kind === "dismissed" &&
        (() => {
          let slot = value49.slot;
          return h.equal(slot, "dialog");
        })()
      ) {
        let slot = value49.slot;
        this.shown = undefined;
      } else {
      }
    }
  }
}
const plugin = new ServerInfo();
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
  },
});
