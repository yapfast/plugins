import { register, type Answer, type Batch, type Json, type Person } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, httpBodyText, post } from "../../kit/host";
import { AuthorBadge, DecorateRequest, Decoration, redecorate, refresh_identity } from "../../kit/index";
import { discord_id, is_snowflake, room_parts } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const FRESH_MS = 30 * 60_000;
export const IN_FLIGHT = 1;
export const PACE_MS = 1500;
export const READS_PER_WINDOW = 60;
export const READ_WINDOW_MS = 10 * 60_000;
export const BATCH = 50;
export const MOST_KEPT = 4000;

/** Drops the reads that have left the window, and says whether the cap is reached. */
export function windowFull(times: number[], now: number) {
  while (h.is_some_and(h.front(times), (at) => h.saturating_sub(now, at) >= READ_WINDOW_MS)) {
    h.pop_front(times);
  }
  return times.length >= READS_PER_WINDOW;
}

/** Pronouns in the case asked: `lowercase`, `capitalized` (each part's first letter), or as they were written. */
export function formatted(pronouns: string, format: string) {
  const oneLine = h
    .collect(h.filter(h.map(h.split(pronouns, ["\n", "\r"]), h.trim), (part) => !h.is_empty(part)))
    .join(" ");
  if (format === "lowercase") return oneLine.toLowerCase();
  if (format === "capitalized") {
    let out = "";
    let start = true;
    for (const c of h.items(h.chars(oneLine))) {
      if (start && h.is_alphabetic(c)) {
        out = h.extended(out, c.toUpperCase());
        start = false;
      } else {
        out += c;
        start = c === "/" || c === " " || c === "-";
      }
    }
    return out;
  } else {
    return oneLine;
  }
}

/** What a PronounDB set of codes says: the words for a badge, and the whole sentence for its tooltip; `undefined` when no pronouns are set. */
export function pronoundbWords(codes: string[], format: string) {
  try {
    const full = (code: string) =>
      (() => {
        if (code === "he") return ["He/Him", "He/Him"];
        if (code === "it") return ["It/Its", "It/Its"];
        if (code === "she") return ["She/Her", "She/Her"];
        if (code === "they") return ["They/Them", "They/Them"];
        if (code === "any") return ["Any pronouns", "Any pronouns"];
        if (code === "other") return ["Other pronouns", "Other pronouns"];
        if (code === "ask") return ["Ask me", "Ask me my pronouns"];
        if (code === "avoid") return ["Use my name", "Avoid pronouns, use my name"];
      })();
    const nextCodes = h.collect(h.filter(h.map(h.iter(codes), h.as_str), (code) => full(code) != null));
    if (nextCodes.length === 0) return;
    if (nextCodes.length === 1) {
      const one = nextCodes[0];
      const requireValueResult = h.requireValue(full(one));
      const [short, sentence] = requireValueResult;
      const special = !!(one === "any" || one === "other" || one === "ask" || one === "avoid");
      const nextShort = special || format !== "lowercase" ? short : short.toLowerCase();
      return [nextShort, sentence];
    } else {
      const joined = nextCodes.map((code) => formatted(code, "capitalized")).join("/");
      const shown = format === "lowercase" ? joined.toLowerCase() : joined;
      return [shown, joined];
    }
  } catch (error) {
    return h.propagate(error);
  }
}

export function readPronoundb(body: string, asked: string[]) {
  const answer = h.json(body) ?? null;
  return h.dictionary(
    h.map(h.iter(asked), (id) => {
      const codes = h.collect(h.filter_map(h.iter(h.as_array(answer[id]?.sets?.en)), h.as_str));
      return [id, codes];
    }),
  );
}

/** Which answer shows, for a source setting: Discord's, PronounDB's, or one preferred over the other. */
export function choose(source: string, discord: string | undefined, pronoundb: string | undefined) {
  const nextDiscord = h.map(
    h.filter(discord, (text) => text.trim().length !== 0),
    (text) => [text, false],
  );
  const nextPronoundb = h.map(pronoundb, (text) => [text, true]);
  if (source === "pdb") return nextPronoundb;
  if (source === "prefer_pdb") return nextPronoundb ?? nextDiscord;
  if (source === "prefer_discord") return nextDiscord ?? nextPronoundb;
  return nextDiscord;
}

