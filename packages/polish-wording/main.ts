import { register, type Batch, type Hook } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host, appNowMs, integerSetting } from "../../kit/host";

export const SECTIONS = [
  ["Words", ["off", "blocked", "apostrophes", "expand"]],
  ["Sentences", ["capitals", "punctuate", "frequency"]],
];
export const CONTRACTIONS = [
  ["wasn't", "was not"],
  ["can't", "cannot"],
  ["don't", "do not"],
  ["won't", "will not"],
  ["isn't", "is not"],
  ["aren't", "are not"],
  ["haven't", "have not"],
  ["hasn't", "has not"],
  ["hadn't", "had not"],
  ["doesn't", "does not"],
  ["didn't", "did not"],
  ["shouldn't", "should not"],
  ["wouldn't", "would not"],
  ["couldn't", "could not"],
  ["weren't", "were not"],
  ["mustn't", "must not"],
  ["that's", "that is"],
  ["what's", "what is"],
  ["there's", "there is"],
  ["how's", "how is"],
  ["where's", "where is"],
  ["when's", "when is"],
  ["who's", "who is"],
  ["why's", "why is"],
  ["here's", "here is"],
  ["let's", "let us"],
  ["you'll", "you will"],
  ["they'll", "they will"],
  ["it'll", "it will"],
  ["we'll", "we will"],
  ["i'll", "I will"],
  ["i'm", "I am"],
  ["you're", "you are"],
  ["they're", "they are"],
  ["we're", "we are"],
  ["he's", "he is"],
  ["she's", "she is"],
  ["it's", "it is"],
  ["i've", "I have"],
  ["you've", "you have"],
  ["we've", "we have"],
  ["they've", "they have"],
  ["i'd", "I would"],
  ["you'd", "you would"],
  ["he'd", "he would"],
  ["she'd", "she would"],
  ["it'd", "it would"],
  ["we'd", "we would"],
  ["they'd", "they would"],
  ["y'all", "you all"],
];
export const NOT_GUESSED = ["ill", "shed", "wed", "its", "hed", "hes", "lets", "were", "id"];

export function straight(word: string) {
  return h.replace(word, "\u{2019}", "'");
}

export function withoutApostrophe(word: string) {
  return h.joinText(h.filter(h.chars(word), (c) => c !== "'"));
}

/** `shape`'s capitals laid over `word`: all caps stay all caps, a leading capital stays one. */
export function like(word: string, shape: string) {
  const letters = h.collect(h.filter(h.chars(shape), (c) => h.is_alphabetic(c)));
  if (letters.length > 1 && letters.every((c) => h.is_uppercase(c))) return word.toUpperCase();
  if (h.is_some_and(h.first(letters), (c) => h.is_uppercase(c))) {
    const chars = h.chars(word);
    return h.map(chars.next(), (c) => h.joinText(h.chain(h.chars(c.toUpperCase()), chars))) ?? [];
  }
  return word;
}

export function fixWord(core: string, options: Options) {
  const lower = straight(core).toLowerCase();
  if (options.expand || options.apostrophes) {
    let spelled = h.clone(lower);
    {
      let nextEntry;
      let with_;
      if (
        !h.contains(lower, "'") &&
        !h.contains(NOT_GUESSED, h.as_str(lower)) &&
        ((nextEntry = CONTRACTIONS.find((item) => {
          const with_ = item[0];
          return withoutApostrophe(with_) === lower;
        })),
        nextEntry != null) &&
        ((with_ = nextEntry[0]), true)
      ) {
        spelled = with_;
      }
    }
    let entry;
    let long;
    if (
      options.expand &&
      ((entry = CONTRACTIONS.find((item) => {
        const with_ = item[0];
        return with_ === spelled;
      })),
      entry != null) &&
      ((long = entry[1]), true)
    )
      return like(long, core);
    if (options.apostrophes && !h.equal(spelled, lower)) return like(spelled, core);
  }
  return core;
}

/** The text with code spans swapped for placeholders, and the spans. */
export function setAside(text: string) {
  let out = "";
  let spans = [];
  let rest = text;
  let entry;
  let at;
  while (((entry = h.find(rest, "`")), entry != null) && ((at = entry), true)) {
    out += rest.slice(0, at);
    const ticks = h.take_while(h.chars(rest.slice(at)), (c) => c === "`").count();
    const fence = h.repeat("`", ticks >= 3 ? 3 : 1);
    const after = rest.slice(at + h.len(fence), undefined);
    const end = h.find(after, fence);
    if (end != null) {
      const span = rest.slice(at, at + h.len(fence) + end + h.len(fence));
      out += `\u0001${h.len(spans)}\u0001`;
      spans = h.append(spans, span);
      rest = rest.slice(at + span.length, undefined);
    } else {
      out += rest.slice(at);
      rest = "";
    }
  }
  out += rest;
  return [out, spans];
}

export function putBack(text: string, spans: string[]) {
  let out = "";
  const pieces = h.split(text, "\u{1}");
  out += pieces.next() ?? "";
  let entry;
  let index;
  while (((entry = pieces.next()), entry != null) && ((index = entry), true)) {
    const span = h.and_then(h.ok(h.parse(index)), (i) => h.get(spans, i));
    if (span != null) {
      out += span;
    } else {
      out += index;
    }
    out += pieces.next() ?? "";
  }
  return out;
}

