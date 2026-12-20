import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json";
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as uiLib from "../../kit/ui";
export function hex(text) {
  let digits = h.collect(h.chars(text));
  let valid = h.iter(digits).all(h.is_ascii_hexdigit);
  {
    const value1 = [h.len(digits), valid];
    if ((value1[0] === 3 || value1[0] === 4) && value1[1] === true) {
      let out = "#";
      for (const item2 of h.items(digits)) {
        let c = item2;
        out = h.append(out, c);
        out = h.append(out, c);
      }
      return out.toLowerCase();
    } else if ((value1[0] === 6 || value1[0] === 8) && value1[1] === true) {
      return `#${text.toLowerCase()}`;
    } else {
      return undefined;
    }
  }
}
export function parts(inside) {
  return h.collect(
    h
      .filter(h.split(inside, [",", " ", "/"]), (p) => !h.is_empty(p))
      .filter_map((p) => h.ok(h.decimal(h.trim_end_matches(h.trim_end_matches(p, "%"), "deg")))),
  );
}
export function hsl(h3, s, l) {
  let value4 = [h.clamp(s, 0.0, 100.0) / 100.0, h.clamp(l, 0.0, 100.0) / 100.0];
  let s5 = value4[0];
  let l6 = value4[1];
  let c = (1.0 - Math.abs(2.0 * l6 - 1.0)) * s5;
  let h7 = h.rem_euclid(h3, 360.0) / 60.0;
  let x = c * (1.0 - Math.abs((h7 % 2.0) - 1.0));
  let value9 = (() => {
    const value8 = h.integer(h7);
    if (value8 === 0) {
      return [c, x, 0.0];
    } else if (value8 === 1) {
      return [x, c, 0.0];
    } else if (value8 === 2) {
      return [0.0, c, x];
    } else if (value8 === 3) {
      return [0.0, x, c];
    } else if (value8 === 4) {
      return [x, 0.0, c];
    } else {
      return [c, 0.0, x];
    }
  })();
  let r = value9[0];
  let g = value9[1];
  let b = value9[2];
  let m = l6 - c / 2.0;
  let to = (v) => h.integer(h.clamp(Math.round((v + m) * 255.0), 0.0, 255.0));
  return [to(r), to(g), to(b)];
}
export function ink_on(value) {
  if (lightness(value) > 115.0) {
    return "#1e1f22";
  } else {
    return "#ffffff";
  }
}
export function lightness(value) {
  let channel = (at) => {
    let v =
      (h.and_then(h.get(value, h.range(at, at + 2)), (hex10) => h.ok(h.from_str_radix(hex10, 16))) ?? 0) /
      255.0;
    if (v <= 0.04045) {
      return v / 12.92;
    } else {
      return h.powf((v + 0.055) / 1.055, 2.4);
    }
  };
  return (0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5)) * 255.0;
}
export function vanishes(value) {
  let byte = (at) =>
    (h.and_then(h.get(value, h.range(at, at + 2)), (hex11) => h.ok(h.from_str_radix(hex11, 16))) ?? 0) /
    255.0;
  let value12 = [byte(1), byte(3), byte(5)];
  let r = value12[0];
  let g = value12[1];
  let b = value12[2];
  let share = (Math.max(Math.max(r, g), b) + Math.min(Math.min(r, g), b)) / 2.0;
  return share < 0.2 || share > 0.85;
}
export function codes(body, forms, short, most) {
  try {
    let out = [];
    let i = 0;
    let bytes = h.as_bytes(body);
    let value13 = [false, false];
    let tick = value13[0];
    let fence = value13[1];
    while (i < h.len(bytes) && h.len(out) < most) {
      let rest = body.slice(i, undefined);
      if (h.starts_with(rest, "```")) {
        fence = !fence;
        i += 3;
        continue;
      }

      if (h.starts_with(rest, "`")) {
        tick = !tick;
        i += 1;
        continue;
      }

      if (tick || fence) {
        i += h.map_or(h.chars(rest).next(), 1, h.len_utf8);
        continue;
      }

      let before_ok =
        h.equal(i, 0) ||
        !h.is_some_and(
          h.chars(body.slice(0, i)).next_back(),
          (c) => h.is_alphanumeric(c) || h.equal(c, "/") || h.equal(c, "&") || h.equal(c, "#"),
        );
      let found14;
      if (h.starts_with(rest, "#") && before_ok) {
        let digits = h.joinText(h.chars(rest.slice(1, undefined)).take_while(h.is_ascii_alphanumeric));
        let wanted15;
        {
          const value16 = forms;
          if (value16 === "long") {
            wanted15 = h.len(digits) >= 6;
          } else {
            wanted15 = h.len(digits) >= 6 || (short && !h.bytes(digits).all((b) => h.is_ascii_digit(b)));
          }
        }
        found14 = h.map(
          h.filter(hex(digits), (arg17) => wanted15),
          (value) => [`#${digits}`, value, 1 + h.len(digits)],
        );
      } else {
        if (
          h.equal(forms, "all") &&
          before_ok &&
          (h.starts_with(rest, "rgb(") ||
            h.starts_with(rest, "rgba(") ||
            h.starts_with(rest, "hsl(") ||
            h.starts_with(rest, "hsla("))
        ) {
          found14 = h.and_then(h.find(rest, ")"), (end) => {
            try {
              let open = h.requireValue(h.find(rest, "("));
              let numbers = parts(rest.slice(open + 1, end));
              let value18 = (() => {
                if (h.starts_with(rest, "rgb") && h.len(numbers) >= 3) {
                  return [
                    h.integer(h.clamp(numbers[0], 0.0, 255.0)),
                    h.integer(h.clamp(numbers[1], 0.0, 255.0)),
                    h.integer(h.clamp(numbers[2], 0.0, 255.0)),
                  ];
                } else {
                  if (h.starts_with(rest, "hsl") && h.len(numbers) >= 3) {
                    return hsl(numbers[0], numbers[1], numbers[2]);
                  } else {
                    return undefined;
                  }
                }
              })();
              let r = value18[0];
              let g = value18[1];
              let b = value18[2];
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
          found14 = undefined;
        }
      }

      {
        const value19 = found14;
        if (value19 != null) {
          let written = value19[0];
          let value = value19[1];
          let length = value19[2];

          if (
            !h.iter(out).any((arg20) => {
              let known = arg20[0];
              return h.equal(known, written);
            })
          ) {
            out = h.append(out, [written, value]);
          }

          i += length;
        } else if (value19 == null) {
          i += h.map_or(h.chars(rest).next(), 1, h.len_utf8);
        }
      }
    }

    return out;
  } catch (error) {
    return h.propagate(error);
  }
}
export class Colors {
  host = new hostLib.Host();
  $decorate(request) {
    if (h.is_empty(request.body) || (request.own && !this.host.boolean("mine"))) {
      return undefined;
    }

    let most = Math.min(h.integer(Math.max(this.host.integer("most"), 1)), indexLib.Mark.MAX);
    let found = codes(request.body, this.host.string("forms"), this.host.boolean("short_hex"), most);
    if (h.is_empty(found)) {
      return undefined;
    }

    {
      const value21 = h.as_str(this.host.string("render"));
      if (value21 === "block") {
        let cells = h.map(h.iter(found), (arg22) => {
          let written = arg22[0];
          let value = arg22[1];
          return uiLib.swatch(value, uiLib.clip(written, 40));
        });
        return indexLib.Decoration.card(uiLib.tree([uiLib.row(cells)])).$into_answer();
      } else if (value21 === "background") {
        return Object.assign(new indexLib.Decoration(), {
          marks: h.collect(
            h.map(h.iter(found), (arg23) => {
              let written = arg23[0];
              let value = arg23[1];
              return indexLib.Mark.new_(h.clone(written), "colour").$background(value).$colour(ink_on(value));
            }),
          ),
        }).$into_answer();
      } else {
        return Object.assign(new indexLib.Decoration(), {
          marks: h.collect(
            h.map(h.iter(found), (arg24) => {
              let written = arg24[0];
              let value = arg24[1];
              if (vanishes(value)) {
                return indexLib.Mark.new_(h.clone(written), "colour")
                  .$background(value)
                  .$colour(ink_on(value));
              } else {
                return indexLib.Mark.coloured(h.clone(written), value);
              }
            }),
          ),
        }).$into_answer();
      }
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    return undefined;
  }
  $answered(ctx) {
    if (this.host.absorb(ctx).touched()) {
      indexLib.redecorate();
    }
  }
}
const plugin = new Colors();
register({
  decorate(request) {
    return plugin.$decorate(h.hydrate(new indexLib.DecorateRequest(), request));
  },
  activate(data) {
    plugin.$activate({}, data);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
