import { register, type MessageView, type Message } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { Host, appNowMs, numericSetting } from "../../kit/host";
import { AuthorBadge, Decoration, redecorate } from "../../kit/index";
import { Annotation } from "../../kit/look";

export const REMEMBERED = 600;
export const DISCORD_EPOCH = 1_420_070_400_000;

/** When Discord made the message with this id, in Unix milliseconds. */
export function madeAt(id: string) {
  const snowflake = bare(id);
  if (/^[+-]?\d+$/.test(snowflake)) return Math.floor(Number(snowflake) / 4194304) + DISCORD_EPOCH;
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
  return id.slice(Math.max(id.lastIndexOf("/"), id.lastIndexOf(":")) + 1);
}

const host = new Host();
const gaps = new Map<string, number>();

function remember(message: MessageView) {
  if (message.author.own && !host.boolean("own")) return;
  const sent = madeAt(message.id);
  if (sent == null) return;
  const now = appNowMs();
  if (!now || now < sent) return;
  const gap = now - sent;
  if (gap < numericSetting(host, "threshold") * 1000) return;
  gaps.set(bare(message.id), gap);
  if (gaps.size > REMEMBERED) {
    const oldest = gaps.keys().next().value;
    if (oldest != null) gaps.delete(oldest);
  }
  redecorate();
}

function decorate(request: Message) {
  const gap = gaps.get(bare(request.message));
  if (gap == null) return;
  const said = words(gap, host.boolean("millis"));
  const nextTone = tone(gap, numericSetting(host, "threshold"));
  const show = host.string("show");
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
}

register({
  decorate,
  activate() {
    host.load(manifest);
    host.read_all();
  },
  event(batch) {
    if (batch.results.length && host.absorb(batch).touched()) redecorate();
    for (const { kind, payload } of batch.events)
      if (kind === "message_create" && "author" in payload) remember(payload);
  },
});
