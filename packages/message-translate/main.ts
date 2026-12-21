import {
  register,
  type Answer as SdkAnswer,
  type Batch,
  type Event,
  type Json,
  type MessageView,
  post,
} from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_array as asArray,
  as_f64 as asNumber,
  as_str as asString,
  chars as dataChars,
  clamp,
  clone,
  contains,
  dedup,
  eq_ignore_ascii_case as eqIgnoreAsciiCase,
  failed,
  find as findItem,
  get as getField,
  has as hasField,
  http_HttpRequest_post as httpPost,
  hydrate,
  insert,
  integer,
  isMessage,
  is_alphabetic as isAlphabetic,
  is_alphanumeric as isAlphanumeric,
  is_ascii_alphanumeric as isAsciiAlphanumeric,
  is_ascii_digit as isAsciiDigit,
  is_ascii_hexdigit as isAsciiHexdigit,
  is_some_and as matchesValue,
  is_whitespace as isWhitespace,
  json,
  len_utf8 as utf8Length,
  map as mapOptional,
  next_back as nextBack,
  ok as success,
  range,
  remove,
  retain,
  split_once as splitOnce,
  strip_prefix as stripPrefix,
  to_string as stringify,
  trim_end_matches as trimEndMatches,
  trim_matches as trimMatches,
  truncate,
} from "../../kit/helpers";
import { formSections } from "../../kit/form";
import {
  Host,
  appNowMs,
  getStored,
  httpBodyText,
  integerSetting,
  numericSetting,
  putStored,
} from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import { LANGUAGES, code as languagesCode, name as languagesName } from "./languages";
import { Labels as PeopleLabels, Picker as PeoplePicker } from "../../kit/people";
import { Labels as ScopeLabels, Named, Picker as ScopePicker } from "../../kit/scope";
import { discord_id, person_id, room_parts, url_encode } from "../../kit/text";
import * as ui from "../../kit/ui";

export const KEPT = 1000;
export const PAUSE_MS = 60_000;
export const DEEPL_WEB_GAP_MS = 1500;
export const SHOWN = 64;
export const ADD_LANGUAGE = "Add a language";
export const AUTO = [
  ["Automatic translation", ["automatic", "include_private", "skip_own", "skip_bots", "skip_junk"]],
];
export const LIMITS = [
  ["Limits", ["longest", "per_minute"]],
  ["Service", ["engine", "deepl_key", "confidence"]],
];
export const SHOW = [["Under the message", ["show_indicator", "show_original"]]];
export const OWN = ["target_language", "language_filter"];
export const SLANG = [
  "wdym",
  "wym",
  "wyd",
  "wyll",
  "wyp",
  "omw",
  "otw",
  "omfg",
  "uwu",
  "owo",
  "idgaf",
  "dgaf",
  "idek",
  "ime",
  "istg",
  "iykyk",
  "hmu",
  "ama",
  "til",
  "kys",
  "sus",
  "soz",
  "urw",
  "ynk",
  "zoomer",
  "gigachad",
  "nepo",
  "eta",
  "vid",
  "hru",
  "ezpz",
  "lmaoo",
  "lmaooo",
  "sussy",
  "sumthn",
  "ggez",
  "lul",
  "lulw",
  "imk",
  "iono",
  "icymi",
  "og",
  "smol",
  "ngmi",
  "copium",
  "hopium",
  "mald",
  "wojak",
  "omegalul",
  "monkaw",
  "kekw",
  "rekt",
  "fanum",
  "wonk",
  "bussin",
  "sadge",
  "baes",
  "imba",
  "defo",
  "presh",
  "yote",
  "yike",
  "finna",
  "wat",
  "probly",
  "okies",
  "okayy",
  "ahaha",
  "yaas",
  "mwah",
  "kbai",
  "kbye",
  "wildin",
  "simpin",
  "grindin",
  "daammn",
  "ymd",
  "brainrot",
  "lol",
  "lmao",
  "rofl",
  "smh",
  "ngl",
  "tbh",
  "btw",
  "fyi",
  "pog",
  "bruh",
];
export const MARK = "ZZZATMK";

