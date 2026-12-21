import { register, type Batch, type Event, type Hook, type NotificationPending } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as besideLib from "../../kit/beside";
import { showForm } from "../../kit/form";
import { Host, getStored, putStored, removeStored } from "../../kit/host";
import { Press } from "../../kit/notify";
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

/** What a notification button's id says: the room to open beside. */
export function pressRoom(id: string) {
  return h.filter(h.strip_prefix(id, PRESS), (room) => !h.is_empty(room));
}

/** Whether a room can have a split at all (Discord's; Matrix rooms cannot). */
export function splittable(room: string) {
  return room.startsWith("discord:");
}

export function openPlainly(room: string) {
  h.call_send("discord.open_room", {
    room,
  });
}

export class Split {
  host = new Host();

  /** The conversation that is open, and the one before it. */
  open = "";
  before = "";

  /** What this plugin has beside the conversation now. */
  split: string | undefined = undefined;

  /** Typing is in the split's composer. */
  typing_here = false;

  /** The dot by the split's name shows. */
  dot = false;

  /** The start-up reopening has been tried. */
  restored = false;

  /** The conversation open now: what `rooms.selected` answered, or what an event named. The one before it is kept for a Ctrl+click on the open row. */
  opened(room: string) {
    if (room.length === 0 || room === this.open) return;
    const old = h.take(this.open, () => (this.open = room));
    if (!h.is_empty(old)) {
      this.before = old;
    }
  }

  /** Asks the host which conversation is open, when this plugin has not learned it yet (it started with one open, before any `room_selected`). */
  learnOpen() {
    if (this.open.length !== 0) return;
    const askResult = this.host.ask("rooms.selected", {}, "selected");
    if (askResult != null && h.has(askResult, "ok")) {
      const room = askResult.ok;
      this.opened(h.as_str(h.get(room, "id")) ?? "");
    }
  }

  on() {
    return this.host.boolean("split_view");
  }

  withKept() {
    return h.filter(getStored(this.host, KEPT), (room) => !h.is_empty(room));
  }

  forget() {
    if (this.withKept() != null) {
      removeStored(this.host, KEPT);
    }
  }

  /** The room beside the open one, with typing going there as it opens. A refusal (a voice channel, a forum, a locked channel, a message request) says so once. */
  show(room: string) {
    if (!this.on() || room.length === 0) return;
    if (!splittable(room) || !besideLib.open(room).done()) {
      uiLib.toast("That conversation can't open in a split view");
      return;
    }
    besideLib.focus("beside").call();
  }

  /** A click on a row, a menu row, a drop or a notification button: the room beside; the open room goes there and the one before it opens. */
  take(room: string) {
    if (room === this.open) {
      if (this.before.length === 0 || this.before === room) return;
      const before = this.before;
      openPlainly(before);
    }
    this.show(room);
  }

  rowClick(click: any) {
    if (this.on() && this.host.boolean("split_click")) {
      this.take(click.room);
    } else {
      openPlainly(click.room);
    }
  }

  /** A row let go on the conversation's right half. */
  rowDrop(room: string) {
    if (this.on() && this.host.boolean("split_drag")) {
      this.take(room);
    }
  }

  /** The reopening of the kept room, once, when a conversation is open. */
  restore() {
    if (this.restored || this.open.length === 0) return;
    this.restored = true;
    if (!this.on() || !this.host.boolean("split_restore")) {
      this.forget();
      return;
    }
    const filterResult = h.filter(this.withKept(), (room) => !h.equal(room, this.open));
    if (filterResult == null) return;
    const room = filterResult;
    if (!besideLib.open(room).done()) {
      this.forget();
    }
  }

  besideChanged(change: any) {
    const nextOpen = change.open;
    if (nextOpen != null) {
      this.opened(nextOpen);
    }
    const before = h.clone(this.split);
    this.split = h.filter(h.clone(change.room), (item) => change.split);
    const split = this.split;
    if (split != null && this.host.boolean("split_restore")) {
      putStored(this.host, KEPT, split);
    } else if (split == null && this.restored) {
      this.forget();
    }
    if (!h.equal(this.split, before)) {
      this.setDot(false);
    }
    this.draw();
  }

  /** Typing moved into the split's composer or out of it: the dot goes as typing moves to it. */
  focusChanged(focus: any) {
    this.typing_here = focus.beside;
    if (focus.beside) {
      this.setDot(false);
    }
  }

  /** A message from someone else in the split while typing is on the other side puts the dot by its name; its own messages make none. */
  withMessage(room: string | undefined, own: boolean) {
    const here = h.is_some_and(this.split, (split) => split === room);
    if (here && !own && !this.typing_here && this.on() && this.host.boolean("split_dot")) {
      this.setDot(true);
    }
  }

