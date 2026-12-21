import { register, type Batch } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, integerSetting } from "../../kit/host";
import { DecorateRequest, Decoration, Mark, redecorate } from "../../kit/index";
import * as uiLib from "../../kit/ui";

export function hex(text: string) {
  const digits = h.collect(h.chars(text));
  const valid = h.all(h.iter(digits), h.is_ascii_hexdigit);
  const entry = [digits.length, valid] as const;
  if ((entry[0] === 3 || entry[0] === 4) && entry[1] === true) {
    let out = "#";
    for (const c of h.items(digits)) {
      out += c;
      out += c;
    }
    return out.toLowerCase();
  } else if ((entry[0] === 6 || entry[0] === 8) && entry[1] === true) {
    return `#${text.toLowerCase()}`;
  } else {
    return;
  }
}

export function parts(inside: string) {
  return h.collect(
    h.filter_map(
      h.filter(h.split(inside, [",", " ", "/"]), (p) => !h.is_empty(p)),
      (p) => h.ok(h.decimal(h.trim_end_matches(h.trim_end_matches(p, "%"), "deg"))),
    ),
  );
}

export function hsl(h3: number, s: number, l: number) {
  const entry = [h.clamp(s, 0.0, 100.0) / 100.0, h.clamp(l, 0.0, 100.0) / 100.0] as const;
  const [s5, l6] = entry;
  const c = (1.0 - Math.abs(2.0 * l6 - 1.0)) * s5;
  const h7 = h.rem_euclid(h3, 360.0) / 60.0;
  const x = c * (1.0 - Math.abs((h7 % 2.0) - 1.0));
  const result = (() => {
    const integerResult = Math.trunc(h7);
    if (integerResult === 0) return [c, x, 0.0];
    if (integerResult === 1) return [x, c, 0.0];
    if (integerResult === 2) return [0.0, c, x];
    if (integerResult === 3) return [0.0, x, c];
    if (integerResult === 4) return [x, 0.0, c];
    return [c, 0.0, x];
  })();
  const r = result[0];
  const g = result[1];
  const b = result[2];
  const m = l6 - c / 2.0;
  const to = (v: number) => Math.trunc(h.clamp(Math.round((v + m) * 255.0), 0.0, 255.0));
  return [to(r), to(g), to(b)];
}

/** Black or white words on a ground of `value` (`#rrggbb[aa]`), as the original flips them: a ground whose relative lightness (0 to 255) is over 115 takes dark words. */
export function inkOn(value: string) {
  if (lightness(value) > 115.0) return "#1e1f22";
  return "#ffffff";
}

/** A colour's relative lightness, 0 to 255. */
export function lightness(value: string) {
  const channel = (at: number) => {
    const v =
      (h.and_then(h.get(value, h.range(at, at + 2)), (nextHex) => h.ok(h.from_str_radix(nextHex, 16))) ?? 0) /
      255.0;
    if (v <= 0.04045) return v / 12.92;
    return h.powf((v + 0.055) / 1.055, 2.4);
  };
  return (0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5)) * 255.0;
}

/** Whether words in this colour would vanish on a dark or a light ground (under 20% or over 85% lightness): those take the colour as a ground instead, which reads on either theme. */
export function vanishes(value: string) {
  const byte = (at: number) =>
    (h.and_then(h.get(value, h.range(at, at + 2)), (nextHex) => h.ok(h.from_str_radix(nextHex, 16))) ?? 0) /
    255.0;
  const entry = [byte(1), byte(3), byte(5)] as const;
  const r = entry[0];
  const g = entry[1];
  const b = entry[2];
  const share = (Math.max(Math.max(r, g), b) + Math.min(Math.min(r, g), b)) / 2.0;
  return share < 0.2 || share > 0.85;
}

