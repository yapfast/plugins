import * as h from "./helpers";
import * as requestLib from "./request";
export const ASIDE = "aside";
export const HEADER = "aside.header";
export function focus(to) {
  return requestLib.Request.new_("ui.focus_beside", { to: to });
}
export function mark(dot) {
  return requestLib.Request.new_("ui.mark_beside", { dot: dot });
}
export function row_drop(input) {
  const value1 = input;
  if (
    value1?.kind === "row_drop" &&
    (() => {
      let room = value1.room;
      let zone = value1.zone;
      return h.equal(zone, "beside");
    })()
  ) {
    let room = value1.room;
    let zone = value1.zone;
    return room;
  } else {
    return undefined;
  }
}
export function open(room) {
  return requestLib.Request.new_("ui.open_beside", { room: room.trim() });
}
export function close() {
  return requestLib.Request.new_("ui.close_beside", {});
}
export function swap() {
  return requestLib.Request.new_("ui.swap_beside", {});
}
export class BesideFocus {
  beside = false;
  room = undefined;
  static read(payload) {
    return h.ok(h.clone(payload));
  }
}
export class BesideChange {
  room = undefined;
  split = false;
  open = undefined;
  static read(payload) {
    return h.ok(h.clone(payload));
  }
  $closed() {
    return this.room == null;
  }
}