  setDot(dot: boolean) {
    if (this.dot !== dot) {
      this.dot = dot;
      besideLib.mark(dot).call();
    }
  }

  /** Swap sides in the split's head, while the open room can take its place (a Discord room; not on the friends list). */
  draw() {
    if (this.split == null || !this.on() || !splittable(this.open)) {
      uiLib.clear_slot(besideLib.HEADER);
      return;
    }
    uiLib.set_slot(
      besideLib.HEADER,
      uiLib.tree([uiLib.row([uiLib.icon_button(SWAP, "arrows-left-right", "Swap sides")])]),
    );
  }

  act(action: string) {
    if (this.split == null || !this.on()) return;
    if (action === SWAP) {
      if (besideLib.swap().done()) {
        this.before = this.open;
        [this.open, this.split] = [this.split, this.open];
      }
      besideLib.focus("beside").call();
      this.draw();
    } else if (action === "other_side") {
      besideLib.focus("other").call();
    } else if (action === "close") {
      besideLib.close().call();
    }
  }

  /** A message's notification that shows: Open in split view after Open, for a room the split can show (not the open one, not the split's). */
  notification(n: NotificationPending) {
    const wanted =
      this.on() &&
      this.host.boolean("split_notify") &&
      n.show &&
      splittable(n.room) &&
      !h.equal(n.room, this.open) &&
      !h.equal(this.split, h.as_str(n.room));
    if (!wanted) return "unchanged";
    const shown = h.clone(n);
    shown.buttons = [
      {
        id: `${PRESS}${n.room}`,
        label: "Open in split view",
      },
    ];
    return {
      changed: {
        notification: shown,
      },
    };
  }

  activate() {
    this.host.load(manifest);
    showForm(undefined, SECTIONS);
    this.learnOpen();
    this.restore();
    this.draw();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of answers.replies) {
      const [tag, reply] = item;
      let entry;
      let room;
      if (tag === "selected" && ((entry = reply), h.has(entry, "ok")) && ((room = entry.ok), true)) {
        this.opened(h.as_str(h.get(room, "id")) ?? "");
        this.restore();
        this.draw();
      }
    }
    if (answers.touched()) {
      if (!this.on()) {
        if (h.take(this.split, (v) => (this.split = undefined)) != null) {
          besideLib.close().call();
        }
        this.setDot(false);
        this.forget();
      } else {
        if (!this.host.boolean("split_restore")) {
          this.forget();
        }
        if (!this.host.boolean("split_dot")) {
          this.setDot(false);
        }
      }
      this.draw();
    }
  }

  handleEvent(event: Event) {
    let nextName;
    const kind = event.kind;
    if (typeof kind === "string") {
      nextName = kind;
    } else {
      nextName = "";
    }
    if (event?.kind !== "room_selected") {
      this.learnOpen();
    }
    if (event?.kind === "room_selected") {
      const room = event.room ?? "";
      if (room !== this.open) {
        this.before = h.take(this.open, () => (this.open = room));
      }
      this.restore();
      this.draw();
    } else if (event?.kind === "message_create") {
      const own = event.own;
      this.withMessage(event.room, own);
    } else if (event?.kind != null && nextName === "beside_change") {
      const change = besideLib.BesideChange.read(event.payload);
      if (change != null) {
        this.besideChanged(change);
      }
    } else if (event?.kind != null && nextName === "beside_focus") {
      const focus = besideLib.BesideFocus.read(event.payload);
      if (focus != null) {
        this.focusChanged(focus);
      }
    }
  }

  handleHook(hook: Hook) {
    const n = hook.hook === "notification_pre_show" ? hook.subject.notification : undefined;
    if (n != null) {
      return this.notification(n);
    } else return "unchanged";
  }

  handleInput(input: Input) {
    const click = rowsLib.RowClick.of(input);
    if (click != null) {
      this.rowClick(click);
      return;
    }
    {
      const room = besideLib.row_drop(input);
      if (room != null) {
        this.rowDrop(room);
        return;
      }
    }
    const press = Press.of(input);
    if (press != null) {
      const room = pressRoom(press.id);
      if (room != null) {
        this.take(room);
      }
      return;
    }
    if (input.kind === "menu" && input.action === "open") {
      const target = input.target;
      this.take(target);
    } else if (input.kind === "keybind") {
      const action = input.action;
      this.act(action);
    } else if (input.kind === "widget" && input.slot === besideLib.HEADER) {
      const id = input.id;
      this.act(id);
    }
  }
}

const plugin = new Split();
register({
  activate() {
    plugin.activate();
  },

  hook(hook) {
    return plugin.handleHook(hook);
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
