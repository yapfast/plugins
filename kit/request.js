import * as h from "./helpers";
import * as hostLib from "./host";
export function answer(answer1) {
  const value2 = answer1;
  if (h.has(value2, "ok")) {
    let value = value2.ok;
    return h.ok(h.clone(value));
  } else {
    return undefined;
  }
}
export function refusal(answer3) {
  const value4 = answer3;
  if (h.has(value4, "ok")) {
    return undefined;
  } else if (h.has(value4, "error")) {
    let message = value4.error?.message ?? value4.denied?.reason;
    return h.clone(message);
  } else if (h.has(value4, "denied")) {
    let reason = value4.error?.message ?? value4.denied?.reason;
    return h.clone(reason);
  } else {
    let other = value4;
    return `${h.format(other, "?")}`;
  }
}
export class Request {
  method = "";
  payload = undefined;
  static new_(method, payload) {
    return Object.assign(new Request(), { method: method, payload: payload ?? null });
  }
  $ask(host, tag) {
    return host.ask(this.method, this.payload, tag);
  }
  $call() {
    return h.otherwise(h.call_send(this.method, this.payload), (error) => ({
      error: { message: h.to_string(error) },
    }));
  }
  $done() {
    return (() => {
      const value5 = this.$call();
      if (
        h.has(value5, "ok") &&
        (() => {
          let value = value5.ok;
          return !h.equal(value, false);
        })()
      ) {
        let value = value5.ok;
        return true;
      } else {
        return false;
      }
    })();
  }
  $post() {
    hostLib.post(this.method, this.payload);
  }
}
