export { test } from "./worker";
export { Builder, Fake, folder, root } from "./fake";
export { base64, unbase64, ok, denied, pending, http_text, local_offset_minutes, person, message } from "./parent";
export { tree_fits } from "./validate";
export function words(tree: any) {
  const lines: string[] = [];
  function walk(value: any, collect = false) {
    if (typeof value === "string" && collect) lines.push(value + "\n");
    else if (Array.isArray(value)) for (const item of value) walk(item, collect);
    else if (value && typeof value === "object")
      for (const [k, v] of Object.entries(value))
        walk(v, ["text", "value", "items", "table", "header", "label"].includes(k));
  }
  walk(tree);
  return lines.join("");
}
export function must<T>(value: T, why = "missing required value"): NonNullable<T> {
  if (value == null) throw Error(why);
  return value;
}
export function asString(v: any) {
  return typeof v === "string" ? v : null;
}
export function asNumber(v: any) {
  return typeof v === "number" ? v : null;
}
export function asBool(v: any) {
  return typeof v === "boolean" ? v : null;
}
export function asArray(v: any): any[] | null {
  return Array.isArray(v) ? v : null;
}
export function asObject(v: any) {
  return v && typeof v === "object" && !Array.isArray(v) ? v : null;
}
export function someValue(v: any, f: (v: any) => boolean) {
  return v != null && f(v);
}
export function noneOr(v: any, f: (v: any) => boolean) {
  return v == null || f(v);
}
export function mapValue(v: any, f: (v: any) => any) {
  return v == null ? null : f(v);
}
export function stringify(v: any) {
  return typeof v === "string" ? v : JSON.stringify(v);
}
export function size(v: any) {
  return typeof v === "string"
    ? Buffer.byteLength(v)
    : Array.isArray(v) || ArrayBuffer.isView(v)
      ? (v as any).length
      : Object.keys(v).length;
}
export function isEmpty(v: any) {
  return size(v) === 0;
}
export function includes(v: any, item: any) {
  return typeof v === "string" ? v.includes(item) : v.some((x: any) => Bun.deepEquals(x, item));
}
export function indexOf(v: string, q: string) {
  const at = v.indexOf(q);
  return at < 0 ? null : at;
}
export function position(v: any[], f: (v: any) => boolean) {
  const at = v.findIndex(f);
  return at < 0 ? null : at;
}
export function occurrences(s: string, sub: string) {
  return s.split(sub).slice(1);
}
export function range(start: number, end: number) {
  return Array.from({ length: end - start }, (_, i) => start + i);
}
export function chunksExact(bytes: any, n: number) {
  return range(0, Math.floor(bytes.length / n)).map((i) => bytes.slice(i * n, i * n + n));
}
export function append(a: any, b: any) {
  if (Array.isArray(a)) {
    for (const item of b) a.push(item);
  } else Object.assign(a, b);
}
export function intBytes(n: number, width: number, le: boolean) {
  const b = Buffer.alloc(width);
  if (le) b.writeUIntLE(n, 0, width);
  else b.writeUIntBE(n, 0, width);
  return b;
}
