import { register, type Batch, type Hook } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host } from "../../kit/host";
import * as uiLib from "../../kit/ui";

/** The setting, the button's words and the app's address for a link. */
export function appLink(url: string) {
  const entry = h.split_once(url, ["?", "#"]) ?? [url, ""];
  const path = entry[0];
  const parts = (rest: string) => h.collect(h.filter(h.split(rest, "/"), (part) => !h.is_empty(part)));
  {
    const rest = h.strip_prefix(path, "https://open.spotify.com/");
    if (rest != null) {
      const nextParts = parts(rest);
      if (h.is_some_and(h.first(nextParts), (first) => h.starts_with(first, "intl-"))) {
        h.remove(nextParts, 0);
      }
      const kinds = ["track", "album", "artist", "playlist", "user", "episode", "show", "prerelease"];
      if (
        nextParts.length >= 2 &&
        h.contains(kinds, h.as_str(nextParts[0])) &&
        h.all(h.bytes(nextParts[1]), (b) => h.is_ascii_alphanumeric(b))
      )
        return ["spotify", "Open in Spotify", `spotify:${nextParts[0]}:${nextParts[1]}`];
      return;
    }
  }
  for (const item of [
    "https://steamcommunity.com/",
    "https://store.steampowered.com/",
    "https://help.steampowered.com/",
  ]) {
    const host = item;
    if (h.starts_with(path, host) && h.len(path) > h.len(host))
      return ["steam", "Open in Steam", `steam://openurl/${url}`];
  }
  {
    const rest = h.strip_prefix(path, "https://store.epicgames.com/");
    if (rest != null)
      return !h.is_empty(rest)
        ? ["epic", "Open in Epic Games", `com.epicgames.launcher://store/${rest}`]
        : undefined;
  }
  for (const item of ["https://tidal.com/", "https://listen.tidal.com/"]) {
    const host = item;
    const rest = h.strip_prefix(path, host);
    if (rest != null) {
      const nextParts = parts(rest);
      if (h.is_some_and(h.first(nextParts), (first) => first === "browse")) {
        h.remove(nextParts, 0);
      }
      const kinds = ["track", "album", "artist", "playlist", "user", "video", "mix"];
      if (nextParts.length >= 2 && h.contains(kinds, h.as_str(nextParts[0])))
        return ["tidal", "Open in Tidal", `tidal://${nextParts[0]}/${nextParts[1]}`];
    }
  }
  for (const item of ["https://music.apple.com/", "https://geo.music.apple.com/"]) {
    const host = item;
    const rest = h.strip_prefix(path, host);
    if (rest != null) {
      const nextParts = parts(rest);
      if (h.is_some_and(h.first(nextParts), (first) => h.len(first) === 2)) {
        h.remove(nextParts, 0);
      }
      const kinds = ["album", "artist", "playlist", "song", "curator"];
      if (nextParts.length >= 2 && h.contains(kinds, h.as_str(nextParts[0])))
        return ["apple", "Open in Apple Music", `itunes://music.apple.com/us/${nextParts.join("/")}`];
    }
  }
  for (const item of ["https://www.roblox.com/games/", "https://roblox.com/games/"]) {
    const host = item;
    const rest = h.strip_prefix(path, host);
    if (rest != null) {
      const id = h.split(rest, "/").next() ?? "";
      if (!h.is_empty(id) && /^[0-9]*$/.test(id))
        return ["roblox", "Play in Roblox", `roblox://placeId=${id}`];
    }
  }
  {
    const rest = h.strip_prefix(path, "https://vrchat.com/home/");
    if (rest != null) {
      const nextEntry = h.split_once(rest, "/") ?? [rest, ""];
      const [kind, id] = nextEntry;
      if (h.contains(["user", "avatar", "world", "group"], kind) && !h.is_empty(id))
        return ["vrcx", "Open in VRCX", `vrcx://${kind}/${id}`];
    }
  }
  const name = h.strip_prefix(url, "https://t.me/");
  if (name != null) {
    if (
      !h.is_empty(name) &&
      h.all(h.bytes(name), (b) => h.is_ascii_alphanumeric(b) || b === "_".charCodeAt(0))
    )
      return ["telegram", "Open in Telegram", `tg://resolve?domain=${name}`];
  }
}

/** The settings page: the manifest's switches, grouped. */
export function page() {
  const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
  let rows = uiLib.group("Music", [form(["spotify", "tidal", "apple"])]);
  rows = h.extended(rows, uiLib.group("Games", [form(["steam", "epic", "roblox"])]));
  rows = h.extended(rows, uiLib.group("Other apps", [form(["vrcx", "telegram"])]));
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}

export class OpenInApp {
  host = new Host();

  activate() {
    this.host.load(manifest);
    page();
  }

  handleResults(ctx: Batch) {
    this.host.absorb(ctx);
  }

  handleHook(hook: Hook) {
    const nextLink = "link" in hook.subject ? hook.subject.link : undefined;
    if (nextLink == null) return "unchanged";
    return (() => {
      const appLinkResult = appLink(nextLink.url);
      if (appLinkResult != null && this.host.boolean(appLinkResult[0])) {
        const label = appLinkResult[1];
        const uri = appLinkResult[2];
        return {
          changed: {
            link: {
              url: nextLink.url,
              offer: {
                label,
                uri,
              },
            },
          },
        };
      } else {
        return "unchanged";
      }
    })();
  }
}

const plugin = new OpenInApp();
register({
  activate() {
    plugin.activate();
  },

  hook(hook) {
    return plugin.handleHook(hook);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
