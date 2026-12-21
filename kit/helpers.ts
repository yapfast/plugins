import { call, post, log, encodeUtf8, decodeUtf8 } from "@yapfast/sdk";
import type {
  Answer,
  Json,
  MessageView,
  HttpResponse,
  UploadBody,
  UploadForm,
  UploadFinish,
} from "@yapfast/sdk";

type Bytes = number[] | Uint8Array;
type Match = string | string[] | ((char: string) => unknown);
type Item<T> = unknown extends T
  ? T
  : T extends null | undefined
    ? never
    : T extends Sequence<infer V>
      ? V
      : T extends readonly (infer V)[]
        ? V
        : T extends Uint8Array
          ? number
          : T extends Record<string, infer V>
            ? [string, V]
            : T;
type Value<T> = unknown extends T
  ? T
  : T extends Sequence<infer V>
    ? V
    : Exclude<NonNullable<T>, { failure: unknown }>;

// Collections shared by the ports. A sequence owns its cursor. Ordinary
// arrays and optional values are kept distinct, including an empty array.

class Sequence<T> {
  index = 0;

  constructor(public values: T[]) {}
  [Symbol.iterator]() {
    return this.remaining()[Symbol.iterator]();
  }
  remaining() {
    return this.values.slice(this.index);
  }
  next() {
    return this.values[this.index++];
  }
  count() {
    return Math.max(this.values.length - this.index, 0);
  }
  take(n: number) {
    return iter(this.values.slice(this.index, n < 0 ? n : this.index + n));
  }
}

// Keep optional operations outside the class so each bundle only pays for
// the ones it imports. Callbacks see a snapshot, even if they move the cursor.

export function next_back<T>(seq: Sequence<T>) {
  return seq.values.pop();
}
export function nth<T>(seq: Sequence<T>, n: number) {
  seq.index += n;
  return seq.next();
}
export function enumerate<T>(seq: Sequence<T>) {
  return iter(seq.remaining().map((x, i): [number, T] => [i, x]));
}

export function position<T, R>(seq: Sequence<T>, fn: (value: T) => R) {
  return index(seq.remaining().findIndex(fn));
}

export function any<T, R>(seq: Sequence<T>, fn: (value: T) => R) {
  return seq.remaining().some(fn);
}

export function all<T, R>(seq: Sequence<T>, fn: (value: T) => R) {
  return seq.remaining().every(fn);
}

export function map_while<T, R>(seq: Sequence<T>, fn: (value: T) => R) {
  const a = [];
  for (const x of seq) {
    const value = fn(x);
    if (value == null) break;
    a.push(value);
  }
  return iter(a);
}

export function filter_map<T, R>(seq: Sequence<T>, fn: (value: T) => R) {
  return iter(
    seq
      .remaining()
      .map((x) => fn(x))
      .filter((x) => x != null),
  );
}

export function flat_map<T, R>(seq: Sequence<T>, fn: (value: T) => R) {
  return iter(seq.remaining().flatMap((x) => array(fn(x))));
}
export function flatten<T>(seq: Sequence<T[]>) {
  return flat_map(seq, to_owned);
}

export function find_map<T, R>(seq: Sequence<T>, fn: (value: T) => R) {
  for (const x of seq) {
    const value = fn(x);
    if (value != null) return value;
  }
}
export function rev<T>(seq: Sequence<T> | Iterable<T>) {
  const values: T[] = seq instanceof Sequence ? seq.remaining() : Array.from(seq);
  return iter(values.reverse());
}
export function chain<T, U>(seq: Sequence<T>, other: Iterable<U>) {
  return iter([...seq, ...array(other)]);
}
export function skip<T>(seq: Sequence<T>, n: number) {
  const start = n < 0 ? Math.max(seq.index, seq.values.length + n) : seq.index + n;
  return iter(seq.values.slice(start));
}

export function take_while<T, R>(seq: Sequence<T>, fn: (value: T) => R) {
  return seq.take(position(seq, (x) => !fn(x)) ?? seq.count());
}

function zip_sequence<T>(seq: Sequence<T>, other: unknown) {
  const a = array(other);
  return iter(seq.values.slice(seq.index, seq.index + a.length).map((x, i) => [x, a[i]]));
}
export function sum(seq: Sequence<number>) {
  return fold(seq, 0, (a, b) => a + b);
}

export function fold<T, U>(seq: Sequence<T>, init: U, fn: (total: U, value: T) => U) {
  return seq.remaining().reduce(fn, init);
}
function reduce<T>(seq: Sequence<T>, fn: (left: T, right: T) => T) {
  return seq.count() ? seq.remaining().reduce(fn) : undefined;
}

export function for_each<T, R>(seq: Sequence<T>, fn: (value: T) => R) {
  for (const x of seq) fn(x);
}
export function min<T>(seq: Sequence<T>) {
  return reduce(seq, (a, b) => (a < b ? a : b));
}
export function max<T>(seq: Sequence<T>) {
  return reduce(seq, (a, b) => (a > b ? a : b));
}

export function min_by_key<T>(seq: Sequence<T>, fn: (value: T) => string | number) {
  return reduce(seq, (a, b) => (fn(a) <= fn(b) ? a : b));
}

