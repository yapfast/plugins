import {
  register,
  type Answer as SdkAnswer,
  type Batch,
  type Event,
  type Json,
  type MessageView,
} from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import {
  Host,
  appNowMs,
  getStored,
  httpBodyText,
  integerSetting,
  numericSetting,
  post,
  putStored,
} from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import * as languagesLib from "./languages";
import * as peopleLib from "../../kit/people";
import * as scopeLib from "../../kit/scope";
import { discord_id, person_id, room_parts, url_encode } from "../../kit/text";
import * as uiLib from "../../kit/ui";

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
  const integerResult = h.integer(c);
  return (
    (integerResult >= 0x3040 && integerResult <= 0x30ff) ||
    (integerResult >= 0x3400 && integerResult <= 0x4dbf) ||
    (integerResult >= 0x4e00 && integerResult <= 0x9fff) ||
    (integerResult >= 0xac00 && integerResult <= 0xd7af) ||
    (integerResult >= 0x0e00 && integerResult <= 0x0e7f) ||
    (integerResult >= 0xf900 && integerResult <= 0xfaff)
  );
}

/** Whether a word is something a translation would only damage: a link, an address, a mention, an `:emoji:`, a `<tag>`, a number-and-dots address. */
export function isNoiseWord(word: string) {
  const bare = h.trim_matches(
    word,
    (c: string) =>
      !!(c === "(" || c === ")" || c === "," || c === "." || c === "!" || c === "?" || c === ";"),
  );
  if (h.is_empty(bare)) return false;
  const lower = bare.toLowerCase();
  if (h.starts_with(lower, "http://") || h.starts_with(lower, "https://") || h.starts_with(lower, "www."))
    return true;
  if (h.starts_with(bare, "@")) return true;
  if (h.starts_with(bare, "<") && h.ends_with(bare, ">")) return true;
  if (
    h.len(bare) > 2 &&
    h.starts_with(bare, ":") &&
    h.ends_with(bare, ":") &&
    h.all(h.chars(bare.slice(1, h.len(bare) - 1)), (c) => h.is_alphanumeric(c) || c === "_")
  )
    return true;
  const splitOnceResult = h.split_once(bare, "@");
  if (splitOnceResult != null) {
    const [user, domain] = splitOnceResult;
    if (
      !h.is_empty(user) &&
      h.contains(domain, ".") &&
      !h.starts_with(domain, ".") &&
      !h.ends_with(domain, ".")
    )
      return true;
  }
  const parts = h.collect(h.split(bare, "."));
  if (
    parts.length === 4 &&
    parts.every(
      (part) => !h.is_empty(part) && h.len(part) <= 3 && h.all(h.chars(part), (c) => h.is_ascii_digit(c)),
    )
  )
    return true;
  const nextSplitOnceResult = h.split_once(bare, "/");
  if (nextSplitOnceResult != null) {
    const [host, path] = nextSplitOnceResult;
    if (
      !h.is_empty(path) &&
      h.contains(host, ".") &&
      h.all(h.chars(host), (c) => h.is_ascii_alphanumeric(c) || c === "." || c === "-")
    )
      return true;
  }
  return false;
}

/** Byte ranges of what stays out of a request: code, spoilers, noise words. */
export function noiseSpans(text: string) {
  let spans = [];
  let at = 0;
  while (at < text.length) {
    const rest = text.slice(at);
    const fenced = (open: string) =>
      h.map(
        h.and_then(h.strip_prefix(rest, open), (after) => h.find(after, open)),
        (end) => open.length * 2 + end,
      );
    const len = h.otherwise(
      h.otherwise(fenced("```"), () => fenced("||")),
      () => fenced("`"),
    );
    if (len != null) {
      spans.push([at, at + len]);
      at += len;
      continue;
    }
    const c = h.chars(rest).next() ?? " ";
    const startsWord = at === 0 || h.is_some_and(h.next_back(h.chars(text.slice(0, at))), h.is_whitespace);
    if (startsWord && !h.is_whitespace(c)) {
      const end = h.find(rest, h.is_whitespace) ?? rest.length;
      if (isNoiseWord(rest.slice(0, end))) {
        spans.push([at, at + end]);
      }
      at += Math.max(end, h.len_utf8(c));
      continue;
    }
    at += h.len_utf8(c);
  }
  return spans;
}

