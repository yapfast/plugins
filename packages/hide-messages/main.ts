import { register } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { Host, getStored, putStored, removeStored } from "../../kit/host";
import { redecorate } from "../../kit/index";
import * as ui from "../../kit/ui";

/** The message as Yapfast names it everywhere: `d:<id>`. */
function named(message: string) {
  return message.startsWith("d:") ? message : "d:" + message;
}

const host = new Host();
const messages = new Set<string>();
const rooms = new Set<string>();

function save() {
  putStored(host, "hidden", {
    messages: [...messages],
    rooms: [...rooms],
  });
  redecorate();
}

function draw() {
  if (!host.boolean("hide_popover_button")) {
    ui.set_slot(
      "message.actions",
      ui.tree([ui.row([ui.tip(ui.icon_button("hide", "eye-off", "Hide"), "Hide")])]),
    );
  } else {
    ui.clear_slot("message.actions");
  }
}

register({
  activate({ state }) {
    host.load(manifest);
    host.read_all();
    if (state == null) removeStored(host, "hidden");
    else {
      const hidden = getStored(host, "hidden");
      for (const message of hidden?.messages ?? []) messages.add(message);
      for (const room of hidden?.rooms ?? []) rooms.add(room);
    }
    draw();
  },
  deactivate() {
    return {
      state: "kept",
    };
  },
  decorate({ room, message }) {
    if (rooms.has(room) || messages.has(named(message)))
      return {
        hide: true,
      };
  },
  event(batch) {
    if (host.absorb(batch).touched()) draw();
  },
  input(input: Input) {
    if (input.kind === "widget" && input.id === "hide") messages.add(named(input.subject));
    else if (input.kind === "menu" && input.action === "hide") messages.add(named(input.target));
    else if (input.kind === "menu" && input.action === "hide_room") rooms.add(input.target);
    else return;
    save();
  },
  command({ name }) {
    if (name === "unhide") {
      messages.clear();
      rooms.clear();
      save();
      return {
        notice: {
          text: "Everything is shown again.",
        },
      };
    }
    return {
      notice: {
        text: `Hidden until Yapfast restarts: ${messages.size} messages and ${rooms.size} conversations.`,
      },
    };
  },
});
