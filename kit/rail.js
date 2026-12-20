import * as h from "./helpers";
import * as lookLib from "./look";
import * as requestLib from "./request";
import * as uiLib from "./ui";
export function clear(spot, id) {
  let payload = Object.create(null);
  h.insert(payload, "place", h.from(h.enumName(spot)));
  if (!h.equal(spot, "Home")) {
    h.insert(payload, "id", h.from(id));
  }

  return requestLib.Request.new_("ui.clear_places", payload);
}
export function clear_list(spot) {
  return requestLib.Request.new_("ui.clear_places", { place: h.enumName(spot) });
}
export function clear_all() {
  return requestLib.Request.new_("ui.clear_places", {});
}
export class PlaceMark {
  toJSON() {
    const result = { ...this };
    if (h.is_empty(this.id)) delete result.id;
    if (h.is_empty(this.badges)) delete result.badges;
    if (this.tooltip == null) delete result.tooltip;
    if (!this.hidden) delete result.hidden;
    if (this.name == null) delete result.name;
    if (this.icon == null) delete result.icon;
    if (this.unread == null) delete result.unread;
    if (this.colour == null) delete result.colour;
    if (this.order == null) delete result.order;
    return result;
  }
  place = "";
  id = "";
  badges = [];
  tooltip = undefined;
  hidden = false;
  name = undefined;
  icon = undefined;
  unread = undefined;
  colour = undefined;
  order = undefined;
  static BADGES = 3;
  static TOOLTIP_CHARS = 200;
  static TOOLTIP_LINES = 4;
  static NAME_CHARS = 100;
  static on(spot, id) {
    return Object.assign(new PlaceMark(), {
      place: h.enumName(spot),
      id: (() => {
        if (h.equal(spot, "Home")) {
          return "";
        } else {
          return id.trim();
        }
      })(),
    });
  }
  static server(id) {
    return PlaceMark.on("Server", id);
  }
  static folder(id) {
    return PlaceMark.on("Folder", id);
  }
  static home() {
    return PlaceMark.on("Home", "");
  }
  static rail_item(action) {
    return PlaceMark.on("RailItem", action);
  }
  static friend(person) {
    return PlaceMark.on("Friend", person);
  }
  $badge(badge) {
    {
      let value1;
      let value;
      if (
        h.len(this.badges) < PlaceMark.BADGES &&
        ((value1 = badge.$into_answer()), value1 != null) &&
        ((value = value1), true)
      ) {
        this.badges = h.append(this.badges, value);
      }
    }
    return this;
  }
  $tooltip(words) {
    let lines = h.collect(h.lines(words.trim()).take(PlaceMark.TOOLTIP_LINES));
    let words2 = uiLib.clip(lines.join("\n"), PlaceMark.TOOLTIP_CHARS);
    this.tooltip = !h.is_empty(words2) ? words2 : undefined;
    return this;
  }
  $hidden(hidden) {
    this.hidden = hidden;
    return this;
  }
  $name(name) {
    let name3 = uiLib.clip(name.trim(), PlaceMark.NAME_CHARS);
    this.name = !h.is_empty(name3) ? name3 : undefined;
    return this;
  }
  $icon(icon) {
    let icon4 = icon.trim();
    if ((h.starts_with(icon4, "https://") && h.len(icon4) <= 512) || uiLib.is_icon(icon4)) {
      this.icon = icon4;
    }

    return this;
  }
  $unread(unread) {
    this.unread = unread;
    return this;
  }
  $colour(colour) {
    this.colour = lookLib.own_colour(colour);
    return this;
  }
  $order(order) {
    this.order = order;
    return this;
  }
  $changes_the_list() {
    return (
      this.hidden ||
      this.name != null ||
      this.icon != null ||
      this.unread != null ||
      this.colour != null ||
      this.order != null
    );
  }
  $is_empty() {
    return h.is_empty(this.badges) && this.tooltip == null && !this.$changes_the_list();
  }
  $request() {
    return requestLib.Request.new_("ui.mark_place", this);
  }
  $send() {
    return this.$request().$done();
  }
}
export class Spot {
  $name() {
    const value5 = this;
    if (value5 === "Server") {
      return "server";
    } else if (value5 === "Folder") {
      return "folder";
    } else if (value5 === "Home") {
      return "home";
    } else if (value5 === "RailItem") {
      return "rail_item";
    } else if (value5 === "Friend") {
      return "friend";
    }
  }
}
