import { twoDigits } from "../../kit/calendar";
import { validIndex } from "../../kit/collections";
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
import {
  asArray,
  asString,
  clone,
  equal,
  getField,
  hasField,
  hydrate,
  isEmpty,
  parseInteger,
  filterInPlace,
  splitOnce,
  cancelTimer as timersCancel,
  every as timersEvery,
} from "../../kit/helpers";
import { Clock, Host, integerSetting, post, putStored } from "../../kit/host";
import {
  AuthorBadge,
  DecorateRequest,
  Decoration,
  MemberRequest,
  ProfileOpen,
  redecorate,
  redecorateMembers,
} from "../../kit/index";
import { BadgeLook, MemberBadge } from "../../kit/look";
import * as scopeLib from "../../kit/scope";
import { discordId, personId } from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const OPENED = 16;

/** Reads who is in which voice channel from `rooms.list`'s answer. */
export function readRooms(rooms: Json) {
  const sidebar = new Sidebar();
  for (const room of asArray(rooms) ?? []) {
    const matchedPeople = asArray(room?.voice);
    const people = matchedPeople != null && matchedPeople.length !== 0 ? matchedPeople : undefined;
    const entry = [people, asString(room?.id)] as const;
    if (!(entry[0] != null && entry[1] != null)) continue;
    const [nextPeople, id] = entry;
    const dm = room?.dm === true;
    const channel = asString(room?.name) ?? "";
    const matchedServer = asString(room?.server);
    const server = matchedServer != null && matchedServer.length !== 0 && !dm ? matchedServer : undefined;
    for (const person of nextPeople) {
      const matchedWho = asString(person?.id);
      const mapResult = matchedWho == null ? undefined : (discordId(matchedWho) ?? matchedWho);
      if (mapResult == null) continue;
      if (person?.own === true) {
        sidebar.mine = id;
      }
      const others = nextPeople
        .filter((other) => !equal(other?.id, person?.id))
        .map((other) => {
          const matchedName = asString(other?.name);
          return matchedName != null && matchedName.length !== 0 ? matchedName : undefined;
        })
        .filter((item) => item != null);
      sidebar.voices[mapResult] = Object.assign(new Voice(), {
        room: id,
        channel: channel,
        server: server,
        dm,
        muted: person?.muted === true,
        deafened: person?.deafened === true,
        by_server: person?.server_muted === true,
        streaming: person?.streaming === true,
        video: person?.video === true,
        others,
      });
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
    }
    if (nextEntry[0] === 0 && nextEntry[2] === 0) {
      const h10 = nextEntry[1];
      return plural(h10, "hour");
    }
    if (nextEntry[0] === 0) {
      const h11 = nextEntry[1];
      const m = nextEntry[2];
      return `${plural(h11, "hour")} ${plural(m, "minute")}`;
    }
    if (nextEntry[1] === 0) {
      const d = nextEntry[0];
      return plural(d, "day");
    } else {
      const [d, h12] = nextEntry;
      return `${plural(d, "day")} ${plural(h12, "hour")}`;
    }
  } else if (style === "clock") {
    if (days === 0) return `${hours}:${twoDigits(nextMinutes)}`;
    return `${days}d ${hours}:${twoDigits(nextMinutes)}`;
  } else {
    const nextEntry = [days, hours, nextMinutes] as const;
    if (nextEntry[0] === 0 && nextEntry[1] === 0 && nextEntry[2] === 0) return "<1m";
    if (nextEntry[0] === 0 && nextEntry[1] === 0) {
      const m = nextEntry[2];
      return `${m}m`;
    }
    if (nextEntry[0] === 0) {
      const h15 = nextEntry[1];
      const m = nextEntry[2];
      return `${h15}h ${twoDigits(m)}m`;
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
  const words = [];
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
  return `view.${((room.startsWith("discord:") ? room.slice("discord:".length) : undefined) ?? room).replaceAll("@", "")}`;
}

/** The room a [`view_id`] names. */
export function viewRoom(id: string) {
  const rest = id.startsWith("view.") ? id.slice("view.".length) : undefined;
  if (rest == null) return;
  const parts = splitOnce(rest, ":");
  if (parts == null) return;
  const [server, channel] = parts;
  const nextServer = server === "me" ? "@me" : server;
  return channel.length !== 0 ? `discord:${nextServer}:${channel}` : undefined;
}

/** `Ann, Bo and 3 more`, the first `most` of them. */
export function naming(names: string[], most: number) {
  if (most === 0 || names.length === 0) return "";
  const shown = names.slice(0, most).map((item) => item);
  const rest = Math.max(0, names.length - shown.length);
  const entry = [shown, rest] as const;
  if (entry[0].length === 1 && entry[1] === 0) {
    return entry[0][0];
  }
  if (entry[1] === 0) {
    return `${shown.slice(0, shown.length - 1).join(", ")} and ${shown[shown.length - 1]}`;
  }
  return `${shown.join(", ")} and ${rest} more`;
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
    const words = look.words;
    if (words === "channel") {
      text = voice.channel;
    } else if (words === "server") {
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
  if (with_.length !== 0) {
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
      if (Object.keys(side.voices).length === 0 && this.reads < 3) return;
      this.based = true;
      this.seen = Object.fromEntries(
        Object.entries(side.voices).map((item) => {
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
    filterInPlace(this.seen, (id, item) => Object.hasOwn(side.voices, id));
    for (const [id, voice] of Object.entries(side.voices)) {
      const matchedSeen = getField(this.seen, id);
      if (matchedSeen != null && matchedSeen.room === voice.room) continue;
      this.seen[id] = Object.assign(new Seen(), {
        room: voice.room,
        since: now,
        met: now,
      });
    }
  }

  /** How long `person` has been in their channel at `now`, and whether that is only "at least" (counted from the first look). */
  elapsed(person: string, now: number, countExisting: boolean): [number, boolean] | undefined {
    const seen = getField(this.seen, person);
    if (seen == null) return;
    const nextSince = seen.since;
    if (nextSince != null) {
      return [Math.max(0, now - nextSince), false];
    }
    return countExisting ? [Math.max(0, now - seen.met), true] : undefined;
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
const host = new Host();
const picker = new scopeLib.Picker();
let currentSide = new Sidebar();
/** A `voice_state` event's call, which is the freshest word on your own. */
let call: string | undefined | undefined = undefined;
/** Server names by id, from `servers.list`. */
const servers: Record<string, string> = Object.create(null);
/** Every channel the sidebar listed, by room id: its name. */
let currentRooms: Record<string, string> = Object.create(null);
let roomsOut = false;
/** Profiles whose section is drawn, named as `profile_open` named them. */
const currentOpened: string[] = [];
let started = false;
let armed = "";
const joins = new Joins();
const clock = new Clock();
/** The minute the surfaces were last drawn again for a time. */
let currentMinute = 0;
function withLook() {
  return Object.assign(new Look(), {
    words: host.string("words"),
    status_icons: host.boolean("status_icons"),
    live: host.boolean("live"),
    tone: host.string("tone"),
    here_colour: host.boolean("current_channel_colour"),
    tone_here: host.string("tone_here"),
    style: host.string("badge_look"),
  });
}
/** How long they have been there, worded, when the settings and what is known allow. */
function timeFor(person: string, now: number) {
  if (!host.boolean("show_time")) return;
  const value = joins.elapsed(person, now, host.boolean("time_unknown"));
  if (value == null) return;
  const [ms, approx] = value;
  return [lasted(ms, host.string("time_format")), approx] as const;
}
function timeSentence(person: string, now: number) {
  const matchedValue = joins.elapsed(person, now, host.boolean("time_unknown"));
  const value = matchedValue != null && host.boolean("show_time") ? matchedValue : undefined;
  if (value == null) return;
  const [ms, approx] = value;
  return inVoice(ms, approx, host.string("time_format"));
}
function timed() {
  return (
    host.boolean("show_time") &&
    (host.boolean("time_profile") || host.boolean("time_messages") || host.boolean("time_members"))
  );
}
function mine() {
  const nextCall = call;
  if (nextCall != null) {
    return nextCall;
  }
  return currentSide.mine;
}
function serverName(voice: Voice) {
  return clone(voice.server == null ? undefined : getField(servers, voice.server)) ?? "";
}
/** Who may be shown: the original's checks, in its order. */
function withShown(person: string, own: boolean) {
  const voice = getField(currentSide.voices, person);
  if (voice == null) return;
  if (
    (own && !host.boolean("own")) ||
    (voice.dm && !host.boolean("private_calls")) ||
    !picker.scope.covers(voice.room)
  )
    return;
  return voice;
}
function start() {
  if (started) return;
  started = true;
  host.load(manifest);
  host.readAll();
  picker.load(host);
  uiLib.clearSlot("profile.section");
  const answer = host.ask("servers.list", {}, "servers");
  if (answer != null) {
    handleReply("servers", answer);
  }
  arm();
  lookAgain();
  drawPage();
}
function arm() {
  const every = host.string("refresh");
  if (every === armed) return;
  const seconds = Math.min(600, Math.max(5, parseInteger(every) ?? 20));
  timersCancel("poll");
  timersEvery(seconds * 1000, "poll");
  armed = every;
}
/** Reads the sidebar's voice lists again. */
function lookAgain() {
  if (roomsOut) return;
  const answer = host.ask("rooms.list", {}, "rooms");
  if (answer != null) {
    handleReply("rooms", answer);
  } else {
    roomsOut = true;
  }
}
function handleReply(tag: string, answer: Answer) {
  if (!hasField(answer, "ok")) {
    if (tag === "rooms") {
      roomsOut = false;
    }
    return;
  }
  const value = answer.ok;
  if (tag === "rooms") {
    roomsOut = false;
    currentRooms = Object.fromEntries(
      (asArray(value) ?? [])
        .map((room) => {
          const id = asString(room?.id);
          if (id == null) return;
          const name = asString(room?.name);
          if (name == null) return;
          return [id, name];
        })
        .filter((item) => item != null),
    );
    const side = readRooms(value);
    const now = clock.read();
    joins.update(side, now);
    const minute = Math.trunc(now / 60_000);
    const turned = timed() && minute !== currentMinute && Object.keys(joins.seen).length !== 0;
    const changed = !equal(side, currentSide);
    currentSide = side;
    if (changed || turned) {
      currentMinute = minute;
      redrawAll();
    }
  } else if (tag === "servers") {
    for (const server of asArray(value) ?? []) {
      const entry = [asString(server?.id), asString(server?.name)] as const;
      if (entry[0] != null && entry[1] != null) {
        const [id, name] = entry;
        servers[id] = name;
      }
    }
    redrawAll();
  }
}
/** Everything drawn is asked for again. */
function redrawAll() {
  if (host.boolean("members")) {
    redecorateMembers();
  }
  if (host.boolean("messages")) {
    redecorate();
  }
  for (const person of clone(currentOpened)) {
    profile(person);
  }
}
/** A profile's section: the channel, the server, what they are doing and who else is there, with a button that opens the channel. */
function profile(person: string) {
  const id = discordId(person) ?? person;
  const drawn = host.boolean("profile") ? clone(withShown(id, false)) : undefined;
  if (drawn == null) {
    uiLib.clearSlotFor("profile.section", person);
    return;
  }
  const look = withLook();
  const server = serverName(drawn);
  const here = equal(mine(), asString(drawn.room));
  const header = drawn.server != null ? "In a Voice Channel" : "In a Call";
  const tone = here && look.here_colour ? look.tone_here : "normal";
  const rows = [uiLib.row([uiLib.heading(header)])];
  rows.push(uiLib.row([uiLib.toned(uiLib.iconText(iconFor(drawn, look.status_icons), drawn.channel), tone)]));
  if (drawn.server != null && !isEmpty(server)) {
    rows.push(uiLib.row([uiLib.muted(server)]));
  }
  const state = states(drawn);
  if (look.status_icons && state.length !== 0) {
    rows.push(uiLib.row([uiLib.muted(state.join(" \u{b7} "))]));
  }
  if (host.boolean("time_profile")) {
    const now = clock.read();
    const sentence = timeSentence(id, now);
    if (sentence != null) {
      rows.push(uiLib.row([uiLib.toned(uiLib.iconText("clock", sentence), "muted")]));
    }
  }
  const with_ = naming(
    drawn.others,
    Math.trunc(Math.min(20, Math.max(0, integerSetting(host, "profile_people")))),
  );
  if (with_.length !== 0) {
    rows.push(uiLib.row([uiLib.muted(`With ${with_}`)]));
  }
  const label = drawn.server != null ? "View Channel" : "View Call";
  rows.push(uiLib.row([uiLib.small(uiLib.secondary(viewId(drawn.room), label))]));
  uiLib.setSlotFor("profile.section", person, uiLib.tree(rows));
  if (!currentOpened.some((known) => known === person)) {
    if (currentOpened.length >= OPENED) {
      currentOpened.shift();
    }
    currentOpened.push(person);
  }
}
function drawPage() {
  const form = (keys: string[]) => uiLib.row([uiLib.settingsForm(keys)]);
  const rows: Row[] = [];
  rows.push(
    ...uiLib.group("Where to show it", [form(["profile", "members", "messages", "private_calls", "own"])]),
  );
  rows.push(
    ...uiLib.group("How it looks", [
      form(["words", "status_icons", "live", "tone", "current_channel_colour", "tone_here", "badge_look"]),
    ]),
  );
  rows.push(
    ...uiLib.group("Time in voice", [
      form(["show_time", "time_profile", "time_messages", "time_members", "time_format", "time_unknown"]),
    ]),
  );
  rows.push(...uiLib.group("Profile", [form(["profile_people"])]));
  rows.push(...uiLib.group("Looking", [form(["ignore_menus", "refresh"])]));
  rows.push(...picker.rows("Show the voice icon"));
  uiLib.setSlot("settings.page", uiLib.tree(rows));
}
function refreshPage() {
  picker.refresh(host);
  drawPage();
}
/** Adds a channel or a server to the scope's list, or takes it off. */
function ignore(what: string, target: string) {
  const [id, name] = (() => {
    if (what === "server") {
      const id = discordId(target) ?? target;
      const name = clone(getField(servers, id)) ?? `Server ${id}`;
      return [id, name];
    } else {
      const matchedChannel = getField(currentRooms, target);
      const name = (matchedChannel == null ? undefined : `#${matchedChannel}`) ?? target;
      return [target, name];
    }
  })();
  const scope = picker.scope;
  const list = what === "server" ? scope.servers : scope.channels;
  const at = validIndex(list.findIndex((named) => named.id === id));
  if (at != null) {
    list.splice(at, 1);
  } else {
    list.push(
      Object.assign(new scopeLib.Named(), {
        id,
        name,
        icon: "",
      }),
    );
  }
  const kept = clone(picker.scope);
  putStored(host, picker.name, kept);
  const room = what === "server" ? `discord:${discordId(target) ?? target}:` : target;
  const shown = what === "server" ? picker.scope.covers(`${room}x`) : picker.scope.covers(room);
  const where_ = what === "server" ? "this server" : "this channel";
  uiLib.toastIcon(
    shown ? `The voice icon shows for ${where_}` : `The voice icon is ignored for ${where_}`,
    shown ? "eye" : "eye-off",
  );
  redrawAll();
  drawPage();
}
function member(request: MemberRequest) {
  if (!host.boolean("members")) return;
  const id = discordId(request.member) ?? request.member;
  const shown = withShown(id, request.own);
  if (shown == null) return;
  const voice = clone(shown);
  const look = withLook();
  const here = equal(mine(), asString(voice.room));
  const nextMark = mark(voice, here, serverName(voice), look, undefined);
  let text = nextMark.text;
  if (host.boolean("time_members") && text !== "LIVE") {
    const now = clock.last();
    const timeForResult = timeFor(id, now);
    if (timeForResult != null) {
      const [time, approx] = timeForResult;
      const nextTime = approx ? `${time}+` : time;
      text = text.length === 0 ? nextTime : `${text} · ${nextTime}`;
    }
  }
  let badge = MemberBadge.create(text, nextMark.tone).withIcon(nextMark.icon);
  const style = nextMark.look;
  if (style != null) {
    badge = badge.withLook(style);
  }
  return badge.toAnswer();
}
function decorate(row: Message) {
  if (!host.boolean("messages")) return;
  const id = personId(row.author);
  const shown = withShown(id, row.own === true);
  if (shown == null) return;
  const voice = clone(shown);
  const look = withLook();
  const here = equal(mine(), asString(voice.room));
  const time = host.boolean("time_messages") ? timeSentence(id, clock.last()) : undefined;
  const nextMark = mark(voice, here, serverName(voice), look, time);
  let badge = AuthorBadge.create(nextMark.text, nextMark.tone === "danger" ? "accent" : nextMark.tone)
    .withIcon(nextMark.icon)
    .tip(nextMark.tooltip);
  const style = nextMark.look;
  if (style != null) {
    badge = badge.withLook(style);
  }
  return Decoration.author([badge]).toAnswer();
}
function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  let page = false;
  for (const [tag, answer] of answers.replies) {
    if (picker.handleResults(tag, answer)) {
      page = true;
    }
    handleReply(tag, answer);
  }
  if (answers.settings.some((key) => key === "refresh")) {
    arm();
  }
  if (answers.settings.length !== 0) {
    redrawAll();
    page = true;
  }
  if (page) {
    drawPage();
  }
}
function handleTimer(tag: string) {
  if (tag === "poll") {
    lookAgain();
  }
}
function handleEvent(event: Event) {
  const kind = event.kind;
  if (kind === "voice_state") {
    const before = call;
    call = asString(getField(event.payload, "room"));
    lookAgain();
    if (!equal(call, before)) {
      redrawAll();
    }
  } else if (kind === "room_selected") {
    lookAgain();
  } else {
    const opened = ProfileOpen.of(event);
    if (opened != null) {
      profile(opened.person);
    }
  }
}
register({
  member_decorate(request) {
    return member(hydrate(new MemberRequest(), request));
  },
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    start();
  },
  input(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      if (action === "goto") {
        const id = discordId(target) ?? target;
        const voice = getField(currentSide.voices, id);
        if (voice != null) {
          post("discord.open_room", {
            room: voice.room,
          });
        } else {
          uiLib.toastIcon("They aren't in a voice channel", "volume-off");
        }
      } else if (action === "ignore_channel") {
        ignore("channel", target);
      } else if (action === "ignore_server") {
        ignore("server", target);
      }
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        refreshPage();
      } else if (picker.handleInput(host, id, value)) {
        redrawAll();
        drawPage();
      } else if (picker.takeRedraw()) {
        drawPage();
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
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