export function isCjk(c: string) {
  const codePoint = integer(c);
  return (
    (codePoint >= 0x3040 && codePoint <= 0x30ff) ||
    (codePoint >= 0x3400 && codePoint <= 0x4dbf) ||
    (codePoint >= 0x4e00 && codePoint <= 0x9fff) ||
    (codePoint >= 0xac00 && codePoint <= 0xd7af) ||
    (codePoint >= 0x0e00 && codePoint <= 0x0e7f) ||
    (codePoint >= 0xf900 && codePoint <= 0xfaff)
  );
}

/** Whether a word is something a translation would only damage: a link, an address, a mention, an `:emoji:`, a `<tag>`, a number-and-dots address. */
export function isNoiseWord(word: string) {
  const bare: string = trimMatches(
    word,
    (c: string) =>
      !!(c === "(" || c === ")" || c === "," || c === "." || c === "!" || c === "?" || c === ";"),
  );
  if (!bare?.length) return false;
  const lower = bare.toLowerCase();
  if (lower.startsWith("http://") || lower.startsWith("https://") || lower.startsWith("www.")) return true;
  if (bare.startsWith("@")) return true;
  if (bare.startsWith("<") && bare.endsWith(">")) return true;
  if (
    bare.length > 2 &&
    bare.startsWith(":") &&
    bare.endsWith(":") &&
    [...bare.slice(1, bare.length - 1)].every((c) => isAlphanumeric(c) || c === "_")
  )
    return true;
  const selectedParts = splitOnce(bare, "@");
  if (selectedParts != null) {
    const [user, domain] = selectedParts;
    if ((user?.length ?? 0) > 0 && domain.includes(".") && !domain.startsWith(".") && !domain.endsWith("."))
      return true;
  }
  const parts = bare.split(".");
  if (
    parts.length === 4 &&
    parts.every(
      (part) => (part?.length ?? 0) > 0 && part.length <= 3 && [...part].every((c) => isAsciiDigit(c)),
    )
  )
    return true;
  const fields = splitOnce(bare, "/");
  if (fields != null) {
    const [host, path] = fields;
    if (
      (path?.length ?? 0) > 0 &&
      host.includes(".") &&
      [...host].every((c) => isAsciiAlphanumeric(c) || c === "." || c === "-")
    )
      return true;
  }
  return false;
}

/** Byte ranges of what stays out of a request: code, spoilers, noise words. */
export function noiseSpans(text: string) {
  const spans = [];
  let at = 0;
  while (at < text.length) {
    const rest = text.slice(at);
    const fenced = (open: string) =>
      mapOptional(
        andThen(stripPrefix(rest, open), (after) => findItem(after, open)),
        (end) => open.length * 2 + end,
      );
    const len = fenced("```") ?? fenced("||") ?? fenced("`");
    if (len != null) {
      spans.push([at, at + len]);
      at += len;
      continue;
    }
    const c = dataChars(rest).next() ?? " ";
    const startsWord = at === 0 || matchesValue(nextBack(dataChars(text.slice(0, at))), isWhitespace);
    if (startsWord && !isWhitespace(c)) {
      const end = findItem(rest, isWhitespace) ?? rest.length;
      if (isNoiseWord(rest.slice(0, end))) {
        spans.push([at, at + end]);
      }
      at += Math.max(end, utf8Length(c));
      continue;
    }
    at += utf8Length(c);
  }
  return spans;
}

/** `text` without its noise, as BetterDiscord strips it before judging it. */
export function stripped(text: string) {
  let out = "";
  let last = 0;
  for (const [start, end] of noiseSpans(text)) {
    out += text.slice(last, start);
    out += " ";
    last = end;
  }
  out += text.slice(last);
  return out.trim();
}

/** `text` with its noise swapped for `[ZZZATMK<n>]`, and the noise. */
export function mask(text: string): [string, string[]] {
  let out = "";
  const tokens = [];
  let last = 0;
  for (const [start, end] of noiseSpans(text)) {
    out += text.slice(last, start);
    out += `[${MARK}${tokens.length}]`;
    tokens.push(text.slice(start, end));
    last = end;
  }
  out += text.slice(last);
  return [out, tokens];
}

/** The noise back in a translation. The service may change the marker's case, space it, or change its brackets; a marker it lost is not put back. */
export function unmask(text: string, tokens: string[]) {
  return text.replace(
    /(?:[\[【［]\s*)?ZZZATMK(\d+)(?:\s*[\]】］])?/gi,
    (_, index) => tokens[Number(index)] ?? "",
  );
}

