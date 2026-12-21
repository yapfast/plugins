import { register, type Answer, type Batch, type Event, type Fields, type Json } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs } from "../../kit/host";
import { MemberBadge } from "../../kit/look";
import { Request } from "../../kit/request";
import * as rowsLib from "../../kit/rows";

export const FIRST = 25;
export const BATCH = 5;
export const GAP_MS = 3_000;
export const REFRESH_MS = 60_000;

/** "5m", "3h", "2d", "4mo" or "1y", as the original's timestamp. */
export function ago(now: number, at: number) {
  const diff = h.saturating_sub(now, at);
  const entry = [
    Math.trunc(diff / 60_000),
    Math.trunc(diff / 3_600_000),
    Math.trunc(diff / 86_400_000),
  ] as const;
  const minutes = entry[0];
  const hours = entry[1];
  const days = entry[2];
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
  const body = h.collect(h.split_whitespace(h.as_str(h.get(message, "body")) ?? "")).join(" ");
  if (body.length !== 0) {
    const gif = h.any(h.split(body, " "), (word) => {
      const nextWord = word.toLowerCase();
      return (
        h.starts_with(nextWord, "http") &&
        (h.is_some_and(h.split(nextWord, ["?", "#"]).next(), (url) => h.ends_with(url, ".gif")) ||
          ["tenor.com", "giphy.com", "klipy.com"].some((site) => h.contains(nextWord, site)))
      );
    });
    return gif ? "sent a GIF" : body;
  }
  if (((h.as_u64(h.get(message, "flags")) ?? 0) & 8192) !== 0) return "voice message";
  const files = h.filter(h.as_array(h.get(message, "attachments")), (list) => list.length !== 0);
  if (files != null) {
    const kind = (file: Fields) => {
      const name = (h.as_str(file?.name) ?? h.as_str(file?.filename) ?? "").toLowerCase();
      const ext = h.rsplit(name, ".").next() ?? "";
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
  return h.otherwise(h.as_str(h.get(message, "stickers")[0]?.name), () =>
    h.map(
      h.filter(h.as_array(h.get(message, "stickers")), (s) => s.length !== 0),
      (item) => "sticker",
    ),
  );
}

/** The last message from a message view. */
export function lastOf(message: Json, ownPrefix: boolean) {
  try {
    const text = h.requireValue(said(message));
    const author = h.get(message, "author");
    const own = h.as_bool(author?.own) ?? false;
    const who =
      h.filter(h.as_str(author?.display_name), (n) => !h.is_empty(n)) ?? h.as_str(author?.name) ?? "";
    return Object.assign(new Last(), {
      at: h.as_u64(h.get(message, "at")) ?? 0,
      who: own && ownPrefix ? "You" : who,
      own,
      text,
    });
  } catch (error) {
    return h.propagate(error);
  }
}

export class Last {
  at = 0;
  who = "";
  own = false;
  text = "";
}

export class Peek {
  host = new Host();
  last: Record<string, Last> = Object.create(null);

  /** DMs still to look up, and those marked now. */
  queue: string[] = [];
  marked: string[] = [];
  started = false;

  dms() {
    try {
      const callResult = Request.create("rooms.list", {}).call();
      if (h.has(callResult, "ok") && Array.isArray(callResult.ok)) {
        const list = callResult.ok;
        return h.collect(
          h.filter_map(
            h.filter(h.iter(list), (room) => h.as_bool(h.get(room, "dm")) ?? false),
            (room) => {
              try {
                return [
                  h.requireValue(h.as_str(h.get(room, "id"))),
                  h.as_bool(h.get(room, "muted")) ?? false,
                ];
              } catch (error) {
                return h.propagate(error);
              }
            },
          ),
        );
      } else {
        return [];
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  apply() {
    const now = appNowMs();
    const entry = [
      this.host.boolean("preview"),
      this.host.boolean("time"),
      this.host.boolean("hide_muted"),
    ] as const;
    const preview = entry[0];
    const time = entry[1];
    const hideMuted = entry[2];
    const maxAge = h.parse(this.host.string("max_age")) ?? 0;
    let nowMarked = [];
    for (const item of h.items(this.dms())) {
      const [room, muted] = item;
      const getResult = h.get(this.last, room);
      if (getResult == null) continue;
      const last = getResult;
      if ((hideMuted && muted) || (maxAge > 0 && h.saturating_sub(now, last.at) > maxAge)) continue;
      let mark = rowsLib.RowMark.room(room);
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
    for (const item of h.items(h.take(this.marked, (next) => (this.marked = next)))) {
      const room = item;
      if (!h.contains(nowMarked, room)) {
        rowsLib.clear(room).done();
      }
    }
    this.marked = nowMarked;
  }

  nextBatch() {
    const take = Math.min(BATCH, this.queue.length);
    for (const item of h.collect(h.drain(this.queue, h.range(0, take)))) {
      const room = item;
      const answer = this.host.ask(
        "messages.history",
        {
          room,
          limit: 1,
        },
        `h:${room}`,
      );
      if (answer != null) {
        this.keep(room, answer);
      }
    }
    if (this.queue.length !== 0) {
      h.timers_after(GAP_MS, "batch");
    }
  }

  keep(room: string, answer: Answer) {
    let entry;
    let last;
    if (h.has(answer, "ok") && Array.isArray(answer.ok)) {
      const list = answer.ok;
      if (
        ((entry = h.and_then(h.last(list), (message) => lastOf(message, this.host.boolean("own_prefix")))),
        entry != null) &&
        ((last = entry), true)
      ) {
        h.entry(this.last, room).orInsert(last);
      }
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    if (!this.started) {
      this.started = true;
      if (this.host.boolean("fetch")) {
        this.queue = h.collect(h.map(h.iter(this.dms()), (item) => item[0]).take(FIRST));
        this.nextBatch();
      }
      h.timers_after(REFRESH_MS, "refresh");
    }
    this.apply();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    let changed = answers.touched();
    for (const item of answers.replies) {
      const [tag, answer] = item;
      const room = h.strip_prefix(tag, "h:");
      if (room != null) {
        this.keep(room, answer);
        changed = true;
      }
    }
    if (changed) {
      this.apply();
    }
  }

  handleEvent(event: Event) {
    const filterResult = h.filter(event.room, (room) => room.startsWith("discord:@me:"));
    if (filterResult == null) return;
    const room = filterResult;
    if (event.kind === "message_delete") {
      h.remove(this.last, room);
    } else {
      const messageResult = h.message(event);
      if (messageResult != null) {
        const message = messageResult;
        const view = message ?? null;
        const last = lastOf(view, this.host.boolean("own_prefix"));
        if (last != null) {
          h.insert(this.last, room, last);
        }
      }
    }
    this.apply();
  }

  handleTimer(tag: string) {
    if (tag === "batch") {
      this.nextBatch();
    } else if (tag === "refresh") {
      this.apply();
      h.timers_after(REFRESH_MS, "refresh");
    }
  }
}

const plugin = new Peek();
register({
  activate() {
    plugin.activate();
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
