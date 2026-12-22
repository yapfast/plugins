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
type Refusal = { error: { message: string } } | { denied: { reason: string } };
// Preserve prototypes for stored models and never follow inherited fields.
export function clone<T>(x: T): T;
export function clone(x: any): any {
  if (x instanceof RegExp) return new RegExp(x.source, x.flags);
  if (x == null || typeof x !== "object") return x;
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
    Object.keys(a).every((k) => hasField(b, k) && equal(a[k], b[k])));
export const hasField = <K extends PropertyKey>(
  x: unknown,
  key: K,
): x is Record<K, K extends "ok" ? Json : unknown> => x != null && Object.hasOwn(x, key);
export const isObject = (x: unknown): x is Record<string, any> =>
  x != null && typeof x === "object" && !Array.isArray(x) && !ArrayBuffer.isView(x);
export const sizeOf = (x: any) => (x == null ? 0 : (x.length ?? Object.keys(x).length)),
  isEmpty = (x: any) => (typeof x?.isEmpty === "function" ? x.isEmpty() : !sizeOf(x));
export function answerReason(answer: Refusal): string;
export function answerReason(answer: Answer<unknown>): string | undefined;
export function answerReason(answer: Answer<unknown>) {
  if (answer === "unsupported") return;
  if ("error" in answer) return answer.error.message;
  if ("denied" in answer) return answer.denied.reason;
}
export const failure = (failure: string) => ({ failure });
export const isFailure = (
  x: unknown,
): x is {
  failure: string;
} => hasField(x, "failure");
// Use own fields for data supplied by the host or restored from storage.
export function getField(data: unknown, key: unknown) {
  const name = String(key);
  if (hasField(data, name)) return data[name] as any;
}
export const hasKey = (data: unknown, key: unknown) => hasField(data, String(key));

/** Keep user-provided keys such as "__proto__" as ordinary own properties. */
export function setField(data: object, key: unknown, value: unknown) {
  const name = String(key);
  const previous = getField(data, name);
  Object.defineProperty(data, name, {
    value,
    configurable: true,
    writable: true,
    enumerable: true,
  });
  return previous;
}
export function removeField(data: Record<string, unknown>, key: unknown) {
  const name = String(key);
  const previous = getField(data, name);
  delete data[name];
  return previous;
}
export function addUnique<T>(items: T[], value: T) {
  if (items.some((item) => equal(item, value))) return false;
  items.push(value);
  return true;
}
export function removeValue<T>(items: T[], value: T) {
  const index = items.findIndex((item) => equal(item, value));
  if (index >= 0) return items.splice(index, 1)[0];
}
export function appendBytes(bytes: number[], chunk: Bytes) {
  for (const byte of chunk) bytes.push(byte);
}
export function filterInPlace<T>(
  x: T,
  fn: (
    value: unknown extends T ? T : T extends (infer V)[] ? V : string,
    item: T extends Record<string, infer V> ? V : never,
  ) => unknown,
): void;
export function filterInPlace(x: any, fn: (...args: any[]) => unknown) {
  if (Array.isArray(x)) {
    let i = 0;
    for (const v of x) if (fn(v)) x[i++] = v;
    x.length = i;
  } else for (const k of Object.keys(x)) if (!fn(k, x[k])) delete x[k];
}
export function truncate(x: unknown[], n: number) {
  if (x.length > n) x.length = n;
}
export const compare = (a: any, b: any) => (a < b ? -1 : a > b ? 1 : 0);
export const sortBy = <T>(x: T[], fn: (value: T) => unknown) => x.sort((a, b) => compare(fn(a), fn(b)));
export function dedup<T>(x: T[]) {
  let i = 0;
  for (const v of x) if (!i || !equal(x[i - 1], v)) x[i++] = v;
  x.length = i;
}
export function asString(x: string): string;
export function asString<T>(x: T): T extends string ? string : string | undefined;
export function asString(x: any): string | undefined {
  return typeof x === "string" ? x : undefined;
}
export const asBoolean = (x: unknown) => (typeof x === "boolean" ? x : undefined),
  asArray = (x: unknown) => (Array.isArray(x) ? x : undefined),
  asObject = (x: unknown) => (isObject(x) ? x : undefined);
export const isRecord = isObject,
  asNumber = (x: unknown) => (typeof x === "number" && Number.isFinite(x) ? x : undefined),
  asUnsigned = (x: unknown) => (typeof x === "number" && Number.isInteger(x) && x >= 0 ? x : undefined),
  asInteger = (x: unknown) => (typeof x === "number" && Number.isInteger(x) ? x : undefined);