export function partition<T, R>(seq: Sequence<T>, fn: (value: T) => R) {
  const yes: T[] = [],
    no: T[] = [];
  for (const x of seq) (fn(x) ? yes : no).push(x);
  return [yes, no];
}
function array(x: any): any[] {
  return x == null
    ? []
    : x instanceof Sequence
      ? x.remaining()
      : Array.isArray(x)
        ? x
        : ArrayBuffer.isView(x)
          ? Array.from(x as Uint8Array)
          : [x];
}
export function items(x: any) {
  return x == null ? [] : x[Symbol.iterator] ? x : Object.entries(x);
}

export function iter<T>(x: T): Sequence<Item<T>>;
export function iter(x: unknown) {
  return x instanceof Sequence ? x : new Sequence(object(x) ? Object.entries(x) : array(x));
}

export const iter_once = <T>(x: T) => new Sequence([x]),
  collect = <T>(x: Iterable<T>) => (x instanceof Sequence ? x.remaining() : [...x]),
  dictionary = <T>(x: Iterable<readonly [PropertyKey, T]>) => Object.fromEntries(x),
  unique = <T>(x: Iterable<T>) => [...new Set(x)],
  joinText = <T>(x: Iterable<T>) => collect(x).join("");
export function range(start: number, end?: number) {
  if (end === undefined || end - start > 1000000)
    return {
      start,
      end,
      [Symbol.iterator]: function* () {
        for (let i = start; i < (end ?? Infinity); i++) yield i;
      },
    };
  return Object.assign(iter(Array.from({ length: Math.max(0, end - start) }, (_, i) => start + i)), {
    start,
    end,
  });
}
// The compatibility helpers accept dynamic records from older ports.
// Preserve prototypes for stored models and never follow inherited fields.
export function clone<T>(x: T): T;
export function clone(x: any): any {
  if (x instanceof RegExp) return new RegExp(x.source, x.flags);
  if (x == null || typeof x !== "object" || x instanceof Sequence) return x;
  if (ArrayBuffer.isView(x)) return (x as Uint8Array).slice();
  if (Array.isArray(x)) return x.map(clone);
  const copy = Object.create(Object.getPrototypeOf(x));
  for (const k of Object.keys(x))
    Object.defineProperty(copy, k, {
      value: clone(x[k]),
      writable: true,
      configurable: true,
      enumerable: true,
    });
  return copy;
}
export const equal = (a: any, b: any): boolean =>
  a === b ||
  ((ArrayBuffer.isView(a) || ArrayBuffer.isView(b)) &&
    a?.length === b?.length &&
    a?.every((v: unknown, i: number) => v === b[i])) ||
  (a == null && b == null) ||
  (a != null &&
    b != null &&
    typeof a === "object" &&
    typeof b === "object" &&
    Array.isArray(a) === Array.isArray(b) &&
    Object.keys(a).length === Object.keys(b).length &&
    Object.keys(a).every((k) => has(b, k) && equal(a[k], b[k])));

export const has = <K extends PropertyKey>(
  x: unknown,
  key: K,
): x is Record<K, K extends "ok" ? Json : unknown> => x != null && Object.hasOwn(x, key);
export const object = (x: unknown): x is Record<string, any> =>
    x != null && typeof x === "object" && !Array.isArray(x) && !ArrayBuffer.isView(x),
  to_owned = <T>(x: T) => x,
  as_slice = to_owned,
  as_deref = to_owned;
export const len = (x: any) =>
    x == null ? 0 : x instanceof Sequence ? x.count() : (x.length ?? Object.keys(x).length),
  is_empty = (x: any) => (typeof x?.isEmpty === "function" ? x.isEmpty() : !len(x));
type Refusal = { error: { message: string } } | { denied: { reason: string } };
export function reason(answer: Refusal): string;
export function reason(answer: Answer<unknown>): string | undefined;
export function reason(answer: Answer<unknown>) {
  if (answer === "unsupported") return;
  if ("error" in answer) return answer.error.message;
  if ("denied" in answer) return answer.denied.reason;
}

export const error = <T>(failure: T) => ({ failure });

export const failed = (x: unknown): x is { failure: string } => has(x, "failure");
export const ok = <T>(x: T) => (failed(x) ? undefined : (x as Exclude<T, { failure: unknown }>)),
  err = (x: any) => x?.failure,
  is_ok = (x: unknown) => !failed(x),
  is_err = failed;
export const ok_or = <T>(x: T, why: string) => x ?? error(why),
  ok_or_else = <T>(x: T, fn: () => string) => x ?? error(fn()),
  map_err = <T>(x: T, fn: (reason: string) => string) =>
    failed(x) ? error(fn(x.failure)) : (x as Exclude<T, { failure: unknown }>);
class EarlyReturn {
  constructor(public value: any) {}
}
export function checkResult<T>(x: T): Exclude<T, { failure: unknown }>;
export function checkResult(x: unknown) {
  if (failed(x)) throw new EarlyReturn(x);
  return x;
}
export function requireValue<T>(x: T): Exclude<NonNullable<T>, { failure: unknown }>;
export function requireValue(x: unknown) {
  if (x == null || failed(x)) throw new EarlyReturn(x);
  return x;
}
export function propagate(x: unknown) {
  if (x instanceof EarlyReturn) return x.value;
  throw x;
}
export function otherwise<T, R>(
  x: T,
  fn: (reason?: string) => R,
): Exclude<NonNullable<T>, { failure: unknown }> | R;
export function otherwise(x: unknown, fn: (reason?: string) => unknown) {
  if (x == null) return fn();
  return failed(x) ? fn(x.failure) : x;
}