/** `text` without its noise, as BetterDiscord strips it before judging it. */
export function stripped(text: string) {
  let out = "";
  let last = 0;
  for (const item of noiseSpans(text)) {
    const [start, end] = item;
    out += text.slice(last, start);
    out += " ";
    last = end;
  }
  out += text.slice(last);
  return out.trim();
}

/** `text` with its noise swapped for `[ZZZATMK<n>]`, and the noise. */
export function mask(text: string) {
  let out = "";
  let tokens = [];
  let last = 0;
  for (const item of noiseSpans(text)) {
    const [start, end] = item;
    out += text.slice(last, start);
    out += `[${MARK}${h.len(tokens)}]`;
    tokens = h.append(tokens, text.slice(start, end));
    last = end;
  }
  out += text.slice(last);
  return [out, tokens];
}

/** The noise back in a translation. The service may change the marker's case, space it, or change its brackets; a marker it lost is not put back. */
export function unmask(text: string, tokens: string[]) {
  const lower = text.toLowerCase();
  const marker = MARK.toLowerCase();
  let out = "";
  let at = 0;
  let entry;
  let found;
  while (((entry = h.find(lower.slice(at), marker)), entry != null) && ((found = entry), true)) {
    const start = at + found;
    const digitsFrom = start + marker.length;
    const digits = h.joinText(h.take_while(h.chars(lower.slice(digitsFrom)), h.is_ascii_digit));
    if (digits.length === 0) {
      out += text.slice(at, digitsFrom);
      at = digitsFrom;
      continue;
    }
    let end = digitsFrom + digits.length;
    const after = text.slice(end);
    const spaces = after.length - after.trimStart().length;
    const close = h.filter(
      h.chars(after.slice(spaces)).next(),
      (c) => !!(c === "]" || c === "】" || c === "］"),
    );
    if (close != null) {
      end += spaces + h.len_utf8(close);
    }
    const before = text.slice(at, start);
    const kept = before.trimEnd();
    const result = (() => {
      const open = h.filter(h.next_back(h.chars(kept)), (c) => !!(c === "[" || c === "【" || c === "［"));
      if (open != null) {
        return [kept.slice(0, kept.length - h.len_utf8(open)), true];
      } else return [before, false];
    })();
    const nextKept = result[0];
    out += nextKept;
    out +=
      h.map(
        h.and_then(h.ok(h.parse(digits)), (n) => h.get(tokens, n)),
        h.as_str,
      ) ?? "";
    at = end;
  }
  out += text.slice(at);
  return out;
}

/** Whether `text` (already stripped) is not worth a request: BetterDiscord's `junk`. */
export function junk(text: string) {
  const lower = text.trim().toLowerCase();
  const word = h.trim_end_matches(lower, ["!", "?", ".", ","]);
  if (h.contains(SLANG, word)) return true;
  const consonants = (w: number) =>
    h.contains(h.range(2, 6 + 1), h.chars(w).count()) &&
    h.all(h.chars(w), (c) => h.contains("bcdfghjklmnpqrstvwxz", c));
  if (consonants(word)) return true;
  const words = h.collect(h.split_whitespace(lower));
  const letters = h.filter(h.chars(text), (c) => h.is_alphabetic(c)).count();
  if (words.length < 2) {
    const chars = h.collect(h.chars(text));
    if (h.any(h.windows(chars, 4), (w) => h.all(h.iter(w), (c) => h.equal(c, h.first(w))))) return true;
    const squeezed = h.clone(chars);
    h.dedup(squeezed);
    if (h.all(h.chars(text), (c) => c >= " " && c <= "~") && h.len(squeezed) < 3) return true;
  }
  if (letters < 2 && !h.any(h.chars(text), isCjk)) return true;
  if (text.length >= 12 && h.all(h.chars(text), (c) => h.is_ascii_hexdigit(c))) return true;
  if (h.all(h.chars(text), (c) => h.is_whitespace(c) || h.contains("-=*_~`>|[]()", c))) return true;
  const total = h.chars(text).count();
  if (total >= 8 && letters / total < 0.4) return true;
  const splitOnceResult = h.split_once(lower, "d");
  if (splitOnceResult != null) {
    const [count, rest] = splitOnceResult;
    if (
      !h.is_empty(count) &&
      h.all(h.chars(count), (c) => h.is_ascii_digit(c)) &&
      h.is_some_and(h.chars(rest).next(), (c) => h.is_ascii_digit(c))
    )
      return true;
  }
  return words.length >= 3 && words.every((w) => h.equal(w, words[0]));
}

