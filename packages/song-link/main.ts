import { register, type Batch, type Command, type Row, post } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  is_ascii_uppercase as isAsciiUppercase,
  split as splitText,
  is_whitespace as isWhitespace,
  trim_matches as trimMatches,
  len as lengthOf,
  contains,
  requireValue,
  ok as success,
  json,
  as_object as asObject,
  as_str as asString,
  items,
  propagate,
  insert,
  remove,
  map as mapValue,
  get as getField,
  clone,
  http_HttpRequest_get as httpGet,
  strip_prefix as stripPrefix,
  failed,
  log_warn as logWarn,
  contains_key as hasKey,
  is_some_and as matchesValue,
  as_array as asArray,
  is_empty as isEmpty,
  hydrate,
  and_then as andThen,
} from "../../kit/helpers";
import { Host, appNowMs, getStored, httpBodyText, putStored } from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import { url_encode as urlEncode } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const KEPT = 150;
export const SERVICES = [
  ["spotify", "Spotify"],
  ["appleMusic", "Apple Music"],
  ["itunes", "iTunes"],
  ["youtubeMusic", "YouTube Music"],
  ["youtube", "YouTube"],
  ["tidal", "Tidal"],
  ["deezer", "Deezer"],
  ["soundcloud", "SoundCloud"],
  ["amazonMusic", "Amazon Music"],
  ["pandora", "Pandora"],
  ["bandcamp", "Bandcamp"],
  ["audius", "Audius"],
  ["google", "Google"],
  ["googleStore", "Google Music"],
  ["amazonStore", "Amazon Store"],
  ["napster", "Napster"],
  ["yandex", "Yandex"],
  ["spinrilla", "Spinrilla"],
  ["audiomack", "Audiomack"],
  ["anghami", "Anghami"],
  ["boomplay", "Boomplay"],
];
export const NATIVE = ["spotify", "itunes", "appleMusic"];

/** The setting that shows a service's button: `show_` and song.link's key in snake case (`appleMusic` -> `show_apple_music`), since Yapfast's setting keys are lowercase letters, digits and `_`. */
export function setting(key: string) {
  return withPrefix("show_", key);
}

/** A service's own "Open in desktop app" setting (`native_apple_music`). */
export function nativeSetting(key: string) {
  return withPrefix("native_", key);
}

export function withPrefix(prefix: string, key: string) {
  let out = prefix;
  for (const c of Array.from(key)) {
    if (isAsciiUppercase(c)) {
      out += "_";
    }
    out += c.toLowerCase();
  }
  return out;
}

/** The music links in a message the plugin decorates: Spotify tracks, Apple Music albums, YouTube Music videos and Tidal tracks. */
export function musicLinks(body: string) {
  const out = [];
  for (const word of splitText(body, (c: string) => isWhitespace(c) || c === "<" || c === ">" || c === "|")) {
    const nextWord = trimMatches(word, (c: string) => c === "(" || c === ")");
    const spotify =
      (nextWord.startsWith("https://open.spotify.com/track/") ||
        nextWord.startsWith("https://play.spotify.com/track/")) &&
      lengthOf(nextWord) > 32;
    const apple =
      (nextWord.startsWith("https://music.apple.com/") || nextWord.startsWith("https://itunes.apple.com/")) &&
      contains(nextWord, "/album/");
    const ytm = nextWord.startsWith("https://music.youtube.com/watch?v=");
    const tidal =
      nextWord.startsWith("https://tidal.com/track/") ||
      nextWord.startsWith("https://listen.tidal.com/track/");
    if ((spotify || apple || ytm || tidal) && !contains(out, nextWord)) {
      out.push(nextWord);
    }
  }
  return out;
}

