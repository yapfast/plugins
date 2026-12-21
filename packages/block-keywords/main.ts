import { register, type Batch } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { Pattern, escapePattern, failed, hydrate, map_err as mapErr, ok as success } from "../../kit/helpers";
import { Host } from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import * as ui from "../../kit/ui";

export function split(list: string) {
  const out = [];
  let current = "";
  let depthSquare = 0;
  let depthCurly = 0;
  let escaped = false;
  for (const c of Array.from(list)) {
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
      out.push(current);
      current = "";
    } else {
      current += c;
    }
  }
  out.push(current);
  return out.map((s) => s.trim()).filter((s) => !!s?.length);
}

/** One value compiled: a pattern as it is, or a word as a whole word (`exact`, ChatFilter's Exact) or anywhere inside longer words. */
export function compile(value: string, regex: boolean, caseSensitive: boolean, exact: boolean) {
  let source;
  if (regex) {
    source = value;
  } else if (exact) {
    source = `\\b${escapePattern(value)}\\b`;
  } else {
    source = escapePattern(value);
  }
  return mapErr(new Pattern(source).caseInsensitive(!caseSensitive).build(), (why: string) => why);
}

const host = new Host();
/** The patterns that compiled, and the key they were compiled from. */
let patterns: Pattern[] = [];

let currentKey: string | undefined;
let probe = "";

function rebuild() {
  const key = `${host.string("words")}|${host.boolean("regex")}|${host.boolean("case")}|${host.boolean("exact")}`;
  if (currentKey === key) return;
  patterns = split(host.string("words"))
    .map((word) => success(compile(word, host.boolean("regex"), host.boolean("case"), host.boolean("exact"))))
    .filter((value) => value != null);
  currentKey = key;
}
/** The settings in the original's order, with its Regex Helper card between Use Regex and Case Sensitive while Use Regex is on. */
function page() {
  const regex = host.boolean("regex");
  const caseSensitive = host.boolean("case");
  const rows = [ui.row([ui.settings_form(["words", "regex"])])];
  if (regex) {
    rows.push(ui.row([ui.heading("Regex Helper")]));
    rows.push(ui.row([ui.input("probe", "Input to test...", probe)]));
    const words = split(host.string("words"));
    if (words.length === 0) {
      rows.push(ui.row([ui.code("No patterns configured"), ui.at_end(ui.badge("Warning", "warning"))]));
    }
    for (const word of words) {
      const pattern = compile(word, regex, caseSensitive, host.boolean("exact"));
      const [state, tone] = failed(pattern)
        ? [ui.clip(pattern.failure, 60), "danger"]
        : pattern.isMatch(probe)
          ? ["Matches", "success"]
          : ["No match", "muted"];
      rows.push(ui.row([ui.code(word), ui.at_end(ui.badge(state, tone))]));
    }
  }
  rows.push(ui.row([ui.settings_form(["case", "exact", "own"])]));
  ui.set_slot("settings.page", ui.tree(rows));
}

function decorate(request: DecorateRequest) {
  if (request.own && !host.boolean("own")) return;
  rebuild();
  if (request.body.length === 0 || !patterns.some((re) => re.isMatch(request.body))) return;
  return Object.assign(new Decoration(), {
    hide: true,
  }).intoAnswer();
}

function handleResults(batch: Batch) {
  if (host.absorb(batch).touched()) {
    page();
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
    page();
  },
  input(input: Input) {
    if (input.kind === "widget") {
      const { slot, id, value } = input;
      if (slot === "settings.page" && id === "probe") {
        probe = value;
        page();
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
