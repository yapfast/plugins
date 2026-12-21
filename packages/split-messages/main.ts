import { register, type Batch, type Hook, post } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { clamp, base64_encode as encodeBase64, as_bytes as utf8 } from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host, integerSetting, numericSetting } from "../../kit/host";

export const SECTIONS = [
  ["Splitting", ["limit", "split_at", "leave_gaps", "fences", "numbered"]],
  ["Sending", ["delay", "most", "over_most", "txt_after"]],
];

/** Where to cut `text` so the first piece has at most `room` characters. */
export function cutAt(text: string, room: number, rules: Rules) {
  let hard = 0,
    count = 0,
    line = -1,
    space = -1;
  for (const char of text) {
    if (count++ === room) break;
    if (char === "\n") line = hard;
    if (/\s/u.test(char)) space = hard;
    hard += char.length;
  }
  if (hard === text.length) return hard;
  if (rules.lines && line > hard / 3) return line + 1;
  if ((rules.lines || rules.words) && space > hard / 3) return space + 1;
  return hard;
}

/** The parts `text` is sent as, each at most `rules.limit` characters. */
export function split(text: string, rules: Rules) {
  if (Array.from(text).length <= rules.limit) return [text];
  const reserve = (rules.numbered ? 10 : 0) + (rules.fences ? 24 : 0) + (rules.gaps ? 12 : 0);
  const room = Math.max(1, rules.limit - reserve);
  let parts: string[] = [];
  let rest = text;
  let openFence = undefined;
  while (rest.length !== 0) {
    const at = cutAt(rest, room, rules);
    const piece = rest.slice(0, at),
      after = rest.slice(at);
    let part = openFence ? openFence + "\n" : "";
    if (rules.gaps && rules.lines && piece.startsWith("\n")) part += "** **";
    part += piece.replace(/\n+$/, "");
    if (rules.gaps && rules.lines && piece.endsWith("\n\n") && after) part += "\n** **";
    if (rules.fences) {
      for (const line of piece.split("\n")) {
        const trimmed = line.trimStart();
        if (trimmed.startsWith("```")) openFence = openFence ? undefined : "```" + trimmed.slice(3).trim();
      }
      if (openFence && after) part += "\n```";
    }
    parts.push(part);
    rest = after;
  }
  if (rules.numbered) {
    const total = parts.length;
    parts = parts.map(
      (part: string, i: number) => part.replace(/ +$/, "") + " (" + (i + 1) + "/" + total + ")",
    );
  }
  return parts;
}
const host = new Host();
const queue: [string, string][] = [];

function getRules() {
  const at = host.string("split_at");
  return {
    limit: Math.trunc(clamp(integerSetting(host, "limit"), 100, 4000)),
    lines: at === "lines",
    words: at === "words",
    fences: host.boolean("fences"),
    numbered: host.boolean("numbered"),
    gaps: host.boolean("leave_gaps"),
  };
}

function sendNext() {
  const queued = queue.shift();
  if (queued != null) {
    const [room, body] = queued;
    post("messages.send", {
      room,
      body,
    });
  }
  if (queue.length !== 0) {
    schedule();
  }
}

function schedule() {
  const seconds = clamp(numericSetting(host, "delay"), 0.5, 30.0);
  post("timers.after", {
    interval_ms: Math.round(seconds * 1000),
    tag: "next-part",
  });
}

function handleResults(ctx: Batch) {
  host.absorb(ctx);
}

function handleTimer(tag: string) {
  if (tag === "next-part" && queue.length !== 0) {
    sendNext();
  }
}

function handleHook(hook: Hook) {
  if (hook.hook !== "message_pre_send") return "unchanged";
  const { draft } = hook.subject;
  const txtAfter = Math.trunc(Math.max(integerSetting(host, "txt_after"), 0));
  if (txtAfter > 0 && Array.from(draft.body).length > txtAfter) {
    post("messages.send", {
      room: draft.room,
      body: "",
      attachments: [
        {
          name: "message.txt",
          bytes_base64: encodeBase64(utf8(draft.body)),
        },
      ],
    });
    return {
      block: {
        reason: "Sent as a .txt file",
      },
    };
  }
  const silent = /^\s*@silent(?:\s+|$)/.exec(draft.body);
  const rules = getRules();
  if (silent) rules.limit = Math.max(1, rules.limit - "@silent ".length);
  let parts = split(draft.body.slice(silent?.[0].length ?? 0), rules);
  if (silent) parts = parts.map((part) => "@silent " + part);
  const most = Math.trunc(Math.max(integerSetting(host, "most"), 0));
  if (parts.length < 2) return "unchanged";
  if (most > 0 && parts.length > most) {
    if (host.string("over_most") !== "drop") return "unchanged";
    parts.length = most;
  }
  const first = parts[0];
  const wasEmpty = !queue.length;
  for (let i = 1; i < parts.length; i++) queue.push([draft.room, parts[i]]);
  if (wasEmpty) {
    schedule();
  }
  return {
    changed: {
      draft: {
        ...draft,
        body: first,
      },
    },
  };
}

type Rules = {
  limit: number;
  lines: boolean;
  words: boolean;
  fences: boolean;
  numbered: boolean;
  gaps: boolean;
};

register({
  activate() {
    host.load(manifest);
    showForm(undefined, SECTIONS);
  },
  hook: handleHook,
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
  },
});
