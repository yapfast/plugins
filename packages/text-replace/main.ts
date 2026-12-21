import { register, type Batch, type Command, type Hook } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, settingField, settingFlag, settingRows } from "../../kit/host";
import { is_dm } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export function token(text: string, loose: Loose) {
  try {
    const charCodeAtResult = text.charCodeAt(0);
    if (charCodeAtResult === "<".charCodeAt(0)) {
      const end = h.requireValue(h.find(text, ">"));
      const inner = text.slice(1, end);
      const raw =
        inner.startsWith("@") ||
        inner.startsWith("#") ||
        inner.startsWith(":") ||
        inner.startsWith("a:") ||
        inner.startsWith("t:");
      return raw && !h.contains(inner, h.is_whitespace) ? end + 1 : undefined;
    } else if (charCodeAtResult === "@".charCodeAt(0) && !loose.at) {
      const end = h.find(text, h.is_whitespace) ?? text.length;
      return end > 1 ? end : undefined;
    } else if (charCodeAtResult === ":".charCodeAt(0) && !loose.colon) {
      const end = 1 + h.requireValue(h.find(text.slice(1), ":"));
      const name = text.slice(1, end);
      const fits =
        name.length >= 2 &&
        h.all(h.chars(name), (c) => h.is_alphanumeric(c) || c === "_") &&
        h.any(h.chars(name), h.is_alphabetic);
      return fits ? end + 1 : undefined;
    } else {
      return;
    }
  } catch (error) {
    return h.propagate(error);
  }
}

/** The parts of a message the rules may touch, and the parts they may not. */
export function pieces(text: string, options: Options, loose: Loose) {
  let out = [];
  let rest = text;
  while (rest.length !== 0) {
    const fence = options.skip_code ? h.find(rest, "```") : undefined;
    const tick = options.skip_code ? h.find(rest, "`") : undefined;
    const link = options.skip_links
      ? h.min(h.filter_map(h.iter(["https://", "http://"]), (scheme) => h.find(rest, scheme)))
      : undefined;
    let tag;
    const stop = Math.min(fence ?? rest.length, tick ?? rest.length, link ?? rest.length);
    for (let i = 0; i < stop; i++) {
      if (!"<@:".includes(rest[i])) continue;
      const length = token(rest.slice(i), loose);
      if (length) {
        tag = [i, length];
        break;
      }
    }
    const next = h.min(h.flatten(h.iter([fence, tick, link, h.map(tag, (item) => item[0])])));
    if (next == null) {
      out.push([true, rest]);
      break;
    }
    if (next > 0) {
      out.push([true, rest.slice(0, next)]);
    }
    const from = rest.slice(next);
    let nextLength;
    if (
      !h.equal(next, fence) &&
      !h.equal(next, tick) &&
      !h.equal(next, link) &&
      h.is_some_and(tag, (item) => {
        const t = item[0];
        return h.equal(t, next);
      })
    ) {
      nextLength = h.map_or(tag, 1, (item) => item[1]);
    } else if (h.equal(next, fence)) {
      nextLength = h.map_or(h.find(from.slice(3), "```"), from.length, (end) => end + 6);
    } else if (h.equal(next, tick)) {
      nextLength = h.map_or(h.find(from.slice(1), "`"), from.length, (end) => end + 2);
    } else {
      nextLength = h.find(from, h.is_whitespace) ?? from.length;
    }
    out.push([false, from.slice(0, nextLength)]);
    rest = from.slice(nextLength);
  }
  return out;
}

/** What the rules make of `text`. */
export function apply(text: string, rules: Rule[], options: Options) {
  let current = text;
  for (const item of h.items(h.filter(h.iter(rules), (rule) => rule.on))) {
    const rule = item;
    if (!rule.appliesTo(current)) continue;
    const patternResult = rule.pattern();
    if (patternResult == null) continue;
    const pattern = patternResult;
    let next = "";
    const loose = Object.assign(new Loose(), {
      at: h.contains(rule.find, "@"),
      colon: h.contains(rule.find, ":"),
    });
    for (const nextItem of pieces(current, options, loose)) {
      const [open, piece] = nextItem;
      if (open) {
        next += pattern.replaceAll(piece, h.as_str(rule.replace));
      } else {
        next += piece;
      }
    }
    current = next;
  }
  return current;
}

export function export_(rules: any) {
  const one = (rule: Rule) => ({
    name: rule.name,
    find: rule.find,
    replace: rule.replace,
    onlyIfIncludes: rule.only_if,
    matchCase: rule.case,
    wholeWords: rule.word,
    enabled: rule.on,
  });
  const plain = h.collect(
    h.map(
      h.filter(h.iter(rules), (rule) => !rule.regex),
      one,
    ),
  );
  const regex = h.collect(
    h.map(
      h.filter(h.iter(rules), (rule) => rule.regex),
      one,
    ),
  );
  return (
    h.json_to_string_pretty({
      stringRules: plain,
      regexRules: regex,
    }) ?? ""
  );
}

