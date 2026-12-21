import { call, post, log, encodeUtf8, decodeUtf8 } from "@yapfast/sdk";

// Collections shared by the ports. A sequence owns its cursor. Ordinary
// arrays and optional values are kept distinct, including an empty array.
/** @template T */
class Sequence {
  /** @param {T[]} values */
  constructor(values) {
    this.values = values;
    this.index = 0;
  }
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
  take(n) {
    return iter(this.values.slice(this.index, n < 0 ? n : this.index + n));
  }
}

// Keep optional operations outside the class so each bundle only pays for
// the ones it imports. Callbacks see a snapshot, even if they move the cursor.
export function peek(seq) {
  return seq.values[seq.index];
}
export function next_back(seq) {
  return seq.values.pop();
}
export function nth(seq, n) {
  seq.index += n;
  return seq.next();
}
export function enumerate(seq) {
  return iter(seq.remaining().map((x, i) => [i, x]));
}
/**
 * @template T, R
 * @param {Sequence<T>} seq
 * @param {(value: T) => R} fn
 */
export function position(seq, fn) {
  return index(seq.remaining().findIndex(fn));
}
/**
 * @template T, R
 * @param {Sequence<T>} seq
 * @param {(value: T) => R} fn
 */
export function rposition(seq, fn) {
  return index(seq.remaining().findLastIndex(fn));
}
/**
 * @template T, R
 * @param {Sequence<T>} seq
 * @param {(value: T) => R} fn
 */
export function any(seq, fn) {
  return seq.remaining().some(fn);
}
/**
 * @template T, R
 * @param {Sequence<T>} seq
 * @param {(value: T) => R} fn
 */
export function all(seq, fn) {
  return seq.remaining().every(fn);
}
/**
 * @template T, R
 * @param {Sequence<T>} seq
 * @param {(value: T) => R} fn
 */
export function map_while(seq, fn) {
  const a = [];
  for (const x of seq) {
    const value = fn(x);
    if (value == null) break;
    a.push(value);
  }
  return iter(a);
}
/**
 * @template T, R
 * @param {Sequence<T>} seq
 * @param {(value: T) => R} fn
 */
export function filter_map(seq, fn) {
  return iter(
    seq
      .remaining()
      .map((x) => fn(x))
      .filter((x) => x != null),
  );
}
/**
 * @template T, R
 * @param {Sequence<T>} seq
 * @param {(value: T) => R} fn
 */
export function flat_map(seq, fn) {
  return iter(seq.remaining().flatMap((x) => array(fn(x))));
}
export function flatten(seq) {
  return flat_map(seq, to_owned);
}
/**
 * @template T, R
 * @param {Sequence<T>} seq
 * @param {(value: T) => R} fn
 */
export function find_map(seq, fn) {
  for (const x of seq) {
    const value = fn(x);
    if (value != null) return value;
  }
}
export function rev(seq) {
  return iter(seq.remaining().reverse());
}
export function chain(seq, other) {
  return iter([...seq, ...array(other)]);
}
export function skip(seq, n) {
  const start = n < 0 ? Math.max(seq.index, seq.values.length + n) : seq.index + n;
  return iter(seq.values.slice(start));
}
/**
 * @template T, R
 * @param {Sequence<T>} seq
 * @param {(value: T) => R} fn
 */
export function take_while(seq, fn) {
  return seq.take(position(seq, (x) => !fn(x)) ?? seq.count());
}
/**
 * @template T, R
 * @param {Sequence<T>} seq
 * @param {(value: T) => R} fn
 */
export function skip_while(seq, fn) {
  return skip(seq, position(seq, (x) => !fn(x)) ?? seq.count());
}
function zip_sequence(seq, other) {
  const a = array(other);
  return iter(seq.values.slice(seq.index, seq.index + a.length).map((x, i) => [x, a[i]]));
}
export function sum(seq) {
  return fold(seq, 0, (a, b) => a + b);
}
/**
 * @template T, U
 * @param {Sequence<T>} seq
 * @param {U} init
 * @param {(total: U, value:T) => U} fn
 */
export function fold(seq, init, fn) {
  return seq.remaining().reduce(fn, init);
}
function reduce(seq, fn) {
  return seq.count() ? seq.remaining().reduce(fn) : undefined;
}
/**
 * @template T
 * @param {Sequence<T>} seq
 * @param {(value: T) => unknown} fn
 */
export function for_each(seq, fn) {
  for (const x of seq) fn(x);
}
export function min(seq) {
  return reduce(seq, (a, b) => (a < b ? a : b));
}
export function max(seq) {
  return reduce(seq, (a, b) => (a > b ? a : b));
}
/**
 * @template T
 * @param {Sequence<T>} seq
 * @param {(value: T) => unknown} fn
 */
