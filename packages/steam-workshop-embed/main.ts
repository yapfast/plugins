import { register, type Batch, type Json, post } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  readJson,
  isWhitespace,
  asString,
  getField,
  isRecord as isObject,
  asUnsigned,
  asArray,
  replace as replaceText,
  splitLast,
  trimEndMatches,
  clamp,
  httpGet,
  isFailure,
  logWarn,
  clone,
  equal,
  stripPrefix,
  hydrate,
  splitOnce,
  setField,
  addUnique,
  removeValue,
} from "../../kit/helpers";
import { Host, appNowMs, httpBodyText, integerSetting } from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import * as uiLib from "../../kit/ui";
export const HELD = 300;
export const IN_FLIGHT = 6;
export const RETRY_MS = 1_000;
export const PICTURE_HOST = "images.steamusercontent.com";
export const SERVICE_URL = "https://doggybootsy.com/api/v1/plugins/SteamWorkshopEmbedder/%c";

/** The item an address names: a `steamcommunity.com/sharedfiles/filedetails/?id=` page, or (when `steam` is on) a `steam://url/CommunityFilePage/<id>` link. */
export function itemOf(url: string, steam: boolean) {
  const prefix = "steam://url/CommunityFilePage/";
  if (steam && url.startsWith(prefix)) {
    const id = url.slice(prefix.length).split(/[/?#]/, 1)[0];
    return /^\d{1,20}$/.test(id) ? id : undefined;
  }
  if (!url.startsWith("http://") && !url.startsWith("https://")) return;
  const page = /^https?:\/\/([^/]+)\/sharedfiles\/filedetails\/*\?([^#]*)/.exec(url);
  if (!page || !["steamcommunity.com", "www.steamcommunity.com"].includes(page[1].toLowerCase())) return;
  const id = page[2]
    .split("&")
    .find((pair) => pair.startsWith("id="))
    ?.slice(3);
  return id && /^\d{1,20}$/.test(id) ? id : undefined;
}
export function items(body: string, steam: boolean) {
  const out: string[] = [];
  let plain = "";
  let [inline, block] = [false, false];
  const chars = Array.from(body);
  let at = 0;
  while (at < chars.length) {
    if (chars[at] === "`" && chars[at + 1] === "`" && chars[at + 2] === "`" && !inline) {
      block = !block;
      plain += "\n";
      at += 3;
      continue;
    }
    if (chars[at] === "`" && !block) {
      inline = !inline;
      plain += "\n";
      at += 1;
      continue;
    }
    if (!inline && !block) {
      plain += chars[at];
    }
    at += 1;
  }
  const nextText = Array.from(plain);
  let nextAt = 0;
  while (nextAt < nextText.length) {
    const rest = nextText.slice(nextAt, nextAt + 12).join("");
    const web = rest.startsWith("http://") || rest.startsWith("https://");
    const angleSteam = steam && nextText[nextAt] === "<" && rest.slice(1).startsWith("steam://");
    if (!web && !angleSteam) {
      nextAt += 1;
      continue;
    }
    const start = angleSteam ? nextAt + 1 : nextAt;
    const suppressed = web && nextAt > 0 && nextText[nextAt - 1] === "<";
    let end = start;
    while (end < nextText.length && !isWhitespace(nextText[end]) && !"<>()".includes(nextText[end])) {
      end += 1;
    }
    const link = nextText.slice(start, end).join("");
    const id = suppressed ? undefined : itemOf(link, steam);
    if (id != null && !out.includes(id)) out.push(id);
    nextAt = Math.max(end, nextAt + 1);
  }
  return out;
}
export function text(value: Json) {
  return asString(value) ?? "";
}
export function parse(body: Json) {
  const rawEmbed = getField(body, "embed");
  const embed = rawEmbed != null && isObject(rawEmbed) ? rawEmbed : undefined;
  if (embed == null) return;
  const color = asUnsigned(embed?.color);
  const matchedValue3 = color != null && color <= 0xff_ffff ? color : undefined;
  const colour =
    (matchedValue3 == null ? undefined : `#${Number(matchedValue3).toString(16).padStart(6, "0")}`) ?? 0;
  let footer = text(embed?.footer?.text);
  const timestamp = asString(embed?.timestamp);
  const when = timestamp == null ? undefined : timestamp.length >= 10 ? timestamp.slice(0, 10) : undefined;
  if (when != null) {
    footer = footer.length === 0 ? when : `${footer} • ${when}`;
  }
  const fields: [string, string, boolean][] = [];
  for (const field of asArray(embed?.fields) ?? []) {
    const name = text(field?.name),
      value = text(field?.value);
    if (name || value) fields.push([name, value, field?.inline === true]);
    if (fields.length === 25) break;
  }
  const item = Object.assign(new Item(), {
    title: text(embed?.title),
    url: text(embed?.url),
    author: text(embed?.author?.name),
    colour,
    description: text(embed?.description).replaceAll("\r", ""),
    fields,
    picture: asString(embed?.thumbnail?.url) ?? asString(embed?.thumbnail?.proxy_url),
    footer,
  });
  return item.title.length !== 0 || item.description.length !== 0 ? item : undefined;
}
export function clipWords(nextText: string, most: number) {
  if (Array.from(nextText).length <= most) return nextText;
  const cut = Array.from(nextText).slice(0, most).join("");
  const nextCut = splitLast(cut, " ")?.[0] ?? cut;
  return `${trimEndMatches(nextCut, [",", ";", ":", "-", " "])}…`;
}

/** An item's page on Steam's site. */
export function pageUrl(id: string) {
  return `https://steamcommunity.com/sharedfiles/filedetails/?id=${id}`;
}
export class Item {
  title = "";
  url = "";
  author = "";
  colour = "";
  description = "";
  fields: [string, string, boolean][] = [];
  picture: string | undefined = undefined;
  footer = "";
}
const currentHost = new Host();
const currentHeld: Record<string, any> = Object.create(null);
const order: string[] = [];
const asked: string[] = [];
function remember(id: string, held: any) {
  if (setField(currentHeld, id, held) == null) {
    order.push(id);
    while (order.length > HELD) {
      const old = order.shift()!;
      delete currentHeld[old];
    }
  }
}
function ttlMs() {
  return Math.trunc(clamp(integerSetting(currentHost, "cache_minutes"), 1, 1440)) * 60_000;
}

/** Asks the service for an item's embed unless it is fresh, being asked for or lately failed. */
function ask(id: string) {
  const now = appNowMs();
  let fresh;
  const record = getField(currentHeld, id);
  if (record != null && record?.variant === "Item") {
    const at = record.data[1];
    fresh = now < at + ttlMs();
  } else if (record != null && record?.variant === "Failed") {
    const at = record.data;
    fresh = now < at + RETRY_MS;
  } else if (record == null) {
    fresh = false;
  }
  if (fresh || asked.includes(id) || asked.length >= IN_FLIGHT) return;
  addUnique(asked, id);
  let address = currentHost.string("url");
  if (!address.includes("%c")) {
    address = SERVICE_URL;
  }
  const request = httpGet(replaceText(address, "%c", id));
  const answer = currentHost.ask("http.fetch", request, `page:${id}`);
  if (answer != null) {
    arrived(id, answer);
  }
}
function arrived(id: string, answer: any) {
  removeValue(asked, id);
  const now = appNowMs();
  let held;
  const response = httpBodyText(answer);
  if (!isFailure(response) && response[0] === 200) {
    const body = response[1];
    const matchedJson = readJson(body);
    const item = matchedJson == null ? undefined : parse(matchedJson);
    if (item != null) {
      held = {
        variant: "Item",
        data: [item, now],
      };
    } else {
      held = {
        variant: "Failed",
        data: now,
      };
    }
  } else if (!isFailure(response)) {
    const status = response[0];
    logWarn(`The service answered ${status} for an item`);
    held = {
      variant: "Failed",
      data: now,
    };
  } else if (isFailure(response)) {
    const why = response.failure;
    logWarn(`Steam Workshop Embed: ${why}`);
    held = {
      variant: "Failed",
      data: now,
    };
  }
  if (held?.variant === "Failed") {
    const record = getField(currentHeld, id);
    if (record != null && record?.variant === "Item") {
      const old = record.data[0];
      const nextOld = clone(old);
      remember(id, {
        variant: "Item",
        data: [nextOld, Math.max(0, now - ttlMs()) + RETRY_MS],
      });
    } else {
      remember(id, held);
    }
    return;
  }
  remember(id, held);
  redecorate();
}
function card(id: string, item: Item) {
  const settings = currentHost;
  const cells = [];
  if (settings.boolean("show_author") && item.author.length !== 0) {
    cells.push(uiLib.small(uiLib.text(item.author)));
  }
  if (item.title.length !== 0) {
    cells.push(uiLib.link(`web.${id}`, uiLib.clip(item.title, 256)));
  }
  const length = Math.trunc(clamp(integerSetting(settings, "description_length"), 40, 4096));
  if (settings.boolean("description") && item.description.length !== 0) {
    cells.push(uiLib.text(clipWords(item.description, length)));
  }
  if (settings.boolean("show_fields")) {
    const inline: [string, string][] = [];
    for (const [name, value, flag] of item.fields) {
      if (flag) {
        inline.push([name, value]);
        continue;
      }
      flush(cells, inline);
      cells.push(uiLib.small(uiLib.muted(name)));
      cells.push(uiLib.text(value));
    }
    flush(cells, inline);
  }
  const src = settings.boolean("picture")
    ? item.picture != null && equal(stripPrefix(item.picture, "https://")?.split(/[/?]/)[0], PICTURE_HOST)
      ? item.picture
      : undefined
    : undefined;
  if (src != null) {
    cells.push(uiLib.image(src, item.title));
  }
  if (settings.boolean("show_footer") && item.footer.length !== 0) {
    cells.push(uiLib.small(uiLib.muted(item.footer)));
  }
  if (settings.boolean("button_steam")) {
    cells.push(uiLib.endButtons([uiLib.small(uiLib.secondary(`steam.${id}`, "Open in Steam"))]));
  }
  return uiLib.embed(item.colour, cells);
}

/** Inline fields side by side, three to a line as Discord lays them out: names over values. */
function flush(cells: Json[], inline: [string, string][]) {
  for (let i = 0; i < inline.length; i += 3) {
    const line = inline.slice(i, i + 3);
    const names = line.map(([name]) => uiLib.small(uiLib.muted(name)));
    const values = line.map(([, value]) => uiLib.text(value));
    cells.push(uiLib.grid(line.length, [...names, ...values]));
  }
}
function page() {
  const form = (keys: string[]) => uiLib.row([uiLib.settingsForm(keys)]);
  const rows = uiLib.group("Service", [form(["url", "cache_minutes"])]);
  rows.push(...uiLib.group("Which links", [form(["most", "own", "steam_links", "hide_discord"])]));
  const what = ["picture", "description"];
  if (currentHost.boolean("description")) {
    what.push("description_length");
  }
  what.push("show_author", "show_fields", "show_footer", "button_steam");
  rows.push(...uiLib.group("What a card shows", [form(what)]));
  uiLib.setSlot("settings.page", uiLib.tree(rows));
}
function decorate(request: DecorateRequest) {
  if (request.own && !currentHost.boolean("own")) return;
  const nextText = request.body_raw.length === 0 ? request.body : request.body_raw;
  if (!nextText.includes("steam")) return;
  const most = Math.trunc(clamp(integerSetting(currentHost, "most"), 1, 10));
  const ids = items(nextText, currentHost.boolean("steam_links")).slice(0, most);
  const cards = [];
  for (const id of ids) {
    ask(id);
    const record = getField(currentHeld, id);
    if (record != null && record?.variant === "Item") {
      const item = record.data[0];
      cards.push(card(id, item));
    }
  }
  if (cards.length === 0) return;
  return Object.assign(new Decoration(), {
    tree: uiLib.tree(cards),
    hide_embeds: currentHost.boolean("hide_discord"),
  }).toAnswer();
}
function handleResults(ctx: Batch) {
  const answers = currentHost.absorb(ctx);
  if (answers.touched()) {
    redecorate();
    page();
  }
  for (const [tag, answer] of answers.replies) {
    const id = stripPrefix(tag, "page:");
    if (id != null) {
      arrived(id, answer);
    }
  }
}
register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    currentHost.load(manifest);
    currentHost.readAll();
    page();
  },
  input(input: Input) {
    if (input.kind !== "widget") return;
    const slot = input.slot;
    const id = input.id;
    if (slot !== "message") return;
    const parts = splitOnce(id, ".");
    if (parts == null) return;
    const [what, item] = parts;
    if (item.length === 0 || !/^[0-9]*$/.test(item)) return;
    if (what === "web") {
      post("open.url", {
        url: pageUrl(item),
      });
    } else if (what === "steam") {
      post("open.url", {
        url: `steam://url/CommunityFilePage/${item}`,
      });
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
