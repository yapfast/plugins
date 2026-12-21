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
import * as h from "../../kit/helpers";
import { Host, getStored, integerSetting, putStored } from "../../kit/host";
import * as uiLib from "../../kit/ui";

export const CHANNELS = 12;

/** What changed between two states of the same call: (kind, who, what, was it you). */
export function changes(before: Call, after: Call) {
  let out = [];
  const name = (
    p: {
      name: string;
    },
    id: string,
  ) => {
    if (p.name.length === 0) return id;
    return p.name;
  };
  if (!h.equal(before.room, after.room)) {
    if (after.room != null) {
      out.push(["Join", "You", "Joined the channel", true]);
      for (const item of h.items(
        h.filter(h.iter(after.people), (nextItem) => {
          const p = nextItem[1];
          return !p.own;
        }),
      )) {
        const [id, p] = item;
        out.push(["Join", name(p, id), "Was already in the channel", false]);
      }
    }
    return out;
  }
  for (const item of h.items(after.people)) {
    const [id, p] = item;
    const who = name(p, id);
    const was = h.get(before.people, id);
    if (was == null) {
      out.push(["Join", who, "Joined the channel", p.own]);
    } else {
      for (const nextItem of h.items([
        ["Mute", p.muted, was.muted, "Muted", "Unmuted"],
        ["Mute", p.deafened, was.deafened, "Deafened", "Undeafened"],
        ["Server", p.server_muted, was.server_muted, "Server muted", "Server unmuted"],
        ["Camera", p.video, was.video, "Turned on camera", "Turned off camera"],
        ["Stream", p.streaming, was.streaming, "Started screensharing", "Stopped screensharing"],
      ])) {
        const kind = nextItem[0];
        const now = nextItem[1];
        const then = nextItem[2];
        const on = nextItem[3];
        const off = nextItem[4];
        if (!h.equal(now, then)) {
          out.push([kind, h.clone(who), now ? on : off, p.own]);
        }
      }
    }
  }
  for (const item of h.items(before.people)) {
    const [id, p] = item;
    if (!h.contains_key(after.people, id)) {
      out.push(["Join", name(p, id), "Left the channel", p.own]);
    }
  }
  return out;
}

/** Discord's compact time, `3:56 AM`, for a Unix time in milliseconds, `offset` minutes east of UTC. */
export function clock(ms: number, offset: number) {
  const secs = Math.trunc(Math.trunc(ms / 1000)) + offset * 60;
  const day = h.rem_euclid(secs, 86_400);
  const entry = [Math.trunc(day / 3600), Math.trunc((day % 3600) / 60)] as const;
  const [hour, minute] = entry;
  return `${hour % 12 === 0 ? 12 : hour % 12}:${h.format(minute, "02")} ${hour < 12 ? "AM" : "PM"}`;
}

/** The picture that goes with what an entry says, as Yapfast's own icons: arrows for joins and leaves, a slashed microphone or speaker, a camera, a screen. */
export function eventIcon(what: string) {
  const nextWhat = what.toLowerCase();
  if (nextWhat.startsWith("left")) return "chevron-left";
  if (h.contains(nextWhat, "deafen")) return "volume-off";
  if (h.contains(nextWhat, "mute")) return "mic-off";
  if (h.contains(nextWhat, "camera")) return "image";
  if (h.contains(nextWhat, "screenshar")) return "eye";
  return "chevron-right";
}

/** How far into the call an entry is, as the original words it (`formatElapsedTime`): `start of call`, `12m into the call`, `1h 2m into the call`. */
export function elapsed(start: number, at: number) {
  try {
    const minutes = Math.trunc(h.requireValue(h.checked_sub(at, start)) / 60_000);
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
  } catch (error) {
    return h.propagate(error);
  }
}