export function min_by_key(seq, fn) {
  return reduce(seq, (a, b) => (fn(a) <= fn(b) ? a : b));
}
/**
 * @template T
 * @param {Sequence<T>} seq
 * @param {(value: T) => unknown} fn
 */
export function max_by_key(seq, fn) {
  return reduce(seq, (a, b) => (fn(a) > fn(b) ? a : b));
}
/**
 * @template T
 * @param {Sequence<T>} seq
 * @param {(value: T) => unknown} fn
 */
export function partition(seq, fn) {
  const yes = [],
    no = [];
  for (const x of seq) (fn(x) ? yes : no).push(x);
  return [yes, no];
}
function array(x) {
  return x == null
    ? []
    : x instanceof Sequence
      ? x.remaining()
      : Array.isArray(x)
        ? x
        : ArrayBuffer.isView(x)
          ? Array.from(x)
          : [x];
}
export function items(x) {
  return x == null ? [] : x[Symbol.iterator] ? x : Object.entries(x);
}
/**
 * @template T
 * @param {T} x
 * @returns {Sequence<unknown extends T ? T : T extends null | undefined ? never : T extends Sequence<infer V> ? V : T extends readonly (infer V)[] ? V : T extends Uint8Array ? number : T extends Record<string, infer V> ? [string, V] : T>}
 */
export function iter(x) {
  return x instanceof Sequence ? x : new Sequence(object(x) ? Object.entries(x) : array(x));
}
export const optional = (x) => iter(x == null ? [] : [x]);
export const iter_once = (x) => new Sequence([x]),
  collect = (x) => (x instanceof Sequence ? x.remaining() : [...x]),
  dictionary = (x) => Object.fromEntries(x),
  unique = (x) => [...new Set(x)],
  joinText = (x) => collect(x).join("");
