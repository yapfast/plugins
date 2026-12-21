import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export function app_link(url) {
  let value1 = h.split_once(url, ["?", "#"]) ?? [url, ""];
  let path = value1[0];
  let parts = (rest) =>
    h.collect(
      h.map(
        h.filter(h.split(rest, "/"), (part) => !h.is_empty(part)),
        h.to_owned,
      ),
    );
  {
    let rest = h.strip_prefix(path, "https://open.spotify.com/");
    if (rest != null) {
      let parts3 = parts(rest);
      if (h.is_some_and(h.first(parts3), (first) => h.starts_with(first, "intl-"))) {
        h.remove(parts3, 0);
      }

      let kinds = ["track", "album", "artist", "playlist", "user", "episode", "show", "prerelease"];
      if (
        h.len(parts3) >= 2 &&
        h.contains(kinds, h.as_str(parts3[0])) &&
        h.bytes(parts3[1]).all((b) => h.is_ascii_alphanumeric(b))
      ) {
        return ["spotify", "Open in Spotify", `spotify:${parts3[0]}:${parts3[1]}`];
      }

      return undefined;
    }
  }
  for (const item4 of h.items([
    "https://steamcommunity.com/",
    "https://store.steampowered.com/",
    "https://help.steampowered.com/",
  ])) {
    let host = item4;
    if (h.starts_with(path, host) && h.len(path) > h.len(host)) {
      return ["steam", "Open in Steam", `steam://openurl/${url}`];
    }
  }
  {
    let rest = h.strip_prefix(path, "https://store.epicgames.com/");
    if (rest != null) {
      return !h.is_empty(rest)
        ? (() => ["epic", "Open in Epic Games", `com.epicgames.launcher://store/${rest}`])()
        : undefined;
    }
  }
  for (const item6 of h.items(["https://tidal.com/", "https://listen.tidal.com/"])) {
    let host = item6;
    {
      let rest = h.strip_prefix(path, host);
      if (rest != null) {
        let parts8 = parts(rest);
        if (h.is_some_and(h.first(parts8), (first) => h.equal(first, "browse"))) {
          h.remove(parts8, 0);
        }

        let kinds = ["track", "album", "artist", "playlist", "user", "video", "mix"];
        if (h.len(parts8) >= 2 && h.contains(kinds, h.as_str(parts8[0]))) {
          return ["tidal", "Open in Tidal", `tidal://${parts8[0]}/${parts8[1]}`];
        }
      }
    }
  }
  for (const item9 of h.items(["https://music.apple.com/", "https://geo.music.apple.com/"])) {
    let host = item9;
    {
      let rest = h.strip_prefix(path, host);
      if (rest != null) {
        let parts11 = parts(rest);
        if (h.is_some_and(h.first(parts11), (first) => h.equal(h.len(first), 2))) {
          h.remove(parts11, 0);
        }

        let kinds = ["album", "artist", "playlist", "song", "curator"];
        if (h.len(parts11) >= 2 && h.contains(kinds, h.as_str(parts11[0]))) {
          return ["apple", "Open in Apple Music", `itunes://music.apple.com/us/${parts11.join("/")}`];
        }
      }
    }
  }
  for (const item12 of h.items(["https://www.roblox.com/games/", "https://roblox.com/games/"])) {
    let host = item12;
    {
      let rest = h.strip_prefix(path, host);
      if (rest != null) {
        let id = h.split(rest, "/").next() ?? "";
        if (!h.is_empty(id) && h.bytes(id).all((b) => h.is_ascii_digit(b))) {
          return ["roblox", "Play in Roblox", `roblox://placeId=${id}`];
        }
      }
    }
  }
  {
    let rest = h.strip_prefix(path, "https://vrchat.com/home/");
    if (rest != null) {
      let value15 = h.split_once(rest, "/") ?? [rest, ""];
      let kind = value15[0];
      let id = value15[1];
      if (h.contains(["user", "avatar", "world", "group"], kind) && !h.is_empty(id)) {
        return ["vrcx", "Open in VRCX", `vrcx://${kind}/${id}`];
      }
    }
  }
  {
    let name = h.strip_prefix(url, "https://t.me/");
    if (name != null) {
      if (
        !h.is_empty(name) &&
        h.bytes(name).all((b) => h.is_ascii_alphanumeric(b) || h.equal(b, "_".charCodeAt(0)))
      ) {
        return ["telegram", "Open in Telegram", `tg://resolve?domain=${name}`];
      }
    }
  }
  return undefined;
}
export function page() {
  let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
  let rows = uiLib.group("Music", [form(["spotify", "tidal", "apple"])]);
  rows = h.extended(rows, uiLib.group("Games", [form(["steam", "epic", "roblox"])]));
  rows = h.extended(rows, uiLib.group("Other apps", [form(["vrcx", "telegram"])]));
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}
export class OpenInApp {
  host = new hostLib.Host();
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    page();
    return undefined;
  }
  $answered(ctx) {
    this.host.absorb(ctx);
  }
  $hook(_ctx, hook) {
    let value17 = hook.subject.link;
    if (!(value17 != null)) {
      return "unchanged";
    }
    let link = value17;
    return (() => {
      const value18 = app_link(link.url);
      if (
        value18 != null &&
        (() => {
          let setting = value18[0];
          let label = value18[1];
          let uri = value18[2];
          return this.host.boolean(setting);
        })()
      ) {
        let setting = value18[0];
        let label = value18[1];
        let uri = value18[2];
        return { changed: { link: { url: link.url, offer: { label: label, uri: uri } } } };
      } else {
        return "unchanged";
      }
    })();
  }
}
const plugin = new OpenInApp();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  hook(hook) {
    return plugin.$hook({}, hook);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
