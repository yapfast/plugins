import { register, type Answer, type Batch, type Json, type Person } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  asArray,
  asBoolean,
  asString,
  clone,
  equal,
  isFailure,
  getField,
  hasField,
  httpGet,
  hydrate,
  isAlphabetic,
  parseJson as json,
  logWarn,
  split as splitText,
  splitOnce,
  trim as kitTrim,
  removeValue,
  addUnique,
  setField,
} from "../../kit/helpers";
import { Host, appNowMs, httpBodyText, post } from "../../kit/host";
import { AuthorBadge, DecorateRequest, Decoration, redecorate, refreshIdentity } from "../../kit/index";
import { discordId, isSnowflake, roomParts } from "../../kit/text";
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
  while (times?.[0] != null && Math.max(0, now - times?.[0]) >= READ_WINDOW_MS) {
    times.shift();
  }
  return times.length >= READS_PER_WINDOW;
}

/** Pronouns in the case asked: `lowercase`, `capitalized` (each part's first letter), or as they were written. */
export function formatted(pronouns: string, format: string) {
  const oneLine = splitText(pronouns, ["\n", "\r"])
    .map(kitTrim)
    .filter((part) => part.length !== 0)
    .join(" ");
  if (format === "lowercase") return oneLine.toLowerCase();
  if (format === "capitalized") {
    let out = "";
    let start = true;
    for (const c of oneLine) {
      if (start && isAlphabetic(c)) {
        out = out + c.toUpperCase();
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
      const codes = (asArray(answer?.[id]?.sets?.en) ?? [])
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
  return discordId(id) ?? id;
}

/** The settings page: the manifest's form in two groups. */
export function page() {
  const form = (keys: string[]) => uiLib.row([uiLib.settingsForm(keys)]);
  const rows = uiLib.group("Pronouns", [form(["format", "source", "tone"])]);
  rows.push(...uiLib.group("Where they show", [form(["self", "messages", "profile"])]));
  uiLib.setSlot("settings.page", uiLib.tree(rows));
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
    removeValue(currentAsked, key);
  }
  if (addUnique(currentAsked, clone(key))) {
    queue.push(key);
    pump();
  }
  const value = getField(currentDiscord, [server, person]);
  return value == null ? undefined : clone(value[1]);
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
    removeValue(pdbAsked, person);
  }
  if (isSnowflake(person) && addUnique(pdbAsked, person)) {
    pdbQueue.push(person);
    if (!pdbWaiting) {
      pdbWaiting = true;
      post("timers.after", {
        interval_ms: 300,
        tag: "pronoundb",
      });
    }
  }
  const matchedValue = getField(currentPronoundb, person);
  return matchedValue == null ? undefined : clone(matchedValue[1]);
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
      (readTimes?.[0] == null ? undefined : Math.max(0, readTimes?.[0] + READ_WINDOW_MS - now)) ?? 0,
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
  addUnique(reading, [server, person]);
  pumpWaiting = true;
  post("timers.after", {
    interval_ms: PACE_MS,
    tag: "pump",
  });
  const payload =
    server.length === 0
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
  const batch = pdbQueue.splice(0, BATCH);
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
    removeValue(reading, key);
    let pronouns;
    if (hasField(answer, "ok")) {
      const profile = answer.ok;
      const rawPronouns = asString(getField(profile, "pronouns"));
      pronouns = rawPronouns != null && !(rawPronouns.trim().length === 0) ? rawPronouns : undefined;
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
        addUnique(bots, person);
      }
    }
    const changed = !equal(getField(currentDiscord, key)?.[1], pronouns);
    const now = tickClock();
    setField(currentDiscord, key, [now, pronouns]);
    trim();
    if (changed) {
      redecorate();
    }
    return;
  }
  if (tag === "pronoundb") {
    const batch = pdbBatch.splice(0);
    let read;
    const response = httpBodyText(answer);
    if (!isFailure(response) && response[0] === 200) {
      const body = response[1];
      read = readPronoundb(body, batch);
    } else if (!isFailure(response)) {
      const status = response[0];
      logWarn(`PronounDB answered ${status}`);
      read = batch.map((id): [string, string[]] => [id, []]);
    } else if (isFailure(response)) {
      const why = response.failure;
      logWarn(`PronounDB: ${why}`);
      read = batch.map((id): [string, string[]] => [id, []]);
    }
    const now = tickClock();
    let any = false;
    for (const [id, codes] of Array.isArray(read) ? read : Object.entries(read ?? {})) {
      any = codes.length !== 0 || any;
      if (removeValue(cards, id) && codes.length !== 0) {
        refreshIdentity(id);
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
  const pdbWords = pronoundb == null ? undefined : pronoundbWords(pronoundb, format);
  const choose1 = choose(source, discord, pdbWords == null ? undefined : pdbWords[0]);
  if (choose1 == null) return;
  const [text, fromPdb] = choose1;
  if (fromPdb) {
    const sentence = (pdbWords == null ? undefined : pdbWords[1]) ?? "";
    return [text, `Pronouns · PronounDB: ${sentence}`];
  }
  return [formatted(text, format), "Pronouns"];
}
function decorate(request: DecorateRequest) {
  if (!host.boolean("messages") || (request.own && !host.boolean("self"))) return;
  const person = bare(request.author);
  if (bots.includes(person)) return;
  let nextServer;
  const roomPartsResult = roomParts(request.room);
  if (roomPartsResult != null && roomPartsResult[0] !== "@me") {
    const server = roomPartsResult[0];
    nextServer = bare(server);
  } else {
    nextServer = "";
  }
  const shown = withShown(nextServer, person);
  if (shown == null) return;
  const [text, tooltip] = shown;
  return Decoration.author([AuthorBadge.create(text, host.string("tone")).tip(tooltip)]).toAnswer();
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
      refreshIdentity(undefined);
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
    const short = pronoundbWords(nextCodes, format)?.[0];
    if (short == null) return;
    if (source === "prefer_discord") {
      const rawServer = asString(request.server);
      const server = (rawServer == null ? undefined : bare(rawServer)) ?? "";
      const matchedValue3 = getField(currentDiscord, [server, person]);
      if (matchedValue3 != null && matchedValue3[1] != null) return;
    }
    return {
      pronouns: short,
    };
  },
  activate() {
    host.load(manifest);
    host.readAll();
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
