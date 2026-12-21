import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as uiLib from "../../kit/ui";
export const MAX_MARKS = indexLib.Mark.MAX;
export const MAX_CHARS = indexLib.Mark.MAX_CHARS;
export const MARKDOWN = ["*", "_", "~", "|", "`"];
export function syntaxes(x, y, circle) {
  return h.collect(
    h.map(
      h.iter([
        ["<~", "~>", x],
        ["^~", "~^", y],
        [")~", "~(", circle],
      ]),
      (arg1) => {
        let open = arg1[0];
        let close = arg1[1];
        let style = arg1[2];
        return Object.assign(new Syntax(), { open: open, close: close, style: style });
      },
    ),
  );
}
export function spans(body, syntaxes2) {
  let out = [];
  let at = 0;
  while (at < h.len(body)) {
    let rest = body.slice(at, undefined);
    let next = h.min_by_key(
      h.filter_map(
        h.filter(
          h.iter(syntaxes2),
          (syntax) => !h.equal(syntax.style, "off") && !h.is_empty(syntax.open) && !h.is_empty(syntax.close),
        ),
        (syntax) => h.map(h.find(rest, syntax.open), (start) => [start, syntax]),
      ),
      (arg3) => {
        let start = arg3[0];
        return start;
      },
    );
    let value4 = next;
    if (!(value4 != null)) {
      break;
    }
    let start = value4[0];
    let syntax = value4[1];
    let inner_from = start + h.len(syntax.open);
    let search = inner_from;
    let closed = undefined;
    {
      let value5;
      let found;
      while (
        ((value5 = h.find(rest.slice(search, undefined), syntax.close)), value5 != null) &&
        ((found = value5), true)
      ) {
        let close = search + found;
        let after = rest.slice(close + h.len(syntax.close), undefined);
        if (close > inner_from && !h.starts_with(after, "_")) {
          closed = close;
          break;
        }

        search = close + h.map_or(h.chars(rest.slice(close, undefined)).next(), 1, h.len_utf8);
      }
    }
    {
      const value6 = closed;
      if (value6 != null) {
        let close = value6;

        out = h.append(
          out,
          Object.assign(new Found(), {
            inner: rest.slice(inner_from, close),
            whole: rest.slice(start, close + h.len(syntax.close)),
            style: h.clone(syntax.style),
          }),
        );
        at += close + h.len(syntax.close);
      } else if (value6 == null) {
        at += start + h.map_or(h.chars(rest.slice(start, undefined)).next(), 1, h.len_utf8);
      }
    }
  }

  return out;
}
export function runs(text) {
  let out = [];
  for (const item7 of h.items(h.lines(text))) {
    let line = item7;
    for (const item8 of h.items(h.split(line, MARKDOWN))) {
      let piece = item8;
      let chars = h.collect(h.chars(piece));
      for (const item9 of h.items(h.chunks(chars, MAX_CHARS))) {
        let chunk = item9;
        let chunk10 = h.joinText(h.iter(chunk));
        let chunk11 = chunk10.trim();
        if (!h.is_empty(chunk11)) {
          out = h.append(out, chunk11);
        }
      }
    }
  }
  return out;
}
export function code_ranges(text) {
  let bytes = h.as_bytes(text);
  let out = [];
  let at = 0;
  while (at < h.len(bytes)) {
    if (!h.equal(bytes[at], "`".charCodeAt(0))) {
      at += 1;
      continue;
    }

    let run = 0;
    while (at + run < h.len(bytes) && h.equal(bytes[at + run], "`".charCodeAt(0))) {
      run += 1;
    }

    let ticks = h.repeat("`", run);
    let from = at + run;
    {
      const value12 = h.find(text.slice(from, undefined), ticks);
      if (value12 != null) {
        let found = value12;
        {
          let end = from + found + run;
          while (end < h.len(bytes) && h.equal(bytes[end], "`".charCodeAt(0))) {
            end += 1;
          }

          out = h.append(out, [at, end]);
          at = end;
        }
      } else if (value12 == null && (() => run >= 3)()) {
        out = h.append(out, [at, h.len(bytes)]);
        break;
      } else if (value12 == null) {
        at = from;
      }
    }
  }

  return out;
}
export function in_code(text, whole) {
  let code = code_ranges(text);
  return h.any(h.match_indices(text, whole), (arg13) => {
    let start = arg13[0];
    let found = arg13[1];
    return h.any(h.iter(code), (arg14) => {
      let from = arg14[0];
      let to = arg14[1];
      return start >= from && start + h.len(found) <= to;
    });
  });
}
export function plan(body, raw, syntaxes15, hide) {
  let found = spans(body, syntaxes15);
  let marks16 = [];
  let push = (text, style, out) => {
    let mark = indexLib.Mark.new_(text, style);
    if (h.len(out) < MAX_MARKS && !h.contains(out, mark)) {
      out = h.append(out, mark);
    }
  };
  let kept = [];
  for (const item17 of h.items(found)) {
    let span = item17;
    let pieces = runs(span.inner);
    let plain = h.equal(h.len(pieces), 1) && h.equal(pieces[0], span.inner.trim());
    if (plain && h.chars(span.whole).count() <= MAX_CHARS) {
      let inner = pieces[0];
      let inside = h.sum(
        h.map(
          h.filter(h.iter(found), (other) => h.contains(other.inner, h.as_str(inner))),
          (other) => h.matches(other.inner, h.as_str(inner)).count(),
        ),
      );
      if (h.matches(body, h.as_str(inner)).count() > inside) {
        push(span.whole, span.style, marks16);
        kept = h.append(kept, true);
        continue;
      }
    }

    for (const item18 of h.items(pieces)) {
      let piece = item18;
      push(piece, span.style, marks16);
    }
    kept = h.append(kept, false);
  }
  let swaps = [];
  if (hide) {
    let raw19;
    if (h.is_empty(raw)) {
      raw19 = body;
    } else {
      raw19 = raw;
    }

    let raw_found = spans(raw19, syntaxes15);
    for (const item20 of h.items(h.enumerate(h.iter(raw_found)))) {
      let index = item20[0];
      let span = item20[1];
      let same21;
      if (h.equal(h.len(raw_found), h.len(found))) {
        same21 = index;
      } else {
        same21 = h.position(h.iter(found), (other) => h.equal(other.whole, span.whole));
      }

      let value22 = same21;
      if (!(value22 != null)) {
        continue;
      }
      let same23 = value22;
      if (kept[same23] || h.is_empty(span.inner.trim()) || in_code(raw19, span.whole)) {
        continue;
      }

      let swap = indexLib.TextSwap.new_(h.as_str(span.whole), h.as_str(span.inner));
      if (h.len(swaps) < indexLib.TextSwap.MAX && !h.contains(swaps, swap)) {
        swaps = h.append(swaps, swap);
      }
    }
  }

  return [marks16, swaps];
}
export function marks(body, syntaxes24) {
  return plan(body, "", syntaxes24, false)[0];
}
export function wrap(text, way) {
  let value26 = (() => {
    const value25 = way;
    if (value25 === "up-down") {
      return ["^~", "~^"];
    } else if (value25 === "circle") {
      return [")~", "~("];
    } else {
      return ["<~", "~>"];
    }
  })();
  let open = value26[0];
  let close = value26[1];
  return `${open}${text}${close}`;
}
export function draw_page() {
  let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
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
  host = new hostLib.Host();
  syntaxes = [];
  $rebuild() {
    let all = syntaxes(
      this.host.string("x_style"),
      this.host.string("y_style"),
      this.host.string("circle_style"),
    );
    let value27 = [this.host.string("custom_open"), this.host.string("custom_close")];
    let open = value27[0];
    let close = value27[1];
    if (!h.is_empty(open.trim()) && !h.is_empty(close.trim())) {
      all = h.append(
        all,
        Object.assign(new Syntax(), {
          open: open.trim(),
          close: close.trim(),
          style: this.host.string("custom_style"),
        }),
      );
    }

    this.syntaxes = all;
  }
  $decorate(request) {
    if (h.is_empty(request.body) || (request.own && !this.host.boolean("own"))) {
      return undefined;
    }

    let value28 = plan(request.body, request.body_raw, this.syntaxes, this.host.boolean("hide_delimiters"));
    let marks29 = value28[0];
    let replace = value28[1];
    return Object.assign(new indexLib.Decoration(), { marks: marks29, replace: replace }).$into_answer();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$rebuild();
    return undefined;
  }
  $answered(ctx) {
    if (this.host.absorb(ctx).touched()) {
      this.$rebuild();
      indexLib.redecorate();
    }
  }
  $input(_ctx, input) {
    let value30;
    let slot;
    let id;
    if (
      ((value30 = input), value30?.kind === "widget") &&
      ((slot = value30.slot), true) &&
      ((id = value30.id), true) &&
      h.equal(slot, "settings.page") &&
      h.equal(id, "#opened")
    ) {
      draw_page();
    }
  }
  $command(_ctx, command) {
    let text = (command.options["text"] ?? "").trim();
    if (h.is_empty(text)) {
      return { failed: { message: "Write the words to make wiggly." } };
    }

    let value31 = h.clone(command.room);
    if (!(value31 != null)) {
      return { failed: { message: "Open a conversation first." } };
    }
    let room = value31;
    let way = command.options["way"] ?? "left-right";
    hostLib.post("composer.insert", { room: room, text: wrap(text, way) });
    return "none";
  }
}
const plugin = new Wiggly();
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
  command(command) {
    return plugin.$command({}, command);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
