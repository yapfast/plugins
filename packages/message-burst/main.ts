import { register, post, type MessageView } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { showForm } from "../../kit/form";
import { Host, appNowMs, integerSetting } from "../../kit/host";
import { is_dm } from "../../kit/text";
import * as ui from "../../kit/ui";

export const SECTIONS = [
  ["Merging", ["window", "separator", "attachments", "replies", "toast"]],
  ["Where", ["dms", "servers"]],
];
export const LIMIT = 2000;

/** The two bodies joined, if the result still fits in a message. */
function joined(previous: string, body: string, separator: string) {
  const glue = separator === "space" ? " " : separator === "blank" ? "\n\n" : "\n";
  const combined = previous + glue + body;
  if ([...combined].length <= LIMIT) return combined;
}

// Let the normal send path resolve names and emoji that aren't wired yet.

function needsWiring(body: string) {
  for (const match of body.matchAll(/[@:][\p{L}\p{N}_]+/gu)) {
    const at = match.index ?? 0;
    if (at && /[\p{L}\p{N}<]/u.test(body[at - 1])) continue;
    const token = match[0];
    if (token[0] === "@") {
      if (!["@everyone", "@here", "@silent"].includes(token)) return true;
    } else if (token.length >= 3 && body[at + token.length] === ":") return true;
  }
  return false;
}

type LastMessage = Pick<MessageView, "id" | "body" | "at"> & {
  own: boolean;
  files: boolean;
};

const host = new Host();
const latest = new Map<string, LastMessage>();
const pending = new Map<
  string,
  {
    room: string;
    body: string;
  }
>();
let sequence = 0;

function remember(message: MessageView) {
  const { room, id, body, at, author, attachments } = message;
  // Cache reads outside the send hook, which only has a few milliseconds.
  if (author.own) host.read_all();
  if (latest.size > 200 && !latest.has(room)) latest.clear();
  latest.set(room, {
    id,
    body,
    at,
    own: !!author.own,
    files: (attachments?.length ?? 0) > 0,
  });
}

register({
  activate() {
    host.load(manifest);
    showForm(undefined, SECTIONS);
    host.read_all();
  },
  event(batch) {
    for (const [tag, answer] of host.absorb(batch).replies) {
      const draft = pending.get(tag);
      if (!draft) continue;
      pending.delete(tag);
      if (answer !== "unsupported" && "ok" in answer) continue;
      post("messages.send", draft);
      ui.toast("Couldn't add to your last message, so it was sent on its own");
    }
    for (const { kind, payload } of batch.events) {
      if (kind !== "message_create" && kind !== "message_update") continue;
      if (!("author" in payload)) continue;
      if (kind === "message_create") remember(payload);
      else {
        const last = latest.get(payload.room);
        if (last?.id === payload.id) last.body = payload.body;
      }
    }
  },
  hook(hook) {
    if (hook.hook !== "message_pre_send") return "unchanged";
    const { draft } = hook.subject;
    const { room } = draft;
    const last = latest.get(room);
    if (!last?.own || draft.attachments?.length || !draft.body.trim()) return "unchanged";
    if (!host.boolean(is_dm(room) ? "dms" : "servers")) return "unchanged";
    if (draft.reply_to != null && !host.boolean("replies")) return "unchanged";
    if (last.files && !host.boolean("attachments")) return "unchanged";
    if (appNowMs() - last.at > Math.max(integerSetting(host, "window"), 1) * 1000 || needsWiring(draft.body))
      return "unchanged";
    const body = joined(last.body, draft.body, host.string("separator"));
    if (body == null) return "unchanged";
    const tag = "merge:" + ++sequence;
    const answer = host.ask(
      "messages.edit",
      {
        room,
        message: last.id,
        body,
      },
      tag,
    );
    if (answer && answer !== "unsupported" && ("error" in answer || "denied" in answer)) return "unchanged";
    if (!answer)
      pending.set(tag, {
        room,
        body: draft.body,
      });
    last.body = body;
    last.at = appNowMs();
    const reason = "Added to your last message";
    if (host.boolean("toast")) ui.toast(reason);
    return {
      block: {
        reason,
      },
    };
  },
});
