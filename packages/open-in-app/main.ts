import { register, type Batch, type Hook } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  all,
  as_str as asString,
  bytes,
  is_ascii_alphanumeric as isAsciiAlphanumeric,
  is_some_and as matchesValue,
  split_once as splitOnce,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { Host } from "../../kit/host";
import * as ui from "../../kit/ui";

/** The setting, the button's words and the app's address for a link. */
export function appLink(url: string) {
  const entry = splitOnce(url, ["?", "#"]) ?? [url, ""];
  const path = entry[0];
  const parts = (rest: string) => rest.split("/").filter((part) => !!part?.length);
  {
    const rest = stripPrefix(path, "https://open.spotify.com/");
    if (rest != null) {
      const nextParts = parts(rest);
      if (matchesValue(nextParts?.[0], (first) => first.startsWith("intl-"))) {
        nextParts.shift();
      }
      const kinds = ["track", "album", "artist", "playlist", "user", "episode", "show", "prerelease"];
      if (
        nextParts.length >= 2 &&
        kinds.includes(asString(nextParts[0])) &&
        all(bytes(nextParts[1]), (b) => isAsciiAlphanumeric(b))
      )
        return ["spotify", "Open in Spotify", `spotify:${nextParts[0]}:${nextParts[1]}`];
      return;
    }
  }
  for (const host of [
    "https://steamcommunity.com/",
    "https://store.steampowered.com/",
    "https://help.steampowered.com/",
  ]) {
    if (path.startsWith(host) && path.length > host.length)
      return ["steam", "Open in Steam", `steam://openurl/${url}`];
  }
  {
    const rest = stripPrefix(path, "https://store.epicgames.com/");
    if (rest != null)
      return !!rest?.length
        ? ["epic", "Open in Epic Games", `com.epicgames.launcher://store/${rest}`]
        : undefined;
  }
  for (const host of ["https://tidal.com/", "https://listen.tidal.com/"]) {
    const rest = stripPrefix(path, host);
    if (rest != null) {
      const nextParts = parts(rest);
      if (matchesValue(nextParts?.[0], (first) => first === "browse")) {
        nextParts.shift();
      }
      const kinds = ["track", "album", "artist", "playlist", "user", "video", "mix"];
      if (nextParts.length >= 2 && kinds.includes(asString(nextParts[0])))
        return ["tidal", "Open in Tidal", `tidal://${nextParts[0]}/${nextParts[1]}`];
    }
  }
  for (const host of ["https://music.apple.com/", "https://geo.music.apple.com/"]) {
    const rest = stripPrefix(path, host);
    if (rest != null) {
      const nextParts = parts(rest);
      if (matchesValue(nextParts?.[0], (first) => first.length === 2)) {
        nextParts.shift();
      }
      const kinds = ["album", "artist", "playlist", "song", "curator"];
      if (nextParts.length >= 2 && kinds.includes(asString(nextParts[0])))
        return ["apple", "Open in Apple Music", `itunes://music.apple.com/us/${nextParts.join("/")}`];
    }
  }
  for (const host of ["https://www.roblox.com/games/", "https://roblox.com/games/"]) {
    const rest = stripPrefix(path, host);
    if (rest != null) {
      const id = rest.split("/")[0] ?? "";
      if (!!id?.length && /^[0-9]*$/.test(id)) return ["roblox", "Play in Roblox", `roblox://placeId=${id}`];
    }
  }
  {
    const rest = stripPrefix(path, "https://vrchat.com/home/");
    if (rest != null) {
      const nextEntry = splitOnce(rest, "/") ?? [rest, ""];
      const [kind, id] = nextEntry;
      if (["user", "avatar", "world", "group"].includes(kind) && !!id?.length)
        return ["vrcx", "Open in VRCX", `vrcx://${kind}/${id}`];
    }
  }
  const name = stripPrefix(url, "https://t.me/");
  if (name != null) {
    if (!!name?.length && all(bytes(name), (b) => isAsciiAlphanumeric(b) || b === "_".charCodeAt(0)))
      return ["telegram", "Open in Telegram", `tg://resolve?domain=${name}`];
  }
}

/** The settings page: the manifest's switches, grouped. */
export function page() {
  const form = (keys: string[]) => ui.row([ui.settings_form(keys)]);
  const rows = ui.group("Music", [form(["spotify", "tidal", "apple"])]);
  rows.push(...ui.group("Games", [form(["steam", "epic", "roblox"])]));
  rows.push(...ui.group("Other apps", [form(["vrcx", "telegram"])]));
  ui.set_slot("settings.page", ui.tree(rows));
}
const currentHost = new Host();

function activate(): undefined {
  currentHost.load(manifest);
  page();
}

function handleResults(ctx: Batch) {
  currentHost.absorb(ctx);
}

function handleHook({ subject }: Hook) {
  if (!("link" in subject)) return "unchanged";
  const { url } = subject.link;
  const offer = appLink(url);
  if (!offer || !currentHost.boolean(offer[0])) return "unchanged";
  const [, label, uri] = offer;
  return {
    changed: {
      link: {
        url,
        offer: {
          label,
          uri,
        },
      },
    },
  };
}

register({
  activate,
  hook: handleHook,
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
