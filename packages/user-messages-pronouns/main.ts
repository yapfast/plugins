import { register, type Answer, type Batch, type Json, type Person } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_array as asArray,
  as_bool as asBoolean,
  as_str as asString,
  clone,
  collect,
  equal,
  extended,
  failed,
  filter as filterValue,
  front,
  get as getField,
  has as hasField,
  http_HttpRequest_get as httpGet,
  hydrate,
  insert,
  is_alphabetic as isAlphabetic,
  is_empty as isEmpty,
  is_some_and as matchesValue,
  items,
  iter as sequence,
  json,
  log_warn as logWarn,
  map as mapValue,
  map_while as mapWhile,
  range,
  remove,
  split as splitText,
  split_once as splitOnce,
  take,
  trim as kitTrim,
} from "../../kit/helpers";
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
  while (matchesValue(front(times), (at) => Math.max(0, now - at) >= READ_WINDOW_MS)) {
    times.shift();
  }
  return times.length >= READS_PER_WINDOW;
}

/** Pronouns in the case asked: `lowercase`, `capitalized` (each part's first letter), or as they were written. */
export function formatted(pronouns: string, format: string) {
  const oneLine = collect(
    filterValue(mapValue(splitText(pronouns, ["\n", "\r"]), kitTrim), (part) => !isEmpty(part)),
  ).join(" ");
  if (format === "lowercase") return oneLine.toLowerCase();
  if (format === "capitalized") {
    let out = "";
    let start = true;
    for (const c of oneLine) {
      if (start && isAlphabetic(c)) {
        out = extended(out, c.toUpperCase());
        start = false;
      } else {
        out += c;
        start = c === "/" || c === " " || c === "-";
      }
    }
    return out;
  }
  return oneLine;
}

/** What a PronounDB set of codes says: the words for a badge, and the whole sentence for its tooltip; `undefined` when no pronouns are set. */
export function pronoundbWords(codes: string[], format: string) {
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
  const nextCodes = codes.map((item) => item).filter((code) => full(code) != null);
  if (nextCodes.length === 0) return;
  if (nextCodes.length === 1) {
    const one = nextCodes[0];
    const full1 = full(one);
    if (full1 == null) return;
    const [short, sentence] = full1;
    const special = !!(one === "any" || one === "other" || one === "ask" || one === "avoid");
    const nextShort = special || format !== "lowercase" ? short : short.toLowerCase();
    return [nextShort, sentence];
  } else {
    const joined = nextCodes.map((code) => formatted(code, "capitalized")).join("/");
    const shown = format === "lowercase" ? joined.toLowerCase() : joined;
    return [shown, joined];
  }
}
export function readPronoundb(body: string, asked: string[]) {
  const answer = json(body) ?? null;
  return Object.fromEntries(
    asked.map((id) => {
      const codes = (asArray(answer[id]?.sets?.en) ?? [])
        .map((item) => asString(item))
        .filter((item) => item != null);
      return [id, codes];
    }),
  );
}

/** Which answer shows, for a source setting: Discord's, PronounDB's, or one preferred over the other. */
export function choose(source: string, discord: string | undefined, pronoundb: string | undefined) {
  const nextDiscord = discord?.trim() ? ([discord, false] as const) : undefined;
  const nextPronoundb = pronoundb ? ([pronoundb, true] as const) : undefined;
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
  const rows = uiLib.group("Pronouns", [form(["format", "source", "tone"])]);
  rows.push(...uiLib.group("Where they show", [form(["self", "messages", "profile"])]));
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}
const host = new Host();
/** Discord's pronouns by (server, person); `undefined` for none set. */
let currentDiscord: Record<string, any> = Object.create(null);
/** PronounDB's codes by person. */
let currentPronoundb: Record<string, [number, string[]]> = Object.create(null);
const bots: string[] = [];
const queue: [string, string][] = [];
const reading: [string, string][] = [];
/** When profile reads were sent, for the cap. */
const readTimes: number[] = [];
/** A "pump" timer is running: the next read waits for it. */
let pumpWaiting = false;
let cappedLogged = false;
let currentAsked: [string, string][] = [];
const pdbQueue: string[] = [];
let pdbAsked: string[] = [];
let pdbWaiting = false;
/** The ids of the PronounDB request in flight. */
let pdbBatch: string[] = [];
/** People whose profile card asked while PronounDB hadn't answered. */
const cards: string[] = [];
/** The time as last read, in a reply or the minute's tick: a decoration has 16 ms and asks Yapfast nothing it can keep, the clock included. */
let clock = 0;
function fresh(at: number) {
  return clock === 0 || Math.max(0, clock - at) < FRESH_MS;
}
function tickClock() {
  const now = appNowMs();
  if (now > 0) {
    clock = now;
  }
  return clock;
}
function ask(method: string, payload: Json | object, tag: string) {
  const answer = host.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}
