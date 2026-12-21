import {
  NAN,
  any as some,
  as_bytes as asBytes,
  chain,
  clone,
  collect,
  extended,
  filter as filterValue,
  fold,
  format,
  fract,
  is_ascii_alphanumeric as isAsciiAlphanumeric,
  is_ascii_digit as isAsciiDigit,
  is_none_or as missingOrMatches,
  is_whitespace as isWhitespace,
  iter as sequence,
  iter_once as iterOnce,
  map as mapValue,
  parse as parseInteger,
  range as kitRange,
  skip,
} from "../../kit/helpers";
export function lit(text: string) {
  return {
    variant: "Seq",
    data: Array.from(text).map((c) => ({
      variant: "Ch",
      data: c,
    })),
  };
}
export function opt(p: any) {
  return {
    variant: "Rep",
    data: [p, 0, 1],
  };
}
export function star(p: any) {
  return {
    variant: "Rep",
    data: [p, 0, undefined],
  };
}
export function plus(p: any) {
  return {
    variant: "Rep",
    data: [p, 1, undefined],
  };
}
export function cap(n: number, p: any) {
  return {
    variant: "Cap",
    data: [n, p],
  };
}
export function seq(parts: any[]) {
  return {
    variant: "Seq",
    data: parts,
  };
}
export function alt(parts: any[]) {
  return {
    variant: "Alt",
    data: parts,
  };
}
export function number() {
  return seq([
    plus("Digit"),
    opt(
      seq([
        {
          variant: "Ch",
          data: ".",
        },
        plus("Digit"),
      ]),
    ),
  ]);
}
export function signed() {
  return seq([
    opt({
      variant: "Ch",
      data: "-",
    }),
    number(),
  ]);
}

/** JavaScript's `parseFloat`: the number a text starts with, else NaN. */
export function float(text: string) {
  const t = text.trimStart();
  let end = 0;
  const bytes = asBytes(t);
  if (end < bytes.length && (bytes[end] === "-".charCodeAt(0) || bytes[end] === "+".charCodeAt(0))) {
    end += 1;
  }
  const digits = end;
  while (end < bytes.length && isAsciiDigit(bytes[end])) {
    end += 1;
  }
  if (end < bytes.length && bytes[end] === ".".charCodeAt(0)) {
    const dot = end;
    end += 1;
    while (end < bytes.length && isAsciiDigit(bytes[end])) {
      end += 1;
    }
    if (end === dot + 1 && dot === digits) return NAN;
  }
  if (end === digits) return NAN;
  return parseInteger(t.slice(0, end)) ?? NAN;
}

/** JavaScript's `parseInt` (base 10). */
export function int(text: string) {
  const t = text.trimStart();
  let end = 0;
  const bytes = asBytes(t);
  if (end < bytes.length && (bytes[end] === "-".charCodeAt(0) || bytes[end] === "+".charCodeAt(0))) {
    end += 1;
  }
  const digits = end;
  while (end < bytes.length && isAsciiDigit(bytes[end])) {
    end += 1;
  }
  if (end === digits) return NAN;
  return parseInteger(t.slice(0, end)) ?? NAN;
}

