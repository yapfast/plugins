import { post, register, type Batch, type Event, type Hook, type NotificationPending } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { stripPrefix, isEmpty, hasField, asString, getField, equal, clone } from "../../kit/helpers";
import {
  open as besideOpen,
  focus as besideFocus,
  mark,
  HEADER,
  swap,
  close,
  BesideChange,
  BesideFocus,
  rowDrop as besideRowDrop,
} from "../../kit/beside";
import { showForm } from "../../kit/form";
import { Host, getStored, putStored, removeStored } from "../../kit/host";
import { Press } from "../../kit/notify";
import { RowClick } from "../../kit/rows";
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
  const matchedRoom = stripPrefix(id, PRESS);
  return matchedRoom != null && matchedRoom.length !== 0 ? matchedRoom : undefined;
}

/** Whether a room can have a split at all (Discord's; Matrix rooms cannot). */
export function splittable(room: string) {
  return room.startsWith("discord:");
}
export function openPlainly(room: string) {
  post("discord.open_room", {
    room,
  });
}
const host = new Host();

/** The conversation that is open, and the one before it. */
let open = "";
let currentBefore = "";

/** What this plugin has beside the conversation now. */
let currentSplit: string | undefined;

/** Typing is in the split's composer. */
let typingHere = false;

/** The dot by the split's name shows. */
let currentDot = false;

/** The start-up reopening has been tried. */
let restored = false;

/** The conversation open now: what `rooms.selected` answered, or what an event named. The one before it is kept for a Ctrl+click on the open row. */
function opened(room: string) {
  if (room.length === 0 || room === open) return;
  const old = open;
  open = room;
  if (old.length !== 0) {
    currentBefore = old;
  }
}

/** Asks the host which conversation is open, when this plugin has not learned it yet (it started with one open, before any `room_selected`). */
function learnOpen() {
  if (open.length !== 0) return;
  const reply = host.ask("rooms.selected", {}, "selected");
  if (reply != null && hasField(reply, "ok")) {
    const room = reply.ok;
    opened(asString(getField(room, "id")) ?? "");
  }
}
function on() {
  return host.boolean("split_view");
}
function withKept() {
  const matchedRoom2 = getStored(host, KEPT);
  return matchedRoom2 != null && !isEmpty(matchedRoom2) ? matchedRoom2 : undefined;
}
function forget() {
  if (withKept() != null) {
    removeStored(host, KEPT);
  }
}

/** The room beside the open one, with typing going there as it opens. A refusal (a voice channel, a forum, a locked channel, a message request) says so once. */
function show(room: string) {
  if (!on() || room.length === 0) return;
  if (!splittable(room) || !besideOpen(room).done()) {
    uiLib.toast("That conversation can't open in a split view");
    return;
  }
  besideFocus("beside").call();
}

/** A click on a row, a menu row, a drop or a notification button: the room beside; the open room goes there and the one before it opens. */
function take(room: string) {
  if (room === open) {
    if (currentBefore.length === 0 || currentBefore === room) return;
    const before = currentBefore;
    openPlainly(before);
  }
  show(room);
}
function rowClick(click: { room: string }) {
  if (on() && host.boolean("split_click")) {
    take(click.room);
  } else {
    openPlainly(click.room);
  }
}

/** A row let go on the conversation's right half. */
function rowDrop(room: string) {
  if (on() && host.boolean("split_drag")) {
    take(room);
  }
}

/** The reopening of the kept room, once, when a conversation is open. */
function restore() {
  if (restored || open.length === 0) return;
  restored = true;
  if (!on() || !host.boolean("split_restore")) {
    forget();
    return;
  }
  const matchedRoom3 = withKept();
  const match = matchedRoom3 != null && matchedRoom3 !== open ? matchedRoom3 : undefined;
  if (match == null) return;
  const room = match;
  if (!besideOpen(room).done()) {
    forget();
  }
}
function besideChanged(change: { room?: string; split?: boolean; open?: string }) {
  const nextOpen = change.open;
  if (nextOpen != null) {
    opened(nextOpen);
  }
  const before = currentSplit;
  currentSplit = change.split ? change.room : undefined;
  const split = currentSplit;
  if (split != null && host.boolean("split_restore")) {
    putStored(host, KEPT, split);
  } else if (split == null && restored) {
    forget();
  }
  if (currentSplit !== before) {
    setDot(false);
  }
  draw();
}

