import { compileSubstitution, replacement } from "../../kit/substitution";
import { register, type Batch, type Command, type Hook } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  clone,
  contains,
  equal,
  escapePattern,
  find as findItem,
  getField,
  hasField,
  isAlphabetic,
  isAlphanumeric,
  isWhitespace,
} from "../../kit/helpers";
import { Host, settingField, settingFlag, settingRows } from "../../kit/host";
import { isDm } from "../../kit/text";
import * as uiLib from "../../kit/ui";
export function token(text: string, loose: Loose) {
  const code = text.charCodeAt(0);
  if (code === "<".charCodeAt(0)) {
    const end = text.indexOf(">");
    if (end < 0) return;
    const inner = text.slice(1, end);
    const raw =
      inner.startsWith("@") ||
      inner.startsWith("#") ||
      inner.startsWith(":") ||
      inner.startsWith("a:") ||
      inner.startsWith("t:");
    return raw && !contains(inner, isWhitespace) ? end + 1 : undefined;
  }
  if (code === "@".charCodeAt(0) && !loose.at) {
    const end = findItem(text, isWhitespace) ?? text.length;
    return end > 1 ? end : undefined;
  }
  if (code === ":".charCodeAt(0) && !loose.colon) {
    const value = text.slice(1).indexOf(":");
    if (value < 0) return;
    const end = 1 + value;
    const name = text.slice(1, end);
    const fits =
      name.length >= 2 &&
      Array.from(name).every((c) => isAlphanumeric(c) || c === "_") &&
      Array.from(name).some(isAlphabetic);
    return fits ? end + 1 : undefined;
  }
  return;
}

/** The parts of a message the rules may touch, and the parts they may not. */
export function pieces(text: string, options: Options, loose: Loose) {
  const out: [boolean, string][] = [];
  let rest = text;
  while (rest.length !== 0) {
    const fence = options.skip_code ? findItem(rest, "```") : undefined;
    const tick = options.skip_code ? findItem(rest, "`") : undefined;
    const link = options.skip_links
      ? ["https://", "http://"]
          .map((scheme) => findItem(rest, scheme))
          .filter((value) => value != null)
          .reduce<number | undefined>(
            (best, value) => (best == null || value < best ? value : best),
            undefined,
          )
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
    const next = [fence, tick, link, tag?.[0]]
      .flat()
      .filter((value) => value != null)
      .reduce<number | undefined>((best, value) => (best == null || value < best ? value : best), undefined);
    if (next == null) {
      out.push([true, rest]);
      break;
    }
    if (next > 0) {
      out.push([true, rest.slice(0, next)]);
    }
    const from = rest.slice(next);
    let nextLength;
    if (!equal(next, fence) && !equal(next, tick) && !equal(next, link) && tag != null && tag[0] === next) {
      nextLength = tag?.[1] ?? 1;
    } else if (equal(next, fence)) {
      const matchedEnd = findItem(from.slice(3), "```");
      nextLength = matchedEnd == null ? from.length : matchedEnd + 6;
    } else if (equal(next, tick)) {
      const matchedEnd2 = findItem(from.slice(1), "`");
      nextLength = matchedEnd2 == null ? from.length : matchedEnd2 + 2;
    } else {
      nextLength = findItem(from, isWhitespace) ?? from.length;
    }
    out.push([false, from.slice(0, nextLength)]);
    rest = from.slice(nextLength);
  }
  return out;
}

