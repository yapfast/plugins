import { register, type Batch, type Command } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  any as some,
  as_bytes as asBytes,
  as_str as asString,
  chars as kitChars,
  chunks,
  collect,
  contains,
  equal,
  filter as filterValue,
  find as findItem,
  hydrate,
  is_empty as isEmpty,
  items,
  iter as sequence,
  joinText,
  len as lengthOf,
  lines,
  map as mapValue,
  match_indices as matchIndices,
  matches,
  position,
  repeat,
  split as splitText,
  sum,
} from "../../kit/helpers";
import { Host, post } from "../../kit/host";
import { DecorateRequest, Decoration, Mark, TextSwap, redecorate } from "../../kit/index";
import * as uiLib from "../../kit/ui";
export const MAX_MARKS = Mark.MAX;
export const MAX_CHARS = Mark.MAX_CHARS;
export const MARKDOWN = ["*", "_", "~", "|", "`"];

/** The original's three, each with the style its setting gives it. */
export function syntaxes(x: string, y: string, circle: string) {
  return [
    ["<~", "~>", x],
    ["^~", "~^", y],
    [")~", "~(", circle],
  ].map((item) => {
    const open = item[0];
    const close = item[1];
    const style = item[2];
    return Object.assign(new Syntax(), {
      open,
      close,
      style,
    });
  });
}

/** Every span between a pair of delimiters, leftmost first, as the original reads them: the shortest text that isn't empty, and a close not followed by `_`. */
export function spans(body: string, nextSyntaxes: Syntax[]) {
  const out: Found[] = [];
  const active = nextSyntaxes.filter((syntax) => syntax.style !== "off" && syntax.open && syntax.close);
  let at = 0;
  while (at < body.length) {
    let syntax: Syntax | undefined;
    let start = body.length;
    for (const candidate of active) {
      const match = body.indexOf(candidate.open, at);
      if (match >= 0 && match < start) {
        start = match;
        syntax = candidate;
      }
    }
    if (!syntax) break;
    const inner = start + syntax.open.length;
    let close = body.indexOf(syntax.close, inner);
    while (close >= 0 && (close === inner || body[close + syntax.close.length] === "_")) {
      close = body.indexOf(syntax.close, close + 1);
    }
    if (close < 0) {
      at = start + 1;
      continue;
    }
    at = close + syntax.close.length;
    out.push({ inner: body.slice(inner, close), whole: body.slice(start, at), style: syntax.style });
  }
  return out;
}

/** The plain runs of some text as marks can name them: cut at line breaks and markdown's characters, trimmed, 1 to 200 characters each. */
export function runs(text: string) {
  const out = [];
  for (const line of items(lines(text))) {
    for (const piece of items(splitText(line, MARKDOWN))) {
      const chars = collect(kitChars(piece));
      for (const chunk of items(chunks(chars, MAX_CHARS))) {
        const nextChunk = joinText(sequence(chunk));
        const chunk11 = nextChunk.trim();
        if (chunk11.length !== 0) {
          out.push(chunk11);
        }
      }
    }
  }
  return out;
}

/** Where code sits in some text (inline backtick spans and fences), as byte ranges. A fence or span left open runs to the end of the text. */
export function codeRanges(text: string) {
  const bytes = asBytes(text);
  const out = [];
  let at = 0;
  while (at < bytes.length) {
    if (bytes[at] !== "`".charCodeAt(0)) {
      at += 1;
      continue;
    }
    let run = 0;
    while (at + run < bytes.length && bytes[at + run] === "`".charCodeAt(0)) {
      run += 1;
    }
    const ticks = repeat("`", run);
    const from = at + run;
    const found = findItem(text.slice(from), ticks);
    if (found != null) {
      let end = from + found + run;
      while (end < bytes.length && bytes[end] === "`".charCodeAt(0)) {
        end += 1;
      }
      out.push([at, end]);
      at = end;
    } else if (found == null && run >= 3) {
      out.push([at, bytes.length]);
      break;
    } else if (found == null) {
      at = from;
    }
  }
  return out;
}

