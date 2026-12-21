import { register, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { asString, filterInPlace, clamp, hasField, getField, isEmpty } from "../../kit/helpers";
import { open as besideOpen, BesideChange, close } from "../../kit/beside";
import { Host, getStored, integerSetting, putStored, removeStored } from "../../kit/host";
import { discordId } from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const KEPT = "kept";
export const HISTORY = "history";

/** The room to step back to: the newest of `history` that is neither what shows beside nor the open conversation (which cannot sit beside itself). */
export function previous(history: string[], beside: string | undefined, open: string) {
  for (let i = history.length - 1; i >= 0; i--) {
    const room = history[i];
    if (room !== beside && room !== open) return room;
  }
}

/** `history` with `room` as its newest, kept to `most`. */
export function remember(history: string[], room: string, most: number) {
  filterInPlace(history, (one) => one !== room);
  history.push(room);
  const extra = Math.max(0, history.length - Math.max(most, 2));
  history.splice(0, extra);
}

/** Whether a Discord room can sit beside a conversation at all. */
export function sitsBeside(room: string) {
  return room.startsWith("discord:");
}

/** The direct message that is with a person known by `names`: a one-to-one DM whose name is one of them. */
export function dmOf(rooms: Json, names: string[]) {
  if (!Array.isArray(rooms)) return;
  const wanted = new Set(names.map((name) => name.trim().toLowerCase()).filter(Boolean));
  for (const room of rooms) {
    if (!room || typeof room !== "object" || Array.isArray(room) || !room.dm || room.group) continue;
    if (
      typeof room.name === "string" &&
      typeof room.id === "string" &&
      wanted.has(room.name.trim().toLowerCase())
    )
      return room.id;
  }
}
const host = new Host();

/** The conversation that is open. */
let currentOpen = "";

/** What shows beside it now, when a plugin put it there. */
let currentBeside: string | undefined;

/** Rooms that were beside, oldest first, the one beside now last. */
let currentHistory: string[] = [];
let currentMe = "";
let restored = false;
function getMost() {
  return Math.trunc(clamp(integerSetting(host, "history_size"), 2, 30));
}
function say(words: string) {
  if (host.boolean("say_refusals")) {
    uiLib.toast(words);
  }
}
function show(room: string) {
  if (room.length === 0) return;
  if (!sitsBeside(room) || room === currentOpen || !besideOpen(room).done()) {
    say("That conversation can't open in the sidebar");
  }
}

/** Opens your direct message with a person: found by the person's names among the DM rows. */
function showPerson(person: string) {
  if (person === currentMe) return;
  const names = [];
  const reply = host.ask(
    "people.get",
    {
      person,
    },
    "person",
  );
  if (reply != null && hasField(reply, "ok")) {
    const one = reply.ok;
    for (const key of ["display_name", "name", "username"]) {
      const name = asString(getField(one, key));
      if (name != null) {
        names.push(name);
      }
    }
  }
  let rooms;
  const response = host.ask("rooms.list", {}, "rooms");
  if (response != null && hasField(response, "ok")) {
    const list = response.ok;
    rooms = list;
  } else {
    rooms = null;
  }
  const room = dmOf(rooms, names);
  if (room != null) {
    show(room);
  } else {
    say("No direct message with that person is in your list");
  }
}
function stepBack() {
  const room = previous(currentHistory, currentBeside, currentOpen);
  if (room != null) {
    show(room);
  } else {
    say("No earlier sidebar chat to open");
  }
}
function withKept() {
  const matchedRoom = getStored(host, KEPT);
  return matchedRoom != null && !isEmpty(matchedRoom) ? matchedRoom : undefined;
}

/** The kept room opens once after start, when a conversation is open. */
function restore() {
  if (restored || currentOpen.length === 0) return;
  restored = true;
  if (!host.boolean("persist_sidebar")) {
    removeStored(host, KEPT);
    return;
  }
  const matchedRoom2 = withKept();
  const room = matchedRoom2 != null && matchedRoom2 !== currentOpen ? matchedRoom2 : undefined;
  if (room != null) {
    if (!besideOpen(room).done()) {
      removeStored(host, KEPT);
    }
  }
}
function besideChanged(change: any) {
  currentBeside = change.room != null && change.split ? change.room : undefined;
  const room = currentBeside;
  if (room != null) {
    const most = getMost();
    remember(currentHistory, room, most);
    putStored(host, HISTORY, currentHistory);
    if (host.boolean("persist_sidebar")) {
      putStored(host, KEPT, room);
    }
  } else if (room == null && restored) {
    removeStored(host, KEPT);
  } else if (room == null) {
  }
}
function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  for (const [tag, reply] of answers.replies) {
    if (tag === "selected" && reply !== "unsupported" && "ok" in reply) {
      const room = reply.ok;
      currentOpen = asString(getField(room, "id")) ?? "";
      restore();
    }
  }
  if (answers.touched() && !host.boolean("persist_sidebar")) {
    removeStored(host, KEPT);
  }
}
function handleEvent(event: Event) {
  if (event?.kind === "room_selected") {
    currentOpen = event.room ?? "";
    restore();
  } else if (event.kind === "beside_change") {
    const change = BesideChange.read(event.payload);
    if (change != null) {
      besideChanged(change);
    }
  }
}
register({
  activate() {
    host.load(manifest);
    host.readAll();
    currentHistory = getStored(host, HISTORY) ?? [];
    const reply = host.ask("account.me", {}, "me");
    if (reply != null && hasField(reply, "ok")) {
      const me = reply.ok;
      currentMe = asString(getField(me, "id")) ?? "";
    }
    const response = host.ask("rooms.selected", {}, "selected");
    if (response != null && hasField(response, "ok")) {
      const room = response.ok;
      currentOpen = asString(getField(room, "id")) ?? "";
    }
    restore();
  },
  input(input: Input) {
    if (input.kind === "menu" && input.action === "open") {
      const target = input.target;
      show(target);
    } else if (input.kind === "menu" && input.action === "user") {
      const target = input.target;
      const person = discordId(target) ?? target;
      showPerson(person);
    } else if (input.kind === "keybind" && input.action === "previous") {
      stepBack();
    } else if (input.kind === "keybind" && input.action === "close") {
      close().call();
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
