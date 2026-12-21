import { register, type Batch, type Hook } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host, integerSetting, numericSetting, post } from "../../kit/host";

export const SECTIONS = [
  ["Splitting", ["limit", "split_at", "leave_gaps", "fences", "numbered"]],
  ["Sending", ["delay", "most", "over_most", "txt_after"]],
];

/** Where to cut `text` so the first piece has at most `room` characters. */
export function cutAt(text: string, room: number, rules: Rules) {
  const chars = h.collect(h.char_indices(text));
  if (chars.length <= room) return text.length;
  const hard = chars[room][0];
  const window = text.slice(0, hard);
  if (rules.lines) {
    const filterResult = h.filter(h.rfind(window, "\n"), (at) => at > Math.trunc(hard / 3));
    if (filterResult != null) {
      const at = filterResult;
      return at + 1;
    }
  }
  if (rules.lines || rules.words) {
    const filterResult = h.filter(h.rfind(window, h.is_whitespace), (at) => at > Math.trunc(hard / 3));
    if (filterResult != null) {
      const at = filterResult;
      return at + 1;
    }
  }
  return hard;
}

/** The parts `text` is sent as, each at most `rules.limit` characters. */
export function split(text: string, rules: Rules) {
  if (h.chars(text).count() <= rules.limit) return [text];
  const reserve = (rules.numbered ? 10 : 0) + (rules.fences ? 24 : 0) + (rules.gaps ? 12 : 0);
  const room = Math.max(h.saturating_sub(rules.limit, reserve), 1);
  let parts = [];
  let rest = text;
  let openFence = undefined;
  while (rest.length !== 0) {
    const at = cutAt(rest, room, rules);
    const splitAtResult = h.split_at(rest, at);
    const [piece, after] = splitAtResult;
    let part = "";
    {
      const fence = openFence;
      if (fence != null) {
        part += fence;
        part += "\n";
      }
    }
    if (rules.gaps && rules.lines && h.starts_with(piece, "\n")) {
      part += "** **";
    }
    part += h.trim_end_matches(piece, "\n");
    if (rules.gaps && rules.lines && h.ends_with(piece, "\n\n") && !h.is_empty(after)) {
      part += "\n** **";
    }
    if (rules.fences) {
      let fence = h.clone(openFence);
      for (const line of h.items(h.lines(piece))) {
        const nextLine = line.trimStart();
        const language = h.strip_prefix(nextLine, "```");
        if (language != null) {
          fence = (() => {
            const entry = fence;
            if (entry != null) return;
            return `\`\`\`${language.trim()}`;
          })();
        }
      }
      if (fence != null && !h.is_empty(after)) {
        part += "\n```";
      }
      openFence = fence;
    }
    parts = h.append(parts, part);
    rest = after;
  }
  if (rules.numbered) {
    const total = h.len(parts);
    parts = parts.map(
      (part: string, i: number) => h.trim_end_matches(part, " ") + " (" + (i + 1) + "/" + total + ")",
    );
  }
  return parts;
}

export class Split {
  host = new Host();
  queue: [string, string][] = [];

  rules() {
    const at = this.host.string("split_at");
    return Object.assign(new Rules(), {
      limit: Math.trunc(h.clamp(integerSetting(this.host, "limit"), 100, 4000)),
      lines: at === "lines",
      words: at === "words",
      fences: this.host.boolean("fences"),
      numbered: this.host.boolean("numbered"),
      gaps: this.host.boolean("leave_gaps"),
    });
  }

  sendNext() {
    const popFrontResult = h.pop_front(this.queue);
    if (popFrontResult != null) {
      const [room, body] = popFrontResult;
      post("messages.send", {
        room,
        body,
      });
    }
    if (this.queue.length !== 0) {
      this.schedule();
    }
  }

  schedule() {
    const seconds = h.clamp(numericSetting(this.host, "delay"), 0.5, 30.0);
    post("timers.after", {
      interval_ms: Math.trunc(Math.round(seconds * 1000.0)),
      tag: "next-part",
    });
  }

  activate() {
    this.host.load(manifest);
    showForm(undefined, SECTIONS);
  }

  handleResults(ctx: Batch) {
    this.host.absorb(ctx);
  }

  handleTimer(tag: string) {
    if (tag === "next-part" && this.queue.length !== 0) {
      this.sendNext();
    }
  }

  handleHook(hook: Hook) {
    const filterResult = hook.hook === "message_pre_send" ? hook.subject.draft : undefined;
    if (filterResult == null) return "unchanged";
    const draft = filterResult;
    const txtAfter = Math.trunc(Math.max(integerSetting(this.host, "txt_after"), 0));
    if (txtAfter > 0 && h.chars(draft.body).count() > txtAfter) {
      post("messages.send", {
        room: draft.room,
        body: "",
        attachments: [
          {
            name: "message.txt",
            bytes_base64: h.base64_encode(h.as_bytes(draft.body)),
          },
        ],
      });
      return {
        block: {
          reason: "Sent as a .txt file",
        },
      };
    }
    const trimmed = draft.body.trimStart();
    const silent = h.filter(
      h.strip_prefix(trimmed, "@silent"),
      (rest) => h.is_empty(rest) || h.starts_with(rest, h.is_whitespace),
    );
    const rules = this.rules();
    let text;
    if (silent != null) {
      rules.limit = Math.max(h.saturating_sub(rules.limit, "@silent ".length), 1);
      text = silent.trimStart();
    } else {
      text = draft.body;
    }
    let parts = split(text, rules);
    if (silent != null) {
      parts = parts.map((part: string) => "@silent " + part);
    }
    const most = Math.trunc(Math.max(integerSetting(this.host, "most"), 0));
    if (h.len(parts) < 2) return "unchanged";
    if (most > 0 && h.len(parts) > most) {
      if (this.host.string("over_most") !== "drop") return "unchanged";
      h.truncate(parts, most);
    }
    const nextParts = h.iter(parts);
    const first = nextParts.next() ?? "";
    const wasEmpty = this.queue.length === 0;
    this.queue = h.extended(
      this.queue,
      h.map(nextParts, (part) => [draft.room, part]),
    );
    if (wasEmpty) {
      this.schedule();
    }
    return {
      changed: {
        draft: Object.assign(h.clone(draft), {
          body: first,
        }),
      },
    };
  }
}

export class Rules {
  limit = 0;
  lines = false;
  words = false;
  fences = false;
  numbered = false;

  /** BetterDiscord's Leave gaps: a part that starts or ends on an empty line keeps it, held open with `** **`. */
  gaps = false;
}

const plugin = new Split();
register({
  activate() {
    plugin.activate();
  },

  hook(hook) {
    return plugin.handleHook(hook);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
  },
});
