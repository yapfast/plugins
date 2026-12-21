import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, appNowMs } from "../../kit/host";
import { AuthorBadge, DecorateRequest, Decoration, redecorate } from "../../kit/index";
import { MemberBadge } from "../../kit/look";
import * as railLib from "../../kit/rail";
import * as scopeLib from "../../kit/scope";
import { about_answer } from "../../kit/server";
import { discord_id, room_parts } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const MINUTE = 60_000;
export const OPEN_AGAIN = 30_000;
export const PER_TICK = 5;
export const ADMINISTRATOR = 1 << 3;
export const MODERATE_MEMBERS = 2 ** 40;
export const SECTIONS = [
  ["Timeouts", ["show_timeouts", "timeout_words", "timeouts_for_moderators"]],
  [
    "Server tiles",
    [
      "show_invites_paused",
      "paused_format",
      "rail_badge",
      "show_age_restricted",
      "show_mfa",
      "refresh_minutes",
    ],
  ],
];
export const TILE_SETTINGS = [
  "show_invites_paused",
  "paused_format",
  "rail_badge",
  "show_age_restricted",
  "show_mfa",
];

/** The time left, `2h 13m` (rounded up to the minute, two parts at most). */
export function left(ms: number) {
  const minutes = Math.max(h.div_ceil(ms, MINUTE), 1);
  const entry = [Math.trunc(minutes / 1440), Math.trunc(minutes / 60) % 24, minutes % 60] as const;
  const days = entry[0];
  const hours = entry[1];
  const nextMinutes = entry[2];
  let parts: [number, string][];
  if (days > 0) {
    parts = [
      [days, "d"],
      [hours, "h"],
    ];
  } else if (hours > 0) {
    parts = [
      [hours, "h"],
      [nextMinutes, "m"],
    ];
  } else {
    parts = [[nextMinutes, "m"]];
  }
  return h
    .collect(
      h.map(
        h.filter(h.iter(parts), (item) => {
          const n = item[0];
          return n > 0;
        }),
        (item) => {
          const [n, unit] = item;
          return `${n}${unit}`;
        },
      ),
    )
    .join(" ");
}

/** The day of a count of days since 1970-01-01: (year, month, day). */
export function civil(days: number) {
  const z = days + 719_468;
  const era = h.div_euclid(z, 146_097);
  const doe = h.rem_euclid(z, 146_097);
  const yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  const doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  const mp = Math.trunc((5 * doy + 2) / 153);
  const day = Math.trunc(doy - Math.trunc((153 * mp + 2) / 5) + 1);
  const month = Math.trunc(mp < 10 ? mp + 3 : mp - 9);
  return [yoe + era * 400 + Number(month <= 2), month, day];
}
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const DAY_MS = 86_400_000;

/** When it ends in this computer's time: `14:05` today, `3 Dec 14:05` on another day. */
export function ends(until: number, now: number, offsetMinutes: number) {
  const local = (ms: number) => Math.trunc(ms) + offsetMinutes * 60_000;
  const entry = [local(until), local(now)] as const;
  const [end, today] = entry;
  const minutes = h.div_euclid(end, 60_000);
  const clock = `${h.format(h.rem_euclid(h.div_euclid(minutes, 60), 24), "02")}:${h.format(h.rem_euclid(minutes, 60), "02")}`;
  const day = h.div_euclid(end, DAY_MS);
  if (day === h.div_euclid(today, DAY_MS)) return clock;
  const civilResult = civil(day);
  const month = civilResult[1];
  const date = civilResult[2];
  return `${date} ${MONTHS[Math.trunc(month - 1)]} ${clock}`;
}

/** The bare Discord id in a Yapfast id such as `discord:123`. */
export function bare(id: string) {
  return (
    h.find(
      h.rsplit(id, (c: string) => !h.is_ascii_digit(c)),
      (part) => !h.is_empty(part),
    ) ?? id
  );
}

