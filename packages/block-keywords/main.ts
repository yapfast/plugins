import { register, type Batch } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host } from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import * as uiLib from "../../kit/ui";

export function split(list: string) {
  let out = [];
  let current = "";
  let depthSquare = 0;
  let depthCurly = 0;
  let escaped = false;
  for (const c of h.items(h.chars(list))) {
    if (escaped) {
      current += c;
      escaped = false;
      continue;
    }
    if (c === "\\") {
      escaped = true;
      current += c;
    } else if (c === "[") {
      depthSquare += 1;
      current += c;
    } else if (c === "]") {
      depthSquare = Math.max(depthSquare - 1, 0);
      current += c;
    } else if (c === "{") {
      depthCurly += 1;
      current += c;
    } else if (c === "}") {
      depthCurly = Math.max(depthCurly - 1, 0);
      current += c;
    } else if (c === "," && depthSquare === 0 && depthCurly === 0) {
      out.push(h.take(current, (next) => (current = next)));
    } else {
      current += c;
    }
  }
  out.push(current);
  return h.collect(
    h.filter(
      h.map(h.iter(out), (s) => s.trim()),
      (s) => !h.is_empty(s),
    ),
  );
}

/** One value compiled: a pattern as it is, or a word as a whole word (`exact`, ChatFilter's Exact) or anywhere inside longer words. */
export function compile(value: string, regex: boolean, case_: any, exact: boolean) {
  let source;
  if (regex) {
    source = value;
  } else if (exact) {
    source = `\\b${h.escapePattern(value)}\\b`;
  } else {
    source = h.escapePattern(value);
  }
  return h.map_err(new h.Pattern(source).caseInsensitive(!case_).build(), (why: string) => h.to_string(why));
}

export class Block {
  host = new Host();

  /** The patterns that compiled, and the key they were compiled from. */
  patterns: any[] = [];
  key: string | undefined = undefined;
  probe = "";

  rebuild() {
    const key = `${this.host.string("words")}|${this.host.boolean("regex")}|${this.host.boolean("case")}|${this.host.boolean("exact")}`;
    if (h.equal(this.key, key)) return;
    this.patterns = h.collect(
      h.filter_map(h.iter(split(this.host.string("words"))), (word) =>
        h.ok(
          compile(word, this.host.boolean("regex"), this.host.boolean("case"), this.host.boolean("exact")),
        ),
      ),
    );
    this.key = key;
  }

  /** The settings in the original's order, with its Regex Helper card between Use Regex and Case Sensitive while Use Regex is on. */
  page() {
    const regex = this.host.boolean("regex");
    const case_ = this.host.boolean("case");
    let rows = [uiLib.row([uiLib.settings_form(["words", "regex"])])];
    if (regex) {
      rows.push(uiLib.row([uiLib.heading("Regex Helper")]));
      rows.push(uiLib.row([uiLib.input("probe", "Input to test...", this.probe)]));
      const words = split(this.host.string("words"));
      if (words.length === 0) {
        rows.push(
          uiLib.row([uiLib.code("No patterns configured"), uiLib.at_end(uiLib.badge("Warning", "warning"))]),
        );
      }
      for (const word of words) {
        const result = (() => {
          const compileResult = compile(word, regex, case_, this.host.boolean("exact"));
          if (!h.failed(compileResult) && compileResult.isMatch(this.probe)) {
            return ["Matches", "success"];
          } else if (!h.failed(compileResult)) {
            return ["No match", "muted"];
          } else {
            const why = compileResult.failure;
            return [uiLib.clip(why, 60), "danger"];
          }
        })();
        const [state, tone] = result;
        rows.push(uiLib.row([uiLib.code(word), uiLib.at_end(uiLib.badge(state, tone))]));
      }
    }
    rows.push(uiLib.row([uiLib.settings_form(["case", "exact", "own"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  decorate(request: DecorateRequest) {
    if (request.own && !this.host.boolean("own")) return;
    this.rebuild();
    if (request.body.length === 0 || !this.patterns.some((re) => re.isMatch(request.body))) return;
    return Object.assign(new Decoration(), {
      hide: true,
    }).intoAnswer();
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.page();
  }

  handleResults(ctx: Batch) {
    if (this.host.absorb(ctx).touched()) {
      this.page();
      redecorate();
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const value = input.value;
      if (slot === "settings.page" && id === "probe") {
        this.probe = value;
        this.page();
      }
    }
  }
}

const plugin = new Block();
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
