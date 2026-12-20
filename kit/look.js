import * as h from "./helpers";
import * as indexLib from "./index";
import * as uiLib from "./ui";
export function own_colour(code) {
  try {
    let hex = h.requireValue(h.strip_prefix(code.trim(), "#"));
    if (!h.bytes(hex).all((byte) => h.is_ascii_hexdigit(byte))) {
      return undefined;
    }

    let rgb1;
    {
      const value2 = h.len(hex);
      if (value2 === 3) {
        rgb1 = h.joinText(h.chars(hex).flat_map((c) => [c, c]));
      } else if (value2 === 6) {
        rgb1 = hex;
      } else if (value2 === 8) {
        rgb1 = hex.slice(0, 6);
      } else {
        return undefined;
      }
    }
    return `#${rgb1.toLowerCase()}`;
  } catch (error) {
    return h.propagate(error);
  }
}
export function places(list) {
  let out = [];
  for (const item3 of h.items(list)) {
    let place = item3;
    if (!h.contains(out, place)) {
      out = h.append(out, h.enumName(place));
    }
  }
  return out;
}
export class Annotation {
  toJSON() {
    const result = { ...this };
    if (this.colour == null) delete result.colour;
    return result;
  }
  text = "";
  tone = "";
  colour = undefined;
  static new_(text, tone) {
    return Object.assign(new Annotation(), {
      text: uiLib.clip(text.trim(), 280),
      tone: indexLib.tone_or(tone, "muted"),
      colour: undefined,
    });
  }
  $colour(colour) {
    this.colour = own_colour(colour);
    return this;
  }
  $into_value() {
    return this ?? null;
  }
}
export class MemberBadge {
  toJSON() {
    const result = { ...this };
    if (this.colour == null) delete result.colour;
    if (this.text_colour == null) delete result.text_colour;
    if (h.is_empty(this.look)) delete result.look;
    if (h.is_empty(this.icon)) delete result.icon;
    if (h.is_empty(this.images)) delete result.images;
    if (h.is_empty(this.tooltip)) delete result.tooltip;
    return result;
  }
  text = "";
  tone = "";
  colour = undefined;
  text_colour = undefined;
  look = "";
  icon = "";
  images = [];
  tooltip = "";
  static MAX_CHARS = 16;
  static new_(text, tone) {
    let tone4;
    if (h.contains(indexLib.TONES, tone) || h.equal(tone, "danger")) {
      tone4 = tone;
    } else {
      tone4 = "normal";
    }

    return Object.assign(new MemberBadge(), {
      text: uiLib.clip(text.trim(), MemberBadge.MAX_CHARS),
      tone: tone4,
    });
  }
  $colour(colour) {
    this.colour = own_colour(colour);
    return this;
  }
  $text_colour(colour) {
    this.text_colour = own_colour(colour);
    return this;
  }
  $look(look) {
    this.look = h.enumName(look);
    return this;
  }
  $icon(icon) {
    if (uiLib.is_icon(icon)) {
      this.icon = icon;
    }

    return this;
  }
  $tooltip(words) {
    this.tooltip = uiLib.clip((h.lines(words).next() ?? "").trim(), 120);
    return this;
  }
  static pictures(images) {
    return Object.assign(new MemberBadge(), {
      tone: "normal",
      images: h.collect(h.iter(images).take(indexLib.BadgeImage.MAX)),
    });
  }
  $into_answer() {
    if (h.is_empty(this.text) && h.is_empty(this.icon) && h.is_empty(this.images)) {
      return undefined;
    } else {
      return h.ok(this);
    }
  }
}
export class Identity {
  toJSON() {
    const result = { ...this };
    if (this.display_name == null) delete result.display_name;
    if (this.name_colour == null) delete result.name_colour;
    if (this.avatar == null) delete result.avatar;
    if (this.banner == null) delete result.banner;
    if (this.decoration == null) delete result.decoration;
    if (this.pronouns == null) delete result.pronouns;
    if (h.is_empty(this.badges)) delete result.badges;
    if (h.is_empty(this.places)) delete result.places;
    if (h.is_empty(this.name_places)) delete result.name_places;
    if (h.is_empty(this.colour_places)) delete result.colour_places;
    if (h.is_empty(this.avatar_places)) delete result.avatar_places;
    return result;
  }
  display_name = undefined;
  name_colour = undefined;
  avatar = undefined;
  banner = undefined;
  decoration = undefined;
  pronouns = undefined;
  badges = [];
  places = [];
  name_places = [];
  colour_places = [];
  avatar_places = [];
  $name(name) {
    let name5 = name.trim();
    this.display_name = !h.is_empty(name5) ? (() => name5)() : undefined;
    return this;
  }
  $name_colour(rgb) {
    this.name_colour = rgb & 0xff_ffff;
    return this;
  }
  $name_colour_code(code) {
    this.name_colour = h.and_then(own_colour(code), (code6) =>
      h.ok(h.from_str_radix(code6.slice(1, undefined), 16)),
    );
    return this;
  }
  $avatar(url) {
    this.avatar = url;
    return this;
  }
  $places(list) {
    this.places = places(list);
    return this;
  }
  $name_places(list) {
    this.name_places = places(list);
    return this;
  }
  $colour_places(list) {
    this.colour_places = places(list);
    return this;
  }
  $avatar_places(list) {
    this.avatar_places = places(list);
    return this;
  }
  $is_empty() {
    return (
      this.display_name == null &&
      this.name_colour == null &&
      this.avatar == null &&
      this.banner == null &&
      this.decoration == null &&
      this.pronouns == null &&
      h.is_empty(this.badges)
    );
  }
  $into_answer() {
    if (this.$is_empty()) {
      return undefined;
    } else {
      return h.ok(this);
    }
  }
}
export class BadgeLook {
  $name() {
    const value7 = this;
    if (value7 === "Solid") {
      return "solid";
    } else if (value7 === "Tint") {
      return "tint";
    } else if (value7 === "Plain") {
      return "plain";
    }
  }
  static parse(word) {
    const value8 = h.as_str(word.trim().toLowerCase());
    if (value8 === "solid") {
      return "Solid";
    } else if (value8 === "tint") {
      return "Tint";
    } else if (value8 === "plain") {
      return "Plain";
    } else {
      return undefined;
    }
  }
}
export class Place {
  static ALL = ["Message", "Mention", "MemberList", "Voice", "Typing", "Profile"];
  $name() {
    const value9 = this;
    if (value9 === "Message") {
      return "message";
    } else if (value9 === "Mention") {
      return "mention";
    } else if (value9 === "MemberList") {
      return "member_list";
    } else if (value9 === "Voice") {
      return "voice";
    } else if (value9 === "Typing") {
      return "typing";
    } else if (value9 === "Profile") {
      return "profile";
    }
  }
  static parse(word) {
    return h.find(h.iter(Place.ALL), (place) => h.equal(h.enumName(place), word.trim()));
  }
}
