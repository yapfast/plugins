import { register, type Batch, type Event, type Hook, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { showForm } from "../../kit/form";
import { Host, getStored, putStored } from "../../kit/host";
import { migrate } from "../../kit/settings";
import * as uiLib from "../../kit/ui";

export const SECTIONS = [
  ["The switch", ["persist", "per_channel", "auto_disable", "start_on"]],
  ["Looks", ["show_button", "toast"]],
];

/** The draft with `@silent` in front, unless it is there already. */
export function silenced(body: string) {
  if (!body.trim() || /^\s*@silent(?:\s|$)/.test(body)) return;
  return `@silent ${body}`;
}
const host = new Host();

/** On everywhere, when not per conversation. */
let currentOn = false;

/** The conversations it is on in, when per conversation. */
let currentRooms = new Set<string>();
let currentRoom = "";

function isOn(room: string) {
  if (host.boolean("per_channel")) return currentRooms.has(room);
  return currentOn;
}

function set(room: string, on: boolean) {
  if (host.boolean("per_channel")) {
    if (on) {
      currentRooms.add(room);
    } else {
      currentRooms.delete(room);
    }
    const rooms = [...currentRooms];
    putStored(host, "rooms", rooms);
  } else {
    currentOn = on;
    putStored(host, "on", on);
  }
  if (host.boolean("toast")) {
    uiLib.toast(on ? "Silent sending is on" : "Silent sending is off");
  }
  draw();
}

function draw() {
  if (!host.boolean("show_button")) {
    uiLib.clear_slot("composer");
    return;
  }
  const on = isOn(currentRoom);
  let button;
  if (on) {
    button = uiLib.icon_button("toggle", "bell", "Disable Silent Message");
  } else {
    const off = uiLib.icon_button("toggle", "bell-off", "Enable Silent Message");
    off.tone = "danger";
    off.selected = true;
    button = off;
  }
  uiLib.set_slot("composer", uiLib.tree([uiLib.row([button])]));
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  if (answers.touched()) {
    draw();
  }
}

function handleEvent(event: Event) {
  if (event?.kind === "room_selected") {
    const room = event.room ?? "";
    if (
      room !== currentRoom &&
      currentRoom.length !== 0 &&
      host.string("persist") === "none" &&
      !host.boolean("per_channel")
    ) {
      currentOn = false;
      putStored(host, "on", false);
    }
    currentRoom = room;
    draw();
  }
}

function handleHook(hook: Hook) {
  if (hook.hook !== "message_pre_send") return "unchanged";
  const { draft } = hook.subject;
  if (!isOn(draft.room)) return "unchanged";
  const body = silenced(draft.body);
  if (!body) return "unchanged";
  if (host.boolean("auto_disable")) set(draft.room, false);
  return {
    changed: {
      draft: {
        ...draft,
        body,
      },
    },
  };
}

register({
  activate() {
    host.load(manifest);
    showForm(undefined, SECTIONS);
    migrate(host, "after_send", "auto_disable", (old: Json) => old !== "stay");
    const kept = host.string("persist") === "restarts" ? getStored(host, "on") : undefined;
    currentOn = kept ?? host.boolean("start_on");
    currentRooms = new Set(getStored(host, "rooms") ?? []);
    draw();
  },
  hook: handleHook,
  input(input: Input) {
    if (input.kind === "widget" && input.id === "toggle") {
      const room = input.subject || currentRoom;
      set(room, !isOn(room));
    } else if (input.kind === "keybind" && input.action === "toggle") set(currentRoom, !isOn(currentRoom));
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