/** The colour codes in `body`, as (what was written, `#rrggbb[aa]`), once each. */
export function codes(body: string, forms: string, short: boolean, most: number) {
  try {
    let out: [number, number, string][] = [];
    let i = 0;
    if (!body.includes("#") && (forms !== "all" || !body.includes("("))) return out;
    let [tick, fence] = [false, false];
    while (i < body.length && out.length < most) {
      if (!"`#rh".includes(body[i])) {
        i++;
        continue;
      }
      const rest = body.slice(i);
      if (rest.startsWith("```")) {
        fence = !fence;
        i += 3;
        continue;
      }
      if (rest.startsWith("`")) {
        tick = !tick;
        i += 1;
        continue;
      }
      if (tick || fence) {
        i += 1;
        continue;
      }
      const beforeOk =
        i === 0 ||
        !h.is_some_and(body[i - 1], (c) => h.is_alphanumeric(c) || c === "/" || c === "&" || c === "#");
      let found;
      if (rest.startsWith("#") && beforeOk) {
        const digits = /^#([a-zA-Z0-9]*)/.exec(rest)?.[1] ?? "";
        const wanted =
          forms === "long" ? digits.length >= 6 : digits.length >= 6 || (short && !/^[0-9]*$/.test(digits));
        found = h.map(
          h.filter(hex(digits), (item) => wanted),
          (value) => [`#${digits}`, value, 1 + digits.length],
        );
      } else if (
        forms === "all" &&
        beforeOk &&
        (rest.startsWith("rgb(") ||
          rest.startsWith("rgba(") ||
          rest.startsWith("hsl(") ||
          rest.startsWith("hsla("))
      ) {
        found = h.and_then(h.find(rest, ")"), (end) => {
          try {
            const open = h.requireValue(h.find(rest, "("));
            const numbers = parts(rest.slice(open + 1, end));
            const result = (() => {
              if (rest.startsWith("rgb") && numbers.length >= 3)
                return [
                  Math.trunc(h.clamp(numbers[0], 0.0, 255.0)),
                  Math.trunc(h.clamp(numbers[1], 0.0, 255.0)),
                  Math.trunc(h.clamp(numbers[2], 0.0, 255.0)),
                ];
              if (rest.startsWith("hsl") && numbers.length >= 3)
                return hsl(numbers[0], numbers[1], numbers[2]);
            })();
            if (!result) return;
            const [r, g, b] = result;
            return [
              rest.slice(0, end + 1),
              `#${h.format(r, "02x")}${h.format(g, "02x")}${h.format(b, "02x")}`,
              end + 1,
            ];
          } catch (error) {
            return h.propagate(error);
          }
        });
      } else {
        found = undefined;
      }
      const entry = found;
      if (entry != null) {
        const written = entry[0];
        const value = entry[1];
        const length = entry[2];
        if (
          !out.some((item) => {
            const known = item[0];
            return known === written;
          })
        ) {
          out = h.append(out, [written, value]);
        }
        i += length;
      } else {
        i += 1;
      }
    }
    return out;
  } catch (error) {
    return h.propagate(error);
  }
}

export class Colors {
  host = new Host();

  decorate(request: DecorateRequest) {
    if (request.body.length === 0 || (request.own && !this.host.boolean("mine"))) return;
    const most = Math.min(Math.trunc(Math.max(integerSetting(this.host, "most"), 1)), Mark.MAX);
    const found = codes(request.body, this.host.string("forms"), this.host.boolean("short_hex"), most);
    if (h.is_empty(found)) return;
    const asStrResult = this.host.string("render");
    if (asStrResult === "block") {
      const cells = h.map(h.iter(found), (item) => {
        const [written, value] = item;
        return uiLib.swatch(value, uiLib.clip(written, 40));
      });
      return Decoration.card(uiLib.tree([uiLib.row(cells)])).intoAnswer();
    } else if (asStrResult === "background") {
      return Object.assign(new Decoration(), {
        marks: h.collect(
          h.map(h.iter(found), (item) => {
            const [written, value] = item;
            return Mark.create(h.clone(written), "colour").withBackground(value).withColour(inkOn(value));
          }),
        ),
      }).intoAnswer();
    } else {
      return Object.assign(new Decoration(), {
        marks: h.collect(
          h.map(h.iter(found), (item) => {
            const [written, value] = item;
            if (vanishes(value))
              return Mark.create(h.clone(written), "colour").withBackground(value).withColour(inkOn(value));
            return Mark.coloured(h.clone(written), value);
          }),
        ),
      }).intoAnswer();
    }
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

const plugin = new Colors();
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