/** Whether a translation says what the message did (BetterDiscord's `shouldSkip`): every word of one is in the other. */
export function sameWords(raw: string, translated: string) {
  const words = (text: string) =>
    h.collect(
      h.filter(
        h.split(text.toLowerCase(), (c: string) => !h.is_alphabetic(c)),
        (w) => !h.is_empty(w),
      ),
    );
  const entry = [words(raw), words(translated)] as const;
  const [rawWords, transWords] = entry;
  if (rawWords.length === 0) return false;
  const nextEntry = [raw.toLowerCase(), translated.toLowerCase()] as const;
  const [rawLower, transLower] = nextEntry;
  const inTrans = (w: number) => {
    if (h.chars(w).count() >= 3) return h.contains(transLower, h.as_str(w));
    return h.contains(transWords, w);
  };
  const inRaw = (w: number) => {
    if (h.chars(w).count() >= 3) return h.contains(rawLower, h.as_str(w));
    return h.contains(rawWords, w);
  };
  if (h.all(h.iter(rawWords), inTrans) || h.all(h.iter(transWords), inRaw)) return true;
  const removed = rawWords.filter((w) => !h.contains(transWords, w));
  return (
    removed.length !== 0 &&
    removed.every(
      (w) =>
        h.contains(SLANG, h.as_str(w)) ||
        (h.contains(h.range(2, 6 + 1), h.chars(w).count()) &&
          h.all(h.chars(w), (c) => h.contains("bcdfghjklmnpqrstvwxz", c))),
    )
  );
}

/** Google's `translate_a/single`, as Equicord asks it, with the text in the body so a long message fits. */
export function google(text: string, to: string) {
  return h
    .http_HttpRequest_post(
      `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${url_encode(to)}&dt=t&dj=1`,
    )
    .withHeader("Content-Type", "application/x-www-form-urlencoded")
    .withBody(`q=${url_encode(text)}`);
}