/** Whether `text` (already stripped) is not worth a request: BetterDiscord's `junk`. */
export function junk(text: string) {
  const lower = text.trim().toLowerCase();
  const word = trimEndMatches(lower, ["!", "?", ".", ","]);
  if (SLANG.includes(word)) return true;
  const consonants = (word: string) => /^[bcdfghjklmnpqrstvwxz]{2,6}$/.test(word);
  if (consonants(word)) return true;
  const words = lower.split(/\s+/u).filter(Boolean);
  const letters = [...text].filter((c) => isAlphabetic(c)).length;
  if (words.length < 2) {
    const chars = [...text];
    if (/([\s\S])\1{3}/u.test(text)) return true;
    const squeezed = chars.slice();
    dedup(squeezed);
    if ([...text].every((c) => c >= " " && c <= "~") && squeezed.length < 3) return true;
  }
  if (letters < 2 && ![...text].some(isCjk)) return true;
  if (text.length >= 12 && [...text].every((c) => isAsciiHexdigit(c))) return true;
  if ([...text].every((c) => isWhitespace(c) || "-=*_~`>|[]()".includes(c))) return true;
  const total = [...text].length;
  if (total >= 8 && letters / total < 0.4) return true;
  const parts = splitOnce(lower, "d");
  if (parts != null) {
    const [count, rest] = parts;
    if (
      (count?.length ?? 0) > 0 &&
      [...count].every((c) => isAsciiDigit(c)) &&
      matchesValue(dataChars(rest).next(), (c) => isAsciiDigit(c))
    )
      return true;
  }
  return words.length >= 3 && words.every((w) => w === words[0]);
}

/** Whether a translation says what the message did (BetterDiscord's `shouldSkip`): every word of one is in the other. */
export function sameWords(raw: string, translated: string) {
  const words = (text: string) =>
    text
      .toLowerCase()
      .split(/[^\p{L}]+/u)
      .filter(Boolean);
  const [rawWords, transWords] = [words(raw), words(translated)] as const;
  if (rawWords.length === 0) return false;
  const [rawLower, transLower] = [raw.toLowerCase(), translated.toLowerCase()] as const;
  const inTrans = (w: string) => {
    if ([...w].length >= 3) return transLower.includes(asString(w));
    return transWords.includes(w);
  };
  const inRaw = (w: string) => {
    if ([...w].length >= 3) return rawLower.includes(asString(w));
    return rawWords.includes(w);
  };
  if (rawWords.every(inTrans) || transWords.every(inRaw)) return true;
  const removed = rawWords.filter((w) => !transWords.includes(w));
  return (
    removed.length !== 0 &&
    removed.every(
      (w) =>
        SLANG.includes(asString(w)) ||
        (contains(range(2, 6 + 1), [...w].length) && [...w].every((c) => "bcdfghjklmnpqrstvwxz".includes(c))),
    )
  );
}

/** Google's `translate_a/single`, as Equicord asks it, with the text in the body so a long message fits. */
export function google(text: string, to: string) {
  return httpPost(
    `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${url_encode(to)}&dt=t&dj=1`,
  )
    .withHeader("Content-Type", "application/x-www-form-urlencoded")
    .withBody(`q=${url_encode(text)}`);
}

/** DeepL's keyless service, as DeepTranslate asks it (the one the DeepL phone app uses). */
export function deeplWeb(text: string, to: string) {
  return httpPost("https://oneshot-free.www.deepl.com/v1/translate")
    .withHeader("Content-Type", "application/json")
    .withHeader("Authorization", "None")
    .withHeader("User-Agent", "DeepL/26.42 CFNetwork/3826.600.41 Darwin/25.0.0")
    .withBody(
      stringify({
        text: [text],
        target_lang: to.toUpperCase(),
        usage_type: "translate",
        app_information: {
          os: "iOS",
          os_version: "26.0",
          app_version: "26.42",
          app_build: "5443737",
          instance_id: "00000000-0000-4000-8000-000000000000",
        },
      }),
    );
}

/** DeepL's API with the person's own key; a key ending in `:fx` is the free one's. */
export function deeplApi(text: string, to: string, key: string) {
  const host = key.trim().endsWith(":fx") ? "api-free.deepl.com" : "api.deepl.com";
  return httpPost(`https://${host}/v2/translate`)
    .withHeader("Authorization", `DeepL-Auth-Key ${key.trim()}`)
    .withHeader("Content-Type", "application/x-www-form-urlencoded")
    .withBody(`text=${url_encode(text)}&target_lang=${url_encode(to.toUpperCase())}`);
}

