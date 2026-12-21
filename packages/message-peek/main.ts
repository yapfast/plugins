import {
  call,
  register,
  type Answer,
  type Batch,
  type Event,
  type Fields,
  type Json,
  post,
} from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_array as asArray,
  as_bool as asBoolean,
  as_str as asString,
  as_u64 as asUnsigned,
  filter as filterValue,
  get as getField,
  has as hasField,
  is_some_and as matchesValue,
  map as mapValue,
  parse as parseInteger,
  split as splitText,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { Host, appNowMs } from "../../kit/host";
import { MemberBadge } from "../../kit/look";
import { RowMark, clear } from "../../kit/rows";

export const FIRST = 25;
export const BATCH = 5;
export const GAP_MS = 3_000;
export const REFRESH_MS = 60_000;

/** "5m", "3h", "2d", "4mo" or "1y", as the original's timestamp. */
export function ago(now: number, at: number) {
  const diff = Math.max(0, now - at);
  const [minutes, hours, days] = [
    Math.trunc(diff / 60_000),
    Math.trunc(diff / 3_600_000),
    Math.trunc(diff / 86_400_000),
  ] as const;
  if (days >= 365) return `${Math.trunc(days / 365)}y`;
  if (days >= 30) return `${Math.trunc(days / 30)}mo`;
  if (days > 0) return `${days}d`;
  if (hours > 0) return `${hours}h`;
  return `${Math.max(minutes, 1)}m`;
}

export function plural(n: number, word: string) {
  if (n === 1) return `1 ${word}`;
  return `${n} ${word}s`;
}

/** What a message says for the preview: its words, or what it carries. */
export function said(message: Json) {
  const body: string = (asString(getField(message, "body")) ?? "").split(/\s+/u).filter(Boolean).join(" ");
  if (body.length !== 0) {
    const gif = body.split(" ").some((word) => {
      const nextWord = word.toLowerCase();
      return (
        nextWord.startsWith("http") &&
        (matchesValue(splitText(nextWord, ["?", "#"]).next(), (url) => url.endsWith(".gif")) ||
          ["tenor.com", "giphy.com", "klipy.com"].some((site) => nextWord.includes(site)))
      );
    });
    return gif ? "sent a GIF" : body;
  }
  if (((asUnsigned(getField(message, "flags")) ?? 0) & 8192) !== 0) return "voice message";
  const files = filterValue(asArray(getField(message, "attachments")), (list) => list.length !== 0);
  if (files != null) {
    const kind = (file: Fields) => {
      const name = (asString(file?.name) ?? asString(file?.filename) ?? "").toLowerCase();
      const ext = name.slice(name.lastIndexOf(".") + 1);
      if (ext === "gif") return "GIF";
      if (
        ext === "png" ||
        ext === "jpg" ||
        ext === "jpeg" ||
        ext === "webp" ||
        ext === "avif" ||
        ext === "bmp"
      )
        return "image";
      if (ext === "mp4" || ext === "mov" || ext === "webm" || ext === "mkv") return "video";
      return "file";
    };
    const first = kind(files[0]);
    const same = files.every((file) => kind(file) === first);
    return plural(files.length, same ? first : "file");
  }
  return (
    asString(getField(message, "stickers")[0]?.name) ??
    mapValue(
      filterValue(asArray(getField(message, "stickers")), (s) => s.length !== 0),
      (item) => "sticker",
    )
  );
}

/** The last message from a message view. */
export function lastOf(message: Json, ownPrefix: boolean) {
  const text = said(message);
  if (text == null) return;
  const author = getField(message, "author");
  const own = asBoolean(author?.own) ?? false;
  const who = (asString(author?.display_name) || undefined) ?? asString(author?.name) ?? "";
  return {
    at: asUnsigned(getField(message, "at")) ?? 0,
    who: own && ownPrefix ? "You" : who,
    own,
    text,
  } satisfies Last;
}

export interface Last {
  at: number;
  who: string;
  own: boolean;
  text: string;
}

const host = new Host();
const currentLast: Record<string, Last> = Object.create(null);

/** DMs still to look up, and those marked now. */
let queue: string[] = [];
let marked: string[] = [];
let started = false;

function dms(): [string, boolean][] {
  const answer = call("rooms.list", {});
  if (answer === "unsupported" || !("ok" in answer) || !Array.isArray(answer.ok)) return [];
  return answer.ok
    .filter((room) => room.dm && typeof room.id === "string")
    .map((room) => [room.id, !!room.muted]);
}

function apply() {
  const now = appNowMs();
  const [preview, time, hideMuted] = [
    host.boolean("preview"),
    host.boolean("time"),
    host.boolean("hide_muted"),
  ] as const;
  const maxAge = parseInteger(host.string("max_age")) ?? 0;
  const nowMarked = [];
  for (const [room, muted] of dms()) {
    const last = currentLast[room];
    if (last == null) continue;
    if ((hideMuted && muted) || (maxAge > 0 && Math.max(0, now - last.at) > maxAge)) continue;
    let mark = RowMark.room(room);
    if (preview) {
      mark = mark.withLine(`${last.who}: ${last.text}`);
    }
    if (time) {
      mark = mark.badge(MemberBadge.create(ago(now, last.at), "muted").withLook("Plain"));
    }
    if (mark.send()) {
      nowMarked.push(room);
    }
  }
  for (const room of marked) {
    if (!nowMarked.includes(room)) {
      clear(room).done();
    }
  }
  marked = nowMarked;
}

function nextBatch() {
  const take = Math.min(BATCH, queue.length);
  for (const room of queue.splice(0, take)) {
    const answer = host.ask(
      "messages.history",
      {
        room,
        limit: 1,
      },
      `h:${room}`,
    );
    if (answer != null) {
      keep(room, answer);
    }
  }
  if (queue.length !== 0) {
    post("timers.after", {
      tag: "batch",
      interval_ms: GAP_MS,
    });
  }
}

function keep(room: string, answer: Answer) {
  if (!hasField(answer, "ok") || !Array.isArray(answer.ok)) return;
  const message = answer.ok.at(-1);
  if (!message) return;
  const last = lastOf(message, host.boolean("own_prefix"));
  if (last && !Object.hasOwn(currentLast, room)) currentLast[room] = last;
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  let changed = answers.touched();
  for (const [tag, answer] of answers.replies) {
    const room = stripPrefix(tag, "h:");
    if (room != null) {
      keep(room, answer);
      changed = true;
    }
  }
  if (changed) {
    apply();
  }
}

function handleEvent(event: Event) {
  const selectedRoom = filterValue(event.room, (room) => room.startsWith("discord:@me:"));
  if (selectedRoom == null) return;
  const room = selectedRoom;
  if (event.kind === "message_delete") {
    delete currentLast[room];
  } else {
    const message = "author" in event.payload ? event.payload : undefined;
    if (message != null) {
      const view = message ?? null;
      const last = lastOf(view, host.boolean("own_prefix"));
      if (last != null) {
        currentLast[room] = last;
      }
    }
  }
  apply();
}

function handleTimer(tag: string) {
  if (tag === "batch") {
    nextBatch();
  } else if (tag === "refresh") {
    apply();
    post("timers.after", {
      tag: "refresh",
      interval_ms: REFRESH_MS,
    });
  }
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
    if (!started) {
      started = true;
      if (host.boolean("fetch")) {
        queue = dms()
          .slice(0, FIRST)
          .map(([id]) => id);
        nextBatch();
      }
      post("timers.after", {
        tag: "refresh",
        interval_ms: REFRESH_MS,
      });
    }
    apply();
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