function usesDiscord(source: string) {
  return source !== "pdb";
}
function usesPronoundb(source: string) {
  return source !== "discord";
}
/** Discord's pronouns for someone, asking when they aren't kept. */
function discordFor(server: string, person: string) {
  const key: [string, string] = [server, person];
  const field = getField(currentDiscord, key);
  if (
    field != null &&
    (() => {
      const [at] = field;
      return fresh(at);
    })()
  ) {
    const [, pronouns] = field;
    return clone(pronouns);
  }
  if (field != null) {
    remove(currentAsked, key);
  }
  if (insert(currentAsked, clone(key))) {
    queue.push(key);
    pump();
  }
  return andThen(getField(currentDiscord, [server, person]), (item) => {
    const pronouns = item[1];
    return clone(pronouns);
  });
}
/** PronounDB's codes for someone, asking when they aren't kept. */
function pronoundbFor(person: string) {
  const getResult = getField(currentPronoundb, person);
  if (
    getResult != null &&
    (() => {
      const [at] = getResult;
      return fresh(at);
    })()
  ) {
    const [, codes] = getResult;
    return clone(codes);
  }
  if (getResult != null) {
    remove(pdbAsked, person);
  }
  if (is_snowflake(person) && insert(pdbAsked, person)) {
    pdbQueue.push(person);
    if (!pdbWaiting) {
      pdbWaiting = true;
      post("timers.after", {
        interval_ms: 300,
        tag: "pronoundb",
      });
    }
  }
  return mapValue(getField(currentPronoundb, person), (item) => {
    const codes = item[1];
    return clone(codes);
  });
}
/** Sends at most one profile read, then waits `PACE_MS` for the next. */
function pump() {
  if (pumpWaiting || reading.length >= IN_FLIGHT) return;
  const now = clock;
  if (windowFull(readTimes, now)) {
    if (!cappedLogged) {
      cappedLogged = true;
      logWarn(`Discord pronouns: ${READS_PER_WINDOW} profile reads in 10 minutes; the rest wait`);
    }
    const wait = Math.max(
      mapValue(front(readTimes), (at) => Math.max(0, at + READ_WINDOW_MS - now)) ?? 0,
      PACE_MS,
    );
    pumpWaiting = true;
    post("timers.after", {
      interval_ms: wait,
      tag: "pump",
    });
    return;
  }
  cappedLogged = false;
  const popFrontResult = queue.shift();
  if (popFrontResult == null) return;
  const [server, person] = popFrontResult;
  readTimes.push(now);
  insert(reading, [clone(server), clone(person)]);
  pumpWaiting = true;
  post("timers.after", {
    interval_ms: PACE_MS,
    tag: "pump",
  });
  const payload = isEmpty(server)
    ? {
        person,
      }
    : {
        person,
        server,
      };
  ask("people.profile", payload, `profile:${server}:${person}`);
}
function sendPronoundb() {
  if (pdbBatch.length !== 0) return;
  const batch = collect(mapWhile(sequence(range(0, BATCH)), (item) => pdbQueue.shift()));
  if (batch.length === 0) {
    pdbWaiting = false;
    return;
  }
  const request = httpGet(`https://pronoundb.org/api/v2/lookup?platform=discord&ids=${batch.join(",")}`)
    .withHeader("Accept", "application/json")
    .withHeader("X-PronounDB-Source", "Yapfast-Ports/1.0 (UserMessagesPronouns)");
  pdbBatch = batch;
  ask("http.fetch", request ?? null, "pronoundb");
}
function trim() {
  if (Object.keys(currentDiscord).length > MOST_KEPT) {
    currentDiscord = Object.create(null);
    currentAsked = [];
  }
  if (Object.keys(currentPronoundb).length > MOST_KEPT) {
    currentPronoundb = Object.create(null);
    pdbAsked = [];
  }
}
function handleReply(tag: string, answer: Answer) {
  const rest = tag.startsWith("profile:") ? tag.slice("profile:".length) : undefined;
  if (rest != null) {
    const parts = splitOnce(rest, ":");
    if (parts == null) return;
    const [server, person] = parts;
    const key: [string, string] = [server, person];
    remove(reading, key);
    let pronouns;
    if (hasField(answer, "ok")) {
      const profile = answer.ok;
      pronouns = filterValue(asString(getField(profile, "pronouns")), (text) => !(text.trim().length === 0));
    } else {
      pronouns = undefined;
    }
    const reply = host.ask(
      "people.get",
      {
        person,
      },
      "person",
    );
    if (reply != null && hasField(reply, "ok")) {
      const seen = reply.ok;
      if (asBoolean(getField(seen, "bot")) === true) {
        insert(bots, person);
      }
    }
    const changed = !equal(getField(currentDiscord, key)?.[1], pronouns);
    const now = tickClock();
    insert(currentDiscord, key, [now, pronouns]);
    trim();
    if (changed) {
      redecorate();
    }
    return;
  }
  if (tag === "pronoundb") {
    const batch = take(pdbBatch, (next) => (pdbBatch = next));
    let read;
    const response = httpBodyText(answer);
    if (!failed(response) && response[0] === 200) {
      const body = response[1];
      read = readPronoundb(body, batch);
    } else if (!failed(response)) {
      const status = response[0];
      logWarn(`PronounDB answered ${status}`);
      read = collect(mapValue(sequence(batch), (id) => [clone(id), []]));
    } else if (failed(response)) {
      const why = response.failure;
      logWarn(`PronounDB: ${why}`);
      read = collect(mapValue(sequence(batch), (id) => [clone(id), []]));
    }
    const now = tickClock();
    let any = false;
    for (const [id, codes] of items(read)) {
      any = !isEmpty(codes) || any;
      if (remove(cards, id) && !isEmpty(codes)) {
        refresh_identity(id);
      }
      currentPronoundb[id] = [now, codes];
    }
    trim();
    if (any) {
      redecorate();
    }
    if (pdbQueue.length === 0) {
      pdbWaiting = false;
    } else {
      post("timers.after", {
        interval_ms: 2000,
        tag: "pronoundb",
      });
    }
  }
}
/** The badge words and tooltip for someone in a server, from what is kept. */
function withShown(server: string, person: string) {
  const source = host.string("source");
  const format = host.string("format");
  const discord = usesDiscord(source) ? discordFor(server, person) : undefined;
  const pronoundb = usesPronoundb(source) ? pronoundbFor(person) : undefined;
  const pdbWords = andThen(pronoundb, (codes) => pronoundbWords(codes, format));
  const choose1 = choose(
    source,
    discord,
    mapValue(pdbWords, (item) => {
      const short = item[0];
      return asString(short);
    }),
  );
  if (choose1 == null) return;
  const [text, fromPdb] = choose1;
  if (fromPdb) {
    const sentence =
      mapValue(pdbWords, (item) => {
        const sentence = item[1];
        return clone(sentence);
      }) ?? "";
    return [text, `Pronouns · PronounDB: ${sentence}`];
  }
  return [formatted(text, format), "Pronouns"];
}
function decorate(request: DecorateRequest) {
  if (!host.boolean("messages") || (request.own && !host.boolean("self"))) return;
  const person = bare(request.author);
  if (bots.includes(person)) return;
  let nextServer;
  const roomPartsResult = room_parts(request.room);
  if (roomPartsResult != null && roomPartsResult[0] !== "@me") {
    const server = roomPartsResult[0];
    nextServer = bare(server);
  } else {
    nextServer = "";
  }
  const shown = withShown(nextServer, person);
  if (shown == null) return;
  const [text, tooltip] = shown;
  return Decoration.author([AuthorBadge.create(text, host.string("tone")).tip(tooltip)]).intoAnswer();
}
function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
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
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
}
function handleTimer(tag: string) {
  if (tag === "pronoundb") {
    sendPronoundb();
  } else if (tag === "pump") {
    pumpWaiting = false;
    tickClock();
    pump();
  } else if (tag === "clock") {
    tickClock();
  }
}
register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  identity(request: Person) {
    const source = host.string("source");
    if (!host.boolean("profile") || !usesPronoundb(source) || (request.own && !host.boolean("self"))) return;
    const person = bare(request.person);
    let nextCodes;
    const codes = pronoundbFor(person);
    if (codes != null) {
      nextCodes = codes;
    } else {
      if (!cards.includes(person)) cards.push(person);
      return;
    }
    const format = host.string("format");
    const requireValueResult = pronoundbWords(nextCodes, format);
    if (requireValueResult == null) return;
    const short = requireValueResult[0];
    if (source === "prefer_discord") {
      const server = mapValue(asString(request.server), bare) ?? "";
      if (
        matchesValue(getField(currentDiscord, [server, person]), (item) => {
          const kept = item[1];
          return kept != null;
        })
      )
        return;
    }
    return {
      pronouns: short,
    };
  },
  activate() {
    host.load(manifest);
    host.read_all();
    page();
    tickClock();
    post("timers.every", {
      interval_ms: 60_000,
      tag: "clock",
    });
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
  },
});
