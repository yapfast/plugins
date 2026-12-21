import { type Tree, type Event, type Fields } from "@yapfast/sdk";
import type { Annotation } from "./look";
import * as h from "./helpers";
import { post } from "./host";
import { ownColour } from "./look";
import * as uiLib from "./ui";
// The worker serializes drawing objects with JSON.stringify, including their
// toJSON methods. Leave serialization to the worker instead of copying each frame.
export function drawingFields(value: { toJSON(): object }): Fields {
  return value as unknown as Fields;
}
export const TONES = ["normal", "muted", "accent", "success", "warning"];
export function toneOr(tone: string, fallback: string) {
  return TONES.includes(tone) ? tone : fallback;
}
export function noneIfBlank(text: string, most: number) {
  const trimmed = text.trim();
  return trimmed ? uiLib.clip(trimmed, most) : undefined;
}
export function redecorate() {
  post("ui.redecorate");
}
export function redecorateMembers() {
  post("ui.redecorate_members");
}
export function refreshIdentity(person?: string) {
  post("identity.refresh", {
    person,
  });
}
export class DecorateRequest {
  room = "";
  message = "";
  author = "";
  author_name = "";
  body = "";
  body_raw = "";
  own = false;
  pinned = false;
  stickers: unknown[] = [];
  previous_message = "";
  previous_author = "";
  first_of_group = false;
  groupingKnown() {
    return this.first_of_group || !!this.previous_message.length;
  }
}
export class MemberRequest {
  server = "";
  room = "";
  member = "";
  name = "";
  own = false;
  bot = false;
  roles: string[] = [];
  role_names: string[] = [];
  owner = false;
  permissions?: number | string;
  permissionBits() {
    return typeof this.permissions === "string"
      ? (h.parseInteger(this.permissions) ?? 0)
      : (h.asUnsigned(this.permissions) ?? 0);
  }
}
export class Mark {
  text = "";
  style = "";
  url?: string;
  tooltip?: string;
  colour?: string;
  background?: string;
  static MAX = 16;
  static MAX_CHARS = 200;
  static create(text: string, style: string) {
    return Object.assign(new Mark(), {
      text,
      style,
    });
  }
  static link(text: string, url: string) {
    return Object.assign(Mark.create(text, "link"), {
      url,
    });
  }
  tip(tooltip: string) {
    this.tooltip = noneIfBlank(tooltip, 280);
    return this;
  }
  static coloured(text: string, colour: string) {
    return Mark.create(text, "colour").withColour(colour);
  }
  withColour(colour: string) {
    this.colour = ownColour(colour);
    return this;
  }
  withBackground(colour: string) {
    this.background = ownColour(colour);
    return this;
  }
  usable() {
    return !(this.style === "colour") || this.colour != null || this.background != null;
  }
}
export class AuthorBadge {
  toJSON() {
    const result: Partial<this> = {
      ...this,
    };
    if (!this.look.length) delete result.look;
    if (!this.icon.length) delete result.icon;
    if (!this.images.length) delete result.images;
    return result;
  }
  text = "";
  tone = "";
  tooltip?: string;
  colour?: string;
  text_colour?: string;
  look = "";
  icon = "";
  images: BadgeImage[] = [];
  static pictures(images: BadgeImage[]) {
    return Object.assign(new AuthorBadge(), {
      tone: "accent",
      images: images.slice(0, BadgeImage.MAX),
    });
  }
  static MAX = 3;
  static MAX_CHARS = 24;
  static create(text: string, tone: string) {
    return Object.assign(new AuthorBadge(), {
      text: uiLib.clip(text.trim(), AuthorBadge.MAX_CHARS),
      tone: tone === "danger" ? tone : toneOr(tone, "accent"),
    });
  }
  tip(tooltip: string) {
    this.tooltip = noneIfBlank(tooltip, 280);
    return this;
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
  static iconOnly(icon: string, tooltip: string, tone: string) {
    if (uiLib.isIcon(icon)) return AuthorBadge.create("", tone).withIcon(icon).tip(tooltip);
  }
  usable() {
    return !!this.text.length || !!this.icon.length || !!this.images.length;
  }
}
export class BadgeImage {
  toJSON() {
    const result: Partial<this> = {
      ...this,
    };
    if (!this.tooltip.length) delete result.tooltip;
    return result;
  }
  src = "";
  tooltip = "";
  static MAX = 24;
  static create(src: string, tooltip: string) {
    return Object.assign(new BadgeImage(), {
      src,
      tooltip: uiLib.clip(tooltip.trim(), 120),
    });
  }
}
export class Picture {
  toJSON() {
    const result: Partial<this> = {
      ...this,
    };
    if (!this.text.length) delete result.text;
    if (!this.mention.length) delete result.mention;
    if (!this.after) delete result.after;
    if (!this.round) delete result.round;
    if (!this.tooltip.length) delete result.tooltip;
    return result;
  }
  src = "";
  text = "";
  mention = "";
  after = false;
  round = false;
  tooltip = "";
  static MAX = 16;
  static at_text(src: string, words: string) {
    return Object.assign(new Picture(), {
      src,
      text: words,
    });
  }
  static at_mention(src: string, person: string) {
    return Object.assign(new Picture(), {
      src,
      mention: person,
    });
  }
  withAfter(after: boolean) {
    this.after = after;
    return this;
  }
  withRound(round: boolean) {
    this.round = round;
    return this;
  }
  tip(tooltip: string) {
    this.tooltip = noneIfBlank(tooltip, 280) ?? "";
    return this;
  }
}
export class Tooltip {
  toJSON() {
    const result: Partial<this> = {
      ...this,
    };
    if (!this.link.length) delete result.link;
    if (!this.mention.length) delete result.mention;
    return result;
  }
  link = "";
  mention = "";
  text = "";
  static MAX = 16;
  static link(link: string, text: string) {
    return Object.assign(new Tooltip(), {
      link,
      text: uiLib.clip(text.trim(), 280),
    });
  }
  static mention(person: string, text: string) {
    return Object.assign(new Tooltip(), {
      mention: person,
      text: uiLib.clip(text.trim(), 280),
    });
  }
}
export class EmojiSwap {
  emoji = "";
  with?: string;
  with_emoji?: string;
  static MAX = 64;
  static hide(emoji: string) {
    return Object.assign(new EmojiSwap(), {
      emoji,
    });
  }
  static text(emoji: string, with_: string) {
    return Object.assign(new EmojiSwap(), {
      emoji,
      with: uiLib.clip(with_, 32),
      with_emoji: undefined,
    });
  }
  static picture(emoji: string, with_emoji: string) {
    return Object.assign(new EmojiSwap(), {
      emoji,
      with: undefined,
      with_emoji,
    });
  }
}
export class Decoration {
  toJSON() {
    const result: Partial<this> = {
      ...this,
    };
    if (!this.marks.length) delete result.marks;
    if (!this.author.length) delete result.author;
    if (!this.pictures.length) delete result.pictures;
    if (!this.tooltips.length) delete result.tooltips;
    if (!this.emoji.length) delete result.emoji;
    if (!this.hide) delete result.hide;
    if (!this.hide_media) delete result.hide_media;
    if (!this.blur_media) delete result.blur_media;
    if (!this.blur_label.length) delete result.blur_label;
    if (!this.collapse) delete result.collapse;
    if (!this.hide_embeds) delete result.hide_embeds;
    if (!this.replace.length) delete result.replace;
    if (!this.reactions.length) delete result.reactions;
    return result;
  }
  tree?: Tree;
  annotation?: {
    text: string;
    tone: string;
    colour?: string;
  };
  marks: Mark[] = [];
  author: AuthorBadge[] = [];
  pictures: Picture[] = [];
  tooltips: Tooltip[] = [];
  emoji: EmojiSwap[] = [];
  hide = false;
  hide_media = false;
  blur_media = false;
  blur_label = "";
  collapse = false;
  hide_embeds = false;
  replace: TextSwap[] = [];
  reactions: ReactionChip[] = [];
  static BLUR_LABEL_CHARS = 24;
  static blurred(label: string) {
    return Object.assign(new Decoration(), {
      blur_media: true,
      blur_label: label,
    });
  }
  static hidden_with_placeholder() {
    return Object.assign(new Decoration(), {
      hide: true,
      collapse: true,
    });
  }
  static annotation(text: string, tone: string) {
    return Object.assign(new Decoration(), {
      annotation: {
        text: uiLib.clip(text, 280),
        tone,
      },
    });
  }
  static annotated(annotation: Annotation) {
    return Object.assign(new Decoration(), {
      annotation: annotation.toValue(),
    });
  }
  annotationColour(colour: string) {
    const code = ownColour(colour);
    if (this.annotation && code) this.annotation.colour = code;
    return this;
  }
  static card(tree: Tree) {
    return Object.assign(new Decoration(), {
      tree,
    });
  }
  static author(badges: Iterable<AuthorBadge>) {
    return Object.assign(new Decoration(), {
      author: [...badges],
    });
  }
  isEmpty() {
    return (
      this.tree == null &&
      this.annotation == null &&
      !this.marks.length &&
      !this.author.length &&
      !this.pictures.length &&
      !this.tooltips.length &&
      !this.emoji.length &&
      !this.hide &&
      !this.hide_media &&
      !this.blur_media &&
      !this.collapse &&
      !this.hide_embeds &&
      !this.replace.length &&
      !this.reactions.length
    );
  }
  toAnswer() {
    h.filterInPlace(this.marks, (item) => item.usable());
    h.truncate(this.marks, Mark.MAX);
    h.filterInPlace(this.author, (item) => item.usable());
    h.truncate(this.author, AuthorBadge.MAX);
    h.truncate(this.pictures, Picture.MAX);
    h.truncate(this.tooltips, Tooltip.MAX);
    h.truncate(this.emoji, EmojiSwap.MAX);
    this.blur_label = this.blur_media ? uiLib.clip(this.blur_label.trim(), Decoration.BLUR_LABEL_CHARS) : "";
    this.collapse &&= this.hide;
    h.filterInPlace(this.replace, (item) => item.usable());
    h.truncate(this.replace, TextSwap.MAX);
    for (const swap of this.replace) swap.to = uiLib.clip(swap.to, TextSwap.TO_CHARS);
    h.filterInPlace(this.reactions, (item) => item.usable());
    h.truncate(this.reactions, ReactionChip.MAX);
    if (this.isEmpty()) {
      return undefined;
    } else {
      return drawingFields(this);
    }
  }
}
export class ReactionChip {
  toJSON() {
    const result: Partial<this> = {
      ...this,
    };
    if (!this.avatars.length) delete result.avatars;
    if (!this.text.length) delete result.text;
    if (!this.tooltip.length) delete result.tooltip;
    return result;
  }
  key = "";
  avatars: string[] = [];
  text = "";
  tooltip = "";
  static MAX = 20;
  static AVATARS = 8;
  static TEXT_CHARS = 24;
  static create(key: string) {
    return Object.assign(new ReactionChip(), {
      key,
    });
  }
  withAvatar(address: string) {
    const url = address.trim();
    if (
      this.avatars.length < ReactionChip.AVATARS &&
      (url.startsWith("https://cdn.discordapp.com/") ||
        url.startsWith("https://media.discordapp.net/") ||
        url.startsWith("emoji:"))
    ) {
      this.avatars.push(url);
    }
    return this;
  }
  withText(text: string) {
    this.text = uiLib.clip(text.trim(), ReactionChip.TEXT_CHARS);
    return this;
  }
  withTooltip(tooltip: string) {
    this.tooltip = (h.lines(tooltip)[0] ?? "").trim();
    return this;
  }
  usable() {
    return !!this.key.length && !(!this.avatars.length && !this.text.length);
  }
}
export class TextSwap {
  from = "";
  to = "";
  static MAX = 32;
  static FROM_CHARS = 500;
  static TO_CHARS = 4_000;
  static create(from: string, to: string) {
    return Object.assign(new TextSwap(), {
      from,
      to,
    });
  }
  usable() {
    return !!this.from.length && Array.from(this.from).length <= TextSwap.FROM_CHARS;
  }
}
export class ProfileOpen {
  person = "";
  server?: string;
  large = false;
  beside_dm = false;
  static of(event: Event) {
    if (event.kind !== "profile_open") return;
    const data = event.payload;
    if (!("person" in data) || !data.person) return;
    return Object.assign(new ProfileOpen(), {
      person: data.person,
      server: data.server || undefined,
      large: data.large === true,
      beside_dm: data.beside_dm === true,
    });
  }
}
