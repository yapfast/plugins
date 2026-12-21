import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as requestLib from "../../kit/request";
import * as uiLib from "../../kit/ui";
export const ROOMS = "rooms";
export const RING_TOAST = "toast";
export function stored(host) {
  return hostLib.get(host, ROOMS) ?? [];
}
export function short(room) {
  return h.rsplit(room, ":").next() ?? room;
}
export function ignore(room, ignore1) {
  requestLib.Request.new_("voice.ignore_call", { room: room, ignore: ignore1 }).$post();
}
export class Dm {
  id = "";
  name = "";
  group = false;
}
export class IgnoreCalls {
  host = new hostLib.Host();
  temporary = [];
  dms = [];
  ringing = undefined;
  $permanent() {
    return stored(this.host);
  }
  $is_ignored(room) {
    return h.contains(this.temporary, room) || h.any(h.iter(this.$permanent()), (r) => h.equal(r, room));
  }
  $name_of(room) {
    return h.otherwise(
      h.filter(
        h.map(
          h.find(h.iter(this.dms), (dm) => h.equal(dm.id, room)),
          (dm) => h.clone(dm.name),
        ),
        (n) => !h.is_empty(n),
      ),
      () => "this conversation",
    );
  }
  $list_dms() {
    try {
      let value2;
      let list;
      if (
        ((value2 = requestLib.Request.new_("rooms.list", {}).$call()),
        h.has(value2, "ok") && Array.isArray(value2.ok)) &&
        ((list = value2.ok), true)
      ) {
        this.dms = h.collect(
          h.filter_map(
            h.filter(h.iter(list), (room) => h.as_bool(room?.["dm"]) ?? false),
            (room) => {
              try {
                return Object.assign(new Dm(), {
                  id: h.requireValue(h.as_str(room?.["id"])),
                  name: h.as_str(room?.["name"]) ?? "",
                  group: h.as_bool(room?.["group"]) ?? false,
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
  $toggle_temporary(room) {
    let name = this.$name_of(room);
    if (h.remove(this.temporary, room)) {
      if (!h.any(h.iter(this.$permanent()), (r) => h.equal(r, room))) {
        ignore(room, false);
      }

      uiLib.toast_icon(`Calls from ${name} ring again`, "phone");
    } else {
      h.insert(this.temporary, room);
      ignore(room, true);
      uiLib.toast_icon(`Calls from ${name} are ignored until Yapfast closes`, "bell-off");
    }

    this.$page();
  }
  $toggle_permanent(room) {
    let name = this.$name_of(room);
    let rooms = this.$permanent();
    {
      let value3;
      let at;
      if (
        ((value3 = h.position(h.iter(rooms), (r) => h.equal(r, room))), value3 != null) &&
        ((at = value3), true)
      ) {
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
    }
    hostLib.put(this.host, ROOMS, rooms);
    this.$page();
  }
  $incoming(room, caller_name, group) {
    let name4;
    if (group) {
      name4 = this.$name_of(room);
    } else {
      if (h.is_empty(caller_name)) {
        name4 = this.$name_of(room);
      } else {
        name4 = caller_name;
      }
    }

    if (this.$is_ignored(room)) {
      if (this.host.boolean("decline")) {
        requestLib.Request.new_("voice.decline", { room: room }).$post();
      }

      if (this.host.boolean("say")) {
        uiLib.toast_icon(`Ignored a call from ${name4}`, "bell-off");
      }

      return;
    }

    if (!this.host.boolean("ignore_button")) {
      return;
    }

    this.ringing = room;
    uiLib.set_slot(
      RING_TOAST,
      uiLib.tree([
        uiLib.row([
          uiLib.list_row("", uiLib.clip(`${name4} is calling`, 80), "Ignore keeps this call quiet", false, [
            uiLib.small(uiLib.secondary("ignore", "Ignore")),
          ]),
        ]),
      ]),
    );
  }
  $ignore_now() {
    let value5 = h.take(this.ringing, (v) => (this.ringing = undefined));
    if (!(value5 != null)) {
      return;
    }
    let room = value5;
    uiLib.clear_slot(RING_TOAST);
    ignore(room, true);
    let seconds = h.integer(h.clamp(hostLib.integer(this.host, "ignore_seconds"), 10, 600));
    h.timers_after(seconds * 1000, `ring:${room}`);
    if (this.host.boolean("say")) {
      uiLib.toast_icon(`Ignoring ${this.$name_of(room)} for ${seconds} seconds`, "bell-off");
    }
  }
  $page() {
    this.$list_dms();
    let permanent = this.$permanent();
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Right-click a DM or group chat and choose Ignore calls for now or Always ignore calls; calls from it then neither ring nor notify, and the conversation still shows the call so you can join it.",
        ),
      ]),
    ];
    rows = h.extended(
      rows,
      formLib.sections([["An incoming call", ["ignore_button", "ignore_seconds", "decline", "say"]]]),
    );
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.caption(
          (() => {
            if (h.is_empty(permanent)) {
              return "Always ignored";
            } else {
              return `Always ignored · ${h.len(permanent)}`;
            }
          })(),
        ),
      ]),
    );
    if (h.is_empty(permanent)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.empty_state("bell-off", "Nobody yet", "Pick a DM or group chat below, or use its menu."),
        ]),
      );
    }

    for (const item6 of h.items(permanent)) {
      let room = item6;
      let dm = h.find(h.iter(this.dms), (dm) => h.equal(dm.id, room));
      let name = h.otherwise(
        h.filter(
          h.map(dm, (dm7) => h.clone(dm7.name)),
          (n) => !h.is_empty(n),
        ),
        () => "A conversation Yapfast no longer lists",
      );
      let sub8;
      if (h.is_some_and(dm, (dm9) => dm9.group)) {
        sub8 = "Group chat";
      } else {
        sub8 = "Direct message";
      }

      rows = h.append(
        rows,
        uiLib.row([
          uiLib.list_row("", name, sub8, false, [
            uiLib.small(uiLib.danger(`remove:${short(room)}`, "Remove")),
          ]),
        ]),
      );
    }
    let options = h.collect(
      h.map(
        h.filter(h.iter(this.dms), (dm) => !h.contains(permanent, dm.id)),
        (dm) => [h.clone(dm.name), ""],
      ),
    );
    if (!h.is_empty(options)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.picker_with_icons("add", "Add a DM or group chat", options, ""),
          uiLib.primary("add_go", "Always ignore"),
        ]),
      );
    }

    if (!h.is_empty(this.temporary)) {
      rows = h.append(rows, uiLib.row([uiLib.caption("Ignored until Yapfast closes")]));
      for (const item10 of h.items(h.clone(this.temporary))) {
        let room = item10;
        let name = this.$name_of(room);
        rows = h.append(
          rows,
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
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    for (const item11 of h.items(this.$permanent())) {
      let room = item11;
      ignore(room, true);
    }
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    if (this.host.absorb(ctx).touched()) {
      this.$page();
    }
  }
  $event(_ctx, event) {
    if (h.equal(h.to_string(event.kind), "call_incoming")) {
      let payload = event.payload;
      let room = h.as_str(payload?.["room"]) ?? "";
      let caller = h.as_str(payload?.["caller_name"]) ?? "";
      let group = h.as_bool(payload?.["group"]) ?? false;
      if (!h.is_empty(room)) {
        this.$list_dms();
        this.$incoming(room, caller, group);
      }
    }

    return undefined;
  }
  $timer(_ctx, tag) {
    {
      let value12;
      let room;
      if (
        ((value12 = h.strip_prefix(tag, "ring:")), value12 != null) &&
        ((room = value12), true) &&
        !this.$is_ignored(room)
      ) {
        ignore(room, false);
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    const value13 = input;
    if (
      value13?.kind === "menu" &&
      (() => {
        let action = value13.action;
        let target = value13.target;
        return h.equal(action, "ignore-calls-temp");
      })()
    ) {
      let action = value13.action;
      let target = value13.target;

      this.$list_dms();
      this.$toggle_temporary(target);
    } else if (
      value13?.kind === "menu" &&
      (() => {
        let action = value13.action;
        let target = value13.target;
        return h.equal(action, "ignore-calls-perm");
      })()
    ) {
      let action = value13.action;
      let target = value13.target;

      this.$list_dms();
      this.$toggle_permanent(target);
    } else if (
      value13?.kind === "widget" &&
      (() => {
        let slot = value13.slot;
        let id = value13.id;
        return h.equal(slot, RING_TOAST) && h.equal(id, "ignore");
      })()
    ) {
      let slot = value13.slot;
      let id = value13.id;
      this.$ignore_now();
    } else if (
      value13?.kind === "widget" &&
      (() => {
        let slot = value13.slot;
        let id = value13.id;
        let value = value13.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value13.slot;
      let id = value13.id;
      let value = value13.value;

      let number = h.strip_prefix(id, "remove:");
      if (number != null) {
        let value15;
        let room;
        if (
          ((value15 = h.find(h.iter(this.$permanent()), (room) => h.equal(short(room), number))),
          value15 != null) &&
          ((room = value15), true)
        ) {
          this.$toggle_permanent(room);
        }
      } else {
        let number = h.strip_prefix(id, "untemp:");
        if (number != null) {
          let value17;
          let room;
          if (
            ((value17 = h.clone(h.find(h.iter(this.temporary), (room) => h.equal(short(room), number)))),
            value17 != null) &&
            ((room = value17), true)
          ) {
            this.$toggle_temporary(room);
          }
        } else {
          if (h.equal(id, "add")) {
            hostLib.put(this.host, "picked", value);
          } else {
            if (h.equal(id, "add_go")) {
              let picked = hostLib.get(this.host, "picked") ?? "";
              {
                let value18;
                let dm;
                if (
                  ((value18 = h.clone(h.find(h.iter(this.dms), (dm) => h.equal(dm.name, picked)))),
                  value18 != null) &&
                  ((dm = value18), true)
                ) {
                  this.$toggle_permanent(dm.id);
                } else {
                  uiLib.toast_icon("Pick a DM or group chat first", "close");
                }
              }
            }
          }
        }
      }
    } else {
    }
  }
}
const plugin = new IgnoreCalls();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