export function parseJson(x: unknown) {
  try {
    return JSON.parse(String(x));
  } catch (e) {
    return failure(String(e));
  }
}
export function readJson(input: string | Bytes) {
  const result = typeof input === "string" ? parseJson(input) : parseJsonBytes(input);
  return isFailure(result) ? undefined : result;
}
export function readUtf8(bytes: Bytes) {
  return decodeUtf8(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes), false);
}
export function parseJsonBytes(bytes: Bytes) {
  const text = decodeText(bytes);
  return typeof text === "string" ? parseJson(text) : text;
}
export const stringify = (x: unknown) => (typeof x === "object" ? JSON.stringify(x) : String(x)),
  trim = (x: string | null | undefined) => x?.trim() ?? "";
export const integerValue = (x: string | number) =>
    typeof x === "string" && [...x].length === 1 ? (x.codePointAt(0) ?? 0) : Math.trunc(Number(x)),
  MAX = Number.MAX_SAFE_INTEGER,
  MIN = Number.MIN_SAFE_INTEGER,
  NOT_A_NUMBER = NaN;
export const parseInteger = (x: string | undefined) =>
    x != null && /^[+-]?\d+$/.test(x) ? Number(x) : undefined,
  decimal = (x: string) => (x !== "" && Number.isFinite(+x) ? +x : undefined),
  parseRadix = (x: unknown, b: number) => {
    const result = parseInt(String(x), b);
    return Number.isNaN(result) ? undefined : result;
  };
export const modulo = (a: number, b: number) => ((a % b) + b) % b,
  clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
export const indexedCharacters = (x: string) => {
  let i = 0;
  return Array.from(x, (c) => {
    const pair: [number, string] = [i, c];
    i += c.length;
    return pair;
  });
};
const char = (x: string | number) => (typeof x === "number" ? String.fromCharCode(x) : x);
export const isWhitespace = (x: string | number) => /^\s$/u.test(char(x)),
  isAlphanumeric = (x: string | number) => /^[\p{L}\p{N}]$/u.test(char(x)),
  isAlphabetic = (x: string | number) => /^\p{L}$/u.test(char(x)),
  isUppercase = (x: string | number) => /^\p{Lu}$/u.test(char(x)),
  isLowercase = (x: string | number) => /^\p{Ll}$/u.test(char(x));
export const isAscii = (x: string | number) => /^[\x00-\x7f]*$/.test(char(x)),
  isAsciiWhitespace = (x: string | number) => /^[\t\n\r\f ]$/.test(char(x)),
  isAsciiDigit = (x: string | number) => /^\d$/.test(char(x)),
  isHexDigit = (x: string | number) => /^[a-fA-F0-9]$/.test(char(x)),
  isAsciiAlphanumeric = (x: string | number) => /^[\da-zA-Z]$/.test(char(x)),
  isAsciiUppercase = (x: string | number) => /^[A-Z]$/.test(char(x)),
  equalsIgnoringCase = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
export const isCodePointBoundary = (x: string, i: number) => i <= x.length && !/[\udc00-\udfff]/.test(x[i]);
function index(i: number) {
  return i < 0 ? undefined : i;
}
function test(p: Match, c: string) {
  return typeof p === "function" ? p(c) : Array.isArray(p) ? p.includes(c) : p === c;
}
export function find(x: string, p: Match) {
  if (typeof p === "string") return index(x.indexOf(p));
  for (let i = 0; i < x.length; i++) if (test(p, x[i])) return i;
}
export function findLastIndex(x: string, p: Match) {
  if (typeof p === "string") return index(x.lastIndexOf(p));
  for (let i = x.length - 1; i >= 0; i--) if (test(p, x[i])) return i;
}
export function contains(x: any, y: any) {
  if (typeof x === "string" && typeof y !== "string") return find(x, y) != null;
  return Array.isArray(x) && typeof y === "object" ? x.some((v) => equal(v, y)) : (x?.includes(y) ?? false);
}
export const startsWith = (x: any, p: any) =>
    typeof x !== "string" && typeof p !== "function"
      ? p.every((v: unknown, i: number) => x[i] === v)
      : typeof p === "string"
        ? x.startsWith(p)
        : test(p, x[0]),
  endsWith = (x: any, p: any) =>
    typeof x !== "string" && typeof p !== "function"
      ? p.every((v: unknown, i: number) => x[i + x.length - p.length] === v)
      : typeof p === "string"
        ? x.endsWith(p)
        : test(p, x.at(-1));