export function range(start, end) {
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
export function clone(x) {
  if (x instanceof RegExp) return new RegExp(x.source, x.flags);
  if (x == null || typeof x !== "object" || x instanceof Sequence) return x;
  if (ArrayBuffer.isView(x)) return x.slice();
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
export const equal = (a, b) =>
  a === b ||
  ((ArrayBuffer.isView(a) || ArrayBuffer.isView(b)) &&
    a?.length === b?.length &&
    a?.every((v, i) => v === b[i])) ||
  (a == null && b == null) ||
  (a != null &&
    b != null &&
    typeof a === "object" &&
    typeof b === "object" &&
    Array.isArray(a) === Array.isArray(b) &&
    Object.keys(a).length === Object.keys(b).length &&
    Object.keys(a).every((k) => has(b, k) && equal(a[k], b[k])));
/**
 * @template {string} K
 * @param {unknown} x
 * @param {K} key
 * @returns {x is Record<K, K extends "ok" ? import("@yapfast/sdk").Json : unknown>}
 */
export const has = (x, key) => x != null && Object.hasOwn(x, key);
export const object = (x) =>
    x != null && typeof x === "object" && !Array.isArray(x) && !ArrayBuffer.isView(x),
  to_owned = (x) => x,
  as_slice = to_owned,
  as_deref = to_owned;
export const len = (x) =>
    x == null ? 0 : x instanceof Sequence ? x.count() : (x.length ?? Object.keys(x).length),
  is_empty = (x) => (typeof x?.isEmpty === "function" ? x.isEmpty() : !len(x));
export const reason = (answer) => answer.error?.message ?? answer.denied?.reason;
/** @param {string} failure */
export const error = (failure) => ({ failure });
/** @param {unknown} x @returns {x is {failure: string}} */
export const failed = (x) => has(x, "failure");
export const ok = (x) => (failed(x) ? undefined : x),
  err = (x) => x?.failure,
  is_ok = (x) => !failed(x),
  is_err = failed;
export const ok_or = (x, why) => x ?? error(why),
  ok_or_else = (x, fn) => x ?? error(fn()),
  map_err = (x, fn) => (failed(x) ? error(fn(x.failure)) : x);
class EarlyReturn {
  constructor(value) {
    this.value = value;
  }
}
export function checkResult(x) {
  if (failed(x)) throw new EarlyReturn(x);
  return x;
}
export function requireValue(x) {
  if (x == null || failed(x)) throw new EarlyReturn(x);
  return x;
}
export function propagate(x) {
  if (x instanceof EarlyReturn) return x.value;
  throw x;
}
export const otherwise = (x, fn) => (x == null || failed(x) ? fn(x?.failure) : x);
/**
 * @template T
 * @template {(value: unknown extends T ? T : T extends Sequence<infer V> ? V : NonNullable<T>) => unknown} F
 * @param {T} x
 * @param {F} fn
 * @returns {unknown extends T ? T : T extends Sequence<unknown> ? Sequence<ReturnType<F>> : T extends null | undefined | {failure: unknown} ? T : ReturnType<F>}
 */
export const map = (x, fn) =>
    x instanceof Sequence ? iter(x.remaining().map((v) => fn(v))) : x == null || failed(x) ? x : fn(x),
  and_then = map;
/**
 * @template T, R
 * @param {T} x
 * @param {(value: unknown extends T ? T : T extends Sequence<infer V> ? V : NonNullable<T>) => R} fn
 * @returns {unknown extends T ? T : T extends Sequence<unknown> ? T : T | undefined}
 */
export const filter = (x, fn) =>
  x instanceof Sequence ? iter(x.remaining().filter(fn)) : x != null && fn(x) ? x : undefined;
/**
 * @template T, R
 * @param {T} x
 * @param {(value: unknown extends T ? T : T extends Sequence<infer V> ? V : NonNullable<T>) => R} fn
 */
export const map_or = (x, d, fn) => (x == null || failed(x) ? d : fn(x)),
  map_or_else = (x, d, fn) => (x == null || failed(x) ? d(x?.failure) : fn(x));
/**
 * @template T, R
 * @param {T} x
 * @param {(value: unknown extends T ? T : T extends Sequence<infer V> ? V : NonNullable<T>) => R} fn
 */
export const is_some_and = (x, fn) => x != null && Boolean(fn(x)),
  is_none_or = (x, fn) => x == null || Boolean(fn(x));
// Use own fields for data supplied by the host or restored from storage.
export function get(x, k) {
  if (x == null) return;
  if (k?.start != null && k[Symbol.iterator])
    return k.start >= 0 && k.start <= x.length && (k.end ?? 0) <= x.length
      ? x.slice(k.start, k.end)
      : undefined;
  if (has(x, k)) return x[k];
}
export const get_mut = get,
  contains_key = (object, key) => has(object, key),
  first = (x) => x?.[0],
  last = (x) =>
    x instanceof Sequence ? x.values.at(-1) : typeof x?.last === "function" ? x.last() : x?.at(-1),
  front = first,
  back = last;
export const keys = (x) => iter(Object.keys(x)),
  values = (x) => iter(Object.values(x));
export function insert(x, key, value) {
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
export function remove(x, k) {
  if (Array.isArray(x)) {
    const i = typeof k === "number" ? k : x.findIndex((v) => equal(v, k));
    return i >= 0 ? x.splice(i, 1)[0] : undefined;
  }
  const v = get(x, k);
  delete x[k];
  return v;
}
export function entry(x, key) {
  const put = (make) => {
    if (!has(x, key)) insert(x, key, make());
    return x[key];
  };
  return {
    orInsert: (v) => put(() => v),
    orDefault: () => put(() => []),
    orInsertWith: put,
    andModify(fn) {
      if (has(x, key)) fn(x[key]);
      return this;
    },
  };
}
export function append(x, v) {
  if (typeof x === "string") return x + v;
  x.push(v);
  return x;
}
export const clear = (x) => (typeof x === "string" ? "" : Array.isArray(x) ? [] : Object.create(null));
/** @param {(value: any) => void} replace */
export function take(x, replace) {
  replace(typeof x === "boolean" ? false : x == null || object(x) ? undefined : clear(x));
  return x;
}
export function extend(x, more) {
  const values = more instanceof Uint8Array ? more : array(more);
  if (Array.isArray(x)) {
    for (const v of values) x.push(v);
  } else {
    for (const v of values) insert(x, ...v);
  }
}
export const extend_from_slice = extend,
  push_back = append,
  push_front = (x, v) => x.unshift(v),
  pop_front = (x) => x.shift(),
  pop_back = (x) => x.pop();
/**
 * @template T
 * @param {T} x
 * @param {(value: unknown extends T ? T : T extends (infer V)[] ? V : string, item: T extends Record<string, infer V> ? V : never) => unknown} fn
 */
export function retain(x, fn) {
  if (Array.isArray(x)) {
    let i = 0;
    for (const v of x) if (fn(v)) x[i++] = v;
    x.length = i;
  } else for (const k of Object.keys(x)) if (!fn(k, x[k])) delete x[k];
}
export function truncate(x, n) {
  if (x.length > n) x.length = n;
}
export function drain(x, r) {
  const a = r.values ?? [];
  return iter(x.splice(a[0] ?? r.start ?? 0, r.end == null ? x.length : a.length));
}
export const cmp = (a, b) => (a < b ? -1 : a > b ? 1 : 0),
  partial_cmp = cmp;
/**
 * @template {unknown[]} T
 * @param {T} x
 * @param {(value:T[number])=>unknown} fn
 */
export const sort_by_key = (x, fn) => x.sort((a, b) => cmp(fn(a), fn(b)));
/**
 * @template {unknown[]} T
 * @param {T} x
 * @param {(a:T[number],b:T[number])=>number} fn
 */
export const sort_by = (x, fn) => x.sort(fn),
  sort_unstable = (x) => x.sort(cmp),
  sort_unstable_by_key = sort_by_key,
  sort_unstable_by = sort_by;
export function dedup(x) {
  let i = 0;
  for (const v of x) if (!i || !equal(x[i - 1], v)) x[i++] = v;
  x.length = i;
}
export const concat = (x) => (x.some(Array.isArray) ? x.flat() : x.join(""));
export const as_str = (x) =>
    x instanceof Sequence
      ? joinText(x)
      : typeof x === "string"
        ? x
        : typeof x?.start === "function"
          ? x.text
          : undefined,
  as_bool = (x) => (typeof x === "boolean" ? x : undefined),
  as_array = (x) => (Array.isArray(x) ? x : undefined),
  as_object = (x) => (object(x) ? x : undefined),
  as_object_mut = as_object,
  as_array_mut = as_array;
export const is_array = Array.isArray,
  is_object = object,
  is_string = (x) => typeof x === "string",
  as_f64 = (x) => (Number.isFinite(x) ? x : undefined),
  as_u64 = (x) => (Number.isInteger(x) && x >= 0 ? x : undefined),
  as_i64 = (x) => (Number.isInteger(x) ? x : undefined);
export function json(x) {
  try {
    return JSON.parse(x);
  } catch (e) {
    return error(String(e));
  }
}
export const json_to_string = JSON.stringify,
  json_to_string_pretty = (x) => JSON.stringify(x, null, 2),
  json_from_slice = (x) => json(from_utf8(x)),
  json_Map_new = () => Object.create(null);
export const to_string = (x) => (typeof x === "object" ? JSON.stringify(x) : String(x)),
  trim = (x) => x?.trim() ?? "";
export function format(x, spec) {
  if (spec === "0<3") return String(x).padEnd(3, "0");
  if (spec === "+") return (x >= 0 ? "+" : "") + x;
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
export const integer = (x) =>
    typeof x === "string" && [...x].length === 1 ? (x.codePointAt(0) ?? 0) : Math.trunc(x),
  MAX = Number.MAX_SAFE_INTEGER,
  MIN = Number.MIN_SAFE_INTEGER,
  NAN = NaN;
export const parse = (x) => (/^[+-]?\d+$/.test(x) ? Number(x) : undefined),
  decimal = (x) => (x !== "" && Number.isFinite(+x) ? +x : undefined),
  from_str_radix = (x, b) => (Number.isNaN(parseInt(x, b)) ? undefined : parseInt(x, b));
export const saturating_sub = (x, y) => Math.max(0, x - y),
  saturating_add = (x, y) => Math.min(MAX, x + y),
  saturating_mul = (x, y) => Math.min(MAX, x * y),
  abs_diff = (a, b) => Math.abs(a - b),
  checked_add = (a, b) => (a + b > MAX ? undefined : a + b),
  checked_sub = (a, b) => (a < b ? undefined : a - b);
export const wrapping_add = (a, b) => (a + b) >>> 0,
  wrapping_mul = (a, b) => Math.imul(a, b) >>> 0,
  wrapping_sub = (a, b) => (a - b) >>> 0,
  div_euclid = (a, b) => Math.floor(a / b),
  rem_euclid = (a, b) => ((a % b) + b) % b,
  div_ceil = (a, b) => Math.ceil(a / b),
  clamp = (n, a, b) => Math.min(b, Math.max(a, n)),
  pow = Math.pow,
  is_finite = Number.isFinite;
export const chars = (x) => iter(Array.from(x)),
  char_indices = (x) => {
    let i = 0;
    return iter(
      Array.from(x, (c) => {
        const pair = [i, c];
        i += c.length;
        return pair;
      }),
    );
  };
const char = (x) => (typeof x === "number" ? String.fromCharCode(x) : x);
export const is_whitespace = (x) => /^\s$/u.test(char(x)),
  is_alphanumeric = (x) => /^[\p{L}\p{N}]$/u.test(char(x)),
  is_alphabetic = (x) => /^\p{L}$/u.test(char(x)),
  is_uppercase = (x) => /^\p{Lu}$/u.test(char(x)),
  is_lowercase = (x) => /^\p{Ll}$/u.test(char(x));
export const is_ascii = (x) => /^[\x00-\x7f]*$/.test(char(x)),
  is_ascii_whitespace = (x) => /^[\t\n\r\f ]$/.test(char(x)),
  is_ascii_digit = (x) => /^\d$/.test(char(x)),
  is_ascii_hexdigit = (x) => /^[a-fA-F0-9]$/.test(char(x)),
  is_ascii_alphanumeric = (x) => /^[\da-zA-Z]$/.test(char(x)),
  is_ascii_alphabetic = (x) => /^[a-zA-Z]$/.test(char(x)),
  is_ascii_uppercase = (x) => /^[A-Z]$/.test(char(x)),
  is_ascii_lowercase = (x) => /^[a-z]$/.test(char(x)),
  eq_ignore_ascii_case = (a, b) => a.toLowerCase() === b.toLowerCase();
export const len_utf8 = (x) => String(x).length,
  len_utf16 = len_utf8,
  is_char_boundary = (x, i) => i <= x.length && !/[\udc00-\udfff]/.test(x[i]),
  to_digit = from_str_radix,
  from_u32 = String.fromCodePoint;
/** @param {number} i */
function index(i) {
  return i < 0 ? undefined : i;
}
function test(p, c) {
  return typeof p === "function" ? p(c) : Array.isArray(p) ? p.includes(c) : p === c;
}
/**
 * @template T
 * @param {T} x
 * @param {string | string[] | ((value: unknown extends T ? T : T extends Sequence<infer V> ? V : string) => unknown)} p
 */
export function find(x, p) {
  if (x instanceof Sequence) {
    while (x.count()) {
      let v = x.next();
      if (p(v)) return v;
    }
    return;
  }
  if (typeof x !== "string") return x.find(p);
  if (typeof p === "string") return index(x.indexOf(p));
  for (let i = 0; i < x.length; i++) if (test(p, x[i])) return i;
}
export function rfind(x, p) {
  if (typeof p === "string") return index(x.lastIndexOf(p));
  for (let i = x.length - 1; i >= 0; i--) if (test(p, x[i])) return i;
}
export function contains(x, y) {
  if (x instanceof Sequence) return x.values.includes(y);
  if (x?.start != null && x?.end != null) return y >= x.start && y < x.end;
  if (typeof x === "string" && typeof y !== "string") return find(x, y) != null;
  return Array.isArray(x) && typeof y === "object" ? x.some((v) => equal(v, y)) : (x?.includes(y) ?? false);
}
export const starts_with = (x, p) =>
    typeof x !== "string" && typeof p !== "function"
      ? p.every((v, i) => x[i] === v)
      : typeof p === "string"
        ? x.startsWith(p)
        : test(p, x[0]),
  ends_with = (x, p) =>
    typeof x !== "string" && typeof p !== "function"
      ? p.every((v, i) => x[i + x.length - p.length] === v)
      : typeof p === "string"
        ? x.endsWith(p)
        : test(p, x.at(-1));
export const strip_prefix = (x, p) =>
    starts_with(x, p) ? x.slice(typeof p === "string" ? p.length : 1) : undefined,
  strip_suffix = (x, p) =>
    ends_with(x, p) ? x.slice(0, x.length - (typeof p === "string" ? p.length : 1)) : undefined;
export function trim_start_matches(x, p) {
  if (typeof p === "string" && p.length > 1) {
    while (x.startsWith(p)) x = x.slice(p.length);
    return x;
  }
  let i = 0;
  while (i < x.length && test(p, x[i])) i++;
  return x.slice(i);
}
export function trim_end_matches(x, p) {
  if (typeof p === "string" && p.length > 1) {
    while (x.endsWith(p)) x = x.slice(0, -p.length);
    return x;
  }
  let i = x.length;
  while (i && test(p, x[i - 1])) i--;
  return x.slice(0, i);
}
export const trim_matches = (x, p) => trim_start_matches(trim_end_matches(x, p), p);
function halves(x, p, i) {
  if (i != null) return [x.slice(0, i), x.slice(i + (typeof p === "string" ? p.length : 1))];
}
export const split_once = (x, p) => halves(x, p, find(x, p)),
  rsplit_once = (x, p) => halves(x, p, rfind(x, p));
export function split(x, p) {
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
export const rsplit = (x, p) => rev(split(x, p)),
  split_whitespace = (x) => iter(x.trim() ? x.trim().split(/\s+/) : []),
  split_ascii_whitespace = split_whitespace,
  lines = (x) => iter(x ? x.replace(/\r?\n$/, "").split(/\r?\n/) : []);
export function splitn(x, n, p) {
  const a = [];
  while (a.length < n - 1) {
    const pair = split_once(x, p);
    if (!pair) break;
    a.push(pair[0]);
    x = pair[1];
  }
  return iter([...a, x]);
}
export function replace(x, p, v) {
  if (x instanceof Pattern) return p.replace(new RegExp(x.re.source, x.re.flags.replace("g", "")), v);
  return typeof p === "string" ? x.split(p).join(v) : Array.from(x, (c) => (test(p, c) ? v : c)).join("");
}
export const replacen = (x, p, v, n) => [...splitn(x, n + 1, p)].join(v),
  repeat = (x, n) => x.repeat(n);
export function match_indices(x, p) {
  let a = [];
  for (let i = 0; i < x.length; ) {
    const j = find(x.slice(i), p);
    if (j == null) break;
    const s = typeof p === "string" ? p : x[i + j];
    a.push([i + j, s]);
    i += j + Math.max(s.length, 1);
  }
  return iter(a);
}
export const matches = (x, p) => map(match_indices(x, p), (pair) => pair[1]);

export const as_bytes = encodeUtf8,
  into_bytes = encodeUtf8,
  bytes = (text) => iter(encodeUtf8(text));

function decodeBytes(a, lossy) {
  if (!a) return;
  const bytes = a instanceof Uint8Array ? a : new Uint8Array(a);
  return decodeUtf8(bytes, lossy) ?? error("invalid UTF-8");
}
export const from_utf8 = (a) => decodeBytes(a, false),
  from_utf8_lossy = (a) => decodeUtf8(a instanceof Uint8Array ? a : new Uint8Array(a), true) ?? "",
  from_utf16 = (a) => String.fromCharCode(...a);
export function base64_encode(data) {
  const bytes = typeof data === "string" ? encodeUtf8(data) : data;
  return (bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)).toBase64();
}

export function hydrate(target, fields) {
  for (const [key, value] of Object.entries(fields ?? {}))
    if (!key.startsWith("$") && key !== "__proto__" && key !== "constructor") insert(target, key, value);
  return target;
}
export function records(data, Type) {
  return Object.fromEntries(Object.entries(data ?? {}).map(([k, v]) => [k, hydrate(new Type(), v)]));
}
export function base64_decode(s) {
  // The native decoder skips whitespace. Wire values must be contiguous.
  if (typeof s !== "string" || /\s/.test(s)) return;
  try {
    return Uint8Array.fromBase64(s);
  } catch (e) {
    if (!(e instanceof SyntaxError)) throw e;
  }
}
export const from_be_bytes = (a) => a.reduce((n, x) => n * 256 + x, 0),
  from_le_bytes = (a) => from_be_bytes([...a].reverse()),
  to_le_bytes = (x, n = 4) => Array.from({ length: n }, (_, i) => (x >>> (i * 8)) & 255),
  to_be_bytes = (x, n) => to_le_bytes(x, n).reverse();
export const call_send = call,
  call_value = (method, r) =>
    has(r, "ok") ? r.ok : error(r?.denied?.reason ?? r?.error?.message ?? "unsupported");
export const log_warn = (x) => log(x, "warn"),
  log_info = log;
export const timers_after = (interval_ms, tag) => call("timers.after", { interval_ms, tag }),
  timers_every = (interval_ms, tag) => call("timers.every", { interval_ms, tag }),
  timers_cancel = (tag) => call("timers.cancel", { tag });
export class HttpRequest {
  constructor(method, url) {
    this.method = method;
    this.url = url;
    this.headers = [];
  }
  withHeader(name, value) {
    this.headers.push([name, value]);
    return this;
  }
  withBody(value) {
    this.body_base64 = base64_encode(value);
    return this;
  }
  withUpload(upload, form) {
    this.body_upload = { upload, replacement: false, form };
    return this;
  }
  withTag(tag) {
    this.tag = tag;
    return this;
  }
}
export const http_HttpRequest_get = (url) => new HttpRequest("GET", url),
  http_HttpRequest_post = (url) => new HttpRequest("POST", url),
  http_HttpResponse_is_success = (x) => x.status >= 200 && x.status < 300;
// Successful messages.get and messages.history replies use the SDK's MessageView.
/** @param {unknown} value @returns {value is import("@yapfast/sdk").MessageView} */
export function isMessage(value) {
  return (
    typeof value?.id === "string" &&
    typeof value.room === "string" &&
    typeof value.body === "string" &&
    typeof value.author?.id === "string"
  );
}
export const message = (event) => (event.payload?.id && event.payload?.author ? event.payload : undefined);
export const clipboard_write = (text) => call("clipboard.write", { text });
export const discord_is_snowflake = (id) => /^\d{1,20}$/.test(id),
  discord_server_id = (id) =>
    String(id)
      .trim()
      .replace(/^discord:(\d{1,20})$/, "$1"),
  discord_person_id = (id) => discord_server_id(id).replace(/^<@!?(\d{1,20})>$/, "$1"),
  discord_message_id = (id) => /^(?:d:)?(\d{1,20})$/.exec(String(id).trim())?.[1],
  discord_room_parts = (id) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
export function discord_snowflake_ms(id) {
  let key = discord_message_id(id) ?? discord_person_id(id);
  if (discord_is_snowflake(key)) return Number(BigInt(key) >> 22n) + 1420070400000;
}
export const discord_emoji_url = (id, animated) =>
  "https://cdn.discordapp.com/emojis/" + id + (animated ? ".gif" : ".png");
export const discord_Emoji_custom = (name, id, animated) => ({
  name,
  id,
  animated,
  key: name + ":" + id,
  url: discord_emoji_url(id, animated),
});
export function discord_Emoji_parse(text) {
  let s = text.trim(),
    match = /^<?(a?):?([\w~]+):(\d{1,20})>?$/.exec(s);
  if (match) return discord_Emoji_custom(match[2], match[3], !!match[1]);
  if (s && !/^:[^:]+:$/.test(s)) return { key: s, name: s, animated: false };
}
export function uploads_read(upload, offset, length) {
  const reply = call("uploads.read", { upload, offset, length });
  if (has(reply, "ok")) return [base64_decode(reply.ok.data_base64), reply.ok.bytes, reply.ok.eof];
  return call_value("", reply);
}
export function uploads_write(upload, offset, data) {
  const result = call_value("", call("uploads.write", { upload, offset, data_base64: base64_encode(data) }));
  if (failed(result)) return result;
  return result?.written ?? error("missing upload acknowledgement");
}
export const uploads_finish = (upload, send, name, insert) =>
  call_value("", call("uploads.finish", { upload, send: send.toLowerCase(), name, insert }));

export function increment(x, key, by) {
  insert(x, key, (get(x, key) ?? 0) + by);
}
export const std_collections_HashMap_from = Object.fromEntries,
  from = to_owned,
  ptr_eq = (a, b) => a === b,
  fract = (x) => x - Math.trunc(x),
  encode_utf16 = (x) => iter(x.split("")),
  is_control = (c) => /^\p{Cc}$/u.test(c);
export function chunks(a, n) {
  const parts = [];
  for (let i = 0; i < a.length; i += n) parts.push(a.slice(i, i + n));
  return iter(parts);
}
export const chunks_exact = (a, n) => chunks(a.slice(0, a.length - (a.length % n)), n),
  windows = (a, n) => map(range(0, a.length - n + 1), (i) => a.slice(i, i + n));
export function resize(a, n, v) {
  while (a.length < n) a.push(clone(v));
  truncate(a, n);
}
export function swap_remove(a, i) {
  const prev = a[i],
    last = a.pop();
  if (i < a.length) a[i] = last;
  return prev;
}
export function http_body(response) {
  if (response.body_base64 != null) return base64_decode(response.body_base64) ?? error("invalid base64");
  const out = [],
    body = response.body_id;
  if (body == null) return out;
  try {
    while (out.length <= response.bytes) {
      const r = call("http.read", { body, offset: out.length });
      if (!has(r, "ok")) return call_value("", r);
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

export function enumName(name) {
  return String(name)
    .replace(/^P(\d+)$/, "$1")
    .replace(/([a-z])([A-Z])/g, "$1_$2")
    .toLowerCase();
}
export const and = (x, y) => (x == null ? undefined : y);
/**
 * @template X, Y
 * @param {X} x
 * @param {Y} y
 * @returns {X extends Sequence<infer T> ? Sequence<[T,Y extends Sequence<infer V> ? V : Y extends (infer V)[] ? V : unknown]> : [X,Y] | undefined}
 */
export const zip = (x, y) =>
    x instanceof Sequence ? zip_sequence(x, y) : x == null || y == null ? undefined : [x, y],
  is_ok_and = (x, fn) => !failed(x) && fn(x);
/** @overload @param {number} x @param {number} n @returns {number} */
/** @overload @param {unknown[]} x @param {number} n @returns {void} */
export function rotate_left(x, n) {
  if (typeof x === "number") return ((x << n) | (x >>> (32 - n))) >>> 0;
  x.push(...x.splice(0, n));
}
export const into_values = values,
  into_keys = keys;

export function extended(x, more) {
  if (typeof x === "string") return x + [...array(more)].join("");
  extend(x, more);
  return x;
}
export const split_at = (x, n) => [x.slice(0, n), x.slice(n)],
  powf = Math.pow,
  first_mut = first,
  front_mut = first,
  last_mut = last,
  checked_add_signed = (x, n) => (x + n >= 0 ? x + n : undefined),
  saturating_add_signed = (x, n) => Math.max(0, x + n),
  split_off = (x, n) =>
    Array.isArray(x) ? x.splice(n) : Object.fromEntries(Object.entries(x).filter(([k]) => Number(k) >= n)),
  partition_point = (x, fn) => index(x.findIndex((v) => !fn(v))) ?? x.length,
  values_mut = values,
  total_cmp = cmp,
  difference = (a, b) => iter(a.filter((v) => !b.includes(v)));
export const header = (x, key) => x.headers?.find(([k]) => eq_ignore_ascii_case(k, key))?.[1];
export function swap(x, a, b) {
  [x[a], x[b]] = [x[b], x[a]];
}
export function binary_search_by_key(x, k, fn) {
  const i = partition_point(x, (v) => fn(v) < k);
  return i < x.length && fn(x[i]) === k ? i : error(i);
}
export const binary_search = (x, k) => binary_search_by_key(x, k, to_owned);
export function replace_range(x, r, v) {
  return x.slice(0, r.start) + v + x.slice(r.end);
}
export const split_inclusive = (x, p) => {
  const a = [];
  let i = 0;
  for (const [at, s] of match_indices(x, p)) {
    a.push(x.slice(i, at + s.length));
    i = at + s.length;
  }
  if (i < x.length) a.push(x.slice(i));
  return iter(a);
};
export const actions_reply_ping = (room, ping) => call("composer.reply_ping", { room, ping })?.ok;
export const volume_hide_video = (all, people) => call_value("", call("voice.hide_video", { all, people }));
export const discord_room = (room) => call_value("", call("rooms.get", { room }));
export const keys_Key_from_event = (e) =>
  e.kind === "key_down" || e.kind === "key_up" ? { ...e.payload, down: e.kind === "key_down" } : undefined;
export class OnceCell {
  getOrInit(fn) {
    if (!has(this, "value")) this.value = fn();
    return this.value;
  }
}
export const escapePattern = (text) => text.replace(/[.*+?^$@{}()|[\]\\]/g, "\\$&");
export class Pattern {
  constructor(source) {
    this.source = source;
    this.flags = "";
  }
  caseInsensitive(yes) {
    if (yes) this.flags += "i";
    return this;
  }
  multiLine(yes) {
    if (yes) this.flags += "m";
    return this;
  }
  dotMatchesNewLine(yes) {
    if (yes) this.flags += "s";
    return this;
  }
  sizeLimit(limit) {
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
  isMatch(text) {
    this.re.lastIndex = 0;
    return this.re.test(text);
  }
  replaceAll(text, replacement) {
    return text.replace(
      this.re,
      replacement.replace(/\x24\{(\d+)\}/g, (_, n) => "$" + n),
    );
  }
  findIter(text) {
    return iter(
      [...text.matchAll(this.re)].map((m) => ({
        text: m[0],
        start: () => m.index,
        $end: () => m.index + m[0].length,
      })),
    );
  }
  captures(text) {
    this.re.lastIndex = 0;
    return this.re.exec(text) ?? undefined;
  }
}
export const regex_lite_RegexBuilder_new = (s) => new Pattern(s),
  pattern = (s) => new Pattern(s).build();

export function restore(target, stored) {
  if (object(stored))
    for (const key of Object.keys(stored)) {
      if (!has(target, key)) continue;
      target[key] =
        object(target[key]) && object(stored[key]) ? restore(target[key], stored[key]) : stored[key];
    }
  return target;
}
export const io_set_tabs = (strip) => call("ui.set_tabs", strip),
  io_clear_tabs = () => call("ui.clear_tabs", {}),
  io_set_column = (column) => call("ui.set_column", column),
  io_clear_column = () => call("ui.clear_column", {}),
  io_open_room = (room) => call("discord.open_room", { room }),
  io_mark_read = (room) => call("discord.mark_read", { room }),
  io_open_folder = (folder, open) => call("ui.open_folder", { folder, open }),
  io_badge = (id, count) =>
    call("ui.mark_place", { place: "folder", id, badges: [{ text: String(count), tone: "muted" }] }),
  io_clear_badge = (id) => post("ui.clear_places", { place: "folder", id });

export function binary_search_by(x, cmp) {
  const i = partition_point(x, (v) => cmp(v) < 0);
  return i < x.length && cmp(x[i]) === 0 ? i : error(i);
}
export function emojiMarkup(e) {
  return e.id ? "<" + (e.animated ? "a" : "") + ":" + e.name + ":" + e.id + ">" : e.key;
}

// Discord permission flags extend past JavaScript's 32-bit bitwise operators.
export const bitAnd = (a, b) => Number(BigInt(a ?? 0) & BigInt(b ?? 0));
export const bitOr = (a, b) => Number(BigInt(a ?? 0) | BigInt(b ?? 0));
export const bitRemove = (a, b) => Number(BigInt(a ?? 0) & ~BigInt(b ?? 0));
