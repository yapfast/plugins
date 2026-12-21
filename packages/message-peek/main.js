import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as lookLib from "../../kit/look";
import * as requestLib from "../../kit/request";
import * as rowsLib from "../../kit/rows";
export const FIRST = 25;
export const BATCH = 5;
export const GAP_MS = 3_000;
export const REFRESH_MS = 60_000;
export function ago(now, at) {
  let diff = h.saturating_sub(now, at);
  let value1 = [Math.trunc(diff / 60_000), Math.trunc(diff / 3_600_000), Math.trunc(diff / 86_400_000)];
  let minutes = value1[0];
  let hours = value1[1];
  let days = value1[2];
  if (days >= 365) {
    return `${Math.trunc(days / 365)}y`;
  } else {
    if (days >= 30) {
      return `${Math.trunc(days / 30)}mo`;
    } else {
      if (days > 0) {
        return `${days}d`;
      } else {
        if (hours > 0) {
          return `${hours}h`;
        } else {
          return `${Math.max(minutes, 1)}m`;
        }
      }
    }
  }
}
export function plural(n, word) {
  if (h.equal(n, 1)) {
    return `1 ${word}`;
  } else {
    return `${n} ${word}s`;
  }
}
export function said(message) {
  let body = h.collect(h.split_whitespace(h.as_str(message?.["body"]) ?? "")).join(" ");
  if (!h.is_empty(body)) {
    let gif = h.any(h.split(body, " "), (word) => {
      let word2 = word.toLowerCase();
      return (
        h.starts_with(word2, "http") &&
        (h.is_some_and(h.split(word2, ["?", "#"]).next(), (url) => h.ends_with(url, ".gif")) ||
          h.any(h.iter(["tenor.com", "giphy.com", "klipy.com"]), (site) => h.contains(word2, site)))
      );
    });
    return (() => {
      if (gif) {
        return "sent a GIF";
      } else {
        return body;
      }
    })();
  }

  if (!h.equal((h.as_u64(message?.["flags"]) ?? 0) & 8192, 0)) {
    return "voice message";
  }

  let files = h.filter(h.as_array(message?.["attachments"]), (list) => !h.is_empty(list));
  {
    let files4 = files;
    if (files4 != null) {
      let kind = (file) => {
        let name = (h.as_str(file?.["name"]) ?? h.as_str(file?.["filename"]) ?? "").toLowerCase();
        let ext = h.rsplit(name, ".").next() ?? "";
        {
          const value5 = ext;
          if (value5 === "gif") {
            return "GIF";
          } else if (
            value5 === "png" ||
            value5 === "jpg" ||
            value5 === "jpeg" ||
            value5 === "webp" ||
            value5 === "avif" ||
            value5 === "bmp"
          ) {
            return "image";
          } else if (value5 === "mp4" || value5 === "mov" || value5 === "webm" || value5 === "mkv") {
            return "video";
          } else {
            return "file";
          }
        }
      };
      let first = kind(files4[0]);
      let same = h.all(h.iter(files4), (file) => h.equal(kind(file), first));
      return plural(
        h.len(files4),
        (() => {
          if (same) {
            return first;
          } else {
            return "file";
          }
        })(),
      );
    }
  }
  return h.otherwise(h.map(h.as_str(message?.["stickers"][0]?.["name"]), h.to_owned), () =>
    h.map(
      h.filter(h.as_array(message?.["stickers"]), (s) => !h.is_empty(s)),
      (arg6) => "sticker",
    ),
  );
}
export function last_of(message, own_prefix) {
  try {
    let text = h.requireValue(said(message));
    let author = message?.["author"];
    let own = h.as_bool(author?.["own"]) ?? false;
    let who =
      h.filter(h.as_str(author?.["display_name"]), (n) => !h.is_empty(n)) ?? h.as_str(author?.["name"]) ?? "";
    return Object.assign(new Last(), {
      at: h.as_u64(message?.["at"]) ?? 0,
      who: (() => {
        if (own && own_prefix) {
          return "You";
        } else {
          return who;
        }
      })(),
      own: own,
      text: text,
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
  host = new hostLib.Host();
  last = Object.create(null);
  queue = [];
  marked = [];
  started = false;
  $dms() {
    try {
      const value7 = requestLib.Request.new_("rooms.list", {}).$call();
      if (h.has(value7, "ok") && Array.isArray(value7.ok)) {
        let list = value7.ok;
        return h.collect(
          h.filter_map(
            h.filter(h.iter(list), (room) => h.as_bool(room?.["dm"]) ?? false),
            (room) => {
              try {
                return [h.requireValue(h.as_str(room?.["id"])), h.as_bool(room?.["muted"]) ?? false];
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
  $apply() {
    let now = hostLib.now_ms();
    let value8 = [this.host.boolean("preview"), this.host.boolean("time"), this.host.boolean("hide_muted")];
    let preview = value8[0];
    let time = value8[1];
    let hide_muted = value8[2];
    let max_age = h.parse(this.host.string("max_age")) ?? 0;
    let now_marked = [];
    for (const item9 of h.items(this.$dms())) {
      let room = item9[0];
      let muted = item9[1];
      let value10 = h.get(this.last, room);
      if (!(value10 != null)) {
        continue;
      }
      let last = value10;
      if ((hide_muted && muted) || (max_age > 0 && h.saturating_sub(now, last.at) > max_age)) {
        continue;
      }

      let mark = rowsLib.RowMark.room(room);
      if (preview) {
        mark = mark.$line(`${last.who}: ${last.text}`);
      }

      if (time) {
        mark = mark.$badge(lookLib.MemberBadge.new_(ago(now, last.at), "muted").$look("Plain"));
      }

      if (mark.$send()) {
        now_marked = h.append(now_marked, room);
      }
    }
    for (const item11 of h.items(h.take(this.marked, (next) => (this.marked = next)))) {
      let room = item11;
      if (!h.contains(now_marked, room)) {
        rowsLib.clear(room).$done();
      }
    }
    this.marked = now_marked;
  }
  $next_batch() {
    let take = Math.min(BATCH, h.len(this.queue));
    for (const item12 of h.items(h.collect(h.drain(this.queue, h.range(0, take))))) {
      let room = item12;
      {
        let answer = this.host.ask("messages.history", { room: room, limit: 1 }, `h:${room}`);
        if (answer != null) {
          this.$keep(room, answer);
        }
      }
    }
    if (!h.is_empty(this.queue)) {
      h.timers_after(GAP_MS, "batch");
    }
  }
  $keep(room, answer) {
    let value14;
    let list;
    let value15;
    let last;
    if (
      ((value14 = answer), h.has(value14, "ok") && Array.isArray(value14.ok)) &&
      ((list = value14.ok), true) &&
      ((value15 = h.and_then(h.last(list), (message) => last_of(message, this.host.boolean("own_prefix")))),
      value15 != null) &&
      ((last = value15), true)
    ) {
      h.entry(this.last, room).$or_insert(last);
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    if (!this.started) {
      this.started = true;
      if (this.host.boolean("fetch")) {
        this.queue = h.collect(
          h
            .map(h.iter(this.$dms()), (arg16) => {
              let room = arg16[0];
              return room;
            })
            .take(FIRST),
        );
        this.$next_batch();
      }

      h.timers_after(REFRESH_MS, "refresh");
    }

    this.$apply();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let changed = answers.touched();
    for (const item17 of h.items(answers.replies)) {
      let tag = item17[0];
      let answer = item17[1];
      {
        let room = h.strip_prefix(tag, "h:");
        if (room != null) {
          this.$keep(room, answer);
          changed = true;
        }
      }
    }
    if (changed) {
      this.$apply();
    }
  }
  $event(_ctx, event) {
    let value19 = h.map(
      h.filter(event.room, (room) => h.starts_with(room, "discord:@me:")),
      h.to_owned,
    );
    if (!(value19 != null)) {
      return undefined;
    }
    let room = value19;
    if (h.equal(h.to_string(event.kind), "message_delete")) {
      h.remove(this.last, room);
    } else {
      let value20;
      let message;
      if (((value20 = h.message(event)), value20 != null) && ((message = value20), true)) {
        let view = message ?? null;
        {
          let last = last_of(view, this.host.boolean("own_prefix"));
          if (last != null) {
            h.insert(this.last, room, last);
          }
        }
      }
    }

    this.$apply();
    return undefined;
  }
  $timer(_ctx, tag) {
    {
      const value22 = tag;
      if (value22 === "batch") {
        this.$next_batch();
      } else if (value22 === "refresh") {
        this.$apply();
        h.timers_after(REFRESH_MS, "refresh");
      } else {
      }
    }
    return undefined;
  }
}
const plugin = new Peek();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