export function stripPrefix(x: string, p: Match): string | undefined;
export function stripPrefix<T extends Bytes>(x: T, p: Bytes): T | undefined;
export function stripPrefix(x: string | Bytes, p: Match | Bytes) {
  if (!startsWith(x, p)) return;
  const length = typeof p === "function" || (typeof x === "string" && Array.isArray(p)) ? 1 : p.length;
  return x.slice(length);
}
export const stripSuffix = (x: string, p: Match) =>
  endsWith(x, p) ? x.slice(0, x.length - (typeof p === "string" ? p.length : 1)) : undefined;
export function trimStartMatches(x: string, p: Match) {
  if (typeof p === "string" && p.length > 1) {
    while (x.startsWith(p)) x = x.slice(p.length);
    return x;
  }
  let i = 0;
  while (i < x.length && test(p, x[i])) i++;
  return x.slice(i);
}
export function trimEndMatches(x: string, p: Match) {
  if (typeof p === "string" && p.length > 1) {
    while (x.endsWith(p)) x = x.slice(0, -p.length);
    return x;
  }
  let i = x.length;
  while (i && test(p, x[i - 1])) i--;
  return x.slice(0, i);
}
export const trimMatches = (x: string, p: Match) => trimStartMatches(trimEndMatches(x, p), p);
function halves(x: string, p: Match, i: number | undefined): [string, string] | undefined {
  if (i != null) return [x.slice(0, i), x.slice(i + (typeof p === "string" ? p.length : 1))];
}
export const splitOnce = (x: string, p: Match) => halves(x, p, find(x, p)),
  splitLast = (x: string, p: Match) => halves(x, p, findLastIndex(x, p));
export function split(x: string, p: Match) {
  if (typeof p === "string") return x.split(p);
  const out = [];
  let start = 0;
  for (let i = 0; i < x.length; i++)
    if (test(p, x[i])) {
      out.push(x.slice(start, i));
      start = i + 1;
    }
  out.push(x.slice(start));
  return out;
}
export const splitFromEnd = (x: string, p: Match) => split(x, p).reverse(),
  splitWhitespace = (x: string) => (x.trim() ? x.trim().split(/\s+/) : []),
  lines = (x: string) => (x ? x.replace(/\r?\n$/, "").split(/\r?\n/) : []);
export function splitLimit(x: string, n: number, p: Match) {
  const a = [];
  while (a.length < n - 1) {
    const pair = splitOnce(x, p);
    if (!pair) break;
    a.push(pair[0]);
    x = pair[1];
  }
  return [...a, x];
}
export function replace(x: string, p: Match, v: string) {
  return typeof p === "string" ? x.split(p).join(v) : Array.from(x, (c) => (test(p, c) ? v : c)).join("");
}
export const replaceFirst = (x: string, p: Match, v: string, n: number) =>
  [...splitLimit(x, n + 1, p)].join(v);
export function findOccurrences(x: string, p: Match) {
  const a: [number, string][] = [];
  for (let i = 0; i < x.length; ) {
    const j = find(x.slice(i), p);
    if (j == null) break;
    const s = typeof p === "string" ? p : x[i + j];
    a.push([i + j, s]);
    i += j + Math.max(s.length, 1);
  }
  return a;
}
export const findMatches = (x: string, p: Match) => findOccurrences(x, p).map((pair) => pair[1]);
export const utf8Bytes = encodeUtf8;
export const decodeText = (a: Bytes) => readUtf8(a) ?? failure("invalid UTF-8"),
  decodeLossy = (a: Bytes) => decodeUtf8(a instanceof Uint8Array ? a : new Uint8Array(a), true) ?? "",
  decodeUtf16 = (a: Bytes) => String.fromCharCode(...a);
export function encodeBase64(data: string | Bytes) {
  const bytes = typeof data === "string" ? encodeUtf8(data) : data;
  return (bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes)).toBase64();
}
export function hydrate<T extends object, F>(target: T, fields: F): T & F;
export function hydrate(target: object, fields: unknown) {
  for (const [key, value] of Object.entries(fields ?? {}))
    if (!key.startsWith("$") && key !== "__proto__" && key !== "constructor") setField(target, key, value);
  return target;
}
export function records<T extends object>(data: unknown, Type: new () => T) {
  return Object.fromEntries(Object.entries(data ?? {}).map(([k, v]) => [k, hydrate(new Type(), v)]));
}
export function decodeBase64(s: unknown) {
  // The native decoder skips whitespace. Wire values must be contiguous.
  if (typeof s !== "string" || /\s/.test(s)) return;
  try {
    return Uint8Array.fromBase64(s);
  } catch (e) {
    if (!(e instanceof SyntaxError)) throw e;
  }
}
export const fromBigEndian = (a: Bytes) => {
    let value = 0;
    for (const byte of a) value = value * 256 + byte;
    return value;
  },
  fromLittleEndian = (a: Bytes) => fromBigEndian([...a].reverse()),
  toLittleEndian = (x: number, n = 4) =>
    Array.from(
      {
        length: n,
      },
      (_, i) => (x >>> (i * 8)) & 255,
    ),
  toBigEndian = (x: number, n?: number) => toLittleEndian(x, n).reverse();