/** Typing moved into the split's composer or out of it: the dot goes as typing moves to it. */
function focusChanged(focus: { beside: boolean }) {
  typingHere = focus.beside;
  if (focus.beside) {
    setDot(false);
  }
}

/** A message from someone else in the split while typing is on the other side puts the dot by its name; its own messages make none. */
function withMessage(room: string | undefined, own: boolean) {
  const here = currentSplit != null && currentSplit === room;
  if (here && !own && !typingHere && on() && host.boolean("split_dot")) {
    setDot(true);
  }
}
function setDot(dot: boolean) {
  if (currentDot !== dot) {
    currentDot = dot;
    mark(dot).call();
  }
}

/** Swap sides in the split's head, while the open room can take its place (a Discord room; not on the friends list). */
function draw() {
  if (currentSplit == null || !on() || !splittable(open)) {
    uiLib.clearSlot(HEADER);
    return;
  }
  uiLib.setSlot(HEADER, uiLib.tree([uiLib.row([uiLib.iconButton(SWAP, "arrows-left-right", "Swap sides")])]));
}
function act(action: string) {
  if (currentSplit == null || !on()) return;
  if (action === SWAP) {
    if (swap().done()) {
      currentBefore = open;
      [open, currentSplit] = [currentSplit, open];
    }
    besideFocus("beside").call();
    draw();
  } else if (action === "other_side") {
    besideFocus("other").call();
  } else if (action === "close") {
    close().call();
  }
}

/** A message's notification that shows: Open in split view after Open, for a room the split can show (not the open one, not the split's). */
function notification(n: NotificationPending) {
  const wanted =
    on() &&
    host.boolean("split_notify") &&
    n.show &&
    splittable(n.room) &&
    n.room !== open &&
    !equal(currentSplit, n.room);
  if (!wanted) return "unchanged";
  const shown = clone(n);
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
function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  for (const [tag, reply] of answers.replies) {
    if (tag === "selected" && reply !== "unsupported" && "ok" in reply) {
      const room = reply.ok;
      opened(asString(getField(room, "id")) ?? "");
      restore();
      draw();
    }
  }
  if (answers.touched()) {
    if (!on()) {
      const previousCurrentSplit = currentSplit;
      currentSplit = undefined;
      if (previousCurrentSplit != null) {
        close().call();
      }
      setDot(false);
      forget();
    } else {
      if (!host.boolean("split_restore")) {
        forget();
      }
      if (!host.boolean("split_dot")) {
        setDot(false);
      }
    }
    draw();
  }
}
function handleEvent(event: Event) {
  if (event.kind !== "room_selected") {
    learnOpen();
  }
  if (event?.kind === "room_selected") {
    const room = event.room ?? "";
    if (room !== open) {
      currentBefore = open;
      open = room;
    }
    restore();
    draw();
  } else if (event?.kind === "message_create") {
    const own = event.own;
    withMessage(event.room, own);
  } else if (event.kind === "beside_change") {
    const change = BesideChange.read(event.payload);
    if (change != null) {
      besideChanged(change);
    }
  } else if (event.kind === "beside_focus") {
    const focus = BesideFocus.read(event.payload);
    if (focus != null) {
      focusChanged(focus);
    }
  }
}
function handleHook(hook: Hook) {
  const n = hook.hook === "notification_pre_show" ? hook.subject.notification : undefined;
  if (n != null) {
    return notification(n);
  } else return "unchanged";
}
register({
  activate() {
    host.load(manifest);
    showForm(undefined, SECTIONS);
    learnOpen();
    restore();
    draw();
  },
  hook: handleHook,
  input(input: Input) {
    const click = RowClick.of(input);
    if (click != null) {
      rowClick(click);
      return;
    }
    {
      const room = besideRowDrop(input);
      if (room != null) {
        rowDrop(room);
        return;
      }
    }
    const press = Press.of(input);
    if (press != null) {
      const room = pressRoom(press.id);
      if (room != null) {
        take(room);
      }
      return;
    }
    if (input.kind === "menu" && input.action === "open") {
      const target = input.target;
      take(target);
    } else if (input.kind === "keybind") {
      const action = input.action;
      act(action);
    } else if (input.kind === "widget" && input.slot === HEADER) {
      const id = input.id;
      act(id);
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
