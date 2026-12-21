import { register, type Batch, type Event, type Json } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_str as asString,
  clone,
  equal,
  get as getField,
  has as hasField,
  is_empty as isEmpty,
  retain,
  rsplit,
  split as splitText,
  timers_after as timersAfter,
} from "../../kit/helpers";
import { Host, appNowMs, integerSetting } from "../../kit/host";
import { MemberBadge } from "../../kit/look";
import * as railLib from "../../kit/rail";
import { Request } from "../../kit/request";
import * as rowsLib from "../../kit/rows";
export const SWEEP = "sweep";
export const MUTED_FOR_MS = 30_000;

/** The bare id of a person or of the id's last part: `discord:12` and `12` are the same person. */
export function bare(id: string) {
  return rsplit(id, ":").next() ?? id;
}

/** A server channel's room id (`discord:<server>:<channel>`), not a DM's. */
export function serverOf(room: string) {
  const parts = splitText(room, ":");
  const value = parts.next();
  if (value == null) return;
  const value1 = parts.next();
  if (value1 == null) return;
  const value2 = parts.next();
  if (value2 == null) return;
  const entry = [value, value1, value2] as const;
  const net = entry[0];
  const server = entry[1];
  const channel = entry[2];
  return net === "discord" && server !== "@me" && !isEmpty(channel) ? `${net}:${server}` : undefined;
}

/** Discord's own wording for who is typing. */
export function sentence(names: string[]) {
  if (names.length === 0) return "";
  if (names.length === 1) {
    const a = names[0];
    return `${a} is typing...`;
  }
  if (names.length === 2) {
    const [a, b] = names;
    return `${a} and ${b} are typing...`;
  }
  if (names.length === 3) {
    const a = names[0];
    const b = names[1];
    const c = names[2];
    return `${a}, ${b}, and ${c} are typing...`;
  }
  return "Several people are typing...";
}
export class Typist {
  room = "";
  person = "";
  name = "";

