import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Clock, Host } from "../../kit/host";
import { MemberBadge } from "../../kit/look";
import * as rowsLib from "../../kit/rows";
import { room_parts } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const MOST_PER_TICK = 500;
export const MOST_TRACKED = 3500;

/** A time as the original writes it. `stopwatch` is Vencord's and Equicord's `30:23:00:42` (BetterDiscord's `HH:mm:ss`), `human` `30d 23h 0m 42s`. Without `seconds` the time stops at the minute. */
export function format(ms: number, style: string, seconds: boolean) {
  const entry = [Math.trunc(ms / 86_400_000), Math.trunc((ms % 86_400_000) / 3_600_000)] as const;
  const [d, h2] = entry;
  const nextEntry = [Math.trunc((ms % 3_600_000) / 60_000), Math.trunc((ms % 60_000) / 1000)] as const;
  const [m, s] = nextEntry;
  const human = style === "human";
  const number = (n: number) => {
    if (human) return h.to_string(n);
    return `${h.format(n, "02")}`;
  };
  const unit = (u: string) => {
    if (human) return u;
    return "";
  };
  const delim = human ? " " : ":";
  let res = "";
  if (d > 0) {
    res += `${d}${unit("d")}${delim}`;
  }
  if (h2 > 0 || res.length !== 0 || !seconds) {
    res += `${number(h2)}${unit("h")}${delim}`;
  }
  if (m > 0 || res.length !== 0 || !human || !seconds) {
    res += `${number(m)}${unit("m")}`;
  }
  if (seconds && (m > 0 || res.length !== 0 || !human)) {
    res += delim;
  }
  if (seconds) {
    res += `${number(s)}${unit("s")}`;
  }
  return res;
}

export class Seen {
  since = 0;

  /** What is marked now: empty before the first mark. */
  key = "";
}

export class Timer {
  host = new Host();
  clock = new Clock();

  /** Everyone timed, by voice channel and person, as the sidebar names them. */
  seen: Record<string, any> = Object.create(null);
  ticking = false;

  /** Where the next tick starts when more rows changed than it may mark. */
  cursor = 0;

  /** Rows to take the badge from, waiting for a tick with calls to spare. */
  gone: [string, string][] = [];

  interval() {
    if (this.host.boolean("show_seconds")) return 1000;
    return 5000;
  }

  arm() {
    if (!h.is_empty(this.seen)) {
      h.timers_cancel("tick");
      h.timers_every(this.interval(), "tick");
      this.ticking = true;
    } else if (this.ticking) {
      h.timers_cancel("tick");
      this.ticking = false;
    }
  }

  /** The badge of a time, and the words that tell whether it changed. */
  badge(since: number, now: number) {
    const time = format(
      h.saturating_sub(now, since),
      this.host.string("format"),
      this.host.boolean("show_seconds"),
    );
    if (this.host.boolean("show_without_hover"))
      return [MemberBadge.create(time, "muted").withLook("Plain"), time];
    return [MemberBadge.create("", "muted").withIcon("clock").withTooltip(time), `clock:${time}`];
  }

  /** Puts the person's badge on their row when its words are not what is there. */
  mark(room: string, person: string, now: number) {
    const getResult = h.get(this.seen, [room, person]);
    if (getResult == null) return false;
    const seen = getResult;
    const badgeResult = this.badge(seen.since, now);
    const [badge, key] = badgeResult;
    if (h.equal(seen.key, key)) return false;
    rowsLib.RowMark.person(room, person).badge(badge).send();
    const nextSeen = h.get_mut(this.seen, [room, person]);
    if (nextSeen != null) {
      nextSeen.key = key;
    }
    return true;
  }

