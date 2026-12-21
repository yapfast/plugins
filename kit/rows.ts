import type { Fields } from "@yapfast/sdk";
import type { Input } from "./input";
import { type MemberBadge, own_colour } from "./look";
import { Request } from "./request";
import * as uiLib from "./ui";
export const SLOT = "channel.rows";

export function clear(room: string | undefined) {
  return Request.create("ui.clear_rows", room == null ? {} : { room });
}

export class Button {
  toJSON() {
    const result: Partial<this> = { ...this };
    if (!this.icon.length) delete result.icon;
    if (!this.label.length) delete result.label;
    return result;
  }
  id = "";
  icon = "";
  label = "";
}
export class RowMark {
  toJSON() {
    const result: Partial<this> = { ...this };
    if (!this.badges.length) delete result.badges;
    if (!this.hidden) delete result.hidden;
    if (!this.buttons.length) delete result.buttons;
    if (!this.muted) delete result.muted;
    return result;
  }
  room = "";
  person?: string;
  badges: Fields[] = [];
  tooltip?: string;
  hidden = false;
  buttons: Button[] = [];
  order?: number;
  name?: string;
  line?: string;
  colour?: string;
  muted = false;
  section?: string;
  section_colour?: string;
  static BADGES = 3;
  static BUTTONS = 3;
  static TOOLTIP_CHARS = 200;
  static TOOLTIP_LINES = 4;
  static NAME_CHARS = 100;
  static LINE_CHARS = 128;
  static SECTION_CHARS = 32;
  static room(room: string) {
    return Object.assign(new RowMark(), { room: room.trim() });
  }
  static person(room: string, person: string) {
    return Object.assign(new RowMark(), { room: room.trim(), person: person.trim() });
  }
  badge(badge: MemberBadge) {
    if (this.badges.length < RowMark.BADGES) {
      const value = badge.intoAnswer();
      if (value) this.badges.push(value);
    }
    return this;
  }
  withTooltip(words: string) {
    const lines = words.trim().split(/\r?\n/, RowMark.TOOLTIP_LINES);
    this.tooltip = uiLib.clip(lines.join("\n"), RowMark.TOOLTIP_CHARS) || undefined;
    return this;
  }
  withHidden(hidden: boolean) {
    this.hidden = hidden;
    return this;
  }
  button(id: string, icon: string, label: string) {
    const buttonId = id.trim();
    if (buttonId && this.buttons.length < RowMark.BUTTONS)
      this.buttons.push(
        Object.assign(new Button(), { id: buttonId, icon: icon.trim(), label: uiLib.clip(label.trim(), 60) }),
      );
    return this;
  }
  withOrder(order: number) {
    this.order = order;
    return this;
  }
  withName(name: string) {
    this.name = uiLib.clip(name.trim(), RowMark.NAME_CHARS) || undefined;
    return this;
  }
  withLine(line: string) {
    this.line = uiLib.clip(line.split("\n", 1)[0].trim(), RowMark.LINE_CHARS) || undefined;
    return this;
  }
  withColour(colour: string) {
    this.colour = own_colour(colour);
    return this;
  }
  withMuted(muted: boolean) {
    this.muted = muted;
    return this;
  }
  withSection(section: string) {
    this.section = uiLib.clip(section.split("\n", 1)[0].trim(), RowMark.SECTION_CHARS) || undefined;
    return this;
  }
  sectionColour(colour: string) {
    this.section_colour = own_colour(colour);
    return this;
  }
  request() {
    return Request.create("ui.mark_row", this);
  }
  send() {
    return this.request().done();
  }
}
export class RowPress {
  button = "";
  room = "";
  person?: string;
  static of(input: Input) {
    if (input.kind !== "widget" || input.slot !== SLOT) return;
    return Object.assign(new RowPress(), {
      button: input.id,
      room: input.subject,
      person: input.value || undefined,
    });
  }
}
export class RowClick {
  room = "";
  click = "";
  static of(input: Input) {
    if (input.kind === "row_click")
      return Object.assign(new RowClick(), { room: input.room, click: input.click });
  }
  is(click: string) {
    return this.click === click;
  }
}
