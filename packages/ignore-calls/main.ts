import { register, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, getStored, integerSetting, putStored } from "../../kit/host";
import { Request } from "../../kit/request";
import * as uiLib from "../../kit/ui";

export const ROOMS = "rooms";
export const RING_TOAST = "toast";

/** The rooms ignored for good, from storage. */
export function stored(host: Host) {
  return getStored(host, ROOMS) ?? [];
}

/** A room id as a widget id may carry it (an id takes no `@`): its channel number. */
export function short(room: string) {
  return h.rsplit(room, ":").next() ?? room;
}

export function ignore(room: string, nextIgnore: boolean) {
  Request.create("voice.ignore_call", {
    room,
    ignore: nextIgnore,
  }).post();
}

export class Dm {
  id = "";
  name = "";
  group = false;
}

export class IgnoreCalls {
  host = new Host();

  /** Ignored until Yapfast closes (the original's temporary set). */
  temporary: string[] = [];
  dms: Dm[] = [];

  /** The room the ringing toast is about. */
  ringing: string | undefined = undefined;

  permanent() {
    return stored(this.host);
  }

  isIgnored(room: string) {
    return h.contains(this.temporary, room) || h.any(h.iter(this.permanent()), (r) => h.equal(r, room));
  }

  nameOf(room: string) {
    return h.otherwise(
      h.filter(
        h.map(
          this.dms.find((dm) => dm.id === room),
          (dm) => h.clone(dm.name),
        ),
        (n) => !h.is_empty(n),
      ),
      () => "this conversation",
    );
  }

