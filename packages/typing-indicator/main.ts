import { register, type Batch, type Event, type Json } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, integerSetting } from "../../kit/host";
import { MemberBadge } from "../../kit/look";
import * as railLib from "../../kit/rail";
import { Request } from "../../kit/request";
import * as rowsLib from "../../kit/rows";

export const SWEEP = "sweep";
export const MUTED_FOR_MS = 30_000;

/** The bare id of a person or of the id's last part: `discord:12` and `12` are the same person. */
export function bare(id: string) {
  return h.rsplit(id, ":").next() ?? id;
}

/** A server channel's room id (`discord:<server>:<channel>`), not a DM's. */
export function serverOf(room: string) {
  try {
    const parts = h.split(room, ":");
    const entry = [
      h.requireValue(parts.next()),
      h.requireValue(parts.next()),
      h.requireValue(parts.next()),
    ] as const;
    const net = entry[0];
    const server = entry[1];
    const channel = entry[2];
    return net === "discord" && server !== "@me" && !h.is_empty(channel) ? `${net}:${server}` : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}

/** Discord's own wording for who is typing. */
export function sentence(names: string[]) {
  if (names.length === 0) return "";
  if (names.length === 1) {
    const a = names[0];
    return `${a} is typing...`;
  } else if (names.length === 2) {
    const [a, b] = names;
    return `${a} and ${b} are typing...`;
  } else if (names.length === 3) {
    const a = names[0];
    const b = names[1];
    const c = names[2];
    return `${a}, ${b}, and ${c} are typing...`;
  } else {
    return "Several people are typing...";
  }
}

export class Typist {
  room = "";
  person = "";
  name = "";

  /** Seconds left before the person stops counting. */
  left = 0;
}

export class TypingIndicator {
  host = new Host();
  typing: Typist[] = [];
  open = "";

  /** People the account blocked. */
  blocked: string[] = [];

  /** room -> (muted, when it was asked). */
  muted: [string, boolean, number][] = [];

  /** What each room and server last said, so an unchanged state sends nothing. */
  shown_rows: [string, Json][] = [];
  shown_tiles: [string, Json][] = [];

  hold() {
    return Math.trunc(h.clamp(integerSetting(this.host, "hold_seconds"), 3, 30));
  }

  ignored(person: string) {
    const one = (id: string) => h.equal(bare(id), bare(person));
    const settingResult = this.host.setting("ignored_people");
    if (settingResult != null && Array.isArray(settingResult)) {
      const list = settingResult;
      return h.any(h.filter_map(h.iter(list), h.as_str), one);
    } else if (settingResult != null && typeof settingResult === "string") {
      const id = settingResult;
      return one(id);
    } else {
      return false;
    }
  }

  isMuted(room: string) {
    const now = appNowMs();
    const findResult = this.muted.find((item) => {
      const r = item[0];
      return r === room;
    });
    if (findResult != null) {
      const muted = findResult[1];
      const at = findResult[2];
      if (h.saturating_sub(now, at) < MUTED_FOR_MS) return muted;
    }
    let nextMuted;
    const callResult = Request.create("rooms.get", {
      room,
    }).call();
    if (h.has(callResult, "ok")) {
      const value = callResult.ok;
      nextMuted = h.as_bool(h.get(value, "muted")) ?? false;
    } else {
      nextMuted = false;
    }
    h.retain(this.muted, (item) => {
      const r = item[0];
      return r !== room;
    });
    this.muted.push([room, nextMuted, now]);
    return nextMuted;
  }

  /** The typists a room shows now, each person once, in the order they began. */
  shownPeople(room: string) {
    if (!this.host.boolean("include_current_channel") && room === this.open) return [];
    const blockedOk = this.host.boolean("include_blocked_users");
    let people = [];
    for (const item of h.items(h.filter(h.iter(this.typing), (one) => one.room === room))) {
      const one = item;
      if (
        !h.any(h.iter(people), (seen) => h.equal(seen.person, one.person)) &&
        (blockedOk || !this.blocked.some((b) => h.equal(bare(b), bare(one.person))))
      ) {
        people = h.append(people, h.clone(one));
      }
    }
    if (!h.is_empty(people) && !this.host.boolean("include_muted_channels") && this.isMuted(room)) return [];
    return people;
  }

  badge(count: number) {
    const tone = this.host.string("tone");
    const words = this.host.string("indicator_mode") === "dots" ? "" : h.to_string(count);
    const badge = MemberBadge.create(words, tone);
    if (this.host.string("indicator_mode") === "avatars") return badge;
    return badge.withIcon(this.host.string("icon"));
  }

  withTooltip(people: Typist[]) {
    const names = people.map((one) => one.name);
    return sentence(names);
  }

  /** Marks every room with typists and takes the mark off the rest. */
  draw() {
    let rooms = [];
    for (const one of this.typing) {
      if (!h.contains(rooms, one.room)) {
        rooms.push(h.clone(one.room));
      }
    }
    let rowsNow: [string, Json][] = [];
    let tiles = [];
    for (const item of rooms) {
      const room = item;
      const people = this.shownPeople(room);
      if (h.is_empty(people)) continue;
      let mark = rowsLib.RowMark.room(room).badge(this.badge(h.len(people)));
      if (this.host.boolean("tooltip")) {
        mark = mark.withTooltip(this.withTooltip(people));
      }
      rowsNow.push([h.clone(room), mark.request().payload]);
      let nextEntry;
      let server: string | undefined;
      if (
        this.host.boolean("server_tiles") &&
        ((nextEntry = serverOf(room)), nextEntry != null) &&
        ((server = nextEntry), true)
      ) {
        const entry = tiles.find((nextItem) => {
          const s = nextItem[0];
          return h.equal(s, server);
        });
        if (entry != null) {
          entry[1] += h.len(people);
        } else {
          tiles.push([server, h.len(people), this.withTooltip(people)]);
        }
      }
    }
    for (const item of rowsNow) {
      const [room, payload] = item;
      if (
        !this.shown_rows.some((nextItem) => {
          const [r, p] = nextItem;
          return r === room && h.equal(p, payload);
        })
      ) {
        Request.create("ui.mark_row", h.clone(payload)).done();
      }
    }
    for (const item of this.shown_rows) {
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
    this.shown_rows = rowsNow;
    let tilesNow: [string, Json][] = [];
    for (const item of tiles) {
      const server = item[0];
      const count = item[1];
      const tooltip = item[2];
      let mark = railLib.PlaceMark.server(server).badge(this.badge(count));
      if (this.host.boolean("tooltip")) {
        mark = mark.withTooltip(tooltip);
      }
      const payload = mark.request().payload;
      if (
        !this.shown_tiles.some((nextItem) => {
          const [s, p] = nextItem;
          return s === server && h.equal(p, payload);
        })
      ) {
        mark.send();
      }
      tilesNow.push([server, payload]);
    }
    for (const item of this.shown_tiles) {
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
    this.shown_tiles = tilesNow;
  }

  typed(room: string, person: string, name: string) {
    if (serverOf(room) == null || person.length === 0 || this.ignored(person)) return;
    const left = this.hold();
    const findResult = this.typing.find((one) => one.room === room && one.person === person);
    if (findResult != null) {
      const one = findResult;
      one.left = left;
      if (name.length !== 0) {
        one.name = name;
      }
    } else {
      this.typing.push(
        Object.assign(new Typist(), {
          room,
          person,
          name: name.length === 0 ? "Someone" : name,
          left,
        }),
      );
    }
    h.timers_after(1000, SWEEP);
    this.draw();
  }

  sent(room: string, person: string) {
    const before = this.typing.length;
    h.retain(this.typing, (one) => !(one.room === room && one.person === person));
    if (!h.equal(this.typing.length, before)) {
      this.draw();
    }
  }

  askBlocked() {
    const answer = this.host.ask("people.blocked", {}, "blocked");
    if (answer != null) {
      this.readBlocked(answer);
    }
  }

  readBlocked(answer: any) {
    if (h.has(answer, "ok") && Array.isArray(answer.ok)) {
      const list = answer.ok;
      this.blocked = h.collect(h.filter_map(h.iter(list), (one) => h.as_str(h.get(one, "id"))));
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.askBlocked();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (tag === "blocked") {
        this.readBlocked(answer);
      }
    }
    if (answers.touched() || answers.replies.length !== 0) {
      this.muted = h.clear(this.muted);
      this.shown_rows = h.clear(this.shown_rows);
      this.shown_tiles = h.clear(this.shown_tiles);
      rowsLib.clear(undefined).done();
      railLib.clear_list("Server").done();
      this.draw();
    }
  }

  handleEvent(event: Event) {
    const room = event.room ?? "";
    const kind = event.kind;
    if (kind === "room_selected") {
      this.open = room;
      this.draw();
    } else if (kind === "typing" && !event.own) {
      const author = event.author ?? "";
      const payload = event.payload;
      const person = h.as_str(h.get(payload, "person")) ?? author;
      const name = h.as_str(h.get(payload, "name")) ?? "";
      this.typed(room, person, name);
    } else if (kind === "message_create" && !event.own) {
      const author = event.author ?? "";
      this.sent(room, author);
    }
  }

  handleTimer(tag: string) {
    if (tag !== SWEEP) return;
    for (const item of this.typing) {
      const one = item;
      one.left = h.saturating_sub(one.left, 1);
    }
    h.retain(this.typing, (one) => one.left > 0);
    this.draw();
    if (this.typing.length !== 0) {
      h.timers_after(1000, SWEEP);
    }
  }
}

const plugin = new TypingIndicator();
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
