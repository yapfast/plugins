import * as h from "./helpers";
import { drawingFields, BadgeImage, TONES, toneOr } from "./index";
import * as uiLib from "./ui";
export function ownColour(code: string) {
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(code.trim())?.[1];
  if (!hex) return;
  const rgb = hex.length === 3 ? hex.replace(/./g, "$&$&") : hex.slice(0, 6);
  return "#" + rgb.toLowerCase();
}
export function places(list: string[]) {
  return [...new Set(list.map((place) => h.wireName(place)))];
}
export class Annotation {
  text = "";
  tone = "";
  colour?: string;
  static create(text: string, tone: string) {
    return Object.assign(new Annotation(), {
      text: uiLib.clip(text.trim(), 280),
      tone: toneOr(tone, "muted"),
      colour: undefined,
    });
  }
  withColour(colour: string) {
    this.colour = ownColour(colour);
    return this;
  }
  toValue() {
    return this ?? null;
  }
}
export class MemberBadge {
  toJSON() {
    const result: Partial<this> = {
      ...this,
    };
    if (!this.look.length) delete result.look;
    if (!this.icon.length) delete result.icon;
    if (!this.images.length) delete result.images;
    if (!this.tooltip.length) delete result.tooltip;
    return result;
  }
  text = "";
  tone = "";
  colour?: string;
  text_colour?: string;
  look = "";
  icon = "";
  images: BadgeImage[] = [];
  tooltip = "";
  static MAX_CHARS = 16;
  static create(text: string, tone: string) {
    const colour = TONES.includes(tone) || tone === "danger" ? tone : "normal";
    return Object.assign(new MemberBadge(), {
      text: uiLib.clip(text.trim(), MemberBadge.MAX_CHARS),
      tone: colour,
    });
  }
  withColour(colour: string) {
    this.colour = ownColour(colour);
    return this;
  }
  textColour(colour: string) {
    this.text_colour = ownColour(colour);
    return this;
  }
  withLook(look: string) {
    this.look = h.wireName(look);
    return this;
  }
  withIcon(icon: string) {
    if (uiLib.isIcon(icon)) {
      this.icon = icon;
    }
    return this;
  }
  withTooltip(words: string) {
    this.tooltip = uiLib.clip((h.lines(words)[0] ?? "").trim(), 120);
    return this;
  }
  static pictures(images: BadgeImage[]) {
    return Object.assign(new MemberBadge(), {
      tone: "normal",
      images: images.slice(0, BadgeImage.MAX),
    });
  }
  toAnswer() {
    if (!this.text.length && !this.icon.length && !this.images.length) {
      return undefined;
    } else {
      return drawingFields(this);
    }
  }
}
export class Identity {
  toJSON() {
    const result: Partial<this> = {
      ...this,
    };
    if (!this.badges.length) delete result.badges;
    if (!this.places.length) delete result.places;
    if (!this.name_places.length) delete result.name_places;
    if (!this.colour_places.length) delete result.colour_places;
    if (!this.avatar_places.length) delete result.avatar_places;
    return result;
  }
  display_name?: string;
  name_colour?: number;
  avatar?: string;
  banner?: string;
  decoration?: string;
  pronouns?: string;
  badges: unknown[] = [];
  places: string[] = [];
  name_places: string[] = [];
  colour_places: string[] = [];
  avatar_places: string[] = [];
  withName(name: string) {
    this.display_name = name.trim() || undefined;
    return this;
  }
  nameColour(rgb: number) {
    this.name_colour = rgb & 0xff_ffff;
    return this;
  }
  nameColourCode(code: string) {
    const colour = ownColour(code);
    this.name_colour = colour ? parseInt(colour.slice(1), 16) : undefined;
    return this;
  }
  withAvatar(url: string) {
    this.avatar = url;
    return this;
  }
  withPlaces(list: string[]) {
    this.places = places(list);
    return this;
  }
  namePlaces(list: string[]) {
    this.name_places = places(list);
    return this;
  }
  colourPlaces(list: string[]) {
    this.colour_places = places(list);
    return this;
  }
  avatarPlaces(list: string[]) {
    this.avatar_places = places(list);
    return this;
  }
  isEmpty() {
    return (
      this.display_name == null &&
      this.name_colour == null &&
      this.avatar == null &&
      this.banner == null &&
      this.decoration == null &&
      this.pronouns == null &&
      !this.badges.length
    );
  }
  toAnswer() {
    if (this.isEmpty()) {
      return undefined;
    } else {
      return drawingFields(this);
    }
  }
}
export const BadgeLook = {
  parse(word: string) {
    switch (word.trim().toLowerCase()) {
      case "solid":
        return "Solid";
      case "tint":
        return "Tint";
      case "plain":
        return "Plain";
    }
  },
};
export const Place = {
  ALL: ["Message", "Mention", "MemberList", "Voice", "Typing", "Profile"],
  parse(word: string) {
    return Place.ALL.find((place) => h.wireName(place) === word.trim());
  },
};
