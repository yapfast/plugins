import type { Fields } from "@yapfast/sdk";
import * as h from "./helpers";
import { type MemberBadge, own_colour } from "./look";
import { Request } from "./request";
import * as uiLib from "./ui";
export function clear(spot: string, id: string) {
  return Request.create("ui.clear_places", { place: h.enumName(spot), id: spot === "Home" ? undefined : id });
}
export function clear_list(spot: string) {
  return Request.create("ui.clear_places", { place: h.enumName(spot) });
}

export class PlaceMark {
  toJSON() {
    const result: Partial<this> = { ...this };
    if (!this.id.length) delete result.id;
    if (!this.badges.length) delete result.badges;
    if (!this.hidden) delete result.hidden;
    return result;
  }
  place = "";
  id = "";
  badges: Fields[] = [];
  tooltip?: string;
  hidden = false;
  name?: string;
  icon?: string;
  unread?: boolean;
  colour?: string;
  order?: number;
  static BADGES = 3;
  static TOOLTIP_CHARS = 200;
  static TOOLTIP_LINES = 4;
  static NAME_CHARS = 100;
  static on(spot: string, id: string) {
    return Object.assign(new PlaceMark(), {
      place: h.enumName(spot),
      id: spot === "Home" ? "" : id.trim(),
    });
  }
  static server(id: string) {
    return PlaceMark.on("Server", id);
  }
  static folder(id: string) {
    return PlaceMark.on("Folder", id);
  }
  static home() {
    return PlaceMark.on("Home", "");
  }
  static rail_item(action: string) {
    return PlaceMark.on("RailItem", action);
  }
  static friend(person: string) {
    return PlaceMark.on("Friend", person);
  }
  badge(badge: MemberBadge) {
    if (this.badges.length < PlaceMark.BADGES) {
      const value = badge.intoAnswer();
      if (value) this.badges.push(value);
    }
    return this;
  }
  withTooltip(words: string) {
    const lines = words.trim().split(/\r?\n/, PlaceMark.TOOLTIP_LINES);
    this.tooltip = uiLib.clip(lines.join("\n"), PlaceMark.TOOLTIP_CHARS) || undefined;
    return this;
  }
  withHidden(hidden: boolean) {
    this.hidden = hidden;
    return this;
  }
  withName(name: string) {
    this.name = uiLib.clip(name.trim(), PlaceMark.NAME_CHARS) || undefined;
    return this;
  }
  withIcon(icon: string) {
    const trimmed = icon.trim();
    if ((h.starts_with(trimmed, "https://") && h.len(trimmed) <= 512) || uiLib.is_icon(trimmed)) {
      this.icon = trimmed;
    }

    return this;
  }
  withUnread(unread: boolean) {
    this.unread = unread;
    return this;
  }
  withColour(colour: string) {
    this.colour = own_colour(colour);
    return this;
  }
  withOrder(order: number) {
    this.order = order;
    return this;
  }
  changesTheList() {
    return (
      this.hidden ||
      this.name != null ||
      this.icon != null ||
      this.unread != null ||
      this.colour != null ||
      this.order != null
    );
  }
  isEmpty() {
    return !this.badges.length && this.tooltip == null && !this.changesTheList();
  }
  request() {
    return Request.create("ui.mark_place", this);
  }
  send() {
    return this.request().done();
  }
}