/** JavaScript's `Number.prototype.toFixed`: the exact value rounded to `digits` places, a tie going up. */
export function to_fixed(x: number, digits: number) {
  return Number(x).toFixed(digits);
}
export function fixed(x: number, digits: number, unit: string) {
  return `${to_fixed(x, digits)}${unit}`;
}
export function fahrenheit() {
  return Rule.create(
    seq([
      cap(1, signed()),
      opt({
        variant: "Ch",
        data: "°",
      }),
      cap(2, {
        variant: "Ch",
        data: "f",
      }),
      {
        variant: "NotAhead",
        data: "Word",
      },
    ]),
    2,
    (g: string[], d: number) => fixed((float(g[1]) - 32.0) * (5.0 / 9.0), d, "°C"),
  );
}
export function feetInchesMark() {
  return Rule.create(
    seq([
      cap(1, plus("Digit")),
      cap(2, {
        variant: "Ch",
        data: "'",
      }),
      opt({
        variant: "Ch",
        data: " ",
      }),
      cap(3, number()),
      cap(
        4,
        opt(
          alt([
            {
              variant: "Ch",
              data: '"',
            },
            lit("''"),
          ]),
        ),
      ),
    ]),
    4,
    (g: string[], d: number) => fixed(float(g[1]) / 3.281 + float(g[3]) / 39.37, d, "m"),
  );
}
export function feetWord() {
  const ft = seq([
    {
      variant: "Ch",
      data: "f",
    },
    opt(cap(3, lit("ee"))),
    {
      variant: "Ch",
      data: "t",
    },
  ]);
  return Rule.create(
    seq([
      cap(1, number()),
      star({
        variant: "Ch",
        data: " ",
      }),
      cap(2, ft),
      {
        variant: "NotAhead",
        data: seq([
          star({
            variant: "Ch",
            data: " ",
          }),
          "Digit",
        ]),
      },
    ]),
    3,
    (g: string[], d: number) => fixed(float(g[1]) / 3.281, d, "m"),
  );
}

