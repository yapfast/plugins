export function validIndex(i: number) {
  return i < 0 ? undefined : i;
}
export function partitionBy<T>(items: readonly T[], matches: (item: T) => boolean): [T[], T[]] {
  const selected: T[] = [],
    remaining: T[] = [];
  for (const item of items) (matches(item) ? selected : remaining).push(item);
  return [selected, remaining];
}
export function firstMatch<T, R>(items: readonly T[], read: (item: T) => R) {
  for (const item of items) {
    const result = read(item);
    if (result != null) return result;
  }
}
export function leadingItems<T>(items: T[], matches: (value: T) => boolean) {
  const i = items.findIndex((v) => !matches(v));
  return i === -1 ? items : items.slice(0, i);
}
export function inRange(value: number, start: number, end: number) {
  return value >= start && value < end;
}
// Stored dictionaries can have a prototype after a JSON round trip.
export function ensureOwn<T>(data: Record<string, T>, key: string | number, create: () => T): T {
  if (!Object.hasOwn(data, key))
    Object.defineProperty(data, key, {
      value: create(),
      enumerable: true,
      writable: true,
      configurable: true,
    });
  return data[key];
}