// A plain array is a single value here. Only a sequence maps over its elements.
type Mapped<T, R> = unknown extends T
  ? T
  : T extends Sequence<unknown>
    ? Sequence<R>
    : T extends null | undefined | { failure: unknown }
      ? T
      : R;
export function map<T, R>(x: T, fn: (value: Value<T>) => R): Mapped<T, R>;
export function map(x: unknown, fn: (value: any) => unknown) {
  if (x instanceof Sequence) return iter(x.remaining().map((value) => fn(value)));
  return x == null || failed(x) ? x : fn(x);
}
export const and_then = map;

export function filter<T>(
  x: T,
  fn: (value: Value<T>) => unknown,
): unknown extends T ? T : T extends Sequence<unknown> ? T : T | undefined;
export function filter(x: unknown, fn: (value: any) => unknown) {
  if (x instanceof Sequence) return iter(x.remaining().filter(fn));
  return x != null && fn(x) ? x : undefined;
}

export const map_or = <T, R, D>(x: T, d: D, fn: (value: NonNullable<T>) => R) =>
    x == null || failed(x) ? d : fn(x),
  map_or_else = <T, R, D>(x: T, d: (reason?: string) => D, fn: (value: NonNullable<T>) => R) =>
    x == null || failed(x) ? d(failed(x) ? x.failure : undefined) : fn(x);

export const is_some_and = <T, R>(x: T, fn: (value: NonNullable<T>) => R) => x != null && Boolean(fn(x)),
  is_none_or = <T, R>(x: T, fn: (value: NonNullable<T>) => R) => x == null || Boolean(fn(x));
// Use own fields for data supplied by the host or restored from storage.
export function get(x: any, k: any) {
  if (x == null) return;
  if (k?.start != null && k[Symbol.iterator])
    return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length
      ? x.slice(k.start, k.end)
      : undefined;
  if (has(x, k)) return x[k];
}
export const get_mut = get,
  contains_key = (object: unknown, key: unknown): boolean => has(object, String(key)),
  first = <T>(x: ArrayLike<T> | null | undefined) => x?.[0],
  last = (x: any) =>
    x instanceof Sequence ? x.values.at(-1) : typeof x?.last === "function" ? x.last() : x?.at(-1),
  front = first;
export const keys = (x: object) => iter(Object.keys(x)),
  values = <T>(x: Record<string, T> | T[]) => iter(Object.values(x));
export function insert(x: any, key: any, value?: any) {
  if (Array.isArray(x)) {
    if (arguments.length === 2) {
      if (contains(x, key)) return false;
      x.push(key);
      return true;
    }
    x.splice(key, 0, value);
    return;
  }
  const prev = get(x, key);
  Object.defineProperty(x, key, { value, configurable: true, writable: true, enumerable: true });
  return prev;
}
export function remove(x: any, k: any) {
  if (Array.isArray(x)) {
    const i = typeof k === "number" ? k : x.findIndex((v) => equal(v, k));
    return i >= 0 ? x.splice(i, 1)[0] : undefined;
  }
  const v = get(x, k);
  delete x[k];
  return v;
}
export function entry(x: any, key: any) {
  const put = (make: () => unknown) => {
    if (!has(x, key)) insert(x, key, make());
    return x[key];
  };
  return {
    orInsert: (v: unknown) => put(() => v),
    orDefault: () => put(() => []),
    orInsertWith: put,
    andModify(fn: (item: any) => void) {
      if (has(x, key)) fn(x[key]);
      return this;
    },
  };
}
export function append(x: any, v: any) {
  if (typeof x === "string") return x + v;
  x.push(v);
  return x;
}
export const clear = (x: unknown) =>
  typeof x === "string" ? "" : Array.isArray(x) ? [] : Object.create(null);

export function take<T>(x: T, replace: (replacement: T) => void) {
  replace(typeof x === "boolean" ? false : x == null || object(x) ? undefined : clear(x));
  return x;
}
export function extend(x: any, more: any) {
  const values = more instanceof Uint8Array ? more : array(more);
  if (Array.isArray(x)) {
    for (const v of values) x.push(v);
  } else {
    for (const pair of values) {
      const [key, value] = pair as [string, unknown];
      insert(x, key, value);
    }
  }
}
export const extend_from_slice = extend,
  push_back = append,
  push_front = <T>(x: T[], v: T) => x.unshift(v),
  pop_front = <T>(x: T[]) => x.shift();

export function retain<T>(
  x: T,
  fn: (
    value: unknown extends T ? T : T extends (infer V)[] ? V : string,
    item: T extends Record<string, infer V> ? V : never,
  ) => unknown,
): void;
export function retain(x: any, fn: (...args: any[]) => unknown) {
  if (Array.isArray(x)) {
    let i = 0;
    for (const v of x) if (fn(v)) x[i++] = v;
    x.length = i;
  } else for (const k of Object.keys(x)) if (!fn(k, x[k])) delete x[k];
}
export function truncate(x: unknown[], n: number) {
  if (x.length > n) x.length = n;
}
export function drain<T>(x: T[], r: { values?: number[]; start?: number; end?: number }) {
  const a = r.values ?? [];
  return iter(x.splice(a[0] ?? r.start ?? 0, r.end == null ? x.length : a.length));
}
export const cmp = (a: any, b: any) => (a < b ? -1 : a > b ? 1 : 0),
  partial_cmp = cmp;

