import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as requestLib from "../../kit/request";
import * as rowsLib from "../../kit/rows";
import * as uiLib from "../../kit/ui";
export class FastDeleteChannels {
  host = new hostLib.Host();
  shown = false;
  open_server = undefined;
  deleting = "";
  asking = undefined;
  $draw() {
    rowsLib.clear(undefined).$call();
    if (!this.shown) {
      return;
    }

    let value1 = requestLib.Request.new_("rooms.list", {}).$call();
    if (!(h.has(value1, "ok") && Array.isArray(value1.ok))) {
      return;
    }
    let rooms = value1.ok;
    let whole = this.host.boolean("whole_list");
    for (const item2 of h.items(
      h.filter(h.iter(rooms), (r) => !(h.as_bool(r?.["dm"]) ?? false) && !(h.as_bool(r?.["group"]) ?? false)),
    )) {
      let r = item2;
      let value3 = [h.as_str(r?.["id"]), h.as_str(r?.["server"])];
      if (!(value3[0] != null)) {
        continue;
      }
      let id = value3[0];
      let server = value3[1];
      if (!whole && !h.equal(server, this.open_server)) {
        continue;
      }

      rowsLib.RowMark.room(id).$button("trash", "trash", "Delete channel").$send();
    }
  }
  $delete(room) {
    this.deleting = room;
    {
      let answer = requestLib.Request.new_("channels.delete", { room: room }).$ask(this.host, "delete");
      if (answer != null) {
        this.$deleted(answer);
      }
    }
  }
  $deleted(answer) {
    if (!this.host.boolean("report")) {
      return;
    }

    {
      const value5 = requestLib.refusal(answer);
      if (value5 == null) {
        uiLib.toast_icon("Channel deleted", "trash");
      } else if (value5 != null) {
        let why = value5;
        uiLib.toast_icon(`Couldn't delete it: ${why}`, "close");
      }
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.shown = this.host.boolean("show_trash");
    if (this.shown) {
      this.$draw();
    }

    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (h.any(h.iter(answers.settings), (k) => h.equal(k, "show_trash") || h.equal(k, "whole_list"))) {
      this.shown = this.host.boolean("show_trash");
      this.$draw();
    }

    for (const item6 of h.items(answers.replies)) {
      let tag = item6[0];
      let answer = item6[1];
      if (h.equal(tag, "delete")) {
        this.$deleted(answer);
        this.$draw();
      }
    }
  }
  $event(_ctx, event) {
    if (h.equal(h.to_string(event.kind), "room_selected")) {
      let server = h.map(h.as_str(event.payload?.["server"]), h.to_owned);
      if (!h.equal(server, this.open_server)) {
        this.open_server = server;
        if (this.shown) {
          this.$draw();
        }
      }
    }

    return undefined;
  }
  $input(_ctx, input) {
    {
      let value7;
      let action;
      if (
        ((value7 = input), value7?.kind === "keybind") &&
        ((action = value7.action), true) &&
        h.equal(action, "toggle_trash")
      ) {
        {
          let value8;
          let v;
          if (
            this.open_server == null &&
            ((value8 = requestLib.Request.new_("rooms.selected", {}).$call()), h.has(value8, "ok")) &&
            ((v = value8.ok), true)
          ) {
            this.open_server = h.map(h.as_str(v?.["server"]), h.to_owned);
          }
        }
        let now = !this.host.boolean("show_trash");
        this.host.set("show_trash", now);
        this.shown = now;
        this.$draw();
        return;
      }
    }
    {
      let value9;
      let press;
      if (
        ((value9 = rowsLib.RowPress.of(input)), value9 != null) &&
        ((press = value9), true) &&
        h.equal(press.button, "trash")
      ) {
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
          this.$delete(press.room);
        }

        return;
      }
    }
    {
      let value10;
      let slot;
      let id;
      if (
        ((value10 = input), value10?.kind === "widget") &&
        ((slot = value10.slot), true) &&
        ((id = value10.id), true) &&
        h.equal(slot, "dialog")
      ) {
        uiLib.clear_slot("dialog");
        {
          let value11;
          let room;
          if (
            ((value11 = h.take(this.asking, (v) => (this.asking = undefined))), value11 != null) &&
            ((room = value11), true) &&
            h.equal(id, "delete_yes")
          ) {
            this.$delete(room);
          }
        }
      }
    }
  }
}
const plugin = new FastDeleteChannels();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