export function wordCore(word: string) {
  const start = h.find(word, (c) => h.is_alphanumeric(c)) ?? word.length;
  const end =
    h.map(
      h.rfind(word, (c: string) => h.is_alphanumeric(c)),
      (i) => i + h.map_or(h.chars(word.slice(i)).next(), 1, h.len_utf8),
    ) ?? start;
  if (start >= end) return [word, "", ""];
  return [word.slice(0, start), word.slice(start, end), word.slice(end)];
}

/** A word that ends a sentence: ends in . ? or !, but not an ellipsis or an initial such as e.g. */
export function endsSentence(word: string) {
  const trimmed = h.trim_end_matches(word, ['"', "'", ")", "*", "_", "~", "|"]);
  if (h.ends_with(trimmed, "..") || h.ends_with(trimmed, "\u{2026}")) return false;
  if (h.ends_with(trimmed, "?") || h.ends_with(trimmed, "!")) return true;
  const stem = h.strip_suffix(trimmed, ".");
  if (stem != null) {
    const letters = h.joinText(h.take_while(h.rev(h.chars(stem)), (c) => h.is_alphanumeric(c) || c === "."));
    return !(
      (h.chars(letters).count() === 1 && h.all(h.chars(letters), (c) => h.is_alphabetic(c))) ||
      h.contains(letters, ".")
    );
  }
  return false;
}

export function polish(text: string, options: Options, period: boolean) {
  const setAsideResult = setAside(text);
  const [plain, spans] = setAsideResult;
  let out = "";
  let start = true;
  let pending = false;
  let word = "";
  const flush = () => {
    if (word.length === 0) return;
    const whole = h.take(word, (next) => (word = next));
    if (
      h.contains(whole, "\u{1}") ||
      h.contains(whole, "://") ||
      h.starts_with(whole, "www.") ||
      h.starts_with(whole, "<") ||
      h.starts_with(whole, ":") ||
      h.starts_with(whole, "@")
    ) {
      out += whole;
      start = false;
      pending = false;
      return;
    }
    const wordCoreResult = wordCore(whole);
    const lead = wordCoreResult[0];
    const core = wordCoreResult[1];
    const tail = wordCoreResult[2];
    let nextCore = fixWord(core, options);
    if (options.capitals) {
      const lower = straight(nextCore).toLowerCase();
      if (lower === "i" || h.starts_with(lower, "i'")) {
        nextCore = like(nextCore, "I");
        nextCore = `I${nextCore.slice(1)}`;
      }
      if (start && !options.blocked.some((b) => b === lower) && !h.starts_with(nextCore, "http")) {
        const chars = h.chars(nextCore);
        const first = chars.next();
        if (first != null) {
          nextCore = h.joinText(h.chain(h.chars(first.toUpperCase()), chars));
        }
      }
    }
    out += lead;
    out += nextCore;
    out += tail;
    start = false;
    pending = endsSentence(whole);
  };
  for (const item of h.items(h.chars(plain))) {
    const c = item;
    if (h.is_whitespace(c)) {
      flush();
      if (c === "\n" || pending) {
        start = true;
        pending = false;
      }
      out += c;
    } else {
      word += c;
    }
  }

  flush();
  if (options.punctuate && period) {
    out = h
      .collect(
        h.map(h.split(out, "\n"), (line) => {
          const kept = line.trimEnd();
          const last = h.last(h.chars(kept));
          const link = h.is_some_and(
            h.rsplit(kept, " ").next(),
            (w) => h.contains(w, "://") || h.starts_with(w, "www.") || h.starts_with(w, "@"),
          );
          if (h.is_some_and(last, (c) => h.is_alphanumeric(c)) && !link) return `${kept}.`;
          return line;
        }),
      )
      .join("\n");
  }
  return putBack(out, spans);
}

export class Options {
  apostrophes = false;
  expand = false;
  capitals = false;
  punctuate = false;
  blocked: string[] = [];
}

export class Polish {
  host = new Host();

  activate() {
    this.host.load(manifest);
    showForm(undefined, SECTIONS);
    this.host.read_all();
  }

  handleResults(ctx: Batch) {
    this.host.absorb(ctx);
  }

  handleHook(hook: Hook) {
    const filterResult = hook.hook === "message_pre_send" ? hook.subject.draft : undefined;
    if (filterResult == null) return "unchanged";
    const draft = filterResult;
    if (this.host.boolean("off")) return "unchanged";
    const options = Object.assign(new Options(), {
      apostrophes: this.host.boolean("apostrophes"),
      expand: this.host.boolean("expand"),
      capitals: this.host.boolean("capitals"),
      punctuate: this.host.boolean("punctuate"),
      blocked: h.collect(
        h.filter(
          h.map(h.split(this.host.string("blocked"), ","), (w) => w.trim().toLowerCase()),
          (w) => !h.is_empty(w),
        ),
      ),
    });
    const chance = Math.trunc(h.clamp(integerSetting(this.host, "frequency"), 0, 100));
    const body = polish(draft.body, options, appNowMs() % 100 < chance || chance === 100);
    if (body === draft.body) return "unchanged";
    return {
      changed: {
        draft: Object.assign(h.clone(draft), {
          body,
        }),
      },
    };
  }
}

const plugin = new Polish();
register({
  activate() {
    plugin.activate();
  },

  hook(hook) {
    return plugin.handleHook(hook);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