  /** Seconds left before the person stops counting. */
  left = 0;
}
const host = new Host();
const typing: Typist[] = [];
let openRoom = "";
/** People the account blocked. */
let blocked: string[] = [];
/** room -> (muted, when it was asked). */
let currentMuted: [string, boolean, number][] = [];
/** What each room and server last said, so an unchanged state sends nothing. */
let shownRows: [string, Json][] = [];
let shownTiles: [string, Json][] = [];
function hold() {
  return Math.trunc(Math.min(30, Math.max(3, integerSetting(host, "hold_seconds"))));
}
function ignored(person: string) {
  const one = (id: string) => equal(bare(id), bare(person));
  const configured = host.setting("ignored_people");
  if (configured != null && Array.isArray(configured)) {
    return configured
      .map((item) => asString(item))
      .filter((item) => item != null)
      .some(one);
  }
  if (configured != null && typeof configured === "string") {
    return one(configured);
  }
  return false;
}
function isMuted(room: string) {
  const now = appNowMs();
  const match = currentMuted.find((item) => {
    const r = item[0];
    return r === room;
  });
  if (match != null) {
    const muted = match[1];
    const at = match[2];
    if (Math.max(0, now - at) < MUTED_FOR_MS) return muted;
  }
  let nextMuted;
  const callResult = Request.create("rooms.get", {
    room,
  }).call();
  if (hasField(callResult, "ok")) {
    const value = callResult.ok;
    nextMuted = getField(value, "muted") === true;
  } else {
    nextMuted = false;
  }
  retain(currentMuted, (item) => {
    const r = item[0];
    return r !== room;
  });
  currentMuted.push([room, nextMuted, now]);
  return nextMuted;
}
/** The typists a room shows now, each person once, in the order they began. */
function shownPeople(room: string) {
  if (!host.boolean("include_current_channel") && room === openRoom) return [];
  const blockedOk = host.boolean("include_blocked_users");
  const people: Typist[] = [];
  for (const one of typing.filter((one) => one.room === room)) {
    if (
      !people.some((seen) => seen.person === one.person) &&
      (blockedOk || !blocked.some((b) => equal(bare(b), bare(one.person))))
    ) {
      people.push(one);
    }
  }
  if (people.length !== 0 && !host.boolean("include_muted_channels") && isMuted(room)) return [];
  return people;
}
function getBadge(count: number) {
  const tone = host.string("tone");
  const words = host.string("indicator_mode") === "dots" ? "" : String(count);
  const badge = MemberBadge.create(words, tone);
  if (host.string("indicator_mode") === "avatars") return badge;
  return badge.withIcon(host.string("icon"));
}
function withTooltip(people: Typist[]) {
  const names = people.map((one) => one.name);
  return sentence(names);
}
/** Marks every room with typists and takes the mark off the rest. */
function draw() {
  const rooms: string[] = [];
  for (const one of typing) {
    if (!rooms.includes(one.room)) {
      rooms.push(one.room);
    }
  }
  const rowsNow: [string, Json][] = [];
  const tiles: [string, number, string][] = [];
  for (const room of rooms) {
    const people = shownPeople(room);
    if (people.length === 0) continue;
    let mark = rowsLib.RowMark.room(room).badge(getBadge(people.length));
    if (host.boolean("tooltip")) {
      mark = mark.withTooltip(withTooltip(people));
    }
    rowsNow.push([room, mark.request().payload]);
    const server = host.boolean("server_tiles") ? serverOf(room) : undefined;
    if (server != null) {
      const entry = tiles.find((nextItem) => {
        const s = nextItem[0];
        return equal(s, server);
      });
      if (entry != null) {
        entry[1] += people.length;
      } else {
        tiles.push([server, people.length, withTooltip(people)]);
      }
    }
  }
  for (const [room, payload] of rowsNow) {
    if (
      !shownRows.some((nextItem) => {
        const [r, p] = nextItem;
        return r === room && equal(p, payload);
      })
    ) {
      Request.create("ui.mark_row", clone(payload)).done();
    }
  }
  for (const item of shownRows) {
    const room = item[0];
    if (
      !rowsNow.some((nextItem) => {
        const r = nextItem[0];
        return r === room;
      })
    ) {
      rowsLib.clear(room).done();
    }
  }
  shownRows = rowsNow;
  const tilesNow: [string, Json][] = [];
  for (const item of tiles) {
    const server = item[0];
    const count = item[1];
    const tooltip = item[2];
    let mark = railLib.PlaceMark.server(server).badge(getBadge(count));
    if (host.boolean("tooltip")) {
      mark = mark.withTooltip(tooltip);
    }
    const payload = mark.request().payload;
    if (
      !shownTiles.some((nextItem) => {
        const [s, p] = nextItem;
        return s === server && equal(p, payload);
      })
    ) {
      mark.send();
    }
    tilesNow.push([server, payload]);
  }
  for (const item of shownTiles) {
    const server = item[0];
    if (
      !tilesNow.some((nextItem) => {
        const s = nextItem[0];
        return s === server;
      })
    ) {
      railLib.clear("Server", server).done();
    }
  }
  shownTiles = tilesNow;
}
function typed(room: string, person: string, name: string) {
  if (serverOf(room) == null || person.length === 0 || ignored(person)) return;
  const left = hold();
  const one = typing.find((one) => one.room === room && one.person === person);
  if (one != null) {
    one.left = left;
    if (name.length !== 0) {
      one.name = name;
    }
  } else {
    typing.push(
      Object.assign(new Typist(), {
        room,
        person,
        name: name.length === 0 ? "Someone" : name,
        left,
      }),
    );
  }
  timersAfter(1000, SWEEP);
  draw();
}
function sent(room: string, person: string) {
  const before = typing.length;
  retain(typing, (one) => !(one.room === room && one.person === person));
  if (typing.length !== before) {
    draw();
  }
}
function askBlocked() {
  const answer = host.ask("people.blocked", {}, "blocked");
  if (answer != null) {
    readBlocked(answer);
  }
}
function readBlocked(answer: any) {
  if (hasField(answer, "ok") && Array.isArray(answer.ok)) {
    const list = answer.ok;
    blocked = list.map((one) => asString(getField(one, "id"))).filter((item) => item != null);
  }
}
function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  for (const [tag, answer] of answers.replies) {
    if (tag === "blocked") {
      readBlocked(answer);
    }
  }
  if (answers.touched() || answers.replies.length !== 0) {
    currentMuted = [];
    shownRows = [];
    shownTiles = [];
    rowsLib.clear(undefined).done();
    railLib.clear_list("Server").done();
    draw();
  }
}
function handleEvent(event: Event) {
  const room = event.room ?? "";
  const kind = event.kind;
  if (kind === "room_selected") {
    openRoom = room;
    draw();
  } else if (kind === "typing" && !event.own) {
    const author = event.author ?? "";
    const payload = event.payload;
    const person = asString(getField(payload, "person")) ?? author;
    const name = asString(getField(payload, "name")) ?? "";
    typed(room, person, name);
  } else if (kind === "message_create" && !event.own) {
    const author = event.author ?? "";
    sent(room, author);
  }
}
function handleTimer(tag: string) {
  if (tag !== SWEEP) return;
  for (const one of typing) {
    one.left = Math.max(0, one.left - 1);
  }
  retain(typing, (one) => one.left > 0);
  draw();
  if (typing.length !== 0) {
    timersAfter(1000, SWEEP);
  }
}
register({
  activate() {
    host.load(manifest);
    host.read_all();
    askBlocked();
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
