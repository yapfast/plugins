import { register, type Answer, type MessageView } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { isMessage } from "../../kit/helpers";
import { Host, appNowMs } from "../../kit/host";
import { discord_id as discordId, user_mention as userMention } from "../../kit/text";

export function replace(text: string, trigger: string, every: boolean, pick: () => string | undefined) {
  if (!trigger) return;
  let first: string | undefined;
  let changed = false;
  const body = text.replaceAll(trigger, (word, offset: number) => {
    if (/^[\p{L}\p{N}_]/u.test(text.slice(offset + word.length))) return word;
    const id = every ? pick() : (first ??= pick());
    if (id == null) return word;
    changed = true;
    return userMention(id) ?? `<@${id}>`;
  });
  if (changed) return body;
}

const host = new Host();

type Speaker = Pick<MessageView["author"], "bot" | "own">;

const rooms = new Map<string, Map<string, Speaker>>();
let seed = 0;

function note({ room, author }: MessageView) {
  const id = discordId(author.id) ?? author.id;
  let people = rooms.get(room);
  if (!people) rooms.set(room, (people = new Map()));
  if (people.size < 400 || people.has(id))
    people.set(id, {
      bot: author.bot,
      own: author.own,
    });
}

function history(answer: Answer) {
  if (answer === "unsupported" || !("ok" in answer)) return;
  const value = answer.ok;
  const list = value && typeof value === "object" && !Array.isArray(value) ? value.messages : value;
  if (!Array.isArray(list)) return;
  for (const message of list) if (isMessage(message)) note(message);
}

function next(bound: number) {
  if (!seed) seed = appNowMs() | 1;
  seed ^= seed << 13;
  seed ^= seed >> 7;
  seed ^= seed << 17;
  return (seed >>> 0) % bound;
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
  },
  event(batch) {
    for (const [tag, answer] of host.absorb(batch).replies) if (tag === "history") history(answer);
    for (const { kind, room, payload } of batch.events) {
      if (kind === "room_selected") {
        const answer = host.ask(
          "messages.history",
          {
            room: room ?? "",
            limit: 100,
          },
          "history",
        );
        if (answer) history(answer);
      } else if (kind === "message_create" && "author" in payload) note(payload);
    }
  },
  hook(hook) {
    if (hook.hook !== "message_pre_send") return "unchanged";
    const { draft } = hook.subject;
    const trigger = host.string("trigger");
    const people = rooms.get(draft.room);
    if (!people || !trigger || !draft.body.includes(trigger)) return "unchanged";
    const bots = host.boolean("bots"),
      yourself = host.boolean("yourself");
    const candidates: string[] = [];
    for (const [id, { bot, own }] of people) if ((bots || !bot) && (yourself || !own)) candidates.push(id);
    if (!candidates.length) return "unchanged";
    const body = replace(
      draft.body,
      trigger,
      host.boolean("every"),
      () => candidates[next(candidates.length)],
    );
    return body == null
      ? "unchanged"
      : {
          changed: {
            draft: {
              ...draft,
              body,
            },
          },
        };
  },
});
