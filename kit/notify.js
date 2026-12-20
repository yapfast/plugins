import * as h from "./helpers";
import * as requestLib from "./request";
import * as uiLib from "./ui";
export const MAX_BUTTONS = 3;
export const BUTTON_CHARS = 32;
export function toast_click(input) {
  const value1 = input;
  if (
    value1?.kind === "clicked" &&
    (() => {
      let from = value1.from;
      let id = value1.id;
      return h.equal(from, "toast");
    })()
  ) {
    let from = value1.from;
    let id = value1.id;
    return id;
  } else {
    return undefined;
  }
}
export class Button {
  id = "";
  label = "";
}
export class Notice {
  toJSON() {
    const result = { ...this };
    if (this.room == null) delete result.room;
    if (this.id == null) delete result.id;
    if (h.is_empty(this.buttons)) delete result.buttons;
    return result;
  }
  text = "";
  room = undefined;
  id = undefined;
  buttons = [];
  static new_(text) {
    return Object.assign(new Notice(), { text: text, room: undefined, id: undefined, buttons: [] });
  }
  $room(room) {
    this.room = h.filter(room.trim(), (r) => !h.is_empty(r));
    return this;
  }
  $id(id) {
    this.id = h.filter(id.trim(), (r) => !h.is_empty(r));
    return this;
  }
  $button(id, label) {
    let value2 = [id.trim(), uiLib.clip(label.trim(), BUTTON_CHARS)];
    let id3 = value2[0];
    let label4 = value2[1];
    if (!h.is_empty(id3) && !h.is_empty(label4) && h.len(this.buttons) < MAX_BUTTONS) {
      this.buttons = h.append(this.buttons, Object.assign(new Button(), { id: id3, label: label4 }));
    }

    return this;
  }
  $request() {
    return requestLib.Request.new_("notify.send", this);
  }
}
export class Press {
  id = "";
  static of(input) {
    const value5 = input;
    if (
      value5?.kind === "clicked" &&
      (() => {
        let from = value5.from;
        let id = value5.id;
        return h.equal(from, "notification");
      })()
    ) {
      let from = value5.from;
      let id = value5.id;
      return Object.assign(new Press(), { id: h.clone(id) });
    } else {
      return undefined;
    }
  }
}
