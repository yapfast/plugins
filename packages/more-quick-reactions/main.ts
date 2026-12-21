import { register, post } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { Host, integerSetting } from "../../kit/host";
import * as ui from "../../kit/ui";

/** The emoji listed, at most `count` (and never more than the six the slots hold). */
export function emojiList(text: string, count: number) {
  return text.split(/\s+/u).filter(Boolean).slice(0, Math.min(count, 6));
}

const host = new Host();
let currentRoom = "";

function emojis() {
  return emojiList(host.string("emojis"), Math.max(0, integerSetting(host, "reaction_count")));
}

function draw() {
  const all = emojis();
  const bar = all.slice(0, 2).map((e, i) => ui.tip(ui.button(`r${i}`, e), "React"));
  const menu = all.slice(2).map((e, i) => {
    const row = ui.button(`r${i + 2}`, `React ${e}`);
    row.icon = "smile";
    return row;
  });
  if (host.boolean("bar") && bar.length !== 0) {
    ui.set_slot("message.actions", ui.tree([ui.row(bar)]));
  } else {
    ui.clear_slot("message.actions");
  }
  if (host.boolean("menu") && menu.length !== 0) {
    ui.set_slot("menu.message", ui.tree(menu.map((button) => ui.row([button]))));
  } else {
    ui.clear_slot("menu.message");
  }
}

register({
  activate() {
    host.load(manifest);
    draw();
  },
  input(input: Input) {
    if (input.kind !== "widget" || !currentRoom || !/^r\d+$/.test(input.id)) return;
    const emoji = emojis()[Number(input.id.slice(1))];
    if (emoji)
      post("messages.react", {
        room: currentRoom,
        message: input.subject,
        emoji,
        add: true,
      });
  },
  event(batch) {
    if (batch.results.length && host.absorb(batch).touched()) draw();
    for (const event of batch.events) if (event.kind === "room_selected") currentRoom = event.room ?? "";
  },
});