export const send = call;
export function answerValue<T>(reply: Answer<T>) {
  return reply !== "unsupported" && "ok" in reply ? reply.ok : failure(answerReason(reply) ?? "unsupported");
}
export const logWarn = (x: string) => log(x, "warn"),
  logInfo = log;
export const after = (interval_ms: number, tag: string) =>
    call("timers.after", {
      interval_ms,
      tag,
    }),
  every = (interval_ms: number, tag: string) =>
    call("timers.every", {
      interval_ms,
      tag,
    }),
  cancelTimer = (tag: string) =>
    call("timers.cancel", {
      tag,
    });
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
    this.body_base64 = encodeBase64(value);
    return this;
  }
  withUpload(
    upload: number,
    form?: Omit<UploadForm, "fields"> & {
      fields?: string[][];
    },
  ) {
    this.body_upload = {
      upload,
      replacement: false,
      form: form as UploadForm,
    };
    return this;
  }
  withTag(tag: string) {
    this.tag = tag;
    return this;
  }
}
export function isHttpResponse(value: unknown): value is Partial<HttpResponse> & {
  status: number;
} {
  return isObject(value) && typeof value.status === "number";
}
export const httpGet = (url: string) => new HttpRequest("GET", url),
  httpPost = (url: string) => new HttpRequest("POST", url),
  isSuccessful = (
    x: unknown,
  ): x is Partial<HttpResponse> & {
    status: number;
  } => isHttpResponse(x) && x.status >= 200 && x.status < 300;
// Successful messages.get and messages.history replies use the SDK's MessageView.

export function isMessage(value: unknown): value is MessageView {
  return (
    isObject(value) &&
    typeof value.id === "string" &&
    typeof value.room === "string" &&
    typeof value.body === "string" &&
    typeof value.author?.id === "string"
  );
}
export const message = (event: { payload?: any }) =>
  event.payload?.id && event.payload?.author ? event.payload : undefined;
export const clipboardWrite = (text: string) =>
  call("clipboard.write", {
    text,
  });
export const discordIsSnowflake = (id: string) => /^\d{1,20}$/.test(id),
  discordServerId = (id: string | undefined) =>
    String(id)
      .trim()
      .replace(/^discord:(\d{1,20})$/, "$1"),
  discordPersonId = (id: string | undefined) => discordServerId(id).replace(/^<@!?(\d{1,20})>$/, "$1"),
  discordMessageId = (id: string | undefined) => /^(?:d:)?(\d{1,20})$/.exec(String(id).trim())?.[1],
  discordRoomParts = (id: string) => /^discord:([^:]+):(\d{1,20})$/.exec(id)?.slice(1);
export function discordSnowflakeMs(id: string) {
  let key = discordMessageId(id) ?? discordPersonId(id);
  if (discordIsSnowflake(key)) return Number(BigInt(key) >> 22n) + 1420070400000;
}
export const discordEmojiUrl = (id: string, animated?: boolean) =>
  "https://cdn.discordapp.com/emojis/" + id + (animated ? ".gif" : ".png");
export const customEmoji = (name: string, id: string, animated: boolean) => ({
  name,
  id,
  animated,
  key: name + ":" + id,
  url: discordEmojiUrl(id, animated),
});
export function parseEmoji(text: string) {
  let s = text.trim(),
    match = /^<?(a?):?([\w~]+):(\d{1,20})>?$/.exec(s);
  if (match) return customEmoji(match[2], match[3], !!match[1]);
  if (s && !/^:[^:]+:$/.test(s))
    return {
      key: s,
      name: s,
      animated: false,
    };
}
export function uploadsRead(upload: number, offset: number, length: number) {
  const reply = call("uploads.read", {
    upload,
    offset,
    length,
  });
  if (!hasField(reply, "ok")) return failure(answerReason(reply) ?? "unsupported");
  const piece = decodeBase64(reply.ok.data_base64);
  if (!piece) return failure("invalid upload data");
  return [piece, reply.ok.bytes, reply.ok.eof] as const;
}
export function uploadsWrite(upload: number, offset: number, data: Bytes) {
  const result = answerValue(
    call("uploads.write", {
      upload,
      offset,
      data_base64: encodeBase64(data),
    }),
  );
  if (isFailure(result)) return result;
  return result?.written ?? failure("missing upload acknowledgement");
}
export const uploadsFinish = (upload: number, send: string, name?: string, insert?: string) =>
  answerValue(
    call("uploads.finish", {
      upload,
      send: send.toLowerCase() as UploadFinish["send"],
      name,
      insert,
    }),
  );
