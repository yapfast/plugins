import { call, post, type Answer, type Result, type Method } from "@yapfast/sdk";
import type { Host } from "./host";
import { clone, isFailure, answerReason } from "./helpers";

export function answer<T>(reply: Answer<T> | undefined): T | undefined {
  if (reply && reply !== "unsupported" && "ok" in reply && !isFailure(reply.ok)) return clone(reply.ok);
}
export function refusal(reply: Answer) {
  if (reply !== "unsupported" && "ok" in reply) return;
  return answerReason(reply) ?? JSON.stringify(reply);
}

// Some requests carry builder objects with a toJSON method, and reads accept
// an empty payload. The method still determines the successful reply type.
export class Request<M extends Method = Method> {
  private constructor(
    public method: M,
    public payload: object | null,
  ) {}
  static create<M extends Method>(method: M, payload: object | null) {
    return new Request(method, payload);
  }
  ask(host: Host, tag: string) {
    return host.ask(this.method, this.payload, tag);
  }
  call(): Answer<Result<M>> {
    const send = call as (method: M, payload: object | null) => Answer<Result<M>>;
    return send(this.method, this.payload);
  }
  done() {
    const reply = this.call();
    return reply !== "unsupported" && "ok" in reply && reply.ok !== false;
  }
  post() {
    const send = post as (method: M, payload: object | null) => void;
    send(this.method, this.payload);
  }
}
