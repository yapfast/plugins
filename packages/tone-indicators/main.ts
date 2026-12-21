import { register, type Batch } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, settingField, settingRows } from "../../kit/host";
import { DecorateRequest, Decoration, Mark, redecorate } from "../../kit/index";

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

/** The indicators in `body`, in order, each as written (without the prefix) with its meaning, once each whatever its case. */
export function found(body: string, prefix: string, custom: [string, string][]) {
  if (prefix.length === 0) return [];
  const out: [string, string][] = [];
  let rest = body;
  let at = 0;
  let entry;
  let i;
  while (((entry = h.find(rest, prefix)), entry != null) && ((i = entry), true)) {
    const abs = at + i;
    const beforeOk = abs === 0 || h.is_none_or(h.next_back(h.chars(body.slice(0, abs))), h.is_whitespace);
    const after = body.slice(abs + prefix.length, undefined);
    const word = h.joinText(h.take_while(h.chars(after), (c) => h.is_alphanumeric(c) || c === "_"));
    const next = h.chars(after.slice(word.length, undefined)).next();
    const tailOk = h.is_none_or(next, (c) => h.is_whitespace(c) || (!h.is_alphanumeric(c) && c !== "/"));
    if (beforeOk && tailOk && word.length !== 0) {
      const lower = word.toLowerCase();
      const meaning = h.otherwise(
        h.map(
          custom.find((item) => {
            const short = item[0];
            return short.toLowerCase() === lower;
          }),
          (item) => {
            const m = item[1];
            return h.clone(m);
          },
        ),
        () =>
          h.map(
            BUILT_IN.find((item) => {
              const short = item[0];
              return short === lower;
            }),
            (item) => item[1],
          ),
      );
      if (meaning != null) {
        if (
          !out.some((item) => {
            const known = item[0];
            return h.equal(known.toLowerCase(), lower);
          })
        ) {
          out.push([word, meaning]);
        }
      }
    }
    const step = i + prefix.length;
    at += step;
    rest = rest.slice(step);
  }
  return out;
}

/** "half joking" as the original's tooltip says it: "Half joking". */
export function capital(meaning: string) {
  const chars = h.chars(meaning);
  return h.map(chars.next(), (first) => h.joinText(h.chain(h.chars(first.toUpperCase()), chars))) ?? "";
}

export class Tone {
  host = new Host();

  decorate(request: DecorateRequest) {
    if (request.body.length === 0 || (request.own && !this.host.boolean("mine"))) return;
    const prefix = this.host.string("prefix");
    const custom = h.collect(
      h.filter(
        h.map(h.iter(settingRows(this.host, "custom")), (row) => [
          settingField(row, "short").trim(),
          settingField(row, "meaning").trim(),
        ]),
        (item) => {
          const [short, meaning] = item;
          return short.length !== 0 && meaning.length !== 0;
        },
      ),
    );
    const tones = found(request.body, prefix, custom);
    if (tones.length === 0) return;
    const answer = new Decoration();
    const look = this.host.string("look");
    if (look !== "none") {
      const style = look === "bold" || look === "highlight" ? look : "italic";
      const marks = tones.map((item) => {
        const [short, meaning] = item;
        return Mark.create(`${prefix}${short}`, style).tip(capital(meaning));
      });
      h.sort_by_key(marks, (mark) => -h.chars(mark.text).count());
      answer.marks = marks;
    }
    if (look === "none" || this.host.boolean("line")) {
      const line = tones.map((item) => {
        const [short, meaning] = item;
        return `${prefix}${short.toLowerCase()} = ${meaning}`;
      });
      answer.annotation = Decoration.annotation(line.join(" · "), "muted").annotation;
    }
    return answer.intoAnswer();
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
  }

  handleResults(ctx: Batch) {
    if (this.host.absorb(ctx).touched()) {
      redecorate();
    }
  }
}

const plugin = new Tone();
register({
  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
  },

  activate() {
    plugin.activate();
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