  listDms() {
    try {
      const callResult = Request.create("rooms.list", {}).call();
      if (h.has(callResult, "ok") && Array.isArray(callResult.ok)) {
        const list = callResult.ok;
        this.dms = h.collect(
          h.filter_map(
            h.filter(h.iter(list), (room) => h.as_bool(h.get(room, "dm")) ?? false),
            (room) => {
              try {
                return Object.assign(new Dm(), {
                  id: h.requireValue(h.as_str(h.get(room, "id"))),
                  name: h.as_str(h.get(room, "name")) ?? "",
                  group: h.as_bool(h.get(room, "group")) ?? false,
                });
              } catch (error) {
                return h.propagate(error);
              }
            },
          ),
        );
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** Ignored for now, or not any more. */
  toggleTemporary(room: string) {
    const name = this.nameOf(room);
    if (h.remove(this.temporary, room)) {
      if (!h.any(h.iter(this.permanent()), (r) => h.equal(r, room))) {
        ignore(room, false);
      }
      uiLib.toast_icon(`Calls from ${name} ring again`, "phone");
    } else {
      h.insert(this.temporary, room);
      ignore(room, true);
      uiLib.toast_icon(`Calls from ${name} are ignored until Yapfast closes`, "bell-off");
    }
    this.page();
  }

  /** Ignored for good, or not any more. */
  togglePermanent(room: string) {
    const name = this.nameOf(room);
    let rooms = this.permanent();
    const at = h.position(h.iter(rooms), (r) => h.equal(r, room));
    if (at != null) {
      h.remove(rooms, at);
      if (!h.contains(this.temporary, room)) {
        ignore(room, false);
      }
      uiLib.toast_icon(`Calls from ${name} ring again`, "phone");
    } else {
      rooms = h.append(rooms, room);
      ignore(room, true);
      uiLib.toast_icon(`Calls from ${name} are always ignored`, "bell-off");
    }
    putStored(this.host, ROOMS, rooms);
    this.page();
  }

  /** A call started ringing: ignored rooms say so (and are declined when asked); any other gets the Ignore button. */
  incoming(room: string, callerName: string, group: boolean) {
    let name;
    if (group) {
      name = this.nameOf(room);
    } else if (callerName.length === 0) {
      name = this.nameOf(room);
    } else {
      name = callerName;
    }
    if (this.isIgnored(room)) {
      if (this.host.boolean("decline")) {
        Request.create("voice.decline", {
          room,
        }).post();
      }
      if (this.host.boolean("say")) {
        uiLib.toast_icon(`Ignored a call from ${name}`, "bell-off");
      }
      return;
    }
    if (!this.host.boolean("ignore_button")) return;
    this.ringing = room;
    uiLib.set_slot(
      RING_TOAST,
      uiLib.tree([
        uiLib.row([
          uiLib.list_row("", uiLib.clip(`${name} is calling`, 80), "Ignore keeps this call quiet", false, [
            uiLib.small(uiLib.secondary("ignore", "Ignore")),
          ]),
        ]),
      ]),
    );
  }

  /** The Ignore button: the room's calls go quiet for a while, then ring again. */
  ignoreNow() {
    const takeResult = h.take(this.ringing, (v) => (this.ringing = undefined));
    if (takeResult == null) return;
    const room = takeResult;
    uiLib.clear_slot(RING_TOAST);
    ignore(room, true);
    const seconds = Math.trunc(h.clamp(integerSetting(this.host, "ignore_seconds"), 10, 600));
    h.timers_after(seconds * 1000, `ring:${room}`);
    if (this.host.boolean("say")) {
      uiLib.toast_icon(`Ignoring ${this.nameOf(room)} for ${seconds} seconds`, "bell-off");
    }
  }

  /** The page: the two lists with Remove buttons, and a picker to add a DM or group for good. */
  page() {
    this.listDms();
    const permanent = this.permanent();
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Right-click a DM or group chat and choose Ignore calls for now or Always ignore calls; calls from it then neither ring nor notify, and the conversation still shows the call so you can join it.",
        ),
      ]),
    ];
    rows = h.extended(
      rows,
      formSections([["An incoming call", ["ignore_button", "ignore_seconds", "decline", "say"]]]),
    );
    rows.push(
      uiLib.row([
        uiLib.caption(h.is_empty(permanent) ? "Always ignored" : `Always ignored · ${h.len(permanent)}`),
      ]),
    );
    if (h.is_empty(permanent)) {
      rows.push(
        uiLib.row([
          uiLib.empty_state("bell-off", "Nobody yet", "Pick a DM or group chat below, or use its menu."),
        ]),
      );
    }
    for (const item of h.items(permanent)) {
      const room = item;
      const dm = this.dms.find((dm) => dm.id === room);
      const name = h.otherwise(
        h.filter(
          h.map(dm, (nextDm) => h.clone(nextDm.name)),
          (n) => !h.is_empty(n),
        ),
        () => "A conversation Yapfast no longer lists",
      );
      const sub = h.is_some_and(dm, (nextDm) => nextDm.group) ? "Group chat" : "Direct message";
      rows.push(
        uiLib.row([
          uiLib.list_row("", name, sub, false, [
            uiLib.small(uiLib.danger(`remove:${short(room)}`, "Remove")),
          ]),
        ]),
      );
    }
    const options = h.collect(
      h.map(
        h.filter(h.iter(this.dms), (dm) => !h.contains(permanent, dm.id)),
        (dm) => [dm.name, ""],
      ),
    );
    if (options.length !== 0) {
      rows.push(
        uiLib.row([
          uiLib.picker_with_icons("add", "Add a DM or group chat", options, ""),
          uiLib.primary("add_go", "Always ignore"),
        ]),
      );
    }
    if (this.temporary.length !== 0) {
      rows.push(uiLib.row([uiLib.caption("Ignored until Yapfast closes")]));
      for (const item of h.items(h.clone(this.temporary))) {
        const room = item;
        const name = this.nameOf(room);
        rows.push(
          uiLib.row([
            uiLib.list_row("", name, "For now", false, [
              uiLib.small(uiLib.ghost(`untemp:${short(room)}`, "Ring again")),
            ]),
          ]),
        );
      }
    }
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    for (const room of h.items(this.permanent())) {
      ignore(room, true);
    }
    this.page();
  }

  handleResults(ctx: Batch) {
    if (this.host.absorb(ctx).touched()) {
      this.page();
    }
  }

  handleEvent(event: Event) {
    if (event.kind === "call_incoming") {
      const payload = event.payload;
      const room = h.as_str(h.get(payload, "room")) ?? "";
      const caller = h.as_str(h.get(payload, "caller_name")) ?? "";
      const group = h.as_bool(h.get(payload, "group")) ?? false;
      if (!h.is_empty(room)) {
        this.listDms();
        this.incoming(room, caller, group);
      }
    }
  }

  handleTimer(tag: string) {
    const room = h.strip_prefix(tag, "ring:");
    if (room != null) {
      if (!this.isIgnored(room)) {
        ignore(room, false);
      }
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu" && input.action === "ignore-calls-temp") {
      const target = input.target;
      this.listDms();
      this.toggleTemporary(target);
    } else if (input.kind === "menu" && input.action === "ignore-calls-perm") {
      const target = input.target;
      this.listDms();
      this.togglePermanent(target);
    } else if (input.kind === "widget" && input.slot === RING_TOAST && input.id === "ignore") {
      this.ignoreNow();
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      const number = h.strip_prefix(id, "remove:");
      if (number != null) {
        const findResult = h.find(h.iter(this.permanent()), (room) => h.equal(short(room), number));
        if (findResult != null) {
          const room = findResult;
          this.togglePermanent(room);
        }
      } else {
        const number = h.strip_prefix(id, "untemp:");
        if (number != null) {
          const cloneResult = h.clone(this.temporary.find((room) => h.equal(short(room), number)));
          if (cloneResult != null) {
            const room = cloneResult;
            this.toggleTemporary(room);
          }
        } else if (id === "add") {
          putStored(this.host, "picked", value);
        } else if (id === "add_go") {
          const picked = getStored(this.host, "picked") ?? "";
          const cloneResult = h.clone(this.dms.find((dm) => dm.name === picked));
          if (cloneResult != null) {
            const dm = cloneResult;
            this.togglePermanent(dm.id);
          } else {
            uiLib.toast_icon("Pick a DM or group chat first", "close");
          }
        }
      }
    }
  }
}

const plugin = new IgnoreCalls();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