export const sort_by_key = <T>(x: T[], fn: (value: T) => unknown) => x.sort((a, b) => cmp(fn(a), fn(b)));

export const sort_by = <T>(x: T[], fn: (a: T, b: T) => number) => x.sort(fn),
  sort_unstable = <T>(x: T[]) => x.sort(cmp);
export function dedup<T>(x: T[]) {
  let i = 0;
  for (const v of x) if (!i || !equal(x[i - 1], v)) x[i++] = v;
  x.length = i;
}
export const concat = (x: any[]) => (x.some(Array.isArray) ? x.flat() : x.join(""));
export function as_str(x: string | { start(): number; text: string }): string;
export function as_str<T>(x: T): T extends string ? string : string | undefined;
export function as_str(x: any): string | undefined {
  return x instanceof Sequence
    ? joinText(x)
    : typeof x === "string"
      ? x
      : typeof x?.start === "function"
        ? x.text
        : undefined;
}
export const as_bool = (x: unknown) => (typeof x === "boolean" ? x : undefined),
  as_array = (x: unknown) => (Array.isArray(x) ? x : undefined),
  as_object = (x: unknown) => (object(x) ? x : undefined),
  as_object_mut = as_object;
export const is_object = object,
  is_string = (x: unknown) => typeof x === "string",
  as_f64 = (x: unknown) => (typeof x === "number" && Number.isFinite(x) ? x : undefined),
  as_u64 = (x: unknown) => (typeof x === "number" && Number.isInteger(x) && x >= 0 ? x : undefined),
  as_i64 = (x: unknown) => (typeof x === "number" && Number.isInteger(x) ? x : undefined);
export function json(x: unknown) {
  try {
    return JSON.parse(String(x));
  } catch (e) {
    return error(String(e));
  }
}
export const json_to_string = JSON.stringify,
  json_to_string_pretty = (x: unknown) => JSON.stringify(x, null, 2),
  json_from_slice = (x: Bytes) => json(String(from_utf8(x))),
  json_Map_new = () => Object.create(null);
export const to_string = (x: unknown) => (typeof x === "object" ? JSON.stringify(x) : String(x)),
  trim = (x: string | null | undefined) => x?.trim() ?? "";
export function format(x: unknown, spec: string) {
  if (spec === "0<3") return String(x).padEnd(3, "0");
  if (spec === "+") return (Number(x) >= 0 ? "+" : "") + x;
  if (spec === "?") return JSON.stringify(x);
  const m = /^0?(\d*)(?:\.(\d+))?([xXb]?)$/.exec(spec);
  if (!m) return String(x);
  let out = m[3]
    ? Number(x).toString(m[3] === "b" ? 2 : 16)
    : m[2]
      ? Number(x).toFixed(Number(m[2]))
      : String(x);
  return (m[3] === "X" ? out.toUpperCase() : out).padStart(Number(m[1]), spec.startsWith("0") ? "0" : " ");
}
export const integer = (x: string | number) =>
    typeof x === "string" && [...x].length === 1 ? (x.codePointAt(0) ?? 0) : Math.trunc(Number(x)),
  MAX = Number.MAX_SAFE_INTEGER,
  MIN = Number.MIN_SAFE_INTEGER,
  NAN = NaN;
export const parse = (x: string | undefined) => (x != null && /^[+-]?\d+$/.test(x) ? Number(x) : undefined),
  decimal = (x: string) => (x !== "" && Number.isFinite(+x) ? +x : undefined),
  from_str_radix = (x: unknown, b: number) => {
    const result = parseInt(String(x), b);
    return Number.isNaN(result) ? undefined : result;
  };
export const saturating_add = (x: number, y: number) => Math.min(MAX, x + y),
  saturating_mul = (x: number, y: number) => Math.min(MAX, x * y),
  abs_diff = (a: number, b: number) => Math.abs(a - b),
  checked_add = (a: number, b: number) => (a + b > MAX ? undefined : a + b),
  checked_sub = (a: number, b: number) => (a < b ? undefined : a - b);
export const wrapping_add = (a: number, b: number) => (a + b) >>> 0,
  wrapping_mul = (a: number, b: number) => Math.imul(a, b) >>> 0,
  div_euclid = (a: number, b: number) => Math.floor(a / b),
  rem_euclid = (a: number, b: number) => ((a % b) + b) % b,
  div_ceil = (a: number, b: number) => Math.ceil(a / b),
  clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n)),
  is_finite = Number.isFinite;
export const chars = (x: string) => iter(Array.from(x)),
  char_indices = (x: string) => {
    let i = 0;
    return iter(
      Array.from(x, (c) => {
        const pair: [number, string] = [i, c];
        i += c.length;
        return pair;
      }),
    );
  };
const char = (x: string | number) => (typeof x === "number" ? String.fromCharCode(x) : x);
export const is_whitespace = (x: string | number) => /^\s$/u.test(char(x)),
  is_alphanumeric = (x: string | number) => /^[\p{L}\p{N}]$/u.test(char(x)),
  is_alphabetic = (x: string | number) => /^\p{L}$/u.test(char(x)),
  is_uppercase = (x: string | number) => /^\p{Lu}$/u.test(char(x)),
  is_lowercase = (x: string | number) => /^\p{Ll}$/u.test(char(x));
