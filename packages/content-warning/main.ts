import { register, type Batch } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  Pattern,
  as_str as asString,
  chars as characters,
  chunks,
  clone,
  contains,
  error as failure,
  escapePattern,
  failed,
  hydrate,
  is_alphanumeric as isAlphanumeric,
  is_some_and as matchesValue,
  is_whitespace as isWhitespace,
  iter as sequence,
  joinText,
  last,
  lines,
  map_err as mapErr,
  sort_by_key as sortByKey,
  split as splitText,
  trim_matches as trimMatches,
  trim_start_matches as trimStartMatches,
} from "../../kit/helpers";
import { Host, settingField, settingRows } from "../../kit/host";
import { DecorateRequest, Decoration, Mark, redecorate } from "../../kit/index";
import { Picker, SERVERS_TAG } from "../../kit/scope";
import * as ui from "../../kit/ui";

export const MAX_CHARS = Mark.MAX_CHARS;
export const MARKDOWN = ["*", "_", "~", "|", "`"];

/** One trigger compiled: a pattern as it is or a word as written, a whole word when asked, with or without case. */
export function compile(word: string, how: Matching) {
  const nextWord = word.trim();
  if (nextWord.length === 0) return failure("empty");
  let source = how.regex ? `(?:${nextWord})` : escapePattern(nextWord);
  if (how.whole_word) {
    const wordy = (c: string) => matchesValue(c, (c3) => isAlphanumeric(c3) || c3 === "_");
    if (how.regex || wordy(characters(nextWord).next())) {
      source = `\\b${source}`;
    }
    if (how.regex || wordy(last(characters(nextWord)))) {
      source = `${source}\\b`;
    }
  }
  return mapErr(new Pattern(source).caseInsensitive(!how.case).build(), (why: string) => why);
}

/** What a match names, as a mark can: one line, without markdown's own characters at its edges, 1 to 200 characters. */
export function asMark(text: string) {
  const nextText = trimMatches(text, (c: string) => isWhitespace(c) || MARKDOWN.includes(c));
  return !!nextText?.length && !contains(nextText, "\n") && Array.from(nextText).length <= MAX_CHARS
    ? nextText
    : undefined;
}

/** Every distinct piece of `body` the triggers match, as marks name them. */
export function found(body: string, triggers: Pattern[]) {
  const out = [];
  for (const line of lines(body)) {
    for (const trigger of triggers) {
      for (const hit of trigger.findIter(line)) {
        const text = asMark(asString(hit));
        if (text != null) {
          if (!contains(out, text)) {
            out.push(text);
          }
        }
      }
    }
  }
  return out;
}

/** Whether a word is a link, a mention, a channel or a custom emoji, which Yapfast draws as its own run and a mark never covers. */
export function special(token: string) {
  const lower = token.toLowerCase();
  return (
    lower.startsWith("http://") ||
    lower.startsWith("https://") ||
    (token.startsWith("<") && token.endsWith(">"))
  );
}

/** The whole message's plain runs, as best marks can name them: each line cut at markdown's characters and around links, mentions and emoji, longest first. */
export function segments(body: string) {
  const out: string[] = [];
  for (const line of lines(body)) {
    const nextLine = trimStartMatches(line, [">", "#", "-", " "]);
    for (const piece of splitText(nextLine, MARKDOWN)) {
      const words = [];
      const flush = (nextWords: string[], nextOut: string[]) => {
        const joined = nextWords.join(" ");
        nextWords = [];
        const chars = Array.from(joined);
        for (const chunk of chunks(chars, MAX_CHARS)) {
          const nextChunk = joinText(sequence(chunk));
          const text = asMark(nextChunk);
          if (text != null) {
            if (!contains(nextOut, text)) {
              nextOut.push(text);
            }
          }
        }
      };
      for (const word of piece.split(" ")) {
        if (special(word)) {
          flush(words, out);
        } else {
          words.push(word);
        }
      }
      flush(words, out);
    }
  }
  sortByKey(out, (text) => -Array.from(text).length);
  return out;
}

