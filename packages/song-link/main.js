import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as textLib from "../../kit/text";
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
export function setting(key) {
  return with_prefix("show_", key);
}
export function native_setting(key) {
  return with_prefix("native_", key);
}
export function with_prefix(prefix, key) {
  let out = prefix;
  for (const item1 of h.items(h.chars(key))) {
    let c = item1;
    if (h.is_ascii_uppercase(c)) {
      out = h.append(out, "_");
    }

    out = h.append(out, c.toLowerCase());
  }
  return out;
}
export function music_links(body) {
  let out = [];
  for (const item2 of h.items(
    h.split(body, (c) => h.is_whitespace(c) || h.equal(c, "<") || h.equal(c, ">") || h.equal(c, "|")),
  )) {
    let word = item2;
    let word3 = h.trim_matches(word, (c) => h.equal(c, "(") || h.equal(c, ")"));
    let spotify =
      (h.starts_with(word3, "https://open.spotify.com/track/") ||
        h.starts_with(word3, "https://play.spotify.com/track/")) &&
      h.len(word3) > 32;
    let apple =
      (h.starts_with(word3, "https://music.apple.com/") ||
        h.starts_with(word3, "https://itunes.apple.com/")) &&
      h.contains(word3, "/album/");
    let ytm = h.starts_with(word3, "https://music.youtube.com/watch?v=");
    let tidal =
      h.starts_with(word3, "https://tidal.com/track/") ||
      h.starts_with(word3, "https://listen.tidal.com/track/");
    if ((spotify || apple || ytm || tidal) && !h.contains(out, word3)) {
      out = h.append(out, word3);
    }
  }
  return out;
}
export function parse(text) {
  try {
    let value = h.requireValue(h.ok(h.json(text)));
    let platforms = h.requireValue(h.as_object(value?.["linksByPlatform"]));
    let found = new Found();
    {
      let value4;
      let entities;
      let value5;
      let entity;
      if (
        ((value4 = h.as_object(value?.["entitiesByUniqueId"])), value4 != null) &&
        ((entities = value4), true) &&
        ((value5 = h.find(h.iter(entities), (arg6) => {
          let key = arg6[0];
          return !h.contains(key, "YOUTUBE");
        })),
        value5 != null) &&
        ((entity = value5[1]), true)
      ) {
        found.title = h.as_str(entity?.["title"]) ?? "";
        found.artist = h.as_str(entity?.["artistName"]) ?? "";
      }
    }
    for (const item7 of h.items(platforms)) {
      let key = item7[0];
      let data = item7[1];
      {
        let value8;
        let url;
        if (((value8 = h.as_str(data?.["url"])), value8 != null) && ((url = value8), true)) {
          found.links = h.append(found.links, [
            h.clone(key),
            url,
            h.as_str(data?.["nativeAppUriDesktop"]) ?? "",
          ]);
        }
      }
    }
    return !h.is_empty(found.links) ? found : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export function service_name(key) {
  return h.otherwise(
    h.map(
      h.find(h.iter(SERVICES), (arg10) => {
        let k = arg10[0];
        return h.equal(k, key);
      }),
      (arg9) => {
        let n = arg9[1];
        return n;
      },
    ),
    () => key,
  );
}
export class Found {
  title = "";
  artist = "";
  links = [];
}
export class SongLink {
  host = new hostLib.Host();
  cache = Object.create(null);
  order = [];
  loaded = false;
  asked = [];
  shown = Object.create(null);
  waiting = [];
  dialog_for = "";
  blocked_until = 0;
  $load() {
    if (!this.loaded) {
      let saved = hostLib.get(this.host, "cache") ?? [];
      for (const item11 of h.items(saved)) {
        let url = item11[0];
        let found = item11[1];
        this.order = h.append(this.order, h.clone(url));
        h.insert(this.cache, url, found);
      }
      this.loaded = true;
    }
  }
  $remember(url, found) {
    if (h.insert(this.cache, url, found) == null) {
      this.order = h.append(this.order, url);
      while (h.len(this.order) > KEPT) {
        let old = h.remove(this.order, 0);
        h.remove(this.cache, old);
      }
    }

    let all = h.collect(
      h.filter_map(h.iter(this.order), (u) => h.map(h.get(this.cache, u), (f) => [h.clone(u), h.clone(f)])),
    );
    hostLib.put(this.host, "cache", all);
  }
  $lookup(url) {
    if (h.contains(this.asked, url) || hostLib.now_ms() < this.blocked_until) {
      return;
    }

    h.insert(this.asked, url);
    let country = this.host.string("country");
    let country12;
    if (h.equal(h.len(country), 2)) {
      country12 = country.toUpperCase();
    } else {
      country12 = "US";
    }

    let request = h.http_HttpRequest_get(
      `https://api.song.link/v1-alpha.1/links?url=${textLib.url_encode(url)}&userCountry=${country12}`,
    );
    {
      let answer = this.host.ask("http.fetch", request, `link:${url}`);
      if (answer != null) {
        this.$reply(`link:${url}`, answer);
      }
    }
  }
  $reply(tag, answer) {
    let value14 = h.strip_prefix(tag, "link:");
    if (!(value14 != null)) {
      return;
    }
    let url = value14;
    {
      const value15 = hostLib.body_text(answer);
      if (!h.failed(value15) && value15[0] === 200) {
        let text = value15[1];

        let found = parse(text);
        if (found != null) {
          this.$remember(url, found);
        }
      } else if (!h.failed(value15) && value15[0] === 429) {
        this.blocked_until = hostLib.now_ms() + 60_000;
        h.remove(this.asked, url);
      } else if (!h.failed(value15)) {
        let status = value15[0];
        h.log_warn(`song.link answered ${status} for a link`);
      } else if (h.failed(value15)) {
        let why = value15.failure;
        h.log_warn(`song.link: ${why}`);
      }
    }
    if (h.remove(this.waiting, url)) {
      if (h.contains_key(this.cache, url)) {
        this.$dialog(url);
      } else {
        if (hostLib.now_ms() < this.blocked_until) {
          uiLib.notice("Failed to resolve music link: song.link is busy, try again in a minute");
        } else {
          uiLib.notice("No alternative platforms found for this link.");
        }
      }
    }

    indexLib.redecorate();
  }
  $visible(found) {
    let out = h.collect(
      h.clone(
        h.filter(h.iter(found.links), (arg17) => {
          let key = arg17[0];
          return this.host.boolean(setting(key));
        }),
      ),
    );
    h.sort_by_key(out, (arg18) => {
      let key = arg18[0];
      return (
        h.position(h.iter(SERVICES), (arg19) => {
          let k = arg19[0];
          return h.equal(k, key);
        }) ?? 99
      );
    });
    return out;
  }
  $card(found, ids) {
    let rows = [];
    if (this.host.boolean("metadata") && !h.is_empty(found.title)) {
      let head20;
      if (h.is_empty(found.artist)) {
        head20 = h.clone(found.title);
      } else {
        head20 = `${found.title} - ${found.artist}`;
      }

      rows = h.append(rows, uiLib.row([uiLib.with_icon(uiLib.heading(head20), "headphones")]));
    }

    let buttons = h.collect(
      h.map(h.iter(this.$visible(found)), (arg21) => {
        let key = arg21[0];
        return uiLib.secondary(`${ids}.${key}`, service_name(key));
      }),
    );
    if (!h.is_empty(buttons)) {
      rows = h.append(rows, uiLib.row(buttons));
    } else {
      if (h.equal(ids, "dlg")) {
        rows = h.append(rows, uiLib.row([uiLib.text("No alternative platforms found for this link.")]));
      }
    }

    return uiLib.tree(rows);
  }
  $dialog(url) {
    let value22 = h.clone(h.get(this.cache, url));
    if (!(value22 != null)) {
      return;
    }
    let found = value22;
    this.dialog_for = url;
    let tree = this.$card(found, "dlg");
    uiLib.dialog(tree);
  }
  $open(found, key) {
    let value24 = h.find(h.iter(found.links), (arg23) => {
      let k = arg23[0];
      return h.equal(k, key);
    });
    if (!(value24 != null)) {
      return;
    }
    let web = value24[1];
    let native = value24[2];
    let scheme_ok = h.is_some_and(h.split(native, ":").next(), (s) =>
      h.contains(["spotify", "itunes", "music", "tidal", "deezer", "soundcloud", "pandora"], s),
    );
    let app =
      this.host.boolean("native") || (h.contains(NATIVE, key) && this.host.boolean(native_setting(key)));
    let target25;
    if (app && !h.is_empty(native) && scheme_ok) {
      target25 = native;
    } else {
      target25 = web;
    }

    hostLib.post("open.url", { url: target25 });
  }
  $page() {
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Lookup", [form(["country", "metadata"])]);
    let services = this.$services_keys();
    let keys = h.collect(h.map(h.iter(services), h.as_str));
    rows = h.extended(rows, uiLib.group("Services", [form(keys)]));
    rows = h.extended(rows, uiLib.group("Desktop app", [form(["native"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $services_keys() {
    return h.collect(
      h.map(
        h.filter(
          h.filter_map(h.iter(h.as_array(manifest?.["settings"])), (s) => h.as_str(s?.["key"])),
          (k) => h.starts_with(k, "show_") || h.starts_with(k, "native_"),
        ),
        h.to_owned,
      ),
    );
  }
  $decorate(request) {
    try {
      this.$load();
      let url = h.requireValue(h.iter(music_links(request.body)).next());
      h.insert(this.shown, h.clone(request.message), h.clone(url));
      {
        const value26 = h.clone(h.get(this.cache, url));
        if (value26 != null) {
          let found = value26;
          {
            let card = this.$card(found, "go");
            if (h.is_some_and(h.as_array(card?.["rows"]), h.is_empty)) {
              return undefined;
            } else {
              return indexLib.Decoration.card(card).$into_answer();
            }
          }
        } else if (value26 == null) {
          this.$lookup(url);
          return undefined;
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    this.$load();
    for (const item27 of h.items(this.host.absorb(ctx).replies)) {
      let tag = item27[0];
      let answer = item27[1];
      this.$reply(tag, answer);
    }
  }
  $input(_ctx, input) {
    this.$load();
    let value28 = input;
    if (!(value28?.kind === "widget")) {
      return;
    }
    let slot = value28.slot;
    let id = value28.id;
    let subject = value28.subject;
    if (h.equal(slot, "settings.page")) {
      if (h.equal(id, "#opened")) {
        this.$page();
      }

      return;
    }

    let value31 = (() => {
      let key = h.strip_prefix(id, "go.");
      if (key != null) {
        return [h.clone(h.get(this.shown, subject)), key];
      } else {
        let key = h.strip_prefix(id, "dlg.");
        if (key != null) {
          return [h.clone(this.dialog_for), key];
        } else {
          return;
        }
      }
    })();
    let url = value31[0];
    let key = value31[1];
    {
      let value32;
      let found;
      if (
        ((value32 = h.and_then(url, (u) => h.clone(h.get(this.cache, u)))), value32 != null) &&
        ((found = value32), true)
      ) {
        this.$open(found, key);
      }
    }
  }
  $command(_ctx, command) {
    try {
      this.$load();
      let url = h.requireValue(command.options["url"]).trim();
      if (!h.starts_with(url, "https://")) {
        return { failed: { message: "Give it a link that starts with https://" } };
      }

      if (h.contains_key(this.cache, url)) {
        this.$dialog(url);
        return "none";
      }

      h.remove(this.asked, url);
      h.insert(this.waiting, h.clone(url));
      this.blocked_until = 0;
      this.$lookup(url);
      return { notice: { text: "This will take a moment…" } };
    } catch (error) {
      return h.propagate(error);
    }
  }
}
const plugin = new SongLink();
register({
  decorate(request) {
    return plugin.$decorate(h.hydrate(new indexLib.DecorateRequest(), request));
  },
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  command(command) {
    return plugin.$command({}, command);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
