import { register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host } from "../../kit/host";
import { Request, refusal } from "../../kit/request";
import * as rowsLib from "../../kit/rows";
import * as uiLib from "../../kit/ui";

export class FastDeleteChannels {
  host = new Host();
  shown = false;
  open_server: string | undefined = undefined;

  /** The room being deleted, for the note. */
  deleting = "";
  asking: string | undefined = undefined;

  draw() {
    rowsLib.clear(undefined).call();
    if (!this.shown) return;
    const callResult = Request.create("rooms.list", {}).call();
    if (!(h.has(callResult, "ok") && Array.isArray(callResult.ok))) return;
    const rooms = callResult.ok;
    const whole = this.host.boolean("whole_list");
    for (const item of h.items(
      h.filter(
        h.iter(rooms),
        (r) => !(h.as_bool(h.get(r, "dm")) ?? false) && !(h.as_bool(h.get(r, "group")) ?? false),
      ),
    )) {
      const r = item;
      const entry = [h.as_str(r?.id), h.as_str(r?.server)] as const;
      if (entry[0] == null) continue;
      const [id, server] = entry;
      if (!whole && !h.equal(server, this.open_server)) continue;
      rowsLib.RowMark.room(id).button("trash", "trash", "Delete channel").send();
    }
  }

  delete(room: string) {
    this.deleting = room;
    const answer = Request.create("channels.delete", {
      room,
    }).ask(this.host, "delete");
    if (answer != null) {
      this.deleted(answer);
    }
  }

  deleted(answer: Answer) {
    if (!this.host.boolean("report")) return;
    const why = refusal(answer);
    if (why == null) {
      uiLib.toast_icon("Channel deleted", "trash");
    } else {
      uiLib.toast_icon(`Couldn't delete it: ${why}`, "close");
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.shown = this.host.boolean("show_trash");
    if (this.shown) {
      this.draw();
    }
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.settings.some((k) => k === "show_trash" || k === "whole_list")) {
      this.shown = this.host.boolean("show_trash");
      this.draw();
    }
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (tag === "delete") {
        this.deleted(answer);
        this.draw();
      }
    }
  }

  handleEvent(event: Event) {
    if (event.kind === "room_selected") {
      const server = h.as_str(h.get(event.payload, "server"));
      if (!h.equal(server, this.open_server)) {
        this.open_server = server;
        if (this.shown) {
          this.draw();
        }
      }
    }
  }

  handleInput(input: Input) {
    if (input.kind === "keybind") {
      const action = input.action;
      if (action === "toggle_trash") {
        let entry;
        let v;
        if (
          this.open_server == null &&
          ((entry = Request.create("rooms.selected", {}).call()), h.has(entry, "ok")) &&
          ((v = entry.ok), true)
        ) {
          this.open_server = h.as_str(h.get(v, "server"));
        }
        const now = !this.host.boolean("show_trash");
        this.host.set("show_trash", now);
        this.shown = now;
        this.draw();
        return;
      }
    }
    const press = rowsLib.RowPress.of(input);
    if (press != null) {
      if (press.button === "trash") {
        if (this.host.boolean("confirm")) {
          this.asking = h.clone(press.room);
          uiLib.dialog(
            uiLib.tree([
              uiLib.row([uiLib.title("Delete channel?")]),
              uiLib.row([uiLib.muted("This can't be undone.")]),
              uiLib.dialog_buttons(["keep", "Cancel"], ["delete_yes", "Delete channel"], "danger"),
            ]),
          );
        } else {
          this.delete(press.room);
        }
        return;
      }
    }
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      if (slot === "dialog") {
        uiLib.clear_slot("dialog");
        const takeResult = h.take(this.asking, (v) => (this.asking = undefined));
        if (takeResult != null) {
          const room = takeResult;
          if (id === "delete_yes") {
            this.delete(room);
          }
        }
      }
    }
  }
}

const plugin = new FastDeleteChannels();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