/** The date over a day's entries, as the original's separators write it (JavaScript's `toDateString`): `Mon Nov 23 2026`. */
export function date(ms: number, offset: number) {
  const days = h.div_euclid(Math.trunc(Math.trunc(ms / 1000)) + offset * 60, 86_400);
  const z = days + 719_468;
  const era = h.div_euclid(z, 146_097);
  const doe = z - era * 146_097;
  const yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  const doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  const mp = Math.trunc((5 * doy + 2) / 153);
  const day = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  const year = yoe + era * 400 + Number(month <= 2);
  const DAYS = ["Thu", "Fri", "Sat", "Sun", "Mon", "Tue", "Wed"];
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${DAYS[Math.trunc(h.rem_euclid(days, 7))]} ${MONTHS[Math.trunc(month - 1)]} ${h.format(day, "02")} ${year}`;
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
    try {
      const flag = (p: Fields, k: string) => h.as_bool(p[k]) ?? false;
      const people = h.dictionary(
        h.filter_map(h.iter(h.as_array(h.get(value, "people"))), (p) => {
          try {
            const id = h.requireValue(h.as_str(p?.id));
            return [
              id,
              Object.assign(new Person(), {
                name: h.as_str(p?.name) ?? "",
                muted: flag(p, "muted"),
                deafened: flag(p, "deafened"),
                server_muted: flag(p, "server_muted"),
                video: flag(p, "video"),
                streaming: flag(p, "streaming"),
                own: flag(p, "own"),
              }),
            ];
          } catch (error) {
            return h.propagate(error);
          }
        }),
      );
      return Object.assign(new Call(), {
        room: h.as_str(h.get(value, "room")),
        name: h.as_str(h.get(value, "name")) ?? "",
        people,
      });
    } catch (error) {
      return h.propagate(error);
    }
  }
}

export class Log {
  host = new Host();
  call = new Call();

  /** The channel whose log the dialog shows, for its Clear logs. */
  shown: string | undefined = undefined;

  /** The people you blocked, for Ignore Blocked Users. */
  blocked: string[] = [];

  /** Minutes east of UTC for the times shown: the system's, as Yapfast tells it (`utc_offset_minutes` in its `app` answers), unless the person set their own. */
  offsetMinutes() {
    if (this.host.boolean("system_time")) {
      for (const method of h.items(["app.locale", "app.version"])) {
        const callSendResult = h.call_send(method, {});
        let entry;
        let minutes;
        if (!h.failed(callSendResult) && h.has(callSendResult, "ok")) {
          const answer = callSendResult.ok;
          if (
            ((entry = h.as_i64(h.get(answer, "utc_offset_minutes"))), entry != null) &&
            ((minutes = entry), true)
          )
            return minutes;
        }
      }
    }
    return integerSetting(this.host, "offset") * 60;
  }

  wanted(kind: string, own: boolean) {
    if (own && !this.host.boolean("self")) return false;
    return this.host.boolean(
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
  readBlocked() {
    if (!this.host.boolean("ignore_blocked")) return;
    const answer = this.host.ask("people.blocked", {}, "blocked");
    if (answer != null) {
      this.handleReply("blocked", answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    const entry = [tag, answer] as const;
    if (entry[0] === "blocked" && h.has(entry[1], "ok") && Array.isArray(entry[1].ok)) {
      const people = entry[1].ok;
      this.blocked = h.unique(h.filter_map(h.iter(people), (person) => h.as_str(h.get(person, "id"))));
      const call = h.take(this.call, (next) => (this.call = next));
      this.call = this.seen(call);
    }
  }

  /** The call as the log sees it: without the people you blocked when Ignore Blocked Users is on, so their joins and changes aren't logged. */
  seen(call: Call) {
    if (this.host.boolean("ignore_blocked")) {
      h.retain(call.people, (id, person) => person.own || !h.contains(this.blocked, id));
    }
    return call;
  }

  /** The settings page: the original's settings, then the port's own. */
  static draw_page() {
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Logging", [
      form(["joins", "server", "camera", "stream", "ignore_blocked", "system_time", "offset"]),
    ]);
    rows = h.extended(rows, uiLib.group("Added in this port", [form(["mutes", "self", "most"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  logs() {
    return getStored(this.host, "logs") ?? Object.create(null);
  }

  /** The original's log: "<channel> logs", each entry a row with the person and what they did, the time at its end, a date over each day, and Clear logs at the bottom. */
  show(room: string | undefined) {
    const logs = this.logs();
    const nextRoom = h.otherwise(room, () => getStored(this.host, "last"));
    const andThenResult = h.and_then(nextRoom, (room19) =>
      h.map(h.get(logs, room19), (log) => [room19, log]),
    );
    if (andThenResult == null)
      return {
        notice: {
          text: "Nothing logged yet: join a voice channel first",
        },
      };
    const room21 = andThenResult[0];
    const name = andThenResult[1][0];
    const entries = andThenResult[1][1].map((data: Fields) => ({
      variant: data.length === 3 ? "Full" : "Line",
      data,
    }));
    this.shown = room21;
    const offset = this.offsetMinutes();
    const SHOWN = 70;
    let tree = [uiLib.row([uiLib.title(`${name} logs`)])];
    if (h.len(entries) > SHOWN) {
      tree = h.append(tree, uiLib.row([uiLib.muted(`The newest ${SHOWN} of ${h.len(entries)} entries`)]));
    }
    if (h.is_empty(entries)) {
      tree = h.append(tree, uiLib.row([uiLib.empty_state("", "No logs to display.", "")]));
    }
    let day = "";
    let start = undefined;
    for (const item of h.items(entries.slice(0, h.saturating_sub(h.len(entries), SHOWN)))) {
      if (item?.variant === "Full") {
        const at = item.data[0];
        const who = item.data[1];
        const what = item.data[2];
        if (who === "You" && what === "Joined the channel") {
          start = at;
        }
      }
    }
    for (const entry of h.items(entries.slice(h.saturating_sub(h.len(entries), SHOWN), undefined))) {
      const at = Entry.at(entry);
      const today = date(at, offset);
      if (today !== day) {
        tree = h.append(tree, uiLib.row([uiLib.caption(today)]));
        day = today;
      }
      const result = (() => {
        if (entry?.variant === "Full") {
          const who = entry.data[1];
          const what = entry.data[2];
          return [h.as_str(who), h.as_str(what)];
        } else if (entry?.variant === "Line") {
          const line = entry.data[1];
          return [h.as_str(line), ""];
        }
      })();
      if (!result) continue;
      const [who, what] = result;
      if (who === "You" && what === "Joined the channel") {
        start = at;
      }
      const stamp = uiLib.text(clock(at, offset));
      let time;
      const into = h.and_then(start, (nextStart) => elapsed(nextStart, at));
      if (into != null) {
        time = uiLib.at_end(
          uiLib.grid(1, [uiLib.at_end(h.clone(stamp)), uiLib.at_end(uiLib.small(uiLib.muted(into)))]),
        );
      } else {
        time = uiLib.at_end(stamp);
      }
      const icon = uiLib.glyph(eventIcon(what), "muted");
      const line = uiLib.list_row("", who, what, true, [time, icon]);
      line.width = 32;
      line.small = true;
      tree = h.append(tree, uiLib.row([line]));
    }
    tree = h.append(tree, uiLib.end_buttons([uiLib.danger("clear", "Clear logs")]));
    uiLib.dialog(uiLib.tree(tree));
    return "none";
  }

  /** Clear logs: forgets the shown channel's log. */
  clear() {
    const cloneResult = h.clone(this.shown);
    if (cloneResult == null) return;
    const room = cloneResult;
    const logs = this.logs();
    const log = h.get_mut(logs, room);
    if (log != null) {
      log[1] = h.clear(log[1]);
      putStored(this.host, "logs", logs);
    }
    this.show(room);
  }

  activate() {
    this.host.load(manifest);
    this.readBlocked();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
    if (answers.settings.some((key) => key === "ignore_blocked")) {
      this.readBlocked();
    }
  }

  handleEvent(event: Event) {
    if (event.kind !== "voice_state") return;
    const after = this.seen(Call.read(event.payload));
    if ((after.room != null) !== (this.call.room != null)) {
      if (after.room != null) {
        uiLib.set_slot(
          "call.actions",
          uiLib.tree([uiLib.row([uiLib.icon_button("logs", "file", "Voice channel logs")])]),
        );
      } else {
        uiLib.clear_slot("call.actions");
      }
    }
    const found = changes(this.call, after);
    this.call = after;
    const cloneResult = h.clone(this.call.room);
    if (cloneResult == null) return;
    const room = cloneResult;
    const lines = h.collect(
      h.map(
        h.filter(h.iter(found), (item) => {
          const kind = item[0];
          const own = item[3];
          return this.wanted(kind, own);
        }),
        (item) => {
          const who = item[1];
          const what = item[2];
          return [who, what];
        },
      ),
    );
    if (lines.length === 0) return;
    const logs = this.logs();
    const most = Math.trunc(Math.max(integerSetting(this.host, "most"), 20));
    const at = event.at;
    const entry = h.entry(logs, h.clone(room)).orInsertWith(() => [this.call.name, []]);
    entry[0] = this.call.name;
    h.extend(
      entry[1],
      h.map(h.iter(lines), (item) => {
        const [who, what] = item;
        return [at, who, what];
      }),
    );
    const over = h.saturating_sub(h.len(entry[1]), most);
    h.drain(entry[1], h.range(0, over));
    while (h.len(logs) > CHANNELS) {
      const oldest = h.map(
        h.min_by_key(h.iter(logs), (item) => {
          const entries = item[1][1];
          return h.map_or(h.last(entries), 0, (entry) => entry[0]);
        }),
        (item) => {
          const k = item[0];
          return h.clone(k);
        },
      );
      if (oldest != null && !h.equal(oldest, room)) {
        h.remove(logs, oldest);
      } else {
        break;
      }
    }
    putStored(this.host, "logs", logs);
    putStored(this.host, "last", room);
  }

  handleCommand(command: Command) {
    if (command.name === "vclog-clear") {
      putStored(this.host, "logs", Object.create(null));
      return {
        notice: {
          text: "Voice logs cleared",
        },
      };
    }
    const room = h.clone(this.call.room);
    return this.show(room);
  }

  handleInput(input: Input) {
    if (input.kind === "widget" && input.slot === "dialog" && input.id === "clear") {
      this.clear();
    } else if (input.kind === "widget" && input.slot === "call.actions" && input.id === "logs") {
      const room = h.clone(this.call.room);
      const showResult = this.show(room);
      if (typeof showResult === "object" && "notice" in showResult) {
        const text = showResult.notice.text;
        uiLib.toast(text);
      }
    } else if (input.kind === "widget" && input.slot === "settings.page" && input.id === "#opened") {
      Log.draw_page();
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      this.shown = undefined;
    }
  }
}

export class Entry {
  static at(kind: any) {
    if (kind?.variant === "Full" || kind?.variant === "Line") {
      const at = kind.data[0];
      return at;
    }
  }
}

const plugin = new Log();
register({
  activate() {
    plugin.activate();
  },

  command(command) {
    return plugin.handleCommand(command);
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
