import * as h from "./helpers";
import { post } from "./host";
import { own_colour } from "./look";
import * as uiLib from "./ui";
export const TONES = ["normal", "muted", "accent", "success", "warning"];
export function tone_or(tone, fallback) {
  if (h.contains(TONES, tone)) {
    return tone;
  } else {
    return fallback;
  }
}
export function none_if_blank(text, most) {
  let text1 = text.trim();
  return !h.is_empty(text1) ? (() => uiLib.clip(text1, most))() : undefined;
}
export function redecorate() {
  post("ui.redecorate", {});
}
export function redecorate_members() {
  post("ui.redecorate_members", {});
}
export function refresh_identity(person) {
  post("identity.refresh", { person: person });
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
  stickers = [];
  previous_message = "";
  previous_author = "";
  first_of_group = false;
  groupingKnown() {
    return this.first_of_group || !h.is_empty(this.previous_message);
  }
}
export class IdentityRequest {
  person = "";
  server = undefined;
  name = "";
  username = undefined;
  own = false;
}
export class CodeBlockRequest {
  block = "";
  language = undefined;
  text = "";
}
export class MemberRequest {
  server = "";
  room = "";
  member = "";
  name = "";
  own = false;
  bot = false;
  roles = [];
  role_names = [];
  owner = false;
  permissions = undefined;
  permissionBits() {
    const value2 = this.permissions;
    if (typeof value2 === "string") {
      let text = value2;
      return h.parse(text) ?? 0;
    } else if (typeof value2 === "number") {
      let number = value2;
      return h.as_u64(number) ?? 0;
    } else {
      return 0;
    }
  }
}
export class Mark {
  toJSON() {
    const result = { ...this };
    if (this.url == null) delete result.url;
    if (this.tooltip == null) delete result.tooltip;
    if (this.colour == null) delete result.colour;
    if (this.background == null) delete result.background;
    return result;
  }
  text = "";
  style = "";
  url = undefined;
  tooltip = undefined;
  colour = undefined;
  background = undefined;
  static MAX = 16;
  static MAX_CHARS = 200;
  static create(text, style) {
    return Object.assign(new Mark(), { text: text, style: style });
  }
  static link(text, url) {
    return Object.assign(Mark.create(text, "link"), { url: url });
  }
  tip(tooltip) {
    this.tooltip = none_if_blank(tooltip, 280);
    return this;
  }
  static coloured(text, colour) {
    return Mark.create(text, "colour").withColour(colour);
  }
  withColour(colour) {
    this.colour = own_colour(colour);
    return this;
  }
  withBackground(colour) {
    this.background = own_colour(colour);
    return this;
  }
  usable() {
    return !h.equal(this.style, "colour") || this.colour != null || this.background != null;
  }
}
export class AuthorBadge {
  toJSON() {
    const result = { ...this };
    if (this.tooltip == null) delete result.tooltip;
    if (this.colour == null) delete result.colour;
    if (this.text_colour == null) delete result.text_colour;
    if (h.is_empty(this.look)) delete result.look;
    if (h.is_empty(this.icon)) delete result.icon;
    if (h.is_empty(this.images)) delete result.images;
    return result;
  }
  text = "";
  tone = "";
  tooltip = undefined;
  colour = undefined;
  text_colour = undefined;
  look = "";
  icon = "";
  images = [];
  static pictures(images) {
    return Object.assign(new AuthorBadge(), {
      tone: "accent",
      images: h.collect(h.iter(images).take(BadgeImage.MAX)),
    });
  }
  static MAX = 3;
  static MAX_CHARS = 24;
  static create(text, tone) {
    return Object.assign(new AuthorBadge(), {
      text: uiLib.clip(text.trim(), AuthorBadge.MAX_CHARS),
      tone: tone === "danger" ? tone : tone_or(tone, "accent"),
    });
  }
  tip(tooltip) {
    this.tooltip = none_if_blank(tooltip, 280);
    return this;
  }
  withColour(colour) {
    this.colour = own_colour(colour);
    return this;
  }
  textColour(colour) {
    this.text_colour = own_colour(colour);
    return this;
  }
  withLook(look) {
    this.look = h.enumName(look);
    return this;
  }
  withIcon(icon) {
    if (uiLib.is_icon(icon)) {
      this.icon = icon;
    }

    return this;
  }
  static icon_only(icon, tooltip, tone) {
    return uiLib.is_icon(icon)
      ? (() =>
          Object.assign(new AuthorBadge(), {
            text: "",
            tone: tone === "danger" ? tone : tone_or(tone, "accent"),
            icon: icon,
          }).tip(tooltip))()
      : undefined;
  }
  usable() {
    return !h.is_empty(this.text) || !h.is_empty(this.icon) || !h.is_empty(this.images);
  }
}
export class BadgeImage {
  toJSON() {
    const result = { ...this };
    if (h.is_empty(this.tooltip)) delete result.tooltip;
    return result;
  }
  src = "";
  tooltip = "";
  static MAX = 24;
  static create(src, tooltip) {
    return Object.assign(new BadgeImage(), { src: src, tooltip: uiLib.clip(tooltip.trim(), 120) });
  }
}
export class Picture {
  toJSON() {
    const result = { ...this };
    if (h.is_empty(this.text)) delete result.text;
    if (h.is_empty(this.mention)) delete result.mention;
    if (!this.after) delete result.after;
    if (!this.round) delete result.round;
    if (h.is_empty(this.tooltip)) delete result.tooltip;
    return result;
  }
  src = "";
  text = "";
  mention = "";
  after = false;
  round = false;
  tooltip = "";
  static MAX = 16;
  static at_text(src, words) {
    return Object.assign(new Picture(), { src: src, text: words });
  }
  static at_mention(src, person) {
    return Object.assign(new Picture(), { src: src, mention: person });
  }
  withAfter(after) {
    this.after = after;
    return this;
  }
  withRound(round) {
    this.round = round;
    return this;
  }
  tip(tooltip) {
    this.tooltip = none_if_blank(tooltip, 280) ?? "";
    return this;
  }
}
export class Tooltip {
  toJSON() {
    const result = { ...this };
    if (h.is_empty(this.link)) delete result.link;
    if (h.is_empty(this.mention)) delete result.mention;
    return result;
  }
  link = "";
  mention = "";
  text = "";
  static MAX = 16;
  static link(link, text) {
    return Object.assign(new Tooltip(), { link: link, text: uiLib.clip(text.trim(), 280) });
  }
  static mention(person, text) {
    return Object.assign(new Tooltip(), { mention: person, text: uiLib.clip(text.trim(), 280) });
  }
}
export class EmojiSwap {
  toJSON() {
    const result = { ...this };
    if (this.with == null) delete result.with;
    if (this.with_emoji == null) delete result.with_emoji;
    return result;
  }
  emoji = "";
  with = undefined;
  with_emoji = undefined;
  static MAX = 64;
  static hide(emoji) {
    return Object.assign(new EmojiSwap(), { emoji: emoji });
  }
  static text(emoji, with_) {
    return Object.assign(new EmojiSwap(), {
      emoji: emoji,
      with: uiLib.clip(with_, 32),
      with_emoji: undefined,
    });
  }
  static picture(emoji, with_emoji) {
    return Object.assign(new EmojiSwap(), { emoji: emoji, with: undefined, with_emoji: with_emoji });
  }
}
export class Decoration {
  toJSON() {
    const result = { ...this };
    if (this.tree == null) delete result.tree;
    if (this.annotation == null) delete result.annotation;
    if (h.is_empty(this.marks)) delete result.marks;
    if (h.is_empty(this.author)) delete result.author;
    if (h.is_empty(this.pictures)) delete result.pictures;
    if (h.is_empty(this.tooltips)) delete result.tooltips;
    if (h.is_empty(this.emoji)) delete result.emoji;
    if (!this.hide) delete result.hide;
    if (!this.hide_media) delete result.hide_media;
    if (!this.blur_media) delete result.blur_media;
    if (h.is_empty(this.blur_label)) delete result.blur_label;
    if (!this.collapse) delete result.collapse;
    if (!this.hide_embeds) delete result.hide_embeds;
    if (h.is_empty(this.replace)) delete result.replace;
    if (h.is_empty(this.reactions)) delete result.reactions;
    return result;
  }
  /** @type {{rows: import('@yapfast/sdk').Row[]} | undefined} */
  tree = undefined;
  /** @type {{text:string, tone:string, colour?: string} | undefined} */
  annotation = undefined;
  marks = [];
  author = [];
  pictures = [];
  tooltips = [];
  emoji = [];
  hide = false;
  hide_media = false;
  blur_media = false;
  blur_label = "";
  collapse = false;
  hide_embeds = false;
  replace = [];
  reactions = [];
  static BLUR_LABEL_CHARS = 24;
  static blurred(label) {
    return Object.assign(new Decoration(), { blur_media: true, blur_label: label });
  }
  static hidden_with_placeholder() {
    return Object.assign(new Decoration(), { hide: true, collapse: true });
  }
  static annotation(text, tone) {
    return Object.assign(new Decoration(), { annotation: { text: uiLib.clip(text, 280), tone: tone } });
  }
  static annotated(annotation) {
    return Object.assign(new Decoration(), { annotation: annotation.intoValue() });
  }
  annotationColour(colour) {
    {
      let value3;
      let line;
      let code;
      if (
        ((value3 = [this.annotation, own_colour(colour)]), value3[0] != null && value3[1] != null) &&
        ((line = value3[0]), true) &&
        ((code = value3[1]), true)
      ) {
        line["colour"] = code;
      }
    }
    return this;
  }
  static card(tree) {
    return Object.assign(new Decoration(), { tree: tree });
  }
  static author(badges) {
    return Object.assign(new Decoration(), { author: h.collect(h.iter(badges)) });
  }
  isEmpty() {
    return (
      this.tree == null &&
      this.annotation == null &&
      h.is_empty(this.marks) &&
      h.is_empty(this.author) &&
      h.is_empty(this.pictures) &&
      h.is_empty(this.tooltips) &&
      h.is_empty(this.emoji) &&
      !this.hide &&
      !this.hide_media &&
      !this.blur_media &&
      !this.collapse &&
      !this.hide_embeds &&
      h.is_empty(this.replace) &&
      h.is_empty(this.reactions)
    );
  }
  intoAnswer() {
    h.retain(this.marks, (item) => item.usable());
    h.truncate(this.marks, Mark.MAX);
    h.retain(this.author, (item) => item.usable());
    h.truncate(this.author, AuthorBadge.MAX);
    h.truncate(this.pictures, Picture.MAX);
    h.truncate(this.tooltips, Tooltip.MAX);
    h.truncate(this.emoji, EmojiSwap.MAX);
    this.blur_label = (() => {
      if (this.blur_media) {
        return uiLib.clip(this.blur_label.trim(), Decoration.BLUR_LABEL_CHARS);
      } else {
        return "";
      }
    })();
    this.collapse &&= this.hide;
    h.retain(this.replace, (item) => item.usable());
    h.truncate(this.replace, TextSwap.MAX);
    for (const item4 of h.items(this.replace)) {
      let swap = item4;
      swap.to = uiLib.clip(swap.to, TextSwap.TO_CHARS);
    }
    h.retain(this.reactions, (item) => item.usable());
    h.truncate(this.reactions, ReactionChip.MAX);
    if (this.isEmpty()) {
      return undefined;
    } else {
      return h.ok(this);
    }
  }
}
export class ReactionChip {
  toJSON() {
    const result = { ...this };
    if (h.is_empty(this.avatars)) delete result.avatars;
    if (h.is_empty(this.text)) delete result.text;
    if (h.is_empty(this.tooltip)) delete result.tooltip;
    return result;
  }
  key = "";
  avatars = [];
  text = "";
  tooltip = "";
  static MAX = 20;
  static AVATARS = 8;
  static TEXT_CHARS = 24;
  static create(key) {
    return Object.assign(new ReactionChip(), { key: key });
  }
  withAvatar(address) {
    let address5 = address.trim();
    if (
      h.len(this.avatars) < ReactionChip.AVATARS &&
      (h.starts_with(address5, "https://cdn.discordapp.com/") ||
        h.starts_with(address5, "https://media.discordapp.net/") ||
        h.starts_with(address5, "emoji:"))
    ) {
      this.avatars = h.append(this.avatars, address5);
    }

    return this;
  }
  withText(text) {
    this.text = uiLib.clip(text.trim(), ReactionChip.TEXT_CHARS);
    return this;
  }
  withTooltip(tooltip) {
    this.tooltip = (h.lines(tooltip).next() ?? "").trim();
    return this;
  }
  usable() {
    return !h.is_empty(this.key) && !(h.is_empty(this.avatars) && h.is_empty(this.text));
  }
}
export class TextSwap {
  from = "";
  to = "";
  static MAX = 32;
  static FROM_CHARS = 500;
  static TO_CHARS = 4_000;
  static create(from, to) {
    return Object.assign(new TextSwap(), { from: from, to: to });
  }
  usable() {
    return !h.is_empty(this.from) && h.chars(this.from).count() <= TextSwap.FROM_CHARS;
  }
}
export class ProfileOpen {
  person = "";
  server = undefined;
  large = false;
  beside_dm = false;
  static of(event) {
    try {
      if (!h.equal(h.to_string(event.kind), "profile_open")) {
        return undefined;
      }

      let payload = event.payload;
      return Object.assign(new ProfileOpen(), {
        person: h.requireValue(h.filter(h.as_str(payload?.["person"]), (person) => !h.is_empty(person))),
        server: h.map(
          h.filter(h.as_str(payload?.["server"]), (server) => !h.is_empty(server)),
          h.to_owned,
        ),
        large: h.as_bool(payload?.["large"]) ?? false,
        beside_dm: h.as_bool(payload?.["beside_dm"]) ?? false,
      });
    } catch (error) {
      return h.propagate(error);
    }
  }
}