/** The timeouts in a `people.members` answer, by Discord id. */
export function timeouts(members: Json) {
  const out = Object.create(null);
  for (const member of h.items(h.iter(h.as_array(members)))) {
    const entry = [
      h.as_str(member?.id) ?? h.as_str(member?.person),
      h.as_u64(member?.timed_out_until),
    ] as const;
    if (!(entry[0] != null && entry[1] != null)) continue;
    const [id, until] = entry;
    h.insert(out, bare(id), until);
  }
  return out;
}

/** Whether the account may time members out in a server, from its permission bits. */
export function mayTimeOut(permissions: string) {
  const bits = h.parse(permissions) ?? 0;
  return h.bitAnd(bits, ADMINISTRATOR + MODERATE_MEMBERS) !== 0;
}

export function tile(about: any, now: number, look: TileLook) {
  const out = new Tile();
  if (look.invites) {
    if (about.invites_disabled) {
      out.lines = h.append(out.lines, "Invites are off");
      out.pill = ["Off", "danger"];
    } else {
      const filterResult = h.filter(about.invites_paused_until, (until) => until > now);
      if (filterResult != null) {
        const until = filterResult;
        out.lines = h.append(
          out.lines,
          look.format === "left"
            ? `Invites paused, ${left(until - now)} left`
            : `Invites paused until ${ends(until, now, look.offset_minutes)}`,
        );
        out.pill = ["Paused", "warning"];
      }
    }
  }
  if (look.age && about.age_restricted) {
    out.lines = h.append(out.lines, "Age-restricted");
  }
  if (look.mfa && about.mfa) {
    out.lines = h.append(out.lines, "Two-factor authentication needed for moderators");
  }
  if (!look.badge) {
    out.pill = undefined;
  }
  return out;
}

export class Tile {
  lines: string[] = [];

  /** The pill's words and tone, when the badge is on and invites are paused or off. */
  pill: [string, string] | undefined = undefined;
}

export class TileLook {
  invites = false;
  format = "";
  badge = false;
  age = false;
  mfa = false;
  offset_minutes = 0;
}

export class HiddenThings {
  host = new Host();
  started = false;
  picker = scopeLib.Picker.defaults();
  offset_minutes = 0;

  /** The open conversation's timed-out members, by Discord id. */
  until: Record<string, number> = Object.create(null);
  now = 0;

  /** The open server, and whether the account may time members out there. */
  server = "";
  moderator: Record<string, boolean> = Object.create(null);
  about: Record<string, any> = Object.create(null);
  servers: string[] = [];
  queue: string[] = [];
  asked: string[] = [];
  read_at = 0;

  /** The tile settings' values at the last server read, so only a real change reads again. */
  tile_seen = "";

  /** When each server's details were last asked for. */
  read_for: Record<string, number> = Object.create(null);

  start() {
    if (this.started) return;
    this.started = true;
    this.host.load(manifest);
    this.host.read_all();
    this.picker.load(this.host);
    const askResult = this.host.ask("app.locale", {}, "locale");
    if (askResult != null && h.has(askResult, "ok")) {
      const locale = askResult.ok;
      this.offset_minutes = h.as_i64(h.get(locale, "utc_offset_minutes")) ?? 0;
    }
    this.readMembers();
    h.timers_every(MINUTE, "tick");
    h.timers_every(5 * MINUTE, "tiles");
    this.readServers();
    this.page();
  }

  readServers() {
    const answer = this.host.ask("servers.list", {}, "servers");
    if (answer != null) {
      this.handleReply("servers", answer);
    }
  }