export function readAnswer(body: string) {
  const value = success(json(body));
  if (value == null) return;
  const selectedSentences = asArray(value?.sentences);
  if (selectedSentences != null) {
    const sentences = selectedSentences;
    const text = sentences
      .map((s) => asString(s?.trans))
      .filter((value) => value != null)
      .join("");
    return {
      text,
      from: (asString(value?.src) ?? "?").trim().toLowerCase(),
      confidence: asNumber(value?.confidence),
    } satisfies Answer;
  }
  const first = value?.translations?.[0];
  if (typeof first?.text !== "string") return;
  return {
    text: first.text,
    from: (asString(first?.detected_source_language) ?? "?").toLowerCase(),
    confidence: undefined,
  } satisfies Answer;
}

/** Whether `from` is on the list: `zh` matches `zh-cn`, `zh-cn` only itself. */
export function listed(list: string[], from: string) {
  const nextFrom = from.toLowerCase();
  return list.some((code) => {
    const nextCode = code.toLowerCase();
    return nextCode === nextFrom || (!nextCode.includes("-") && nextFrom.split("-")[0] === nextCode);
  });
}

export function remember<T>(map: Record<string, T>, order: string[], id: string, value: T) {
  if (insert(map, id, value) == null) {
    order.push(id);
    while (order.length > KEPT) {
      const old = order.shift();
      if (old != null) {
        delete map[old];
      }
    }
  }
}

/** The languages a dropdown offers: those whose name or code holds `find`, the current one first when the search left it out, at most [`SHOWN`]. */
export function options(find: string, current: string) {
  const nextFind = find.trim().toLowerCase();
  const shown = LANGUAGES.filter(
    ([code, name]) =>
      nextFind.length === 0 || name.toLowerCase().includes(nextFind) || code.toLowerCase() === nextFind,
  ).map(([code, name]) => [code, name]);
  if (
    current.length !== 0 &&
    !shown.some((item) => {
      const code = item[0];
      return eqIgnoreAsciiCase(code, current);
    })
  ) {
    shown.unshift([current, languagesName(current)]);
  }
  truncate(shown, SHOWN);
  return shown;
}

export function codeOf(name: string) {
  return LANGUAGES.find((item) => {
    const known = item[1];
    return known === name;
  })?.[0];
}

export interface Answer {
  text: string;

  /** The language it detected, lower case. */
  from: string;

  /** Google's confidence, 0 to 1; none from DeepL. */
  confidence: number | undefined;
}

export interface Kept {
  original: string;
  translated: string;
  from: string;
}

export interface Job {
  id: string;
  text: string;

  /** Asked for from the menu: shown whatever the filters say. */
  forced: boolean;
}

const currentHost = new Host();
let places = ScopePicker.defaults();
let people = PeoplePicker.defaults();
let currentRoom = "";

/** Translations by message, oldest first in `order`. */
let currentKept: Record<string, Kept> = Object.create(null);
let currentOrder: string[] = [];

/** Messages not translated, with the words they had. */
let left: Record<string, string> = Object.create(null);
let leftOrder: string[] = [];
let queue: Job[] = [];
let pending: string[] = [];
let currentOut: [Job, string[]] | undefined = undefined;

/** An already sent request must finish before the next one can start. */
let discardReply = false;

/** When the requests of the last minute went out. */
const sent: number[] = [];
let lastSent = 0;
let pausedUntil = 0;
let timerArmed = false;

/** Whether an author is a bot or a webhook, by id. */
const bots: Record<string, boolean> = Object.create(null);
const probing: string[] = [];

/** The page's language search and what it last said went wrong. */
let currentFind = "";
let problem = "";
let excluded: string[] | undefined = undefined;

function getTarget() {
  return languagesCode(currentHost.string("target_language").trim()).toLowerCase();
}

function withExcluded(): string[] {
  if (excluded == null) {
    excluded = getStored(currentHost, "excluded") ?? ["en"];
  }
  return clone(excluded) ?? [];
}

function setExcluded(list: string[]) {
  putStored(currentHost, "excluded", list);
  excluded = list;
}