  /** Someone is in a server's voice channel from `at` (kept if already there). */
  came(room: string, person: string, at: number) {
    if (
      person.length === 0 ||
      h.is_none_or(room_parts(room), (item) => {
        const server = item[0];
        return server === "@me";
      })
    )
      return;
    const key = [room, person];
    if (!h.contains_key(this.seen, key)) {
      if (h.len(this.seen) >= MOST_TRACKED) return;
      h.insert(
        this.seen,
        key,
        Object.assign(new Seen(), {
          since: at,
          key: "",
        }),
      );
    }
    if (!this.ticking) {
      this.arm();
    }
  }

  /** Someone left: their time and their badge go. */
  went(room: string, person: string) {
    if (h.remove(this.seen, [room, person]) != null) {
      this.gone = h.append(this.gone, [room, person]);
      if (h.is_empty(this.seen)) {
        this.arm();
      }
    }
  }

  /** Takes badges away and marks the rows whose words changed, at most [`MOST_PER_TICK`] calls in all. */
  tick(now: number) {
    let sent = 0;
    while (sent < MOST_PER_TICK) {
      const popResult = this.gone.pop();
      if (popResult == null) break;
      const [room, person] = popResult;
      if (!h.contains_key(this.seen, [room, person])) {
        rowsLib.RowMark.person(room, person).send();
        sent += 1;
      }
    }
    const keys = h.collect(h.clone(h.map(h.keys(this.seen), (k) => k.split(","))));
    keys.sort();
    if (keys.length === 0) return;
    const start = this.cursor % keys.length;
    h.rotate_left(keys, start);
    let at = 0;
    for (const item of h.items(keys)) {
      const [room, person] = item;
      if (sent >= MOST_PER_TICK) break;
      at += 1;
      if (this.mark(room, person, now)) {
        sent += 1;
      }
    }
    this.cursor = sent >= MOST_PER_TICK ? start + at : 0;
  }

  /** Everyone in the sidebar's voice channels at the start counts from now, as the original counts from when it first sees them. */
  withRooms(list: Json[]) {
    const now = this.clock.read();
    for (const room of h.items(list)) {
      const id = h.as_str(room?.id) ?? "";
      for (const person of h.items(h.iter(h.as_array(room?.voice)))) {
        if (h.as_bool(person?.own) ?? false) continue;
        const who = h.as_str(person?.id);
        if (who != null) {
          this.came(id, who, now);
        }
      }
    }
  }

  page() {
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Format", [form(["format", "show_seconds"])]);
    rows = h.extended(rows, uiLib.group("Everyone in a voice channel", [form(["show_without_hover"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  handleReply(tag: string, answer: Answer) {
    const entry = [tag, answer] as const;
    if (entry[0] === "rooms" && h.has(entry[1], "ok") && Array.isArray(entry[1].ok)) {
      const list = entry[1].ok;
      this.withRooms(list);
      const now = this.clock.read();
      this.tick(now);
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    const answer = this.host.ask("rooms.list", {}, "rooms");
    if (answer != null) {
      this.handleReply("rooms", answer);
    }
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    const touched = answers.touched();
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
    if (touched) {
      for (const item of h.items(h.values_mut(this.seen))) {
        const seen = item;
        seen.key = h.clear(seen.key);
      }
      this.arm();
      const now = this.clock.read();
      this.tick(now);
    }
  }

  handleTimer(tag: string) {
    if (tag === "tick") {
      const now = this.clock.read();
      this.tick(now);
    }
  }

  handleEvent(event: Event) {
    const at = event.at;
    this.clock.see(at);
    const payload = event.payload;
    const person = h.as_str(h.get(payload, "person")) ?? "";
    const room = h.as_str(h.get(payload, "room")) ?? "";
    if (event.own) return;
    const kind = event.kind;
    if (kind === "voice_join") {
      this.came(room, person, at);
    } else if (kind === "voice_leave") {
      this.went(room, person);
    } else {
      return;
    }
    this.tick(at);
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      if (slot === "settings.page" && id === "#opened") {
        this.page();
      }
    }
  }
}

const plugin = new Timer();
register({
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
