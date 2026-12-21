import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as settingsLib from "../../kit/settings";
import * as uiLib from "../../kit/ui";
export function protected_(text, code) {
  let out = [];
  let bytes = h.as_bytes(text);
  let at = 0;
  while (at < h.len(text)) {
    let rest = text.slice(at, undefined);
    let end1;
    if (code && h.starts_with(rest, "```")) {
      end1 = h.map_or(h.find(rest.slice(3, undefined), "```"), h.len(rest), (e) => e + 6);
    } else {
      if (code && h.starts_with(rest, "`")) {
        end1 = h.map_or(h.find(rest.slice(1, undefined), "`"), h.len(rest), (e) => e + 2);
      } else {
        if (h.starts_with(rest, "http://") || h.starts_with(rest, "https://")) {
          end1 = h.find(rest, h.is_whitespace) ?? h.len(rest);
        } else {
          if (h.starts_with(rest, "<")) {
            end1 = h.map(h.find(rest, ">"), (e) => e + 1);
          } else {
            if (
              (h.starts_with(rest, "@") || h.starts_with(rest, "#")) &&
              !h.is_some_and(h.next_back(h.chars(text.slice(0, at))), h.is_alphanumeric)
            ) {
              let word =
                h.find(
                  rest.slice(1, undefined),
                  (c) =>
                    !(
                      h.is_alphanumeric(c) ||
                      (() => {
                        const value2 = c;
                        if (value2 === "_" || value2 === "-" || value2 === ".") {
                          return true;
                        } else {
                          return false;
                        }
                      })()
                    ),
                ) ?? h.len(rest) - 1;
              end1 = 1 + word;
            } else {
              if (
                h.starts_with(rest, ":") &&
                !h.is_some_and(h.next_back(h.chars(text.slice(0, at))), h.is_alphanumeric)
              ) {
                let word =
                  h.find(rest.slice(1, undefined), (c) => !(h.is_alphanumeric(c) || h.equal(c, "_"))) ??
                  h.len(rest) - 1;
                end1 = word > 0 && h.starts_with(rest.slice(1 + word, undefined), ":") ? word + 2 : undefined;
              } else {
                end1 = undefined;
              }
            }
          }
        }
      }
    }

    {
      const value3 = end1;
      if (
        value3 != null &&
        (() => {
          let length = value3;
          return length > 0;
        })()
      ) {
        let length = value3;

        out = h.append(out, [at, at + length]);
        at += length;
      } else {
        at += 1;
        while (at < h.len(text) && !h.is_char_boundary(text, at)) {
          at += 1;
        }
      }
    }
    bytes;
  }

  return out;
}
export function legal(word) {
  if (h.eq_ignore_ascii_case(word, "i")) {
    return false;
  }

  return !(() => {
    const value4 = h.map(h.last(h.chars(word)), (c) => c.toLowerCase());
    if (
      value4 != null &&
      (value4 === "a" || value4 === "e" || value4 === "o" || value4 === "u" || value4 === "y")
    ) {
      return true;
    } else {
      return false;
    }
  })();
}
export function ingtonise(word, suffix) {
  let lower = word.toLowerCase();
  let suffix_lower = suffix.toLowerCase();
  let chars = h.collect(h.chars(suffix_lower));
  let overlap = 0;
  for (const item5 of h.items(h.rev(h.range(1, Math.min(h.len(chars), h.chars(lower).count()) + 1)))) {
    let k = item5;
    let head = h.joinText(h.iter(chars.slice(0, k)));
    if (h.ends_with(lower, head)) {
      overlap = k;
      break;
    }
  }
  if (h.equal(overlap, h.len(chars))) {
    return undefined;
  }

  let tail = h.joinText(h.skip(h.chars(suffix), overlap));
  let shout = h.chars(word).count() > 1 && h.all(h.chars(word), (c) => !h.is_lowercase(c));
  return `${word}${(() => {
    if (shout) {
      return tail.toUpperCase();
    } else {
      return tail;
    }
  })()}`;
}
export function apply(body, suffix, count, code, seed) {
  if (h.is_empty(suffix)) {
    return undefined;
  }

  let skip = protected_(body, code);
  let words = [];
  let start = undefined;
  for (const item6 of h.items(h.chain(h.char_indices(body), h.iter_once([h.len(body), " "])))) {
    let at = item6[0];
    let c = item6[1];
    let inside = h.any(h.iter(skip), (arg7) => {
      let a = arg7[0];
      let b = arg7[1];
      return at >= a && at < b;
    });
    if (h.is_alphabetic(c) && !inside) {
      start ??= at;
    } else {
      let from = h.take(start, (v) => (start = undefined));
      if (from != null) {
        if (legal(body.slice(from, at))) {
          words = h.append(words, [from, at]);
        }
      }
    }
  }
  if (h.is_empty(words)) {
    return undefined;
  }

  let chosen = [];
  let pool = words;
  for (const item9 of h.items(h.range(0, Math.min(count, h.len(pool))))) {
    seed ^= seed << 13;
    seed ^= seed >> 7;
    seed ^= seed << 17;
    chosen = h.append(chosen, h.remove(pool, h.integer((seed >>> 0) % h.integer(h.len(pool)))));
  }
  h.sort_unstable(chosen);
  let out = "";
  let last = 0;
  let changed = false;
  for (const item10 of h.items(chosen)) {
    let from = item10[0];
    let to = item10[1];
    out += body.slice(last, from);
    {
      const value11 = ingtonise(body.slice(from, to), suffix);
      if (value11 != null) {
        let word = value11;

        out += word;
        changed = true;
      } else if (value11 == null) {
        out += body.slice(from, to);
      }
    }
    last = to;
  }
  out += body.slice(last, undefined);
  return changed ? out : undefined;
}
export class Ington {
  host = new hostLib.Host();
  on = false;
  $draw() {
    if (!this.host.boolean("show_button")) {
      uiLib.clear_slot("composer");
      return;
    }

    let words12;
    if (this.on) {
      words12 = "Ingtoninator Enabled";
    } else {
      words12 = "Ingtoninator Disabled";
    }

    let button = uiLib.icon_button("toggle", "star", words12);
    if (!this.on) {
      button["selected"] = true;
      button["tone"] = "danger";
    }

    uiLib.set_slot("composer", uiLib.tree([uiLib.row([button])]));
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    {
      const value13 = settingsLib.migrate(this.host, "on", "is_enabled", h.to_owned);
      if (value13?.variant === "Moved" || value13 === "Kept") {
        hostLib.put(this.host, settingsLib.marker("start_on", "is_enabled"), true);
      } else if (value13 === "Nothing") {
        settingsLib.migrate(this.host, "start_on", "is_enabled", h.to_owned);
      } else if (value13 === "Later") {
      }
    }
    this.on = this.host.boolean("is_enabled");
    this.$draw();
    return undefined;
  }
  $answered(ctx) {
    if (this.host.absorb(ctx).touched()) {
      this.on = this.host.boolean("is_enabled");
      this.$draw();
    }
  }
  $hook(_ctx, hook) {
    let value15 = h.filter(hook.subject.draft, (arg14) => this.on && h.equal(hook.hook, "message_pre_send"));
    if (!(value15 != null)) {
      return "unchanged";
    }
    let draft = value15;
    let seed =
      hostLib.now_ms() ^
      h.fold(h.bytes(draft.body), 0xcbf2_9ce4_8422_2325, (h16, b) =>
        h.wrapping_mul(h16 ^ Number(b), 0x100_0000_01b3),
      );
    let count = h.integer(Math.max(hostLib.integer(this.host, "words"), 1));
    let suffix = this.host.string("suffix");
    {
      const value17 = apply(draft.body, suffix, count, this.host.boolean("skip_code"), seed | 1);
      if (value17 != null) {
        let body = value17;
        return { changed: { draft: Object.assign(h.clone(draft), { body: body }) } };
      } else if (value17 == null) {
        return "unchanged";
      }
    }
  }
  $input(_ctx, input) {
    let value18;
    let id;
    if (
      ((value18 = input), value18?.kind === "widget") &&
      ((id = value18.id), true) &&
      h.equal(id, "toggle")
    ) {
      this.on = !this.on;
      this.host.set("is_enabled", this.on);
      this.$draw();
    }
  }
}
const plugin = new Ington();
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