export const is_ascii = (x: string | number) => /^[\x00-\x7f]*$/.test(char(x)),
  is_ascii_whitespace = (x: string | number) => /^[\t\n\r\f ]$/.test(char(x)),
  is_ascii_digit = (x: string | number) => /^\d$/.test(char(x)),
  is_ascii_hexdigit = (x: string | number) => /^[a-fA-F0-9]$/.test(char(x)),
  is_ascii_alphanumeric = (x: string | number) => /^[\da-zA-Z]$/.test(char(x)),
  is_ascii_uppercase = (x: string | number) => /^[A-Z]$/.test(char(x)),
  eq_ignore_ascii_case = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
export const len_utf8 = (x: unknown) => String(x).length,
  is_char_boundary = (x: string, i: number) => i <= x.length && !/[\udc00-\udfff]/.test(x[i]),
  to_digit = from_str_radix,
  from_u32 = String.fromCodePoint;

function index(i: number) {
  return i < 0 ? undefined : i;
}
function test(p: Match, c: string) {
  return typeof p === "function" ? p(c) : Array.isArray(p) ? p.includes(c) : p === c;
}

export function find<T>(
  x: T,
  p:
    | string
    | string[]
    | ((value: unknown extends T ? T : T extends Sequence<infer V> ? V : string) => unknown),
): any;
export function find(x: any, p: any) {
  if (x instanceof Sequence) {
    while (x.count()) {
      const v = x.next();
      if (p(v)) return v;
    }
    return;
  }
  if (typeof x !== "string") return x.find(p);
  if (typeof p === "string") return index(x.indexOf(p));
  for (let i = 0; i < x.length; i++) if (test(p, x[i])) return i;
}
export function rfind(x: string, p: Match) {
  if (typeof p === "string") return index(x.lastIndexOf(p));
  for (let i = x.length - 1; i >= 0; i--) if (test(p, x[i])) return i;
}
export function contains(x: any, y: any) {
  if (x instanceof Sequence) return x.values.includes(y);
  if (x?.start != null && x?.end != null) return y >= x.start && y < x.end;
  if (typeof x === "string" && typeof y !== "string") return find(x, y) != null;
  return Array.isArray(x) && typeof y === "object" ? x.some((v) => equal(v, y)) : (x?.includes(y) ?? false);
}
export const starts_with = (x: any, p: any) =>
    typeof x !== "string" && typeof p !== "function"
      ? p.every((v: unknown, i: number) => x[i] === v)
      : typeof p === "string"
        ? x.startsWith(p)
        : test(p, x[0]),
  ends_with = (x: any, p: any) =>
    typeof x !== "string" && typeof p !== "function"
      ? p.every((v: unknown, i: number) => x[i + x.length - p.length] === v)
      : typeof p === "string"
        ? x.endsWith(p)
        : test(p, x.at(-1));
export function strip_prefix(x: string, p: Match): string | undefined;
export function strip_prefix<T extends Bytes>(x: T, p: Bytes): T | undefined;
export function strip_prefix(x: string | Bytes, p: Match | Bytes) {
  if (!starts_with(x, p)) return;
  const length = typeof p === "function" || (typeof x === "string" && Array.isArray(p)) ? 1 : p.length;
  return x.slice(length);
}
export const strip_suffix = (x: string, p: Match) =>
  ends_with(x, p) ? x.slice(0, x.length - (typeof p === "string" ? p.length : 1)) : undefined;
export function trim_start_matches(x: string, p: Match) {
  if (typeof p === "string" && p.length > 1) {
    while (x.startsWith(p)) x = x.slice(p.length);
    return x;
  }
  let i = 0;
  while (i < x.length && test(p, x[i])) i++;
  return x.slice(i);
}
export function trim_end_matches(x: string, p: Match) {
  if (typeof p === "string" && p.length > 1) {
    while (x.endsWith(p)) x = x.slice(0, -p.length);
    return x;
  }
  let i = x.length;
  while (i && test(p, x[i - 1])) i--;
  return x.slice(0, i);
}
export const trim_matches = (x: string, p: Match) => trim_start_matches(trim_end_matches(x, p), p);
function halves(x: string, p: Match, i: number | undefined): [string, string] | undefined {
  if (i != null) return [x.slice(0, i), x.slice(i + (typeof p === "string" ? p.length : 1))];
}
export const split_once = (x: string, p: Match) => halves(x, p, find(x, p)),
  rsplit_once = (x: string, p: Match) => halves(x, p, rfind(x, p));
export function split(x: string, p: Match) {
  if (typeof p === "string") return iter(x.split(p));
  const out = [];
  let start = 0;
  for (let i = 0; i < x.length; i++)
    if (test(p, x[i])) {
      out.push(x.slice(start, i));
      start = i + 1;
    }
  out.push(x.slice(start));
  return iter(out);
}
export const rsplit = (x: string, p: Match) => rev(split(x, p)),
  split_whitespace = (x: string) => iter(x.trim() ? x.trim().split(/\s+/) : []),
  lines = (x: string) => iter(x ? x.replace(/\r?\n$/, "").split(/\r?\n/) : []);