/** Whether `whole` is also written inside code in `text`. */
export function inCode(text: string, whole: string) {
  const code = codeRanges(text);
  return some(matchIndices(text, whole), (item) => {
    const [start, found] = item;
    return code.some((nextItem) => {
      const [from, to] = nextItem;
      return start >= from && start + lengthOf(found) <= to;
    });
  });
}
export function plan(body: string, raw: string, nextSyntaxes: Syntax[], hide: boolean) {
  const found = spans(body, nextSyntaxes);
  const nextMarks: Mark[] = [];
  const push = (text: string, style: string, out: Mark[]) => {
    const mark = Mark.create(text, style);
    if (out.length < MAX_MARKS && !contains(out, mark)) {
      out.push(mark);
    }
  };
  const kept = [];
  for (const span of found) {
    const pieces = runs(span.inner);
    const plain = pieces.length === 1 && pieces[0] === span.inner.trim();
    if (plain && kitChars(span.whole).count() <= MAX_CHARS) {
      const inner = pieces[0];
      const inside = sum(
        mapValue(
          filterValue(sequence(found), (other) => other.inner.includes(inner)),
          (other) => matches(other.inner, inner).count(),
        ),
      );
      if (matches(body, inner).count() > inside) {
        push(span.whole, span.style, nextMarks);
        kept.push(true);
        continue;
      }
    }
    for (const piece of pieces) {
      push(piece, span.style, nextMarks);
    }
    kept.push(false);
  }
  const swaps = [];
  if (hide) {
    const nextRaw = raw.length === 0 ? body : raw;
    const rawFound = spans(nextRaw, nextSyntaxes);
    for (const [index, span] of rawFound.entries()) {
      const same = equal(rawFound.length, found.length)
        ? index
        : position(sequence(found), (other) => other.whole === span.whole);
      if (same == null) continue;
      if (kept[same] || span.inner.trim().length === 0 || inCode(nextRaw, span.whole)) continue;
      const swap = TextSwap.create(asString(span.whole), asString(span.inner));
      if (swaps.length < TextSwap.MAX && !contains(swaps, swap)) {
        swaps.push(swap);
      }
    }
  }
  return [nextMarks, swaps];
}

/** The marks alone: each span's words in its style. */
export function marks(body: string, nextSyntaxes: Syntax[]) {
  return plan(body, "", nextSyntaxes, false)[0];
}

/** What `/wiggle` writes for a way of moving. */
export function wrap(text: string, way: string) {
  const [open, close] = (() => {
    if (way === "up-down") return ["^~", "~^"];
    if (way === "circle") return [")~", "~("];
    return ["<~", "~>"];
  })();
  return `${open}${text}${close}`;
}

/** The settings page: the original's line about the syntaxes over a style per syntax, then your own pair. */
export function drawPage() {
  const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
  const rows = [uiLib.row([uiLib.muted("You can make text wiggle with the following syntaxes.")])];
  rows.push(
    ...uiLib.group("Syntaxes", [form(["x_style", "y_style", "circle_style", "hide_delimiters", "own"])]),
  );
  rows.push(...uiLib.group("Your own pair", [form(["custom_open", "custom_close", "custom_style"])]));
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}
export class Syntax {
  open = "";
  close = "";
  style = "";
}
export class Found {
  inner = "";
  whole = "";
  style = "";
}
const host = new Host();
let currentSyntaxes: Syntax[] = [];
function rebuild() {
  const all = syntaxes(host.string("x_style"), host.string("y_style"), host.string("circle_style"));
  const [open, close] = [host.string("custom_open"), host.string("custom_close")] as const;
  if (open.trim().length !== 0 && close.trim().length !== 0) {
    all.push(
      Object.assign(new Syntax(), {
        open: open.trim(),
        close: close.trim(),
        style: host.string("custom_style"),
      }),
    );
  }
  currentSyntaxes = all;
}
function decorate(request: DecorateRequest) {
  if (request.body.length === 0 || (request.own && !host.boolean("own"))) return;
  const [nextMarks, replace] = plan(
    request.body,
    request.body_raw,
    currentSyntaxes,
    host.boolean("hide_delimiters"),
  );
  return Object.assign(new Decoration(), {
    marks: nextMarks,
    replace,
  }).intoAnswer();
}
function handleResults(ctx: Batch) {
  if (host.absorb(ctx).touched()) {
    rebuild();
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
    rebuild();
  },
  input(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      if (slot === "settings.page" && id === "#opened") {
        drawPage();
      }
    }
  },
  command(command: Command) {
    const text = (asString(command.options.text) ?? "").trim();
    if (isEmpty(text))
      return {
        failed: {
          message: "Write the words to make wiggly.",
        },
      };
    const copy = command.room;
    if (copy == null)
      return {
        failed: {
          message: "Open a conversation first.",
        },
      };
    const way = asString(command.options.way) ?? "left-right";
    post("composer.insert", {
      room: copy,
      text: wrap(text, way),
    });
    return "none";
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
