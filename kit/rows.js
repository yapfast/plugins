import * as h from "./helpers";
import * as lookLib from "./look";
import * as requestLib from "./request";
import * as uiLib from "./ui";
export const SLOT = "channel.rows";
export const CLICKS = ["ctrl", "shift", "alt", "ctrl+shift", "middle"];
export function clear(room) {
  const value1 = room;
  if (value1 != null) {
    let room2 = value1;
    return requestLib.Request.new_("ui.clear_rows", { room: room2 });
  } else if (value1 == null) {
    return requestLib.Request.new_("ui.clear_rows", {});
  }
}
export function is_click(word) {
  return h.contains(CLICKS, word);
}
export class Button {
  toJSON() {
    const result = { ...this };
    if (h.is_empty(this.icon)) delete result.icon;
    if (h.is_empty(this.label)) delete result.label;
    return result;
  }
  id = "";
  icon = "";
  label = "";
}
export class RowMark {
  toJSON() {
    const result = { ...this };
    if (this.person == null) delete result.person;
    if (h.is_empty(this.badges)) delete result.badges;
    if (this.tooltip == null) delete result.tooltip;
    if (!this.hidden) delete result.hidden;
    if (h.is_empty(this.buttons)) delete result.buttons;
    if (this.order == null) delete result.order;
    if (this.name == null) delete result.name;
    if (this.line == null) delete result.line;
    if (this.colour == null) delete result.colour;
    if (!this.muted) delete result.muted;
    if (this.section == null) delete result.section;
    if (this.section_colour == null) delete result.section_colour;
    return result;
  }
  room = "";
  person = undefined;
  badges = [];
  tooltip = undefined;
  hidden = false;
  buttons = [];
  order = undefined;
  name = undefined;
  line = undefined;
  colour = undefined;
  muted = false;
  section = undefined;
  section_colour = undefined;
  static BADGES = 3;
  static BUTTONS = 3;
  static TOOLTIP_CHARS = 200;
  static TOOLTIP_LINES = 4;
  static NAME_CHARS = 100;
  static LINE_CHARS = 128;
  static SECTION_CHARS = 32;
  static room(room) {
    return Object.assign(new RowMark(), { room: room.trim() });
  }
  static person(room, person) {
    return Object.assign(new RowMark(), { room: room.trim(), person: person.trim() });
  }
  $badge(badge) {
    {
      let value3;
      let value;
      if (
        h.len(this.badges) < RowMark.BADGES &&
        ((value3 = badge.$into_answer()), value3 != null) &&
        ((value = value3), true)
      ) {
        this.badges = h.append(this.badges, value);
      }
    }
    return this;
  }
  $tooltip(words) {
    let lines = h.collect(h.lines(words.trim()).take(RowMark.TOOLTIP_LINES));
    let words4 = uiLib.clip(lines.join("\n"), RowMark.TOOLTIP_CHARS);
    this.tooltip = !h.is_empty(words4) ? words4 : undefined;
    return this;
  }
  $hidden(hidden) {
    this.hidden = hidden;
    return this;
  }
  $button(id, icon, label) {
    let id5 = id.trim();
    if (!h.is_empty(id5) && h.len(this.buttons) < RowMark.BUTTONS) {
      this.buttons = h.append(
        this.buttons,
        Object.assign(new Button(), { id: id5, icon: icon.trim(), label: uiLib.clip(label.trim(), 60) }),
      );
    }

    return this;
  }
  $order(order) {
    this.order = order;
    return this;
  }
  $name(name) {
    let name6 = uiLib.clip(name.trim(), RowMark.NAME_CHARS);
    this.name = !h.is_empty(name6) ? name6 : undefined;
    return this;
  }
  $line(line) {
    let line7 = uiLib.clip((h.lines(line).next() ?? "").trim(), RowMark.LINE_CHARS);
    this.line = !h.is_empty(line7) ? line7 : undefined;
    return this;
  }
  $colour(colour) {
    this.colour = lookLib.own_colour(colour);
    return this;
  }
  $muted(muted) {
    this.muted = muted;
    return this;
  }
  $section(section) {
    let section8 = uiLib.clip((h.lines(section).next() ?? "").trim(), RowMark.SECTION_CHARS);
    this.section = !h.is_empty(section8) ? section8 : undefined;
    return this;
  }
  $section_colour(colour) {
    this.section_colour = lookLib.own_colour(colour);
    return this;
  }
  $request() {
    return requestLib.Request.new_("ui.mark_row", this);
  }
  $send() {
    return this.$request().$done();
  }
}
export class RowPress {
  button = "";
  room = "";
  person = undefined;
  static of(input) {
    const value9 = input;
    if (
      value9?.kind === "widget" &&
      (() => {
        let slot = value9.slot;
        let id = value9.id;
        let value = value9.value;
        let subject = value9.subject;
        return h.equal(slot, SLOT);
      })()
    ) {
      let slot = value9.slot;
      let id = value9.id;
      let value = value9.value;
      let subject = value9.subject;
      return Object.assign(new RowPress(), {
        button: h.clone(id),
        room: h.clone(subject),
        person: !h.is_empty(value) ? (() => h.clone(value))() : undefined,
      });
    } else {
      return undefined;
    }
  }
}
export class RowClick {
  room = "";
  click = "";
  static of(input) {
    const value10 = input;
    if (value10?.kind === "row_click") {
      let room = value10.room;
      let click = value10.click;
      return Object.assign(new RowClick(), { room: h.clone(room), click: h.clone(click) });
    } else {
      return undefined;
    }
  }
  $is(click) {
    return h.equal(this.click, click);
  }
}
