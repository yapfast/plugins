import { register, type Batch, type Command } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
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
  let out = [];
  let at = 0;
  while (at < body.length) {
    const rest = body.slice(at);
    const next = h.min_by_key(
      h.filter_map(
        h.filter(
          h.iter(nextSyntaxes),
          (syntax) => syntax.style !== "off" && syntax.open.length !== 0 && syntax.close.length !== 0,
        ),
        (syntax) => h.map(h.find(rest, syntax.open), (start) => [start, syntax]),
      ),
      (item) => item[0],
    );
    if (next == null) break;
    const [start, syntax] = next;
    const innerFrom = start + h.len(syntax.open);
    let search = innerFrom;
    let closed = undefined;
    let entry;
    let found;
    while (((entry = h.find(rest.slice(search), syntax.close)), entry != null) && ((found = entry), true)) {
      const close = search + found;
      const after = rest.slice(close + h.len(syntax.close), undefined);
      if (close > innerFrom && !after.startsWith("_")) {
        closed = close;
        break;
      }
      search = close + h.map_or(h.chars(rest.slice(close)).next(), 1, h.len_utf8);
    }
    const nextEntry = closed;
    if (nextEntry != null) {
      const close = nextEntry;
      out = h.append(
        out,
        Object.assign(new Found(), {
          inner: rest.slice(innerFrom, close),
          whole: rest.slice(start, close + h.len(syntax.close)),
          style: h.clone(syntax.style),
        }),
      );
      at += close + h.len(syntax.close);
    } else {
      at += start + h.map_or(h.chars(rest.slice(start)).next(), 1, h.len_utf8);
    }
  }
  return out;
}

/** The plain runs of some text as marks can name them: cut at line breaks and markdown's characters, trimmed, 1 to 200 characters each. */
export function runs(text: string) {
  let out = [];
  for (const line of h.items(h.lines(text))) {
    for (const piece of h.items(h.split(line, MARKDOWN))) {
      const chars = h.collect(h.chars(piece));
      for (const chunk of h.items(h.chunks(chars, MAX_CHARS))) {
        const nextChunk = h.joinText(h.iter(chunk));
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
  const bytes = h.as_bytes(text);
  let out = [];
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
    const ticks = h.repeat("`", run);
    const from = at + run;
    const found = h.find(text.slice(from), ticks);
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
  return h.any(h.match_indices(text, whole), (item) => {
    const [start, found] = item;
    return code.some((nextItem) => {
      const [from, to] = nextItem;
      return start >= from && start + h.len(found) <= to;
    });
  });
}

export function plan(body: string, raw: string, nextSyntaxes: Syntax[], hide: boolean) {
  const found = spans(body, nextSyntaxes);
  const nextMarks: Mark[] = [];
  const push = (text: string, style: string, out: Mark[]) => {
    const mark = Mark.create(text, style);
    if (out.length < MAX_MARKS && !h.contains(out, mark)) {
      out.push(mark);
    }
  };
  let kept = [];
  for (const item of h.items(found)) {
    const span = item;
    const pieces = runs(span.inner);
    const plain = pieces.length === 1 && pieces[0] === span.inner.trim();
    if (plain && h.chars(span.whole).count() <= MAX_CHARS) {
      const inner = pieces[0];
      const inside = h.sum(
        h.map(
          h.filter(h.iter(found), (other) => h.contains(other.inner, inner)),
          (other) => h.matches(other.inner, inner).count(),
        ),
      );
      if (h.matches(body, inner).count() > inside) {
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
  let swaps = [];
  if (hide) {
    const nextRaw = raw.length === 0 ? body : raw;
    const rawFound = spans(nextRaw, nextSyntaxes);
    for (const item of h.items(h.enumerate(h.iter(rawFound)))) {
      const [index, span] = item;
      const same = h.equal(h.len(rawFound), h.len(found))
        ? index
        : h.position(h.iter(found), (other) => h.equal(other.whole, span.whole));
      if (same == null) continue;
      if (kept[same] || h.is_empty(span.inner.trim()) || inCode(nextRaw, span.whole)) continue;
      const swap = TextSwap.create(h.as_str(span.whole), h.as_str(span.inner));
      if (swaps.length < TextSwap.MAX && !h.contains(swaps, swap)) {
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
  const result = (() => {
    if (way === "up-down") return ["^~", "~^"];
    if (way === "circle") return [")~", "~("];
    return ["<~", "~>"];
  })();
  const [open, close] = result;
  return `${open}${text}${close}`;
}

/** The settings page: the original's line about the syntaxes over a style per syntax, then your own pair. */
export function drawPage() {
  const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
  let rows = [uiLib.row([uiLib.muted("You can make text wiggle with the following syntaxes.")])];
  rows = h.extended(
    rows,
    uiLib.group("Syntaxes", [form(["x_style", "y_style", "circle_style", "hide_delimiters", "own"])]),
  );
  rows = h.extended(
    rows,
    uiLib.group("Your own pair", [form(["custom_open", "custom_close", "custom_style"])]),
  );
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

export class Wiggly {
  host = new Host();
  syntaxes: Syntax[] = [];

  rebuild() {
    let all = syntaxes(
      this.host.string("x_style"),
      this.host.string("y_style"),
      this.host.string("circle_style"),
    );
    const entry = [this.host.string("custom_open"), this.host.string("custom_close")] as const;
    const [open, close] = entry;
    if (open.trim().length !== 0 && close.trim().length !== 0) {
      all.push(
        Object.assign(new Syntax(), {
          open: open.trim(),
          close: close.trim(),
          style: this.host.string("custom_style"),
        }),
      );
    }
    this.syntaxes = all;
  }

  decorate(request: DecorateRequest) {
    if (request.body.length === 0 || (request.own && !this.host.boolean("own"))) return;
    const planResult = plan(
      request.body,
      request.body_raw,
      this.syntaxes,
      this.host.boolean("hide_delimiters"),
    );
    const [nextMarks, replace] = planResult;
    return Object.assign(new Decoration(), {
      marks: nextMarks,
      replace,
    }).intoAnswer();
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.rebuild();
  }

  handleResults(ctx: Batch) {
    if (this.host.absorb(ctx).touched()) {
      this.rebuild();
      redecorate();
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      if (slot === "settings.page" && id === "#opened") {
        drawPage();
      }
    }
  }

  handleCommand(command: Command) {
    const text = (h.as_str(command.options.text) ?? "").trim();
    if (h.is_empty(text))
      return {
        failed: {
          message: "Write the words to make wiggly.",
        },
      };
    const cloneResult = h.clone(command.room);
    if (cloneResult == null)
      return {
        failed: {
          message: "Open a conversation first.",
        },
      };
    const room = cloneResult;
    const way = h.as_str(command.options.way) ?? "left-right";
    post("composer.insert", {
      room,
      text: wrap(text, way),
    });
    return "none";
  }
}

const plugin = new Wiggly();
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

  command(command) {
    return plugin.handleCommand(command);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
