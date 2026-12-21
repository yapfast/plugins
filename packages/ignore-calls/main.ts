import { call, post, register, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  insert,
  is_empty as isEmpty,
  is_some_and as matchesValue,
  items,
  len as lengthOf,
  remove,
  strip_prefix as stripPrefix,
  timers_after as timersAfter,
} from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, getStored, integerSetting, putStored } from "../../kit/host";
import * as ui from "../../kit/ui";
export const ROOMS = "rooms";
export const RING_TOAST = "toast";

/** The rooms ignored for good, from storage. */
export function stored(host: Host) {
  return getStored(host, ROOMS) ?? [];
}

/** A room id as a widget id may carry it (an id takes no `@`): its channel number. */
export function short(room: string) {
  return room.slice(room.lastIndexOf(":") + 1);
}

export function ignore(room: string, nextIgnore: boolean) {
  post("voice.ignore_call", { room, ignore: nextIgnore });
}

export type Dm = {
  id: string;
  name: string;
  group: boolean;
};

const host = new Host();
/** Ignored until Yapfast closes (the original's temporary set). */
const temporary: string[] = [];
let dms: Dm[] = [];
/** The room the ringing toast is about. */
let ringing: string | undefined;

function permanentRooms(): string[] {
  return stored(host);
}

function isIgnored(room: string) {
  return temporary.includes(room) || permanentRooms().includes(room);
}

function nameOf(room: string) {
  return (dms.find((dm) => dm.id === room)?.name || undefined) ?? "this conversation";
}

function listDms() {
  const result = call("rooms.list", {});
  if (result === "unsupported" || !("ok" in result) || !Array.isArray(result.ok)) return;
  dms = result.ok
    .filter((room) => room.dm && typeof room.id === "string")
    .map(({ id, name, group }) => ({
      id,
      name: name ?? "",
      group: !!group,
    }));
}
/** Ignored for now, or not any more. */
function toggleTemporary(room: string) {
  const name = nameOf(room);
  if (remove(temporary, room)) {
    if (!permanentRooms().includes(room)) {
      ignore(room, false);
    }
    ui.toast_icon(`Calls from ${name} ring again`, "phone");
  } else {
    insert(temporary, room);
    ignore(room, true);
    ui.toast_icon(`Calls from ${name} are ignored until Yapfast closes`, "bell-off");
  }
  page();
}
/** Ignored for good, or not any more. */
function togglePermanent(room: string) {
  const name = nameOf(room);
  const rooms = permanentRooms();
  const at = rooms.indexOf(room);
  if (at >= 0) {
    rooms.splice(at, 1);
    if (!temporary.includes(room)) {
      ignore(room, false);
    }
    ui.toast_icon(`Calls from ${name} ring again`, "phone");
  } else {
    rooms.push(room);
    ignore(room, true);
    ui.toast_icon(`Calls from ${name} are always ignored`, "bell-off");
  }
  putStored(host, ROOMS, rooms);
  page();
}
/** A call started ringing: ignored rooms say so (and are declined when asked); any other gets the Ignore button. */
function incoming(room: string, callerName: string, group: boolean) {
  let name;
  if (group) {
    name = nameOf(room);
  } else if (callerName.length === 0) {
    name = nameOf(room);
  } else {
    name = callerName;
  }
  if (isIgnored(room)) {
    if (host.boolean("decline")) {
      post("voice.decline", { room });
    }
    if (host.boolean("say")) {
      ui.toast_icon(`Ignored a call from ${name}`, "bell-off");
    }
    return;
  }
  if (!host.boolean("ignore_button")) return;
  ringing = room;
  ui.set_slot(
    RING_TOAST,
    ui.tree([
      ui.row([
        ui.list_row("", ui.clip(`${name} is calling`, 80), "Ignore keeps this call quiet", false, [
          ui.small(ui.secondary("ignore", "Ignore")),
        ]),
      ]),
    ]),
  );
}
/** The Ignore button: the room's calls go quiet for a while, then ring again. */
function ignoreNow() {
  const room = ringing;
  ringing = undefined;
  if (room == null) return;
  ui.clear_slot(RING_TOAST);
  ignore(room, true);
  const seconds = Math.trunc(Math.min(600, Math.max(10, integerSetting(host, "ignore_seconds"))));
  timersAfter(seconds * 1000, `ring:${room}`);
  if (host.boolean("say")) {
    ui.toast_icon(`Ignoring ${nameOf(room)} for ${seconds} seconds`, "bell-off");
  }
}
/** The page: the two lists with Remove buttons, and a picker to add a DM or group for good. */
function page() {
  listDms();
  const permanent = permanentRooms();
  const rows = [
    ui.row([
      ui.muted(
        "Right-click a DM or group chat and choose Ignore calls for now or Always ignore calls; calls from it then neither ring nor notify, and the conversation still shows the call so you can join it.",
      ),
    ]),
  ];
  rows.push(...formSections([["An incoming call", ["ignore_button", "ignore_seconds", "decline", "say"]]]));
  rows.push(
    ui.row([ui.caption(isEmpty(permanent) ? "Always ignored" : `Always ignored · ${lengthOf(permanent)}`)]),
  );
  if (isEmpty(permanent)) {
    rows.push(
      ui.row([ui.empty_state("bell-off", "Nobody yet", "Pick a DM or group chat below, or use its menu.")]),
    );
  }
  for (const room of items(permanent)) {
    const dm = dms.find((dm) => dm.id === room);
    const name = (dm?.name || undefined) ?? "A conversation Yapfast no longer lists";
    const sub = matchesValue(dm, (nextDm) => nextDm.group) ? "Group chat" : "Direct message";
    rows.push(
      ui.row([ui.list_row("", name, sub, false, [ui.small(ui.danger(`remove:${short(room)}`, "Remove"))])]),
    );
  }
  const options = dms.filter((dm) => !permanent.includes(dm.id)).map((dm) => [dm.name, ""]);
  if (options.length !== 0) {
    rows.push(
      ui.row([
        ui.picker_with_icons("add", "Add a DM or group chat", options, ""),
        ui.primary("add_go", "Always ignore"),
      ]),
    );
  }
  if (temporary.length !== 0) {
    rows.push(ui.row([ui.caption("Ignored until Yapfast closes")]));
    for (const room of temporary.slice()) {
      const name = nameOf(room);
      rows.push(
        ui.row([
          ui.list_row("", name, "For now", false, [
            ui.small(ui.ghost(`untemp:${short(room)}`, "Ring again")),
          ]),
        ]),
      );
    }
  }
  ui.set_slot("settings.page", ui.tree(rows));
}

