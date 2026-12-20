import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json";
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export function token(text, loose) {
  try {
    let bytes = h.as_bytes(text);
    {
      const value1 = h.requireValue(h.first(bytes));
      if (value1 === "<".charCodeAt(0)) {
        let end = h.requireValue(h.find(text, ">"));
        let inner = text.slice(1, end);
        let raw =
          h.starts_with(inner, "@") ||
          h.starts_with(inner, "#") ||
          h.starts_with(inner, ":") ||
          h.starts_with(inner, "a:") ||
          h.starts_with(inner, "t:");
        return raw && !h.contains(inner, h.is_whitespace) ? end + 1 : undefined;
      } else if (value1 === "@".charCodeAt(0) && (() => !loose.at)()) {
        let end = h.find(text, h.is_whitespace) ?? h.len(text);
        return end > 1 ? end : undefined;
      } else if (value1 === ":".charCodeAt(0) && (() => !loose.colon)()) {
        let end = 1 + h.requireValue(h.find(text.slice(1, undefined), ":"));
        let name = text.slice(1, end);
        let fits =
          h.len(name) >= 2 &&
          h.chars(name).all((c) => h.is_alphanumeric(c) || h.equal(c, "_")) &&
          h.chars(name).any(h.is_alphabetic);
        return fits ? end + 1 : undefined;
      } else {
        return undefined;
      }
    }
  } catch (error) {
    return h.propagate(error);
  }
}
export function pieces(text, options, loose) {
  let out = [];
  let rest = text;
  while (!h.is_empty(rest)) {
    let fence = options.skip_code ? (() => h.find(rest, "```"))() : undefined;
    let tick = options.skip_code ? (() => h.find(rest, "`"))() : undefined;
    let link = options.skip_links
      ? (() =>
          h
            .iter(["https://", "http://"])
            .filter_map((scheme) => h.find(rest, scheme))
            .min())()
      : undefined;
    let tag = h.char_indices(rest).find_map((arg2) => {
      let at = arg2[0];
      let c = arg2[1];
      return (() => {
        const value3 = c;
        if (value3 === "<" || value3 === "@" || value3 === ":") {
          return true;
        } else {
          return false;
        }
      })()
        ? (() => h.map(token(rest.slice(at, undefined), loose), (len) => [at, len]))()
        : undefined;
    });
    let next = h
      .iter([
        fence,
        tick,
        link,
        h.map(tag, (arg4) => {
          let at = arg4[0];
          return at;
        }),
      ])
      .flatten()
      .min();
    let value5 = next;
    if (!(value5 != null)) {
      out = h.append(out, [true, rest]);
      break;
    }
    let at = value5;
    if (at > 0) {
      out = h.append(out, [true, rest.slice(0, at)]);
    }

    let from = rest.slice(at, undefined);
    let length6;
    if (
      !h.equal(at, fence) &&
      !h.equal(at, tick) &&
      !h.equal(at, link) &&
      h.is_some_and(tag, (arg7) => {
        let t = arg7[0];
        return h.equal(t, at);
      })
    ) {
      length6 = h.map_or(tag, 1, (arg8) => {
        let len = arg8[1];
        return len;
      });
    } else {
      if (h.equal(at, fence)) {
        length6 = h.map_or(h.find(from.slice(3, undefined), "```"), h.len(from), (end) => end + 6);
      } else {
        if (h.equal(at, tick)) {
          length6 = h.map_or(h.find(from.slice(1, undefined), "`"), h.len(from), (end) => end + 2);
        } else {
          length6 = h.find(from, h.is_whitespace) ?? h.len(from);
        }
      }
    }

    out = h.append(out, [false, from.slice(0, length6)]);
    rest = from.slice(length6, undefined);
  }

  return out;
}
export function apply(text, rules, options) {
  let current = text;
  for (const item9 of h.items(h.filter(h.iter(rules), (rule) => rule.on))) {
    let rule = item9;
    if (!rule.$applies_to(current)) {
      continue;
    }

    let value10 = rule.$pattern();
    if (!(value10 != null)) {
      continue;
    }
    let pattern = value10;
    let next = "";
    let loose = Object.assign(new Loose(), {
      at: h.contains(rule.find, "@"),
      colon: h.contains(rule.find, ":"),
    });
    for (const item11 of h.items(pieces(current, options, loose))) {
      let open = item11[0];
      let piece = item11[1];
      if (open) {
        next += pattern.$replace_all(piece, h.as_str(rule.replace));
      } else {
        next += piece;
      }
    }
    current = next;
  }
  return current;
}
export function export_(rules) {
  let one = (rule) => ({
    name: rule.name,
    find: rule.find,
    replace: rule.replace,
    onlyIfIncludes: rule.only_if,
    matchCase: rule.case,
    wholeWords: rule.word,
    enabled: rule.on,
  });
  let plain = h.collect(
    h.map(
      h.filter(h.iter(rules), (rule) => !rule.regex),
      one,
    ),
  );
  let regex = h.collect(
    h.map(
      h.filter(h.iter(rules), (rule) => rule.regex),
      one,
    ),
  );
  return h.json_to_string_pretty({ stringRules: plain, regexRules: regex }) ?? "";
}
export class TextReplace {
  host = new hostLib.Host();
  test = "";
  $rules() {
    return h.collect(
      h.map(h.iter(this.host.rows("rules")), (row) =>
        Object.assign(new Rule(), {
          name: hostLib.field(row, "name"),
          find: hostLib.field(row, "find"),
          replace: hostLib.field(row, "replace"),
          regex: hostLib.flag(row, "regex", false),
          case: hostLib.flag(row, "case", false),
          word: hostLib.flag(row, "word", false),
          only_if: hostLib.field(row, "only_if"),
          on: hostLib.flag(row, "on", true),
        }),
      ),
    );
  }
  $options() {
    return Object.assign(new Options(), {
      skip_code: this.host.boolean("skip_code"),
      skip_links: this.host.boolean("skip_links"),
    });
  }
  $page() {
    let rows = [uiLib.row([uiLib.settings_form([])])];
    let result12;
    if (h.is_empty(this.test)) {
      result12 = "";
    } else {
      result12 = apply(this.test, this.$rules(), this.$options());
    }

    let test = [uiLib.row([uiLib.input("test", "Type a message to test rules on", this.test)])];
    if (!h.is_empty(result12)) {
      test = h.append(test, uiLib.row([uiLib.muted("Result")]));
      test = h.append(test, uiLib.row([uiLib.text(result12)]));
    }

    rows = h.extended(rows, uiLib.group("Test rules", test));
    rows = h.append(
      rows,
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
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.$page();
    }

    for (const item13 of h.items(answers.replies)) {
      let tag = item13[0];
      let answer = item13[1];
      if (h.equal(tag, "save")) {
        const value14 = answer;
        if (
          h.has(value14, "ok") &&
          (() => {
            let saved = value14.ok;
            return h.equal(saved?.["saved"], true);
          })()
        ) {
          let saved = value14.ok;
          uiLib.toast("Exported your rules");
        } else if (h.has(value14, "ok")) {
        } else {
          uiLib.toast("Couldn't save the file");
        }
      }
    }
  }
  $input(_ctx, input) {
    let value15 = input;
    if (!(value15?.kind === "widget")) {
      return;
    }
    let slot = value15.slot;
    let id = value15.id;
    let value = value15.value;
    if (!h.equal(slot, "settings.page")) {
      return;
    }

    {
      const value16 = h.as_str(id);
      if (value16 === "#opened") {
        this.$page();
      } else if (value16 === "test") {
        this.test = value;
        this.$page();
      } else if (value16 === "export") {
        let text = export_(this.$rules());
        {
          let value17;
          let saved;
          if (
            ((value17 = this.host.ask("files.save", { name: "textreplace-rules.json", text: text }, "save")),
            value17 != null && h.has(value17, "ok")) &&
            ((saved = value17.ok), true) &&
            h.equal(saved?.["saved"], true)
          ) {
            uiLib.toast("Exported your rules");
          }
        }
      } else {
      }
    }
  }
  $hook(_ctx, hook) {
    let wanted18;
    {
      const value19 = hook.hook;
      if (value19 === "message_pre_send") {
        wanted18 = true;
      } else if (value19 === "message_pre_edit") {
        wanted18 = this.host.boolean("edits");
      } else {
        wanted18 = false;
      }
    }
    let value21 = h.filter(hook.subject.draft, (arg20) => wanted18);
    if (!(value21 != null)) {
      return "unchanged";
    }
    let draft = value21;
    if (this.host.boolean("skip_dms") && textLib.is_dm(draft.room)) {
      return "unchanged";
    }

    let replaced = apply(draft.body, this.$rules(), this.$options());
    if (h.equal(replaced, draft.body)) {
      return "unchanged";
    }

    return { changed: { draft: Object.assign(h.clone(draft), { body: replaced }) } };
  }
  $command(_ctx, command) {
    try {
      let text = h.requireValue(command.options["text"]);
      let replaced = apply(text, this.$rules(), this.$options());
      return {
        notice: {
          text: (() => {
            if (h.equal(replaced, text)) {
              return `No rule changes that: ${text}`;
            } else {
              return `Would send: ${replaced}`;
            }
          })(),
        },
      };
    } catch (error) {
      return h.propagate(error);
    }
  }
}
export class Rule {
  name = "";
  find = "";
  replace = "";
  regex = false;
  case = false;
  word = false;
  only_if = "";
  on = false;
  $pattern() {
    if (h.is_empty(this.find)) {
      return undefined;
    }

    let source22;
    if (this.regex) {
      source22 = h.clone(this.find);
    } else {
      source22 = h.escapePattern(this.find);
    }

    if (this.word) {
      source22 = `\\b(?:${source22})\\b`;
    }

    return h.ok(new h.Pattern(source22).$case_insensitive(!this.case).$build());
  }
  $applies_to(whole) {
    if (h.is_empty(this.only_if)) {
      return true;
    }

    if (this.case) {
      return h.contains(whole, this.only_if);
    } else {
      return h.contains(whole.toLowerCase(), this.only_if.toLowerCase());
    }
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
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  hook(hook) {
    return plugin.$hook({}, hook);
  },
  command(command) {
    return plugin.$command({}, command);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
