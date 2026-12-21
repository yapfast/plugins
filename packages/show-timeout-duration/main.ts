import { register, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host, appNowMs, integerSetting, post } from "../../kit/host";
import {
  AuthorBadge,
  DecorateRequest,
  Decoration,
  MemberRequest,
  ProfileOpen,
  redecorate,
  redecorate_members,
  tone_or,
} from "../../kit/index";
import { room_parts } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const MINUTE = 60_000;
export const HOUR = 60 * MINUTE;
export const DAY = 24 * HOUR;

/** The time left, `short` as `2h 13m` or `long` as `2 hours 13 minutes`. */
export function left(ms: number, long: boolean) {
  if (ms < MINUTE) return long ? "less than a minute" : "<1m";
  const minutes = h.div_ceil(ms, MINUTE);
  const entry = [Math.trunc(minutes / (24 * 60)), Math.trunc(minutes / 60) % 24, minutes % 60] as const;
  const days = entry[0];
  const hours = entry[1];
  const nextMinutes = entry[2];
  const unit = (n: number, one: string, short: string) => {
    if (long) return `${n} ${one}${n === 1 ? "" : "s"}`;
    return `${n}${short}`;
  };
  let parts;
  if (days > 0) {
    parts = h.collect(
      h.map(
        h.filter(
          h.iter([
            [days, "day", "d"],
            [hours, "hour", "h"],
          ] as const),
          (item) => {
            const n = item[0];
            return n > 0;
          },
        ),
        (item) => {
          const n = item[0];
          const one = item[1];
          const short = item[2];
          return unit(n, one, short);
        },
      ),
    );
  } else if (hours > 0) {
    parts = h.collect(
      h.map(
        h.filter(
          h.iter([
            [hours, "hour", "h"],
            [nextMinutes, "minute", "m"],
          ] as const),
          (item) => {
            const n = item[0];
            return n > 0;
          },
        ),
        (item) => {
          const n = item[0];
          const one = item[1];
          const short = item[2];
          return unit(n, one, short);
        },
      ),
    );
  } else {
    parts = [unit(nextMinutes, "minute", "m")];
  }
  return parts.join(" ");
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

/** When it ends in this computer's time: `14:05` today, `3 Dec 14:05` on another day. */
export function ends(until: number, now: number, offsetMinutes: number) {
  const local = (ms: number) => Math.trunc(ms) + offsetMinutes * 60_000;
  const entry = [local(until), local(now)] as const;
  const [end, today] = entry;
  const minutes = h.div_euclid(end, 60_000);
  const clock = `${h.format(h.rem_euclid(h.div_euclid(minutes, 60), 24), "02")}:${h.format(h.rem_euclid(minutes, 60), "02")}`;
  const day = h.div_euclid(end, Math.trunc(DAY));
  if (day === h.div_euclid(today, Math.trunc(DAY))) return clock;
  const civilResult = civil(day);
  const month = civilResult[1];
  const date = civilResult[2];
  return `${date} ${MONTHS[Math.trunc(month - 1)]} ${clock}`;
}

export function toneOf(tone: string) {
  if (tone === "red") return "danger";
  return tone_or(tone, "warning");
}

/** The author line's badge for a timeout that ends at `until`, or nothing once it has ended. */
export function authorBadge(until: number, now: number, shown: Shown) {
  if (until <= now) return;
  const rest = until - now;
  const end = ends(until, now, shown.offset_minutes);
  let words;
  const asStrResult = shown.format;
  if (asStrResult === "clock") {
    words = `until ${end}`;
  } else if (asStrResult === "long") {
    words = `${left(rest, true)} left`;
  } else {
    const full = `${left(rest, false)} timeout remaining`;
    if (h.chars(full).count() <= 24) {
      words = full;
    } else {
      words = `${left(rest, false)} left`;
    }
  }
  const tooltip = `Timed out for ${left(rest, true)} more, until ${end}`;
  const text = shown.style === "tooltip" ? "Timed out" : words;
  const badge = AuthorBadge.create(
    text,
    shown.tone === "red" ? "accent" : tone_or(shown.tone, "warning"),
  ).tip(tooltip);
  let nextBadge;
  const entry = [shown.tone === "red", uiLib.hex_colour(shown.red)] as const;
  if (entry[0] === true && entry[1] != null) {
    const red = entry[1];
    const nextWords = uiLib.hex_colour(shown.red_text);
    if (nextWords != null) {
      nextBadge = badge.withColour(red).textColour(nextWords);
    } else {
      nextBadge = badge.withColour(red);
    }
  } else {
    nextBadge = badge;
  }
  return Decoration.author([nextBadge]).intoAnswer();
}

/** The member list's badge: when it ends, which stays true however long the list keeps it (the list doesn't ask again while it stays the same). */
export function memberBadge(until: number, now: number, shown: Shown) {
  if (until <= now) return;
  let tone;
  const asStrResult = shown.tone;
  if (asStrResult === "warning" || asStrResult === "muted" || asStrResult === "accent") {
    tone = shown.tone;
  } else if (asStrResult === "red") {
    tone = "danger";
  } else {
    tone = "warning";
  }
  return {
    text: uiLib.clip(`until ${ends(until, now, shown.offset_minutes)}`, 16),
    tone,
  };
}

/** The bare Discord id in a Yapfast id such as `discord:123`: its last run of digits, or the id as it is. */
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
export const SECTIONS = [
  ["On messages", ["chat", "style", "format"]],
  ["Member list and profiles", ["members", "profile"]],
  ["Badge and countdown", ["tone", "red_colour", "red_text_colour", "every"]],
];

export function drawPage() {
  showForm(undefined, SECTIONS);
}

export class Shown {
  /** `inline` puts the time on the badge; `tooltip` keeps it in the tooltip. */
  style = "";

  /** `short`, `long` or `clock`. */
  format = "";
  tone = "";

  /** The chip's ground and words for "red", `#rrggbb`; empty takes the theme's accent. */
  red = "";
  red_text = "";
  offset_minutes = 0;
}

export class Timeouts {
  host = new Host();

  /** The open conversation's timed-out members, by Discord id. */
  until: Record<string, number> = Object.create(null);

  /** The server those members are of. */
  server = "";

  /** The time when they were last read, which decorations count from. */
  now = 0;
  offset_minutes = 0;
  shown: Shown | undefined = undefined;

  withShown() {
    const nextShown = this.shown;
    if (nextShown != null) {
      return h.clone(nextShown);
    }
    const shown = Object.assign(new Shown(), {
      style: this.host.string("style"),
      format: this.host.string("format"),
      tone: this.host.string("tone"),
      red: this.host.string("red_colour"),
      red_text: this.host.string("red_text_colour"),
      offset_minutes: this.offset_minutes,
    });
    this.shown = h.clone(shown);
    return shown;
  }

  /** Reads the open member list again; whether anything changed that the rows on screen show. */
  read() {
    this.now = appNowMs();
    let found;
    const askResult = this.host.ask("people.members", {}, "members");
    if (askResult != null && h.has(askResult, "ok")) {
      const members = askResult.ok;
      found = timeouts(members);
    } else {
      found = Object.create(null);
    }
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

  locale() {
    const askResult = this.host.ask("app.locale", {}, "locale");
    let entry;
    let offset;
    if (askResult != null && h.has(askResult, "ok")) {
      const locale = askResult.ok;
      if (
        ((entry = h.as_i64(h.get(locale, "utc_offset_minutes"))), entry != null) &&
        ((offset = entry), true)
      ) {
        this.offset_minutes = offset;
        this.shown = undefined;
      }
    }
  }

  /** The timer's run: what is shown counts down, and a timeout that began or ended shows. */
  tick() {
    const had = !h.is_empty(this.until);
    const changed = this.read();
    if ((changed || had || !h.is_empty(this.until)) && this.host.boolean("chat")) {
      redecorate();
    }
    if (changed && this.host.boolean("members")) {
      redecorate_members();
    }
  }

  arm() {
    const seconds = Math.trunc(h.clamp(integerSetting(this.host, "every"), 5, 600));
    post("timers.every", {
      interval_ms: seconds * 1000,
      tag: "tick",
    });
  }

  /** A profile opened: a line on it when that person is timed out, none (and the last one taken away) when not. */
  profile(person: string) {
    const id = bare(person);
    if (!this.host.boolean("profile")) {
      uiLib.clear_slot_for("profile.section", person);
      return;
    }
    this.read();
    const now = this.now;
    const getResult = h.get(this.until, id);
    if (getResult != null && getResult > now) {
      const until = getResult;
      const offset = this.withShown().offset_minutes;
      uiLib.set_slot_for(
        "profile.section",
        person,
        uiLib.tree([
          uiLib.row([
            (() => {
              const tone = this.host.string("tone");
              return uiLib.badge("Timed out", toneOf(tone));
            })(),
            uiLib.muted(`${left(until - now, true)} more, until ${ends(until, now, offset)}`),
          ]),
        ]),
      );
    } else {
      uiLib.clear_slot_for("profile.section", person);
    }
  }

  sameServer(room: string) {
    const server = h.map(room_parts(room), (item) => item[0]) ?? "";
    return this.server.length === 0 || server === this.server;
  }

  decorate(request: DecorateRequest) {
    try {
      if (h.is_empty(this.until) || !this.host.boolean("chat") || !this.sameServer(request.room)) return;
      const until = h.requireValue(h.get(this.until, bare(request.author)));
      const shown = this.withShown();
      return authorBadge(until, this.now, shown);
    } catch (error) {
      return h.propagate(error);
    }
  }

  member(request: MemberRequest) {
    try {
      if (h.is_empty(this.until) || !this.host.boolean("members")) return;
      const member = bare(request.member);
      const until = h.requireValue(h.get(this.until, member));
      const shown = this.withShown();
      return memberBadge(until, this.now, shown);
    } catch (error) {
      return h.propagate(error);
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.locale();
    this.read();
    this.arm();
    uiLib.clear_slot("profile.section");
    drawPage();
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      if (slot === "settings.page" && id === "#opened") {
        drawPage();
      }
    }
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.shown = undefined;
      if (answers.settings.some((key) => key === "every")) {
        this.arm();
      }
      redecorate();
      if (this.host.boolean("members")) {
        redecorate_members();
      }
    }
  }

  handleTimer(tag: string) {
    if (tag === "tick") {
      this.locale();
      this.tick();
    }
  }

  handleEvent(event: Event) {
    const kind = event.kind;
    if (kind === "room_selected") {
      this.server = h.as_str(h.get(event.payload, "server")) ?? "";
      this.until = h.clear(this.until);
      this.tick();
    } else if (kind === "member_join" || kind === "member_leave") {
      this.tick();
    } else {
      const opened = ProfileOpen.of(event);
      if (opened != null) {
        this.profile(opened.person);
      }
    }
  }
}

const plugin = new Timeouts();
register({
  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
  },

  member_decorate(request) {
    return plugin.member(h.hydrate(new MemberRequest(), request));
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