/** `in(?:ches?)?`: after `in`, optionally `che` and then an optional `s`. */
export function inches() {
  return seq([
    lit("in"),
    opt(
      seq([
        lit("che"),
        opt({
          variant: "Ch",
          data: "s",
        }),
      ]),
    ),
  ]);
}
export function inchesWord() {
  const feet = seq([
    plus("Digit"),
    star({
      variant: "Ch",
      data: " ",
    }),
    seq([
      {
        variant: "Ch",
        data: "f",
      },
      opt(alt([lit("ee"), lit("oo")])),
      {
        variant: "Ch",
        data: "t",
      },
    ]),
    star({
      variant: "Ch",
      data: " ",
    }),
  ]);
  return Rule.create(
    seq([
      cap(1, number()),
      star({
        variant: "Ch",
        data: " ",
      }),
      cap(2, inches()),
    ]),
    2,
    (g: string[], d: number) => fixed(float(g[1]) / 2.54, d, "cm"),
  ).behind(feet);
}
export function feetInchesWord() {
  const foot = seq([
    {
      variant: "Ch",
      data: "f",
    },
    opt(alt([lit("ee"), lit("oo")])),
    {
      variant: "Ch",
      data: "t",
    },
  ]);
  return Rule.create(
    seq([
      cap(1, plus("Digit")),
      star({
        variant: "Ch",
        data: " ",
      }),
      cap(2, foot),
      star({
        variant: "Ch",
        data: " ",
      }),
      cap(3, number()),
      star({
        variant: "Ch",
        data: " ",
      }),
      cap(4, inches()),
    ]),
    4,
    (g: string[], d: number) => fixed(float(g[1]) / 3.281 + float(g[3]) / 39.37, d, "m"),
  );
}
export function pound() {
  return alt([
    seq([
      lit("lb"),
      opt({
        variant: "Ch",
        data: "s",
      }),
    ]),
    seq([
      lit("pound"),
      opt({
        variant: "Ch",
        data: "s",
      }),
    ]),
  ]);
}
export function poundWord() {
  return Rule.create(
    seq([
      cap(1, number()),
      star({
        variant: "Ch",
        data: " ",
      }),
      cap(2, pound()),
      {
        variant: "NotAhead",
        data: seq([
          opt({
            variant: "Ch",
            data: " ",
          }),
          "Digit",
        ]),
      },
    ]),
    2,
    (g: string[], d: number) => fixed(float(g[1]) / 2.205, d, "kg"),
  );
}
export function poundOunceWord() {
  const ounce = alt([
    seq([
      lit("oz"),
      opt({
        variant: "Ch",
        data: "s",
      }),
    ]),
    seq([
      lit("ounce"),
      opt({
        variant: "Ch",
        data: "s",
      }),
    ]),
  ]);
  return Rule.create(
    seq([
      cap(1, number()),
      star({
        variant: "Ch",
        data: " ",
      }),
      cap(2, pound()),
      star({
        variant: "Ch",
        data: " ",
      }),
      cap(3, number()),
      star({
        variant: "Ch",
        data: " ",
      }),
      cap(4, ounce),
    ]),
    4,
    (g: string[], d: number) => fixed(int(g[1]) / 2.205 + float(g[2]) / 35.274, d, "kg"),
  );
}
export function ounceWord() {
  return Rule.create(
    seq([
      cap(1, number()),
      opt({
        variant: "Ch",
        data: " ",
      }),
      cap(
        2,
        alt([
          seq([
            lit("ounce"),
            opt({
              variant: "Ch",
              data: "s",
            }),
          ]),
          lit("oz"),
        ]),
      ),
    ]),
    2,
    (g: string[], d: number) => fixed(float(g[1]) * 28.35, d, "g"),
  );
}
export function milesPerHour() {
  return Rule.create(
    seq([
      cap(1, number()),
      opt({
        variant: "Ch",
        data: " ",
      }),
      cap(
        2,
        seq([
          {
            variant: "Ch",
            data: "m",
          },
          alt([
            {
              variant: "Ch",
              data: "p",
            },
            {
              variant: "Ch",
              data: "/",
            },
          ]),
          {
            variant: "Ch",
            data: "h",
          },
        ]),
      ),
    ]),
    2,
    (g: string[], d: number) => fixed(float(g[1]) * 1.609, d, "km/h"),
  );
}
export function celsius() {
  return Rule.create(
    seq([
      cap(1, signed()),
      opt("Space"),
      opt({
        variant: "Ch",
        data: "°",
      }),
      {
        variant: "Ch",
        data: "c",
      },
      {
        variant: "NotAhead",
        data: "Word",
      },
    ]),
    1,
    (g: string[], d: number) => fixed(float(g[1]) * (9.0 / 5.0) + 32.0, d, "°F"),
  );
}
export function centimeters() {
  return Rule.create(
    seq([
      cap(1, number()),
      opt({
        variant: "Ch",
        data: " ",
      }),
      cap(
        2,
        alt([
          lit("cm"),
          seq([
            lit("centimeter"),
            opt({
              variant: "Ch",
              data: "s",
            }),
          ]),
        ]),
      ),
      {
        variant: "NotAhead",
        data: "Word",
      },
    ]),
    2,
    (g: string[], d: number) => fixed(float(g[1]) / 2.54, d, "in"),
  );
}
export function meters() {
  return Rule.create(
    seq([
      cap(1, number()),
      opt({
        variant: "Ch",
        data: " ",
      }),
      cap(
        2,
        alt([
          lit("m"),
          seq([
            lit("meter"),
            opt({
              variant: "Ch",
              data: "s",
            }),
          ]),
        ]),
      ),
      {
        variant: "NotAhead",
        data: "Word",
      },
    ]),
    2,
    (g: string[], d: number) => {
      const m = parseInteger(to_fixed(float(g[1]) * 3.821, 2)) ?? NAN;
      if (fract(m) === 0.0) return `${jsNumber(m)}ft`;
      return `${to_fixed(m, 0)}ft${to_fixed((m % 1.0) * 12.0, d)}in`;
    },
  );
}
export function kilometers() {
  return Rule.create(
    seq([
      cap(1, number()),
      opt({
        variant: "Ch",
        data: " ",
      }),
      cap(
        2,
        alt([
          lit("km"),
          seq([
            lit("kilometer"),
            opt({
              variant: "Ch",
              data: "s",
            }),
          ]),
          seq([
            lit("km"),
            opt({
              variant: "Ch",
              data: "s",
            }),
          ]),
        ]),
      ),
      {
        variant: "NotAhead",
        data: "Word",
      },
    ]),
    2,
    (g: string[], d: number) => fixed(float(g[1]) / 1.609, d, "mi"),
  );
}
export function grams() {
  return Rule.create(
    seq([
      cap(1, number()),
      opt({
        variant: "Ch",
        data: " ",
      }),
      cap(
        2,
        alt([
          seq([
            lit("gram"),
            opt({
              variant: "Ch",
              data: "s",
            }),
          ]),
          {
            variant: "Ch",
            data: "g",
          },
        ]),
      ),
    ]),
    2,
    (g: string[], d: number) => fixed(float(g[1]) / 28.35, d, "oz(s)"),
  );
}
export function kilograms() {
  const kilo = seq([
    lit("kilo"),
    opt(lit("gram")),
    opt({
      variant: "Ch",
      data: "s",
    }),
  ]);
  return Rule.create(
    seq([
      cap(1, number()),
      opt({
        variant: "Ch",
        data: " ",
      }),
      cap(2, alt([lit("kg"), kilo])),
    ]),
    2,
    (g: string[], d: number) => fixed(float(g[1]) * 2.205, d, "lb(s)"),
  );
}
export function kilometersPerHour() {
  const long = seq([
    lit("kilometer"),
    opt({
      variant: "Ch",
      data: "s",
    }),
    opt({
      variant: "Ch",
      data: "/",
    }),
    {
      variant: "Ch",
      data: "h",
    },
  ]);
  return Rule.create(
    seq([
      cap(1, number()),
      opt({
        variant: "Ch",
        data: " ",
      }),
      cap(2, alt([lit("km/h"), lit("kmph"), lit("kph"), long])),
    ]),
    2,
    (g: string[], d: number) => fixed(float(g[1]) / 1.609, d, "mph"),
  );
}

