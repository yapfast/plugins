import { register, type Batch, type Command, type Row } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, getStored, httpBodyText, post, putStored } from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import { url_encode } from "../../kit/text";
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
  for (const c of h.items(h.chars(key))) {
    if (h.is_ascii_uppercase(c)) {
      out += "_";
    }
    out += c.toLowerCase();
  }
  return out;
}

/** The music links in a message the plugin decorates: Spotify tracks, Apple Music albums, YouTube Music videos and Tidal tracks. */
export function musicLinks(body: string) {
  let out = [];
  for (const word of h.items(
    h.split(body, (c: string) => h.is_whitespace(c) || c === "<" || c === ">" || c === "|"),
  )) {
    const nextWord = h.trim_matches(word, (c: string) => c === "(" || c === ")");
    const spotify =
      (h.starts_with(nextWord, "https://open.spotify.com/track/") ||
        h.starts_with(nextWord, "https://play.spotify.com/track/")) &&
      h.len(nextWord) > 32;
    const apple =
      (h.starts_with(nextWord, "https://music.apple.com/") ||
        h.starts_with(nextWord, "https://itunes.apple.com/")) &&
      h.contains(nextWord, "/album/");
    const ytm = h.starts_with(nextWord, "https://music.youtube.com/watch?v=");
    const tidal =
      h.starts_with(nextWord, "https://tidal.com/track/") ||
      h.starts_with(nextWord, "https://listen.tidal.com/track/");
    if ((spotify || apple || ytm || tidal) && !h.contains(out, nextWord)) {
      out = h.append(out, nextWord);
    }
  }
  return out;
}

