import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json";
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
export const SECTIONS = [
  ["Splitting", ["limit", "split_at", "leave_gaps", "fences", "numbered"]],
  ["Sending", ["delay", "most", "over_most", "txt_after"]],
];
export function cut_at(text, room, rules) {
  let chars = h.collect(h.char_indices(text));
  if (h.len(chars) <= room) {
    return h.len(text);
  }

  let hard = chars[room][0];
  let window = text.slice(0, hard);
  if (rules.lines) {
    let value1;
    let at;
    if (
      ((value1 = h.filter(h.rfind(window, "\n"), (at) => at > Math.trunc(hard / 3))), value1 != null) &&
      ((at = value1), true)
    ) {
      return at + 1;
    }
  }

  if (rules.lines || rules.words) {
    let value2;
    let at;
    if (
      ((value2 = h.filter(h.rfind(window, h.is_whitespace), (at) => at > Math.trunc(hard / 3))),
      value2 != null) &&
      ((at = value2), true)
    ) {
      return at + 1;
    }
  }

  return hard;
}
export function split(text, rules) {
  if (h.chars(text).count() <= rules.limit) {
    return [text];
  }

  let reserve =
    (() => {
      if (rules.numbered) {
        return 10;
      } else {
        return 0;
      }
    })() +
    (() => {
      if (rules.fences) {
        return 24;
      } else {
        return 0;
      }
    })() +
    (() => {
      if (rules.gaps) {
        return 12;
      } else {
        return 0;
      }
    })();
  let room = Math.max(h.saturating_sub(rules.limit, reserve), 1);
  let parts = [];
  let rest = text;
  let open_fence = undefined;
  while (!h.is_empty(rest)) {
    let at = cut_at(rest, room, rules);
    let value3 = h.split_at(rest, at);
    let piece = value3[0];
    let after = value3[1];
    let part = "";
    {
      let fence = open_fence;
      if (fence != null) {
        part += fence;
        part = h.append(part, "\n");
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
      let fence = h.clone(open_fence);
      for (const item5 of h.items(h.lines(piece))) {
        let line = item5;
        let line6 = line.trimStart();
        {
          let language = h.strip_prefix(line6, "```");
          if (language != null) {
            fence = (() => {
              const value8 = fence;
              if (value8 != null) {
                return undefined;
              } else if (value8 == null) {
                return `\`\`\`${language.trim()}`;
              }
            })();
          }
        }
      }
      if (fence != null && !h.is_empty(after)) {
        part += "\n```";
      }

      open_fence = fence;
    }

    parts = h.append(parts, part);
    rest = after;
  }

  if (rules.numbered) {
    let total = h.len(parts);
    for (const item9 of h.items(h.iter(parts).enumerate())) {
      let index = item9[0];
      let part = item9[1];
      part = h.trim_end_matches(part, " ");
      part += ` (${index + 1}/${total})`;
    }
  }

  return parts;
}
export class Split {
  host = new hostLib.Host();
  queue = [];
  $rules() {
    let at = this.host.string("split_at");
    return Object.assign(new Rules(), {
      limit: h.integer(h.clamp(this.host.integer("limit"), 100, 4000)),
      lines: h.equal(at, "lines"),
      words: h.equal(at, "words"),
      fences: this.host.boolean("fences"),
      numbered: this.host.boolean("numbered"),
      gaps: this.host.boolean("leave_gaps"),
    });
  }
  $send_next() {
    {
      let value10;
      let room;
      let body;
      if (
        ((value10 = h.pop_front(this.queue)), value10 != null) &&
        ((room = value10[0]), true) &&
        ((body = value10[1]), true)
      ) {
        hostLib.post("messages.send", { room: room, body: body });
      }
    }
    if (!h.is_empty(this.queue)) {
      this.$schedule();
    }
  }
  $schedule() {
    let seconds = h.clamp(this.host.number("delay"), 0.5, 30.0);
    hostLib.post("timers.after", { interval_ms: h.integer(Math.round(seconds * 1000.0)), tag: "next-part" });
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    formLib.show(undefined, SECTIONS);
    return undefined;
  }
  $answered(ctx) {
    this.host.absorb(ctx);
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "next-part") && !h.is_empty(this.queue)) {
      this.$send_next();
    }

    return undefined;
  }
  $hook(_ctx, hook) {
    let value12 = h.filter(hook.subject.draft, (arg11) => h.equal(hook.hook, "message_pre_send"));
    if (!(value12 != null)) {
      return "unchanged";
    }
    let draft = value12;
    let txt_after = h.integer(Math.max(this.host.integer("txt_after"), 0));
    if (txt_after > 0 && h.chars(draft.body).count() > txt_after) {
      hostLib.post("messages.send", {
        room: draft.room,
        body: "",
        attachments: [{ name: "message.txt", bytes_base64: h.base64_encode(h.as_bytes(draft.body)) }],
      });
      return { block: { reason: "Sent as a .txt file" } };
    }

    let trimmed = draft.body.trimStart();
    let silent = h.filter(
      h.strip_prefix(trimmed, "@silent"),
      (rest) => h.is_empty(rest) || h.starts_with(rest, h.is_whitespace),
    );
    let rules = this.$rules();
    let text13;
    {
      const value14 = silent;
      if (value14 != null) {
        let rest = value14;

        rules.limit = Math.max(h.saturating_sub(rules.limit, h.len("@silent ")), 1);
        text13 = rest.trimStart();
      } else if (value14 == null) {
        text13 = h.as_str(draft.body);
      }
    }
    let parts = split(text13, rules);
    if (silent != null) {
      for (const item15 of h.items(parts)) {
        let part = item15;
        part = `@silent ${part}`;
      }
    }

    let most = h.integer(Math.max(this.host.integer("most"), 0));
    if (h.len(parts) < 2) {
      return "unchanged";
    }

    if (most > 0 && h.len(parts) > most) {
      if (!h.equal(this.host.string("over_most"), "drop")) {
        return "unchanged";
      }

      h.truncate(parts, most);
    }

    let parts16 = h.iter(parts);
    let first = parts16.next() ?? "";
    let was_empty = h.is_empty(this.queue);
    this.queue = h.extended(
      this.queue,
      h.map(parts16, (part) => [h.clone(draft.room), part]),
    );
    if (was_empty) {
      this.$schedule();
    }

    return { changed: { draft: Object.assign(h.clone(draft), { body: first }) } };
  }
}
export class Rules {
  limit = 0;
  lines = false;
  words = false;
  fences = false;
  numbered = false;
  gaps = false;
}
const plugin = new Split();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  hook(hook) {
    return plugin.$hook({}, hook);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
  },
});
