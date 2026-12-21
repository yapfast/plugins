import { register, type Answer, type Batch, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, integerSetting } from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import { Embed, unfurl_answer, words_of } from "../../kit/message";
import { discord_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const KEPT = 200;
export const PICTURE_HOSTS = [
  "cdn.discordapp.com",
  "media.discordapp.net",
  "images-ext-1.discordapp.net",
  "images-ext-2.discordapp.net",
];

/** A message id as kept: its digits, whatever prefix the surface gave it. */
export function key(id: string) {
  return discord_id(id) ?? id;
}

/** The web links in a message's text, in order, each once. `<link>` (an embed the author turned off) counts: showing it is the point. */
export function links(body: string) {
  const out: string[] = [];
  for (const word of h.items(h.split(body, h.is_whitespace))) {
    const otherwiseResult = h.otherwise(h.find(word, "http://"), () => h.find(word, "https://"));
    if (otherwiseResult == null) continue;
    const start = otherwiseResult;
    let link = word.slice(start);
    const end = h.find(link, ">");
    if (end != null) {
      link = link.slice(0, end);
    }
    link = h.trim_end_matches(link, [".", ",", ";", "!", "?", '"', "'"]);
    if (h.ends_with(link, ")") && !h.contains(link, "(")) {
      link = link.slice(0, h.len(link) - 1);
    }
    if (
      h.len(link) > "https://x".length &&
      h.len(link) <= 2048 &&
      !out.some((known) => h.equal(known, link))
    ) {
      out.push(link);
    }
  }
  return out;
}

export function isId(word: string) {
  return (
    word.length === 11 &&
    h.all(
      h.bytes(word),
      (b) => h.is_ascii_alphanumeric(b) || b === "_".charCodeAt(0) || b === "-".charCodeAt(0),
    )
  );
}

/** Seconds of a YouTube `t`/`start` value: `1h2m3s`, `90s` or `90`; none when it is anything else. */
export function startSeconds(value: string) {
  let total = 0;
  let number = "";
  for (const c of h.items(h.chars(value))) {
    if (h.is_ascii_digit(c)) {
      number += c;
      continue;
    }
    const parseResult = h.parse(number);
    if (parseResult == null) return 0;
    const n = parseResult;
    number = h.clear(number);
    total += (() => {
      if (c === "h") return n * 3600;
      if (c === "m") return n * 60;
      if (c === "s") return n;
      return 0;
    })();
  }
  if (number.length === 0) return total;
  return total + (h.parse(number) ?? 0);
}

export function queryValue(query: string, name: string) {
  try {
    return h.find_map(h.split(query, "&"), (pair) => {
      try {
        return h.strip_prefix(h.requireValue(h.strip_prefix(pair, name)), "=");
      } catch (error) {
        return h.propagate(error);
      }
    });
  } catch (error) {
    return h.propagate(error);
  }
}

export function normalise(url: string) {
  const splitOnceResult = h.split_once(url, "://");
  if (splitOnceResult == null) return url;
  const [scheme, rest] = splitOnceResult;
  const mapOrResult = h.map_or(h.split_once(rest, "?"), [rest, ""], (item) => {
    const [a, b] = item;
    return [a, b];
  });
  const [hostPath, query] = mapOrResult;
  const nextQuery = h.split(query, "#").next() ?? "";
  const nextMapOrResult = h.map_or(h.split_once(hostPath, "/"), [hostPath, ""], (item) => {
    const [a, b] = item;
    return [a, b];
  });
  const [host, path] = nextMapOrResult;
  const nextPath = h.split(path, "#").next() ?? "";
  const bare = h.otherwise(h.strip_prefix(host, "www."), () => h.strip_prefix(host, "m.")) ?? host;
  if (bare === "youtu.be" || bare === "youtube.com") {
    const parts = h.split(nextPath, "/");
    let id;
    if (bare === "youtu.be") {
      id = parts.next();
    } else {
      const nextResult = parts.next();
      if (nextResult != null && (nextResult === "embed" || nextResult === "v" || nextResult === "shorts")) {
        id = parts.next();
      } else if (nextResult != null && nextResult === "watch") {
        id = queryValue(nextQuery, "v");
      } else {
        id = undefined;
      }
    }
    const filterResult = h.filter(
      h.map(id, (id18) => h.joinText(h.chars(id18).take(11))),
      (id17) => isId(id17),
    );
    if (filterResult == null) return url;
    const start = h.map_or(
      h.otherwise(queryValue(nextQuery, "start"), () => queryValue(nextQuery, "t")),
      0,
      startSeconds,
    );
    const tail = start > 0 ? `&start=${start}` : "";
    return `https://www.youtube.com/watch?v=${filterResult}${tail}`;
  } else if (bare === "x.com") {
    const tail = h.len(hostPath) > h.len(host) ? hostPath.slice(h.len(host), undefined) : "";
    const query23 = h.is_empty(nextQuery) ? "" : `?${nextQuery}`;
    return `${scheme}://${host.slice(0, h.len(host) - h.len(bare))}twitter.com${tail}${query23}`;
  } else if (bare === "tiktok.com" && (h.equal(host, bare) || h.equal(host, `www.${bare}`))) {
    if (queryValue(nextQuery, "enable_tiktok_webview") != null) return url;
    const base = h.split(url, "?").next() ?? url;
    if (h.is_empty(nextQuery)) return `${base}?enable_tiktok_webview=true`;
    return `${base}?${nextQuery}&enable_tiktok_webview=true`;
  } else {
    return url;
  }
}

/** The links of `body` that no embed of the message has yet. */
export function withoutEmbed(body: string, embeds: string[]) {
  return links(body).filter((link) => {
    const wanted = normalise(link);
    return !embeds.some((url) => url === wanted || url === link);
  });
}

export function hostOf(url: string) {
  return h.and_then(h.strip_prefix(url, "https://"), (rest) => h.split(rest, ["/", "?", "#"]).next()) ?? "";
}

/** An embed's picture (or its video's still) as an address Yapfast may draw. */
export function picture(embed: any) {
  try {
    return h.find_map(h.iter([embed.image, embed.thumbnail, embed.video]), (field) => {
      try {
        return h.find_map(h.iter(["proxy_url", "url"]), (name) => {
          try {
            const src = h.requireValue(h.as_str(h.requireValue(h.get(field, name))));
            return h.contains(PICTURE_HOSTS, hostOf(src)) ? src : undefined;
          } catch (error) {
            return h.propagate(error);
          }
        });
      } catch (error) {
        return h.propagate(error);
      }
    });
  } catch (error) {
    return h.propagate(error);
  }
}

/** One embed as Yapfast's own embed card: provider, author, title, words, picture, footer. */
export function card(embed: any, pictures: boolean) {
  let cells = [];
  const site = Embed.prototype.providerName.call(embed);
  if (!h.is_empty(site)) {
    cells.push(uiLib.row([uiLib.small(uiLib.muted(site))]));
  }
  const author = Embed.prototype.authorName.call(embed);
  if (!h.is_empty(author)) {
    cells.push(uiLib.row([uiLib.small(uiLib.text(author))]));
  }
  if (!h.is_empty(embed.title)) {
    cells.push(uiLib.row([uiLib.embed_title(uiLib.clip(embed.title, 256))]));
  }
  if (!h.is_empty(embed.description)) {
    cells.push(uiLib.row([uiLib.text(uiLib.clip(embed.description, 600))]));
  }
  let entry;
  let src;
  if (pictures && ((entry = picture(embed)), entry != null) && ((src = entry), true)) {
    cells.push(uiLib.row([uiLib.image(src, h.is_empty(embed.title) ? embed.url : embed.title)]));
  }
  const footer = words_of(embed.footer);
  if (!h.is_empty(footer)) {
    cells.push(uiLib.row([uiLib.small(uiLib.muted(footer))]));
  }
  if (cells.length === 0) {
    cells.push(uiLib.row([uiLib.muted(embed.url)]));
  }
  return uiLib.embed(
    Embed.prototype.colourCode.call(embed) ?? "",
    h.map(h.iter(cells), (row) => h.clone(row?.cells?.[0])),
  );
}

export class Show {
  host = new Host();

  /** Embeds shown by message (its digits), in the order of the links. */
  shown: Record<string, any[]> = Object.create(null);
  order: string[] = [];

  /** Messages whose own embeds are hidden for this person. */
  hidden: string[] = [];

  /** The links each unfurl asked about, by message. */
  asked: Record<string, string[]> = Object.create(null);

  say(words: string) {
    if (this.host.boolean("failure_toast")) {
      uiLib.toast(words);
    }
  }

  keep(id: string, embeds: any[]) {
    if (h.insert(this.shown, id, embeds) == null) {
      h.push_back(this.order, id);
      while (this.order.length > KEPT) {
        const old = h.pop_front(this.order);
        if (old != null) {
          h.remove(this.shown, old);
        }
      }
    }
  }

  /** Show embed was chosen on a message: read it, then ask for its links. */
  show(target: string, room: string | undefined) {
    if (room == null) return;
    const id = key(target);
    h.remove(this.hidden, id);
    this.ask(
      "messages.get",
      {
        room,
        message: target,
      },
      `get:${id}`,
    );
    redecorate();
  }

  remove(target: string, room: string | undefined) {
    const id = key(target);
    const hadShown = h.remove(this.shown, id) != null;
    h.retain(this.order, (known) => known !== id);
    h.insert(this.hidden, h.clone(id));
    let entry;
    let nextRoom;
    if (!hadShown && ((entry = room), entry != null) && ((nextRoom = entry), true)) {
      this.ask(
        "messages.get",
        {
          room: nextRoom,
          message: target,
        },
        `rm:${id}`,
      );
    }
    redecorate();
  }

  ask(method: string, payload: Json, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    const id = h.strip_prefix(tag, "rm:");
    if (id != null) {
      if (!h.has(answer, "ok")) return;
      const value = answer.ok;
      if (h.failed(value)) return;
      const message = value;
      if (h.is_empty(h.get(message, "embeds"))) {
        h.remove(this.hidden, id);
        this.say("This message has no embeds");
        redecorate();
      }
    } else {
      const id = h.strip_prefix(tag, "get:");
      if (id != null) {
        if (!h.has(answer, "ok")) {
          this.say("Failed to get embed");
          return;
        }
        const value = answer.ok;
        if (h.failed(value)) {
          this.say("Failed to get embed");
          return;
        }
        const message = value;
        const embeds = h.collect(
          h.filter_map(h.iter(h.get(message, "embeds")), (embed) => h.as_str(embed?.url)),
        );
        const text = h.is_empty(h.get(message, "body_raw"))
          ? h.get(message, "body")
          : h.get(message, "body_raw");
        const most = Math.trunc(h.clamp(integerSetting(this.host, "max_links"), 1, 10));
        const wanted = h.collect(h.iter(withoutEmbed(text, embeds)).take(most));
        if (wanted.length === 0) {
          this.say(links(text).length === 0 ? "No links in this message" : "Every link already has an embed");
          return;
        }
        h.insert(this.asked, h.clone(id), h.clone(wanted));
        this.ask(
          "discord.unfurl",
          {
            urls: wanted,
          },
          `unfurl:${id}`,
        );
      } else {
        const id = h.strip_prefix(tag, "unfurl:");
        if (id != null) {
          const wanted = h.remove(this.asked, id) ?? "";
          const unfurlAnswerResult = unfurl_answer(answer);
          if (unfurlAnswerResult == null) {
            this.say("Failed to get embed");
            return;
          }
          const nextLinks = unfurlAnswerResult.links;
          const other = unfurlAnswerResult.other;
          let found = [];
          for (const item of h.items(wanted)) {
            const url = item;
            const findResult = h.find(h.iter(nextLinks), (link) => h.equal(link.url, url));
            if (findResult != null) {
              const link = findResult;
              found = h.extended(found, h.clone(h.iter(link.embeds)));
            }
          }
          found = h.extended(found, other);
          if (h.is_empty(found)) {
            this.say("No embeds found");
            return;
          }
          this.keep(id, found);
          redecorate();
        }
      }
    }
  }

  decorate(request: DecorateRequest) {
    const id = key(request.message);
    const hidden = h.contains(this.hidden, id);
    const shown = h.get(this.shown, id);
    if (!hidden && shown == null) return;
    const pictures = this.host.boolean("pictures");
    const answer = Object.assign(new Decoration(), {
      hide_embeds: hidden,
    });
    if (shown != null) {
      answer.tree = uiLib.tree(h.map(h.iter(shown), (embed) => card(embed, pictures)));
    }
    return answer.intoAnswer();
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      redecorate();
    }
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleInput(ctx: Input, input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      if (action === "sme-show") {
        this.show(target, ctx.room);
      } else if (action === "sme-remove") {
        this.remove(target, ctx.room);
      }
    }
  }
}

const plugin = new Show();
register({
  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
  },

  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input, input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
