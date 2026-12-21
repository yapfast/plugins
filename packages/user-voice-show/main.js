import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as lookLib from "../../kit/look";
import * as scopeLib from "../../kit/scope";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const OPENED = 16;
export function read_rooms(rooms) {
  let sidebar = new Sidebar();
  for (const item1 of h.items(h.iter(h.as_array(rooms)))) {
    let room = item1;
    let people = h.filter(h.as_array(room?.["voice"]), (people) => !h.is_empty(people));
    let value2 = [people, h.as_str(room?.["id"])];
    if (!(value2[0] != null && value2[1] != null)) {
      continue;
    }
    let people3 = value2[0];
    let id = value2[1];
    let dm = h.equal(room?.["dm"], true);
    let channel = h.as_str(room?.["name"]) ?? "";
    let server = h.map(
      h.filter(h.as_str(room?.["server"]), (server) => !h.is_empty(server) && !dm),
      h.to_owned,
    );
    for (const item4 of h.items(people3)) {
      let person = item4;
      let value5 = h.map(h.as_str(person?.["id"]), (who) => textLib.discord_id(who) ?? who);
      if (!(value5 != null)) {
        continue;
      }
      let who = value5;
      if (h.equal(person?.["own"], true)) {
        sidebar.mine = id;
      }

      let others = h.collect(
        h.filter_map(
          h.filter(h.iter(people3), (other) => !h.equal(other?.["id"], person?.["id"])),
          (other) =>
            h.map(
              h.filter(h.as_str(other?.["name"]), (name) => !h.is_empty(name)),
              h.to_owned,
            ),
        ),
      );
      h.insert(
        sidebar.voices,
        who,
        Object.assign(new Voice(), {
          room: id,
          channel: h.clone(channel),
          server: h.clone(server),
          dm: dm,
          muted: h.equal(person?.["muted"], true),
          deafened: h.equal(person?.["deafened"], true),
          by_server: h.equal(person?.["server_muted"], true),
          streaming: h.equal(person?.["streaming"], true),
          video: h.equal(person?.["video"], true),
          others: others,
        }),
      );
    }
  }
  return sidebar;
}
export function lasted(ms, style) {
  let minutes = Math.trunc(ms / 60_000);
  let value6 = [Math.trunc(minutes / 1440), Math.trunc(minutes / 60) % 24, minutes % 60];
  let days = value6[0];
  let hours = value6[1];
  let minutes7 = value6[2];
  let plural = (n, unit) => {
    if (h.equal(n, 1)) {
      return `${n} ${unit}`;
    } else {
      return `${n} ${unit}s`;
    }
  };
  {
    const value8 = style;
    if (value8 === "words") {
      const value9 = [days, hours, minutes7];
      if (value9[0] === 0 && value9[1] === 0 && value9[2] === 0) {
        return "less than a minute";
      } else if (value9[0] === 0 && value9[1] === 0) {
        let m = value9[2];
        return plural(m, "minute");
      } else if (value9[0] === 0 && value9[2] === 0) {
        let h10 = value9[1];
        return plural(h10, "hour");
      } else if (value9[0] === 0) {
        let h11 = value9[1];
        let m = value9[2];
        return `${plural(h11, "hour")} ${plural(m, "minute")}`;
      } else if (value9[1] === 0) {
        let d = value9[0];
        return plural(d, "day");
      } else {
        let d = value9[0];
        let h12 = value9[1];
        return `${plural(d, "day")} ${plural(h12, "hour")}`;
      }
    } else if (value8 === "clock") {
      const value13 = days;
      if (value13 === 0) {
        return `${hours}:${h.format(minutes7, "02")}`;
      } else {
        let d = value13;
        return `${d}d ${hours}:${h.format(minutes7, "02")}`;
      }
    } else {
      const value14 = [days, hours, minutes7];
      if (value14[0] === 0 && value14[1] === 0 && value14[2] === 0) {
        return "<1m";
      } else if (value14[0] === 0 && value14[1] === 0) {
        let m = value14[2];
        return `${m}m`;
      } else if (value14[0] === 0) {
        let h15 = value14[1];
        let m = value14[2];
        return `${h15}h ${h.format(m, "02")}m`;
      } else {
        let d = value14[0];
        let h16 = value14[1];
        return `${d}d ${h16}h`;
      }
    }
  }
}
export function in_voice(ms, approx, style) {
  return `In voice for ${(() => {
    if (approx) {
      return "at least ";
    } else {
      return "";
    }
  })()}${lasted(ms, style)}`;
}
export function states(voice) {
  let words = [];
  if (voice.deafened) {
    words = h.append(
      words,
      (() => {
        if (voice.by_server) {
          return "Deafened by the server";
        } else {
          return "Deafened";
        }
      })(),
    );
  } else {
    if (voice.muted) {
      words = h.append(
        words,
        (() => {
          if (voice.by_server) {
            return "Muted by the server";
          } else {
            return "Muted";
          }
        })(),
      );
    }
  }

  if (voice.video) {
    words = h.append(words, "Camera on");
  }

  if (voice.streaming) {
    words = h.append(words, "Streaming");
  }

  return words;
}
export function place(voice, server) {
  const value17 = [voice.server, h.is_empty(server)];
  if (value17[0] != null && value17[1] === false) {
    return `${server} · ${voice.channel}`;
  } else {
    return h.clone(voice.channel);
  }
}
export function view_id(room) {
  return `view.${h.replace(h.strip_prefix(room, "discord:") ?? room, "@", "")}`;
}
export function view_room(id) {
  try {
    let rest = h.requireValue(h.strip_prefix(id, "view."));
    let value18 = h.requireValue(h.split_once(rest, ":"));
    let server = value18[0];
    let channel = value18[1];
    let server19;
    if (h.equal(server, "me")) {
      server19 = "@me";
    } else {
      server19 = server;
    }

    return !h.is_empty(channel) ? (() => `discord:${server19}:${channel}`)() : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export function naming(names, most) {
  if (h.equal(most, 0) || h.is_empty(names)) {
    return "";
  }

  let shown = h.collect(h.map(h.iter(names).take(most), h.as_str));
  let rest = h.saturating_sub(h.len(names), h.len(shown));
  {
    const value20 = [shown, rest];
    if (value20[0].length === 1 && value20[1] === 0) {
      let only = value20[0][0];
      return only;
    } else if (value20[1] === 0) {
      return `${shown.slice(0, h.len(shown) - 1).join(", ")} and ${shown[h.len(shown) - 1]}`;
    } else {
      return `${shown.join(", ")} and ${rest} more`;
    }
  }
}
export function icon_for(voice, status_icons) {
  if (!status_icons) {
    return "volume";
  } else {
    if (voice.video) {
      return "eye";
    } else {
      if (voice.deafened) {
        return "volume-off";
      } else {
        if (voice.muted) {
          return "mic-off";
        } else {
          return "volume";
        }
      }
    }
  }
}
export function mark(voice, here, server, look, time) {
  let streaming = voice.streaming && look.live;
  let tone21;
  if (here && look.here_colour) {
    tone21 = h.clone(look.tone_here);
  } else {
    tone21 = h.clone(look.tone);
  }

  if (look.status_icons && voice.by_server && (voice.muted || voice.deafened)) {
    tone21 = "warning";
  }

  let text22;
  if (streaming) {
    text22 = "LIVE";
  } else {
    const value23 = h.as_str(look.words);
    if (value23 === "channel") {
      text22 = h.clone(voice.channel);
    } else if (value23 === "server") {
      text22 = place(voice, server);
    } else {
      text22 = "";
    }
  }

  let style24;
  if (streaming) {
    style24 = "Solid";
  } else {
    style24 = lookLib.BadgeLook.parse(look.style);
  }

  if (streaming) {
    tone21 = "danger";
  }

  let header25;
  if (voice.server != null) {
    header25 = "In a Voice Channel";
  } else {
    header25 = "In a Call";
  }

  let tooltip = `${header25}: ${place(voice, server)}`;
  let state = states(voice);
  if (!h.is_empty(state)) {
    tooltip += ` (${state.join(", ").toLowerCase()})`;
  }

  let with_ = naming(voice.others, 4);
  if (!h.is_empty(with_)) {
    tooltip += `. With ${with_}`;
  }

  {
    let time27 = time;
    if (time27 != null) {
      tooltip += `. ${time27}`;
    }
  }
  return Object.assign(new Mark(), {
    icon: (() => {
      if (streaming) {
        return "";
      } else {
        return icon_for(voice, look.status_icons);
      }
    })(),
    text: text22,
    tone: tone21,
    look: style24,
    tooltip: tooltip,
  });
}
export class Voice {
  room = "";
  channel = "";
  server = undefined;
  dm = false;
  muted = false;
  deafened = false;
  by_server = false;
  streaming = false;
  video = false;
  others = [];
}
export class Sidebar {
  voices = Object.create(null);
  mine = undefined;
}
export class Seen {
  room = "";
  since = undefined;
  met = 0;
}
export class Joins {
  seen = Object.create(null);
  based = false;
  reads = 0;
  $update(side, now) {
    if (!this.based) {
      this.reads += 1;
      if (h.is_empty(side.voices) && this.reads < 3) {
        return;
      }

      this.based = true;
      this.seen = h.dictionary(
        h.map(h.iter(side.voices), (arg28) => {
          let id = arg28[0];
          let voice = arg28[1];
          return [
            h.clone(id),
            Object.assign(new Seen(), { room: h.clone(voice.room), since: undefined, met: now }),
          ];
        }),
      );
      return;
    }

    h.retain(this.seen, (id, arg29) => h.contains_key(side.voices, id));
    for (const item30 of h.items(side.voices)) {
      let id = item30[0];
      let voice = item30[1];
      if (h.is_some_and(h.get(this.seen, id), (seen) => h.equal(seen.room, voice.room))) {
        continue;
      }

      h.insert(
        this.seen,
        h.clone(id),
        Object.assign(new Seen(), { room: h.clone(voice.room), since: now, met: now }),
      );
    }
  }
  $elapsed(person, now, count_existing) {
    try {
      let seen = h.requireValue(h.get(this.seen, person));
      {
        const value31 = seen.since;
        if (value31 != null) {
          let since = value31;
          return [h.saturating_sub(now, since), false];
        } else if (value31 == null) {
          return count_existing ? (() => [h.saturating_sub(now, seen.met), true])() : undefined;
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
}
export class Look {
  words = "";
  status_icons = false;
  live = false;
  tone = "";
  here_colour = false;
  tone_here = "";
  style = "";
}
export class Mark {
  icon = "";
  text = "";
  tone = "";
  look = undefined;
  tooltip = "";
}
export class Show {
  host = new hostLib.Host();
  picker = scopeLib.Picker.default_();
  side = new Sidebar();
  call = undefined;
  servers = Object.create(null);
  rooms = Object.create(null);
  rooms_out = false;
  opened = [];
  started = false;
  armed = "";
  joins = new Joins();
  clock = new hostLib.Clock();
  minute = 0;
  $look() {
    return Object.assign(new Look(), {
      words: this.host.string("words"),
      status_icons: this.host.boolean("status_icons"),
      live: this.host.boolean("live"),
      tone: this.host.string("tone"),
      here_colour: this.host.boolean("current_channel_colour"),
      tone_here: this.host.string("tone_here"),
      style: this.host.string("badge_look"),
    });
  }
  $time_for(person, now) {
    try {
      if (!this.host.boolean("show_time")) {
        return undefined;
      }

      let value32 = h.requireValue(this.joins.$elapsed(person, now, this.host.boolean("time_unknown")));
      let ms = value32[0];
      let approx = value32[1];
      return [lasted(ms, this.host.string("time_format")), approx];
    } catch (error) {
      return h.propagate(error);
    }
  }
  $time_sentence(person, now) {
    try {
      let value34 = h.requireValue(
        h.filter(this.joins.$elapsed(person, now, this.host.boolean("time_unknown")), (arg33) =>
          this.host.boolean("show_time"),
        ),
      );
      let ms = value34[0];
      let approx = value34[1];
      return in_voice(ms, approx, this.host.string("time_format"));
    } catch (error) {
      return h.propagate(error);
    }
  }
  $timed() {
    return (
      this.host.boolean("show_time") &&
      (this.host.boolean("time_profile") ||
        this.host.boolean("time_messages") ||
        this.host.boolean("time_members"))
    );
  }
  $mine() {
    const value35 = this.call;
    if (value35 != null) {
      let call = value35;
      return call;
    } else if (value35 == null) {
      return this.side.mine;
    }
  }
  $server_name(voice) {
    return h.clone(h.and_then(voice.server, (server) => h.get(this.servers, server))) ?? "";
  }
  $shown(person, own) {
    try {
      let voice = h.requireValue(h.get(this.side.voices, person));
      if (
        (own && !this.host.boolean("own")) ||
        (voice.dm && !this.host.boolean("private_calls")) ||
        !this.picker.scope.$covers(voice.room)
      ) {
        return undefined;
      }

      return voice;
    } catch (error) {
      return h.propagate(error);
    }
  }
  $start() {
    if (this.started) {
      return;
    }

    this.started = true;
    this.host.load(manifest);
    this.host.read_all();
    this.picker.$load(this.host);
    uiLib.clear_slot("profile.section");
    {
      let answer = this.host.ask("servers.list", {}, "servers");
      if (answer != null) {
        this.$reply("servers", answer);
      }
    }
    this.$arm();
    this.$look_again();
    this.$page();
  }
  $arm() {
    let every = this.host.string("refresh");
    if (h.equal(every, this.armed)) {
      return;
    }

    let seconds = h.clamp(h.parse(every) ?? 20, 5, 600);
    h.timers_cancel("poll");
    h.timers_every(seconds * 1000, "poll");
    this.armed = every;
  }
  $look_again() {
    if (this.rooms_out) {
      return;
    }

    {
      const value37 = this.host.ask("rooms.list", {}, "rooms");
      if (value37 != null) {
        let answer = value37;
        this.$reply("rooms", answer);
      } else if (value37 == null) {
        this.rooms_out = true;
      }
    }
  }
  $reply(tag, answer) {
    try {
      let value38 = answer;
      if (!h.has(value38, "ok")) {
        if (h.equal(tag, "rooms")) {
          this.rooms_out = false;
        }

        return;
      }
      let value = value38.ok;
      {
        const value39 = tag;
        if (value39 === "rooms") {
          this.rooms_out = false;
          this.rooms = h.dictionary(
            h.filter_map(h.iter(h.as_array(value)), (room) => {
              try {
                return [h.requireValue(h.as_str(room?.["id"])), h.requireValue(h.as_str(room?.["name"]))];
              } catch (error) {
                return h.propagate(error);
              }
            }),
          );
          let side = read_rooms(value);
          let now = this.clock.$read();
          this.joins.$update(side, now);
          let minute = Math.trunc(now / 60_000);
          let turned = this.$timed() && !h.equal(minute, this.minute) && !h.is_empty(this.joins.seen);
          let changed = !h.equal(side, this.side);
          this.side = side;
          if (changed || turned) {
            this.minute = minute;
            this.$redraw_all();
          }
        } else if (value39 === "servers") {
          for (const item40 of h.items(h.iter(h.as_array(value)))) {
            let server = item40;
            {
              let value41;
              let id;
              let name;
              if (
                ((value41 = [h.as_str(server?.["id"]), h.as_str(server?.["name"])]),
                value41[0] != null && value41[1] != null) &&
                ((id = value41[0]), true) &&
                ((name = value41[1]), true)
              ) {
                h.insert(this.servers, id, name);
              }
            }
          }
          this.$redraw_all();
        } else {
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $redraw_all() {
    if (this.host.boolean("members")) {
      indexLib.redecorate_members();
    }

    if (this.host.boolean("messages")) {
      indexLib.redecorate();
    }

    for (const item42 of h.items(h.clone(this.opened))) {
      let person = item42;
      this.$profile(person);
    }
  }
  $profile(person) {
    let id = textLib.discord_id(person) ?? person;
    let drawn43;
    if (this.host.boolean("profile")) {
      drawn43 = h.clone(this.$shown(id, false));
    } else {
      drawn43 = undefined;
    }

    let value44 = drawn43;
    if (!(value44 != null)) {
      uiLib.clear_slot_for("profile.section", person);
      return;
    }
    let voice = value44;
    let look = this.$look();
    let server = this.$server_name(voice);
    let here = h.equal(this.$mine(), h.as_str(voice.room));
    let header45;
    if (voice.server != null) {
      header45 = "In a Voice Channel";
    } else {
      header45 = "In a Call";
    }

    let tone46;
    if (here && look.here_colour) {
      tone46 = h.as_str(look.tone_here);
    } else {
      tone46 = "normal";
    }

    let rows = [uiLib.row([uiLib.heading(header45)])];
    rows = h.append(
      rows,
      uiLib.row([uiLib.toned(uiLib.icon_text(icon_for(voice, look.status_icons), voice.channel), tone46)]),
    );
    if (voice.server != null && !h.is_empty(server)) {
      rows = h.append(rows, uiLib.row([uiLib.muted(server)]));
    }

    let state = states(voice);
    if (look.status_icons && !h.is_empty(state)) {
      rows = h.append(rows, uiLib.row([uiLib.muted(state.join(" \u{b7} "))]));
    }

    if (this.host.boolean("time_profile")) {
      let now = this.clock.$read();
      {
        let sentence = this.$time_sentence(id, now);
        if (sentence != null) {
          rows = h.append(rows, uiLib.row([uiLib.toned(uiLib.icon_text("clock", sentence), "muted")]));
        }
      }
    }

    let with_ = naming(voice.others, h.integer(h.clamp(hostLib.integer(this.host, "profile_people"), 0, 20)));
    if (!h.is_empty(with_)) {
      rows = h.append(rows, uiLib.row([uiLib.muted(`With ${with_}`)]));
    }

    let label48;
    if (voice.server != null) {
      label48 = "View Channel";
    } else {
      label48 = "View Call";
    }

    rows = h.append(rows, uiLib.row([uiLib.small(uiLib.secondary(view_id(voice.room), label48))]));
    uiLib.set_slot_for("profile.section", person, uiLib.tree(rows));
    if (!h.any(h.iter(this.opened), (known) => h.equal(known, person))) {
      if (h.len(this.opened) >= OPENED) {
        h.remove(this.opened, 0);
      }

      this.opened = h.append(this.opened, person);
    }
  }
  $page() {
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = [];
    rows = h.extended(
      rows,
      uiLib.group("Where to show it", [form(["profile", "members", "messages", "private_calls", "own"])]),
    );
    rows = h.extended(
      rows,
      uiLib.group("How it looks", [
        form(["words", "status_icons", "live", "tone", "current_channel_colour", "tone_here", "badge_look"]),
      ]),
    );
    rows = h.extended(
      rows,
      uiLib.group("Time in voice", [
        form(["show_time", "time_profile", "time_messages", "time_members", "time_format", "time_unknown"]),
      ]),
    );
    rows = h.extended(rows, uiLib.group("Profile", [form(["profile_people"])]));
    rows = h.extended(rows, uiLib.group("Looking", [form(["ignore_menus", "refresh"])]));
    rows = h.extended(rows, this.picker.$rows("Show the voice icon"));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $refresh_page() {
    this.picker.$refresh(this.host);
    this.$page();
  }
  $ignore(what, target) {
    let value49 = (() => {
      if (h.equal(what, "server")) {
        let id = textLib.discord_id(target) ?? target;
        let name = h.otherwise(h.clone(h.get(this.servers, id)), () => `Server ${id}`);
        return [id, name];
      } else {
        let name = h.otherwise(
          h.map(h.get(this.rooms, target), (channel) => `#${channel}`),
          () => target,
        );
        return [target, name];
      }
    })();
    let id = value49[0];
    let name = value49[1];
    let scope = this.picker.scope;
    let list50;
    if (h.equal(what, "server")) {
      list50 = scope.servers;
    } else {
      list50 = scope.channels;
    }

    {
      const value51 = h.position(h.iter(list50), (named) => h.equal(named.id, id));
      if (value51 != null) {
        let at = value51;

        h.remove(list50, at);
      } else if (value51 == null) {
        list50 = h.append(list50, Object.assign(new scopeLib.Named(), { id: id, name: name, icon: "" }));
      }
    }
    let kept = h.clone(this.picker.scope);
    hostLib.put(this.host, this.picker.$name(), kept);
    let room52;
    if (h.equal(what, "server")) {
      room52 = `discord:${textLib.discord_id(target) ?? target}:`;
    } else {
      room52 = target;
    }

    let shown53;
    if (h.equal(what, "server")) {
      shown53 = this.picker.scope.$covers(`${room52}x`);
    } else {
      shown53 = this.picker.scope.$covers(room52);
    }

    let where_54;
    if (h.equal(what, "server")) {
      where_54 = "this server";
    } else {
      where_54 = "this channel";
    }

    uiLib.toast_icon(
      (() => {
        if (shown53) {
          return `The voice icon shows for ${where_54}`;
        } else {
          return `The voice icon is ignored for ${where_54}`;
        }
      })(),
      (() => {
        if (shown53) {
          return "eye";
        } else {
          return "eye-off";
        }
      })(),
    );
    this.$redraw_all();
    this.$page();
  }
  $member(request) {
    try {
      if (!this.host.boolean("members")) {
        return undefined;
      }

      let id = textLib.discord_id(request.member) ?? request.member;
      let voice = h.clone(h.requireValue(this.$shown(id, request.own)));
      let look = this.$look();
      let here = h.equal(this.$mine(), h.as_str(voice.room));
      let mark55 = mark(voice, here, this.$server_name(voice), look, undefined);
      let text = h.clone(mark55.text);
      if (this.host.boolean("time_members") && !h.equal(text, "LIVE")) {
        let now = this.clock.$last();
        {
          let value56;
          let time;
          let approx;
          if (
            ((value56 = this.$time_for(id, now)), value56 != null) &&
            ((time = value56[0]), true) &&
            ((approx = value56[1]), true)
          ) {
            let time57;
            if (approx) {
              time57 = `${time}+`;
            } else {
              time57 = time;
            }

            text = (() => {
              if (h.is_empty(text)) {
                return time57;
              } else {
                return `${text} · ${time57}`;
              }
            })();
          }
        }
      }

      let badge = lookLib.MemberBadge.new_(text, mark55.tone).$icon(mark55.icon);
      {
        let style = mark55.look;
        if (style != null) {
          badge = badge.$look(style);
        }
      }
      return badge.$into_answer();
    } catch (error) {
      return h.propagate(error);
    }
  }
  $decorate(row) {
    try {
      if (!this.host.boolean("messages")) {
        return undefined;
      }

      let id = textLib.person_id(row.author);
      let voice = h.clone(h.requireValue(this.$shown(id, row.own)));
      let look = this.$look();
      let here = h.equal(this.$mine(), h.as_str(voice.room));
      let time59;
      if (this.host.boolean("time_messages")) {
        time59 = this.$time_sentence(id, this.clock.$last());
      } else {
        time59 = undefined;
      }

      let mark60 = mark(voice, here, this.$server_name(voice), look, time59);
      let badge = indexLib.AuthorBadge.new_(mark60.text, mark60.tone === "danger" ? "accent" : mark60.tone)
        .$icon(mark60.icon)
        .$tip(mark60.tooltip);
      {
        let style = mark60.look;
        if (style != null) {
          badge = badge.$look(style);
        }
      }
      return indexLib.Decoration.author([badge]).$into_answer();
    } catch (error) {
      return h.propagate(error);
    }
  }
  $activate(_ctx, _activation) {
    this.$start();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let page = false;
    for (const item62 of h.items(answers.replies)) {
      let tag = item62[0];
      let answer = item62[1];
      if (this.picker.$answered(tag, answer)) {
        page = true;
      }

      this.$reply(tag, answer);
    }
    if (h.any(h.iter(answers.settings), (key) => h.equal(key, "refresh"))) {
      this.$arm();
    }

    if (!h.is_empty(answers.settings)) {
      this.$redraw_all();
      page = true;
    }

    if (page) {
      this.$page();
    }
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "poll")) {
      this.$look_again();
    }

    return undefined;
  }
  $event(_ctx, event) {
    {
      const value63 = h.as_str(h.to_string(event.kind));
      if (value63 === "voice_state") {
        let before = h.clone(this.call);
        this.call = h.map(h.as_str(event.payload?.["room"]), h.to_owned);
        this.$look_again();
        if (!h.equal(this.call, before)) {
          this.$redraw_all();
        }
      } else if (value63 === "room_selected") {
        this.$look_again();
      } else {
        let opened = indexLib.ProfileOpen.of(event);
        if (opened != null) {
          this.$profile(opened.person);
        }
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    const value65 = input;
    if (value65?.kind === "menu") {
      let action = value65.action;
      let target = value65.target;
      {
        const value66 = h.as_str(action);
        if (value66 === "goto") {
          let id = textLib.discord_id(target) ?? target;
          {
            const value67 = h.get(this.side.voices, id);
            if (value67 != null) {
              let voice = value67;
              hostLib.post("discord.open_room", { room: voice.room });
            } else if (value67 == null) {
              uiLib.toast_icon("They aren't in a voice channel", "volume-off");
            }
          }
        } else if (value66 === "ignore_channel") {
          this.$ignore("channel", target);
        } else if (value66 === "ignore_server") {
          this.$ignore("server", target);
        } else {
        }
      }
    } else if (
      value65?.kind === "widget" &&
      (() => {
        let slot = value65.slot;
        let id = value65.id;
        let value = value65.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value65.slot;
      let id = value65.id;
      let value = value65.value;

      if (h.equal(id, "#opened")) {
        this.$refresh_page();
      } else {
        if (this.picker.$input(this.host, id, value)) {
          this.$redraw_all();
          this.$page();
        } else {
          if (this.picker.$take_redraw()) {
            this.$page();
          }
        }
      }
    } else if (
      value65?.kind === "widget" &&
      (() => {
        let slot = value65.slot;
        let id = value65.id;
        return h.equal(slot, "profile.section");
      })()
    ) {
      let slot = value65.slot;
      let id = value65.id;

      let room = view_room(id);
      if (room != null) {
        hostLib.post("discord.open_room", { room: room });
      }
    } else {
    }
  }
}
const plugin = new Show();
register({
  member_decorate(request) {
    return plugin.$member(h.hydrate(new indexLib.MemberRequest(), request));
  },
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
