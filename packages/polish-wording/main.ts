import { register, type Batch, type Hook } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  chars as kitChars,
  clamp,
  clone,
  find as findItem,
  is_alphabetic as isAlphabetic,
  is_alphanumeric as isAlphanumeric,
  is_some_and as matchesValue,
  is_uppercase as isUppercase,
  is_whitespace as isWhitespace,
  joinText,
  len_utf8 as lenUtf8,
  map as mapValue,
  map_or as mapOr,
  parse as parseInteger,
  repeat,
  rev,
  rfind,
  strip_suffix as stripSuffix,
  take_while as takeWhile,
  trim_end_matches as trimEndMatches,
} from "../../kit/helpers";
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
  return word.replaceAll("\u{2019}", "'");
}

export function withoutApostrophe(word: string) {
  return [...word].filter((c) => c !== "'").join("");
}

/** `shape`'s capitals laid over `word`: all caps stay all caps, a leading capital stays one. */
export function like(word: string, shape: string) {
  const letters = [...shape].filter((c) => isAlphabetic(c));
  if (letters.length > 1 && letters.every((c) => isUppercase(c))) return word.toUpperCase();
  if (matchesValue(letters?.[0], (c) => isUppercase(c))) {
    return capitalize(word);
  }
  return word;
}
function capitalize(word: string) {
  const [first, ...rest] = word;
  return first ? first.toUpperCase() + rest.join("") : "";
}
export function fixWord(core: string, options: Options) {
  if (!options.expand && !options.apostrophes) return core;
  const lower = straight(core).toLowerCase();
  const guess = !lower.includes("'") && !NOT_GUESSED.includes(lower);
  const spelled = guess
    ? (CONTRACTIONS.find(([short]) => withoutApostrophe(short) === lower)?.[0] ?? lower)
    : lower;
  if (options.expand) {
    const long = CONTRACTIONS.find(([short]) => short === spelled)?.[1];
    if (long) return like(long, core);
  }
  return options.apostrophes && spelled !== lower ? like(spelled, core) : core;
}

/** The text with code spans swapped for placeholders, and the spans. */
export function setAside(text: string): [string, string[]] {
  let out = "";
  const spans = [];
  let rest = text;
  let at;
  while ((at = rest.indexOf("`")) >= 0) {
    out += rest.slice(0, at);
    const ticks = takeWhile(kitChars(rest.slice(at)), (c) => c === "`").count();
    const fence = repeat("`", ticks >= 3 ? 3 : 1);
    const after = rest.slice(at + fence.length);
    const end = findItem(after, fence);
    if (end != null) {
      const span = rest.slice(at, at + fence.length + end + fence.length);
      out += `\u0001${spans.length}\u0001`;
      spans.push(span);
      rest = rest.slice(at + span.length);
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
  const parts = text.split("\u0001");
  out = parts[0];
  for (let i = 1; i < parts.length; i += 2) {
    const index = parseInteger(parts[i]);
    out += (index == null ? undefined : spans[index]) ?? parts[i];
    out += parts[i + 1] ?? "";
  }
  return out;
}

export function wordCore(word: string) {
  const start = findItem(word, (c) => isAlphanumeric(c)) ?? word.length;
  const end =
    mapValue(
      rfind(word, (c: string) => isAlphanumeric(c)),
      (i) => i + mapOr([...word.slice(i)][0], 1, lenUtf8),
    ) ?? start;
  if (start >= end) return [word, "", ""];
  return [word.slice(0, start), word.slice(start, end), word.slice(end)];
}

/** A word that ends a sentence: ends in . ? or !, but not an ellipsis or an initial such as e.g. */
export function endsSentence(word: string) {
  const trimmed = trimEndMatches(word, ['"', "'", ")", "*", "_", "~", "|"]);
  if (trimmed.endsWith("..") || trimmed.endsWith("\u{2026}")) return false;
  if (trimmed.endsWith("?") || trimmed.endsWith("!")) return true;
  const stem = stripSuffix(trimmed, ".");
  if (stem != null) {
    const letters = joinText(takeWhile(rev(kitChars(stem)), (c) => isAlphanumeric(c) || c === "."));
    return !(
      ([...letters].length === 1 && [...letters].every((c) => isAlphabetic(c))) ||
      letters.includes(".")
    );
  }
  return false;
}

export function polish(text: string, options: Options, period: boolean) {
  const setAsideValue = setAside(text);
  const [plain, spans] = setAsideValue;
  let out = "";
  let start = true;
  let pending = false;
  let word = "";
  const flush = () => {
    if (word.length === 0) return;
    const whole = word;
    word = "";
    if (
      whole.includes("\u{1}") ||
      whole.includes("://") ||
      whole.startsWith("www.") ||
      whole.startsWith("<") ||
      whole.startsWith(":") ||
      whole.startsWith("@")
    ) {
      out += whole;
      start = false;
      pending = false;
      return;
    }
    const wordCoreValue = wordCore(whole);
    const lead = wordCoreValue[0];
    const core = wordCoreValue[1];
    const tail = wordCoreValue[2];
    let nextCore = fixWord(core, options);
    if (options.capitals) {
      const lower = straight(nextCore).toLowerCase();
      if (lower === "i" || lower.startsWith("i'")) {
        nextCore = like(nextCore, "I");
        nextCore = `I${nextCore.slice(1)}`;
      }
      if (start && !options.blocked.some((b) => b === lower) && !nextCore.startsWith("http")) {
        nextCore = capitalize(nextCore);
      }
    }
    out += lead;
    out += nextCore;
    out += tail;
    start = false;
    pending = endsSentence(whole);
  };
  for (const c of [...plain]) {
    if (isWhitespace(c)) {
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
    out = out
      .split("\n")
      .map((line) => {
        const kept = line.trimEnd();
        const last = [...kept].at(-1);
        const link = matchesValue(
          kept.split(" ").at(-1),
          (w) => w.includes("://") || w.startsWith("www.") || w.startsWith("@"),
        );
        if (matchesValue(last, (c) => isAlphanumeric(c)) && !link) return `${kept}.`;
        return line;
      })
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
const host = new Host();

function activate(): undefined {
  host.load(manifest);
  showForm(undefined, SECTIONS);
  host.read_all();
}

function handleResults(ctx: Batch) {
  host.absorb(ctx);
}

function handleHook(hook: Hook) {
  const match = hook.hook === "message_pre_send" ? hook.subject.draft : undefined;
  if (match == null) return "unchanged";
  const draft = match;
  if (host.boolean("off")) return "unchanged";
  const options = Object.assign(new Options(), {
    apostrophes: host.boolean("apostrophes"),
    expand: host.boolean("expand"),
    capitals: host.boolean("capitals"),
    punctuate: host.boolean("punctuate"),
    blocked: host
      .string("blocked")
      .split(",")
      .map((w) => w.trim().toLowerCase())
      .filter((w) => !!w?.length),
  });
  const chance = Math.trunc(clamp(integerSetting(host, "frequency"), 0, 100));
  const body = polish(draft.body, options, appNowMs() % 100 < chance || chance === 100);
  if (body === draft.body) return "unchanged";
  return {
    changed: {
      draft: Object.assign(clone(draft), {
        body,
      }),
    },
  };
}

register({
  activate,
  hook: handleHook,
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
