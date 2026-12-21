import { post, register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { as_array as asArray, as_str as asString, equal, rotate_left as rotateLeft } from "../../kit/helpers";
import { Clock, Host } from "../../kit/host";
import { MemberBadge } from "../../kit/look";
import { RowMark } from "../../kit/rows";
import { room_parts as roomParts } from "../../kit/text";
import * as ui from "../../kit/ui";

export const MOST_PER_TICK = 500;
export const MOST_TRACKED = 3500;

/** A time as the original writes it. `stopwatch` is Vencord's and Equicord's `30:23:00:42` (BetterDiscord's `HH:mm:ss`), `human` `30d 23h 0m 42s`. Without `seconds` the time stops at the minute. */
export function format(ms: number, style: string, seconds: boolean) {
  const days = Math.trunc(ms / 86400000);
  const hours = Math.trunc(ms / 3600000) % 24;
  const minutes = Math.trunc(ms / 60000) % 60;
  const human = style === "human";
  const parts: string[] = [];
  const unit = (amount: number, suffix: string) =>
    human ? `${amount}${suffix}` : String(amount).padStart(2, "0");
  if (days) parts.push(human ? `${days}d` : String(days));
  if (hours || days || !seconds) parts.push(unit(hours, "h"));
  if (minutes || parts.length || !human || !seconds) parts.push(unit(minutes, "m"));
  if (seconds) parts.push(unit(Math.trunc(ms / 1000) % 60, "s"));
  return parts.join(human ? " " : ":");
}

type Seen = { since: number; key: string };

const host = new Host();

const clock = new Clock();
/** Everyone timed, by voice channel and person, as the sidebar names them. */
const currentSeen = new Map<string, Seen>();
let ticking = false;
/** Where the next tick starts when more rows changed than it may mark. */
let cursor = 0;
/** Rows to take the badge from, waiting for a tick with calls to spare. */
const gone: [string, string][] = [];

function interval() {
  if (host.boolean("show_seconds")) return 1000;
  return 5000;
}

function arm() {
  if (currentSeen.size) {
    post("timers.cancel", {
      tag: "tick",
    });
    post("timers.every", {
      interval_ms: interval(),
      tag: "tick",
    });
    ticking = true;
  } else if (ticking) {
    post("timers.cancel", {
      tag: "tick",
    });
    ticking = false;
  }
}
/** The badge of a time, and the words that tell whether it changed. */
function makeBadge(since: number, now: number) {
  const time = format(Math.max(0, now - since), host.string("format"), host.boolean("show_seconds"));
  if (host.boolean("show_without_hover"))
    return [MemberBadge.create(time, "muted").withLook("Plain"), time] as const;
  return [MemberBadge.create("", "muted").withIcon("clock").withTooltip(time), `clock:${time}`] as const;
}
/** Puts the person's badge on their row when its words are not what is there. */
function mark(room: string, person: string, now: number) {
  const seen = currentSeen.get(`${room},${person}`);
  if (seen == null) return false;
  const [badge, key] = makeBadge(seen.since, now);
  if (equal(seen.key, key)) return false;
  RowMark.person(room, person).badge(badge).send();
  seen.key = key;
  return true;
}
/** Someone is in a server's voice channel from `at` (kept if already there). */
function came(room: string, person: string, at: number) {
  const server = roomParts(room)?.[0];
  if (!person || !server || server === "@me") return;
  const key = `${room},${person}`;
  if (!currentSeen.has(key)) {
    if (currentSeen.size >= MOST_TRACKED) return;
    currentSeen.set(key, { since: at, key: "" });
  }
  if (!ticking) {
    arm();
  }
}
/** Someone left: their time and their badge go. */
function went(room: string, person: string) {
  if (currentSeen.delete(`${room},${person}`)) {
    gone.push([room, person]);
    if (!currentSeen.size) {
      arm();
    }
  }
}
/** Takes badges away and marks the rows whose words changed, at most [`MOST_PER_TICK`] calls in all. */
function tick(now: number) {
  let sent = 0;
  while (sent < MOST_PER_TICK) {
    const last = gone.pop();
    if (last == null) break;
    const [room, person] = last;
    if (!currentSeen.has(`${room},${person}`)) {
      RowMark.person(room, person).send();
      sent += 1;
    }
  }
  const keys = [...currentSeen.keys()].map((key) => key.split(","));
  keys.sort();
  if (keys.length === 0) return;
  const start = cursor % keys.length;
  rotateLeft(keys, start);
  let at = 0;
  for (const [room, person] of keys) {
    if (sent >= MOST_PER_TICK) break;
    at += 1;
    if (mark(room, person, now)) {
      sent += 1;
    }
  }
  cursor = sent >= MOST_PER_TICK ? start + at : 0;
}
/** Everyone in the sidebar's voice channels at the start counts from now, as the original counts from when it first sees them. */
function withRooms(list: Json[]) {
  const now = clock.read();
  for (const room of list) {
    if (!room || typeof room !== "object" || Array.isArray(room)) continue;
    const id = asString(room?.id) ?? "";
    for (const person of asArray(room?.voice) ?? []) {
      if (person?.own === true) continue;
      const who = asString(person?.id);
      if (who != null) {
        came(id, who, now);
      }
    }
  }
}

function page() {
  const form = (keys: string[]) => ui.row([ui.settings_form(keys)]);
  const rows = ui.group("Format", [form(["format", "show_seconds"])]);
  rows.push(...ui.group("Everyone in a voice channel", [form(["show_without_hover"])]));
  ui.set_slot("settings.page", ui.tree(rows));
}

function handleReply(tag: string, answer: Answer) {
  if (tag === "rooms" && answer !== "unsupported" && "ok" in answer && Array.isArray(answer.ok)) {
    const list = answer.ok;
    withRooms(list);
    const now = clock.read();
    tick(now);
  }
}

function handleResults(batch: Batch) {
  const answers = host.absorb(batch);
  const touched = answers.touched();
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
  if (touched) {
    for (const seen of currentSeen.values()) {
      seen.key = "";
    }
    arm();
    const now = clock.read();
    tick(now);
  }
}

function handleTimer(tag: string) {
  if (tag === "tick") {
    const now = clock.read();
    tick(now);
  }
}

function handleEvent({ at, kind, own, payload }: Event) {
  clock.see(at);
  if (own || (kind !== "voice_join" && kind !== "voice_leave") || !("person" in payload)) return;
  if (kind === "voice_join") came(payload.room, payload.person, at);
  else went(payload.room, payload.person);
  tick(at);
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
    const answer = host.ask("rooms.list", {}, "rooms");
    if (answer != null) {
      handleReply("rooms", answer);
    }
  },
  input(input: Input) {
    if (input.kind === "widget") {
      const { slot, id } = input;
      if (slot === "settings.page" && id === "#opened") {
        page();
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
