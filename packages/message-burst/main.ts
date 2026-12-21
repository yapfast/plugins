import { register, type Batch, type Event, type Hook, type MessageView } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host, appNowMs, integerSetting, post } from "../../kit/host";
import { is_dm } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const SECTIONS = [
  ["Merging", ["window", "separator", "attachments", "replies", "toast"]],
  ["Where", ["dms", "servers"]],
];
export const LIMIT = 2000;

/** The two bodies joined, if the result still fits in a message. */
export function joined(old: string, new_: any, separator: string) {
  let glue;
  if (separator === "space") {
    glue = " ";
  } else if (separator === "blank") {
    glue = "\n\n";
  } else {
    glue = "\n";
  }
  const both = `${old}${glue}${new_}`;
  return h.chars(both).count() <= LIMIT ? both : undefined;
}

export function needsWiring(body: string) {
  const chars = h.collect(h.chars(body));
  for (const item of h.items(h.enumerate(h.iter(chars)))) {
    const [i, c] = item;
    const start = i === 0 || !(h.is_alphanumeric(chars[i - 1]) || chars[i - 1] === "<");
    if (c === "@" && start) {
      const word = h.joinText(
        h.take_while(h.iter(chars.slice(i + 1)), (c4) => h.is_alphanumeric(c4) || c4 === "_"),
      );
      if (word.length !== 0 && word !== "everyone" && word !== "here" && word !== "silent") return true;
    }
    if (c === ":" && start) {
      const word = h.joinText(
        h.take_while(h.iter(chars.slice(i + 1)), (c5) => h.is_alphanumeric(c5) || c5 === "_"),
      );
      if (word.length >= 2 && h.get(chars, i + 1 + h.chars(word).count()) === ":") return true;
    }
  }
  return false;
}

export class Last {
  id = "";
  own = false;
  body = "";
  at = 0;
  files = false;
}

export class Merge {
  room = "";
  text = "";
}

export class Burst {
  host = new Host();
  last: Record<string, Last> = Object.create(null);
  merges: Record<string, Merge> = Object.create(null);
  next = 0;

  /** Reads the settings now, outside a send, so the hook finds them kept: a hook has a few milliseconds and each read is a call. */
  warm() {
    [
      integerSetting(this.host, "window"),
      this.host.string("separator"),
      this.host.boolean("replies"),
      this.host.boolean("dms"),
      this.host.boolean("servers"),
      this.host.boolean("toast"),
      this.host.boolean("attachments"),
    ];
  }

  remember(message: MessageView) {
    if (message.author.own) {
      this.warm();
    }
    if (h.len(this.last) > 200 && !h.contains_key(this.last, message.room)) {
      this.last = h.clear(this.last);
    }
    h.insert(
      this.last,
      h.clone(message.room),
      Object.assign(new Last(), {
        id: h.clone(message.id),
        own: message.author.own,
        body: h.clone(message.body),
        at: message.at,
        files: !h.is_empty(message.attachments),
      }),
    );
  }

  activate() {
    this.host.load(manifest);
    showForm(undefined, SECTIONS);
    this.host.read_all();
  }

  handleResults(ctx: Batch) {
    for (const item of this.host.absorb(ctx).replies) {
      const [tag, answer] = item;
      const removeResult = h.remove(this.merges, tag);
      if (removeResult == null) continue;
      const merge = removeResult;
      if (h.has(answer, "ok")) continue;
      post("messages.send", {
        room: merge.room,
        body: merge.text,
      });
      uiLib.toast("Couldn't add to your last message, so it was sent on its own");
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "message_create") {
      const messageResult = h.message(event);
      if (messageResult != null) {
        const message = messageResult;
        this.remember(message);
      }
    } else if (event?.kind === "message_update") {
      const messageResult = h.message(event);
      if (messageResult != null) {
        const message = messageResult;
        const filterResult = h.filter(h.get_mut(this.last, message.room), (last) =>
          h.equal(last.id, message.id),
        );
        if (filterResult != null) {
          const last = filterResult;
          last.body = h.clone(message.body);
        }
      }
    }
  }

  handleHook(hook: Hook) {
    const filterResult = hook.hook === "message_pre_send" ? hook.subject.draft : undefined;
    if (filterResult == null) return "unchanged";
    const draft = filterResult;
    if (
      !h.is_empty(draft.attachments) ||
      draft.body.trim().length === 0 ||
      !h.is_some_and(h.get(this.last, draft.room), (last) => last.own)
    )
      return "unchanged";
    const dm = is_dm(draft.room);
    if (
      (dm && !this.host.boolean("dms")) ||
      (!dm && !this.host.boolean("servers")) ||
      !h.is_empty(draft.attachments) ||
      draft.body.trim().length === 0 ||
      (draft.reply_to != null && !this.host.boolean("replies"))
    )
      return "unchanged";
    if (needsWiring(draft.body)) return "unchanged";
    const cloneResult = h.clone(h.filter(h.get(this.last, draft.room), (last) => last.own));
    if (cloneResult == null) return "unchanged";
    const last = cloneResult;
    if (last.files && !this.host.boolean("attachments")) return "unchanged";
    const window = Math.trunc(Math.max(integerSetting(this.host, "window"), 1)) * 1000;
    if (h.saturating_sub(appNowMs(), last.at) > window) return "unchanged";
    const joinedResult = joined(last.body, draft.body, this.host.string("separator"));
    if (joinedResult == null) return "unchanged";
    const body = joinedResult;
    this.next += 1;
    const tag = `merge:${this.next}`;
    const askResult = this.host.ask(
      "messages.edit",
      {
        room: draft.room,
        message: last.id,
        body,
      },
      tag,
    );
    if (askResult != null && (h.has(askResult, "error") || h.has(askResult, "denied"))) return "unchanged";
    if (askResult == null) {
      h.insert(
        this.merges,
        tag,
        Object.assign(new Merge(), {
          room: draft.room,
          text: draft.body,
        }),
      );
    }
    const kept = h.get_mut(this.last, draft.room);
    if (kept != null) {
      kept.body = body;
      kept.at = appNowMs();
    }
    if (this.host.boolean("toast")) {
      uiLib.toast("Added to your last message");
    }
    return {
      block: {
        reason: "Added to your last message",
      },
    };
  }
}

const plugin = new Burst();
register({
  activate() {
    plugin.activate();
  },

  hook(hook) {
    return plugin.handleHook(hook);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
