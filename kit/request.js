import * as h from "./helpers";
import { post } from "./host";
export function answer(reply) {
  return h.has(reply, "ok") ? h.ok(h.clone(reply.ok)) : undefined;
}

export function refusal(reply) {
  if (h.has(reply, "ok")) return;
  if (h.has(reply, "error") || h.has(reply, "denied")) return h.reason(reply);
  return String(JSON.stringify(reply));
}

export class Request {
  method = "";
  payload = undefined;
  static create(method, payload) {
    return Object.assign(new Request(), { method: method, payload: payload ?? null });
  }
  ask(host, tag) {
    return host.ask(this.method, this.payload, tag);
  }
  call() {
    return h.otherwise(h.call_send(this.method, this.payload), (error) => ({
      error: { message: h.to_string(error) },
    }));
  }
  done() {
    const reply = this.call();
    return h.has(reply, "ok") && reply.ok !== false;
  }
  post() {
    post(this.method, this.payload);
  }
}
