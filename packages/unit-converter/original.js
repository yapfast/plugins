import * as h from "../../kit/helpers";

export function lit(text) {
  return { variant: "Seq", data: h.collect(h.map(h.chars(text), (c) => ({ variant: "Ch", data: c }))) };
}
export function opt(p) {
  return { variant: "Rep", data: [p, 0, 1] };
}
export function star(p) {
  return { variant: "Rep", data: [p, 0, undefined] };
}
export function plus(p) {
  return { variant: "Rep", data: [p, 1, undefined] };
}
export function cap(n, p) {
  return { variant: "Cap", data: [n, p] };
}
export function seq(parts) {
  return { variant: "Seq", data: parts };
}
export function alt(parts) {
  return { variant: "Alt", data: parts };
}
export function number() {
  return seq([plus("Digit"), opt(seq([{ variant: "Ch", data: "." }, plus("Digit")]))]);
}
export function signed() {
  return seq([opt({ variant: "Ch", data: "-" }), number()]);
}
export function float(text) {
  let t = text.trimStart();
  let end = 0;
  let bytes = h.as_bytes(t);
  if (
    end < h.len(bytes) &&
    (h.equal(bytes[end], "-".charCodeAt(0)) || h.equal(bytes[end], "+".charCodeAt(0)))
  ) {
    end += 1;
  }

  let digits = end;
  while (end < h.len(bytes) && h.is_ascii_digit(bytes[end])) {
    end += 1;
  }

  if (end < h.len(bytes) && h.equal(bytes[end], ".".charCodeAt(0))) {
    let dot = end;
    end += 1;
    while (end < h.len(bytes) && h.is_ascii_digit(bytes[end])) {
      end += 1;
    }

    if (h.equal(end, dot + 1) && h.equal(dot, digits)) {
      return h.NAN;
    }
  }

  if (h.equal(end, digits)) {
    return h.NAN;
  }

  return h.parse(t.slice(0, end)) ?? h.NAN;
}
export function int(text) {
  let t = text.trimStart();
  let end = 0;
  let bytes = h.as_bytes(t);
  if (
    end < h.len(bytes) &&
    (h.equal(bytes[end], "-".charCodeAt(0)) || h.equal(bytes[end], "+".charCodeAt(0)))
  ) {
    end += 1;
  }

  let digits = end;
  while (end < h.len(bytes) && h.is_ascii_digit(bytes[end])) {
    end += 1;
  }

  if (h.equal(end, digits)) {
    return h.NAN;
  }

  return h.parse(t.slice(0, end)) ?? h.NAN;
}
export function to_fixed(x, digits) {
  return Number(x).toFixed(digits);
}
export function fixed(x, digits, unit) {
  return `${to_fixed(x, digits)}${unit}`;
}
export function fahrenheit() {
  return Rule.new_(
    seq([
      cap(1, signed()),
      opt({ variant: "Ch", data: "°" }),
      cap(2, { variant: "Ch", data: "f" }),
      { variant: "NotAhead", data: "Word" },
    ]),
    2,
    (g, d) => fixed((float(g[1]) - 32.0) * (5.0 / 9.0), d, "°C"),
  );
}
export function feet_inches_mark() {
  return Rule.new_(
    seq([
      cap(1, plus("Digit")),
      cap(2, { variant: "Ch", data: "'" }),
      opt({ variant: "Ch", data: " " }),
      cap(3, number()),
      cap(4, opt(alt([{ variant: "Ch", data: '"' }, lit("''")]))),
    ]),
    4,
    (g, d) => fixed(float(g[1]) / 3.281 + float(g[3]) / 39.37, d, "m"),
  );
}
export function feet_word() {
  let ft = seq([{ variant: "Ch", data: "f" }, opt(cap(3, lit("ee"))), { variant: "Ch", data: "t" }]);
  return Rule.new_(
    seq([
      cap(1, number()),
      star({ variant: "Ch", data: " " }),
      cap(2, ft),
      { variant: "NotAhead", data: seq([star({ variant: "Ch", data: " " }), "Digit"]) },
    ]),
    3,
    (g, d) => fixed(float(g[1]) / 3.281, d, "m"),
  );
}
export function inches() {
  return seq([lit("in"), opt(seq([lit("che"), opt({ variant: "Ch", data: "s" })]))]);
}
export function inches_word() {
  let feet = seq([
    plus("Digit"),
    star({ variant: "Ch", data: " " }),
    seq([{ variant: "Ch", data: "f" }, opt(alt([lit("ee"), lit("oo")])), { variant: "Ch", data: "t" }]),
    star({ variant: "Ch", data: " " }),
  ]);
  return Rule.new_(seq([cap(1, number()), star({ variant: "Ch", data: " " }), cap(2, inches())]), 2, (g, d) =>
    fixed(float(g[1]) / 2.54, d, "cm"),
  ).$behind(feet);
}
export function feet_inches_word() {
  let foot = seq([
    { variant: "Ch", data: "f" },
    opt(alt([lit("ee"), lit("oo")])),
    { variant: "Ch", data: "t" },
  ]);
  return Rule.new_(
    seq([
      cap(1, plus("Digit")),
      star({ variant: "Ch", data: " " }),
      cap(2, foot),
      star({ variant: "Ch", data: " " }),
      cap(3, number()),
      star({ variant: "Ch", data: " " }),
      cap(4, inches()),
    ]),
    4,
    (g, d) => fixed(float(g[1]) / 3.281 + float(g[3]) / 39.37, d, "m"),
  );
}
export function pound() {
  return alt([
    seq([lit("lb"), opt({ variant: "Ch", data: "s" })]),
    seq([lit("pound"), opt({ variant: "Ch", data: "s" })]),
  ]);
}
export function pound_word() {
  return Rule.new_(
    seq([
      cap(1, number()),
      star({ variant: "Ch", data: " " }),
      cap(2, pound()),
      { variant: "NotAhead", data: seq([opt({ variant: "Ch", data: " " }), "Digit"]) },
    ]),
    2,
    (g, d) => fixed(float(g[1]) / 2.205, d, "kg"),
  );
}
export function pound_ounce_word() {
  let ounce = alt([
    seq([lit("oz"), opt({ variant: "Ch", data: "s" })]),
    seq([lit("ounce"), opt({ variant: "Ch", data: "s" })]),
  ]);
  return Rule.new_(
    seq([
      cap(1, number()),
      star({ variant: "Ch", data: " " }),
      cap(2, pound()),
      star({ variant: "Ch", data: " " }),
      cap(3, number()),
      star({ variant: "Ch", data: " " }),
      cap(4, ounce),
    ]),
    4,
    (g, d) => fixed(int(g[1]) / 2.205 + float(g[2]) / 35.274, d, "kg"),
  );
}
export function ounce_word() {
  return Rule.new_(
    seq([
      cap(1, number()),
      opt({ variant: "Ch", data: " " }),
      cap(2, alt([seq([lit("ounce"), opt({ variant: "Ch", data: "s" })]), lit("oz")])),
    ]),
    2,
    (g, d) => fixed(float(g[1]) * 28.35, d, "g"),
  );
}
export function miles_per_hour() {
  return Rule.new_(
    seq([
      cap(1, number()),
      opt({ variant: "Ch", data: " " }),
      cap(
        2,
        seq([
          { variant: "Ch", data: "m" },
          alt([
            { variant: "Ch", data: "p" },
            { variant: "Ch", data: "/" },
          ]),
          { variant: "Ch", data: "h" },
        ]),
      ),
    ]),
    2,
    (g, d) => fixed(float(g[1]) * 1.609, d, "km/h"),
  );
}
export function celsius() {
  return Rule.new_(
    seq([
      cap(1, signed()),
      opt("Space"),
      opt({ variant: "Ch", data: "°" }),
      { variant: "Ch", data: "c" },
      { variant: "NotAhead", data: "Word" },
    ]),
    1,
    (g, d) => fixed(float(g[1]) * (9.0 / 5.0) + 32.0, d, "°F"),
  );
}
export function centimeters() {
  return Rule.new_(
    seq([
      cap(1, number()),
      opt({ variant: "Ch", data: " " }),
      cap(2, alt([lit("cm"), seq([lit("centimeter"), opt({ variant: "Ch", data: "s" })])])),
      { variant: "NotAhead", data: "Word" },
    ]),
    2,
    (g, d) => fixed(float(g[1]) / 2.54, d, "in"),
  );
}
export function meters() {
  return Rule.new_(
    seq([
      cap(1, number()),
      opt({ variant: "Ch", data: " " }),
      cap(2, alt([lit("m"), seq([lit("meter"), opt({ variant: "Ch", data: "s" })])])),
      { variant: "NotAhead", data: "Word" },
    ]),
    2,
    (g, d) => {
      let m = h.parse(to_fixed(float(g[1]) * 3.821, 2)) ?? h.NAN;
      if (h.equal(h.fract(m), 0.0)) {
        return `${js_number(m)}ft`;
      }

      return `${to_fixed(m, 0)}ft${to_fixed((m % 1.0) * 12.0, d)}in`;
    },
  );
}
export function kilometers() {
  return Rule.new_(
    seq([
      cap(1, number()),
      opt({ variant: "Ch", data: " " }),
      cap(
        2,
        alt([
          lit("km"),
          seq([lit("kilometer"), opt({ variant: "Ch", data: "s" })]),
          seq([lit("km"), opt({ variant: "Ch", data: "s" })]),
        ]),
      ),
      { variant: "NotAhead", data: "Word" },
    ]),
    2,
    (g, d) => fixed(float(g[1]) / 1.609, d, "mi"),
  );
}
export function grams() {
  return Rule.new_(
    seq([
      cap(1, number()),
      opt({ variant: "Ch", data: " " }),
      cap(2, alt([seq([lit("gram"), opt({ variant: "Ch", data: "s" })]), { variant: "Ch", data: "g" }])),
    ]),
    2,
    (g, d) => fixed(float(g[1]) / 28.35, d, "oz(s)"),
  );
}
export function kilograms() {
  let kilo = seq([lit("kilo"), opt(lit("gram")), opt({ variant: "Ch", data: "s" })]);
  return Rule.new_(
    seq([cap(1, number()), opt({ variant: "Ch", data: " " }), cap(2, alt([lit("kg"), kilo]))]),
    2,
    (g, d) => fixed(float(g[1]) * 2.205, d, "lb(s)"),
  );
}
export function kilometers_per_hour() {
  let long = seq([
    lit("kilometer"),
    opt({ variant: "Ch", data: "s" }),
    opt({ variant: "Ch", data: "/" }),
    { variant: "Ch", data: "h" },
  ]);
  return Rule.new_(
    seq([
      cap(1, number()),
      opt({ variant: "Ch", data: " " }),
      cap(2, alt([lit("km/h"), lit("kmph"), lit("kph"), long])),
    ]),
    2,
    (g, d) => fixed(float(g[1]) / 1.609, d, "mph"),
  );
}
export function js_number(x) {
  if (Number.isNaN(x)) {
    return "NaN";
  } else {
    if (Math.abs(x) < 1e21) {
      return `${h.format(x, ".0")}`;
    } else {
      return `${x}`;
    }
  }
}
export function rules(to_imperial) {
  if (to_imperial) {
    return [
      ["Temperature", celsius()],
      ["Length", centimeters()],
      ["Length", meters()],
      ["Length", kilometers()],
      ["Weight", grams()],
      ["Weight", kilograms()],
      ["Speed", kilometers_per_hour()],
    ];
  } else {
    return [
      ["Temperature", fahrenheit()],
      ["Length", feet_inches_mark()],
      ["Length", feet_word()],
      ["Length", inches_word()],
      ["Length", feet_inches_word()],
      ["Weight", pound_word()],
      ["Weight", pound_ounce_word()],
      ["Weight", ounce_word()],
      ["Speed", miles_per_hour()],
    ];
  }
}
export function convert(text, to, kinds, digits) {
  let run = (set, text3) =>
    h.fold(
      h.filter(h.iter(set), (arg6) => {
        let kind = arg6[0];
        return h.contains(kinds, kind);
      }),
      text3,
      (text4, arg5) => {
        let rule = arg5[1];
        return rule.$replace_all(text4, digits);
      },
    );
  let imperial = () => rules(true);
  let metric = () => rules(false);
  {
    const value7 = to;
    if (value7 === "metric") {
      return run(metric(), text);
    } else {
      return run(imperial(), text);
    }
  }
}
export class Matcher {
  text = [];
  $go(p, at, caps, then) {
    const value8 = p;
    if (value8?.variant === "Ch") {
      let c = value8.data;
      return at < h.len(this.text) && this.text[at].toLowerCase() === c.toLowerCase() && then(at + 1, caps);
    } else if (value8 === "Digit") {
      return at < h.len(this.text) && h.is_ascii_digit(this.text[at]) && then(at + 1, caps);
    } else if (value8 === "Word") {
      return (
        at < h.len(this.text) &&
        (h.is_ascii_alphanumeric(this.text[at]) || h.equal(this.text[at], "_")) &&
        then(at + 1, caps)
      );
    } else if (value8 === "Space") {
      return at < h.len(this.text) && h.is_whitespace(this.text[at]) && then(at + 1, caps);
    } else if (value8?.variant === "Seq") {
      let parts = value8.data;
      return this.$seq(parts, at, caps, then);
    } else if (value8?.variant === "Alt") {
      let parts = value8.data;
      return h.any(h.iter(parts), (part) => this.$go(part, at, caps, then));
    } else if (value8?.variant === "Rep") {
      let inner = value8.data[0];
      let min = value8.data[1];
      let max = value8.data[2];
      return this.$rep(inner, min, max, 0, at, caps, then);
    } else if (value8?.variant === "Cap") {
      let n = value8.data[0];
      let inner = value8.data[1];
      {
        let n9 = n;
        let saved = caps[n9];
        let found = this.$go(inner, at, caps, (end, caps10) => {
          let before = caps10[n9];
          caps10[n9] = [at, end];
          if (then(end, caps10)) {
            return true;
          }

          caps10[n9] = before;
          return false;
        });
        if (!found) {
          caps[n9] = saved;
        }

        return found;
      }
    } else if (value8?.variant === "NotAhead") {
      let inner = value8.data;
      {
        let scratch = h.clone(caps);
        return !this.$go(inner, at, scratch, (arg11, arg12) => true) && then(at, caps);
      }
    }
  }
  $seq(parts, at, caps, then) {
    const value13 = parts.length ? [parts[0], parts.slice(1)] : undefined;
    if (value13 == null) {
      return then(at, caps);
    } else if (value13 != null) {
      let first = value13[0];
      let rest = value13[1];
      return this.$go(first, at, caps, (end, caps14) => this.$seq(rest, end, caps14, then));
    }
  }
  $rep(inner, min, max, done, at, caps, then) {
    if (h.is_none_or(max, (max15) => done < max15)) {
      let more = this.$go(
        inner,
        at,
        caps,
        (end, caps16) => !h.equal(end, at) && this.$rep(inner, min, max, done + 1, end, caps16, then),
      );
      if (more) {
        return true;
      }
    }

    return done >= min && then(at, caps);
  }
}
export class Rule {
  pattern = "Ch";
  not_behind = undefined;
  caps = 0;
  convert = undefined;
  static new_(pattern, caps, convert17) {
    return Object.assign(new Rule(), {
      pattern: pattern,
      not_behind: undefined,
      caps: caps,
      convert: convert17,
    });
  }
  $behind(pattern) {
    this.not_behind = pattern;
    return this;
  }
  $blocked(text, end) {
    let value18 = this.not_behind;
    if (!(value18 != null)) {
      return false;
    }
    let pattern = value18;
    let matcher = Object.assign(new Matcher(), { text: text });
    return h.any(h.range(0, end + 1), (start) => {
      let caps = Array.from({ length: this.caps + 1 }, () => undefined);
      return matcher.$go(pattern, start, caps, (at, arg19) => h.equal(at, end));
    });
  }
  $replace_all(text, digits) {
    let chars = h.collect(h.chars(text));
    let matcher = Object.assign(new Matcher(), { text: chars });
    let out = "";
    let at = 0;
    let copied = 0;
    while (at <= h.len(chars)) {
      let caps = Array.from({ length: this.caps + 1 }, () => undefined);
      let end = undefined;
      if (!this.$blocked(chars, at)) {
        matcher.$go(this.pattern, at, caps, (stop, arg20) => {
          end = stop;
          return true;
        });
      }

      let value21 = end;
      if (!(value21 != null)) {
        at += 1;
        continue;
      }
      let end22 = value21;
      let groups = h.collect(
        h.map(
          h.chain(h.iter_once([at, end22]), h.skip(h.iter(caps), 1)),
          (range) =>
            h.map(range, (arg23) => {
              let from = arg23[0];
              let to = arg23[1];
              return h.joinText(h.iter(chars.slice(from, to)));
            }) ?? [],
        ),
      );
      out = h.extended(out, chars.slice(copied, at));
      out += this.convert(groups, digits);
      copied = end22;
      at = (() => {
        if (h.equal(end22, at)) {
          return end22 + 1;
        } else {
          return end22;
        }
      })();
    }

    out = h.extended(out, chars.slice(Math.min(copied, h.len(chars)), undefined));
    return out;
  }
}
export class Kind {
  static ALL = ["Length", "Weight", "Temperature", "Speed"];
  $name() {
    const value24 = this;
    if (value24 === "Length") {
      return "length";
    } else if (value24 === "Weight") {
      return "weight";
    } else if (value24 === "Temperature") {
      return "temperature";
    } else if (value24 === "Speed") {
      return "speed";
    }
  }
}
