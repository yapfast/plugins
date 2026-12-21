import { register, type Batch } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, settingField, settingRows } from "../../kit/host";
import { DecorateRequest, Decoration, Mark, redecorate } from "../../kit/index";
import * as scopeLib from "../../kit/scope";
import * as uiLib from "../../kit/ui";

export const MAX_CHARS = Mark.MAX_CHARS;
export const MARKDOWN = ["*", "_", "~", "|", "`"];

/** One trigger compiled: a pattern as it is or a word as written, a whole word when asked, with or without case. */
export function compile(word: string, how: Matching) {
  const nextWord = word.trim();
  if (nextWord.length === 0) return h.error("empty");
  let source = how.regex ? `(?:${nextWord})` : h.escapePattern(nextWord);
  if (how.whole_word) {
    const wordy = (c: string) => h.is_some_and(c, (c3) => h.is_alphanumeric(c3) || c3 === "_");
    if (how.regex || wordy(h.chars(nextWord).next())) {
      source = `\\b${source}`;
    }
    if (how.regex || wordy(h.last(h.chars(nextWord)))) {
      source = `${source}\\b`;
    }
  }
  return h.map_err(new h.Pattern(source).caseInsensitive(!how.case).build(), (why: string) =>
    h.to_string(why),
  );
}

/** What a match names, as a mark can: one line, without markdown's own characters at its edges, 1 to 200 characters. */
export function asMark(text: string) {
  const nextText = h.trim_matches(text, (c: string) => h.is_whitespace(c) || h.contains(MARKDOWN, c));
  return !h.is_empty(nextText) && !h.contains(nextText, "\n") && h.chars(nextText).count() <= MAX_CHARS
    ? nextText
    : undefined;
}