export function splitn(x: string, n: number, p: Match) {
  const a = [];
  while (a.length < n - 1) {
    const pair = split_once(x, p);
    if (!pair) break;
    a.push(pair[0]);
    x = pair[1];
  }
  return iter([...a, x]);
}
export function replace(x: string | Pattern, p: Match, v: string) {
  if (x instanceof Pattern) return String(p).replace(new RegExp(x.re.source, x.re.flags.replace("g", "")), v);
  return typeof p === "string" ? x.split(p).join(v) : Array.from(x, (c) => (test(p, c) ? v : c)).join("");
}
export const replacen = (x: string, p: Match, v: string, n: number) => [...splitn(x, n + 1, p)].join(v),
  repeat = (x: string, n: number) => x.repeat(n);
export function match_indices(x: string, p: Match) {
  const a: [number, string][] = [];
  for (let i = 0; i < x.length; ) {
    const j = find(x.slice(i), p);
    if (j == null) break;
    const s = typeof p === "string" ? p : x[i + j];
    a.push([i + j, s]);
    i += j + Math.max(s.length, 1);
  }
  return iter(a);
}
export const matches = (x: string, p: Match) => map(match_indices(x, p), (pair) => pair[1]);

export const as_bytes = encodeUtf8,
  into_bytes = encodeUtf8,
  bytes = (text: string) => iter(encodeUtf8(text));

function decodeBytes(a: Bytes, lossy: boolean) {
  const bytes = a instanceof Uint8Array ? a : new Uint8Array(a);
  return decodeUtf8(bytes, lossy) ?? error("invalid UTF-8");
}
export const from_utf8 = (a: Bytes) => decodeBytes(a, false),
  from_utf8_lossy = (a: Bytes) => decodeUtf8(a instanceof Uint8Array ? a : new Uint8Array(a), true) ?? "",
  from_utf16 = (a: Bytes) => String.fromCharCode(...a);
export function base64_encode(data: string | Bytes) {
  const bytes = typeof data === "string" ? encodeUtf8(data) : data;
  return (bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)).toBase64();
}

export function hydrate<T extends object, F>(target: T, fields: F): T & F;
export function hydrate(target: object, fields: unknown) {
  for (const [key, value] of Object.entries(fields ?? {}))
    if (!key.startsWith("$") && key !== "__proto__" && key !== "constructor") insert(target, key, value);
  return target;
}
export function records<T extends object>(data: unknown, Type: new () => T) {
  return Object.fromEntries(Object.entries(data ?? {}).map(([k, v]) => [k, hydrate(new Type(), v)]));
}
export function base64_decode(s: unknown) {
  // The native decoder skips whitespace. Wire values must be contiguous.
  if (typeof s !== "string" || /\s/.test(s)) return;
  try {
    return Uint8Array.fromBase64(s);
  } catch (e) {
    if (!(e instanceof SyntaxError)) throw e;
  }
}
export const from_be_bytes = (a: Bytes) => {
    let value = 0;
    for (const byte of a) value = value * 256 + byte;
    return value;
  },
  from_le_bytes = (a: Bytes) => from_be_bytes([...a].reverse()),
  to_le_bytes = (x: number, n = 4) => Array.from({ length: n }, (_, i) => (x >>> (i * 8)) & 255),
  to_be_bytes = (x: number, n?: number) => to_le_bytes(x, n).reverse();
export const call_send = call;
export function call_value<T>(reply: Answer<T>) {
  return reply !== "unsupported" && "ok" in reply ? reply.ok : error(reason(reply) ?? "unsupported");
}
export const log_warn = (x: string) => log(x, "warn"),
  log_info = log;
export const timers_after = (interval_ms: number, tag: string) => call("timers.after", { interval_ms, tag }),
  timers_every = (interval_ms: number, tag: string) => call("timers.every", { interval_ms, tag }),
  timers_cancel = (tag: string) => call("timers.cancel", { tag });
export class HttpRequest {
  headers: [string, string][] = [];
  declare body_base64?: string;
  declare body_upload?: UploadBody;
  declare tag?: string;
  constructor(
    public method: string,
    public url: string,
  ) {}
  withHeader(name: string, value: string) {
    this.headers.push([name, value]);
    return this;
  }
  withBody(value: Bytes | string) {
    this.body_base64 = base64_encode(value);
    return this;
  }
  withUpload(upload: number, form?: Omit<UploadForm, "fields"> & { fields?: string[][] }) {
    this.body_upload = { upload, replacement: false, form: form as UploadForm };
    return this;
  }
  withTag(tag: string) {
    this.tag = tag;
    return this;
  }
}
export function isHttpResponse(value: unknown): value is Partial<HttpResponse> & { status: number } {
  return object(value) && typeof value.status === "number";
}
export const http_HttpRequest_get = (url: string) => new HttpRequest("GET", url),
  http_HttpRequest_post = (url: string) => new HttpRequest("POST", url),
  http_HttpResponse_is_success = (x: unknown): x is Partial<HttpResponse> & { status: number } =>
    isHttpResponse(x) && x.status >= 200 && x.status < 300;
// Successful messages.get and messages.history replies use the SDK's MessageView.