function forgetAll() {
  currentKept = Object.create(null);
  currentOrder = [];
  left = Object.create(null);
  leftOrder = [];
}

/** Re-evaluate visible messages under the new filters. Menu requests are independent of automatic translation, even in a private chat. */
function resetAutomatic() {
  retain(queue, (job) => {
    if (!job.forced) {
      remove(pending, job.id);
    }
    return job.forced;
  });
  if (
    matchesValue(currentOut, (item) => {
      const job = item[0];
      return !job.forced;
    })
  ) {
    discardReply = true;
  }
  left = Object.create(null);
  leftOrder = [];
  redecorate();
}

/** Remembers whether a message's author is a bot, by their id. */
function noteBot(message: MessageView) {
  const bot = !!(message.author.bot || message.webhook);
  const id = message.author.id;
  if ((id?.length ?? 0) > 0) {
    remove(probing, id);
    bots[id] = bot;
  }
}

function eligible(request: DecorateRequest) {
  const text = request.body.trim();
  if (!currentHost.boolean("automatic") || text.length === 0) return false;
  if (
    matchesValue(left[request.message], (words) => words === request.body) ||
    pending.includes(request.message)
  )
    return false;
  if (request.own && currentHost.boolean("skip_own")) return false;
  const author = person_id(request.author);
  if (!people.covers(author) || !places.scope.covers(request.room)) return false;
  const parts = room_parts(request.room);
  if (parts == null) return false;
  const server = parts[0];
  if (server === "@me" && !currentHost.boolean("include_private")) return false;
  if ([...text].length > Math.trunc(clamp(integerSetting(currentHost, "longest"), 20, 4000))) return false;
  if (currentHost.boolean("skip_junk") && junk(stripped(text))) return false;
  if (currentHost.boolean("skip_bots")) {
    const isBot = bots[author];
    if (isBot != null && isBot === true) return false;
    if (!(isBot != null && isBot === false) && isBot == null) {
      if (insert(probing, author)) {
        const id = stripPrefix(request.message, "e:") ?? request.message;
        ask(
          "messages.get",
          {
            room: request.room,
            message: id,
          },
          `get:${request.message}`,
        );
      }
      return false;
    }
  }
  return true;
}

function enqueue(job: Job) {
  if (insert(pending, job.id)) {
    if (job.forced) {
      queue.unshift(job);
    } else {
      queue.push(job);
    }
  }
  arm(50);
}

function arm(afterMs: number) {
  if (!timerArmed) {
    timerArmed = true;
    post("timers.after", {
      interval_ms: Math.max(afterMs, 10),
      tag: "drain",
    });
  }
}

/** Sends the next message waiting, when the limits allow it; otherwise wakes again when they will. */
function pump(): void {
  if (currentOut != null || queue.length === 0) return;
  const now = appNowMs();
  const forced = matchesValue(queue[0], (job) => job.forced);
  if (now < pausedUntil && !forced) return arm(pausedUntil - now + 50);
  const engine = currentHost.string("engine");
  const gap = engine === "deepl_web" ? DEEPL_WEB_GAP_MS : 0;
  if (!forced && lastSent !== 0 && now < lastSent + gap) return arm(lastSent + gap - now);
  while (matchesValue(sent[0], (at) => Math.max(0, now - at) >= 60_000)) {
    sent.shift();
  }
  const most = Math.trunc(clamp(integerSetting(currentHost, "per_minute"), 1, 120));
  if (!forced && sent.length >= most) {
    const wake = mapOptional(sent[0], (at) => at + 60_000 - now) ?? 1000;
    return arm(wake + 50);
  }
  const job = queue.shift();
  if (job == null) return;
  const [masked, tokens] = mask(job.text);
  const to = getTarget();
  let request;
  if (engine === "deepl_web") {
    request = deeplWeb(masked, to);
  } else if (engine === "deepl_api") {
    const key = currentHost.string("deepl_key");
    if (key.trim().length === 0) {
      fail(job, "no DeepL API key is set");
      return pump();
    }
    request = deeplApi(masked, to, key);
  } else {
    request = google(masked, to);
  }
  sent.push(now);
  lastSent = now;
  const tag = `t:${job.id}`;
  currentOut = [job, tokens];
  ask("http.fetch", request, tag);
}

