import { register, type Batch, type Hook } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host } from "../../kit/host";
import * as uiLib from "../../kit/ui";

export function flip(text: string) {
  return h.joinText(h.rev(h.chars(text)));
}

export function untouchable(word: string) {
  const named = h.trim_end_matches(word, [".", ",", "!", "?", ")", ";"]);
  const shortcode =
    h.len(named) >= 3 &&
    h.starts_with(named, ":") &&
    h.ends_with(named, ":") &&
    h.all(h.chars(named.slice(1, h.len(named) - 1)), (c) => h.is_ascii_alphanumeric(c) || c === "_");
  return (
    word.startsWith("http://") ||
    word.startsWith("https://") ||
    word.startsWith("<@") ||
    word.startsWith("<#") ||
    word.startsWith("<:") ||
    word.startsWith("<a:") ||
    word.startsWith("<t:") ||
    (word.startsWith("@") && word.length > 1) ||
    shortcode
  );
}

/** Splits text into runs of code (kept) and the rest. */
export function runs(text: string) {
  let out = [];
  let rest = text;
  let entry;
  let at;
  while (((entry = h.find(rest, "`")), entry != null) && ((at = entry), true)) {
    if (at > 0) {
      out = h.append(out, [false, rest.slice(0, at)]);
    }
    const from = rest.slice(at);
    const ticks = h.take_while(h.chars(from), (c) => c === "`").count();
    const fence = from.slice(0, ticks);
    const end = h.map_or(h.find(from.slice(ticks), fence), from.length, (close) => ticks + close + ticks);
    out = h.append(out, [true, from.slice(0, end)]);
    rest = from.slice(end);
  }
  if (rest.length !== 0) {
    out = h.append(out, [false, rest]);
  }
  return out;
}

export function plain(text: string, mode: string, keep: boolean) {
  if (mode === "letters" && !keep) return flip(text);
  let pieces = [];
  let word = "";
  let space = "";
  for (const c of h.items(h.chars(text))) {
    if (h.is_whitespace(c)) {
      if (word.length !== 0) {
        pieces.push([true, h.take(word, (next) => (word = next))]);
      }
      space += c;
    } else {
      if (space.length !== 0) {
        pieces.push([false, h.take(space, (next) => (space = next))]);
      }
      word += c;
    }
  }
  if (word.length !== 0) {
    pieces.push([true, word]);
  }
  if (space.length !== 0) {
    pieces.push([false, space]);
  }
  const words = h.collect(
    h.map(
      h.filter(h.enumerate(h.iter(pieces)), (item) => {
        const p = item[1];
        return p[0];
      }),
      (item) => item[0],
    ),
  );
  if (mode === "letters") {
    const originals = pieces.map((p) => h.clone(p[1]));
    const n = originals.length;
    const out = Array.from(
      {
        length: n,
      },
      () => "",
    );
    for (const item of h.items(h.enumerate(h.iter(originals)))) {
      const [i, piece] = item;
      const target = n - 1 - i;
      out[target] = h.is_empty(piece) || (pieces[i][0] && untouchable(piece)) ? h.clone(piece) : flip(piece);
    }
    return h.concat(out);
  }
  const kept = pieces.map((p) => keep && p[0] && untouchable(p[1]));
  const keepable = (i: number) => kept[i];
  if (mode === "words") {
    const movable = words.filter((i) => !keepable(i));
    const values = movable.map((i) => h.clone(pieces[i][1]));
    for (const item of h.items(h.zip(h.iter(movable), h.rev(h.iter(values))))) {
      const [slot, value] = item;
      pieces[slot][1] = value;
    }
  } else {
    for (const item of h.items(h.drain(words, h.range(0, undefined)))) {
      const i = item;
      if (!keepable(i)) {
        pieces[i][1] = flip(pieces[i][1]);
      }
    }
  }
  return h.joinText(h.map(h.iter(pieces), (p) => p[1]));
}

/** What goes out for `text`. */
export function reversed(text: string, mode: string, keep: boolean) {
  if (!keep) return plain(text, mode, false);
  const parts = runs(text);
  if (mode === "letters") {
    const n = h.len(parts);
    const out = Array.from(
      {
        length: n,
      },
      () => "",
    );
    for (const item of h.items(h.enumerate(h.iter(parts)))) {
      const i = item[0];
      const code = item[1][0];
      const piece = item[1][1];
      out[n - 1 - i] = code ? piece : plain(piece, mode, true);
    }
    return h.concat(out);
  }
  return h.joinText(
    h.map(h.iter(parts), (item) => {
      const [code, piece] = item;
      if (code) return piece;
      return plain(piece, mode, true);
    }),
  );
}

export class Reverse {
  host = new Host();
  on = false;

  draw() {
    if (!this.host.boolean("show_button")) {
      uiLib.clear_slot("composer");
      return;
    }
    const words = this.on ? "Disable Reverse Message" : "Enable Reverse Message";
    const button = uiLib.icon_button("toggle", "refresh", words);
    if (this.on) {
      button.selected = true;
      button.tone = "success";
    }
    uiLib.set_slot("composer", uiLib.tree([uiLib.row([button])]));
  }

  flipSwitch() {
    this.on = !this.on;
    if (!this.host.boolean("show_button")) {
      uiLib.toast(this.on ? "Sending backwards" : "Sending normally");
    }
    this.draw();
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.on = false;
    this.draw();
  }

  handleResults(ctx: Batch) {
    if (this.host.absorb(ctx).touched()) {
      this.draw();
    }
  }

  handleHook(hook: Hook) {
    const filterResult = hook.hook === "message_pre_send" ? hook.subject.draft : undefined;
    if (filterResult == null) return "unchanged";
    const draft = filterResult;
    if (!this.on || draft.body.trim().length === 0) return "unchanged";
    const body = reversed(draft.body, this.host.string("mode"), this.host.boolean("keep"));
    return {
      changed: {
        draft: Object.assign(h.clone(draft), {
          body,
        }),
      },
    };
  }

  handleInput(input: Input) {
    if (input.kind === "widget" && input.id === "toggle") {
      this.flipSwitch();
    } else if (input.kind === "keybind" && input.action === "toggle") {
      this.flipSwitch();
    }
  }
}

const plugin = new Reverse();
register({
  activate() {
    plugin.activate();
  },

  hook(hook) {
    return plugin.handleHook(hook);
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
