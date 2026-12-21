import * as h from "./helpers";
import { Request } from "./request";
export const ASIDE = "aside";
export const HEADER = "aside.header";
export function focus(to) {
  return Request.create("ui.focus_beside", { to: to });
}
export function mark(dot) {
  return Request.create("ui.mark_beside", { dot: dot });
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
  return Request.create("ui.open_beside", { room: room.trim() });
}
export function close() {
  return Request.create("ui.close_beside", {});
}
export function swap() {
  return Request.create("ui.swap_beside", {});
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
  closed() {
    return this.room == null;
  }
}