export function isMessage(value: unknown): value is MessageView {
  return (
    object(value) &&
    typeof value.id === "string" &&
    typeof value.room === "string" &&
    typeof value.body === "string" &&
    typeof value.author?.id === "string"
  );
}
export const message = (event: { payload?: any }) =>
  event.payload?.id && event.payload?.author ? event.payload : undefined;
export const clipboard_write = (text: string) => call("clipboard.write", { text });
export const discord_is_snowflake = (id: string) => /^\d{1,20}$/.test(id),
  discord_server_id = (id: string | undefined) =>
    String(id)
      .trim()
      .replace(/^discord:(\d{1,20})$/, "$1"),
  discord_person_id = (id: string | undefined) => discord_server_id(id).replace(/^<@!?(\d{1,20})>$/, "$1"),
  discord_message_id = (id: string | undefined) => /^(?:d:)?(\d{1,20})$/.exec(String(id).trim())?.[1],
  discord_room_parts = (id: string) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
export function discord_snowflake_ms(id: string) {
  let key = discord_message_id(id) ?? discord_person_id(id);
  if (discord_is_snowflake(key)) return Number(BigInt(key) >> 22n) + 1420070400000;
}
export const discord_emoji_url = (id: string, animated?: boolean) =>
  "https://cdn.discordapp.com/emojis/" + id + (animated ? ".gif" : ".png");
export const discord_Emoji_custom = (name: string, id: string, animated: boolean) => ({
  name,
  id,
  animated,
  key: name + ":" + id,
  url: discord_emoji_url(id, animated),
});
export function discord_Emoji_parse(text: string) {
  let s = text.trim(),
    match = /^<?(a?):?([\w~]+):(\d{1,20})>?$/.exec(s);
  if (match) return discord_Emoji_custom(match[2], match[3], !!match[1]);
  if (s && !/^:[^:]+:$/.test(s)) return { key: s, name: s, animated: false };
}
export function uploads_read(upload: number, offset: number, length: number) {
  const reply = call("uploads.read", { upload, offset, length });
  if (!has(reply, "ok")) return error(reason(reply) ?? "unsupported");
  const piece = base64_decode(reply.ok.data_base64);
  if (!piece) return error("invalid upload data");
  return [piece, reply.ok.bytes, reply.ok.eof] as const;
}
export function uploads_write(upload: number, offset: number, data: Bytes) {
  const result = call_value(call("uploads.write", { upload, offset, data_base64: base64_encode(data) }));
  if (failed(result)) return result;
  return result?.written ?? error("missing upload acknowledgement");
}
export const uploads_finish = (upload: number, send: string, name?: string, insert?: string) =>
  call_value(
    call("uploads.finish", { upload, send: send.toLowerCase() as UploadFinish["send"], name, insert }),
  );

export function increment(x: Record<string, number>, key: string, by: number) {
  insert(x, key, (get(x, key) ?? 0) + by);
}
export const std_collections_HashMap_from = Object.fromEntries,
  ptr_eq = (a: unknown, b: unknown) => a === b,
  fract = (x: number) => x - Math.trunc(x),
  is_control = (c: string) => /^\p{Cc}$/u.test(c);
export function chunks<T extends string | Uint8Array | unknown[]>(a: T, n: number): Sequence<T>;
export function chunks(a: string | Uint8Array | unknown[], n: number) {
  const parts = [];
  for (let i = 0; i < a.length; i += n) parts.push(a.slice(i, i + n));
  return iter(parts);
}
export const chunks_exact = <T extends Bytes | string | unknown[]>(a: T, n: number) =>
  chunks(a.slice(0, a.length - (a.length % n)) as T, n);
export function resize<T>(a: T[], n: number, v: T) {
  while (a.length < n) a.push(clone(v));
  truncate(a, n);
}

export function http_body(response: unknown): Bytes | { failure: string } {
  if (!isHttpResponse(response)) return error("invalid HTTP response");
  if (response.body_base64 != null) return base64_decode(response.body_base64) ?? error("invalid base64");
  const out: number[] = [],
    body = response.body_id;
  if (body == null) return out;
  try {
    while (out.length <= (response.bytes ?? 0)) {
      const r = call("http.read", { body, offset: out.length });
      if (!has(r, "ok")) return error(reason(r) ?? "unsupported");
      const bytes = base64_decode(r.ok.data_base64);
      if (!bytes) return error("invalid base64");
      extend(out, bytes);
      if (!bytes.length || r.ok.eof) return out;
    }
    return error("invalid response size");
  } finally {
    post("http.release", { body });
  }
}

export function enumName(name: unknown) {
  return String(name)
    .replace(/^P(\d+)$/, "$1")
    .replace(/([a-z])([A-Z])/g, "$1_$2")
    .toLowerCase();
}

export function zip<X, Y>(
  x: X,
  y: Y,
): X extends Sequence<infer T> ? Sequence<[T, Item<Y>]> : [X, Y] | undefined;
export function zip(x: unknown, y: unknown) {
  return x instanceof Sequence ? zip_sequence(x, y) : x == null || y == null ? undefined : [x, y];
}
export const is_ok_and = <T, R>(x: T, fn: (value: Exclude<T, { failure: unknown }>) => R) =>
  !failed(x) && fn(x as Exclude<T, { failure: unknown }>);