/** A message that got no translation, and why (for the page, and a toast when the person asked for it). */
function fail(job: Job, why: string) {
  remove(pending, job.id);
  problem = why;
  remember(left, leftOrder, job.id, job.text);
  if (job.forced) {
    ui.toast(`Couldn't translate: ${why}`);
  }
}

function finished(tag: string, answer: SdkAnswer) {
  const id = stripPrefix(tag, "t:") ?? tag;
  const inflight = currentOut;
  currentOut = undefined;
  if (!inflight || inflight[0].id !== id) return;
  const [job, tokens] = inflight;
  if (discardReply) {
    discardReply = false;
    remove(pending, job.id);
    return pump();
  }
  const confidence = Number(clamp(numericSetting(currentHost, "confidence"), 0.0, 100.0)) / 100.0;
  const response = httpBodyText(answer);
  if (!failed(response) && response[0] === 200) {
    const body = response[1];
    const found = readAnswer(body);
    if (found != null && (found.text.trim()?.length ?? 0) > 0) {
      problem = "";
      took(job, tokens, found, confidence);
    } else {
      fail(job, "the service's answer couldn't be read");
    }
  } else if (!failed(response) && (response[0] === 429 || response[0] === 503)) {
    pausedUntil = appNowMs() + PAUSE_MS;
    problem = "the service asked for a pause; waiting a minute";
    queue.unshift(job);
    arm(PAUSE_MS + 50);
    return;
  } else if (
    !failed(response) &&
    (response[0] === 403 || response[0] === 401) &&
    currentHost.string("engine") === "deepl_api"
  ) {
    fail(job, "DeepL refused the API key");
  } else if (!failed(response)) {
    const status = response[0];
    fail(job, `the service answered ${status}`);
  } else if (failed(response)) {
    const why = response.failure;
    fail(job, why);
  }
  pump();
}

function took(job: Job, tokens: string[], found: Answer, confidence: number) {
  remove(pending, job.id);
  const translated = unmask(found.text, tokens);
  const target = getTarget();
  if (!job.forced) {
    const tooUnsure =
      currentHost.string("engine") === "google" &&
      matchesValue(found.confidence, (sure) => sure < confidence);
    const list = withExcluded();
    const languageOut =
      currentHost.string("language_filter") === "only"
        ? (list?.length ?? 0) > 0 && !listed(list, found.from)
        : listed(list, found.from);
    const same =
      found.from === target || translated.trim() === job.text.trim() || sameWords(job.text, translated);
    if (tooUnsure || languageOut || same) {
      remember(left, leftOrder, job.id, job.text);
      return;
    }
  }
  remember(currentKept, currentOrder, job.id, {
    original: job.text,
    translated,
    from: found.from,
  } satisfies Kept);
  redecorate();
}

function ask(method: string, payload: Json | object, tag: string) {
  const answer = currentHost.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}

function handleReply(tag: string, answer: SdkAnswer) {
  if (tag.startsWith("t:")) return finished(tag, answer);
  if (!hasField(answer, "ok")) {
    const id = stripPrefix(tag, "menu:");
    if (id != null) {
      ui.toast("Couldn't translate: the message isn't on screen any more");
    }
    return;
  }
  const message = answer.ok;
  if (tag.startsWith("get:")) {
    if (isMessage(message)) {
      noteBot(message);
      redecorate();
    }
  } else {
    const id = stripPrefix(tag, "menu:");
    const body = asString(getField(message, "body"));
    if (id != null && body?.trim()) {
      delete left[id];
      enqueue({ id, text: body, forced: true });
    }
  }
}

function page() {
  let service;
  const engine = currentHost.string("engine");
  if (engine === "deepl_web" || engine === "deepl_api") {
    service = "DeepL";
  } else {
    service = "Google Translate";
  }
  const notice = `Message text is sent to ${service}. Choose “Translate this message” for one message. To translate as you read, turn on automatic translation. Private chats have a separate switch.`;
  const rows = [ui.row([ui.toned(ui.icon_text("lock", notice), "warning")])];
  rows.push(...formSections(AUTO));
  rows.push(...formSections(LIMITS));
  rows.push(...languageRows());
  rows.push(...formSections(SHOW));
  rows.push(...places.rows("Where to translate."));
  rows.push(...people.rows("Whose messages to translate."));
  let minute;
  const now = appNowMs();
  minute = sent.filter((at) => Math.max(0, now - at) < 60_000).length;
  const status = [
    ui.row([
      ui.muted(
        `${Object.keys(currentKept).length} translations kept, ${queue.length} waiting, ${minute} requests in the last minute`,
      ),
    ]),
  ];
  if (problem.length !== 0) {
    status.push(ui.row([ui.toned(ui.icon_text("close", `Last problem: ${problem}`), "warning")]));
  }
  status.push(
    ui.row([
      ui.setting(
        "Forget translations",
        "They are kept in memory only, and are asked for again when a message is drawn.",
        ui.small(ui.secondary("clear", "Forget")),
      ),
    ]),
  );
  rows.push(...ui.group("Status", status));
  ui.set_slot("settings.page", ui.tree(rows));
}

