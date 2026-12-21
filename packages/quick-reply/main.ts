import { register, post, type Answer, type MessageView } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { as_str as asString, get as getField, isMessage, message as eventMessage } from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host } from "../../kit/host";
import { person_id } from "../../kit/text";

export const SECTIONS = [
  ["Which messages", ["ignore_blocked", "ignore_bots", "reply_own"]],
  ["Stepping", ["at_end", "jump"]],
];
export const INTRO =
  "Bind the four keys in Settings > Keybinds (Vencord uses Ctrl+Up / Ctrl+Down to reply and Ctrl+Shift+Up / Down to edit). A bound key works wherever Yapfast hears it, not only in the composer.";
const host = new Host();
const blocked = new Set<string>();
let room = "";
let messages: MessageView[] = [];
let cursors: Partial<Record<"reply" | "edit", string>> = {};

function remember(message: MessageView) {
  if (message.room && message.room !== room) return;
  const index = messages.findIndex((item) => item.id === message.id);
  if (index >= 0) {
    messages[index] = message;
    return;
  }
  messages.push(message);
  messages.sort((a, b) => a.at - b.at);
  if (messages.length > 300) messages.shift();
}

function walk(mode: "reply" | "edit", up: boolean) {
  if (!room) return;
  const candidates = messages.filter(({ deleted, author }) => {
    if (deleted) return false;
    if (mode === "edit") return author.own;
    if (author.own) return host.boolean("reply_own");
    if (author.bot && host.boolean("ignore_bots")) return false;
    return !host.boolean("ignore_blocked") || !blocked.has(person_id(author.id));
  });
  if (!candidates.length) return;
  const at = candidates.findIndex((item) => item.id === cursors[mode]);
  // Both directions start at the newest eligible message if the cursor disappeared.
  const count = candidates.length;
  let next = at < 0 ? count - 1 : at + (up ? -1 : 1);
  if (host.string("at_end") === "wrap") next = (next + count) % count;
  if (next === at || !candidates[next]) return;
  const message = candidates[next].id;
  post(mode === "reply" ? "discord.start_reply" : "discord.start_edit", {
    room,
    message,
  });
  if (host.boolean("jump"))
    post("messages.jump_to", {
      room,
      message,
    });
  cursors[mode] = message;
}

function receive(tag: string, answer: Answer) {
  if (answer === "unsupported" || !("ok" in answer) || !Array.isArray(answer.ok)) return;
  if (tag === `history:${room}`) {
    for (const item of answer.ok) if (isMessage(item)) remember(item);
  } else if (tag === "blocked") {
    blocked.clear();
    for (const item of answer.ok) {
      const id = asString(getField(item, "id"));
      if (id) blocked.add(id);
    }
  }
}

function refreshBlocked() {
  if (!host.boolean("ignore_blocked")) return;
  const reply = host.ask("people.blocked", {}, "blocked");
  if (reply) receive("blocked", reply);
}

register({
  activate() {
    host.load(manifest);
    showForm(INTRO, SECTIONS);
    refreshBlocked();
  },
  event(batch) {
    for (const [tag, reply] of host.absorb(batch).replies) receive(tag, reply);
    for (const event of batch.events) {
      if (event.kind === "room_selected") {
        room = event.room ?? "";
        messages = [];
        cursors = {};
        const tag = `history:${room}`;
        const reply = host.ask(
          "messages.history",
          {
            room,
            limit: 100,
          },
          tag,
        );
        if (reply) receive(tag, reply);
        refreshBlocked();
      } else if (event.kind === "message_create" || event.kind === "message_update") {
        const message = eventMessage(event);
        if (!message) continue;
        if (message.author.own) {
          if (event.kind === "message_create" && message.room === room) cursors = {};
          if (event.kind === "message_update" && message.id === cursors.edit) delete cursors.edit;
        }
        remember(message);
      } else if (event.kind === "message_delete") {
        const { payload } = event;
        if ("id" in payload) messages = messages.filter((item) => item.id !== payload.id);
      }
    }
  },
  input({ kind, action }) {
    if (kind !== "keybind") return;
    if (action === "reply_up" || action === "reply_down") walk("reply", action === "reply_up");
    if (action === "edit_up" || action === "edit_down") walk("edit", action === "edit_up");
  },
});