export function rotate_left(x: number, n: number): number;
export function rotate_left(x: unknown[], n: number): void;
export function rotate_left(x: number | unknown[], n: number) {
  if (typeof x === "number") return ((x << n) | (x >>> (32 - n))) >>> 0;
  x.push(...x.splice(0, n));
}

export function extended(x: any, more: any) {
  if (typeof x === "string") return x + [...array(more)].join("");
  extend(x, more);
  return x;
}
export const split_at = <T extends Bytes | string | unknown[]>(x: T, n: number) =>
    [x.slice(0, n), x.slice(n)] as [T, T],
  checked_add_signed = (x: number, n: number) => (x + n >= 0 ? x + n : undefined),
  saturating_add_signed = (x: number, n: number) => Math.max(0, x + n),
  split_off = (x: any, n: number) =>
    Array.isArray(x) ? x.splice(n) : Object.fromEntries(Object.entries(x).filter(([k]) => Number(k) >= n)),
  partition_point = <T>(x: T[], fn: (value: T) => unknown) => index(x.findIndex((v) => !fn(v))) ?? x.length,
  values_mut = values,
  difference = <T>(a: T[], b: T[]) => iter(a.filter((v) => !b.includes(v)));
export const header = (x: unknown, key: string) => {
  if (!object(x) || !Array.isArray(x.headers)) return;
  for (const pair of x.headers)
    if (
      Array.isArray(pair) &&
      typeof pair[0] === "string" &&
      typeof pair[1] === "string" &&
      eq_ignore_ascii_case(pair[0], key)
    )
      return pair[1];
};
export function swap<T>(x: T[], a: number, b: number) {
  [x[a], x[b]] = [x[b], x[a]];
}
export function binary_search_by_key<T, K>(x: T[], k: K, fn: (value: T) => K) {
  const i = partition_point(x, (v) => fn(v) < k);
  return i < x.length && fn(x[i]) === k ? i : error(i);
}
export const binary_search = <T>(x: T[], k: T) => binary_search_by_key(x, k, to_owned);

export const split_inclusive = (x: string, p: Match) => {
  const a = [];
  let i = 0;
  for (const [at, s] of match_indices(x, p)) {
    a.push(x.slice(i, at + s.length));
    i = at + s.length;
  }
  if (i < x.length) a.push(x.slice(i));
  return iter(a);
};
export const actions_reply_ping = (room: string, ping: boolean) => {
  const reply = call("composer.reply_ping", { room, ping });
  return has(reply, "ok") ? reply.ok : undefined;
};

export const discord_room = (room: string) => call_value(call("rooms.get", { room }));

export class OnceCell {
  declare value?: unknown;
  getOrInit<T>(fn: () => T): T {
    if (!has(this, "value")) this.value = fn();
    return this.value as T;
  }
}
export const escapePattern = (text: string) => text.replace(/[.*+?^$@{}()|[\]\\]/g, "\\$&");
export class Pattern {
  flags = "";
  declare limit?: number;
  declare re: RegExp;
  constructor(public source: string) {}
  caseInsensitive(yes: boolean) {
    if (yes) this.flags += "i";
    return this;
  }
  multiLine(yes: boolean) {
    if (yes) this.flags += "m";
    return this;
  }
  dotMatchesNewLine(yes: boolean) {
    if (yes) this.flags += "s";
    return this;
  }
  sizeLimit(limit: number) {
    this.limit = limit;
    return this;
  }
  build() {
    if (this.source.length > (this.limit ?? 65536)) return error("Pattern too long");
    try {
      this.re = new RegExp(
        this.source.replace(/^\(\?i\)/, ""),
        this.flags + (this.source.startsWith("(?i)") && !this.flags.includes("i") ? "i" : "") + "g",
      );
      return this;
    } catch (e) {
      return error(String(e));
    }
  }
  isMatch(text: string) {
    this.re.lastIndex = 0;
    return this.re.test(text);
  }
  replaceAll(text: string, replacement: string) {
    return text.replace(
      this.re,
      replacement.replace(/\x24\{(\d+)\}/g, (_, n) => "$" + n),
    );
  }
  findIter(text: string) {
    return iter(
      [...text.matchAll(this.re)].map((m) => ({
        text: m[0],
        start: () => m.index,
        $end: () => m.index + m[0].length,
      })),
    );
  }
  captures(text: string) {
    this.re.lastIndex = 0;
    return this.re.exec(text) ?? undefined;
  }
}
export const pattern = (s: string) => new Pattern(s).build();

export function restore<T extends object>(target: T, stored: unknown) {
  if (object(stored))
    for (const key of Object.keys(stored)) {
      if (!has(target, key)) continue;
      (target as Record<string, unknown>)[key] =
        object(target[key]) && object(stored[key]) ? restore(target[key], stored[key]) : stored[key];
    }
  return target;
}

export function emojiMarkup(e: Record<string, unknown>) {
  return e.id ? "<" + (e.animated ? "a" : "") + ":" + e.name + ":" + e.id + ">" : String(e.key ?? "");
}

// Discord permission flags extend past JavaScript's 32-bit bitwise operators.
export const bitAnd = (a: number, b: number) => Number(BigInt(a ?? 0) & BigInt(b ?? 0));
export const bitOr = (a: number, b: number) => Number(BigInt(a ?? 0) | BigInt(b ?? 0));
export const bitRemove = (a: number, b: number) => Number(BigInt(a ?? 0) & ~BigInt(b ?? 0));