function languageRows() {
  const current = getTarget();
  const nextOptions = options(currentFind, current);
  const names = nextOptions.map((item) => {
    const name = item[1];
    return asString(name);
  });
  const chosen =
    mapOptional(
      nextOptions.find((item) => {
        const code = item[0];
        return eqIgnoreAsciiCase(code, current);
      }),
      (item) => {
        const name = item[1];
        return asString(name);
      },
    ) ?? "";
  const rows = ui.group("Languages", [
    ui.row([ui.input("lang.find", "Search languages", currentFind)]),
    ui.row([ui.setting("Language to translate into", "", ui.dropdown("lang.target", "", names, chosen))]),
  ]);
  rows.push(ui.row([ui.settings_form(["language_filter"])]));
  const listedRows = [];
  for (const code of withExcluded()) {
    const name = languagesName(code);
    listedRows.push(ui.row([ui.grid(2, [ui.text(name), ui.small(ui.secondary(`rm.${code}`, "Remove"))])]));
  }
  if (listedRows.length === 0) {
    listedRows.push(
      ui.row([
        ui.muted(
          currentHost.string("language_filter") === "only"
            ? "None yet, so every language is translated."
            : "None yet, so no language is left out.",
        ),
      ]),
    );
  }
  const add = [ADD_LANGUAGE];
  add.push(
    ...nextOptions.slice(0, SHOWN - 1).map((item) => {
      const name = item[1];
      return asString(name);
    }),
  );
  listedRows.push(
    ui.row([
      ui.setting(
        "Add a language",
        "Search above to narrow the list.",
        ui.dropdown("lang.add", "", add, ADD_LANGUAGE),
      ),
    ]),
  );
  rows.push(...ui.group("Languages listed", listedRows));
  return rows;
}

function pageInput(id: string, value: string) {
  if (id === "#opened") {
    places.refresh(currentHost);
    people.refresh(currentHost);
  } else if (id === "lang.find") {
    currentFind = value;
  } else if (id === "lang.target") {
    const code = codeOf(value);
    if (code == null) return;
    currentHost.set("target_language", code);
    forgetAll();
    redecorate();
  } else if (id === "lang.add") {
    const code = codeOf(value);
    if (code == null) return;
    const list = withExcluded();
    if (!list.some((known) => eqIgnoreAsciiCase(known, code))) {
      list.push(code);
      setExcluded(list);
      left = Object.create(null);
      leftOrder = [];
      redecorate();
    }
  } else {
    const code = stripPrefix(id, "rm.");
    if (code != null) {
      const list = withExcluded();
      retain(list, (known) => known !== code);
      setExcluded(list);
      left = Object.create(null);
      leftOrder = [];
      redecorate();
    } else if (id === "clear") {
      forgetAll();
      queue = [];
      pending = [];
      discardReply = currentOut != null;
      redecorate();
      ui.toast("Forgot the translations");
    } else {
      const changed =
        places.handleInput(currentHost, id, value) || people.handleInput(currentHost, id, value);
      if (changed) {
        resetAutomatic();
      }
      if (![changed, places.takeRedraw(), people.takeRedraw()].some(Boolean)) return;
    }
  }
  page();
}

function decorate(request: DecorateRequest) {
  const kept = currentKept[request.message];
  if (kept != null) {
    if (kept.original === request.body) {
      const rows = [ui.row([ui.icon_muted("translate", kept.translated)])];
      if (currentHost.string("show_original") === "both") {
        rows.push(ui.row([ui.small(ui.muted(request.body))]));
      }
      if (currentHost.boolean("show_indicator")) {
        rows.push(ui.row([ui.small(ui.muted(`translated from ${languagesName(kept.from)}`))]));
      }
      return Decoration.card(ui.tree(rows)).intoAnswer();
    }
    delete currentKept[request.message];
    retain(currentOrder, (id) => id !== request.message);
  }
  if (eligible(request)) {
    enqueue({
      id: request.message,
      text: request.body,
      forced: false,
    } satisfies Job);
  }
}

