import { civilFromDays, twoDigits } from "../../kit/calendar";
import { ensureOwn } from "../../kit/collections";
import {
  register,
  type Answer,
  type Batch,
  type Command,
  type Event,
  type Fields,
  type Json,
} from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  asArray,
  asInteger,
  asString,
  send as callHost,
  clone,
  equal,
  isFailure,
  getField,
  hasField,
  isEmpty,
  modulo as remEuclid,
  filterInPlace,
} from "../../kit/helpers";
import { Host, getStored, integerSetting, putStored } from "../../kit/host";
import * as uiLib from "../../kit/ui";
export const CHANNELS = 12;

/** What changed between two states of the same call: (kind, who, what, was it you). */
export function changes(before: Call, after: Call) {
  const out = [];
  const name = (
    p: {
      name: string;
    },
    id: string,
  ) => {
    if (p.name.length === 0) return id;
    return p.name;
  };
  if (!equal(before.room, after.room)) {
    if (after.room != null) {
      out.push(["Join", "You", "Joined the channel", true]);
      for (const [id, p] of Object.entries(after.people).filter(([, p]) => !p.own)) {
        out.push(["Join", name(p, id), "Was already in the channel", false]);
      }
    }
    return out;
  }
  for (const [id, p] of Object.entries(after.people)) {
    const who = name(p, id);
    const was = getField(before.people, id);
    if (was == null) {
      out.push(["Join", who, "Joined the channel", p.own]);
    } else {
      for (const [kind, now, then, on, off] of [
        ["Mute", p.muted, was.muted, "Muted", "Unmuted"],
        ["Mute", p.deafened, was.deafened, "Deafened", "Undeafened"],
        ["Server", p.server_muted, was.server_muted, "Server muted", "Server unmuted"],
        ["Camera", p.video, was.video, "Turned on camera", "Turned off camera"],
        ["Stream", p.streaming, was.streaming, "Started screensharing", "Stopped screensharing"],
      ]) {
        if (!equal(now, then)) {
          out.push([kind, who, now ? on : off, p.own]);
        }
      }
    }
  }
  for (const [id, p] of Object.entries(before.people)) {
    if (!Object.hasOwn(after.people, id)) {
      out.push(["Join", name(p, id), "Left the channel", p.own]);
    }
  }
  return out;
}

/** Discord's compact time, `3:56 AM`, for a Unix time in milliseconds, `offset` minutes east of UTC. */
export function clock(ms: number, offset: number) {
  const secs = Math.trunc(Math.trunc(ms / 1000)) + offset * 60;
  const day = remEuclid(secs, 86_400);
  const [hour, minute] = [Math.trunc(day / 3600), Math.trunc((day % 3600) / 60)] as const;
  return `${hour % 12 === 0 ? 12 : hour % 12}:${twoDigits(minute)} ${hour < 12 ? "AM" : "PM"}`;
}

/** The picture that goes with what an entry says, as Yapfast's own icons: arrows for joins and leaves, a slashed microphone or speaker, a camera, a screen. */
export function eventIcon(what: string) {
  const nextWhat = what.toLowerCase();
  if (nextWhat.startsWith("left")) return "chevron-left";
  if (nextWhat.includes("deafen")) return "volume-off";
  if (nextWhat.includes("mute")) return "mic-off";
  if (nextWhat.includes("camera")) return "image";
  if (nextWhat.includes("screenshar")) return "eye";
  return "chevron-right";
}

/** How far into the call an entry is, as the original words it (`formatElapsedTime`): `start of call`, `12m into the call`, `1h 2m into the call`. */
export function elapsed(start: number, at: number) {
  const value = at < start ? undefined : at - start;
  if (value == null) return;
  const minutes = Math.trunc(value / 60_000);
  return (() => {
    const entry = [Math.trunc(minutes / 60), minutes % 60] as const;
    if (entry[0] === 0 && entry[1] === 0) return "start of call";
    if (entry[0] === 0) {
      const m = entry[1];
      return `${m}m into the call`;
    } else {
      const [h10, m] = entry;
      return `${h10}h ${m}m into the call`;
    }
  })();
}

