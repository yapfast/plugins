import { register, post, type Answer } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { Host, integerSetting } from "../../kit/host";
import { discord_Emoji_parse as parseEmoji, isMessage } from "../../kit/helpers";
import { toast } from "../../kit/ui";

const host = new Host();
const kept = 60;

type Target = {
  id: string;
  own?: boolean;
};
const recent: Record<string, Target[]> = Object.create(null);

function parse(body: string) {
  const text = body.trim();
  const pluses = /^\++/.exec(text)?.[0].length;
  if (!pluses) return;
  const rest = text.slice(pluses).trim();
  if (rest.startsWith("<")) {
    const emoji = parseEmoji(rest);
    if (emoji && "id" in emoji && emoji.id != null)
      return {
        pluses,
        emoji: emoji.key,
      };
    return;
  }
  if (rest.startsWith(":") && rest.endsWith(":")) {
    const name = rest.slice(1, -1);
    if (name.length >= 2 && name.length <= 32 && /^[\p{L}\p{N}_]+$/u.test(name))
      return {
        pluses,
        emoji: rest,
      };
    return;
  }
  if (rest && Array.from(rest).length <= 8 && !/[\x00-\x7f\s]/u.test(rest))
    return {
      pluses,
      emoji: rest,
    };
}

function history(tag: string, answer: Answer) {
  if (
    !tag.startsWith("history:") ||
    answer === "unsupported" ||
    !("ok" in answer) ||
    !Array.isArray(answer.ok)
  )
    return;
  const room = tag.slice("history:".length);
  const list = (recent[room] ??= []);
  // History is oldest first. Messages already seen live stay at the end.
  for (let i = answer.ok.length - 1; i >= 0; i--) {
    const message = answer.ok[i];
    if (!isMessage(message) || list.some(({ id }) => id === message.id)) continue;
    list.unshift({
      id: message.id,
      own: message.author.own,
    });
  }
  if (list.length > kept) list.splice(0, list.length - kept);
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
  },
  event(batch) {
    for (const [tag, answer] of host.absorb(batch).replies) history(tag, answer);
    for (const { kind, room, payload } of batch.events) {
      if (kind === "room_selected") {
        const tag = `history:${room ?? ""}`;
        const answer = host.ask(
          "messages.history",
          {
            room: room ?? "",
            limit: 50,
          },
          tag,
        );
        if (answer) history(tag, answer);
      } else if (kind === "message_create" && "author" in payload) {
        const list = (recent[payload.room] ??= []);
        if (list.some(({ id }) => id === payload.id)) continue;
        list.push({
          id: payload.id,
          own: payload.author.own,
        });
        if (list.length > kept) list.shift();
      }
    }
  },
  hook(hook) {
    if (hook.hook !== "message_pre_send") return "unchanged";
    const { room, body } = hook.subject.draft;
    const reaction = parse(body);
    if (!reaction) return "unchanged";
    const { pluses, emoji } = reaction;
    const own = host.boolean("own");
    const target = recent[room]?.filter((item) => own || !item.own).at(-pluses);
    if (!target || pluses > Math.max(1, integerSetting(host, "most")))
      return {
        block: {
          reason: "Nothing that far up to react to",
        },
      };
    post("messages.react", {
      room,
      message: target.id,
      emoji,
      add: true,
    });
    if (host.boolean("say"))
      toast(`Reacted ${emoji.replace(/^:+|:+$/g, "").split(":")[0]} to the message ${pluses} up`);
    return {
      block: {
        reason: "Reacted instead of sending",
      },
    };
  },
});