/** Every distinct piece of `body` the triggers match, as marks name them. */
export function found(body: string, triggers: any[]) {
  let out = [];
  for (const line of h.items(h.lines(body))) {
    for (const trigger of triggers) {
      for (const hit of h.items(trigger.findIter(line))) {
        const text = asMark(h.as_str(hit));
        if (text != null) {
          if (!h.contains(out, text)) {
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
  for (const line of h.items(h.lines(body))) {
    const nextLine = h.trim_start_matches(line, [">", "#", "-", " "]);
    for (const piece of h.items(h.split(nextLine, MARKDOWN))) {
      let words = [];
      const flush = (nextWords: string[], nextOut: string[]) => {
        const joined = nextWords.join(" ");
        nextWords = h.clear(nextWords);
        const chars = h.collect(h.chars(joined));
        for (const chunk of h.items(h.chunks(chars, MAX_CHARS))) {
          const nextChunk = h.joinText(h.iter(chunk));
          const text = asMark(nextChunk);
          if (text != null) {
            if (!h.contains(nextOut, text)) {
              nextOut.push(text);
            }
          }
        }
      };
      for (const word of h.items(h.split(piece, " "))) {
        if (special(word)) {
          flush(words, out);
        } else {
          words = h.append(words, word);
        }
      }
      flush(words, out);
    }
  }
  h.sort_by_key(out, (text) => -h.chars(text).count());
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
    let words = [];
    for (const item of h.items(h.map(h.iter(named), (word) => word.toLowerCase()))) {
      const word = item;
      if (!h.contains(words, word)) {
        words = h.append(words, word);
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

export class Matching {
  regex = false;
  whole_word = false;
  case = false;
}

export class ContentWarning {
  host = new Host();
  picker = scopeLib.Picker.defaults();
  triggers: any[] = [];

  /** The words as listed, with what didn't compile and why. */
  listed: any[] = [];
  probe = "";

  matching() {
    return Object.assign(new Matching(), {
      regex: this.host.boolean("regex"),
      whole_word: this.host.boolean("whole_word"),
      case: this.host.boolean("case"),
    });
  }

  rebuild() {
    const how = this.matching();
    this.triggers = h.clear(this.triggers);
    this.listed = h.clear(this.listed);
    for (const row of settingRows(this.host, "words")) {
      const word = settingField(row, "word");
      if (word.trim().length === 0) continue;
      const regex = compile(word, how);
      if (!h.failed(regex)) {
        this.triggers.push(regex);
        this.listed.push([word, undefined]);
      } else if (h.failed(regex)) {
        const why = regex.failure;
        this.listed.push([word, h.error(why)]);
      }
    }
  }

  page() {
    let tried = [uiLib.row([uiLib.input("probe", "Type a message to see what is covered", this.probe)])];
    if (this.listed.length === 0) {
      tried.push(
        uiLib.row([
          uiLib.empty_state(
            "search",
            "No trigger words yet",
            "Add some above, then type here to see what is covered.",
          ),
        ]),
      );
    }
    for (const item of this.listed) {
      const [word, state] = item;
      const result = (() => {
        if (h.failed(state)) {
          const why = state.failure;
          return [uiLib.clip(why, 60), "danger"];
        } else return ["Works", "success"];
      })();
      const [said, tone] = result;
      tried.push(uiLib.row([uiLib.code(word), uiLib.at_end(uiLib.badge(said, tone))]));
    }
    if (this.probe.trim().length !== 0 && this.listed.length !== 0) {
      const covered = found(this.probe, this.triggers);
      tried.push(
        uiLib.card(
          (() => {
            if (covered.length === 0) return [uiLib.muted("Nothing in it would be covered.")];
            const words = covered.map((word) => `\`${h.replace(word, "`", "'")}\``);
            return [uiLib.muted("Would be covered"), uiLib.text(words.join("  "))];
          })(),
        ),
      );
    }
    let rows = [uiLib.row([uiLib.settings_form(["words"])])];
    rows = h.extended(
      rows,
      uiLib.group("Matching", [uiLib.row([uiLib.settings_form(["regex", "whole_word", "case"])])]),
    );
    rows = h.extended(
      rows,
      uiLib.group("What is covered", [
        uiLib.row([uiLib.settings_form(["cover", "notice", "blur_media", "own"])]),
      ]),
    );
    rows = h.extended(rows, this.picker.rows("Where trigger words are covered."));
    rows = h.extended(rows, uiLib.group("Try it", tried));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  refreshPage() {
    this.picker.refresh(this.host);
    this.page();
  }

  decorate(request: DecorateRequest) {
    if (request.body.length === 0 || this.triggers.length === 0) return;
    if (request.own && !this.host.boolean("own")) return;
    if (!this.picker.scope.covers(request.room)) return;
    const named = found(request.body, this.triggers);
    if (named.length === 0) return;
    const covered = this.host.string("cover") === "message" ? segments(request.body) : h.clone(named);
    return answer(covered, named, this.host.string("notice"), this.host.boolean("blur_media"));
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.picker.load(this.host);
    this.rebuild();
    this.refreshPage();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    let redraw = false;
    for (const item of answers.replies) {
      const [tag, nextAnswer] = item;
      if (h.equal(tag, scopeLib.SERVERS_TAG) && this.picker.serversAnswered(nextAnswer)) {
        redraw = true;
      }
    }
    if (answers.touched()) {
      this.rebuild();
      redecorate();
      this.page();
    }
    if (redraw) {
      this.page();
    }
  }

  handleInput(input: Input) {
    if (input.kind !== "widget") return;
    const slot = input.slot;
    const id = input.id;
    const value = input.value;
    if (slot !== "settings.page") return;
    if (id === "#opened") {
      this.refreshPage();
    } else if (id === "probe") {
      this.probe = value;
      this.page();
    } else if (this.picker.handleInput(this.host, id, value)) {
      redecorate();
      this.page();
    } else if (this.picker.takeRedraw()) {
      this.page();
    }
  }
}

const plugin = new ContentWarning();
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
  },
});
