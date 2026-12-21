import * as h from "./helpers";
import * as lookLib from "./look";
import * as requestLib from "./request";
export function words_of(field) {
  const value1 = field;
  if (typeof value1 === "string") {
    let words = value1;
    return h.clone(words);
  } else if (h.object(value1)) {
    let object = value1;
    return (
      h.and_then(
        h.otherwise(h.get(object, "name"), () => h.get(object, "text")),
        h.as_str,
      ) ?? ""
    );
  } else {
    return "";
  }
}
export function embeds_of(payload) {
  return h.collect(
    h.filter_map(h.iter(h.as_array(payload?.["embeds"])), (embed) => Object.assign(new Embed(), embed)),
  );
}
export const FLAG_SUPPRESS_EMBEDS = 4;
export const FLAG_SILENT = 4096;
export function flags_of(payload) {
  return h.as_u64(payload?.["flags"]) ?? 0;
}
export function suppress_embeds(room, message, suppress) {
  return requestLib.Request.new_("messages.suppress_embeds", {
    room: room,
    message: message,
    suppress: suppress,
  });
}
export const UNFURL_URLS = 10;
export function unfurl(urls) {
  let urls2 = h.collect(
    h
      .filter(
        h.map(h.iter(urls), (url) => url.trim()),
        (url) => (h.starts_with(url, "https://") || h.starts_with(url, "http://")) && h.len(url) <= 2048,
      )
      .take(UNFURL_URLS),
  );
  return requestLib.Request.new_("discord.unfurl", { urls: urls2 });
}
export function unfurl_answer(answer) {
  return requestLib.answer(answer);
}
export function one() {
  return 1;
}
export function pin(room, message, pinned) {
  return requestLib.Request.new_("messages.pin", { room: room, message: message, pinned: pinned });
}
export function reveal_spoilers(room, message) {
  let payload = { room: room };
  {
    let message4 = message;
    if (message4 != null) {
      payload["message"] = message4;
    }
  }
  return requestLib.Request.new_("messages.reveal_spoilers", payload);
}
export function reaction_users(room, message, emoji) {
  return Object.assign(new ReactionUsers(), {
    room: room,
    message: message,
    emoji: emoji,
    burst: false,
    after: undefined,
    limit: undefined,
  });
}
export function reactors_answer(answer) {
  return requestLib.answer(answer);
}
export class Embed {
  toJSON() {
    const result = { ...this };
    if (h.is_empty(this.kind)) delete result.kind;
    result.type = result.kind;
    delete result.kind;
    if (h.is_empty(this.url)) delete result.url;
    if (h.is_empty(this.title)) delete result.title;
    if (h.is_empty(this.description)) delete result.description;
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
  provider = undefined;
  author = undefined;
  footer = undefined;
  colour = undefined;
  video = undefined;
  image = undefined;
  thumbnail = undefined;
  $provider_name() {
    return words_of(this.provider);
  }
  $author_name() {
    return words_of(this.author);
  }
  $colour_code() {
    const value5 = this.colour;
    if (typeof value5 === "string") {
      let code = value5;
      return lookLib.own_colour(code);
    } else if (typeof value5 === "number") {
      let number = value5;
      return h.map(
        h.filter(h.as_u64(number), (n) => n <= 0xff_ffff),
        (n) => `#${h.format(n, "06x")}`,
      );
    } else {
      return undefined;
    }
  }
}
export class Unfurled {
  url = "";
  embeds = [];
}
export class UnfurlAnswer {
  links = [];
  other = [];
}
export class MessageClick {
  message = "";
  clicks = 0;
  own = false;
  ctrl = false;
  shift = false;
  alt = false;
  meta = false;
  static read(payload) {
    return h.filter(Object.assign(new MessageClick(), payload), (click) => !h.is_empty(click.message));
  }
  $double() {
    return this.clicks >= 2;
  }
  $plain() {
    return !(this.ctrl || this.shift || this.alt || this.meta);
  }
}
export class ReactionUsers {
  toJSON() {
    const result = { ...this };
    if (!this.burst) delete result.burst;
    if (this.after == null) delete result.after;
    if (this.limit == null) delete result.limit;
    return result;
  }
  room = "";
  message = "";
  emoji = "";
  burst = false;
  after = undefined;
  limit = undefined;
  $burst(burst) {
    this.burst = burst;
    return this;
  }
  $after(person) {
    this.after = !h.is_empty(person) ? (() => person)() : undefined;
    return this;
  }
  $limit(most) {
    this.limit = h.clamp(most, 1, 100);
    return this;
  }
  $request() {
    return requestLib.Request.new_("discord.reaction_users", this);
  }
  $ask(host, tag) {
    return this.$request().$ask(host, tag);
  }
}
export class Reactor {
  id = "";
  name = "";
  username = "";
  avatar = "";
}
export class Reaction {
  message = "";
  key = "";
  emoji = "";
  person = "";
  static read(payload) {
    return h.filter(Object.assign(new MessageClick(), payload), (reaction) => !h.is_empty(reaction.message));
  }
}
