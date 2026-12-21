import { call, post, register, type Answer, type Batch, type Json } from "@yapfast/sdk";
export { post };
import { decodeBase64, decodeText, failure as error, clone } from "./helpers";

export type Setting = { key: string; type: string; default?: Json; options?: Json[]; min?: number };
export class Host {
  private defaults = new Map<string, Json>();
  private kinds = new Map<string, string>();
  private values = new Map<string, Json>();
  storage?: Map<string, Json>;
  private pending = new Map<string, string>();
  private watch?: string;

  load(manifest: { settings?: Setting[] }) {
    for (const spec of manifest.settings ?? []) {
      const first = spec.options?.[0];
      const fallback =
        spec.type === "select"
          ? first && typeof first === "object" && "value" in first
            ? first.value
            : first
          : spec.type === "bool"
            ? false
            : spec.type === "list"
              ? []
              : ["integer", "number"].includes(spec.type)
                ? (spec.min ?? 0)
                : "";
      this.defaults.set(spec.key, spec.default ?? fallback ?? null);
      this.kinds.set(spec.key, spec.type);
    }
    const reply = call("settings.on_change");
    if (reply !== "unsupported" && "pending" in reply) this.watch = reply.pending.tag;
  }

  absorb({ results }: Batch) {
    const settings: string[] = [];
    const replies: [string, Answer][] = [];
    for (const { call: id, answer } of results) {
      const key = String(id);
      if (key === this.watch) {
        if (answer !== "unsupported" && "ok" in answer) {
          const news = answer.ok as { changed?: Record<string, Json> };
          for (const [name, value] of Object.entries(news?.changed ?? {})) {
            this.values.set(name, value);
            settings.push(name);
          }
        }
      } else if (this.pending.has(key)) {
        replies.push([this.pending.get(key)!, answer]);
        this.pending.delete(key);
      }
    }
    return { settings, replies, touched: () => settings.length > 0 };
  }

  ask(method: string, payload: Json | object, tag: string) {
    const reply = (call as (name: string, body: typeof payload) => Answer)(method, payload);
    if (reply !== "unsupported" && "pending" in reply) {
      this.pending.set(reply.pending.tag, tag);
      return;
    }
    return reply;
  }
  readAll() {
    for (const key of this.defaults.keys()) this.setting(key);
  }
  setting(key: string) {
    if (!this.values.has(key)) {
      const reply = call("settings.get", { key });
      if (reply !== "unsupported" && "ok" in reply && reply.ok != null) this.values.set(key, reply.ok);
    }
    return this.values.get(key) ?? this.defaults.get(key);
  }
  declares(key: string) {
    return this.defaults.has(key);
  }
  defaultFor(key: string) {
    return this.defaults.get(key);
  }
  kindOf(key: string) {
    return this.kinds.get(key);
  }
  string(key: string) {
    const v = this.setting(key);
    return typeof v === "string" || typeof v === "number" ? String(v) : "";
  }
  set(key: string, value: Json) {
    this.values.set(key, value);
    post("settings.set", { key, value });
  }
  boolean(key: string) {
    return this.setting(key) === true;
  }
}

// Storage is only allocated on first use and belongs to this plugin instance.
function storage(host: Host) {
  return (host.storage ??= new Map<string, Json>());
}
// Older ports restore their own record shapes from JSON. Callers must validate stored data.
export function getStored(host: Host, key: string): any {
  const cache = storage(host);
  if (!cache.has(key)) {
    const reply = call("storage.get", { key });
    if (reply !== "unsupported" && "ok" in reply) cache.set(key, reply.ok);
  }
  return clone(cache.get(key)) ?? undefined;
}
export function putStored(host: Host, key: string, value: Json | object) {
  storage(host).set(key, clone(value) as Json);
  // Stored classes serialize their own fields, including any toJSON representation.
  post("storage.set", { key, value: value as Json });
}
export function removeStored(host: Host, key: string) {
  storage(host).set(key, null);
  post("storage.delete", { key });
}
export function numericSetting(host: Host, key: string) {
  return Number(host.setting(key)) || 0;
}
export function integerSetting(host: Host, key: string) {
  return Math.round(numericSetting(host, key));
}
export function settingRows(host: Host, key: string) {
  const v = host.setting(key);
  return Array.isArray(v)
    ? v.filter((row): row is Record<string, Json> => !!row && typeof row === "object" && !Array.isArray(row))
    : [];
}

export function settingField(row: Record<string, unknown>, key: string) {
  return String(row[key] ?? "");
}
export function settingFlag(row: Record<string, unknown>, key: string, fallback: boolean) {
  return typeof row[key] === "boolean" ? row[key] : fallback;
}
export function appNowMs() {
  const r = call("app.now");
  return r !== "unsupported" && "ok" in r ? r.ok : 0;
}
export class Clock {
  private at = 0;
  read() {
    this.at = appNowMs() || this.at;
    return this.at;
  }
  see(at: number) {
    this.at = Math.max(this.at, at);
  }
  last() {
    return this.at || this.read();
  }
}
function httpResult(answer: Answer) {
  if (answer === "unsupported") return error("unsupported");
  if ("ok" in answer) {
    const body = answer.ok;
    if (body && typeof body === "object" && "status" in body && typeof body.status === "number") {
      return { status: body.status, bytes: body.bytes, body_base64: body.body_base64 };
    }
    return error("invalid HTTP response");
  }
  return error(
    "denied" in answer ? answer.denied.reason : "error" in answer ? answer.error.message : "pending",
  );
}

export function httpStatus(answer: Answer) {
  const result = httpResult(answer);
  return "failure" in result ? result : result.status;
}

export function httpBodyText(answer: Answer): [number, string] | { failure: string } {
  const result = httpResult(answer);
  if ("failure" in result) return result;
  const { bytes, body_base64, status } = result;
  if (!body_base64 && bytes) return error("the answer was " + bytes + " bytes, more than one answer carries");
  const data = decodeBase64(body_base64 ?? "");
  const text = data && decodeText(data);
  return typeof text === "string" ? [status, text] : error("invalid response text");
}

// For plugins whose only job is to apply a group of settings to the app.
export function watchSettings(manifest: { settings?: Setting[] }, apply: (host: Host) => void) {
  const host = new Host();
  register({
    activate() {
      host.load(manifest);
      host.readAll();
      apply(host);
    },
    event(batch) {
      if (batch.results.length && host.absorb(batch).touched()) apply(host);
    },
  });
}