function handleResults(ctx: Batch) {
  const answers = currentHost.absorb(ctx);
  let redraw = answers.touched();
  for (const [tag, answer] of answers.replies) {
    redraw = [places.handleResults(tag, answer), people.handleResults(tag, answer)].some(Boolean) || redraw;
  }
  if (answers.touched()) {
    if (
      answers.settings.some(
        (key) =>
          key === "automatic" ||
          key === "include_private" ||
          key === "skip_own" ||
          key === "skip_bots" ||
          key === "skip_junk" ||
          key === "longest" ||
          key === "engine",
      )
    ) {
      resetAutomatic();
    } else {
      left = Object.create(null);
      leftOrder = [];
      redecorate();
    }
  }
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
  if (redraw) {
    page();
  }
}

function handleTimer(tag: string) {
  if (tag === "drain") {
    timerArmed = false;
    pump();
  }
}

function handleEvent(event: Event) {
  if (event.kind === "room_selected") {
    currentRoom = event.room ?? "";
  } else if (event.kind === "message_create") {
    const message = "author" in event.payload ? event.payload : undefined;
    if (message != null) {
      noteBot(message);
      const name = message.author.display_name ?? message.author.name;
      people.seen(message.author.id, name, message.author.avatar ?? "");
    }
  }
}

function handleInput(input: Input) {
  if (input.kind === "menu") {
    const action = input.action;
    const target = input.target;
    if (action === "translate") {
      const id = stripPrefix(target, "e:") ?? target;
      const room = currentRoom;
      ask(
        "messages.get",
        {
          room,
          message: id,
        },
        `menu:${target}`,
      );
    } else if (action === "forget") {
      delete currentKept[target];
      retain(currentOrder, (id) => id !== target);
      remember(left, leftOrder, target, "\u{0}");
      redecorate();
    } else if (action === "person") {
      const id = discord_id(target) ?? target;
      const name = people.people.people.find((person) => person.id === id)?.name || undefined;
      const added = people.addFromMenu(currentHost, id, "");
      if (!added) {
        people.remove(currentHost, id);
      }
      const nextName =
        name ?? (people.people.people.find((person) => person.id === id)?.name || undefined) ?? "this person";
      const only = people.people.allow;
      if (added === only) {
        ui.toast(`Included ${nextName} in the automatic translation filter`);
      } else {
        ui.toast(`Messages from ${nextName} are left as written`);
      }
      resetAutomatic();
      page();
    } else if (action === "place") {
      const before = places.scope.covers(target);
      const name = places.candidate("channels", target)?.name ?? "this conversation";
      const channels = places.scope.channels;
      if (channels.some((channel) => channel.id === target)) {
        retain(channels, (channel) => channel.id !== target);
      } else {
        channels.push(
          Object.assign(new Named(), {
            id: target,
            name,
            icon: "",
          }),
        );
      }
      putStored(currentHost, places.withName(), places.scope);
      if (places.scope.covers(target) === before) {
        ui.toast("Its server is on the list, which decides this one: change it in the plugin's settings");
      } else if (before) {
        ui.toast("Messages here are left as written now");
      } else {
        ui.toast("Included this conversation in the automatic translation filter");
      }
      resetAutomatic();
      page();
    }
  } else if (input.kind === "widget" && input.slot === "settings.page") {
    const id = input.id;
    const value = input.value;
    pageInput(id, value);
  }
}

register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    currentHost.load(manifest);
    currentHost.read_all();
    places = ScopePicker.defaults().withLabels(
      Object.assign(ScopeLabels.defaults(), {
        mode: "Where it translates",
      }),
    );
    people = PeoplePicker.defaults().withLabels(
      Object.assign(PeopleLabels.defaults(), {
        mode: "Whose messages",
        list: "People",
      }),
    );
    places.load(currentHost);
    people.load(currentHost);
    withExcluded();
    page();
  },
  input(input: Input) {
    handleInput(input);
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