export class TextReplace {
  host = new Host();

  /** What the page's Test rules field holds. */
  test = "";

  rules() {
    return settingRows(this.host, "rules").map((row) =>
      Object.assign(new Rule(), {
        name: settingField(row, "name"),
        find: settingField(row, "find"),
        replace: settingField(row, "replace"),
        regex: settingFlag(row, "regex", false),
        case: settingFlag(row, "case", false),
        word: settingFlag(row, "word", false),
        only_if: settingField(row, "only_if"),
        on: settingFlag(row, "on", true),
      }),
    );
  }

  options() {
    return Object.assign(new Options(), {
      skip_code: this.host.boolean("skip_code"),
      skip_links: this.host.boolean("skip_links"),
    });
  }

  /** The page: the manifest's form, Vencord's Test Rules, and Equicord's Export. */
  page() {
    let rows = [uiLib.row([uiLib.settings_form([])])];
    const result = this.test.length === 0 ? "" : apply(this.test, this.rules(), this.options());
    let test = [uiLib.row([uiLib.input("test", "Type a message to test rules on", this.test)])];
    if (result.length !== 0) {
      test.push(uiLib.row([uiLib.muted("Result")]));
      test.push(uiLib.row([uiLib.text(result)]));
    }
    rows = h.extended(rows, uiLib.group("Test rules", test));
    rows.push(
      uiLib.row([
        uiLib.setting(
          "Export JSON",
          "Export your rules as a JSON file, in Equicord's TextReplace format.",
          uiLib.small(uiLib.secondary("export", "Export JSON")),
        ),
      ]),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  activate() {
    this.host.load(manifest);
    this.page();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.page();
    }
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (tag === "save") {
        if (h.has(answer, "ok") && h.get(answer.ok, "saved") === true) {
          uiLib.toast("Exported your rules");
        } else if (!h.has(answer, "ok")) {
          uiLib.toast("Couldn't save the file");
        }
      }
    }
  }

  handleInput(input: Input) {
    if (input.kind !== "widget") return;
    const slot = input.slot;
    const id = input.id;
    const value = input.value;
    if (slot !== "settings.page") return;
    if (id === "#opened") {
      this.page();
    } else if (id === "test") {
      this.test = value;
      this.page();
    } else if (id === "export") {
      const text = export_(this.rules());
      const askResult = this.host.ask(
        "files.save",
        {
          name: "textreplace-rules.json",
          text,
        },
        "save",
      );
      if (askResult != null && h.has(askResult, "ok")) {
        const saved = askResult.ok;
        if (h.get(saved, "saved") === true) {
          uiLib.toast("Exported your rules");
        }
      }
    }
  }

  handleHook(hook: Hook) {
    let wanted;
    const nextHook = hook.hook;
    if (nextHook === "message_pre_send") {
      wanted = true;
    } else if (nextHook === "message_pre_edit") {
      wanted = this.host.boolean("edits");
    } else {
      wanted = false;
    }
    const filterResult = wanted && "draft" in hook.subject ? hook.subject.draft : undefined;
    if (filterResult == null) return "unchanged";
    const draft = filterResult;
    if (this.host.boolean("skip_dms") && is_dm(draft.room)) return "unchanged";
    const replaced = apply(draft.body, this.rules(), this.options());
    if (replaced === draft.body) return "unchanged";
    return {
      changed: {
        draft: Object.assign(h.clone(draft), {
          body: replaced,
        }),
      },
    };
  }

  handleCommand(command: Command) {
    try {
      const text = h.requireValue(command.options.text);
      const replaced = apply(text, this.rules(), this.options());
      return {
        notice: {
          text: replaced === text ? `No rule changes that: ${text}` : `Would send: ${replaced}`,
        },
      };
    } catch (error) {
      return h.propagate(error);
    }
  }
}

export class Rule {
  /** Vencord's optional name for the rule. */
  name = "";
  find = "";
  replace = "";
  regex = false;
  case = false;
  word = false;
  only_if = "";
  on = false;

  pattern() {
    if (this.find.length === 0) return;
    let source = this.regex ? this.find : h.escapePattern(this.find);
    if (this.word) {
      source = `\\b(?:${source})\\b`;
    }
    return h.ok(new h.Pattern(source).caseInsensitive(!this.case).build());
  }

  appliesTo(whole: string) {
    if (this.only_if.length === 0) return true;
    if (this.case) return h.contains(whole, this.only_if);
    return h.contains(whole.toLowerCase(), this.only_if.toLowerCase());
  }
}

export class Options {
  skip_code = false;
  skip_links = false;
}

export class Loose {
  at = false;
  colon = false;
}

const plugin = new TextReplace();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  hook(hook) {
    return plugin.handleHook(hook);
  },

  command(command) {
    return plugin.handleCommand(command);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