export function bare(id: string) {
  return discord_id(id) ?? id;
}

/** The settings page: the manifest's form in two groups. */
export function page() {
  const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
  let rows = uiLib.group("Pronouns", [form(["format", "source", "tone"])]);
  rows = h.extended(rows, uiLib.group("Where they show", [form(["self", "messages", "profile"])]));
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}

export class Pronouns {
  host = new Host();

  /** Discord's pronouns by (server, person); `undefined` for none set. */
  discord: Record<string, any> = Object.create(null);

  /** PronounDB's codes by person. */
  pronoundb: Record<string, [number, string[]]> = Object.create(null);
  bots: string[] = [];
  queue: [string, string][] = [];
  reading: [string, string][] = [];

  /** When profile reads were sent, for the cap. */
  read_times: number[] = [];

  /** A "pump" timer is running: the next read waits for it. */
  pump_waiting = false;
  capped_logged = false;
  asked: [string, string][] = [];
  pdb_queue: string[] = [];
  pdb_asked: string[] = [];
  pdb_waiting = false;

  /** The ids of the PronounDB request in flight. */
  pdb_batch: string[] = [];

  /** People whose profile card asked while PronounDB hadn't answered. */
  cards: string[] = [];

  /** The time as last read, in a reply or the minute's tick: a decoration has 16 ms and asks Yapfast nothing it can keep, the clock included. */
  clock = 0;

  fresh(at: number) {
    return this.clock === 0 || h.saturating_sub(this.clock, at) < FRESH_MS;
  }

  tickClock() {
    const now = appNowMs();
    if (now > 0) {
      this.clock = now;
    }
    return this.clock;
  }