export function increment(x: Record<string, number>, key: string, by: number) {
  setField(x, key, (getField(x, key) ?? 0) + by);
}
export const fract = (x: number) => x - Math.trunc(x),
  isControl = (c: string) => /^\p{Cc}$/u.test(c);
export function chunks<T extends string | Uint8Array | unknown[]>(a: T, n: number): T[];
export function chunks(a: string | Uint8Array | unknown[], n: number) {
  const parts = [];
  for (let i = 0; i < a.length; i += n) parts.push(a.slice(i, i + n));
  return parts;
}
export const fullChunks = <T extends Bytes | string | unknown[]>(a: T, n: number) =>
  chunks(a.slice(0, a.length - (a.length % n)) as T, n);
/** For small answers. Read lists and databases with `largeHttpBody`. */
export function httpBody(response: unknown):
  | Bytes
  | {
      failure: string;
    } {
  if (!isHttpResponse(response)) return failure("invalid HTTP response");
  if (response.body_base64 != null) return decodeBase64(response.body_base64) ?? failure("invalid base64");
  const out: number[] = [],
    body = response.body_id;
  if (body == null) return out;
  try {
    while (out.length <= (response.bytes ?? 0)) {
      const r = call("http.read", {
        body,
        offset: out.length,
      });
      if (!hasField(r, "ok")) return failure(answerReason(r) ?? "unsupported");
      const bytes = decodeBase64(r.ok.data_base64);
      if (!bytes) return failure("invalid base64");
      appendBytes(out, bytes);
      if (!bytes.length || r.ok.eof) return out;
    }
    return failure("invalid response size");
  } finally {
    post("http.release", {
      body,
    });
  }
}
export function wireName(name: unknown) {
  return String(name)
    .replace(/^P(\d+)$/, "$1")
    .replace(/([a-z])([A-Z])/g, "$1_$2")
    .toLowerCase();
}
export const header = (x: unknown, key: string) => {
  if (!isObject(x) || !Array.isArray(x.headers)) return;
  for (const pair of x.headers)
    if (
      Array.isArray(pair) &&
      typeof pair[0] === "string" &&
      typeof pair[1] === "string" &&
      equalsIgnoringCase(pair[0], key)
    )
      return pair[1];
};
export function swap<T>(x: T[], a: number, b: number) {
  [x[a], x[b]] = [x[b], x[a]];
}
export const splitKeepingDelimiter = (x: string, p: Match) => {
  const a = [];
  let i = 0;
  for (const [at, s] of findOccurrences(x, p)) {
    a.push(x.slice(i, at + s.length));
    i = at + s.length;
  }
  if (i < x.length) a.push(x.slice(i));
  return a;
};
export const actionsReplyPing = (room: string, ping: boolean) => {
  const reply = call("composer.reply_ping", {
    room,
    ping,
  });
  return hasField(reply, "ok") ? reply.ok : undefined;
};
export const discordRoom = (room: string) =>
  answerValue(
    call("rooms.get", {
      room,
    }),
  );
export const escapePattern = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Plugins accept the leading (?i) flag in user-supplied patterns. */
export function compileRegex(source: string, { ignoreCase = false, global = false, limit = 65536 } = {}) {
  if (source.length > limit) return failure("Pattern too long");
  try {
    const flags = (ignoreCase || source.startsWith("(?i)") ? "iu" : "u") + (global ? "g" : "");
    return new RegExp(source.replace(/^\(\?i\)/, ""), flags);
  } catch (e) {
    return failure(String(e));
  }
}
export function restore<T extends object>(target: T, stored: unknown) {
  if (isObject(stored))
    for (const key of Object.keys(stored)) {
      if (!hasField(target, key)) continue;
      (target as Record<string, unknown>)[key] =
        isObject(target[key]) && isObject(stored[key]) ? restore(target[key], stored[key]) : stored[key];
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
