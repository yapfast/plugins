import { post, register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_str as asString,
  equal,
  failed,
  get as getField,
  has as hasField,
  http_HttpRequest_get as httpGet,
  is_empty as isEmpty,
  json,
  parse as parseInteger,
  split as splitText,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { Host, httpBodyText, integerSetting } from "../../kit/host";
import { url_encode as urlEncode } from "../../kit/text";
import * as ui from "../../kit/ui";
export const TENOR_KEY = "3Z0688EVWYKH";
export const GIPHY_KEY = "Gc7131jiJuvI7IdN0HZ1D7nh0ow5BU6g";

/** Tenor's `locale` as Vencord sends it: the app's, `-` for `_`, lower case. */
export function tenorLocale(locale: string) {
  return locale.replaceAll("-", "_").toLowerCase();
}

/** Giphy's `lang` as Vencord sends it: two letters, or `zh-CN` / `zh-TW`. */
export function giphyLang(locale: string) {
  const nextLocale = locale.toLowerCase();
  if (nextLocale.startsWith("zh"))
    return nextLocale.includes("tw") || nextLocale.includes("hant") ? "zh-TW" : "zh-CN";
  return splitText(nextLocale, ["-", "_"]).next() ?? "en";
}

/** The search address (Vencord's: Tenor's v1 API and Giphy's v1 API with the keys above; no query asks for what is trending). */
export function searchUrl(provider: string, query: string, count: number, rating: string, locale: string) {
  const nextQuery = urlEncode(query.trim());
  if (provider === "giphy") {
    const base = nextQuery.length === 0 ? "trending" : "search";
    const queryString = nextQuery.length === 0 ? "" : `&q=${nextQuery}`;
    const nextRating = rating === "any" ? "" : `&rating=${rating}`;
    return `https://api.giphy.com/v1/gifs/${base}?api_key=${GIPHY_KEY}&lang=${giphyLang(locale)}${queryString}&limit=${count}${nextRating}`;
  } else {
    let filter;
    if (rating === "g") {
      filter = "&contentfilter=high";
    } else if (rating === "pg") {
      filter = "&contentfilter=medium";
    } else if (rating === "pg-13") {
      filter = "&contentfilter=low";
    } else if (rating === "r") {
      filter = "&contentfilter=off";
    } else {
      filter = "";
    }
    const [base, q] = nextQuery.length === 0 ? ["trending", ""] : ["search", `&q=${nextQuery}`];
    return `https://api.tenor.com/v1/${base}?key=${TENOR_KEY}&locale=${tenorLocale(locale)}${q}&limit=${count}${filter}`;
  }
}

/** Tenor's `registershare`, which the original asks when a GIF is picked. */
export function shareUrl(id: string, query: string, locale: string) {
  return `https://api.tenor.com/v1/registershare?key=${TENOR_KEY}&locale=${tenorLocale(locale)}&id=${urlEncode(id)}&q=${urlEncode(query.trim())}`;
}

/** The GIFs in an answer. */
type Gif = {
  id: string;
  title: string;
  preview: string;
  link: string;
};

export function parse(provider: string, text: string) {
  const value = json(text);
  const giphy = provider === "giphy";
  const items = giphy ? value?.data : value?.results;
  const gifs: Gif[] = [];
  if (!Array.isArray(items)) return gifs;
  for (const gif of items) {
    const images = gif?.images;
    const media = gif?.media?.[0];
    const preview = giphy
      ? (asString(images?.fixed_height_small_still?.url) ??
        asString(images?.fixed_height_still?.url) ??
        asString(images?.fixed_height_small?.url) ??
        asString(images?.original?.url))
      : ((asString(media?.tinygif?.preview) || undefined) ??
        asString(media?.tinygif?.url) ??
        asString(media?.gif?.url));
    const link = giphy ? gif?.url : gif?.itemurl;
    if (typeof link !== "string" || preview == null) continue;
    const title = asString(gif.title) || (giphy ? "" : (asString(gif.h1_title) ?? ""));
    gifs.push({
      id: asString(gif.id) ?? "",
      title,
      preview,
      link,
    });
  }
  return gifs;
}

export function merge(each: [string, Gif[]][]) {
  each.sort(([a], [b]) => Number(b === "tenor") - Number(a === "tenor"));
  const result: Gif[] = [];
  const longest = Math.max(0, ...each.map(([, gifs]) => gifs.length));
  for (let index = 0; index < longest; index++) {
    for (const [, gifs] of each) if (gifs[index]) result.push(gifs[index]);
  }
  return result;
}

const host = new Host();
let currentRoom = "";
let currentQuery = "";
let results: Gif[] = [];
/** Equicord's several providers: each one's GIFs while both are asked. */
let currentEach: [string, Gif[]][] = [];
let waiting = 0;
let loading = false;
let currentError = "";
/** The provider chosen in the tab, over the setting. */
let chosen: string | undefined;
let started = false;
/** The app's language, asked once. */
let currentLocale = "";

function onProvider() {
  return chosen ?? host.string("provider");
}
/** The providers a search asks: the chosen one, and with Equicord's "several providers" switch both Tenor and Giphy. */
function onProviders() {
  const provider = onProvider();
  if (provider !== "klipy" && host.boolean("both")) return ["tenor", "giphy"];
  return [provider];
}

function draw() {
  const PROVIDERS = ["Tenor", "Giphy", "Klipy"];
  const provider = onProvider();
  let shown;
  const mode = asString(provider);
  if (mode === "giphy") {
    shown = PROVIDERS[1];
  } else if (mode === "klipy") {
    shown = PROVIDERS[2];
  } else {
    shown = PROVIDERS[0];
  }
  const searching = onProviders().length > 1 ? "Search Tenor and Giphy" : `Search ${shown}`;
  const rows = [
    ui.row([
      ui.input("q", searching, currentQuery),
      ui.icon_button("search", "search", "Search"),
      ui.tip(ui.dropdown("provider", "", PROVIDERS, shown), "Provider"),
    ]),
  ];
  if (provider === "klipy") {
    rows.push(
      ui.row([
        ui.empty_state(
          "gif",
          "Klipy is Discord's own GIF search",
          "Yapfast's own GIF tab searches it. Pick Tenor or Giphy above to search here.",
        ),
      ]),
    );
    ui.set_slot("picker.tab", ui.tree(rows));
    return;
  }
  if (loading) {
    rows.push(ui.row([ui.spinner("Looking for GIFs")]));
  } else if (currentError.length !== 0) {
    rows.push(ui.row([ui.empty_state("search", currentError, "")]));
  } else if (results.length === 0 && started) {
    rows.push(ui.row([ui.empty_state("gif", "No GIFs found", "Try other words.")]));
  }
  const cells = [...results.entries()].slice(0, 24).map(([i, gif]) => {
    const cell = ui.image(gif.preview, gif.title);
    cell.id = `g${i}`;
    return ui.tip(cell, gif.title);
  });
  if (cells.length !== 0) {
    rows.push(ui.row([ui.grid(2, cells)]));
  }
  ui.set_slot("picker.tab", ui.tree(rows));
}

function search() {
  const providers = onProviders();
  if (equal(providers, ["klipy"])) {
    results = [];
    draw();
    return;
  }
  const count = Math.trunc(Math.min(24, Math.max(3, integerSetting(host, "count"))));
  const eachCount = providers.length > 1 ? Math.ceil(count / providers.length) : count;
  if (currentLocale.length === 0) {
    const entry = host.ask("app.locale", {}, "locale");
    if (entry != null && hasField(entry, "ok")) {
      const app = entry.ok;
      currentLocale = asString(getField(app, "locale")) ?? "en-US";
    }
  }
  const rating = host.string("rating");
  const urls = providers.map((provider) => [
    provider,
    searchUrl(provider, currentQuery, eachCount, rating, currentLocale),
  ]);
  currentError = "";
  loading = true;
  started = true;
  currentEach = [];
  waiting = urls.length;
  for (const [provider, url] of urls) {
    const tag = `gifs:${provider}`;
    const answer = host.ask("http.fetch", httpGet(url), tag);
    if (answer != null) {
      handleReply(tag, answer);
    }
  }
  if (loading) {
    draw();
  }
}

function handleReply(tag: string, answer: Answer) {
  const provider = stripPrefix(tag, "gifs:");
  if (provider == null) return;
  if (waiting > 1) {
    waiting -= 1;
    const body = httpBodyText(answer);
    if (!failed(body) && body[0] === 200) {
      const text = body[1];
      currentEach.push([provider, parse(provider, text)]);
    }
    return;
  }
  waiting = 0;
  loading = false;
  if (currentEach.length !== 0) {
    const body = httpBodyText(answer);
    if (!failed(body) && body[0] === 200) {
      const text = body[1];
      currentEach.push([provider, parse(provider, text)]);
    }
    results = merge(currentEach);
    currentEach = [];
    draw();
    return;
  }
  const response = httpBodyText(answer);
  if (!failed(response) && response[0] === 200) {
    const text = response[1];
    results = parse(provider, text);
  } else if (!failed(response) && (response[0] === 401 || response[0] === 403)) {
    results = [];
    currentError = "Couldn't search: the provider refused the request";
  } else if (!failed(response)) {
    const status = response[0];
    results = [];
    currentError = `Couldn't search: the provider answered ${status}`;
  } else if (failed(response)) {
    const why = response.failure;
    results = [];
    currentError = `Couldn't search: ${why}`;
  }
  draw();
}
/** The page: Vencord's Provider first, then the keys and the picker. */
function page() {
  const form = (keys: string[]) => ui.row([ui.settings_form(keys)]);
  const rows = ui.group("Provider", [form(["provider", "both"])]);
  rows.push(...ui.group("Picker", [form(["when_picked", "count", "rating"])]));
  ui.set_slot("settings.page", ui.tree(rows));
}

function pick(index: number, room: string) {
  const gif = results[index];
  if (gif == null) return;
  const nextRoom = room.length === 0 ? currentRoom : room;
  if (host.string("when_picked") === "insert") {
    post("composer.insert", {
      room: nextRoom,
      text: `${gif.link} `,
    });
  } else {
    post("messages.send", {
      room: nextRoom,
      body: gif.link,
    });
  }
  if (gif.link.includes("tenor.com") && !isEmpty(gif.id)) {
    host.ask("http.fetch", httpGet(shareUrl(gif.id, currentQuery, currentLocale)), "share");
  }
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  if (answers.touched()) {
    draw();
    page();
  }
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
}

function handleEvent(event: Event) {
  if (event?.kind === "room_selected") {
    currentRoom = event.room ?? "";
  }
}

register({
  activate() {
    host.load(manifest);
    draw();
    page();
  },
  input(input: Input) {
    if (input.kind !== "widget") return;
    const slot = input.slot;
    const id = input.id;
    const value = input.value;
    const subject = input.subject;
    if (slot === "settings.page" && id === "#opened") {
      page();
    }
    if (slot !== "picker.tab") return;
    if (id === "q") {
      currentQuery = value;
    } else if (id === "provider") {
      chosen = value.toLowerCase();
      results = [];
      search();
    } else if (id === "search") {
      search();
    } else {
      const index = parseInteger(stripPrefix(id, "g"));
      if (index != null) {
        pick(index, subject);
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
