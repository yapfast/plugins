import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
export const BUILT_IN = [
  ["j", "joking"],
  ["hj", "half joking"],
  ["s", "sarcastic"],
  ["sarc", "sarcastic"],
  ["srs", "serious"],
  ["g", "genuine"],
  ["gen", "genuine"],
  ["lh", "light hearted"],
  ["lhh", "light hearted"],
  ["t", "teasing"],
  ["nm", "not mad"],
  ["nbh", "nobody here"],
  ["nay", "not angry at you"],
  ["ly", "lyrics"],
  ["ip", "inside joke"],
  ["rt", "rhetorical question"],
  ["pl", "platonic"],
  ["r", "romantic"],
  ["c", "copypasta"],
  ["cb", "clickbait"],
  ["f", "fake"],
  ["th", "threat"],
  ["hyp", "hyperbole"],
  ["m", "metaphorical"],
  ["li", "literal"],
  ["lu", "a little upset"],
  ["nf", "not forced"],
  ["nsb", "not subtweeting"],
  ["sx", "sexual intent"],
  ["nsx", "not sexual intent"],
  ["q", "quote"],
  ["a", "alterous"],
  ["cj", "clueless joke"],
  ["jk", "just kidding"],
  ["neg", "negative connotation"],
  ["pos", "positive connotation"],
  ["p", "platonic"],
  ["ay", "at you"],
  ["ns", "non sarcastic"],
  ["ex", "exaggeration"],
  ["tm", "trying to be mean"],
  ["fyi", "for your information"],
  ["wk", "weak"],
  ["sk", "serious kidding"],
];
export function found(body, prefix, custom) {
  if (h.is_empty(prefix)) {
    return [];
  }

  let out = [];
  let rest = body;
  let at = 0;
  {
    let value1;
    let i;
    while (((value1 = h.find(rest, prefix)), value1 != null) && ((i = value1), true)) {
      let abs = at + i;
      let before_ok =
        h.equal(abs, 0) || h.is_none_or(h.next_back(h.chars(body.slice(0, abs))), h.is_whitespace);
      let after = body.slice(abs + h.len(prefix), undefined);
      let word = h.joinText(h.take_while(h.chars(after), (c) => h.is_alphanumeric(c) || h.equal(c, "_")));
      let next = h.chars(after.slice(h.len(word), undefined)).next();
      let tail_ok = h.is_none_or(
        next,
        (c) => h.is_whitespace(c) || (!h.is_alphanumeric(c) && !h.equal(c, "/")),
      );
      if (before_ok && tail_ok && !h.is_empty(word)) {
        let lower = word.toLowerCase();
        let meaning = h.otherwise(
          h.map(
            h.find(h.iter(custom), (arg5) => {
              let short = arg5[0];
              return h.equal(short.toLowerCase(), lower);
            }),
            (arg4) => {
              let m = arg4[1];
              return h.clone(m);
            },
          ),
          () =>
            h.map(
              h.find(h.iter(BUILT_IN), (arg3) => {
                let short = arg3[0];
                return h.equal(short, lower);
              }),
              (arg2) => {
                let m = arg2[1];
                return m;
              },
            ),
        );
        {
          let value6;
          let meaning7;
          if (
            ((value6 = meaning), value6 != null) &&
            ((meaning7 = value6), true) &&
            !h.any(h.iter(out), (arg8) => {
              let known = arg8[0];
              return h.equal(known.toLowerCase(), lower);
            })
          ) {
            out = h.append(out, [word, meaning7]);
          }
        }
      }

      let step = i + h.len(prefix);
      at += step;
      rest = rest.slice(step, undefined);
    }
  }
  return out;
}
export function capital(meaning) {
  let chars = h.chars(meaning);
  return h.map(chars.next(), (first) => h.joinText(h.chain(h.chars(first.toUpperCase()), chars))) ?? "";
}
export class Tone {
  host = new hostLib.Host();
  $decorate(request) {
    if (h.is_empty(request.body) || (request.own && !this.host.boolean("mine"))) {
      return undefined;
    }

    let prefix = this.host.string("prefix");
    let custom = h.collect(
      h.filter(
        h.map(h.iter(hostLib.rows(this.host, "custom")), (row) => [
          hostLib.field(row, "short").trim(),
          hostLib.field(row, "meaning").trim(),
        ]),
        (arg9) => {
          let short = arg9[0];
          let meaning = arg9[1];
          return !h.is_empty(short) && !h.is_empty(meaning);
        },
      ),
    );
    let tones = found(request.body, prefix, custom);
    if (h.is_empty(tones)) {
      return undefined;
    }

    let answer = new indexLib.Decoration();
    let look = this.host.string("look");
    if (!h.equal(look, "none")) {
      let style10;
      if (
        (() => {
          const value11 = h.as_str(look);
          if (value11 === "bold" || value11 === "highlight") {
            return true;
          } else {
            return false;
          }
        })()
      ) {
        style10 = h.as_str(look);
      } else {
        style10 = "italic";
      }

      let marks = h.collect(
        h.map(h.iter(tones), (arg12) => {
          let short = arg12[0];
          let meaning = arg12[1];
          return indexLib.Mark.new_(`${prefix}${short}`, style10).$tip(capital(meaning));
        }),
      );
      h.sort_by_key(marks, (mark) => -h.chars(mark.text).count());
      answer.marks = marks;
    }

    if (h.equal(look, "none") || this.host.boolean("line")) {
      let line = h.collect(
        h.map(h.iter(tones), (arg13) => {
          let short = arg13[0];
          let meaning = arg13[1];
          return `${prefix}${short.toLowerCase()} = ${meaning}`;
        }),
      );
      answer.annotation = indexLib.Decoration.annotation(line.join(" · "), "muted").annotation;
    }

    return answer.$into_answer();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    return undefined;
  }
  $answered(ctx) {
    if (this.host.absorb(ctx).touched()) {
      indexLib.redecorate();
    }
  }
}
const plugin = new Tone();
register({
  decorate(request) {
    return plugin.$decorate(h.hydrate(new indexLib.DecorateRequest(), request));
  },
  activate(data) {
    plugin.$activate({}, data);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
