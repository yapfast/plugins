import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as scopeLib from "../../kit/scope";
import * as uiLib from "../../kit/ui";
export const MAX_CHARS = indexLib.Mark.MAX_CHARS;
export const MARKDOWN = ["*", "_", "~", "|", "`"];
export function compile(word, how) {
  let word1 = word.trim();
  if (h.is_empty(word1)) {
    return h.error("empty");
  }

  let source2;
  if (how.regex) {
    source2 = `(?:${word1})`;
  } else {
    source2 = h.escapePattern(word1);
  }

  if (how.whole_word) {
    let wordy = (c) => h.is_some_and(c, (c3) => h.is_alphanumeric(c3) || h.equal(c3, "_"));
    if (how.regex || wordy(h.chars(word1).next())) {
      source2 = `\\b${source2}`;
    }

    if (how.regex || wordy(h.last(h.chars(word1)))) {
      source2 = `${source2}\\b`;
    }
  }

  return h.map_err(new h.Pattern(source2).$case_insensitive(!how.case).$build(), (why) => h.to_string(why));
}
export function as_mark(text) {
  let text4 = h.trim_matches(text, (c) => h.is_whitespace(c) || h.contains(MARKDOWN, c));
  return !h.is_empty(text4) && !h.contains(text4, "\n") && h.chars(text4).count() <= MAX_CHARS
    ? (() => text4)()
    : undefined;
}
export function found(body, triggers) {
  let out = [];
  for (const item5 of h.items(h.lines(body))) {
    let line = item5;
    for (const item6 of h.items(triggers)) {
      let trigger = item6;
      for (const item7 of h.items(trigger.$find_iter(line))) {
        let hit = item7;
        {
          let value8;
          let text;
          if (
            ((value8 = as_mark(h.as_str(hit))), value8 != null) &&
            ((text = value8), true) &&
            !h.contains(out, text)
          ) {
            out = h.append(out, text);
          }
        }
      }
    }
  }
  return out;
}
export function special(token) {
  let lower = token.toLowerCase();
  return (
    h.starts_with(lower, "http://") ||
    h.starts_with(lower, "https://") ||
    (h.starts_with(token, "<") && h.ends_with(token, ">"))
  );
}
export function segments(body) {
  let out = [];
  for (const item9 of h.items(h.lines(body))) {
    let line = item9;
    let line10 = h.trim_start_matches(line, [">", "#", "-", " "]);
    for (const item11 of h.items(h.split(line10, MARKDOWN))) {
      let piece = item11;
      let words = [];
      let flush = (words12, out13) => {
        let joined = words12.join(" ");
        words12 = h.clear(words12);
        let chars = h.collect(h.chars(joined));
        for (const item14 of h.items(h.chunks(chars, MAX_CHARS))) {
          let chunk = item14;
          let chunk15 = h.joinText(h.iter(chunk));
          {
            let value16;
            let text;
            if (
              ((value16 = as_mark(chunk15)), value16 != null) &&
              ((text = value16), true) &&
              !h.contains(out13, text)
            ) {
              out13 = h.append(out13, text);
            }
          }
        }
      };
      for (const item17 of h.items(h.split(piece, " "))) {
        let word = item17;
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
export function answer(covered, named, notice, blur) {
  if (h.is_empty(covered)) {
    return undefined;
  }

  let marks = h.collect(h.map(h.iter(covered), (text) => indexLib.Mark.new_(h.as_str(text), "spoiler")));
  let line18;
  {
    const value19 = notice;
    if (value19 === "warn") {
      line18 = "Covered: click to show";
    } else if (value19 === "words") {
      let words = [];
      for (const item20 of h.items(h.map(h.iter(named), (word) => word.toLowerCase()))) {
        let word = item20;
        if (!h.contains(words, word)) {
          words = h.append(words, word);
        }
      }
      line18 = `Covered: ${words.join(", ")}`;
    } else {
      line18 = undefined;
    }
  }
  let base21;
  {
    const value22 = line18;
    if (value22 != null) {
      let line23 = value22;
      base21 = indexLib.Decoration.annotation(line23, "warning");
    } else if (value22 == null) {
      base21 = new indexLib.Decoration();
    }
  }
  return Object.assign(base21, { marks: marks, blur_media: blur }).$into_answer();
}
export class Matching {
  regex = false;
  whole_word = false;
  case = false;
}
export class ContentWarning {
  host = new hostLib.Host();
  picker = scopeLib.Picker.default_();
  triggers = [];
  listed = [];
  probe = "";
  $matching() {
    return Object.assign(new Matching(), {
      regex: this.host.boolean("regex"),
      whole_word: this.host.boolean("whole_word"),
      case: this.host.boolean("case"),
    });
  }
  $rebuild() {
    let how = this.$matching();
    this.triggers = h.clear(this.triggers);
    this.listed = h.clear(this.listed);
    for (const item24 of h.items(hostLib.rows(this.host, "words"))) {
      let row = item24;
      let word = hostLib.field(row, "word");
      if (h.is_empty(word.trim())) {
        continue;
      }

      {
        const value25 = compile(word, how);
        if (!h.failed(value25)) {
          let regex = value25;

          this.triggers = h.append(this.triggers, regex);
          this.listed = h.append(this.listed, [word, undefined]);
        } else if (h.failed(value25)) {
          let why = value25.failure;
          this.listed = h.append(this.listed, [word, h.error(why)]);
        }
      }
    }
  }
  $page() {
    let tried = [uiLib.row([uiLib.input("probe", "Type a message to see what is covered", this.probe)])];
    if (h.is_empty(this.listed)) {
      tried = h.append(
        tried,
        uiLib.row([
          uiLib.empty_state(
            "search",
            "No trigger words yet",
            "Add some above, then type here to see what is covered.",
          ),
        ]),
      );
    }

    for (const item26 of h.items(this.listed)) {
      let word = item26[0];
      let state = item26[1];
      let value28 = (() => {
        const value27 = state;
        if (h.failed(value27)) {
          let why = value27.failure;
          return [uiLib.clip(why, 60), "danger"];
        } else if (!h.failed(value27)) {
          return ["Works", "success"];
        }
      })();
      let said = value28[0];
      let tone = value28[1];
      tried = h.append(tried, uiLib.row([uiLib.code(word), uiLib.at_end(uiLib.badge(said, tone))]));
    }
    if (!h.is_empty(this.probe.trim()) && !h.is_empty(this.listed)) {
      let covered = found(this.probe, this.triggers);
      tried = h.append(
        tried,
        uiLib.card(
          (() => {
            if (h.is_empty(covered)) {
              return [uiLib.muted("Nothing in it would be covered.")];
            } else {
              let words = h.collect(h.map(h.iter(covered), (word) => `\`${h.replace(word, "`", "'")}\``));
              return [uiLib.muted("Would be covered"), uiLib.text(words.join("  "))];
            }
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
    rows = h.extended(rows, this.picker.$rows("Where trigger words are covered."));
    rows = h.extended(rows, uiLib.group("Try it", tried));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $refresh_page() {
    this.picker.$refresh(this.host);
    this.$page();
  }
  $decorate(request) {
    if (h.is_empty(request.body) || h.is_empty(this.triggers)) {
      return undefined;
    }

    if (request.own && !this.host.boolean("own")) {
      return undefined;
    }

    if (!this.picker.scope.$covers(request.room)) {
      return undefined;
    }

    let named = found(request.body, this.triggers);
    if (h.is_empty(named)) {
      return undefined;
    }

    let covered29;
    if (h.equal(this.host.string("cover"), "message")) {
      covered29 = segments(request.body);
    } else {
      covered29 = h.clone(named);
    }

    return answer(covered29, named, this.host.string("notice"), this.host.boolean("blur_media"));
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.picker.$load(this.host);
    this.$rebuild();
    this.$refresh_page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let redraw = false;
    for (const item30 of h.items(answers.replies)) {
      let tag = item30[0];
      let answer31 = item30[1];
      if (h.equal(tag, scopeLib.SERVERS_TAG) && this.picker.$servers_answered(answer31)) {
        redraw = true;
      }
    }
    if (answers.touched()) {
      this.$rebuild();
      indexLib.redecorate();
      this.$page();
    }

    if (redraw) {
      this.$page();
    }
  }
  $input(_ctx, input) {
    let value32 = input;
    if (!(value32?.kind === "widget")) {
      return;
    }
    let slot = value32.slot;
    let id = value32.id;
    let value = value32.value;
    if (!h.equal(slot, "settings.page")) {
      return;
    }

    if (h.equal(id, "#opened")) {
      this.$refresh_page();
    } else {
      if (h.equal(id, "probe")) {
        this.probe = value;
        this.$page();
      } else {
        if (this.picker.$input(this.host, id, value)) {
          indexLib.redecorate();
          this.$page();
        } else {
          if (this.picker.$take_redraw()) {
            this.$page();
          }
        }
      }
    }
  }
}
const plugin = new ContentWarning();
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
  },
});