/** What the rules make of `text`. */
export function apply(text: string, rules: Rule[], options: Options) {
  let current = text;
  for (const rule of rules.filter((rule) => rule.on)) {
    if (!rule.appliesTo(current)) continue;
    const pattern = rule.pattern();
    if (!(pattern instanceof RegExp)) continue;
    const replace = replacement(rule.replace);
    let next = "";
    const loose = Object.assign(new Loose(), {
      at: rule.find.includes("@"),
      colon: rule.find.includes(":"),
    });
    for (const [open, piece] of pieces(current, options, loose)) {
      if (open) {
        next += piece.replace(pattern, replace);
      } else {
        next += piece;
      }
    }
    current = next;
  }
  return current;
}
export function exportRules(rules: Rule[]) {
  const one = (rule: Rule) => ({
    name: rule.name,
    find: rule.find,
    replace: rule.replace,
    onlyIfIncludes: rule.only_if,
    matchCase: rule.case,
    wholeWords: rule.word,
    enabled: rule.on,
  });
  const plain = rules.filter((rule) => !rule.regex).map(one);
  const regex = rules.filter((rule) => rule.regex).map(one);
  return (
    JSON.stringify(
      {
        stringRules: plain,
        regexRules: regex,
      },
      null,
      2,
    ) ?? ""
  );
}
const host = new Host();
/** What the page's Test rules field holds. */
let testInput = "";
function activeRules() {
  return settingRows(host, "rules").map((row) =>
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
function getOptions() {
  return Object.assign(new Options(), {
    skip_code: host.boolean("skip_code"),
    skip_links: host.boolean("skip_links"),
  });
}
/** The page: the manifest's form, Vencord's Test Rules, and Equicord's Export. */
function page() {
  const rows = [uiLib.row([uiLib.settingsForm([])])];
  const rules = activeRules();
  rules.forEach((rule, index) => {
    const pattern = rule.pattern();
    if (pattern && !(pattern instanceof RegExp)) {
      rows.push(
        uiLib.row([uiLib.muted("Rule " + (index + 1) + " is skipped. " + uiLib.clip(pattern.failure, 120))]),
      );
    }
  });
  const result = testInput.length === 0 ? "" : apply(testInput, rules, getOptions());
  const test = [uiLib.row([uiLib.input("test", "Type a message to test rules on", testInput)])];
  if (result.length !== 0) {
    test.push(uiLib.row([uiLib.muted("Result")]));
    test.push(uiLib.row([uiLib.text(result)]));
  }
  rows.push(...uiLib.group("Test rules", test));
  rows.push(
    uiLib.row([
      uiLib.setting(
        "Export JSON",
        "Export your rules as a JSON file, in Equicord's TextReplace format.",
        uiLib.small(uiLib.secondary("export", "Export JSON")),
      ),
    ]),
  );
  uiLib.setSlot("settings.page", uiLib.tree(rows));
}
function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  if (answers.touched()) {
    page();
  }
  for (const [tag, answer] of answers.replies) {
    if (tag === "save") {
      if (hasField(answer, "ok") && getField(answer.ok, "saved") === true) {
        uiLib.toast("Exported your rules");
      } else if (!hasField(answer, "ok")) {
        uiLib.toast("Couldn't save the file");
      }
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
    return compileSubstitution(this.regex ? this.find : escapePattern(this.find), {
      ignoreCase: !this.case,
      global: true,
      word: this.word,
    });
  }
  appliesTo(whole: string) {
    if (this.only_if.length === 0) return true;
    if (this.case) return whole.includes(this.only_if);
    return whole.toLowerCase().includes(this.only_if.toLowerCase());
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
register({
  activate() {
    host.load(manifest);
    page();
  },
  input(input: Input) {
    if (input.kind !== "widget") return;
    const slot = input.slot;
    const id = input.id;
    const value = input.value;
    if (slot !== "settings.page") return;
    if (id === "#opened") {
      page();
    } else if (id === "test") {
      testInput = value;
      page();
    } else if (id === "export") {
      const text = exportRules(activeRules());
      const reply = host.ask(
        "files.save",
        {
          name: "textreplace-rules.json",
          text,
        },
        "save",
      );
      if (reply != null && hasField(reply, "ok")) {
        const saved = reply.ok;
        if (getField(saved, "saved") === true) {
          uiLib.toast("Exported your rules");
        }
      }
    }
  },
  hook(hook: Hook) {
    let wanted;
    const nextHook = hook.hook;
    if (nextHook === "message_pre_send") {
      wanted = true;
    } else if (nextHook === "message_pre_edit") {
      wanted = host.boolean("edits");
    } else {
      wanted = false;
    }
    const filtered = wanted && "draft" in hook.subject ? hook.subject.draft : undefined;
    if (filtered == null) return "unchanged";
    if (host.boolean("skip_dms") && isDm(filtered.room)) return "unchanged";
    const replaced = apply(filtered.body, activeRules(), getOptions());
    if (replaced === filtered.body) return "unchanged";
    return {
      changed: {
        draft: Object.assign(clone(filtered), {
          body: replaced,
        }),
      },
    };
  },
  command(command: Command) {
    const text = command.options.text;
    if (typeof text !== "string") return "none";
    const replaced = apply(text, activeRules(), getOptions());
    return {
      notice: {
        text: replaced === text ? `No rule changes that: ${text}` : `Would send: ${replaced}`,
      },
    };
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