/** What song.link answered. */
export function parse(text: string) {
  try {
    const value = requireValue(success(json(text)));
    const platforms = requireValue(asObject(value?.linksByPlatform));
    const found = new Found();
    const entities = asObject(value?.entitiesByUniqueId);
    if (entities) {
      const key = Object.keys(entities).find((key) => !key.includes("YOUTUBE"));
      const entity = key == null ? undefined : entities[key];
      if (entity) {
        found.title = asString(entity?.title) ?? "";
        found.artist = asString(entity?.artistName) ?? "";
      }
    }
    for (const [key, data] of items(platforms)) {
      const url = asString(data?.url);
      if (url != null) {
        found.links.push([key, url, asString(data?.nativeAppUriDesktop) ?? ""]);
      }
    }
    return found.links.length !== 0 ? found : undefined;
  } catch (error) {
    return propagate(error);
  }
}

export function serviceName(key: string) {
  return (
    SERVICES.find((item) => {
      const k = item[0];
      return k === key;
    })?.[1] ?? key
  );
}

export class Found {
  title = "";
  artist = "";

  /** (service key, address, the desktop app's address). */
  links: [string, string, string][] = [];
}
const host = new Host();
const cache: Record<string, Found> = Object.create(null);
const order: string[] = [];
let loaded = false;
const asked: string[] = [];

/** The track each decorated message shows. */
const shown: Record<string, string> = Object.create(null);

/** Lookups the /songlink command is waiting on, with its room. */
const waiting: string[] = [];
let dialogFor = "";
let blockedUntil = 0;

function load() {
  if (!loaded) {
    const saved = getStored(host, "cache") ?? [];
    for (const [url, found] of items(saved)) {
      order.push(url);
      insert(cache, url, found);
    }
    loaded = true;
  }
}

function remember(url: string, found: Found) {
  if (insert(cache, url, found) == null) {
    order.push(url);
    while (order.length > KEPT) {
      const old = remove(order, 0);
      remove(cache, old);
    }
  }
  const all = order
    .map((u) => mapValue(getField(cache, u), (f) => [u, clone(f)]))
    .filter((value) => value != null);
  putStored(host, "cache", all);
}

function lookup(url: string) {
  if (asked.includes(url) || appNowMs() < blockedUntil) return;
  insert(asked, url);
  const country = host.string("country");
  const nextCountry = country.length === 2 ? country.toUpperCase() : "US";
  const request = httpGet(
    `https://api.song.link/v1-alpha.1/links?url=${urlEncode(url)}&userCountry=${nextCountry}`,
  );
  const answer = host.ask("http.fetch", request, `link:${url}`);
  if (answer != null) {
    handleReply(`link:${url}`, answer);
  }
}

function handleReply(tag: string, answer: any) {
  const url = stripPrefix(tag, "link:");
  if (url == null) return;
  const response = httpBodyText(answer);
  if (!failed(response) && response[0] === 200) {
    const text = response[1];
    const found = parse(text);
    if (found != null) {
      remember(url, found);
    }
  } else if (!failed(response) && response[0] === 429) {
    blockedUntil = appNowMs() + 60_000;
    remove(asked, url);
  } else if (!failed(response)) {
    const status = response[0];
    logWarn(`song.link answered ${status} for a link`);
  } else if (failed(response)) {
    const why = response.failure;
    logWarn(`song.link: ${why}`);
  }
  if (remove(waiting, url)) {
    if (hasKey(cache, url)) {
      dialog(url);
    } else if (appNowMs() < blockedUntil) {
      uiLib.notice("Failed to resolve music link: song.link is busy, try again in a minute");
    } else {
      uiLib.notice("No alternative platforms found for this link.");
    }
  }
  redecorate();
}

function visible(found: Found) {
  const out = found.links.filter((item) => {
    const key = item[0];
    return host.boolean(setting(key));
  });
  const order = (key: string) => {
    const index = SERVICES.findIndex(([service]) => service === key);
    return index < 0 ? 99 : index;
  };
  return out.sort(([a], [b]) => order(a) - order(b));
}

