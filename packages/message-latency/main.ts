import { register, type Batch, type Event, type Message } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, numericSetting } from "../../kit/host";
import { AuthorBadge, Decoration, redecorate } from "../../kit/index";
import { Annotation } from "../../kit/look";

export const REMEMBERED = 600;
export const DISCORD_EPOCH = 1_420_070_400_000;

/** When Discord made the message with this id, in Unix milliseconds. */
export function madeAt(id: string) {
  const nextId = h.rsplit(id, [":", "/"]).next() ?? id;
  return h.map(h.ok(h.parse(nextId)), (snowflake) => Math.floor(snowflake / 4194304) + DISCORD_EPOCH);
}

/** The gap in words. */
export function words(gapMs: number, millis: boolean) {
  if (gapMs < 1000 || (millis && gapMs < 60_000)) return millis ? `${gapMs} ms` : "under a second";
  const seconds = Math.trunc(gapMs / 1000);
  if (seconds < 60) return `${seconds} s`;
  if (seconds < 3600) return `${Math.trunc(seconds / 60)} min ${seconds % 60} s`;
  return `${Math.trunc(seconds / 3600)} h ${Math.trunc((seconds % 3600) / 60)} min`;
}

/** How loud a gap is, as the original's icon: `warning` for its gold, `danger` at twice the threshold, and muted from two minutes on (most likely a clock that's off, not the network). */
export function tone(gapMs: number, thresholdS: number) {
  const gapS = gapMs / 1000.0;
  if (gapS >= 120.0) return "muted";
  if (gapS >= 2.0 * Math.max(thresholdS, 0.0) && thresholdS > 0.0) return "danger";
  return "warning";
}

export function bare(id: string) {
  return h.rsplit(id, [":", "/"]).next() ?? id;
}

export class Latency {
  host = new Host();
  gaps: Record<string, number> = Object.create(null);
  order: string[] = [];

  activate() {
    this.host.load(manifest);
    this.host.read_all();
  }

  handleResults(ctx: Batch) {
    if (this.host.absorb(ctx).touched()) {
      redecorate();
    }
  }

  handleEvent(event: Event) {
    if (event?.kind !== "message_create") return;
    const messageResult = h.message(event);
    if (messageResult == null) return;
    const message = messageResult;
    if (message.author.own && !this.host.boolean("own")) return;
    const entry = [madeAt(message.id), appNowMs()] as const;
    if (entry[0] == null) return;
    const [made, now] = entry;
    if (now === 0 || now < made) return;
    const gap = now - made;
    if (gap / 1000.0 < numericSetting(this.host, "threshold")) return;
    const id = bare(message.id);
    if (h.insert(this.gaps, h.clone(id), gap) == null) {
      this.order.push(id);
      if (this.order.length > REMEMBERED) {
        const old = h.remove(this.order, 0);
        h.remove(this.gaps, old);
      }
    }
    redecorate();
  }

  decorate(request: Message) {
    try {
      const gap = h.requireValue(h.get(this.gaps, bare(request.message)));
      const said = words(gap, this.host.boolean("millis"));
      const nextTone = tone(gap, numericSetting(this.host, "threshold"));
      const show = this.host.string("show");
      const decoration = new Decoration();
      if (show !== "line") {
        const badge = AuthorBadge.create(said, nextTone)
          .withIcon("clock")
          .tip(`This message was sent with a delay of ${said}.`);
        decoration.author.push(badge);
      }
      if (show === "line" || show === "both") {
        const line = Annotation.create(
          `Reached you ${said} after it was sent`,
          nextTone === "danger" ? "warning" : nextTone,
        );
        decoration.annotation = line.intoValue();
      }
      return decoration.intoAnswer();
    } catch (error) {
      return h.propagate(error);
    }
  }
}

const plugin = new Latency();
register({
  decorate(request) {
    return plugin.decorate(request);
  },

  activate() {
    plugin.activate();
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
