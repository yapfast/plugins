import {
  register,
  type Answer,
  type Batch,
  type Event,
  type Json,
  type Message,
  type Row,
} from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Clock, Host, integerSetting, post, putStored } from "../../kit/host";
import {
  AuthorBadge,
  DecorateRequest,
  Decoration,
  MemberRequest,
  ProfileOpen,
  redecorate,
  redecorate_members,
} from "../../kit/index";
import { BadgeLook, MemberBadge } from "../../kit/look";
import * as scopeLib from "../../kit/scope";
import { discord_id, person_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const OPENED = 16;

/** Reads who is in which voice channel from `rooms.list`'s answer. */
export function readRooms(rooms: Json) {
  const sidebar = new Sidebar();
  for (const item of h.items(h.iter(h.as_array(rooms)))) {
    const room = item;
    const people = h.filter(h.as_array(room?.voice), (people) => people.length !== 0);
    const entry = [people, h.as_str(room?.id)] as const;
    if (!(entry[0] != null && entry[1] != null)) continue;
    const [nextPeople, id] = entry;
    const dm = room?.dm === true;
    const channel = h.as_str(room?.name) ?? "";
    const server = h.filter(h.as_str(room?.server), (server) => !h.is_empty(server) && !dm);
    for (const person of nextPeople) {
      const mapResult = h.map(h.as_str(person?.id), (who) => discord_id(who) ?? who);
      if (mapResult == null) continue;
      const who = mapResult;
      if (person?.own === true) {
        sidebar.mine = id;
      }
      const others = h.collect(
        h.filter_map(
          h.filter(h.iter(nextPeople), (other) => !h.equal(other?.id, person?.id)),
          (other) => h.filter(h.as_str(other?.name), (name) => !h.is_empty(name)),
        ),
      );
      h.insert(
        sidebar.voices,
        who,
        Object.assign(new Voice(), {
          room: id,
          channel: h.clone(channel),
          server: h.clone(server),
          dm,
          muted: person?.muted === true,
          deafened: person?.deafened === true,
          by_server: person?.server_muted === true,
          streaming: person?.streaming === true,
          video: person?.video === true,
          others,
        }),
      );
    }
  }
  return sidebar;
}

/** A time as Yapfast words it ("<1m", "42m", "1h 05m", "2d 3h"), the way the owner's PR does, or in words, or as a clock. */
export function lasted(ms: number, style: string) {
  const minutes = Math.trunc(ms / 60_000);
  const entry = [Math.trunc(minutes / 1440), Math.trunc(minutes / 60) % 24, minutes % 60] as const;
  const days = entry[0];
  const hours = entry[1];
  const nextMinutes = entry[2];
  const plural = (n: number, unit: string) => {
    if (n === 1) return `${n} ${unit}`;
    return `${n} ${unit}s`;
  };
  if (style === "words") {
    const nextEntry = [days, hours, nextMinutes] as const;
    if (nextEntry[0] === 0 && nextEntry[1] === 0 && nextEntry[2] === 0) return "less than a minute";
    if (nextEntry[0] === 0 && nextEntry[1] === 0) {
      const m = nextEntry[2];
      return plural(m, "minute");
    } else if (nextEntry[0] === 0 && nextEntry[2] === 0) {
      const h10 = nextEntry[1];
      return plural(h10, "hour");
    } else if (nextEntry[0] === 0) {
      const h11 = nextEntry[1];
      const m = nextEntry[2];
      return `${plural(h11, "hour")} ${plural(m, "minute")}`;
    } else if (nextEntry[1] === 0) {
      const d = nextEntry[0];
      return plural(d, "day");
    } else {
      const [d, h12] = nextEntry;
      return `${plural(d, "day")} ${plural(h12, "hour")}`;
    }
  } else if (style === "clock") {
    if (days === 0) return `${hours}:${h.format(nextMinutes, "02")}`;
    return `${days}d ${hours}:${h.format(nextMinutes, "02")}`;
  } else {
    const nextEntry = [days, hours, nextMinutes] as const;
    if (nextEntry[0] === 0 && nextEntry[1] === 0 && nextEntry[2] === 0) return "<1m";
    if (nextEntry[0] === 0 && nextEntry[1] === 0) {
      const m = nextEntry[2];
      return `${m}m`;
    } else if (nextEntry[0] === 0) {
      const h15 = nextEntry[1];
      const m = nextEntry[2];
      return `${h15}h ${h.format(m, "02")}m`;
    } else {
      const [d, h16] = nextEntry;
      return `${d}d ${h16}h`;
    }
  }
}

/** The sentence the PR's tooltip says, "In voice for 12m"; "at least" when the time counts from the first look rather than from the arrival. */
export function inVoice(ms: number, approx: boolean, style: string) {
  return `In voice for ${approx ? "at least " : ""}${lasted(ms, style)}`;
}

/** The state words, as the profile and the tooltip say them. */
export function states(voice: Voice) {
  let words = [];
  if (voice.deafened) {
    words.push(voice.by_server ? "Deafened by the server" : "Deafened");
  } else if (voice.muted) {
    words.push(voice.by_server ? "Muted by the server" : "Muted");
  }
  if (voice.video) {
    words.push("Camera on");
  }
  if (voice.streaming) {
    words.push("Streaming");
  }
  return words;
}

/** Where a channel is: `Server · channel`, or the conversation's name. */
export function place(voice: Voice, server: string) {
  const entry = [voice.server, server.length === 0] as const;
  if (entry[0] != null && entry[1] === false) return `${server} · ${voice.channel}`;
  return voice.channel;
}

/** A button's id for opening a room: widget ids can't hold `@`, so a DM's `discord:@me:5` is `view.me:5`. */
export function viewId(room: string) {
  return `view.${h.replace(h.strip_prefix(room, "discord:") ?? room, "@", "")}`;
}

/** The room a [`view_id`] names. */
export function viewRoom(id: string) {
  try {
    const rest = h.requireValue(h.strip_prefix(id, "view."));
    const requireValueResult = h.requireValue(h.split_once(rest, ":"));
    const [server, channel] = requireValueResult;
    const nextServer = server === "me" ? "@me" : server;
    return !h.is_empty(channel) ? `discord:${nextServer}:${channel}` : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}

/** `Ann, Bo and 3 more`, the first `most` of them. */
export function naming(names: string[], most: number) {
  if (most === 0 || names.length === 0) return "";
  const shown = h.collect(h.map(h.iter(names).take(most), h.as_str));
  const rest = h.saturating_sub(names.length, shown.length);
  const entry = [shown, rest] as const;
  if (entry[0].length === 1 && entry[1] === 0) {
    const only = entry[0][0];
    return only;
  } else if (entry[1] === 0) {
    return `${shown.slice(0, shown.length - 1).join(", ")} and ${shown[shown.length - 1]}`;
  } else {
    return `${shown.join(", ")} and ${rest} more`;
  }
}

/** The icon for what someone is doing: the speaker, a muted microphone, a silenced speaker, or the eye for a camera (Yapfast has no camera icon). */
export function iconFor(voice: Voice, statusIcons: boolean) {
  if (!statusIcons) return "volume";
  if (voice.video) return "eye";
  if (voice.deafened) return "volume-off";
  if (voice.muted) return "mic-off";
  return "volume";
}

/** The indicator for someone, as the original's icon: colour for your own channel, status icons, LIVE while streaming. */
export function mark(voice: Voice, here: boolean, server: string, look: Look, time: string | undefined) {
  const streaming = voice.streaming && look.live;
  let tone = here && look.here_colour ? look.tone_here : look.tone;
  if (look.status_icons && voice.by_server && (voice.muted || voice.deafened)) {
    tone = "warning";
  }
  let text;
  if (streaming) {
    text = "LIVE";
  } else {
    const asStrResult = look.words;
    if (asStrResult === "channel") {
      text = voice.channel;
    } else if (asStrResult === "server") {
      text = place(voice, server);
    } else {
      text = "";
    }
  }
  const style = streaming ? "Solid" : BadgeLook.parse(look.style);
  if (streaming) {
    tone = "danger";
  }
  const header = voice.server != null ? "In a Voice Channel" : "In a Call";
  let tooltip = `${header}: ${place(voice, server)}`;
  const state = states(voice);
  if (state.length !== 0) {
    tooltip += ` (${state.join(", ").toLowerCase()})`;
  }
  const with_ = naming(voice.others, 4);
  if (!h.is_empty(with_)) {
    tooltip += `. With ${with_}`;
  }
  if (time != null) {
    tooltip += `. ${time}`;
  }
  return Object.assign(new Mark(), {
    icon: streaming ? "" : iconFor(voice, look.status_icons),
    text,
    tone,
    look: style,
    tooltip,
  });
}

export class Voice {
  room = "";

  /** The channel's name (a DM call's is the conversation's). */
  channel = "";
  server: string | undefined = undefined;
  dm = false;
  muted = false;
  deafened = false;

  /** Muted or deafened by the server rather than by themselves. */
  by_server = false;
  streaming = false;
  video = false;

  /** The names of the others in the same channel. */
  others: string[] = [];
}

export class Sidebar {
  /** Who is in a voice channel, by Discord user id. */
  voices: Record<string, Voice> = Object.create(null);

  /** The channel the account itself is in, when the sidebar says so. */
  mine: string | undefined = undefined;
}

export class Seen {
  room = "";

  /** When they were seen to arrive; none for those already there at the first look (Discord sends no join time). */
  since: number | undefined = undefined;

  /** When they were first seen there at all. */
  met = 0;
}

export class Joins {
  seen: Record<string, Seen> = Object.create(null);

  /** The first look is done: whoever shows up later has joined. */
  based = false;
  reads = 0;

  update(side: Sidebar, now: number) {
    if (!this.based) {
      this.reads += 1;
      if (h.is_empty(side.voices) && this.reads < 3) return;
      this.based = true;
      this.seen = h.dictionary(
        h.map(h.iter(side.voices), (item) => {
          const [id, voice] = item;
          return [
            id,
            Object.assign(new Seen(), {
              room: voice.room,
              since: undefined,
              met: now,
            }),
          ];
        }),
      );
      return;
    }
    h.retain(this.seen, (id, item) => h.contains_key(side.voices, id));
    for (const item of h.items(side.voices)) {
      const [id, voice] = item;
      if (h.is_some_and(h.get(this.seen, id), (seen) => h.equal(seen.room, voice.room))) continue;
      h.insert(
        this.seen,
        h.clone(id),
        Object.assign(new Seen(), {
          room: h.clone(voice.room),
          since: now,
          met: now,
        }),
      );
    }
  }

  /** How long `person` has been in their channel at `now`, and whether that is only "at least" (counted from the first look). */
  elapsed(person: string, now: number, countExisting: boolean) {
    try {
      const seen = h.requireValue(h.get(this.seen, person));
      const nextSince = seen.since;
      if (nextSince != null) {
        return [h.saturating_sub(now, nextSince), false];
      } else return countExisting ? [h.saturating_sub(now, seen.met), true] : undefined;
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
  look: any = undefined;
  tooltip = "";
}

export class Show {
  host = new Host();
  picker = scopeLib.Picker.defaults();
  side = new Sidebar();

  /** A `voice_state` event's call, which is the freshest word on your own. */
  call: string | undefined | undefined = undefined;

  /** Server names by id, from `servers.list`. */
  servers: Record<string, string> = Object.create(null);

  /** Every channel the sidebar listed, by room id: its name. */
  rooms: Record<string, string> = Object.create(null);
  rooms_out = false;

  /** Profiles whose section is drawn, named as `profile_open` named them. */
  opened: string[] = [];
  started = false;
  armed = "";
  joins = new Joins();
  clock = new Clock();

  /** The minute the surfaces were last drawn again for a time. */
  minute = 0;

  withLook() {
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

  /** How long they have been there, worded, when the settings and what is known allow. */
  timeFor(person: string, now: number) {
    try {
      if (!this.host.boolean("show_time")) return;
      const requireValueResult = h.requireValue(
        this.joins.elapsed(person, now, this.host.boolean("time_unknown")),
      );
      const [ms, approx] = requireValueResult;
      return [lasted(ms, this.host.string("time_format")), approx];
    } catch (error) {
      return h.propagate(error);
    }
  }

  timeSentence(person: string, now: number) {
    try {
      const requireValueResult = h.requireValue(
        h.filter(this.joins.elapsed(person, now, this.host.boolean("time_unknown")), (item) =>
          this.host.boolean("show_time"),
        ),
      );
      const [ms, approx] = requireValueResult;
      return inVoice(ms, approx, this.host.string("time_format"));
    } catch (error) {
      return h.propagate(error);
    }
  }

  timed() {
    return (
      this.host.boolean("show_time") &&
      (this.host.boolean("time_profile") ||
        this.host.boolean("time_messages") ||
        this.host.boolean("time_members"))
    );
  }

  mine() {
    const nextCall = this.call;
    if (nextCall != null) {
      return nextCall;
    } else return this.side.mine;
  }

  serverName(voice: Voice) {
    return h.clone(h.and_then(voice.server, (server) => h.get(this.servers, server))) ?? "";
  }

  /** Who may be shown: the original's checks, in its order. */
  withShown(person: string, own: boolean) {
    try {
      const voice = h.requireValue(h.get(this.side.voices, person));
      if (
        (own && !this.host.boolean("own")) ||
        (voice.dm && !this.host.boolean("private_calls")) ||
        !this.picker.scope.covers(voice.room)
      )
        return;
      return voice;
    } catch (error) {
      return h.propagate(error);
    }
  }

  start() {
    if (this.started) return;
    this.started = true;
    this.host.load(manifest);
    this.host.read_all();
    this.picker.load(this.host);
    uiLib.clear_slot("profile.section");
    const answer = this.host.ask("servers.list", {}, "servers");
    if (answer != null) {
      this.handleReply("servers", answer);
    }
    this.arm();
    this.lookAgain();
    this.page();
  }

  arm() {
    const every = this.host.string("refresh");
    if (every === this.armed) return;
    const seconds = h.clamp(h.parse(every) ?? 20, 5, 600);
    h.timers_cancel("poll");
    h.timers_every(seconds * 1000, "poll");
    this.armed = every;
  }

  /** Reads the sidebar's voice lists again. */
  lookAgain() {
    if (this.rooms_out) return;
    const answer = this.host.ask("rooms.list", {}, "rooms");
    if (answer != null) {
      this.handleReply("rooms", answer);
    } else {
      this.rooms_out = true;
    }
  }

  handleReply(tag: string, answer: Answer) {
    try {
      if (!h.has(answer, "ok")) {
        if (tag === "rooms") {
          this.rooms_out = false;
        }
        return;
      }
      const value = answer.ok;
      if (tag === "rooms") {
        this.rooms_out = false;
        this.rooms = h.dictionary(
          h.filter_map(h.iter(h.as_array(value)), (room) => {
            try {
              return [h.requireValue(h.as_str(room?.id)), h.requireValue(h.as_str(room?.name))];
            } catch (error) {
              return h.propagate(error);
            }
          }),
        );
        const side = readRooms(value);
        const now = this.clock.read();
        this.joins.update(side, now);
        const minute = Math.trunc(now / 60_000);
        const turned = this.timed() && minute !== this.minute && !h.is_empty(this.joins.seen);
        const changed = !h.equal(side, this.side);
        this.side = side;
        if (changed || turned) {
          this.minute = minute;
          this.redrawAll();
        }
      } else if (tag === "servers") {
        for (const server of h.items(h.iter(h.as_array(value)))) {
          const entry = [h.as_str(server?.id), h.as_str(server?.name)] as const;
          if (entry[0] != null && entry[1] != null) {
            const [id, name] = entry;
            h.insert(this.servers, id, name);
          }
        }
        this.redrawAll();
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** Everything drawn is asked for again. */
  redrawAll() {
    if (this.host.boolean("members")) {
      redecorate_members();
    }
    if (this.host.boolean("messages")) {
      redecorate();
    }
    for (const person of h.items(h.clone(this.opened))) {
      this.profile(person);
    }
  }

  /** A profile's section: the channel, the server, what they are doing and who else is there, with a button that opens the channel. */
  profile(person: string) {
    const id = discord_id(person) ?? person;
    const drawn = this.host.boolean("profile") ? h.clone(this.withShown(id, false)) : undefined;
    if (drawn == null) {
      uiLib.clear_slot_for("profile.section", person);
      return;
    }
    const look = this.withLook();
    const server = this.serverName(drawn);
    const here = h.equal(this.mine(), h.as_str(drawn.room));
    const header = drawn.server != null ? "In a Voice Channel" : "In a Call";
    const tone = here && look.here_colour ? look.tone_here : "normal";
    let rows = [uiLib.row([uiLib.heading(header)])];
    rows.push(
      uiLib.row([uiLib.toned(uiLib.icon_text(iconFor(drawn, look.status_icons), drawn.channel), tone)]),
    );
    if (drawn.server != null && !h.is_empty(server)) {
      rows.push(uiLib.row([uiLib.muted(server)]));
    }
    const state = states(drawn);
    if (look.status_icons && state.length !== 0) {
      rows.push(uiLib.row([uiLib.muted(state.join(" \u{b7} "))]));
    }
    if (this.host.boolean("time_profile")) {
      const now = this.clock.read();
      const sentence = this.timeSentence(id, now);
      if (sentence != null) {
        rows.push(uiLib.row([uiLib.toned(uiLib.icon_text("clock", sentence), "muted")]));
      }
    }
    const with_ = naming(
      drawn.others,
      Math.trunc(h.clamp(integerSetting(this.host, "profile_people"), 0, 20)),
    );
    if (!h.is_empty(with_)) {
      rows.push(uiLib.row([uiLib.muted(`With ${with_}`)]));
    }
    const label = drawn.server != null ? "View Channel" : "View Call";
    rows.push(uiLib.row([uiLib.small(uiLib.secondary(viewId(drawn.room), label))]));
    uiLib.set_slot_for("profile.section", person, uiLib.tree(rows));
    if (!this.opened.some((known) => known === person)) {
      if (this.opened.length >= OPENED) {
        h.remove(this.opened, 0);
      }
      this.opened.push(person);
    }
  }

  page() {
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    let rows: Row[] = [];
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
    rows = h.extended(rows, this.picker.rows("Show the voice icon"));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  refreshPage() {
    this.picker.refresh(this.host);
    this.page();
  }

  /** Adds a channel or a server to the scope's list, or takes it off. */
  ignore(what: string, target: string) {
    const result = (() => {
      if (what === "server") {
        const id = discord_id(target) ?? target;
        const name = h.otherwise(h.clone(h.get(this.servers, id)), () => `Server ${id}`);
        return [id, name];
      } else {
        const name = h.otherwise(
          h.map(h.get(this.rooms, target), (channel) => `#${channel}`),
          () => target,
        );
        return [target, name];
      }
    })();
    const [id, name] = result;
    const scope = this.picker.scope;
    let list = what === "server" ? scope.servers : scope.channels;
    const at = h.position(h.iter(list), (named) => h.equal(named.id, id));
    if (at != null) {
      h.remove(list, at);
    } else {
      list.push(
        Object.assign(new scopeLib.Named(), {
          id,
          name,
          icon: "",
        }),
      );
    }
    const kept = h.clone(this.picker.scope);
    putStored(this.host, this.picker.withName(), kept);
    const room = what === "server" ? `discord:${discord_id(target) ?? target}:` : target;
    const shown = what === "server" ? this.picker.scope.covers(`${room}x`) : this.picker.scope.covers(room);
    const where_ = what === "server" ? "this server" : "this channel";
    uiLib.toast_icon(
      shown ? `The voice icon shows for ${where_}` : `The voice icon is ignored for ${where_}`,
      shown ? "eye" : "eye-off",
    );
    this.redrawAll();
    this.page();
  }

  member(request: MemberRequest) {
    try {
      if (!this.host.boolean("members")) return;
      const id = discord_id(request.member) ?? request.member;
      const voice = h.clone(h.requireValue(this.withShown(id, request.own)));
      const look = this.withLook();
      const here = h.equal(this.mine(), h.as_str(voice.room));
      const nextMark = mark(voice, here, this.serverName(voice), look, undefined);
      let text = h.clone(nextMark.text);
      if (this.host.boolean("time_members") && text !== "LIVE") {
        const now = this.clock.last();
        const timeForResult = this.timeFor(id, now);
        if (timeForResult != null) {
          const [time, approx] = timeForResult;
          const nextTime = approx ? `${time}+` : time;
          text = h.is_empty(text) ? nextTime : `${text} · ${nextTime}`;
        }
      }
      let badge = MemberBadge.create(text, nextMark.tone).withIcon(nextMark.icon);
      const style = nextMark.look;
      if (style != null) {
        badge = badge.withLook(style);
      }
      return badge.intoAnswer();
    } catch (error) {
      return h.propagate(error);
    }
  }

  decorate(row: Message) {
    try {
      if (!this.host.boolean("messages")) return;
      const id = person_id(row.author);
      const voice = h.clone(h.requireValue(this.withShown(id, row.own === true)));
      const look = this.withLook();
      const here = h.equal(this.mine(), h.as_str(voice.room));
      const time = this.host.boolean("time_messages") ? this.timeSentence(id, this.clock.last()) : undefined;
      const nextMark = mark(voice, here, this.serverName(voice), look, time);
      let badge = AuthorBadge.create(nextMark.text, nextMark.tone === "danger" ? "accent" : nextMark.tone)
        .withIcon(nextMark.icon)
        .tip(nextMark.tooltip);
      const style = nextMark.look;
      if (style != null) {
        badge = badge.withLook(style);
      }
      return Decoration.author([badge]).intoAnswer();
    } catch (error) {
      return h.propagate(error);
    }
  }

  activate() {
    this.start();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    let page = false;
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (this.picker.handleResults(tag, answer)) {
        page = true;
      }
      this.handleReply(tag, answer);
    }
    if (answers.settings.some((key) => key === "refresh")) {
      this.arm();
    }
    if (answers.settings.length !== 0) {
      this.redrawAll();
      page = true;
    }
    if (page) {
      this.page();
    }
  }

  handleTimer(tag: string) {
    if (tag === "poll") {
      this.lookAgain();
    }
  }

  handleEvent(event: Event) {
    const kind = event.kind;
    if (kind === "voice_state") {
      const before = h.clone(this.call);
      this.call = h.as_str(h.get(event.payload, "room"));
      this.lookAgain();
      if (!h.equal(this.call, before)) {
        this.redrawAll();
      }
    } else if (kind === "room_selected") {
      this.lookAgain();
    } else {
      const opened = ProfileOpen.of(event);
      if (opened != null) {
        this.profile(opened.person);
      }
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      if (action === "goto") {
        const id = discord_id(target) ?? target;
        const voice = h.get(this.side.voices, id);
        if (voice != null) {
          post("discord.open_room", {
            room: voice.room,
          });
        } else {
          uiLib.toast_icon("They aren't in a voice channel", "volume-off");
        }
      } else if (action === "ignore_channel") {
        this.ignore("channel", target);
      } else if (action === "ignore_server") {
        this.ignore("server", target);
      }
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        this.refreshPage();
      } else if (this.picker.handleInput(this.host, id, value)) {
        this.redrawAll();
        this.page();
      } else if (this.picker.takeRedraw()) {
        this.page();
      }
    } else if (input.kind === "widget" && input.slot === "profile.section") {
      const id = input.id;
      const room = viewRoom(id);
      if (room != null) {
        post("discord.open_room", {
          room,
        });
      }
    }
  }
}

const plugin = new Show();
register({
  member_decorate(request) {
    return plugin.member(h.hydrate(new MemberRequest(), request));
  },

  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
  },

  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
