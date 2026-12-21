import { register, type Batch } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { hydrate } from "../../kit/helpers";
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
  const seen = new Set<string>();
  let start = 0;
  while (start < body.length) {
    const at = body.indexOf(prefix, start);
    if (at < 0) break;
    start = at + prefix.length;
    if (at > 0 && !/\s/.test(body[at - 1])) continue;
    const word = /^[\p{L}\p{N}_]+/u.exec(body.slice(start))?.[0];
    if (!word || body[start + word.length] === "/") continue;
    const lower = word.toLowerCase();
    if (seen.has(lower)) continue;
    const meaning =
      custom.find(([short]) => short.toLowerCase() === lower)?.[1] ??
      BUILT_IN.find(([short]) => short === lower)?.[1];
    if (meaning) {
      seen.add(lower);
      out.push([word, meaning]);
    }
  }
  return out;
}

function capital(meaning: string) {
  return meaning.replace(/^./u, (first) => first.toUpperCase());
}

const host = new Host();
function decorate(request: DecorateRequest) {
  if (request.body.length === 0 || (request.own && !host.boolean("mine"))) return;
  const prefix = host.string("prefix");
  const custom = settingRows(host, "custom")
    .map((row): [string, string] => [settingField(row, "short").trim(), settingField(row, "meaning").trim()])
    .filter((item) => {
      const [short, meaning] = item;
      return short.length !== 0 && meaning.length !== 0;
    });
  const tones = found(request.body, prefix, custom);
  if (tones.length === 0) return;
  const answer = new Decoration();
  const look = host.string("look");
  if (look !== "none") {
    const style = look === "bold" || look === "highlight" ? look : "italic";
    const marks = tones.map((item) => {
      const [short, meaning] = item;
      return Mark.create(`${prefix}${short}`, style).tip(capital(meaning));
    });
    marks.sort((a, b) => Array.from(b.text).length - Array.from(a.text).length);
    answer.marks = marks;
  }
  if (look === "none" || host.boolean("line")) {
    const line = tones.map((item) => {
      const [short, meaning] = item;
      return `${prefix}${short.toLowerCase()} = ${meaning}`;
    });
    answer.annotation = Decoration.annotation(line.join(" · "), "muted").annotation;
  }
  return answer.intoAnswer();
}
function handleResults(ctx: Batch) {
  if (host.absorb(ctx).touched()) {
    redecorate();
  }
}
register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    host.load(manifest);
    host.read_all();
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