/** The date over a day's entries, as the original's separators write it (JavaScript's `toDateString`): `Mon Nov 23 2026`. */
export function date(ms: number, offset: number) {
  const days = Math.floor((Math.trunc(Math.trunc(ms / 1000)) + offset * 60) / 86_400);
  const [year, month, day] = civilFromDays(days);
  const DAYS = ["Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed"];
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${DAYS[Math.trunc(remEuclid(days, 7))]} ${MONTHS[Math.trunc(month - 1)]} ${twoDigits(day)} ${year}`;
}
export class Person {
  name = "";
  muted = false;
  deafened = false;
  server_muted = false;
  video = false;
  streaming = false;
  own = false;
}
export class Call {
  room: string | undefined = undefined;
  name = "";
  people: Record<string, Person> = Object.create(null);
  static read(value: Json) {
    const flag = (p: Fields, k: string) => p[k] === true;
    const people = Object.fromEntries(
      (asArray(getField(value, "people")) ?? [])
        .map((p) => {
          const id = asString(p?.id);
          if (id == null) return;
          return [
            id,
            Object.assign(new Person(), {
              name: asString(p?.name) ?? "",
              muted: flag(p, "muted"),
              deafened: flag(p, "deafened"),
              server_muted: flag(p, "server_muted"),
              video: flag(p, "video"),
              streaming: flag(p, "streaming"),
              own: flag(p, "own"),
            }),
          ];
        })
        .filter((item) => item != null),
    );
    return Object.assign(new Call(), {
      room: asString(getField(value, "room")),
      name: asString(getField(value, "name")) ?? "",
      people,
    });
  }
}
const host = new Host();
let currentCall = new Call();
/** The channel whose log the dialog shows, for its Clear logs. */
let shown: string | undefined = undefined;
/** The people you blocked, for Ignore Blocked Users. */
let blocked: string[] = [];
/** Minutes east of UTC for the times shown: the system's, as Yapfast tells it (`utc_offset_minutes` in its `app` answers), unless the person set their own. */
function offsetMinutes() {
  if (host.boolean("system_time")) {
    for (const method of ["app.locale", "app.version"] as const) {
      const response = callHost(method);
      if (!isFailure(response) && hasField(response, "ok")) {
        const minutes = asInteger(getField(response.ok, "utc_offset_minutes"));
        if (minutes != null) return minutes;
      }
    }
  }
  return integerSetting(host, "offset") * 60;
}
function wanted(kind: string, own: boolean) {
  if (own && !host.boolean("self")) return false;
  return host.boolean(
    (() => {
      if (kind === "Join") return "joins";
      if (kind === "Mute") return "mutes";
      if (kind === "Server") return "server";
      if (kind === "Camera") return "camera";
      return "stream";
    })(),
  );
}
/** Reads who you blocked, when Ignore Blocked Users is on. */
function readBlocked() {
  if (!host.boolean("ignore_blocked")) return;
  const answer = host.ask("people.blocked", {}, "blocked");
  if (answer != null) {
    handleReply("blocked", answer);
  }
}
function handleReply(tag: string, answer: Answer) {
  const entry = [tag, answer] as const;
  if (entry[0] === "blocked" && hasField(entry[1], "ok") && Array.isArray(entry[1].ok)) {
    const people = entry[1].ok;
    blocked = [
      ...new Set(people.map((person) => asString(getField(person, "id"))).filter((value) => value != null)),
    ];
    currentCall = seen(currentCall);
  }
}
/** The call as the log sees it: without the people you blocked when Ignore Blocked Users is on, so their joins and changes aren't logged. */
function seen(call: Call) {
  if (host.boolean("ignore_blocked")) {
    filterInPlace(call.people, (id, person) => person.own || !blocked.includes(id));
  }
  return call;
}
/** The settings page: the original's settings, then the port's own. */
function drawPage() {
  const form = (keys: string[]) => uiLib.row([uiLib.settingsForm(keys)]);
  const rows = uiLib.group("Logging", [
    form(["joins", "server", "camera", "stream", "ignore_blocked", "system_time", "offset"]),
  ]);
  rows.push(...uiLib.group("Added in this port", [form(["mutes", "self", "most"])]));
  uiLib.setSlot("settings.page", uiLib.tree(rows));
}
function getLogs() {
  return getStored(host, "logs") ?? Object.create(null);
}
/** The original's log: "<channel> logs", each entry a row with the person and what they did, the time at its end, a date over each day, and Clear logs at the bottom. */
function show(room: string | undefined) {
  const logs = getLogs();
  const nextRoom = room ?? getStored(host, "last");
  const log = nextRoom == null ? undefined : getField(logs, nextRoom);
  if (log == null || nextRoom == null)
    return {
      notice: {
        text: "Nothing logged yet: join a voice channel first",
      },
    };
  const name = log[0];
  const entries = log[1].map((data: Fields) => ({
    variant: data.length === 3 ? "Full" : "Line",
    data,
  }));
  shown = nextRoom;
  const offset = offsetMinutes();
  const SHOWN = 70;
  const tree = [uiLib.row([uiLib.title(`${name} logs`)])];
  if (entries.length > SHOWN) {
    tree.push(uiLib.row([uiLib.muted(`The newest ${SHOWN} of ${entries.length} entries`)]));
  }
  if (isEmpty(entries)) {
    tree.push(uiLib.row([uiLib.emptyState("", "No logs to display.", "")]));
  }
  let day = "";
  let start = undefined;
  for (const item of entries.slice(0, Math.max(0, entries.length - SHOWN))) {
    if (item?.variant === "Full") {
      const at = item.data[0];
      const who = item.data[1];
      const what = item.data[2];
      if (who === "You" && what === "Joined the channel") {
        start = at;
      }
    }
  }
  for (const entry of entries.slice(Math.max(0, entries.length - SHOWN), undefined)) {
    const at = Entry.at(entry);
    const today = date(at, offset);
    if (today !== day) {
      tree.push(uiLib.row([uiLib.caption(today)]));
      day = today;
    }
    const result = (() => {
      if (entry?.variant === "Full") {
        const who = entry.data[1];
        const what = entry.data[2];
        return [who, what];
      }
      if (entry?.variant === "Line") {
        const line = entry.data[1];
        return [line, ""];
      }
    })();
    if (!result) continue;
    const [who, what] = result;
    if (who === "You" && what === "Joined the channel") {
      start = at;
    }
    const stamp = uiLib.text(clock(at, offset));
    let time;
    const into = start == null ? undefined : elapsed(start, at);
    if (into != null) {
      time = uiLib.atEnd(
        uiLib.grid(1, [uiLib.atEnd(clone(stamp)), uiLib.atEnd(uiLib.small(uiLib.muted(into)))]),
      );
    } else {
      time = uiLib.atEnd(stamp);
    }
    const icon = uiLib.glyph(eventIcon(what), "muted");
    const line = uiLib.listRow("", who, what, true, [time, icon]);
    line.width = 32;
    line.small = true;
    tree.push(uiLib.row([line]));
  }
  tree.push(uiLib.endButtons([uiLib.danger("clear", "Clear logs")]));
  uiLib.dialog(uiLib.tree(tree));
  return "none";
}
/** Clear logs: forgets the shown channel's log. */
function clear() {
  const copy = shown;
  if (copy == null) return;
  const logs = getLogs();
  const log = getField(logs, copy);
  if (log != null) {
    log[1] = [];
    putStored(host, "logs", logs);
  }
  show(copy);
}
function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
  if (answers.settings.some((key) => key === "ignore_blocked")) {
    readBlocked();
  }
}
function handleEvent(event: Event) {
  if (event.kind !== "voice_state") return;
  const after = seen(Call.read(event.payload));
  if ((after.room != null) !== (currentCall.room != null)) {
    if (after.room != null) {
      uiLib.setSlot(
        "call.actions",
        uiLib.tree([uiLib.row([uiLib.iconButton("logs", "file", "Voice channel logs")])]),
      );
    } else {
      uiLib.clearSlot("call.actions");
    }
  }
  const found = changes(currentCall, after);
  currentCall = after;
  const room = currentCall.room;
  if (room == null) return;
  const lines = found.filter(([kind, , , own]) => wanted(kind, own));
  if (lines.length === 0) return;
  const logs = getLogs();
  const most = Math.trunc(Math.max(integerSetting(host, "most"), 20));
  const at = event.at;
  const entry = ensureOwn(logs, room, (): [string, [number, string, string][]] => [currentCall.name, []]);
  entry[0] = currentCall.name;
  for (const [, who, what] of lines) entry[1].push([at, who, what]);
  const over = Math.max(0, entry[1].length - most);
  entry[1].splice(0, over);
  while (Object.keys(logs).length > CHANNELS) {
    let oldest: string | undefined;
    let earliest = Infinity;
    for (const room of Object.keys(logs)) {
      const last = logs[room][1].at(-1)?.[0] ?? 0;
      if (last < earliest) {
        oldest = room;
        earliest = last;
      }
    }
    if (oldest != null && oldest !== room) {
      delete logs[oldest];
    } else {
      break;
    }
  }
  putStored(host, "logs", logs);
  putStored(host, "last", room);
}
export class Entry {
  static at(kind: any) {
    if (kind?.variant === "Full" || kind?.variant === "Line") {
      return kind.data[0];
    }
  }
}
register({
  activate() {
    host.load(manifest);
    readBlocked();
  },
  command(command: Command) {
    if (command.name === "vclog-clear") {
      putStored(host, "logs", Object.create(null));
      return {
        notice: {
          text: "Voice logs cleared",
        },
      };
    }
    const room = currentCall.room;
    return show(room);
  },
  input(input: Input) {
    if (input.kind === "widget" && input.slot === "dialog" && input.id === "clear") {
      clear();
    } else if (input.kind === "widget" && input.slot === "call.actions" && input.id === "logs") {
      const room = currentCall.room;
      const showResult = show(room);
      if (typeof showResult === "object" && "notice" in showResult) {
        const text = showResult.notice.text;
        uiLib.toast(text);
      }
    } else if (input.kind === "widget" && input.slot === "settings.page" && input.id === "#opened") {
      drawPage();
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      shown = undefined;
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
