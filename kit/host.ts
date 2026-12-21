import { call, post, type Answer, type Batch, type Json } from "@yapfast/sdk";
export { post };
import { base64_decode, from_utf8, error, clone } from "./helpers";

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

  ask(method: string, payload: Json, tag: string) {
    const reply = (call as (name: string, body: Json) => Answer)(method, payload);
    if (reply !== "unsupported" && "pending" in reply) {
      this.pending.set(reply.pending.tag, tag);
      return;
    }
    return reply;
  }
  read_all() {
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
  default_of(key: string) {
    return this.defaults.get(key);
  }
  kind_of(key: string) {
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
export function get(host: Host, key: string) {
  const cache = storage(host);
  if (!cache.has(key)) {
    const reply = call("storage.get", { key });
    if (reply !== "unsupported" && "ok" in reply) cache.set(key, reply.ok);
  }
  return clone(cache.get(key)) ?? undefined;
}
export function put(host: Host, key: string, value: Json) {
  storage(host).set(key, clone(value));
  post("storage.set", { key, value });
}
export function remove(host: Host, key: string) {
  storage(host).set(key, null);
  post("storage.delete", { key });
}
export function number(host: Host, key: string) {
  return Number(host.setting(key)) || 0;
}
export function integer(host: Host, key: string) {
  return Math.round(number(host, key));
}
export function rows(host: Host, key: string) {
  const v = host.setting(key);
  return Array.isArray(v) ? v.filter((row) => row && typeof row === "object" && !Array.isArray(row)) : [];
}

export function field(row: Record<string, Json>, key: string) {
  return String(row[key] ?? "");
}
export function flag(row: Record<string, Json>, key: string, fallback: boolean) {
  return typeof row[key] === "boolean" ? row[key] : fallback;
}
export function now_ms() {
  const r = call("app.now");
  return r !== "unsupported" && "ok" in r ? r.ok : 0;
}
export class Clock {
  private at = 0;
  $read() {
    this.at = now_ms() || this.at;
    return this.at;
  }
  $see(at: number) {
    this.at = Math.max(this.at, at);
  }
  $last() {
    return this.at || this.$read();
  }
}
type HttpAnswer = Answer<{ status: number; body_base64?: string; bytes: number }>;
export function status_of(answer: HttpAnswer) {
  if (answer === "unsupported") return error("unsupported");
  if ("ok" in answer) return answer.ok.status;
  return error(
    "denied" in answer ? answer.denied.reason : "error" in answer ? answer.error.message : "pending",
  );
}
export function body_text(answer: HttpAnswer) {
  const status = status_of(answer);
  if (answer === "unsupported" || !("ok" in answer)) return status;
  const { bytes, body_base64 } = answer.ok;
  if (!body_base64 && bytes) return error("the answer was " + bytes + " bytes, more than one answer carries");
  const text = body_base64 ? from_utf8(base64_decode(body_base64)) : "";
  return typeof text === "string" ? [status, text] : error("invalid response text");
}
