import { call, type Json } from "@yapfast/sdk";
import { equal } from "./helpers";
import { putStored, type Host } from "./host";

export function marker(oldKey: string, newKey: string) {
  return `kit.migrated.${oldKey}.${newKey}`;
}

// An outstanding read must leave the marker unset so the next load can retry.
const pending = Symbol();
function read(method: "storage.get" | "settings.get", key: string) {
  const reply = call(method, { key });
  if (reply === "unsupported") return null;
  if ("pending" in reply) return pending;
  return "ok" in reply ? reply.ok : null;
}

type Outcome = "Nothing" | "Kept" | "Later" | { variant: "Moved"; data: Json };
export function migrate(
  host: Host,
  oldKey: string,
  newKey: string,
  convert: (old: Json) => Json | object | undefined = (value) => value,
): Outcome {
  const mark = marker(oldKey, newKey);
  const done = read("storage.get", mark);
  if (done === pending) return "Later";
  if (done != null) return "Nothing";

  const fromSetting = host.declares(oldKey);
  const old = read(fromSetting ? "settings.get" : "storage.get", oldKey);
  if (old === pending) return "Later";
  const unchanged = fromSetting && equal(old, host.defaultFor(oldKey));
  const next = old == null || unchanged ? undefined : convert(old);
  let outcome: Outcome = "Nothing";
  if (next != null) {
    // Lists and custom widgets store their data separately from simple settings.
    const kind = host.kindOf(newKey);
    const setting = host.declares(newKey) && kind !== "list" && kind !== "widget";
    const current = read(setting ? "settings.get" : "storage.get", newKey);
    if (current === pending) return "Later";
    if (current != null && (!setting || !equal(current, host.defaultFor(newKey)))) {
      outcome = "Kept";
    } else {
      if (setting) host.set(newKey, next as Json);
      else putStored(host, newKey, next);
      outcome = { variant: "Moved", data: next as Json };
    }
  }
  putStored(host, mark, true);
  return outcome;
}

export function idsIn(text: string) {
  return text.split(/[,;\s]+/u).filter(Boolean);
}
