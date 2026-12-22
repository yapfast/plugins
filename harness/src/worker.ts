import assert from "node:assert/strict";
import { AsyncLocalStorage } from "node:async_hooks";
import { test as bunTest } from "bun:test";
import { Parent, type Data } from "./parent";

const scope = new AsyncLocalStorage<Set<Worker>>();
function isolated(run: () => Promise<void>) {
  return async () => {
    const children = new Set<Worker>();
    try {
      await scope.run(children, run);
    } finally {
      await Promise.all([...children].map((child) => child.close()));
    }
  };
}
export function test(name: string, run: () => Promise<void>) {
  bunTest(name, isolated(run), 30000);
}
test.serial = (name: string, run: () => Promise<void>) => bunTest.serial(name, isolated(run), 30000);
test.skip = bunTest.skip;

const MAX_FRAME = 1 << 20;
function spawn(dir: string) {
  const binary = process.env.YAPFAST_PLUGINS || Bun.which("yapfast-plugins");
  if (!binary) throw Error("Set YAPFAST_PLUGINS to the API 2 yapfast-plugins executable");
  return Bun.spawn([binary, "run", "--store", dir], {
    stdin: "pipe",
    stdout: "pipe",
    stderr: "inherit",
    env: process.platform === "win32" ? { SystemRoot: process.env.SystemRoot } : {},
  });
}
export class Worker extends Parent {
  private child!: ReturnType<typeof spawn>;
  private next = 1n;
  private replies: Data[] = [];
  private wake?: () => void;
  readonly faults: Data[] = [];
  private failure?: Error;
  private closed = false;
  private returned = 0;
  private generation = 0;
  private async read() {
    let buffer = Buffer.alloc(0);
    for await (const chunk of this.child.stdout) {
      buffer = Buffer.concat([buffer, chunk]);
      while (buffer.length >= 13) {
        const size = buffer.readUInt32LE();
        assert(size <= MAX_FRAME, "Oversized frame from worker");
        if (buffer.length < 13 + size) break;
        const id = buffer.readBigUInt64LE(5);
        const message = JSON.parse(buffer.toString("utf8", 13, 13 + size));
        buffer = buffer.subarray(13 + size);
        if (process.env.PORTS_DEBUG) console.error(this.id, JSON.stringify(message).slice(0, 320));
        switch (message.t) {
          case "call": {
            const { method, payload } = message.request;
            const answer = this.answer(message.call, method, payload);
            if (!answer.pending) {
              this.returned++;
              this.write(3, id, { t: "return", plugin: this.id, call: message.call, answer });
            }
            break;
          }
          case "log":
            this.logs.push(message.record.level + ": " + message.record.message);
            break;
          case "fault":
            this.faults.push(message.fault);
            throw Error(this.id + " worker fault: " + JSON.stringify(message.fault));
          case "usage":
          case "status":
            break;
          default:
            this.replies.push(message);
        }
        this.generation++;
        this.wake?.();
      }
    }
    if (!this.closed) throw Error(this.id + " worker exited unexpectedly");
  }
  protected async launch(dir: string) {
    const active = scope.getStore();
    assert(active, "Start workers inside a harness test");
    this.child = spawn(dir);
    active.add(this);
    this.read().catch((error) => {
      this.failure = error;
      this.wake?.();
    });
    this.write(1, 1n, { t: "hello", api: 2 });
    assert.equal((await this.until("ready")).api, 2);
  }
  async close() {
    if (this.closed) return;
    this.closed = true;
    scope.getStore()?.delete(this);
    this.child.stdin.end();
    this.child.kill();
    await this.child.exited;
    if (this.failure) throw this.failure;
  }
  private write(kind: number, id: bigint, message: Data) {
    const data = Buffer.from(JSON.stringify(message));
    assert(data.length <= MAX_FRAME, "Request exceeds the worker frame limit");
    const header = Buffer.alloc(13);
    header.writeUInt32LE(data.length);
    header[4] = kind;
    header.writeBigUInt64LE(id, 5);
    this.child.stdin.write(Buffer.concat([header, data]));
    this.child.stdin.flush();
  }
  protected request(message: Data, kind = 2) {
    this.write(kind, ++this.next, message);
  }
  private async wait(what: string, ready: () => boolean) {
    const deadline = performance.now() + 20000;
    while (!ready()) {
      if (this.failure) throw this.failure;
      const ms = deadline - performance.now();
      if (ms <= 0) throw Error(this.id + " waiting for " + what + " after " + this.methods() + " logs " + this.logs);
      await new Promise<void>((resolve) => {
        const timer = setTimeout(resolve, ms);
        this.wake = () => {
          clearTimeout(timer);
          resolve();
        };
      });
      this.wake = undefined;
    }
    if (this.failure) throw this.failure;
  }
  private async until(t: string) {
    await this.wait(t, () => this.replies.some((m) => m.t === t));
    return this.replies.splice(
      this.replies.findIndex((m) => m.t === t),
      1,
    )[0];
  }
  async wait_for(what: string, ready: (fake: this) => boolean) {
    await this.wait(what, () => ready(this));
    await this.settle();
  }
  // Reports have a separate relay from request replies. Drain trailing posts,
  // with a deadline even for a plugin that keeps emitting messages.
  async settle() {
    const start = performance.now();
    let before;
    do {
      before = this.generation;
      // A reply to an asynchronous host call can trigger another call.
      if (this.returned) {
        this.returned = 0;
        this.request({ t: "event", plugin: this.id, events: [] });
        await this.until("event_done");
      } else await Bun.sleep(6);
      if (this.failure) throw this.failure;
      assert(performance.now() - start < 20000, "worker kept sending reports");
    } while (before !== this.generation);
  }
  protected async exchange(message: Data, reply: string) {
    this.request(message);
    const done = await this.until(reply);
    await this.settle();
    return done;
  }
  // Inputs, timer kicks and late answers have no individual acknowledgement.
  // An empty batch runs in the background lane, behind the queued work.
  protected async drain() {
    await this.exchange({ t: "event", plugin: this.id, events: [] }, "event_done");
  }
}