/** DeepL's keyless service, as DeepTranslate asks it (the one the DeepL phone app uses). */
export function deeplWeb(text: string, to: string) {
  return h
    .http_HttpRequest_post("https://oneshot-free.www.deepl.com/v1/translate")
    .withHeader("Content-Type", "application/json")
    .withHeader("Authorization", "None")
    .withHeader("User-Agent", "DeepL/26.42 CFNetwork/3826.600.41 Darwin/25.0.0")
    .withBody(
      h.to_string({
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
  return h
    .http_HttpRequest_post(`https://${host}/v2/translate`)
    .withHeader("Authorization", `DeepL-Auth-Key ${key.trim()}`)
    .withHeader("Content-Type", "application/x-www-form-urlencoded")
    .withBody(`text=${url_encode(text)}&target_lang=${url_encode(to.toUpperCase())}`);
}

export function readAnswer(body: string) {
  try {
    const value = h.requireValue(h.ok(h.json(body)));
    const asArrayResult = h.as_array(value?.sentences);
    if (asArrayResult != null) {
      const sentences = asArrayResult;
      const text = h.joinText(h.filter_map(h.iter(sentences), (s) => h.as_str(s?.trans)));
      return Object.assign(new Answer(), {
        text,
        from: (h.as_str(value?.src) ?? "?").trim().toLowerCase(),
        confidence: h.as_f64(value?.confidence),
      });
    }
    const first = value?.translations[0];
    return Object.assign(new Answer(), {
      text: h.requireValue(h.as_str(first?.text)),
      from: (h.as_str(first?.detected_source_language) ?? "?").toLowerCase(),
      confidence: undefined,
    });
  } catch (error) {
    return h.propagate(error);
  }
}

/** Whether `from` is on the list: `zh` matches `zh-cn`, `zh-cn` only itself. */
export function listed(list: string[], from: string) {
  const nextFrom = from.toLowerCase();
  return list.some((code) => {
    const nextCode = code.toLowerCase();
    return (
      nextCode === nextFrom ||
      (!h.contains(nextCode, "-") && h.equal(h.split(nextFrom, "-").next(), nextCode))
    );
  });
}

export function remember(map: Record<string, any>, order: string[], id: string, value: any) {
  if (h.insert(map, id, value) == null) {
    h.push_back(order, id);
    while (order.length > KEPT) {
      const old = h.pop_front(order);
      if (old != null) {
        h.remove(map, old);
      }
    }
  }
}

/** The languages a dropdown offers: those whose name or code holds `find`, the current one first when the search left it out, at most [`SHOWN`]. */
export function options(find: string, current: string) {
  const nextFind = find.trim().toLowerCase();
  const shown = h.collect(
    h.map(
      h.filter(h.iter(languagesLib.LANGUAGES), (item) => {
        const [code, name] = item;
        return (
          nextFind.length === 0 || h.contains(name.toLowerCase(), nextFind) || code.toLowerCase() === nextFind
        );
      }),
      (item) => {
        const [code, name] = item;
        return [code, name];
      },
    ),
  );
  if (
    current.length !== 0 &&
    !shown.some((item) => {
      const code = item[0];
      return h.eq_ignore_ascii_case(code, current);
    })
  ) {
    h.insert(shown, 0, [current, languagesLib.name(current)]);
  }
  h.truncate(shown, SHOWN);
  return shown;
}

export function codeOf(name: string) {
  return h.map(
    languagesLib.LANGUAGES.find((item) => {
      const known = item[1];
      return known === name;
    }),
    (item) => item[0],
  );
}

export class Answer {
  text = "";

  /** The language it detected, lower case. */
  from = "";

  /** Google's confidence, 0 to 1; none from DeepL. */
  confidence: number | undefined = undefined;
}

export class Kept {
  original = "";
  translated = "";
  from = "";
}

export class Job {
  id = "";
  text = "";

  /** Asked for from the menu: shown whatever the filters say. */
  forced = false;
}

export class MessageTranslate {
  host = new Host();
  places = scopeLib.Picker.defaults();
  people = peopleLib.Picker.defaults();
  room = "";

  /** Translations by message, oldest first in `order`. */
  kept: Record<string, Kept> = Object.create(null);
  order: string[] = [];

  /** Messages not translated, with the words they had. */
  left: Record<string, string> = Object.create(null);
  left_order: string[] = [];
  queue: Job[] = [];
  pending: string[] = [];
  out: [Job, string[]] | undefined = undefined;

  /** An already sent request must finish before the next one can start. */
  discard_reply = false;

  /** When the requests of the last minute went out. */
  sent: number[] = [];
  last_sent = 0;
  paused_until = 0;
  timer_armed = false;

  /** Whether an author is a bot or a webhook, by id. */
  bots: Record<string, boolean> = Object.create(null);
  probing: string[] = [];

  /** The page's language search and what it last said went wrong. */
  find = "";
  problem = "";
  excluded: string[] | undefined = undefined;

  target() {
    return languagesLib.code(this.host.string("target_language").trim()).toLowerCase();
  }

  withExcluded() {
    if (this.excluded == null) {
      this.excluded = h.otherwise(getStored(this.host, "excluded"), () => ["en"]);
    }
    return h.clone(this.excluded) ?? [];
  }

  setExcluded(list: string[]) {
    putStored(this.host, "excluded", list);
    this.excluded = list;
  }

  forgetAll() {
    this.kept = h.clear(this.kept);
    this.order = h.clear(this.order);
    this.left = h.clear(this.left);
    this.left_order = h.clear(this.left_order);
  }

  /** Re-evaluate visible messages under the new filters. Menu requests are independent of automatic translation, even in a private chat. */
  resetAutomatic() {
    h.retain(this.queue, (job) => {
      if (!job.forced) {
        h.remove(this.pending, job.id);
      }
      return job.forced;
    });
    if (
      h.is_some_and(this.out, (item) => {
        const job = item[0];
        return !job.forced;
      })
    ) {
      this.discard_reply = true;
    }
    this.left = h.clear(this.left);
    this.left_order = h.clear(this.left_order);
    redecorate();
  }

  /** Remembers whether a message's author is a bot, by their id. */
  noteBot(message: MessageView) {
    const bot = message.author.bot || message.webhook;
    const id = h.clone(message.author.id);
    if (!h.is_empty(id)) {
      h.remove(this.probing, id);
      h.insert(this.bots, id, bot);
    }
  }

  eligible(request: DecorateRequest) {
    const text = request.body.trim();
    if (!this.host.boolean("automatic") || text.length === 0) return false;
    if (
      h.is_some_and(h.get(this.left, request.message), (words) => h.equal(words, request.body)) ||
      h.contains(this.pending, request.message)
    )
      return false;
    if (request.own && this.host.boolean("skip_own")) return false;
    const author = person_id(request.author);
    if (!this.people.covers(author) || !this.places.scope.covers(request.room)) return false;
    const roomPartsResult = room_parts(request.room);
    if (roomPartsResult == null) return false;
    const server = roomPartsResult[0];
    if (server === "@me" && !this.host.boolean("include_private")) return false;
    if (h.chars(text).count() > Math.trunc(h.clamp(integerSetting(this.host, "longest"), 20, 4000)))
      return false;
    if (this.host.boolean("skip_junk") && junk(stripped(text))) return false;
    if (this.host.boolean("skip_bots")) {
      const getResult = h.get(this.bots, author);
      if (getResult != null && getResult === true) return false;
      if (!(getResult != null && getResult === false) && getResult == null) {
        if (h.insert(this.probing, author)) {
          const id = h.strip_prefix(request.message, "e:") ?? request.message;
          this.ask(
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

  enqueue(job: Job) {
    if (h.insert(this.pending, job.id)) {
      if (job.forced) {
        h.push_front(this.queue, job);
      } else {
        h.push_back(this.queue, job);
      }
    }
    this.arm(50);
  }

  arm(afterMs: number) {
    if (!this.timer_armed) {
      this.timer_armed = true;
      post("timers.after", {
        interval_ms: Math.max(afterMs, 10),
        tag: "drain",
      });
    }
  }

  /** Sends the next message waiting, when the limits allow it; otherwise wakes again when they will. */
  pump(): void {
    if (this.out != null || this.queue.length === 0) return;
    const now = appNowMs();
    const forced = h.is_some_and(h.front(this.queue), (job) => job.forced);
    if (now < this.paused_until && !forced) return this.arm(this.paused_until - now + 50);
    const engine = this.host.string("engine");
    const gap = engine === "deepl_web" ? DEEPL_WEB_GAP_MS : 0;
    if (!forced && this.last_sent !== 0 && now < this.last_sent + gap)
      return this.arm(this.last_sent + gap - now);
    while (h.is_some_and(h.front(this.sent), (at) => h.saturating_sub(now, at) >= 60_000)) {
      h.pop_front(this.sent);
    }
    const most = Math.trunc(h.clamp(integerSetting(this.host, "per_minute"), 1, 120));
    if (!forced && this.sent.length >= most) {
      const wake = h.map(h.front(this.sent), (at) => at + 60_000 - now) ?? 1000;
      return this.arm(wake + 50);
    }
    const popFrontResult = h.pop_front(this.queue);
    if (popFrontResult == null) return;
    const job = popFrontResult;
    const maskResult = mask(job.text);
    const [masked, tokens] = maskResult;
    const to = this.target();
    let request;
    if (engine === "deepl_web") {
      request = deeplWeb(masked, to);
    } else if (engine === "deepl_api") {
      const key = this.host.string("deepl_key");
      if (key.trim().length === 0) {
        this.fail(job, "no DeepL API key is set");
        return this.pump();
      }
      request = deeplApi(masked, to, key);
    } else {
      request = google(masked, to);
    }
    h.push_back(this.sent, now);
    this.last_sent = now;
    const tag = `t:${job.id}`;
    this.out = [job, tokens];
    this.ask("http.fetch", request, tag);
  }

  /** A message that got no translation, and why (for the page, and a toast when the person asked for it). */
  fail(job: Job, why: string) {
    h.remove(this.pending, job.id);
    this.problem = why;
    remember(this.left, this.left_order, job.id, job.text);
    if (job.forced) {
      uiLib.toast(`Couldn't translate: ${why}`);
    }
  }

  finished(tag: string, answer: SdkAnswer) {
    const id = h.strip_prefix(tag, "t:") ?? tag;
    const filterResult = h.filter(
      h.take(this.out, (v) => (this.out = undefined)),
      (item) => {
        const job = item[0];
        return h.equal(job.id, id);
      },
    );
    if (filterResult == null) return;
    const [job, tokens] = filterResult;
    if (h.take(this.discard_reply, (next) => (this.discard_reply = next))) {
      h.remove(this.pending, job.id);
      return this.pump();
    }
    const confidence = Number(h.clamp(numericSetting(this.host, "confidence"), 0.0, 100.0)) / 100.0;
    const bodyTextResult = httpBodyText(answer);
    if (!h.failed(bodyTextResult) && bodyTextResult[0] === 200) {
      const body = bodyTextResult[1];
      const found = readAnswer(body);
      if (found != null && !h.is_empty(found.text.trim())) {
        this.problem = h.clear(this.problem);
        this.took(job, tokens, found, confidence);
      } else {
        this.fail(job, "the service's answer couldn't be read");
      }
    } else if (!h.failed(bodyTextResult) && (bodyTextResult[0] === 429 || bodyTextResult[0] === 503)) {
      this.paused_until = appNowMs() + PAUSE_MS;
      this.problem = "the service asked for a pause; waiting a minute";
      h.push_front(this.queue, job);
      this.arm(PAUSE_MS + 50);
      return;
    } else if (
      !h.failed(bodyTextResult) &&
      (bodyTextResult[0] === 403 || bodyTextResult[0] === 401) &&
      this.host.string("engine") === "deepl_api"
    ) {
      this.fail(job, "DeepL refused the API key");
    } else if (!h.failed(bodyTextResult)) {
      const status = bodyTextResult[0];
      this.fail(job, `the service answered ${status}`);
    } else if (h.failed(bodyTextResult)) {
      const why = bodyTextResult.failure;
      this.fail(job, why);
    }
    this.pump();
  }

  took(job: Job, tokens: string[], found: Answer, confidence: number) {
    h.remove(this.pending, job.id);
    const translated = unmask(found.text, tokens);
    const target = this.target();
    if (!job.forced) {
      const tooUnsure =
        this.host.string("engine") === "google" &&
        h.is_some_and(found.confidence, (sure) => sure < confidence);
      const list = this.withExcluded();
      const languageOut =
        this.host.string("language_filter") === "only"
          ? !h.is_empty(list) && !listed(list, found.from)
          : listed(list, found.from);
      const same =
        found.from === target || translated.trim() === job.text.trim() || sameWords(job.text, translated);
      if (tooUnsure || languageOut || same) {
        remember(this.left, this.left_order, job.id, job.text);
        return;
      }
    }
    remember(
      this.kept,
      this.order,
      job.id,
      Object.assign(new Kept(), {
        original: job.text,
        translated,
        from: found.from,
      }),
    );
    redecorate();
  }

  ask(method: string, payload: Json | object, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  handleReply(tag: string, answer: SdkAnswer) {
    if (tag.startsWith("t:")) return this.finished(tag, answer);
    if (!h.has(answer, "ok")) {
      const id = h.strip_prefix(tag, "menu:");
      if (id != null) {
        uiLib.toast("Couldn't translate: the message isn't on screen any more");
      }
      return;
    }
    const message = answer.ok;
    if (tag.startsWith("get:")) {
      if (h.isMessage(message)) {
        this.noteBot(message);
        redecorate();
      }
    } else {
      const stripPrefixResult = h.strip_prefix(tag, "menu:");
      let entry;
      let body;
      if (stripPrefixResult != null) {
        const id = stripPrefixResult;
        if (
          ((entry = h.filter(h.as_str(h.get(message, "body")), (body) => !h.is_empty(body.trim()))),
          entry != null) &&
          ((body = entry), true)
        ) {
          h.remove(this.left, id);
          this.enqueue(
            Object.assign(new Job(), {
              id,
              text: body,
              forced: true,
            }),
          );
        }
      }
    }
  }

  page() {
    let service;
    const asStrResult = this.host.string("engine");
    if (asStrResult === "deepl_web" || asStrResult === "deepl_api") {
      service = "DeepL";
    } else {
      service = "Google Translate";
    }
    const notice = `Message text is sent to ${service}. Choose “Translate this message” for one message. To translate as you read, turn on automatic translation. Private chats have a separate switch.`;
    let rows = [uiLib.row([uiLib.toned(uiLib.icon_text("lock", notice), "warning")])];
    rows = h.extended(rows, formSections(AUTO));
    rows = h.extended(rows, formSections(LIMITS));
    rows = h.extended(rows, this.languageRows());
    rows = h.extended(rows, formSections(SHOW));
    rows = h.extended(rows, this.places.rows("Where to translate."));
    rows = h.extended(rows, this.people.rows("Whose messages to translate."));
    let minute;
    const now = appNowMs();
    minute = h.filter(h.iter(this.sent), (at) => h.saturating_sub(now, at) < 60_000).count();
    let status = [
      uiLib.row([
        uiLib.muted(
          `${h.len(this.kept)} translations kept, ${this.queue.length} waiting, ${minute} requests in the last minute`,
        ),
      ]),
    ];
    if (this.problem.length !== 0) {
      status.push(
        uiLib.row([uiLib.toned(uiLib.icon_text("close", `Last problem: ${this.problem}`), "warning")]),
      );
    }
    status.push(
      uiLib.row([
        uiLib.setting(
          "Forget translations",
          "They are kept in memory only, and are asked for again when a message is drawn.",
          uiLib.small(uiLib.secondary("clear", "Forget")),
        ),
      ]),
    );
    rows = h.extended(rows, uiLib.group("Status", status));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  languageRows() {
    const current = this.target();
    const nextOptions = options(this.find, current);
    const names = nextOptions.map((item) => {
      const name = item[1];
      return h.as_str(name);
    });
    const chosen =
      h.map(
        nextOptions.find((item) => {
          const code = item[0];
          return h.eq_ignore_ascii_case(code, current);
        }),
        (item) => {
          const name = item[1];
          return h.as_str(name);
        },
      ) ?? "";
    let rows = uiLib.group("Languages", [
      uiLib.row([uiLib.input("lang.find", "Search languages", this.find)]),
      uiLib.row([
        uiLib.setting("Language to translate into", "", uiLib.dropdown("lang.target", "", names, chosen)),
      ]),
    ]);
    rows.push(uiLib.row([uiLib.settings_form(["language_filter"])]));
    let listedRows = [];
    for (const item of h.items(this.withExcluded())) {
      const code = item;
      const name = languagesLib.name(code);
      listedRows.push(
        uiLib.row([uiLib.grid(2, [uiLib.text(name), uiLib.small(uiLib.secondary(`rm.${code}`, "Remove"))])]),
      );
    }
    if (listedRows.length === 0) {
      listedRows.push(
        uiLib.row([
          uiLib.muted(
            this.host.string("language_filter") === "only"
              ? "None yet, so every language is translated."
              : "None yet, so no language is left out.",
          ),
        ]),
      );
    }
    let add = [ADD_LANGUAGE];
    add = h.extended(
      add,
      h.map(h.iter(nextOptions).take(SHOWN - 1), (item) => {
        const name = item[1];
        return h.as_str(name);
      }),
    );
    listedRows.push(
      uiLib.row([
        uiLib.setting(
          "Add a language",
          "Search above to narrow the list.",
          uiLib.dropdown("lang.add", "", add, ADD_LANGUAGE),
        ),
      ]),
    );
    rows = h.extended(rows, uiLib.group("Languages listed", listedRows));
    return rows;
  }

  pageInput(id: string, value: string) {
    if (id === "#opened") {
      this.places.refresh(this.host);
      this.people.refresh(this.host);
    } else if (id === "lang.find") {
      this.find = value;
    } else if (id === "lang.target") {
      const codeOfResult = codeOf(value);
      if (codeOfResult == null) return;
      const code = codeOfResult;
      this.host.set("target_language", code);
      this.forgetAll();
      redecorate();
    } else if (id === "lang.add") {
      const codeOfResult = codeOf(value);
      if (codeOfResult == null) return;
      const code = codeOfResult;
      let list = this.withExcluded();
      if (!h.any(h.iter(list), (known) => h.eq_ignore_ascii_case(known, code))) {
        list = h.append(list, code);
        this.setExcluded(list);
        this.left = h.clear(this.left);
        this.left_order = h.clear(this.left_order);
        redecorate();
      }
    } else {
      const code = h.strip_prefix(id, "rm.");
      if (code != null) {
        const list = this.withExcluded();
        h.retain(list, (known) => !h.equal(known, code));
        this.setExcluded(list);
        this.left = h.clear(this.left);
        this.left_order = h.clear(this.left_order);
        redecorate();
      } else if (id === "clear") {
        this.forgetAll();
        this.queue = h.clear(this.queue);
        this.pending = h.clear(this.pending);
        this.discard_reply = this.out != null;
        redecorate();
        uiLib.toast("Forgot the translations");
      } else {
        const changed =
          this.places.handleInput(this.host, id, value) || this.people.handleInput(this.host, id, value);
        if (changed) {
          this.resetAutomatic();
        }
        if (![changed, this.places.takeRedraw(), this.people.takeRedraw()].some(Boolean)) return;
      }
    }
    this.page();
  }

  decorate(request: DecorateRequest) {
    const getResult = h.get(this.kept, request.message);
    if (getResult != null) {
      const kept = getResult;
      if (h.equal(kept.original, request.body)) {
        let rows = [uiLib.row([uiLib.icon_muted("translate", kept.translated)])];
        if (this.host.string("show_original") === "both") {
          rows.push(uiLib.row([uiLib.small(uiLib.muted(request.body))]));
        }
        if (this.host.boolean("show_indicator")) {
          rows.push(uiLib.row([uiLib.small(uiLib.muted(`translated from ${languagesLib.name(kept.from)}`))]));
        }
        return Decoration.card(uiLib.tree(rows)).intoAnswer();
      }
      h.remove(this.kept, request.message);
      h.retain(this.order, (id) => id !== request.message);
    }
    if (this.eligible(request)) {
      this.enqueue(
        Object.assign(new Job(), {
          id: request.message,
          text: request.body,
          forced: false,
        }),
      );
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.places = scopeLib.Picker.defaults().withLabels(
      Object.assign(scopeLib.Labels.defaults(), {
        mode: "Where it translates",
      }),
    );
    this.people = peopleLib.Picker.defaults().withLabels(
      Object.assign(peopleLib.Labels.defaults(), {
        mode: "Whose messages",
        list: "People",
      }),
    );
    this.places.load(this.host);
    this.people.load(this.host);
    this.withExcluded();
    this.page();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    let redraw = answers.touched();
    for (const item of answers.replies) {
      const [tag, answer] = item;
      redraw =
        [this.places.handleResults(tag, answer), this.people.handleResults(tag, answer)].some(Boolean) ||
        redraw;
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
        this.resetAutomatic();
      } else {
        this.left = h.clear(this.left);
        this.left_order = h.clear(this.left_order);
        redecorate();
      }
    }
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
    if (redraw) {
      this.page();
    }
  }

  handleTimer(tag: string) {
    if (tag === "drain") {
      this.timer_armed = false;
      this.pump();
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
    } else if (event?.kind === "message_create") {
      const messageResult = h.message(event);
      if (messageResult != null) {
        const message = messageResult;
        this.noteBot(message);
        const name = h.otherwise(h.clone(message.author.display_name), () => h.clone(message.author.name));
        this.people.seen(message.author.id, name, message.author.avatar ?? "");
      }
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      if (action === "translate") {
        const id = h.strip_prefix(target, "e:") ?? target;
        const room = this.room;
        this.ask(
          "messages.get",
          {
            room,
            message: id,
          },
          `menu:${target}`,
        );
      } else if (action === "forget") {
        h.remove(this.kept, target);
        h.retain(this.order, (id) => id !== target);
        remember(this.left, this.left_order, target, "\u{0}");
        redecorate();
      } else if (action === "person") {
        const id = discord_id(target) ?? target;
        const name = h.filter(
          h.map(
            this.people.people.people.find((person) => h.equal(person.id, id)),
            (person) => h.clone(person.name),
          ),
          (name) => !h.is_empty(name),
        );
        const added = this.people.addFromMenu(this.host, id, "");
        if (!added) {
          this.people.remove(this.host, id);
        }
        const nextName = h.otherwise(
          h.otherwise(name, () =>
            h.filter(
              h.map(
                this.people.people.people.find((person) => h.equal(person.id, id)),
                (person) => h.clone(person.name),
              ),
              (name68) => !h.is_empty(name68),
            ),
          ),
          () => "this person",
        );
        const only = this.people.people.allow;
        if (added === only) {
          uiLib.toast(`Included ${nextName} in the automatic translation filter`);
        } else {
          uiLib.toast(`Messages from ${nextName} are left as written`);
        }
        this.resetAutomatic();
        this.page();
      } else if (action === "place") {
        const before = this.places.scope.covers(target);
        const name = h.otherwise(
          h.map(this.places.candidate("channels", target), (named) => named.name),
          () => "this conversation",
        );
        let channels = this.places.scope.channels;
        if (channels.some((channel) => h.equal(channel.id, target))) {
          h.retain(channels, (channel) => !h.equal(channel.id, target));
        } else {
          channels.push(
            Object.assign(new scopeLib.Named(), {
              id: target,
              name,
              icon: "",
            }),
          );
        }
        putStored(this.host, this.places.withName(), this.places.scope);
        if (this.places.scope.covers(target) === before) {
          uiLib.toast(
            "Its server is on the list, which decides this one: change it in the plugin's settings",
          );
        } else if (before) {
          uiLib.toast("Messages here are left as written now");
        } else {
          uiLib.toast("Included this conversation in the automatic translation filter");
        }
        this.resetAutomatic();
        this.page();
      }
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      this.pageInput(id, value);
    }
  }
}

const plugin = new MessageTranslate();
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