/** What song.link answered. */
export function parse(text: string) {
  try {
    const value = h.requireValue(h.ok(h.json(text)));
    const platforms = h.requireValue(h.as_object(value?.linksByPlatform));
    const found = new Found();
    const entities = h.as_object(value?.entitiesByUniqueId);
    let entry;
    let entity;
    if (entities != null) {
      if (
        ((entry = h.find(h.iter(entities), (item) => {
          const key = item[0];
          return !h.contains(key, "YOUTUBE");
        })),
        entry != null) &&
        ((entity = entry[1]), true)
      ) {
        found.title = h.as_str(entity?.title) ?? "";
        found.artist = h.as_str(entity?.artistName) ?? "";
      }
    }
    for (const item of h.items(platforms)) {
      const [key, data] = item;
      const asStrResult = h.as_str(data?.url);
      if (asStrResult != null) {
        const url = asStrResult;
        found.links.push([h.clone(key), url, h.as_str(data?.nativeAppUriDesktop) ?? ""]);
      }
    }
    return found.links.length !== 0 ? found : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}

export function serviceName(key: string) {
  return h.otherwise(
    h.map(
      SERVICES.find((item) => {
        const k = item[0];
        return k === key;
      }),
      (item) => item[1],
    ),
    () => key,
  );
}

export class Found {
  title = "";
  artist = "";

  /** (service key, address, the desktop app's address). */
  links: [string, string, string][] = [];
}

export class SongLink {
  host = new Host();
  cache: Record<string, Found> = Object.create(null);
  order: string[] = [];
  loaded = false;
  asked: string[] = [];

  /** The track each decorated message shows. */
  shown: Record<string, string> = Object.create(null);

  /** Lookups the /songlink command is waiting on, with its room. */
  waiting: string[] = [];
  dialog_for = "";
  blocked_until = 0;

  load() {
    if (!this.loaded) {
      const saved = getStored(this.host, "cache") ?? [];
      for (const item of h.items(saved)) {
        const [url, found] = item;
        this.order.push(h.clone(url));
        h.insert(this.cache, url, found);
      }
      this.loaded = true;
    }
  }

  remember(url: string, found: Found) {
    if (h.insert(this.cache, url, found) == null) {
      this.order.push(url);
      while (this.order.length > KEPT) {
        const old = h.remove(this.order, 0);
        h.remove(this.cache, old);
      }
    }
    const all = h.collect(
      h.filter_map(h.iter(this.order), (u) => h.map(h.get(this.cache, u), (f) => [u, h.clone(f)])),
    );
    putStored(this.host, "cache", all);
  }

  lookup(url: string) {
    if (h.contains(this.asked, url) || appNowMs() < this.blocked_until) return;
    h.insert(this.asked, url);
    const country = this.host.string("country");
    const nextCountry = country.length === 2 ? country.toUpperCase() : "US";
    const request = h.http_HttpRequest_get(
      `https://api.song.link/v1-alpha.1/links?url=${url_encode(url)}&userCountry=${nextCountry}`,
    );
    const answer = this.host.ask("http.fetch", request, `link:${url}`);
    if (answer != null) {
      this.handleReply(`link:${url}`, answer);
    }
  }

  handleReply(tag: string, answer: any) {
    const stripPrefixResult = h.strip_prefix(tag, "link:");
    if (stripPrefixResult == null) return;
    const url = stripPrefixResult;
    const bodyTextResult = httpBodyText(answer);
    if (!h.failed(bodyTextResult) && bodyTextResult[0] === 200) {
      const text = bodyTextResult[1];
      const found = parse(text);
      if (found != null) {
        this.remember(url, found);
      }
    } else if (!h.failed(bodyTextResult) && bodyTextResult[0] === 429) {
      this.blocked_until = appNowMs() + 60_000;
      h.remove(this.asked, url);
    } else if (!h.failed(bodyTextResult)) {
      const status = bodyTextResult[0];
      h.log_warn(`song.link answered ${status} for a link`);
    } else if (h.failed(bodyTextResult)) {
      const why = bodyTextResult.failure;
      h.log_warn(`song.link: ${why}`);
    }
    if (h.remove(this.waiting, url)) {
      if (h.contains_key(this.cache, url)) {
        this.dialog(url);
      } else if (appNowMs() < this.blocked_until) {
        uiLib.notice("Failed to resolve music link: song.link is busy, try again in a minute");
      } else {
        uiLib.notice("No alternative platforms found for this link.");
      }
    }
    redecorate();
  }

  visible(found: Found) {
    const out = h.collect(
      h.clone(
        h.filter(h.iter(found.links), (item) => {
          const key = item[0];
          return this.host.boolean(setting(key));
        }),
      ),
    );
    h.sort_by_key(out, (item) => {
      const key = item[0];
      return (
        h.position(h.iter(SERVICES), (nextItem) => {
          const k = nextItem[0];
          return k === key;
        }) ?? 99
      );
    });
    return out;
  }

  /** As the original's card: the song's "Title - Artist" as its heading, then the services as secondary buttons packed in one row. The dialog (`dlg`, /songlink) draws the same card. */
  card(found: Found, ids: string) {
    let rows: Row[] = [];
    if (this.host.boolean("metadata") && found.title.length !== 0) {
      const head = found.artist.length === 0 ? found.title : `${found.title} - ${found.artist}`;
      rows.push(uiLib.row([uiLib.with_icon(uiLib.heading(head), "headphones")]));
    }
    const buttons = this.visible(found).map((item) => {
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

  dialog(url: string) {
    const cloneResult = h.clone(h.get(this.cache, url));
    if (cloneResult == null) return;
    const found = cloneResult;
    this.dialog_for = url;
    const tree = this.card(found, "dlg");
    uiLib.dialog(tree);
  }

  open(found: Found, key: string) {
    const findResult = found.links.find((item) => {
      const k = item[0];
      return k === key;
    });
    if (findResult == null) return;
    const web = findResult[1];
    const native = findResult[2];
    const schemeOk = h.is_some_and(h.split(native, ":").next(), (s) =>
      h.contains(["spotify", "itunes", "music", "tidal", "deezer", "soundcloud", "pandora"], s),
    );
    const app =
      this.host.boolean("native") || (h.contains(NATIVE, key) && this.host.boolean(nativeSetting(key)));
    const target = app && !h.is_empty(native) && schemeOk ? native : web;
    post("open.url", {
      url: target,
    });
  }

  /** The page: Equicord's two lookup settings, then each service with its switches, as its Settings list draws them. */
  page() {
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Lookup", [form(["country", "metadata"])]);
    const services = this.servicesKeys();
    const keys = h.collect(h.map(h.iter(services), h.as_str));
    rows = h.extended(rows, uiLib.group("Services", [form(keys)]));
    rows = h.extended(rows, uiLib.group("Desktop app", [form(["native"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  /** The services' settings in the manifest's order (Equicord's). */
  servicesKeys() {
    return h.collect(
      h.filter(
        h.filter_map(h.iter(h.as_array(manifest?.settings)), (s) => h.as_str(s?.key)),
        (k) => h.starts_with(k, "show_") || h.starts_with(k, "native_"),
      ),
    );
  }

  decorate(request: DecorateRequest) {
    try {
      this.load();
      const url = h.requireValue(h.iter(musicLinks(request.body)).next());
      h.insert(this.shown, request.message, h.clone(url));
      const found = h.clone(h.get(this.cache, url));
      if (found != null) {
        const card = this.card(found, "go");
        if (h.is_some_and(h.as_array(card?.rows), h.is_empty)) return;
        return Decoration.card(card).intoAnswer();
      } else {
        this.lookup(url);
        return;
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.page();
  }

  handleResults(ctx: Batch) {
    this.load();
    for (const item of this.host.absorb(ctx).replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleInput(input: Input) {
    this.load();
    if (input.kind !== "widget") return;
    const slot = input.slot;
    const id = input.id;
    const subject = input.subject;
    if (slot === "settings.page") {
      if (id === "#opened") {
        this.page();
      }
      return;
    }
    const result = (() => {
      const key = h.strip_prefix(id, "go.");
      if (key != null) return [h.clone(h.get(this.shown, subject)), key];
      {
        const key = h.strip_prefix(id, "dlg.");
        if (key != null) return [this.dialog_for, key];
        return;
      }
    })();
    if (!result) return;
    const [url, key] = result;
    const found = h.and_then(url, (u) => h.clone(h.get(this.cache, u)));
    if (found != null) {
      this.open(found, key);
    }
  }

  handleCommand(command: Command) {
    try {
      this.load();
      const url = h.requireValue(command.options.url).trim();
      if (!h.starts_with(url, "https://"))
        return {
          failed: {
            message: "Give it a link that starts with https://",
          },
        };
      if (h.contains_key(this.cache, url)) {
        this.dialog(url);
        return "none";
      }
      h.remove(this.asked, url);
      h.insert(this.waiting, h.clone(url));
      this.blocked_until = 0;
      this.lookup(url);
      return {
        notice: {
          text: "This will take a moment…",
        },
      };
    } catch (error) {
      return h.propagate(error);
    }
  }
}

const plugin = new SongLink();
register({
  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
  },

  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  command(command) {
    return plugin.handleCommand(command);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