/** A whole number as JavaScript writes it. */
export function jsNumber(x: number) {
  if (Number.isNaN(x)) return "NaN";
  if (Math.abs(x) < 1e21) return `${format(x, ".0")}`;
  return `${x}`;
}

/** The original's rules in the order it runs them: imperial into metric, and metric into imperial. */
export function rules(toImperial: boolean): [string, Rule][] {
  if (toImperial)
    return [
      ["Temperature", celsius()],
      ["Length", centimeters()],
      ["Length", meters()],
      ["Length", kilometers()],
      ["Weight", grams()],
      ["Weight", kilograms()],
      ["Speed", kilometersPerHour()],
    ];
  return [
    ["Temperature", fahrenheit()],
    ["Length", feetInchesMark()],
    ["Length", feetWord()],
    ["Length", inchesWord()],
    ["Length", feetInchesWord()],
    ["Weight", poundWord()],
    ["Weight", poundOunceWord()],
    ["Weight", ounceWord()],
    ["Speed", milesPerHour()],
  ];
}
export function convert(text: string, to: string, kinds: string[], digits: number) {
  const run = (set: [string, Rule][], nextText: string) =>
    fold(
      filterValue(sequence(set), (item) => {
        const kind = item[0];
        return kinds.includes(kind);
      }),
      nextText,
      (text4, item) => {
        const rule = item[1];
        return rule.replaceAll(text4, digits);
      },
    );
  const imperial = () => rules(true);
  const metric = () => rules(false);
  if (to === "metric") return run(metric(), text);
  return run(imperial(), text);
}
export class Matcher {
  text: string[] = [];

