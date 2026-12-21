import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as languagesLib from "./languages";
import * as peopleLib from "../../kit/people";
import * as scopeLib from "../../kit/scope";
import * as textLib from "../../kit/text";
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
export function is_cjk(c) {
  return (() => {
    const value1 = h.integer(c);
    if (
      (value1 >= 0x3040 && value1 <= 0x30ff) ||
      (value1 >= 0x3400 && value1 <= 0x4dbf) ||
      (value1 >= 0x4e00 && value1 <= 0x9fff) ||
      (value1 >= 0xac00 && value1 <= 0xd7af) ||
      (value1 >= 0x0e00 && value1 <= 0x0e7f) ||
      (value1 >= 0xf900 && value1 <= 0xfaff)
    ) {
      return true;
    } else {
      return false;
    }
  })();
}
export function is_noise_word(word) {
  let bare = h.trim_matches(word, (c) =>
    (() => {
      const value2 = c;
      if (
        value2 === "(" ||
        value2 === ")" ||
        value2 === "," ||
        value2 === "." ||
        value2 === "!" ||
        value2 === "?" ||
        value2 === ";"
      ) {
        return true;
      } else {
        return false;
      }
    })(),
  );
  if (h.is_empty(bare)) {
    return false;
  }

  let lower = bare.toLowerCase();
  if (h.starts_with(lower, "http://") || h.starts_with(lower, "https://") || h.starts_with(lower, "www.")) {
    return true;
  }

  if (h.starts_with(bare, "@")) {
    return true;
  }

  if (h.starts_with(bare, "<") && h.ends_with(bare, ">")) {
    return true;
  }

  if (
    h.len(bare) > 2 &&
    h.starts_with(bare, ":") &&
    h.ends_with(bare, ":") &&
    h.all(h.chars(bare.slice(1, h.len(bare) - 1)), (c) => h.is_alphanumeric(c) || h.equal(c, "_"))
  ) {
    return true;
  }

  {
    let value3;
    let user;
    let domain;
    if (
      ((value3 = h.split_once(bare, "@")), value3 != null) &&
      ((user = value3[0]), true) &&
      ((domain = value3[1]), true) &&
      !h.is_empty(user) &&
      h.contains(domain, ".") &&
      !h.starts_with(domain, ".") &&
      !h.ends_with(domain, ".")
    ) {
      return true;
    }
  }
  let parts = h.collect(h.split(bare, "."));
  if (
    h.equal(h.len(parts), 4) &&
    h.all(
      h.iter(parts),
      (part) => !h.is_empty(part) && h.len(part) <= 3 && h.all(h.chars(part), (c) => h.is_ascii_digit(c)),
    )
  ) {
    return true;
  }

  {
    let value4;
    let host;
    let path;
    if (
      ((value4 = h.split_once(bare, "/")), value4 != null) &&
      ((host = value4[0]), true) &&
      ((path = value4[1]), true) &&
      !h.is_empty(path) &&
      h.contains(host, ".") &&
      h.all(h.chars(host), (c) => h.is_ascii_alphanumeric(c) || h.equal(c, ".") || h.equal(c, "-"))
    ) {
      return true;
    }
  }
  return false;
}
export function noise_spans(text) {
  let spans = [];
  let at = 0;
  while (at < h.len(text)) {
    let rest = text.slice(at, undefined);
    let fenced = (open) =>
      h.map(
        h.and_then(h.strip_prefix(rest, open), (after) => h.find(after, open)),
        (end) => h.len(open) * 2 + end,
      );
    {
      let value5;
      let len;
      if (
        ((value5 = h.otherwise(
          h.otherwise(fenced("```"), () => fenced("||")),
          () => fenced("`"),
        )),
        value5 != null) &&
        ((len = value5), true)
      ) {
        spans = h.append(spans, [at, at + len]);
        at += len;
        continue;
      }
    }
    let c = h.chars(rest).next() ?? " ";
    let starts_word =
      h.equal(at, 0) || h.is_some_and(h.next_back(h.chars(text.slice(0, at))), h.is_whitespace);
    if (starts_word && !h.is_whitespace(c)) {
      let end = h.find(rest, h.is_whitespace) ?? h.len(rest);
      if (is_noise_word(rest.slice(0, end))) {
        spans = h.append(spans, [at, at + end]);
      }

      at += Math.max(end, h.len_utf8(c));
      continue;
    }

    at += h.len_utf8(c);
  }

  return spans;
}
export function stripped(text) {
  let out = "";
  let last = 0;
  for (const item6 of h.items(noise_spans(text))) {
    let start = item6[0];
    let end = item6[1];
    out += text.slice(last, start);
    out = h.append(out, " ");
    last = end;
  }
  out += text.slice(last, undefined);
  return out.trim();
}
export function mask(text) {
  let out = "";
  let tokens = [];
  let last = 0;
  for (const item7 of h.items(noise_spans(text))) {
    let start = item7[0];
    let end = item7[1];
    out += text.slice(last, start);
    out += `[${MARK}${h.len(tokens)}]`;
    tokens = h.append(tokens, text.slice(start, end));
    last = end;
  }
  out += text.slice(last, undefined);
  return [out, tokens];
}
export function unmask(text, tokens) {
  let lower = text.toLowerCase();
  let marker = MARK.toLowerCase();
  let out = "";
  let at = 0;
  {
    let value8;
    let found;
    while (
      ((value8 = h.find(lower.slice(at, undefined), marker)), value8 != null) &&
      ((found = value8), true)
    ) {
      let start = at + found;
      let digits_from = start + h.len(marker);
      let digits = h.joinText(h.take_while(h.chars(lower.slice(digits_from, undefined)), h.is_ascii_digit));
      if (h.is_empty(digits)) {
        out += text.slice(at, digits_from);
        at = digits_from;
        continue;
      }

      let end = digits_from + h.len(digits);
      let after = text.slice(end, undefined);
      let spaces = h.len(after) - h.len(after.trimStart());
      {
        let value9;
        let close;
        if (
          ((value9 = h.filter(h.chars(after.slice(spaces, undefined)).next(), (c) =>
            (() => {
              const value10 = c;
              if (value10 === "]" || value10 === "】" || value10 === "］") {
                return true;
              } else {
                return false;
              }
            })(),
          )),
          value9 != null) &&
          ((close = value9), true)
        ) {
          end += spaces + h.len_utf8(close);
        }
      }
      let before = text.slice(at, start);
      let kept = before.trimEnd();
      let value13 = (() => {
        const value11 = h.filter(h.next_back(h.chars(kept)), (c) =>
          (() => {
            const value12 = c;
            if (value12 === "[" || value12 === "【" || value12 === "［") {
              return true;
            } else {
              return false;
            }
          })(),
        );
        if (value11 != null) {
          let open = value11;
          return [kept.slice(0, h.len(kept) - h.len_utf8(open)), true];
        } else if (value11 == null) {
          return [before, false];
        }
      })();
      let kept14 = value13[0];
      out += kept14;
      out +=
        h.map(
          h.and_then(h.ok(h.parse(digits)), (n) => h.get(tokens, n)),
          h.as_str,
        ) ?? "";
      at = end;
    }
  }
  out += text.slice(at, undefined);
  return out;
}
export function junk(text) {
  let lower = text.trim().toLowerCase();
  let word = h.trim_end_matches(lower, ["!", "?", ".", ","]);
  if (h.contains(SLANG, word)) {
    return true;
  }

  let consonants = (w) =>
    h.contains(h.range(2, 6 + 1), h.chars(w).count()) &&
    h.all(h.chars(w), (c) => h.contains("bcdfghjklmnpqrstvwxz", c));
  if (consonants(word)) {
    return true;
  }

  let words = h.collect(h.split_whitespace(lower));
  let letters = h.filter(h.chars(text), (c) => h.is_alphabetic(c)).count();
  if (h.len(words) < 2) {
    let chars = h.collect(h.chars(text));
    if (h.any(h.windows(chars, 4), (w) => h.all(h.iter(w), (c) => h.equal(c, w[0])))) {
      return true;
    }

    let squeezed = h.clone(chars);
    h.dedup(squeezed);
    if (h.all(h.chars(text), (c) => c >= " " && c <= "~") && h.len(squeezed) < 3) {
      return true;
    }
  }

  if (letters < 2 && !h.any(h.chars(text), is_cjk)) {
    return true;
  }

  if (h.len(text) >= 12 && h.all(h.chars(text), (c) => h.is_ascii_hexdigit(c))) {
    return true;
  }

  if (h.all(h.chars(text), (c) => h.is_whitespace(c) || h.contains("-=*_~`>|[]()", c))) {
    return true;
  }

  let total = h.chars(text).count();
  if (total >= 8 && letters / total < 0.4) {
    return true;
  }

  {
    let value15;
    let count;
    let rest;
    if (
      ((value15 = h.split_once(lower, "d")), value15 != null) &&
      ((count = value15[0]), true) &&
      ((rest = value15[1]), true) &&
      !h.is_empty(count) &&
      h.all(h.chars(count), (c) => h.is_ascii_digit(c)) &&
      h.is_some_and(h.chars(rest).next(), (c) => h.is_ascii_digit(c))
    ) {
      return true;
    }
  }
  return h.len(words) >= 3 && h.all(h.iter(words), (w) => h.equal(w, words[0]));
}
export function same_words(raw, translated) {
  let words = (text) =>
    h.collect(
      h.map(
        h.filter(
          h.split(text.toLowerCase(), (c) => !h.is_alphabetic(c)),
          (w) => !h.is_empty(w),
        ),
        h.to_owned,
      ),
    );
  let value16 = [words(raw), words(translated)];
  let raw_words = value16[0];
  let trans_words = value16[1];
  if (h.is_empty(raw_words)) {
    return false;
  }

  let value17 = [raw.toLowerCase(), translated.toLowerCase()];
  let raw_lower = value17[0];
  let trans_lower = value17[1];
  let in_trans = (w) => {
    if (h.chars(w).count() >= 3) {
      return h.contains(trans_lower, h.as_str(w));
    } else {
      return h.contains(trans_words, w);
    }
  };
  let in_raw = (w) => {
    if (h.chars(w).count() >= 3) {
      return h.contains(raw_lower, h.as_str(w));
    } else {
      return h.contains(raw_words, w);
    }
  };
  if (h.all(h.iter(raw_words), in_trans) || h.all(h.iter(trans_words), in_raw)) {
    return true;
  }

  let removed = h.collect(h.filter(h.iter(raw_words), (w) => !h.contains(trans_words, w)));
  return (
    !h.is_empty(removed) &&
    h.all(
      h.iter(removed),
      (w) =>
        h.contains(SLANG, h.as_str(w)) ||
        (h.contains(h.range(2, 6 + 1), h.chars(w).count()) &&
          h.all(h.chars(w), (c) => h.contains("bcdfghjklmnpqrstvwxz", c))),
    )
  );
}
export function google(text, to) {
  return h
    .http_HttpRequest_post(
      `https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=${textLib.url_encode(to)}&dt=t&dj=1`,
    )
    .$with_header("Content-Type", "application/x-www-form-urlencoded")
    .$with_body(`q=${textLib.url_encode(text)}`);
}
export function deepl_web(text, to) {
  return h
    .http_HttpRequest_post("https://oneshot-free.www.deepl.com/v1/translate")
    .$with_header("Content-Type", "application/json")
    .$with_header("Authorization", "None")
    .$with_header("User-Agent", "DeepL/26.42 CFNetwork/3826.600.41 Darwin/25.0.0")
    .$with_body(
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
export function deepl_api(text, to, key) {
  let host18;
  if (h.ends_with(key.trim(), ":fx")) {
    host18 = "api-free.deepl.com";
  } else {
    host18 = "api.deepl.com";
  }

  return h
    .http_HttpRequest_post(`https://${host18}/v2/translate`)
    .$with_header("Authorization", `DeepL-Auth-Key ${key.trim()}`)
    .$with_header("Content-Type", "application/x-www-form-urlencoded")
    .$with_body(`text=${textLib.url_encode(text)}&target_lang=${textLib.url_encode(to.toUpperCase())}`);
}
export function read_answer(body) {
  try {
    let value = h.requireValue(h.ok(h.json(body)));
    {
      let value19;
      let sentences;
      if (((value19 = h.as_array(value?.["sentences"])), value19 != null) && ((sentences = value19), true)) {
        let text = h.joinText(h.filter_map(h.iter(sentences), (s) => h.as_str(s?.["trans"])));
        return Object.assign(new Answer(), {
          text: text,
          from: (h.as_str(value?.["src"]) ?? "?").trim().toLowerCase(),
          confidence: h.as_f64(value?.["confidence"]),
        });
      }
    }
    let first = value?.["translations"][0];
    return Object.assign(new Answer(), {
      text: h.requireValue(h.as_str(first?.["text"])),
      from: (h.as_str(first?.["detected_source_language"]) ?? "?").toLowerCase(),
      confidence: undefined,
    });
  } catch (error) {
    return h.propagate(error);
  }
}
export function listed(list, from) {
  let from20 = from.toLowerCase();
  return h.any(h.iter(list), (code) => {
    let code21 = code.toLowerCase();
    return (
      h.equal(code21, from20) ||
      (!h.contains(code21, "-") && h.equal(h.split(from20, "-").next(), h.as_str(code21)))
    );
  });
}
export function remember(map, order, id, value) {
  if (h.insert(map, h.clone(id), value) == null) {
    h.push_back(order, id);
    while (h.len(order) > KEPT) {
      let old = h.pop_front(order);
      if (old != null) {
        h.remove(map, old);
      }
    }
  }
}
export function options(find, current) {
  let find23 = find.trim().toLowerCase();
  let shown = h.collect(
    h.map(
      h.filter(h.iter(languagesLib.LANGUAGES), (arg25) => {
        let code = arg25[0];
        let name = arg25[1];
        return (
          h.is_empty(find23) || h.contains(name.toLowerCase(), find23) || h.equal(code.toLowerCase(), find23)
        );
      }),
      (arg24) => {
        let code = arg24[0];
        let name = arg24[1];
        return [code, name];
      },
    ),
  );
  if (
    !h.is_empty(current) &&
    !h.any(h.iter(shown), (arg26) => {
      let code = arg26[0];
      return h.eq_ignore_ascii_case(code, current);
    })
  ) {
    h.insert(shown, 0, [current, languagesLib.name(current)]);
  }

  h.truncate(shown, SHOWN);
  return shown;
}
export function code_of(name) {
  return h.map(
    h.find(h.iter(languagesLib.LANGUAGES), (arg28) => {
      let known = arg28[1];
      return h.equal(known, name);
    }),
    (arg27) => {
      let code = arg27[0];
      return code;
    },
  );
}
export class Answer {
  text = "";
  from = "";
  confidence = undefined;
}
export class Kept {
  original = "";
  translated = "";
  from = "";
}
export class Job {
  id = "";
  text = "";
  forced = false;
}
export class MessageTranslate {
  host = new hostLib.Host();
  places = scopeLib.Picker.default_();
  people = peopleLib.Picker.default_();
  room = "";
  kept = Object.create(null);
  order = [];
  left = Object.create(null);
  left_order = [];
  queue = [];
  pending = [];
  out = undefined;
  discard_reply = false;
  sent = [];
  last_sent = 0;
  paused_until = 0;
  timer_armed = false;
  bots = Object.create(null);
  probing = [];
  find = "";
  problem = "";
  excluded = undefined;
  $target() {
    return languagesLib.code(this.host.string("target_language").trim()).toLowerCase();
  }
  $excluded() {
    if (this.excluded == null) {
      this.excluded = h.otherwise(hostLib.get(this.host, "excluded"), () => ["en"]);
    }

    return h.clone(this.excluded) ?? [];
  }
  $set_excluded(list) {
    hostLib.put(this.host, "excluded", list);
    this.excluded = list;
  }
  $forget_all() {
    this.kept = h.clear(this.kept);
    this.order = h.clear(this.order);
    this.left = h.clear(this.left);
    this.left_order = h.clear(this.left_order);
  }
  $reset_automatic() {
    h.retain(this.queue, (job) => {
      if (!job.forced) {
        h.remove(this.pending, job.id);
      }

      return job.forced;
    });
    if (
      h.is_some_and(this.out, (arg29) => {
        let job = arg29[0];
        return !job.forced;
      })
    ) {
      this.discard_reply = true;
    }

    this.left = h.clear(this.left);
    this.left_order = h.clear(this.left_order);
    indexLib.redecorate();
  }
  $note_bot(message) {
    let bot = message.author.bot || message.webhook;
    let id = h.clone(message.author.id);
    if (!h.is_empty(id)) {
      h.remove(this.probing, id);
      h.insert(this.bots, id, bot);
    }
  }
  $eligible(request) {
    let text = request.body.trim();
    if (!this.host.boolean("automatic") || h.is_empty(text)) {
      return false;
    }

    if (
      h.is_some_and(h.get(this.left, request.message), (words) => h.equal(words, request.body)) ||
      h.contains(this.pending, request.message)
    ) {
      return false;
    }

    if (request.own && this.host.boolean("skip_own")) {
      return false;
    }

    let author = textLib.person_id(request.author);
    if (!this.people.$covers(author) || !this.places.scope.$covers(request.room)) {
      return false;
    }

    let value30 = textLib.room_parts(request.room);
    if (!(value30 != null)) {
      return false;
    }
    let server = value30[0];
    if (h.equal(server, "@me") && !this.host.boolean("include_private")) {
      return false;
    }

    if (h.chars(text).count() > h.integer(h.clamp(hostLib.integer(this.host, "longest"), 20, 4000))) {
      return false;
    }

    if (this.host.boolean("skip_junk") && junk(stripped(text))) {
      return false;
    }

    if (this.host.boolean("skip_bots")) {
      const value31 = h.get(this.bots, author);
      if (value31 != null && value31 === true) {
        return false;
      } else if (value31 != null && value31 === false) {
      } else if (value31 == null) {
        if (h.insert(this.probing, author)) {
          let id = h.strip_prefix(request.message, "e:") ?? request.message;
          this.$ask("messages.get", { room: request.room, message: id }, `get:${request.message}`);
        }

        return false;
      }
    }

    return true;
  }
  $enqueue(job) {
    if (h.insert(this.pending, h.clone(job.id))) {
      if (job.forced) {
        h.push_front(this.queue, job);
      } else {
        h.push_back(this.queue, job);
      }
    }

    this.$arm(50);
  }
  $arm(after_ms) {
    if (!this.timer_armed) {
      this.timer_armed = true;
      hostLib.post("timers.after", { interval_ms: Math.max(after_ms, 10), tag: "drain" });
    }
  }
  $pump() {
    if (this.out != null || h.is_empty(this.queue)) {
      return;
    }

    let now = hostLib.now_ms();
    let forced = h.is_some_and(h.front(this.queue), (job) => job.forced);
    if (now < this.paused_until && !forced) {
      return this.$arm(this.paused_until - now + 50);
    }

    let engine = this.host.string("engine");
    let gap32;
    if (h.equal(engine, "deepl_web")) {
      gap32 = DEEPL_WEB_GAP_MS;
    } else {
      gap32 = 0;
    }

    if (!forced && !h.equal(this.last_sent, 0) && now < this.last_sent + gap32) {
      return this.$arm(this.last_sent + gap32 - now);
    }

    while (h.is_some_and(h.front(this.sent), (at) => h.saturating_sub(now, at) >= 60_000)) {
      h.pop_front(this.sent);
    }

    let most = h.integer(h.clamp(hostLib.integer(this.host, "per_minute"), 1, 120));
    if (!forced && h.len(this.sent) >= most) {
      let wake = h.map(h.front(this.sent), (at) => at + 60_000 - now) ?? 1000;
      return this.$arm(wake + 50);
    }

    let value33 = h.pop_front(this.queue);
    if (!(value33 != null)) {
      return;
    }
    let job = value33;
    let value34 = mask(job.text);
    let masked = value34[0];
    let tokens = value34[1];
    let to = this.$target();
    let request35;
    {
      const value36 = h.as_str(engine);
      if (value36 === "deepl_web") {
        request35 = deepl_web(masked, to);
      } else if (value36 === "deepl_api") {
        let key = this.host.string("deepl_key");
        if (h.is_empty(key.trim())) {
          this.$fail(job, "no DeepL API key is set");
          return this.$pump();
        }

        request35 = deepl_api(masked, to, key);
      } else {
        request35 = google(masked, to);
      }
    }
    h.push_back(this.sent, now);
    this.last_sent = now;
    let tag = `t:${job.id}`;
    this.out = [job, tokens];
    this.$ask("http.fetch", request35, tag);
  }
  $fail(job, why) {
    h.remove(this.pending, job.id);
    this.problem = why;
    remember(this.left, this.left_order, h.clone(job.id), h.clone(job.text));
    if (job.forced) {
      uiLib.toast(`Couldn't translate: ${why}`);
    }
  }
  $finished(tag, answer) {
    let id = h.strip_prefix(tag, "t:") ?? tag;
    let value38 = h.filter(
      h.take(this.out, (v) => (this.out = undefined)),
      (arg37) => {
        let job = arg37[0];
        return h.equal(job.id, id);
      },
    );
    if (!(value38 != null)) {
      return;
    }
    let job = value38[0];
    let tokens = value38[1];
    if (h.take(this.discard_reply, (next) => (this.discard_reply = next))) {
      h.remove(this.pending, job.id);
      return this.$pump();
    }

    let confidence = Number(h.clamp(hostLib.number(this.host, "confidence"), 0.0, 100.0)) / 100.0;
    {
      const value39 = hostLib.body_text(answer);
      if (!h.failed(value39) && value39[0] === 200) {
        let body = value39[1];
        {
          const value40 = read_answer(body);
          if (
            value40 != null &&
            (() => {
              let found = value40;
              return !h.is_empty(found.text.trim());
            })()
          ) {
            let found = value40;

            this.problem = h.clear(this.problem);
            this.$took(job, tokens, found, confidence);
          } else {
            this.$fail(job, "the service's answer couldn't be read");
          }
        }
      } else if (!h.failed(value39) && (value39[0] === 429 || value39[0] === 503)) {
        this.paused_until = hostLib.now_ms() + PAUSE_MS;
        this.problem = "the service asked for a pause; waiting a minute";
        h.push_front(this.queue, job);
        this.$arm(PAUSE_MS + 50);
        return;
      } else if (
        !h.failed(value39) &&
        (value39[0] === 403 || value39[0] === 401) &&
        (() => h.equal(this.host.string("engine"), "deepl_api"))()
      ) {
        this.$fail(job, "DeepL refused the API key");
      } else if (!h.failed(value39)) {
        let status = value39[0];
        this.$fail(job, `the service answered ${status}`);
      } else if (h.failed(value39)) {
        let why = value39.failure;
        this.$fail(job, why);
      }
    }
    this.$pump();
  }
  $took(job, tokens, found, confidence) {
    h.remove(this.pending, job.id);
    let translated = unmask(found.text, tokens);
    let target = this.$target();
    if (!job.forced) {
      let too_unsure =
        h.equal(this.host.string("engine"), "google") &&
        h.is_some_and(found.confidence, (sure) => sure < confidence);
      let list = this.$excluded();
      let language_out41;
      if (h.equal(this.host.string("language_filter"), "only")) {
        language_out41 = !h.is_empty(list) && !listed(list, found.from);
      } else {
        language_out41 = listed(list, found.from);
      }

      let same =
        h.equal(found.from, target) ||
        h.equal(translated.trim(), job.text.trim()) ||
        same_words(job.text, translated);
      if (too_unsure || language_out41 || same) {
        remember(this.left, this.left_order, job.id, job.text);
        return;
      }
    }

    remember(
      this.kept,
      this.order,
      job.id,
      Object.assign(new Kept(), { original: job.text, translated: translated, from: found.from }),
    );
    indexLib.redecorate();
  }
  $ask(method, payload, tag) {
    let answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.$reply(tag, answer);
    }
  }
  $reply(tag, answer) {
    if (h.starts_with(tag, "t:")) {
      return this.$finished(tag, answer);
    }

    let value43 = answer;
    if (!h.has(value43, "ok")) {
      {
        let id = h.strip_prefix(tag, "menu:");
        if (id != null) {
          id;
          uiLib.toast("Couldn't translate: the message isn't on screen any more");
        }
      }
      return;
    }
    let value = value43.ok;
    if (h.starts_with(tag, "get:")) {
      let value45;
      let message;
      if (((value45 = value), !h.failed(value45)) && ((message = value45), true)) {
        this.$note_bot(message);
        indexLib.redecorate();
      }
    } else {
      let value46;
      let id;
      let value47;
      let body;
      if (
        ((value46 = h.strip_prefix(tag, "menu:")), value46 != null) &&
        ((id = value46), true) &&
        ((value47 = h.filter(h.as_str(value?.["body"]), (body) => !h.is_empty(body.trim()))),
        value47 != null) &&
        ((body = value47), true)
      ) {
        h.remove(this.left, id);
        this.$enqueue(Object.assign(new Job(), { id: id, text: body, forced: true }));
      }
    }
  }
  $page() {
    let service48;
    {
      const value49 = h.as_str(this.host.string("engine"));
      if (value49 === "deepl_web" || value49 === "deepl_api") {
        service48 = "DeepL";
      } else {
        service48 = "Google Translate";
      }
    }
    let notice = `Message text is sent to ${service48}. Choose “Translate this message” for one message. To translate as you read, turn on automatic translation. Private chats have a separate switch.`;
    let rows = [uiLib.row([uiLib.toned(uiLib.icon_text("lock", notice), "warning")])];
    rows = h.extended(rows, formLib.sections(AUTO));
    rows = h.extended(rows, formLib.sections(LIMITS));
    rows = h.extended(rows, this.$language_rows());
    rows = h.extended(rows, formLib.sections(SHOW));
    rows = h.extended(rows, this.places.$rows("Where to translate."));
    rows = h.extended(rows, this.people.$rows("Whose messages to translate."));
    let minute50;
    {
      let now = hostLib.now_ms();
      minute50 = h.filter(h.iter(this.sent), (at) => h.saturating_sub(now, at) < 60_000).count();
    }
    let status = [
      uiLib.row([
        uiLib.muted(
          `${h.len(this.kept)} translations kept, ${h.len(this.queue)} waiting, ${minute50} requests in the last minute`,
        ),
      ]),
    ];
    if (!h.is_empty(this.problem)) {
      status = h.append(
        status,
        uiLib.row([uiLib.toned(uiLib.icon_text("close", `Last problem: ${this.problem}`), "warning")]),
      );
    }

    status = h.append(
      status,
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
  $language_rows() {
    let current = this.$target();
    let options51 = options(this.find, current);
    let names = h.collect(
      h.map(h.iter(options51), (arg52) => {
        let name = arg52[1];
        return h.as_str(name);
      }),
    );
    let chosen =
      h.map(
        h.find(h.iter(options51), (arg54) => {
          let code = arg54[0];
          return h.eq_ignore_ascii_case(code, current);
        }),
        (arg53) => {
          let name = arg53[1];
          return h.as_str(name);
        },
      ) ?? "";
    let rows = uiLib.group("Languages", [
      uiLib.row([uiLib.input("lang.find", "Search languages", this.find)]),
      uiLib.row([
        uiLib.setting("Language to translate into", "", uiLib.dropdown("lang.target", "", names, chosen)),
      ]),
    ]);
    rows = h.append(rows, uiLib.row([uiLib.settings_form(["language_filter"])]));
    let listed_rows = [];
    for (const item55 of h.items(this.$excluded())) {
      let code = item55;
      let name = languagesLib.name(code);
      listed_rows = h.append(
        listed_rows,
        uiLib.row([uiLib.grid(2, [uiLib.text(name), uiLib.small(uiLib.secondary(`rm.${code}`, "Remove"))])]),
      );
    }
    if (h.is_empty(listed_rows)) {
      listed_rows = h.append(
        listed_rows,
        uiLib.row([
          uiLib.muted(
            (() => {
              if (h.equal(this.host.string("language_filter"), "only")) {
                return "None yet, so every language is translated.";
              } else {
                return "None yet, so no language is left out.";
              }
            })(),
          ),
        ]),
      );
    }

    let add = [ADD_LANGUAGE];
    add = h.extended(
      add,
      h.map(h.iter(options51).take(SHOWN - 1), (arg56) => {
        let name = arg56[1];
        return h.as_str(name);
      }),
    );
    listed_rows = h.append(
      listed_rows,
      uiLib.row([
        uiLib.setting(
          "Add a language",
          "Search above to narrow the list.",
          uiLib.dropdown("lang.add", "", add, ADD_LANGUAGE),
        ),
      ]),
    );
    rows = h.extended(rows, uiLib.group("Languages listed", listed_rows));
    return rows;
  }
  $page_input(id, value) {
    if (h.equal(id, "#opened")) {
      this.places.$refresh(this.host);
      this.people.$refresh(this.host);
    } else {
      if (h.equal(id, "lang.find")) {
        this.find = value;
      } else {
        if (h.equal(id, "lang.target")) {
          let value57 = code_of(value);
          if (!(value57 != null)) {
            return;
          }
          let code = value57;
          this.host.set("target_language", code);
          this.$forget_all();
          indexLib.redecorate();
        } else {
          if (h.equal(id, "lang.add")) {
            let value58 = code_of(value);
            if (!(value58 != null)) {
              return;
            }
            let code = value58;
            let list = this.$excluded();
            if (!h.any(h.iter(list), (known) => h.eq_ignore_ascii_case(known, code))) {
              list = h.append(list, code);
              this.$set_excluded(list);
              this.left = h.clear(this.left);
              this.left_order = h.clear(this.left_order);
              indexLib.redecorate();
            }
          } else {
            let code = h.strip_prefix(id, "rm.");
            if (code != null) {
              let list = this.$excluded();
              h.retain(list, (known) => !h.equal(known, code));
              this.$set_excluded(list);
              this.left = h.clear(this.left);
              this.left_order = h.clear(this.left_order);
              indexLib.redecorate();
            } else {
              if (h.equal(id, "clear")) {
                this.$forget_all();
                this.queue = h.clear(this.queue);
                this.pending = h.clear(this.pending);
                this.discard_reply = this.out != null;
                indexLib.redecorate();
                uiLib.toast("Forgot the translations");
              } else {
                let changed =
                  this.places.$input(this.host, id, value) || this.people.$input(this.host, id, value);
                if (changed) {
                  this.$reset_automatic();
                }

                if (!(changed | this.places.$take_redraw() | this.people.$take_redraw())) {
                  return;
                }
              }
            }
          }
        }
      }
    }

    this.$page();
  }
  $decorate(request) {
    {
      let value60;
      let kept;
      if (((value60 = h.get(this.kept, request.message)), value60 != null) && ((kept = value60), true)) {
        if (h.equal(kept.original, request.body)) {
          let rows = [uiLib.row([uiLib.icon_muted("translate", kept.translated)])];
          if (h.equal(this.host.string("show_original"), "both")) {
            rows = h.append(rows, uiLib.row([uiLib.small(uiLib.muted(request.body))]));
          }

          if (this.host.boolean("show_indicator")) {
            rows = h.append(
              rows,
              uiLib.row([uiLib.small(uiLib.muted(`translated from ${languagesLib.name(kept.from)}`))]),
            );
          }

          return indexLib.Decoration.card(uiLib.tree(rows)).$into_answer();
        }

        h.remove(this.kept, request.message);
        h.retain(this.order, (id) => !h.equal(id, request.message));
      }
    }
    if (this.$eligible(request)) {
      this.$enqueue(Object.assign(new Job(), { id: request.message, text: request.body, forced: false }));
    }

    return undefined;
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.places = scopeLib.Picker.default_().$labels(
      Object.assign(scopeLib.Labels.default_(), { mode: "Where it translates" }),
    );
    this.people = peopleLib.Picker.default_().$labels(
      Object.assign(peopleLib.Labels.default_(), { mode: "Whose messages", list: "People" }),
    );
    this.places.$load(this.host);
    this.people.$load(this.host);
    this.$excluded();
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let redraw = answers.touched();
    for (const item61 of h.items(answers.replies)) {
      let tag = item61[0];
      let answer = item61[1];
      redraw |= this.places.$answered(tag, answer) | this.people.$answered(tag, answer);
    }
    if (answers.touched()) {
      if (
        h.any(h.iter(answers.settings), (key) =>
          (() => {
            const value62 = h.as_str(key);
            if (
              value62 === "automatic" ||
              value62 === "include_private" ||
              value62 === "skip_own" ||
              value62 === "skip_bots" ||
              value62 === "skip_junk" ||
              value62 === "longest" ||
              value62 === "engine"
            ) {
              return true;
            } else {
              return false;
            }
          })(),
        )
      ) {
        this.$reset_automatic();
      } else {
        this.left = h.clear(this.left);
        this.left_order = h.clear(this.left_order);
        indexLib.redecorate();
      }
    }

    for (const item63 of h.items(answers.replies)) {
      let tag = item63[0];
      let answer = item63[1];
      this.$reply(tag, answer);
    }
    if (redraw) {
      this.$page();
    }
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "drain")) {
      this.timer_armed = false;
      this.$pump();
    }

    return undefined;
  }
  $event(_ctx, event) {
    {
      const value64 = event;
      if (value64?.kind === "room_selected") {
        this.room = event.room ?? "";
      } else if (value64?.kind === "message_create") {
        let value65;
        let message;
        if (((value65 = h.message(event)), value65 != null) && ((message = value65), true)) {
          this.$note_bot(message);
          let name = h.otherwise(h.clone(message.author.display_name), () => h.clone(message.author.name));
          this.people.$seen(message.author.id, name, message.author.avatar ?? "");
        }
      } else {
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    const value66 = input;
    if (value66?.kind === "menu") {
      let action = value66.action;
      let target = value66.target;
      {
        const value67 = h.as_str(action);
        if (value67 === "translate") {
          let id = h.strip_prefix(target, "e:") ?? target;
          let room = h.clone(this.room);
          this.$ask("messages.get", { room: room, message: id }, `menu:${target}`);
        } else if (value67 === "forget") {
          h.remove(this.kept, target);
          h.retain(this.order, (id) => !h.equal(id, target));
          remember(this.left, this.left_order, target, "\u{0}");
          indexLib.redecorate();
        } else if (value67 === "person") {
          let id = textLib.discord_id(target) ?? target;
          let name = h.filter(
            h.map(
              h.find(h.iter(this.people.people.people), (person) => h.equal(person.id, id)),
              (person) => h.clone(person.name),
            ),
            (name) => !h.is_empty(name),
          );
          let added = this.people.$add_from_menu(this.host, id, "");
          if (!added) {
            this.people.$remove(this.host, id);
          }

          let name69 = h.otherwise(
            h.otherwise(name, () =>
              h.filter(
                h.map(
                  h.find(h.iter(this.people.people.people), (person) => h.equal(person.id, id)),
                  (person) => h.clone(person.name),
                ),
                (name68) => !h.is_empty(name68),
              ),
            ),
            () => "this person",
          );
          let only = this.people.people.allow;
          if (h.equal(added, only)) {
            uiLib.toast(`Included ${name69} in the automatic translation filter`);
          } else {
            uiLib.toast(`Messages from ${name69} are left as written`);
          }

          this.$reset_automatic();
          this.$page();
        } else if (value67 === "place") {
          let before = this.places.scope.$covers(target);
          let name = h.otherwise(
            h.map(this.places.$candidate("channels", target), (named) => named.name),
            () => "this conversation",
          );
          let channels = this.places.scope.channels;
          if (h.any(h.iter(channels), (channel) => h.equal(channel.id, target))) {
            h.retain(channels, (channel) => !h.equal(channel.id, target));
          } else {
            channels = h.append(
              channels,
              Object.assign(new scopeLib.Named(), { id: h.clone(target), name: name, icon: "" }),
            );
          }

          hostLib.put(this.host, this.places.$name(), this.places.scope);
          if (h.equal(this.places.scope.$covers(target), before)) {
            uiLib.toast(
              "Its server is on the list, which decides this one: change it in the plugin's settings",
            );
          } else {
            if (before) {
              uiLib.toast("Messages here are left as written now");
            } else {
              uiLib.toast("Included this conversation in the automatic translation filter");
            }
          }

          this.$reset_automatic();
          this.$page();
        } else {
        }
      }
    } else if (
      value66?.kind === "widget" &&
      (() => {
        let slot = value66.slot;
        let id = value66.id;
        let value = value66.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value66.slot;
      let id = value66.id;
      let value = value66.value;
      this.$page_input(id, value);
    } else {
    }
  }
}
const plugin = new MessageTranslate();
register({
  decorate(request) {
    return plugin.$decorate(h.hydrate(new indexLib.DecorateRequest(), request));
  },
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
