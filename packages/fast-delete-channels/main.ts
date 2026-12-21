import { call, register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { Host } from "../../kit/host";
import { refusal } from "../../kit/request";
import { clear, RowMark, RowPress } from "../../kit/rows";
import * as ui from "../../kit/ui";

const host = new Host();
let shown = false;
let openServer: string | undefined;
let asking: string | undefined;

function draw() {
  clear(undefined).call();
  if (!shown) return;
  const response = call("rooms.list", {});
  if (response === "unsupported" || !("ok" in response) || !Array.isArray(response.ok)) return;
  const rooms = response.ok;
  const whole = host.boolean("whole_list");
  for (const room of rooms) {
    if (!room || typeof room !== "object" || Array.isArray(room) || room.dm || room.group) continue;
    if (typeof room.id !== "string" || (!whole && room.server !== openServer)) continue;
    RowMark.room(room.id).button("trash", "trash", "Delete channel").send();
  }
}

function deleteChannel(room: string) {
  const answer = host.ask("channels.delete", { room }, "delete");
  if (answer != null) {
    deleted(answer);
  }
}

function deleted(answer: Answer) {
  if (!host.boolean("report")) return;
  const why = refusal(answer);
  if (why == null) {
    ui.toast_icon("Channel deleted", "trash");
  } else {
    ui.toast_icon(`Couldn't delete it: ${why}`, "close");
  }
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  if (answers.settings.some((k) => k === "show_trash" || k === "whole_list")) {
    shown = host.boolean("show_trash");
    draw();
  }
  for (const [tag, answer] of answers.replies) {
    if (tag === "delete") {
      deleted(answer);
      draw();
    }
  }
}

function handleEvent({ kind, payload }: Event) {
  if (kind !== "room_selected") return;
  const server = "server" in payload ? payload.server : undefined;
  if (server === openServer) return;
  openServer = server;
  if (shown) draw();
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
    shown = host.boolean("show_trash");
    if (shown) {
      draw();
    }
  },
  input(input: Input) {
    if (input.kind === "keybind" && input.action === "toggle_trash") {
      if (openServer == null) {
        const selected = call("rooms.selected");
        if (selected !== "unsupported" && "ok" in selected) openServer = selected.ok?.server;
      }
      shown = !host.boolean("show_trash");
      host.set("show_trash", shown);
      draw();
      return;
    }
    const press = RowPress.of(input);
    if (press?.button === "trash") {
      if (!host.boolean("confirm")) {
        deleteChannel(press.room);
        return;
      }
      asking = press.room;
      ui.dialog(
        ui.tree([
          ui.row([ui.title("Delete channel?")]),
          ui.row([ui.muted("This can't be undone.")]),
          ui.dialog_buttons(["keep", "Cancel"], ["delete_yes", "Delete channel"], "danger"),
        ]),
      );
      return;
    }
    if (input.kind !== "widget" || input.slot !== "dialog") return;
    ui.clear_slot("dialog");
    const pending = asking;
    asking = undefined;
    if (pending != null && input.id === "delete_yes") deleteChannel(pending);
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
