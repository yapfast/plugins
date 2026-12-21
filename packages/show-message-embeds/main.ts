import { register, type Answer, type Batch, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  split as splitText,
  contains,
  is_ascii_digit as isAsciiDigit,
  parse as parseInteger,
  strip_prefix as stripPrefix,
  split_once as splitOnce,
  is_empty as isEmpty,
  equal,
  and_then as andThen,
  get as getField,
  clone,
  insert,
  remove as removeEntry,
  retain,
  failed,
  clamp,
  hydrate,
} from "../../kit/helpers";
import { Host, integerSetting } from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import { Embed, unfurl_answer, words_of as wordsOf } from "../../kit/message";
import { discord_id as discordId } from "../../kit/text";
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
  return discordId(id) ?? id;
}

/** The web links in a message's text, in order, each once. `<link>` (an embed the author turned off) counts: showing it is the point. */
export function links(body: string) {
  const links = new Set<string>();
  for (const word of body.split(/\s+/u)) {
    const http = word.indexOf("http://");
    const start = http >= 0 ? http : word.indexOf("https://");
    if (start < 0) continue;
    let link = word
      .slice(start)
      .split(">", 1)[0]
      .replace(/[.,;!?"']+$/, "");
    if (link.endsWith(")") && !link.includes("(")) link = link.slice(0, -1);
    if (link.length > "https://x".length && link.length <= 2048) links.add(link);
  }
  return [...links];
}
export function isId(word: string) {
  return /^[a-zA-Z0-9_-]{11}$/.test(word);
}

/** Seconds of a YouTube `t`/`start` value: `1h2m3s`, `90s` or `90`; none when it is anything else. */
export function startSeconds(value: string) {
  let total = 0;
  let number = "";
  for (const c of Array.from(value)) {
    if (isAsciiDigit(c)) {
      number += c;
      continue;
    }
    const n = parseInteger(number);
    if (n == null) return 0;
    number = "";
    total += n * (c === "h" ? 3600 : c === "m" ? 60 : c === "s" ? 1 : 0);
  }
  if (number.length === 0) return total;
  return total + (parseInteger(number) ?? 0);
}

export function queryValue(query: string, name: string) {
  const prefix = name + "=";
  return query
    .split("&")
    .find((pair) => pair.startsWith(prefix))
    ?.slice(prefix.length);
}

export function normalise(url: string) {
  const parts = splitOnce(url, "://");
  if (parts == null) return url;
  const [scheme, rest] = parts;
  const [hostPath, query] = splitOnce(rest, "?") ?? [rest, ""];
  const nextQuery = query.split("#", 1)[0];
  const [host, path] = splitOnce(hostPath, "/") ?? [hostPath, ""];
  const bare = host.replace(/^(www|m)\./, "");
  if (bare === "youtu.be" || bare === "youtube.com") {
    const [first, second] = path.split("#", 1)[0].split("/");
    let id: string | undefined;
    if (bare === "youtu.be") id = first;
    else if (["embed", "v", "shorts"].includes(first)) id = second;
    else if (first === "watch") id = queryValue(nextQuery, "v");
    const match = id?.slice(0, 11);
    if (!match || !isId(match)) return url;
    const start = startSeconds(queryValue(nextQuery, "start") ?? queryValue(nextQuery, "t") ?? "");
    const tail = start > 0 ? `&start=${start}` : "";
    return `https://www.youtube.com/watch?v=${match}${tail}`;
  } else if (bare === "x.com") {
    const tail = hostPath.slice(host.length);
    const querySuffix = isEmpty(nextQuery) ? "" : `?${nextQuery}`;
    return `${scheme}://${host.slice(0, host.length - bare.length)}twitter.com${tail}${querySuffix}`;
  } else if (bare === "tiktok.com" && (equal(host, bare) || host === `www.${bare}`)) {
    if (queryValue(nextQuery, "enable_tiktok_webview") != null) return url;
    const base = splitText(url, "?").next() ?? url;
    if (isEmpty(nextQuery)) return `${base}?enable_tiktok_webview=true`;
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
  return andThen(stripPrefix(url, "https://"), (rest) => splitText(rest, ["/", "?", "#"]).next()) ?? "";
}

/** An embed's picture (or its video's still) as an address Yapfast may draw. */
export function picture(embed: { image?: unknown; thumbnail?: unknown; video?: unknown }) {
  for (const media of [embed.image, embed.thumbnail, embed.video]) {
    if (!media || typeof media !== "object") continue;
    for (const key of ["proxy_url", "url"]) {
      const src = getField(media, key);
      if (typeof src === "string" && PICTURE_HOSTS.includes(hostOf(src))) return src;
    }
  }
}

/** One embed as Yapfast's own embed card: provider, author, title, words, picture, footer. */
export function card(embed: any, pictures: boolean) {
  const cells = [];
  const site = Embed.prototype.providerName.call(embed);
  if (!isEmpty(site)) {
    cells.push(uiLib.row([uiLib.small(uiLib.muted(site))]));
  }
  const author = Embed.prototype.authorName.call(embed);
  if (!isEmpty(author)) {
    cells.push(uiLib.row([uiLib.small(uiLib.text(author))]));
  }
  if (!isEmpty(embed.title)) {
    cells.push(uiLib.row([uiLib.embed_title(uiLib.clip(embed.title, 256))]));
  }
  if (!isEmpty(embed.description)) {
    cells.push(uiLib.row([uiLib.text(uiLib.clip(embed.description, 600))]));
  }
  const src = pictures ? picture(embed) : undefined;
  if (src != null) {
    cells.push(uiLib.row([uiLib.image(src, isEmpty(embed.title) ? embed.url : embed.title)]));
  }
  const footer = wordsOf(embed.footer);
  if (!isEmpty(footer)) {
    cells.push(uiLib.row([uiLib.small(uiLib.muted(footer))]));
  }
  if (cells.length === 0) {
    cells.push(uiLib.row([uiLib.muted(embed.url)]));
  }
  return uiLib.embed(
    Embed.prototype.colourCode.call(embed) ?? "",
    cells.flatMap((row) => row.cells?.slice(0, 1) ?? []),
  );
}
const currentHost = new Host();

/** Embeds shown by message (its digits), in the order of the links. */
const currentShown: Record<string, any[]> = Object.create(null);
const order: string[] = [];

/** Messages whose own embeds are hidden for this person. */
const currentHidden: string[] = [];

/** The links each unfurl asked about, by message. */
const asked: Record<string, string[]> = Object.create(null);

function say(words: string) {
  if (currentHost.boolean("failure_toast")) {
    uiLib.toast(words);
  }
}

function keep(id: string, embeds: any[]) {
  if (insert(currentShown, id, embeds) == null) {
    order.push(id);
    while (order.length > KEPT) {
      const old = order.shift();
      if (old != null) {
        removeEntry(currentShown, old);
      }
    }
  }
}

/** Show embed was chosen on a message: read it, then ask for its links. */
function show(target: string, room: string | undefined) {
  if (room == null) return;
  const id = key(target);
  removeEntry(currentHidden, id);
  ask(
    "messages.get",
    {
      room,
      message: target,
    },
    `get:${id}`,
  );
  redecorate();
}

function remove(target: string, room: string | undefined) {
  const id = key(target);
  const hadShown = removeEntry(currentShown, id) != null;
  retain(order, (known) => known !== id);
  insert(currentHidden, id);
  const nextRoom = !hadShown ? room : undefined;
  if (nextRoom != null) {
    ask(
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

function ask(method: string, payload: Json, tag: string) {
  const answer = currentHost.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}

function handleReply(tag: string, answer: Answer) {
  const id = stripPrefix(tag, "rm:");
  if (id != null) {
    if (!(answer !== "unsupported" && "ok" in answer)) return;
    const value = answer.ok;
    if (failed(value)) return;
    const message = value;
    if (isEmpty(getField(message, "embeds"))) {
      removeEntry(currentHidden, id);
      say("This message has no embeds");
      redecorate();
    }
  } else {
    const id = stripPrefix(tag, "get:");
    if (id != null) {
      if (!(answer !== "unsupported" && "ok" in answer)) {
        say("Failed to get embed");
        return;
      }
      const value = answer.ok;
      if (failed(value)) {
        say("Failed to get embed");
        return;
      }
      const message = value;
      const embeds: string[] = [];
      for (const embed of getField(message, "embeds") ?? []) {
        if (typeof embed?.url === "string") embeds.push(embed.url);
      }
      const text = isEmpty(getField(message, "body_raw"))
        ? getField(message, "body")
        : getField(message, "body_raw");
      const most = Math.trunc(clamp(integerSetting(currentHost, "max_links"), 1, 10));
      const wanted = withoutEmbed(text, embeds).slice(0, most);
      if (wanted.length === 0) {
        say(links(text).length === 0 ? "No links in this message" : "Every link already has an embed");
        return;
      }
      insert(asked, id, clone(wanted));
      ask(
        "discord.unfurl",
        {
          urls: wanted,
        },
        `unfurl:${id}`,
      );
    } else {
      const id = stripPrefix(tag, "unfurl:");
      if (id != null) {
        const wanted = removeEntry(asked, id) ?? "";
        const unfurlAnswer = unfurl_answer(answer);
        if (unfurlAnswer == null) {
          say("Failed to get embed");
          return;
        }
        const nextLinks = unfurlAnswer.links ?? [];
        const other = unfurlAnswer.other;
        const found: Embed[] = [];
        for (const url of wanted) {
          const link = nextLinks.find((link: { url: string }) => link.url === url);
          if (link?.embeds) found.push(...link.embeds);
        }
        if (other != null) found.push(...other);
        if (isEmpty(found)) {
          say("No embeds found");
          return;
        }
        keep(id, found);
        redecorate();
      }
    }
  }
}

function decorate(request: DecorateRequest) {
  const id = key(request.message);
  const hidden = contains(currentHidden, id);
  const shown = getField(currentShown, id);
  if (!hidden && shown == null) return;
  const pictures = currentHost.boolean("pictures");
  const answer = Object.assign(new Decoration(), {
    hide_embeds: hidden,
  });
  if (shown != null) {
    answer.tree = uiLib.tree(shown.map((embed: Embed) => card(embed, pictures)));
  }
  return answer.intoAnswer();
}

function handleResults(ctx: Batch) {
  const answers = currentHost.absorb(ctx);
  if (answers.touched()) {
    redecorate();
  }
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
}

register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    currentHost.load(manifest);
    currentHost.read_all();
  },
  input(input: Input) {
    if (input.kind !== "menu") return;
    if (input.action === "sme-show") show(input.target, input.room);
    if (input.action === "sme-remove") remove(input.target, input.room);
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
