import type { Input } from "./input";
import * as h from "./helpers";
import { Request } from "./request";
export const ASIDE = "aside";
export const HEADER = "aside.header";
export function focus(to: string) {
  return Request.create("ui.focus_beside", { to });
}
export function mark(dot: boolean) {
  return Request.create("ui.mark_beside", { dot });
}
export function row_drop(input: Input) {
  if (input.kind === "row_drop" && input.zone === "beside") return input.room;
}
export function open(room: string) {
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
  room?: string;
  static read(payload: unknown) {
    if (h.object(payload) && typeof payload.beside === "boolean")
      return { beside: payload.beside, room: payload.room };
  }
}
export class BesideChange {
  room?: string;
  split = false;
  open?: boolean;
  static read(payload: unknown) {
    if (h.object(payload)) return h.ok(h.clone(payload));
  }
  closed() {
    return this.room == null;
  }
}