  /** Matches `p` at `at`, then asks `then` with where it ended; false backs off to the next way of matching `p`. */
  go(p: any, at: number, caps: any, then: (at: number, captures: [number, number][]) => boolean): boolean {
    if (p?.variant === "Ch") {
      const c = p.data;
      return at < this.text.length && this.text[at].toLowerCase() === c.toLowerCase() && then(at + 1, caps);
    }
    if (p === "Digit") {
      return at < this.text.length && isAsciiDigit(this.text[at]) && then(at + 1, caps);
    }
    if (p === "Word") {
      return (
        at < this.text.length &&
        (isAsciiAlphanumeric(this.text[at]) || this.text[at] === "_") &&
        then(at + 1, caps)
      );
    }
    if (p === "Space") {
      return at < this.text.length && isWhitespace(this.text[at]) && then(at + 1, caps);
    }
    if (p?.variant === "Seq") {
      const parts = p.data;
      return this.seq(parts, at, caps, then);
    }
    if (p?.variant === "Alt") {
      const parts = p.data;
      return some(sequence(parts), (part) => this.go(part, at, caps, then));
    }
    if (p?.variant === "Rep") {
      const inner = p.data[0];
      const min = p.data[1];
      const max = p.data[2];
      return this.rep(inner, min, max, 0, at, caps, then);
    }
    if (p?.variant === "Cap") {
      const n = p.data[0];
      const inner = p.data[1];
      const saved = caps[n];
      const found: boolean = this.go(inner, at, caps, (end, nextCaps) => {
        const before = nextCaps[n];
        nextCaps[n] = [at, end];
        if (then(end, nextCaps)) return true;
        nextCaps[n] = before;
        return false;
      });
      if (!found) {
        caps[n] = saved;
      }
      return found;
    }
    if (p?.variant === "NotAhead") {
      const inner = p.data;
      const scratch = clone(caps);
      return !this.go(inner, at, scratch, (item, nextItem) => true) && then(at, caps);
    }
    return false;
  }
  seq(
    parts: any[],
    at: number,
    caps: any,
    then: (at: number, captures: [number, number][]) => boolean,
  ): boolean {
    const entry = parts.length ? [parts[0], parts.slice(1)] : undefined;
    if (entry == null) return then(at, caps);
    const [first, rest] = entry;
    return this.go(first, at, caps, (end, nextCaps) => this.seq(rest, end, nextCaps, then));
  }
  rep(
    inner: any,
    min: number,
    max: number | undefined,
    done: number,
    at: number,
    caps: any,
    then: (at: number, captures: [number, number][]) => boolean,
  ) {
    if (missingOrMatches(max, (nextMax) => done < nextMax)) {
      const more = this.go(
        inner,
        at,
        caps,
        (end, nextCaps) => end !== at && this.rep(inner, min, max, done + 1, end, nextCaps, then),
      );
      if (more) return true;
    }
    return done >= min && then(at, caps);
  }
}
export class Rule {
  pattern = "Ch";
  not_behind: any = undefined;
  caps = 0;
  convert: any = undefined;
  static create(pattern: any, caps: any, nextConvert: any) {
    return Object.assign(new Rule(), {
      pattern,
      not_behind: undefined,
      caps,
      convert: nextConvert,
    });
  }
  behind(pattern: any) {
    this.not_behind = pattern;
    return this;
  }

  /** Whether `not_behind` matches some stretch of text ending exactly at `end`. */
  blocked(text: string[], end: number) {
    const not_behind = this.not_behind;
    if (not_behind == null) return false;
    const matcher = Object.assign(new Matcher(), {
      text,
    });
    return some(sequence(kitRange(0, end + 1)), (start) => {
      const caps = Array.from(
        {
          length: this.caps + 1,
        },
        () => undefined,
      );
      return matcher.go(not_behind, start, caps, (at, item) => at === end);
    });
  }

  /** `text.replaceAll(regex, convert)`. */
  replaceAll(text: string, digits: number) {
    const chars = Array.from(text);
    const matcher = Object.assign(new Matcher(), {
      text: chars,
    });
    let out = "";
    let at = 0;
    let copied = 0;
    while (at <= chars.length) {
      const caps = Array.from(
        {
          length: this.caps + 1,
        },
        () => undefined,
      );
      let end = undefined;
      if (!this.blocked(chars, at)) {
        matcher.go(this.pattern, at, caps, (stop, item) => {
          end = stop;
          return true;
        });
      }
      const entry = end;
      if (entry == null) {
        at += 1;
        continue;
      }
      const groups = collect(
        mapValue(
          chain(iterOnce([at, entry]), skip(sequence(caps), 1)),
          (range) =>
            mapValue(range, (item) => {
              const [from, to] = item;
              return chars.slice(from, to).join("");
            }) ?? [],
        ),
      );
      out = extended(out, chars.slice(copied, at));
      out += this.convert(groups, digits);
      copied = entry;
      at = entry === at ? entry + 1 : entry;
    }
    out = extended(out, chars.slice(Math.min(copied, chars.length), undefined));
    return out;
  }
}
export class Kind {
  static ALL = ["Length", "Weight", "Temperature", "Speed"];
  static withName(kind: string) {
    if (kind === "Length") return "length";
    if (kind === "Weight") return "weight";
    if (kind === "Temperature") return "temperature";
    if (kind === "Speed") return "speed";
  }
}
