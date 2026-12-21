import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as uiLib from "../../kit/ui";
export function split(list) {
  let out = [];
  let current = "";
  let depth_square = 0;
  let depth_curly = 0;
  let escaped = false;
  for (const item1 of h.items(h.chars(list))) {
    let c = item1;
    if (escaped) {
      current = h.append(current, c);
      escaped = false;
      continue;
    }

    {
      const value2 = c;
      if (value2 === "\\") {
        escaped = true;
        current = h.append(current, c);
      } else if (value2 === "[") {
        depth_square += 1;
        current = h.append(current, c);
      } else if (value2 === "]") {
        depth_square = Math.max(depth_square - 1, 0);
        current = h.append(current, c);
      } else if (value2 === "{") {
        depth_curly += 1;
        current = h.append(current, c);
      } else if (value2 === "}") {
        depth_curly = Math.max(depth_curly - 1, 0);
        current = h.append(current, c);
      } else if (value2 === "," && (() => h.equal(depth_square, 0) && h.equal(depth_curly, 0))()) {
        out = h.append(
          out,
          h.take(current, (next) => (current = next)),
        );
      } else {
        current = h.append(current, c);
      }
    }
  }
  out = h.append(out, current);
  return h.collect(
    h.filter(
      h.map(h.iter(out), (s) => s.trim()),
      (s) => !h.is_empty(s),
    ),
  );
}
export function compile(value, regex, case_, exact) {
  let source3;
  if (regex) {
    source3 = value;
  } else {
    if (exact) {
      source3 = `\\b${h.escapePattern(value)}\\b`;
    } else {
      source3 = h.escapePattern(value);
    }
  }

  return h.map_err(new h.Pattern(source3).$case_insensitive(!case_).$build(), (why) => h.to_string(why));
}
export class Block {
  host = new hostLib.Host();
  patterns = [];
  key = undefined;
  probe = "";
  $rebuild() {
    let key = `${this.host.string("words")}|${this.host.boolean("regex")}|${this.host.boolean("case")}|${this.host.boolean("exact")}`;
    if (h.equal(this.key, h.as_str(key))) {
      return;
    }

    this.patterns = h.collect(
      h
        .iter(split(this.host.string("words")))
        .filter_map((word) =>
          h.ok(
            compile(word, this.host.boolean("regex"), this.host.boolean("case"), this.host.boolean("exact")),
          ),
        ),
    );
    this.key = key;
  }
  $page() {
    let regex = this.host.boolean("regex");
    let case_ = this.host.boolean("case");
    let rows = [uiLib.row([uiLib.settings_form(["words", "regex"])])];
    if (regex) {
      rows = h.append(rows, uiLib.row([uiLib.heading("Regex Helper")]));
      rows = h.append(rows, uiLib.row([uiLib.input("probe", "Input to test...", this.probe)]));
      let words = split(this.host.string("words"));
      if (h.is_empty(words)) {
        rows = h.append(
          rows,
          uiLib.row([uiLib.code("No patterns configured"), uiLib.at_end(uiLib.badge("Warning", "warning"))]),
        );
      }

      for (const item4 of h.items(words)) {
        let word = item4;
        let value6 = (() => {
          const value5 = compile(word, regex, case_, this.host.boolean("exact"));
          if (
            !h.failed(value5) &&
            (() => {
              let re = value5;
              return re.$is_match(this.probe);
            })()
          ) {
            let re = value5;
            return ["Matches", "success"];
          } else if (!h.failed(value5)) {
            return ["No match", "muted"];
          } else if (h.failed(value5)) {
            let why = value5.failure;
            return [uiLib.clip(why, 60), "danger"];
          }
        })();
        let state = value6[0];
        let tone = value6[1];
        rows = h.append(rows, uiLib.row([uiLib.code(word), uiLib.at_end(uiLib.badge(state, tone))]));
      }
    }

    rows = h.append(rows, uiLib.row([uiLib.settings_form(["case", "exact", "own"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $decorate(request) {
    if (request.own && !this.host.boolean("own")) {
      return undefined;
    }

    this.$rebuild();
    if (h.is_empty(request.body) || !h.iter(this.patterns).any((re) => re.$is_match(request.body))) {
      return undefined;
    }

    return Object.assign(new indexLib.Decoration(), { hide: true }).$into_answer();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    if (this.host.absorb(ctx).touched()) {
      this.$page();
      indexLib.redecorate();
    }
  }
  $input(_ctx, input) {
    let value7;
    let slot;
    let id;
    let value;
    if (
      ((value7 = input), value7?.kind === "widget") &&
      ((slot = value7.slot), true) &&
      ((id = value7.id), true) &&
      ((value = value7.value), true) &&
      h.equal(slot, "settings.page") &&
      h.equal(id, "probe")
    ) {
      this.probe = value;
      this.$page();
    }
  }
}
const plugin = new Block();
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