  readAbout(id: string) {
    h.insert(this.read_for, id, appNowMs());
    const tag = `about:${id}`;
    const answer = this.host.ask(
      "servers.details",
      {
        server: id,
      },
      tag,
    );
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  queueAll() {
    this.read_at = appNowMs();
    this.tile_seen = this.tileState();
    this.asked = h.clear(this.asked);
    for (const id of h.items(h.clone(this.servers))) {
      if (this.wantsTiles() && h.insert(this.asked, h.clone(id))) {
        h.push_back(this.queue, id);
      }
    }
    this.pump();
  }

  pump() {
    for (let remaining = PER_TICK; remaining > 0; remaining--) {
      const popFrontResult = h.pop_front(this.queue);
      if (popFrontResult == null) break;
      const id = popFrontResult;
      this.readAbout(id);
    }
    if (this.queue.length !== 0) {
      h.timers_after(400, "pump");
    }
  }

  tileState() {
    return h.joinText(
      h.map(h.iter(TILE_SETTINGS), (key) => `${key}=${this.host.boolean(key)}${this.host.string(key)};`),
    );
  }

  wantsTiles() {
    return (
      this.host.boolean("show_invites_paused") ||
      this.host.boolean("show_age_restricted") ||
      this.host.boolean("show_mfa")
    );
  }

  handleReply(tag: string, answer: Answer) {
    if (this.picker.handleResults(tag, answer)) {
      this.page();
    }
    if (tag === "servers") {
      if (h.has(answer, "ok") && Array.isArray(answer.ok)) {
        const list = answer.ok;
        this.servers = h.collect(
          h.map(
            h.filter_map(h.iter(list), (s) => h.as_str(h.get(s, "id"))),
            (id) => discord_id(id) ?? id,
          ),
        );
        for (const server of h.items(list)) {
          const entry = [h.as_str(server?.id), h.as_str(server?.permissions)] as const;
          if (entry[0] != null && entry[1] != null) {
            const [id, permissions] = entry;
            h.insert(this.moderator, discord_id(id) ?? id, mayTimeOut(permissions));
          }
        }
        if (this.wantsTiles()) {
          this.queueAll();
        }
      }
    } else {
      const id = h.strip_prefix(tag, "about:");
      if (id != null) {
        const about = about_answer(answer);
        if (about != null) {
          h.insert(this.moderator, id, mayTimeOut(about.permissions));
          h.insert(this.about, id, about);
          this.mark(id);
        }
      } else {
        let entry;
        let members;
        if (tag === "members" && ((entry = answer), h.has(entry, "ok")) && ((members = entry.ok), true)) {
          this.absorbMembers(members);
        }
      }
    }
  }

  withLook() {
    return Object.assign(new TileLook(), {
      invites: this.host.boolean("show_invites_paused"),
      format: "",
      badge: this.host.boolean("rail_badge"),
      age: this.host.boolean("show_age_restricted"),
      mfa: this.host.boolean("show_mfa"),
      offset_minutes: this.offset_minutes,
    });
  }

  mark(id: string) {
    const getResult = h.get(this.about, id);
    if (getResult == null) return;
    const about = getResult;
    const format = this.host.string("paused_format");
    const look = Object.assign(this.withLook(), {
      format,
    });
    const made = this.picker.scope.covers(`discord:${id}:0`) ? tile(about, appNowMs(), look) : new Tile();
    if (made.lines.length === 0) {
      railLib.clear("Server", id).call();
      return;
    }
    let mark = railLib.PlaceMark.server(id).withTooltip(made.lines.join("\n"));
    const pill = made.pill;
    if (pill != null) {
      const [words, tone] = pill;
      mark = mark.badge(MemberBadge.create(words, tone));
    }
    mark.send();
  }

  remark() {
    if (!this.wantsTiles()) {
      railLib.clear_list("Server").call();
      return;
    }
    for (const id of h.items(h.keys(this.about))) {
      this.mark(id);
    }
  }

  readMembers() {
    this.now = appNowMs();
    let found;
    const askResult = this.host.ask("people.members", {}, "members");
    if (askResult != null && h.has(askResult, "ok")) {
      const members = askResult.ok;
      found = timeouts(members);
    } else {
      found = Object.create(null);
    }
    return this.setTimeouts(found);
  }

  absorbMembers(members: Json) {
    this.now = appNowMs();
    const found = timeouts(members);
    if (this.setTimeouts(found)) {
      this.redraw();
    }
  }

  setTimeouts(found: Record<string, number>) {
    const now = this.now;
    const nextFound = h.dictionary(
      h.filter(h.iter(found), (item) => {
        const until = item[1];
        return until > now;
      }),
    );
    const changed = !h.equal(nextFound, this.until);
    this.until = nextFound;
    return changed;
  }

  redraw() {
    if (this.host.boolean("show_timeouts")) {
      redecorate();
    }
  }

  /** Whether the clock is wanted for this server: not where Yapfast draws its own. */
  wantedIn(server: string) {
    return this.host.boolean("timeouts_for_moderators") || !(h.get(this.moderator, server) ?? false);
  }

  page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Shows what Discord keeps for moderators: the timeout clock and a server's paused invites. It reads the open member list and each server's details; nothing is sent.",
        ),
      ]),
    ];
    rows = h.extended(rows, formSections(SECTIONS));
    rows = h.append(rows, uiLib.row([uiLib.caption("Servers")]));
    rows = h.extended(
      rows,
      this.picker.rows("Where the clock and the tiles show. A server counts for all its channels."),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  decorate(request: DecorateRequest) {
    try {
      if (
        h.is_empty(this.until) ||
        !this.host.boolean("show_timeouts") ||
        !this.picker.scope.covers(request.room)
      )
        return;
      const server = h.map(room_parts(request.room), (item) => item[0]) ?? "";
      if (!this.wantedIn(server)) return;
      const until = h.requireValue(h.get(this.until, bare(request.author)));
      if (until <= this.now) return;
      const tip = `Timed out until ${ends(until, this.now, this.offset_minutes)}`;
      const badge =
        this.host.string("timeout_words") === "words"
          ? AuthorBadge.create("Timed out", "warning").withIcon("clock").tip(tip)
          : h.requireValue(AuthorBadge.icon_only("clock", tip, "warning"));
      return Decoration.author([badge]).intoAnswer();
    } catch (error) {
      return h.propagate(error);
    }
  }

  activate() {
    this.start();
  }

  handleResults(ctx: Batch) {
    this.start();
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.redraw();
      const named = TILE_SETTINGS.some((key) => answers.settings.some((changed) => changed === key));
      const tiles = named && this.tileState() !== this.tile_seen;
      if (tiles && this.wantsTiles()) {
        this.queueAll();
      }
      this.remark();
    }
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleTimer(tag: string) {
    this.start();
    if (tag === "pump") {
      this.pump();
    } else if (tag === "tick") {
      if (this.readMembers()) {
        this.redraw();
      }
    } else if (tag === "tiles") {
      const every = Math.max(h.parse(this.host.string("refresh_minutes")) ?? 60, 5) * MINUTE;
      if (this.wantsTiles() && h.saturating_sub(appNowMs(), this.read_at) >= every) {
        this.queueAll();
      }
      this.remark();
    }
  }

  handleEvent(event: Event) {
    this.start();
    const kind = event.kind;
    if (kind === "room_selected") {
      this.server = h.map(h.as_str(h.get(event.payload, "server")), (s) => bare(s)) ?? "";
      this.until = h.clear(this.until);
      this.readMembers();
      const fresh = h.is_some_and(
        h.get(this.read_for, this.server),
        (at) => h.saturating_sub(appNowMs(), at) < OPEN_AGAIN,
      );
      if (
        this.server.length !== 0 &&
        !fresh &&
        (this.wantsTiles() || !h.contains_key(this.moderator, this.server))
      ) {
        const server = this.server;
        this.readAbout(server);
      }
      this.redraw();
    } else if (kind === "member_join" || kind === "member_leave") {
      if (this.readMembers()) {
        this.redraw();
      }
    }
  }

  handleInput(input: Input) {
    this.start();
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const value = input.value;
      if (slot === "settings.page") {
        if (id === "#opened") {
          this.picker.refresh(this.host);
          this.page();
        } else if (this.picker.handleInput(this.host, id, value) || this.picker.takeRedraw()) {
          this.page();
          this.remark();
          this.redraw();
        }
      }
    }
  }
}

const plugin = new HiddenThings();
register({
  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
  },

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