/** As the original's card: the song's "Title - Artist" as its heading, then the services as secondary buttons packed in one row. The dialog (`dlg`, /songlink) draws the same card. */
function getCard(found: Found, ids: string) {
  const rows: Row[] = [];
  if (host.boolean("metadata") && found.title.length !== 0) {
    const head = found.artist.length === 0 ? found.title : `${found.title} - ${found.artist}`;
    rows.push(uiLib.row([uiLib.with_icon(uiLib.heading(head), "headphones")]));
  }
  const buttons = visible(found).map((item) => {
    const key = item[0];
    return uiLib.secondary(`${ids}.${key}`, serviceName(key));
  });
  if (buttons.length !== 0) {
    rows.push(uiLib.row(buttons));
  } else if (ids === "dlg") {
    rows.push(uiLib.row([uiLib.text("No alternative platforms found for this link.")]));
  }
  return uiLib.tree(rows);
}

function dialog(url: string) {
  const found = clone(getField(cache, url));
  if (found == null) return;
  dialogFor = url;
  const tree = getCard(found, "dlg");
  uiLib.dialog(tree);
}

function open(found: Found, key: string) {
  const match = found.links.find((item) => {
    const k = item[0];
    return k === key;
  });
  if (match == null) return;
  const web = match[1];
  const native = match[2];
  const schemeOk = matchesValue(splitText(native, ":").next(), (s) =>
    contains(["spotify", "itunes", "music", "tidal", "deezer", "soundcloud", "pandora"], s),
  );
  const app = host.boolean("native") || (NATIVE.includes(key) && host.boolean(nativeSetting(key)));
  const target = app && native.length !== 0 && schemeOk ? native : web;
  post("open.url", {
    url: target,
  });
}

/** The page: Equicord's two lookup settings, then each service with its switches, as its Settings list draws them. */
function page() {
  const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
  const rows = uiLib.group("Lookup", [form(["country", "metadata"])]);
  const services = servicesKeys();
  const keys = services.map(asString);
  rows.push(...uiLib.group("Services", [form(keys)]));
  rows.push(...uiLib.group("Desktop app", [form(["native"])]));
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}

/** The services' settings in the manifest's order (Equicord's). */
function servicesKeys() {
  return (asArray(manifest?.settings) ?? [])
    .map((s) => asString(s?.key))
    .filter((value) => value != null)
    .filter((k) => k.startsWith("show_") || k.startsWith("native_"));
}

function decorate(request: DecorateRequest) {
  try {
    load();
    const [url] = musicLinks(request.body);
    if (!url) return;
    insert(shown, request.message, url);
    const found = clone(getField(cache, url));
    if (found != null) {
      const card = getCard(found, "go");
      if (matchesValue(asArray(card?.rows), isEmpty)) return;
      return Decoration.card(card).intoAnswer();
    } else {
      lookup(url);
      return;
    }
  } catch (error) {
    return propagate(error);
  }
}

function handleResults(ctx: Batch) {
  load();
  for (const [tag, answer] of host.absorb(ctx).replies) {
    handleReply(tag, answer);
  }
}

function handleCommand(command: Command) {
  try {
    load();
    const url = requireValue(command.options.url).trim();
    if (!url.startsWith("https://"))
      return {
        failed: {
          message: "Give it a link that starts with https://",
        },
      };
    if (hasKey(cache, url)) {
      dialog(url);
      return "none";
    }
    remove(asked, url);
    insert(waiting, url);
    blockedUntil = 0;
    lookup(url);
    return {
      notice: {
        text: "This will take a moment…",
      },
    };
  } catch (error) {
    return propagate(error);
  }
}

register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    host.load(manifest);
    host.read_all();
    page();
  },
  input(input: Input) {
    load();
    if (input.kind !== "widget") return;
    const slot = input.slot;
    const id = input.id;
    const subject = input.subject;
    if (slot === "settings.page") {
      if (id === "#opened") {
        page();
      }
      return;
    }
    const dialog = id.startsWith("dlg.");
    if (!dialog && !id.startsWith("go.")) return;
    const key = id.slice(dialog ? 4 : 3);
    const url = dialog ? dialogFor : getField(shown, subject);
    const found = andThen(url, (u) => clone(getField(cache, u)));
    if (found != null) {
      open(found, key);
    }
  },
  command: handleCommand,
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
