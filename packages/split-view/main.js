import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as besideLib from "../../kit/beside";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as notifyLib from "../../kit/notify";
import * as rowsLib from "../../kit/rows";
import * as uiLib from "../../kit/ui";
export const SECTIONS = [
  ["Split view", ["split_view"]],
  ["Ways to open it", ["split_click", "split_drag", "split_notify"]],
  ["While it shows", ["split_dot"]],
  ["Next start", ["split_restore"]],
];
export const PRESS = "split|";
export const KEPT = "split_room";
export const SWAP = "swap";
export function press_room(id) {
  return h.filter(h.strip_prefix(id, PRESS), (room) => !h.is_empty(room));
}
export function splittable(room) {
  return h.starts_with(room, "discord:");
}
export function open_plainly(room) {
  h.call_send("discord.open_room", { room: room });
}
export class Split {
  host = new hostLib.Host();
  open = "";
  before = "";
  split = undefined;
  typing_here = false;
  dot = false;
  restored = false;
  $opened(room) {
    if (h.is_empty(room) || h.equal(room, this.open)) {
      return;
    }

    let old = h.take(this.open, () => (this.open = room));
    if (!h.is_empty(old)) {
      this.before = old;
    }
  }
  $learn_open() {
    if (!h.is_empty(this.open)) {
      return;
    }

    {
      let value1;
      let room;
      if (
        ((value1 = this.host.ask("rooms.selected", {}, "selected")), value1 != null && h.has(value1, "ok")) &&
        ((room = value1.ok), true)
      ) {
        this.$opened(h.as_str(room?.["id"]) ?? "");
      }
    }
  }
  $on() {
    return this.host.boolean("split_view");
  }
  $kept() {
    return h.filter(hostLib.get(this.host, KEPT), (room) => !h.is_empty(room));
  }
  $forget() {
    if (this.$kept() != null) {
      hostLib.remove(this.host, KEPT);
    }
  }
  $show(room) {
    if (!this.$on() || h.is_empty(room)) {
      return;
    }

    if (!splittable(room) || !besideLib.open(room).$done()) {
      uiLib.toast("That conversation can't open in a split view");
      return;
    }

    besideLib.focus("beside").$call();
  }
  $take(room) {
    if (h.equal(room, this.open)) {
      if (h.is_empty(this.before) || h.equal(this.before, room)) {
        return;
      }

      let before = h.clone(this.before);
      open_plainly(before);
    }

    this.$show(room);
  }
  $row_click(click) {
    if (this.$on() && this.host.boolean("split_click")) {
      this.$take(click.room);
    } else {
      open_plainly(click.room);
    }
  }
  $row_drop(room) {
    if (this.$on() && this.host.boolean("split_drag")) {
      this.$take(room);
    }
  }
  $restore() {
    if (this.restored || h.is_empty(this.open)) {
      return;
    }

    this.restored = true;
    if (!this.$on() || !this.host.boolean("split_restore")) {
      this.$forget();
      return;
    }

    let value2 = h.filter(this.$kept(), (room) => !h.equal(room, this.open));
    if (!(value2 != null)) {
      return;
    }
    let room = value2;
    if (!besideLib.open(room).$done()) {
      this.$forget();
    }
  }
  $beside_changed(change) {
    {
      let value3;
      let open;
      if (((value3 = change.open), value3 != null) && ((open = value3), true)) {
        this.$opened(open);
      }
    }
    let before = h.clone(this.split);
    this.split = h.filter(h.clone(change.room), (arg4) => change.split);
    {
      const value5 = this.split;
      if (
        value5 != null &&
        (() => {
          let room = value5;
          return this.host.boolean("split_restore");
        })()
      ) {
        let room = value5;
        {
          let room6 = h.clone(room);
          hostLib.put(this.host, KEPT, room6);
        }
      } else if (value5 == null && (() => this.restored)()) {
        this.$forget();
      } else {
      }
    }
    if (!h.equal(this.split, before)) {
      this.$set_dot(false);
    }

    this.$draw();
  }
  $focus_changed(focus) {
    this.typing_here = focus.beside;
    if (focus.beside) {
      this.$set_dot(false);
    }
  }
  $message(room, own) {
    let here = h.is_some_and(this.split, (split) => h.equal(split, room));
    if (here && !own && !this.typing_here && this.$on() && this.host.boolean("split_dot")) {
      this.$set_dot(true);
    }
  }
  $set_dot(dot) {
    if (!h.equal(this.dot, dot)) {
      this.dot = dot;
      besideLib.mark(dot).$call();
    }
  }
  $draw() {
    if (this.split == null || !this.$on() || !splittable(this.open)) {
      uiLib.clear_slot(besideLib.HEADER);
      return;
    }

    uiLib.set_slot(
      besideLib.HEADER,
      uiLib.tree([uiLib.row([uiLib.icon_button(SWAP, "arrows-left-right", "Swap sides")])]),
    );
  }
  $act(action) {
    if (this.split == null || !this.$on()) {
      return;
    }

    {
      const value7 = action;
      if (value7 === SWAP) {
        {
          let value8;
          let side;
          if (
            besideLib.swap().$done() &&
            ((value8 = h.take(this.split, (v) => (this.split = undefined))), value8 != null) &&
            ((side = value8), true)
          ) {
            let main = h.take(this.open, () => (this.open = side));
            this.before = h.clone(main);
            this.split = main;
          }
        }
        besideLib.focus("beside").$call();
        this.$draw();
      } else if (value7 === "other_side") {
        besideLib.focus("other").$call();
      } else if (value7 === "close") {
        besideLib.close().$call();
      } else {
      }
    }
  }
  $notification(n) {
    let wanted =
      this.$on() &&
      this.host.boolean("split_notify") &&
      n.show &&
      splittable(n.room) &&
      !h.equal(n.room, this.open) &&
      !h.equal(this.split, h.as_str(n.room));
    if (!wanted) {
      return "unchanged";
    }

    let shown = h.clone(n);
    shown.buttons = [{ id: `${PRESS}${n.room}`, label: "Open in split view" }];
    return { changed: { notification: shown } };
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    formLib.show(undefined, SECTIONS);
    this.$learn_open();
    this.$restore();
    this.$draw();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item9 of h.items(answers.replies)) {
      let tag = item9[0];
      let reply = item9[1];
      {
        let value10;
        let room;
        if (
          h.equal(tag, "selected") &&
          ((value10 = reply), h.has(value10, "ok")) &&
          ((room = value10.ok), true)
        ) {
          this.$opened(h.as_str(room?.["id"]) ?? "");
          this.$restore();
          this.$draw();
        }
      }
    }
    if (answers.touched()) {
      if (!this.$on()) {
        if (h.take(this.split, (v) => (this.split = undefined)) != null) {
          besideLib.close().$call();
        }

        this.$set_dot(false);
        this.$forget();
      } else {
        if (!this.host.boolean("split_restore")) {
          this.$forget();
        }

        if (!this.host.boolean("split_dot")) {
          this.$set_dot(false);
        }
      }

      this.$draw();
    }
  }
  $event(_ctx, event) {
    let name11;
    {
      const value12 = event.kind;
      if (typeof value12 === "string") {
        let name = value12;
        name11 = h.as_str(name);
      } else {
        name11 = "";
      }
    }
    if (
      !(() => {
        const value13 = event;
        if (value13?.kind === "room_selected") {
          return true;
        } else {
          return false;
        }
      })()
    ) {
      this.$learn_open();
    }

    {
      const value14 = event;
      if (value14?.kind === "room_selected") {
        let room = event.room ?? "";
        if (!h.equal(room, this.open)) {
          this.before = h.take(this.open, () => (this.open = room));
        }

        this.$restore();
        this.$draw();
      } else if (value14?.kind === "message_create") {
        let envelope = value14;
        {
          let own = envelope.own;
          this.$message(event.room, own);
        }
      } else if (value14?.kind != null && (() => h.equal(name11, "beside_change"))()) {
        let change = besideLib.BesideChange.read(event.payload);
        if (change != null) {
          this.$beside_changed(change);
        }
      } else if (value14?.kind != null && (() => h.equal(name11, "beside_focus"))()) {
        let focus = besideLib.BesideFocus.read(event.payload);
        if (focus != null) {
          this.$focus_changed(focus);
        }
      } else {
      }
    }
    return undefined;
  }
  $hook(_ctx, hook) {
    const value17 = h.filter(hook.subject.notification, (arg18) =>
      h.equal(hook.hook, "notification_pre_show"),
    );
    if (value17 != null) {
      let n = value17;
      return this.$notification(n);
    } else if (value17 == null) {
      return "unchanged";
    }
  }
  $input(_ctx, input) {
    {
      let click = rowsLib.RowClick.of(input);
      if (click != null) {
        this.$row_click(click);
        return;
      }
    }
    {
      let room = besideLib.row_drop(input);
      if (room != null) {
        let room21 = room;
        this.$row_drop(room21);
        return;
      }
    }
    {
      let press = notifyLib.Press.of(input);
      if (press != null) {
        {
          let room = press_room(press.id);
          if (room != null) {
            let room24 = room;
            this.$take(room24);
          }
        }
        return;
      }
    }
    {
      const value25 = input;
      if (
        value25?.kind === "menu" &&
        (() => {
          let action = value25.action;
          let target = value25.target;
          return h.equal(action, "open");
        })()
      ) {
        let action = value25.action;
        let target = value25.target;
        this.$take(target);
      } else if (value25?.kind === "keybind") {
        let action = value25.action;
        this.$act(action);
      } else if (
        value25?.kind === "widget" &&
        (() => {
          let slot = value25.slot;
          let id = value25.id;
          return h.equal(slot, besideLib.HEADER);
        })()
      ) {
        let slot = value25.slot;
        let id = value25.id;
        this.$act(id);
      } else {
      }
    }
  }
}
const plugin = new Split();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  hook(hook) {
    return plugin.$hook({}, hook);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
