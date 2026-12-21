import type { Answer, PersonView } from "@yapfast/sdk";
import type { Host } from "./host";
import * as h from "./helpers";
import { ownColour } from "./look";
import { Request, answer as requestAnswer } from "./request";
export function wordsOf(field: unknown) {
  if (typeof field === "string") return field;
  if (!field || typeof field !== "object") return "";
  const value = ("name" in field ? field.name : null) ?? ("text" in field ? field.text : null);
  return typeof value === "string" ? value : "";
}
export const FLAG_SUPPRESS_EMBEDS = 4;
// The parent groups embeds by requested URL and also returns unmatched embeds.
type Unfurled = {
  links?: {
    url: string;
    embeds?: Embed[];
  }[];
  other?: Embed[];
};
export function unfurlAnswer(reply: Answer) {
  const data = requestAnswer(reply);
  if (data && typeof data === "object" && !Array.isArray(data)) return data as Unfurled;
}
export function reactionUsers(room: string, message: string, emoji: string) {
  return Object.assign(new ReactionUsers(), {
    room,
    message,
    emoji,
    burst: false,
    after: undefined,
    limit: undefined,
  });
}
export function reactorsAnswer(answer: Answer): PersonView[] | undefined {
  const data = requestAnswer(answer);
  if (Array.isArray(data)) return data as PersonView[];
}
export class Embed {
  toJSON() {
    const result: Partial<this> & {
      type?: string;
    } = {
      ...this,
    };
    if (!this.kind.length) delete result.kind;
    result.type = result.kind;
    delete result.kind;
    if (!this.url.length) delete result.url;
    if (!this.title.length) delete result.title;
    if (!this.description.length) delete result.description;
    if (!this.provider) delete result.provider;
    if (!this.author) delete result.author;
    if (!this.footer) delete result.footer;
    if (!this.colour) delete result.colour;
    if (!this.video) delete result.video;
    if (!this.image) delete result.image;
    if (!this.thumbnail) delete result.thumbnail;
    return result;
  }
  kind = "";
  url = "";
  title = "";
  description = "";
  provider?: unknown;
  author?: unknown;
  footer?: unknown;
  colour?: number | string;
  video?: unknown;
  image?: unknown;
  thumbnail?: unknown;
  providerName() {
    return wordsOf(this.provider);
  }
  authorName() {
    return wordsOf(this.author);
  }
  colourCode() {
    if (typeof this.colour === "string") return ownColour(this.colour);
    if (this.colour != null && Number.isInteger(this.colour) && this.colour >= 0 && this.colour <= 0xffffff)
      return "#" + this.colour.toString(16).padStart(6, "0");
  }
}
export class MessageClick {
  message = "";
  clicks = 0;
  own = false;
  ctrl = false;
  shift = false;
  alt = false;
  meta = false;
  static read(payload: unknown) {
    const matchedClick = Object.assign(new MessageClick(), payload);
    return matchedClick != null && matchedClick.message.length !== 0 ? matchedClick : undefined;
  }
  double() {
    return this.clicks >= 2;
  }
  plain() {
    return !(this.ctrl || this.shift || this.alt || this.meta);
  }
}
export class ReactionUsers {
  toJSON() {
    const result: Partial<this> = {
      ...this,
    };
    if (!this.burst) delete result.burst;
    return result;
  }
  room = "";
  message = "";
  emoji = "";
  burst = false;
  after?: string;
  limit?: number;
  withBurst(burst: boolean) {
    this.burst = burst;
    return this;
  }
  withAfter(person: string) {
    this.after = person || undefined;
    return this;
  }
  withLimit(most: number) {
    this.limit = h.clamp(most, 1, 100);
    return this;
  }
  request() {
    return Request.create("discord.reaction_users", this);
  }
  ask(host: Host, tag: string) {
    return this.request().ask(host, tag);
  }
}
export class Reaction {
  message = "";
  key = "";
  emoji = "";
  person = "";
  static read(payload: unknown) {
    const matchedReaction = Object.assign(new Reaction(), payload);
    return matchedReaction != null && matchedReaction.message.length !== 0 ? matchedReaction : undefined;
  }
}
