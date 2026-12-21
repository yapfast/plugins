import { call, type Answer, type Batch } from "@yapfast/sdk";

export function value<T>(answer: Answer<T>) {
  if (answer !== "unsupported" && "ok" in answer) return answer.ok;
}

// The worker may reply immediately or deliver the answer in a later batch.
// A pending tag identifies one call. Subscriptions have a separate lifetime.
export function replies() {
  const waiting = new Map<string, (answer: Answer) => void>();

  function receive<T>(answer: Answer<T>, done: (reply: Answer<T>) => void) {
    if (answer !== "unsupported" && "pending" in answer) {
      waiting.set(answer.pending.tag, (reply) => done(reply as Answer<T>));
    } else {
      done(answer);
    }
  }

  function event({ results }: Batch): undefined {
    for (const { call, answer } of results) {
      const tag = String(call);
      const done = waiting.get(tag);
      if (!done) continue;
      waiting.delete(tag);
      done(answer);
    }
  }
  return { receive, event };
}

// Settings subscriptions deliver more than one result with the same tag.
export function settingsChanges() {
  const watch = call("settings.on_change");
  const tag = watch !== "unsupported" && "pending" in watch ? watch.pending.tag : undefined;
  return ({ results }: Batch, key?: string) =>
    results.some(({ call, answer }) => {
      if (String(call) !== tag) return false;
      const news = value(answer);
      if (!news || typeof news !== "object" || !("changed" in news)) return false;
      const { changed } = news;
      if (!changed || typeof changed !== "object") return false;
      return key ? Object.hasOwn(changed, key) : Object.keys(changed).length > 0;
    });
}