function handleResults(ctx: Batch) {
  if (host.absorb(ctx).touched()) {
    page();
  }
}

function handleEvent({ kind, payload }: Event) {
  if (kind !== "call_incoming" || !("room" in payload) || !payload.room) return;
  listDms();
  incoming(payload.room, payload.caller_name ?? "", !!payload.group);
}

function handleTimer(tag: string) {
  const room = stripPrefix(tag, "ring:");
  if (room != null) {
    if (!isIgnored(room)) {
      ignore(room, false);
    }
  }
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
    for (const room of items(permanentRooms())) {
      ignore(room, true);
    }
    page();
  },
  input(input: Input) {
    if (input.kind === "menu" && input.action === "ignore-calls-temp") {
      const target = input.target;
      listDms();
      toggleTemporary(target);
    } else if (input.kind === "menu" && input.action === "ignore-calls-perm") {
      const target = input.target;
      listDms();
      togglePermanent(target);
    } else if (input.kind === "widget" && input.slot === RING_TOAST && input.id === "ignore") {
      ignoreNow();
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      const number = stripPrefix(id, "remove:");
      if (number != null) {
        const found = permanentRooms().find((room) => short(room) === number);
        if (found != null) {
          const room = found;
          togglePermanent(room);
        }
      } else {
        const number = stripPrefix(id, "untemp:");
        if (number != null) {
          const snapshot = temporary.find((room) => short(room) === number);
          if (snapshot != null) {
            const room = snapshot;
            toggleTemporary(room);
          }
        } else if (id === "add") {
          putStored(host, "picked", value);
        } else if (id === "add_go") {
          const picked = getStored(host, "picked") ?? "";
          const snapshot = dms.find((dm) => dm.name === picked);
          if (snapshot != null) {
            const dm = snapshot;
            togglePermanent(dm.id);
          } else {
            ui.toast_icon("Pick a DM or group chat first", "close");
          }
        }
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