/** The decoration for what was found: spoiler marks, and the parts the settings ask for. */
export function answer(covered: string[], named: string[], notice: string, blur: boolean) {
  if (covered.length === 0) return;
  const marks = covered.map((text) => Mark.create(text, "spoiler"));
  let line;
  if (notice === "warn") {
    line = "Covered: click to show";
  } else if (notice === "words") {
    const words = [];
    for (const word of named.map((word) => word.toLowerCase())) {
      if (!contains(words, word)) {
        words.push(word);
      }
    }
    line = `Covered: ${words.join(", ")}`;
  } else {
    line = undefined;
  }
  let base;
  const nextLine = line;
  if (nextLine != null) {
    base = Decoration.annotation(nextLine, "warning");
  } else {
    base = new Decoration();
  }
  return Object.assign(base, {
    marks,
    blur_media: blur,
  }).intoAnswer();
}

export type Matching = {
  regex: boolean;
  whole_word: boolean;
  case: boolean;
};

const host = new Host();
const picker = Picker.defaults();
let currentTriggers: Pattern[] = [];
/** The words as listed, with what didn't compile and why. */
let listed: [string, { failure: string } | undefined][] = [];
let probe = "";

function matching(): Matching {
  return {
    regex: host.boolean("regex"),
    whole_word: host.boolean("whole_word"),
    case: host.boolean("case"),
  };
}

function rebuild() {
  const how = matching();
  currentTriggers = [];
  listed = [];
  for (const row of settingRows(host, "words")) {
    const word = settingField(row, "word");
    if (word.trim().length === 0) continue;
    const regex = compile(word, how);
    if (!failed(regex)) {
      currentTriggers.push(regex);
      listed.push([word, undefined]);
    } else if (failed(regex)) {
      const why = regex.failure;
      listed.push([word, failure(why)]);
    }
  }
}

function page() {
  const tried = [ui.row([ui.input("probe", "Type a message to see what is covered", probe)])];
  if (listed.length === 0) {
    tried.push(
      ui.row([
        ui.empty_state(
          "search",
          "No trigger words yet",
          "Add some above, then type here to see what is covered.",
        ),
      ]),
    );
  }
  for (const [word, state] of listed) {
    const [said, tone] = failed(state) ? [ui.clip(state.failure, 60), "danger"] : ["Works", "success"];
    tried.push(ui.row([ui.code(word), ui.at_end(ui.badge(said, tone))]));
  }
  if (probe.trim().length !== 0 && listed.length !== 0) {
    const covered = found(probe, currentTriggers);
    const words = covered.map((word) => "`" + word.replaceAll("`", "'") + "`");
    tried.push(
      ui.card(
        words.length
          ? [ui.muted("Would be covered"), ui.text(words.join("  "))]
          : [ui.muted("Nothing in it would be covered.")],
      ),
    );
  }
  const rows = [ui.row([ui.settings_form(["words"])])];
  rows.push(...ui.group("Matching", [ui.row([ui.settings_form(["regex", "whole_word", "case"])])]));
  rows.push(
    ...ui.group("What is covered", [ui.row([ui.settings_form(["cover", "notice", "blur_media", "own"])])]),
  );
  rows.push(...picker.rows("Where trigger words are covered."));
  rows.push(...ui.group("Try it", tried));
  ui.set_slot("settings.page", ui.tree(rows));
}

function refreshPage() {
  picker.refresh(host);
  page();
}

function decorate(request: DecorateRequest) {
  if (request.body.length === 0 || currentTriggers.length === 0) return;
  if (request.own && !host.boolean("own")) return;
  if (!picker.scope.covers(request.room)) return;
  const named = found(request.body, currentTriggers);
  if (named.length === 0) return;
  const covered = host.string("cover") === "message" ? segments(request.body) : clone(named);
  return answer(covered, named, host.string("notice"), host.boolean("blur_media"));
}

function handleResults(batch: Batch) {
  const answers = host.absorb(batch);
  let redraw = false;
  for (const [tag, nextAnswer] of answers.replies) {
    if (tag === SERVERS_TAG && picker.serversAnswered(nextAnswer)) {
      redraw = true;
    }
  }
  if (answers.touched()) {
    rebuild();
    redecorate();
    page();
  }
  if (redraw) {
    page();
  }
}

register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    host.load(manifest);
    host.read_all();
    picker.load(host);
    rebuild();
    refreshPage();
  },
  input(input: Input) {
    if (input.kind !== "widget") return;
    const { slot, id, value } = input;
    if (slot !== "settings.page") return;
    if (id === "#opened") {
      refreshPage();
    } else if (id === "probe") {
      probe = value;
      page();
    } else if (picker.handleInput(host, id, value)) {
      redecorate();
      page();
    } else if (picker.takeRedraw()) {
      page();
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