  ask(method: string, payload: Json | object, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  static uses_discord(source: string) {
    return source !== "pdb";
  }

  static uses_pronoundb(source: string) {
    return source !== "discord";
  }

  /** Discord's pronouns for someone, asking when they aren't kept. */
  discordFor(server: string, person: string) {
    const key = [server, person];
    const getResult = h.get(this.discord, key);
    if (
      getResult != null &&
      (() => {
        const [at] = getResult;
        return this.fresh(at);
      })()
    ) {
      const [, pronouns] = getResult;
      return h.clone(pronouns);
    } else if (getResult != null) {
      h.remove(this.asked, key);
    }
    if (h.insert(this.asked, h.clone(key))) {
      h.push_back(this.queue, key);
      this.pump();
    }
    return h.and_then(h.get(this.discord, [server, person]), (item) => {
      const pronouns = item[1];
      return h.clone(pronouns);
    });
  }

  /** PronounDB's codes for someone, asking when they aren't kept. */
  pronoundbFor(person: string) {
    const getResult = h.get(this.pronoundb, person);
    if (
      getResult != null &&
      (() => {
        const [at] = getResult;
        return this.fresh(at);
      })()
    ) {
      const [, codes] = getResult;
      return h.clone(codes);
    } else if (getResult != null) {
      h.remove(this.pdb_asked, person);
    }
    if (is_snowflake(person) && h.insert(this.pdb_asked, person)) {
      h.push_back(this.pdb_queue, person);
      if (!this.pdb_waiting) {
        this.pdb_waiting = true;
        post("timers.after", {
          interval_ms: 300,
          tag: "pronoundb",
        });
      }
    }
    return h.map(h.get(this.pronoundb, person), (item) => {
      const codes = item[1];
      return h.clone(codes);
    });
  }

  /** Sends at most one profile read, then waits `PACE_MS` for the next. */
  pump() {
    if (this.pump_waiting || this.reading.length >= IN_FLIGHT) return;
    const now = this.clock;
    if (windowFull(this.read_times, now)) {
      if (!this.capped_logged) {
        this.capped_logged = true;
        h.log_warn(`Discord pronouns: ${READS_PER_WINDOW} profile reads in 10 minutes; the rest wait`);
      }
      const wait = Math.max(
        h.map(h.front(this.read_times), (at) => h.saturating_sub(at + READ_WINDOW_MS, now)) ?? 0,
        PACE_MS,
      );
      this.pump_waiting = true;
      post("timers.after", {
        interval_ms: wait,
        tag: "pump",
      });
      return;
    }
    this.capped_logged = false;
    const popFrontResult = h.pop_front(this.queue);
    if (popFrontResult == null) return;
    const [server, person] = popFrontResult;
    h.push_back(this.read_times, now);
    h.insert(this.reading, [h.clone(server), h.clone(person)]);
    this.pump_waiting = true;
    post("timers.after", {
      interval_ms: PACE_MS,
      tag: "pump",
    });
    const payload = h.is_empty(server)
      ? {
          person,
        }
      : {
          person,
          server,
        };
    this.ask("people.profile", payload, `profile:${server}:${person}`);
  }

  sendPronoundb() {
    if (this.pdb_batch.length !== 0) return;
    const batch = h.collect(h.map_while(h.iter(h.range(0, BATCH)), (item) => h.pop_front(this.pdb_queue)));
    if (batch.length === 0) {
      this.pdb_waiting = false;
      return;
    }
    const request = h
      .http_HttpRequest_get(`https://pronoundb.org/api/v2/lookup?platform=discord&ids=${batch.join(",")}`)
      .withHeader("Accept", "application/json")
      .withHeader("X-PronounDB-Source", "Yapfast-Ports/1.0 (UserMessagesPronouns)");
    this.pdb_batch = batch;
    this.ask("http.fetch", request ?? null, "pronoundb");
  }

  trim() {
    if (h.len(this.discord) > MOST_KEPT) {
      this.discord = h.clear(this.discord);
      this.asked = h.clear(this.asked);
    }
    if (h.len(this.pronoundb) > MOST_KEPT) {
      this.pronoundb = h.clear(this.pronoundb);
      this.pdb_asked = h.clear(this.pdb_asked);
    }
  }

  handleReply(tag: string, answer: Answer) {
    const rest = h.strip_prefix(tag, "profile:");
    if (rest != null) {
      const splitOnceResult = h.split_once(rest, ":");
      if (splitOnceResult == null) return;
      const [server, person] = splitOnceResult;
      const key = [server, person];
      h.remove(this.reading, key);
      let pronouns;
      if (h.has(answer, "ok")) {
        const profile = answer.ok;
        pronouns = h.filter(h.as_str(h.get(profile, "pronouns")), (text) => !h.is_empty(text.trim()));
      } else {
        pronouns = undefined;
      }
      const askResult = this.host.ask(
        "people.get",
        {
          person,
        },
        "person",
      );
      if (askResult != null && h.has(askResult, "ok")) {
        const seen = askResult.ok;
        if (h.as_bool(h.get(seen, "bot")) === true) {
          h.insert(this.bots, person);
        }
      }
      const changed = !h.equal(
        h.map(h.get(this.discord, key), (item) => item[1]),
        pronouns,
      );
      const now = this.tickClock();
      h.insert(this.discord, key, [now, pronouns]);
      this.trim();
      if (changed) {
        redecorate();
      }
      return;
    }
    if (tag === "pronoundb") {
      const batch = h.take(this.pdb_batch, (next) => (this.pdb_batch = next));
      let read;
      const bodyTextResult = httpBodyText(answer);
      if (!h.failed(bodyTextResult) && bodyTextResult[0] === 200) {
        const body = bodyTextResult[1];
        read = readPronoundb(body, batch);
      } else if (!h.failed(bodyTextResult)) {
        const status = bodyTextResult[0];
        h.log_warn(`PronounDB answered ${status}`);
        read = h.collect(h.map(h.iter(batch), (id) => [h.clone(id), []]));
      } else if (h.failed(bodyTextResult)) {
        const why = bodyTextResult.failure;
        h.log_warn(`PronounDB: ${why}`);
        read = h.collect(h.map(h.iter(batch), (id) => [h.clone(id), []]));
      }
      const now = this.tickClock();
      let any = false;
      for (const item of h.items(read)) {
        const [id, codes] = item;
        any = !h.is_empty(codes) || any;
        if (h.remove(this.cards, id) && !h.is_empty(codes)) {
          refresh_identity(id);
        }
        h.insert(this.pronoundb, id, [now, codes]);
      }
      this.trim();
      if (any) {
        redecorate();
      }
      if (this.pdb_queue.length === 0) {
        this.pdb_waiting = false;
      } else {
        post("timers.after", {
          interval_ms: 2000,
          tag: "pronoundb",
        });
      }
    }
  }

  /** The badge words and tooltip for someone in a server, from what is kept. */
  withShown(server: string, person: string) {
    try {
      const source = this.host.string("source");
      const format = this.host.string("format");
      const discord = Pronouns.uses_discord(source) ? this.discordFor(server, person) : undefined;
      const pronoundb = Pronouns.uses_pronoundb(source) ? this.pronoundbFor(person) : undefined;
      const pdbWords = h.and_then(pronoundb, (codes) => pronoundbWords(codes, format));
      const requireValueResult = h.requireValue(
        choose(
          source,
          discord,
          h.map(pdbWords, (item) => {
            const short = item[0];
            return h.as_str(short);
          }),
        ),
      );
      const [text, fromPdb] = requireValueResult;
      if (fromPdb) {
        const sentence =
          h.map(pdbWords, (item) => {
            const sentence = item[1];
            return h.clone(sentence);
          }) ?? "";
        return [text, `Pronouns · PronounDB: ${sentence}`];
      } else {
        return [formatted(text, format), "Pronouns"];
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  decorate(request: DecorateRequest) {
    try {
      if (!this.host.boolean("messages") || (request.own && !this.host.boolean("self"))) return;
      const person = bare(request.author);
      if (h.contains(this.bots, person)) return;
      let nextServer;
      const roomPartsResult = room_parts(request.room);
      if (roomPartsResult != null && roomPartsResult[0] !== "@me") {
        const server = roomPartsResult[0];
        nextServer = bare(server);
      } else {
        nextServer = "";
      }
      const requireValueResult = h.requireValue(this.withShown(nextServer, person));
      const [text, tooltip] = requireValueResult;
      return Decoration.author([
        AuthorBadge.create(text, this.host.string("tone")).tip(tooltip),
      ]).intoAnswer();
    } catch (error) {
      return h.propagate(error);
    }
  }

  identity(request: Person) {
    try {
      const source = this.host.string("source");
      if (
        !this.host.boolean("profile") ||
        !Pronouns.uses_pronoundb(source) ||
        (request.own && !this.host.boolean("self"))
      )
        return;
      const person = bare(request.person);
      let nextCodes;
      const codes = this.pronoundbFor(person);
      if (codes != null) {
        nextCodes = codes;
      } else {
        h.insert(this.cards, person);
        return;
      }
      const format = this.host.string("format");
      const requireValueResult = h.requireValue(pronoundbWords(nextCodes, format));
      const short = requireValueResult[0];
      if (source === "prefer_discord") {
        const server = h.map(h.as_str(request.server), bare) ?? "";
        if (
          h.is_some_and(h.get(this.discord, [server, person]), (item) => {
            const kept = item[1];
            return kept != null;
          })
        )
          return;
      }
      return {
        pronouns: short,
      };
    } catch (error) {
      return h.propagate(error);
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    page();
    this.tickClock();
    post("timers.every", {
      interval_ms: 60_000,
      tag: "clock",
    });
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      redecorate();
      if (
        answers.settings.some(
          (key) => key === "source" || key === "format" || key === "profile" || key === "self",
        )
      ) {
        refresh_identity(undefined);
      }
    }
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleTimer(tag: string) {
    if (tag === "pronoundb") {
      this.sendPronoundb();
    } else if (tag === "pump") {
      this.pump_waiting = false;
      this.tickClock();
      this.pump();
    } else if (tag === "clock") {
      this.tickClock();
    }
  }
}

const plugin = new Pronouns();
register({
  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
  },

  identity(request) {
    return plugin.identity(request);
  },

  activate() {
    plugin.activate();
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
  },
});
