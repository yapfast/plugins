import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export function flip(text) {
  return h.joinText(h.chars(text).rev());
}
export function untouchable(word) {
  let named = h.trim_end_matches(word, [".", ",", "!", "?", ")", ";"]);
  let shortcode =
    h.len(named) >= 3 &&
    h.starts_with(named, ":") &&
    h.ends_with(named, ":") &&
    h.chars(named.slice(1, h.len(named) - 1)).all((c) => h.is_ascii_alphanumeric(c) || h.equal(c, "_"));
  return (
    h.starts_with(word, "http://") ||
    h.starts_with(word, "https://") ||
    h.starts_with(word, "<@") ||
    h.starts_with(word, "<#") ||
    h.starts_with(word, "<:") ||
    h.starts_with(word, "<a:") ||
    h.starts_with(word, "<t:") ||
    (h.starts_with(word, "@") && h.len(word) > 1) ||
    shortcode
  );
}
export function runs(text) {
  let out = [];
  let rest = text;
  {
    let value1;
    let at;
    while (((value1 = h.find(rest, "`")), value1 != null) && ((at = value1), true)) {
      if (at > 0) {
        out = h.append(out, [false, rest.slice(0, at)]);
      }

      let from = rest.slice(at, undefined);
      let ticks = h
        .chars(from)
        .take_while((c) => h.equal(c, "`"))
        .count();
      let fence = from.slice(0, ticks);
      let end = h.map_or(
        h.find(from.slice(ticks, undefined), fence),
        h.len(from),
        (close) => ticks + close + ticks,
      );
      out = h.append(out, [true, from.slice(0, end)]);
      rest = from.slice(end, undefined);
    }
  }
  if (!h.is_empty(rest)) {
    out = h.append(out, [false, rest]);
  }

  return out;
}
export function plain(text, mode, keep) {
  if (h.equal(mode, "letters") && !keep) {
    return flip(text);
  }

  let pieces = [];
  let word = "";
  let space = "";
  for (const item2 of h.items(h.chars(text))) {
    let c = item2;
    if (h.is_whitespace(c)) {
      if (!h.is_empty(word)) {
        pieces = h.append(pieces, [true, h.take(word, (next) => (word = next))]);
      }

      space = h.append(space, c);
    } else {
      if (!h.is_empty(space)) {
        pieces = h.append(pieces, [false, h.take(space, (next) => (space = next))]);
      }

      word = h.append(word, c);
    }
  }
  if (!h.is_empty(word)) {
    pieces = h.append(pieces, [true, word]);
  }

  if (!h.is_empty(space)) {
    pieces = h.append(pieces, [false, space]);
  }

  let words = h.collect(
    h.map(
      h.filter(h.iter(pieces).enumerate(), (arg4) => {
        let p = arg4[1];
        return p[0];
      }),
      (arg3) => {
        let i = arg3[0];
        return i;
      },
    ),
  );
  if (h.equal(mode, "letters")) {
    let originals = h.collect(h.map(h.iter(pieces), (p) => h.clone(p[1])));
    let n = h.len(originals);
    let out = Array.from({ length: n }, () => "");
    for (const item5 of h.items(h.iter(originals).enumerate())) {
      let i = item5[0];
      let piece = item5[1];
      let target = n - 1 - i;
      out[target] = (() => {
        if (h.is_empty(piece) || (pieces[i][0] && untouchable(piece))) {
          return h.clone(piece);
        } else {
          return flip(piece);
        }
      })();
    }
    return h.concat(out);
  }

  let kept = h.collect(h.map(h.iter(pieces), (p) => keep && p[0] && untouchable(p[1])));
  let keepable = (i) => kept[i];
  if (h.equal(mode, "words")) {
    let movable = h.collect(h.filter(h.iter(words), (i) => !keepable(i)));
    let values = h.collect(h.map(h.iter(movable), (i) => h.clone(pieces[i][1])));
    for (const item6 of h.items(h.zip(h.iter(movable), h.iter(values).rev()))) {
      let slot = item6[0];
      let value = item6[1];
      pieces[slot][1] = value;
    }
  } else {
    for (const item7 of h.items(h.drain(words, h.range(0, undefined)))) {
      let i = item7;
      if (!keepable(i)) {
        pieces[i][1] = flip(pieces[i][1]);
      }
    }
  }

  return h.joinText(h.map(h.iter(pieces), (p) => p[1]));
}
export function reversed(text, mode, keep) {
  if (!keep) {
    return plain(text, mode, false);
  }

  let parts = runs(text);
  if (h.equal(mode, "letters")) {
    let n = h.len(parts);
    let out = Array.from({ length: n }, () => "");
    for (const item8 of h.items(h.iter(parts).enumerate())) {
      let i = item8[0];
      let code = item8[1][0];
      let piece = item8[1][1];
      out[n - 1 - i] = (() => {
        if (code) {
          return piece;
        } else {
          return plain(piece, mode, true);
        }
      })();
    }
    return h.concat(out);
  }

  return h.joinText(
    h.map(h.iter(parts), (arg9) => {
      let code = arg9[0];
      let piece = arg9[1];
      if (code) {
        return piece;
      } else {
        return plain(piece, mode, true);
      }
    }),
  );
}
export class Reverse {
  host = new hostLib.Host();
  on = false;
  $draw() {
    if (!this.host.boolean("show_button")) {
      uiLib.clear_slot("composer");
      return;
    }

    let words10;
    if (this.on) {
      words10 = "Disable Reverse Message";
    } else {
      words10 = "Enable Reverse Message";
    }

    let button = uiLib.icon_button("toggle", "refresh", words10);
    if (this.on) {
      button["selected"] = true;
      button["tone"] = "success";
    }

    uiLib.set_slot("composer", uiLib.tree([uiLib.row([button])]));
  }
  $flip_switch() {
    this.on = !this.on;
    if (!this.host.boolean("show_button")) {
      uiLib.toast(
        (() => {
          if (this.on) {
            return "Sending backwards";
          } else {
            return "Sending normally";
          }
        })(),
      );
    }

    this.$draw();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.on = false;
    this.$draw();
    return undefined;
  }
  $answered(ctx) {
    if (this.host.absorb(ctx).touched()) {
      this.$draw();
    }
  }
  $hook(_ctx, hook) {
    let value12 = h.filter(hook.subject.draft, (arg11) => h.equal(hook.hook, "message_pre_send"));
    if (!(value12 != null)) {
      return "unchanged";
    }
    let draft = value12;
    if (!this.on || h.is_empty(draft.body.trim())) {
      return "unchanged";
    }

    let body = reversed(draft.body, this.host.string("mode"), this.host.boolean("keep"));
    return { changed: { draft: Object.assign(h.clone(draft), { body: body }) } };
  }
  $input(_ctx, input) {
    const value13 = input;
    if (
      value13?.kind === "widget" &&
      (() => {
        let id = value13.id;
        return h.equal(id, "toggle");
      })()
    ) {
      let id = value13.id;
      this.$flip_switch();
    } else if (
      value13?.kind === "keybind" &&
      (() => {
        let action = value13.action;
        return h.equal(action, "toggle");
      })()
    ) {
      let action = value13.action;
      this.$flip_switch();
    } else {
    }
  }
}
const plugin = new Reverse();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  hook(hook) {
    return plugin.$hook({}, hook);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
