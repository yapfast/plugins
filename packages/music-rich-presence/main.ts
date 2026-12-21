import type { Input } from "../../kit/input";
import * as fileBytes from "../../kit/markers";
import { register, type Answer, type Batch, type Cell, type Event, type Json, type Row } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, integerSetting, post } from "../../kit/host";
import * as uiLib from "../../kit/ui";

export const DISCORD_APP_ID = "1108588077900898414";
export const LASTFM_PLACEHOLDER_IMAGE_HASH = "2a96cbd8b46e442fc41c2b86b821562f";
export const LASTFM_API_KEY = "790c37d90400163a5a5fe00d6ca32ef0";
export const KEEP_MS = 15 * 60 * 1000;
export const STUCK_TICKS = 8;

/** Percent-encoding as JavaScript's `encodeURIComponent` does it. */
export function enc(text: string) {
  let out = "";
  for (const byte of h.items(h.bytes(text))) {
    if (h.is_ascii_alphanumeric(byte) || h.contains(fileBytes.UNESCAPED, byte)) {
      out += String.fromCodePoint(byte);
    } else {
      out += `%${h.format(byte, "02X")}`;
    }
  }
  return out;
}

/** Vencord's MusicBrainz query: the encoded text with a backslash (as %5C) before each of `! ( ) * - ~`, which Lucene would read as syntax. */
export function mbQuery(artist: string, track: string, release: string) {
  const nextRelease = release.length === 0 ? "" : ` AND release:\"${release}\"`;
  return escapeLucene(enc(`artist:\"${artist}\" AND recording:\"${track}\"${nextRelease}`));
}

export function escapeLucene(encoded: string) {
  let out = "";
  for (const c of h.items(h.chars(encoded))) {
    if (h.contains("!()*-~", c)) {
      out += "%5C";
    }
    out += c;
  }
  return out;
}

/** Vencord's YouTube fallback for a cover: the video's thumbnail. */
export function youtubeThumbnail(url: string) {
  const rest = h.trim_start_matches(
    h.trim_start_matches(h.trim_start_matches(url.trim(), "https:"), "http:"),
    "//",
  );
  const nextRest = h.otherwise(h.strip_prefix(rest, "www."), () => h.strip_prefix(rest, "m.")) ?? rest;
  let id;
  const short = h.strip_prefix(nextRest, "youtu.be/");
  if (short != null) {
    id = short;
  } else {
    const path = h.otherwise(h.strip_prefix(nextRest, "youtube.com/"), () =>
      h.strip_prefix(nextRest, "youtube-nocookie.com/"),
    );
    if (path != null) {
      const at = h.find(path, "v=");
      if (at != null) {
        id = path.slice(at + 2);
      } else {
        const embed = h.find_map(h.iter(["embed/", "live/", "v/"]), (p) => h.strip_prefix(path, p));
        if (embed != null) {
          id = embed;
        } else {
          return "";
        }
      }
    } else {
      return "";
    }
  }
  const nextId = h.joinText(
    h.take_while(h.chars(id), (c) => h.is_ascii_alphanumeric(c) || c === "_" || c === "-"),
  );
  if (nextId.length === 0) return "";
  return `https://i.ytimg.com/vi/${nextId}/maxresdefault.jpg`;
}

export function https(url: string) {
  const rest = h.strip_prefix(url, "http://");
  if (rest != null) {
    return `https://${rest}`;
  } else return url;
}

export function textOf(value: Json) {
  return h.as_str(value) ?? "";
}

/** What Last.fm's `user.getrecenttracks` says is playing: `Ok(None)` for nothing. A scrobble that carries no now-playing mark counts when it is at most `recent_minutes` old (BetterDiscord's fix for Deezer). */
export function parseLastfm(body: Json, nowMs: number, recentMinutes: number) {
  const code = h.get(body, "error");
  if (code != null) return h.error(`Last.fm: ${h.as_str(h.get(body, "message")) ?? h.to_string(code)}`);
  let first;
  const tracks = h.get(body, "recenttracks")?.track;
  if (Array.isArray(tracks)) {
    first = h.first(tracks);
  } else if (h.object(tracks)) {
    first = tracks;
  } else {
    first = undefined;
  }
  const nextEntry = first;
  if (nextEntry == null) return;
  const track = nextEntry;
  const marked =
    h.is_some_and(h.as_str(track?.["@attr"]?.nowplaying), (v) => v === "true") ||
    track?.["@attr"]?.nowplaying === true;
  if (!marked) {
    const played = h.and_then(h.as_str(track?.date?.uts), (uts) => h.ok(h.parse(uts))) ?? 0;
    const age = h.saturating_sub(nowMs, played * 1000);
    if (recentMinutes === 0 || played === 0 || age > recentMinutes * 60_000) return;
  }
  const image =
    h.map(
      h.and_then(h.as_array(track?.image), (sizes) => sizes.find((size) => size?.size === "large")),
      (size) => textOf(h.get(size, "#text")),
    ) ?? [];
  const name = textOf(track?.name);
  const artist = textOf(track?.artist?.["#text"]);
  return Object.assign(new Track(), {
    name: h.is_empty(name) ? "Unknown" : name,
    artist: h.is_empty(artist) ? "Unknown" : artist,
    album: textOf(track?.album?.["#text"]),
    track_url: textOf(track?.url),
    image: https(image),
  });
}

/** What ListenBrainz's `playing-now` says: the song and its MusicBrainz ids. */
export function parseListenbrainz(body: Json) {
  try {
    const listen = h.requireValue(h.first(h.requireValue(h.as_array(h.get(body, "payload")?.listens))));
    if (listen?.playing_now !== true || !h.is_object(listen?.track_metadata)) return;
    const meta = listen?.track_metadata;
    const extra = meta?.additional_info;
    const name = textOf(meta?.track_name);
    const service =
      h.find(
        h.map(h.iter([extra?.music_service_name, extra?.submission_client]), (v) => textOf(v)),
        (v) => !h.is_empty(v),
      ) ?? "";
    const track = Object.assign(new Track(), {
      name: h.is_empty(name) ? "Unknown" : name,
      artist: textOf(meta?.artist_name),
      album: h.is_empty(textOf(meta?.release_name)) ? "Unknown" : textOf(meta?.release_name),
      service,
    });
    const info = Object.assign(new Info(), {
      recording: textOf(extra?.recording_mbid),
      release: textOf(extra?.release_mbid),
      release_group: textOf(extra?.release_group_mbid),
      artist:
        h.map(
          h.and_then(h.as_array(extra?.artist_mbids), (ids) => h.first(ids)),
          textOf,
        ) ?? [],
      origin_url: textOf(extra?.origin_url),
      isrc: textOf(extra?.isrc),
      release_name: textOf(extra?.release_name),
      release_raw: textOf(meta?.release_name),
    });
    return [track, info];
  } catch (error) {
    return h.propagate(error);
  }
}

/** The song's own address from a Last.fm page: its YouTube link. */
export function youtubeLink(page: string) {
  try {
    const start = h.requireValue(h.find(page, 'data-youtube-url="')) + 'data-youtube-url="'.length;
    const end = h.requireValue(h.find(page.slice(start), '"'));
    const link = h.replace(page.slice(start, start + end), "&amp;", "&");
    return h.starts_with(link, "https://") || h.starts_with(link, "http://") ? link : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}

/** BetterDiscord's SoundCloud lookup: the first result, if its title holds the song's name. */
export function soundcloudLink(body: Json, name: string) {
  try {
    const first = h.requireValue(h.first(h.requireValue(h.as_array(h.get(body, "collection")))));
    return h.filter(
      (() => {
        const requireValueResult = h.requireValue(h.as_str(first?.kind));
        if (requireValueResult === "track")
          return h.contains(h.requireValue(h.as_str(first?.title)), name)
            ? textOf(first?.permalink_url)
            : undefined;
        if (requireValueResult === "playlist")
          return h.map(
            h.find(h.iter(h.requireValue(h.as_array(first?.tracks))), (t) =>
              h.is_some_and(h.as_str(t?.title), (title) => h.contains(title, name)),
            ),
            (t) => textOf(t?.permalink_url),
          );
      })(),
      (link) => !h.is_empty(link),
    );
  } catch (error) {
    return h.propagate(error);
  }
}

export function fill(template: string, track: Track) {
  return h.replace(
    h.replace(h.replace(template, "{artist}", track.artist), "{album}", track.album),
    "{title}",
    track.name,
  );
}

/** The activity's name, by Vencord's `nameFormat`. */
export function statusName(format: string, custom: string, track: Track) {
  const nextCustom = () => fill(custom, track);
  let name;
  if (format === "artist_first") {
    name = `${track.artist} - ${track.name}`;
  } else if (format === "song_first") {
    name = `${track.name} - ${track.artist}`;
  } else if (format === "artist") {
    name = track.artist;
  } else if (format === "song") {
    name = track.name;
  } else if (format === "album" && track.album.length !== 0) {
    name = track.album;
  } else if (format === "service_name" && track.service.length !== 0) {
    name = track.service;
  } else {
    name = nextCustom();
  }
  const nextName = h.joinText(h.chars(name.trim()).take(128));
  if (nextName.length === 0) return "Music";
  return nextName;
}

/** The large picture's key or address, if the song has one worth showing. */
export function largeImage(track: Track, showCover: boolean, missing: string) {
  if (showCover && track.image.length !== 0 && !h.contains(track.image, LASTFM_PLACEHOLDER_IMAGE_HASH))
    return track.image;
  return missing === "placeholder" ? "placeholder" : undefined;
}

export function clip(text: string, most: number) {
  return h.joinText(h.chars(text.trim()).take(most));
}

/** Where a user's page on the service is. */
export function userUrl(backend: string, username: string, instance: string) {
  if (backend === "LastFm") return `https://www.last.fm/user/${username}`;
  if (backend === "ListenBrainz") return `https://listenbrainz.org/user/${username}`;
  if (backend === "Compatible") return `${h.trim_end_matches(instance, "/")}/user/${username}`;
}

/** The `activity.set` payload for this song and these settings. */
export function activity(get: any, track: Track, started: number) {
  const backend = Backend.parse(get("backend"));
  const flag = (key: string) => get(key) === "true";
  const out = h.json_Map_new();
  h.insert(out, "application_id", DISCORD_APP_ID);
  h.insert(out, "name", statusName(get("name_format"), get("status_name"), track));
  h.insert(out, "kind", flag("use_listening") ? "listening" : "playing");
  h.insert(out, "details", clip(track.name, 128));
  let state;
  const asStrResult = h.as_str(get("state_format"));
  if (asStrResult === "artist_album" && track.album.length !== 0 && track.artist.length !== 0) {
    state = `${track.artist} - ${track.album}`;
  } else if (asStrResult === "album" && track.album.length !== 0) {
    state = track.album;
  } else {
    state = track.artist;
  }
  if (!h.is_empty(state.trim())) {
    h.insert(out, "state", clip(state, 128));
  }
  if (track.album.length !== 0) {
    h.insert(out, "large_text", clip(track.album, 128));
  }
  const image = largeImage(track, flag("show_album_cover"), get("missing_art"));
  if (image != null) {
    h.insert(out, "large_image", image);
    if (flag("show_logo")) {
      h.insert(out, "small_image", `${Backend.withId(backend)}-small`);
      h.insert(out, "small_text", Backend.withId(backend));
    }
  } else {
    h.insert(out, "large_image", `${Backend.withId(backend)}-large`);
  }
  if (flag("show_elapsed") && started > 0) {
    h.insert(out, "start_ms", started);
  }
  let buttons: Cell[] = [];
  const name = Backend.withName(backend);
  if (flag("share_username") && !h.is_empty(get("username"))) {
    buttons = h.append(buttons, {
      label: `${name} Profile`,
      url: userUrl(backend, get("username"), get("instance_url")),
    });
  }
  const secure = (url: string) =>
    h.filter(url.startsWith("http") ? https(url) : undefined, (nextUrl) => nextUrl.startsWith("https://"));
  {
    let entry;
    let url;
    if (flag("track_button") && ((entry = secure(track.track_url)), entry != null) && ((url = entry), true)) {
      buttons = h.append(buttons, {
        label: `Open on ${name}`,
        url,
      });
    }
  }
  {
    let entry;
    let url;
    if (flag("youtube_button") && ((entry = secure(track.youtube)), entry != null) && ((url = entry), true)) {
      buttons = h.append(buttons, {
        label: "Listen on YouTube",
        url,
      });
    }
  }
  {
    let entry;
    let url;
    if (
      !h.is_empty(get("soundcloud_key")) &&
      ((entry = secure(track.soundcloud)), entry != null) &&
      ((url = entry), true)
    ) {
      buttons = h.append(buttons, {
        label: "Listen on Soundcloud",
        url,
      });
    }
  }
  h.truncate(buttons, 2);
  if (buttons.length !== 0) {
    h.insert(out, "buttons", buttons);
  }
  return out;
}

export function httpOf(answer: Answer) {
  try {
    let entry;
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      entry = value;
    } else if (h.has(answer, "error")) {
      const message = h.reason(answer);
      return h.error(message);
    } else if (h.has(answer, "denied")) {
      const reason = h.reason(answer);
      return h.error(reason);
    } else if (answer === "unsupported") {
      return h.error("this Yapfast can't make the request");
    } else {
      return h.error("an answer this plugin didn't expect");
    }
    const response = h.requireValue(
      h.map_err(entry, (error: unknown) => `the answer made no sense: ${error}`),
    );
    const body = h.requireValue(h.map_err(h.http_body(response), (error: unknown) => h.to_string(error)));
    const parsed = h.otherwise(h.json_from_slice(body), (item: unknown) => h.from_utf8_lossy(body));
    return [response, parsed];
  } catch (error) {
    return h.propagate(error);
  }
}
export const ASKING = [
  "backend",
  "username",
  "api_key",
  "instance_url",
  "instance_api_url",
  "soundcloud_key",
  "youtube_button",
  "recent_minutes",
];

export class Track {
  name = "";
  album = "";
  artist = "";
  track_url = "";
  image = "";
  service = "";
  youtube = "";
  soundcloud = "";

  /** Who and what the song is, for telling a new song from the same one. */
  withKey() {
    return `${this.name}{${this.artist}{${this.album}`;
  }
}

export class Info {
  recording = "";
  release = "";
  release_group = "";
  artist = "";
  origin_url = "";
  isrc = "";
  release_name = "";

  /** The scrobble's own `release_name`, as sent (empty when it has none). */
  release_raw = "";
}

export class Job {
  track = new Track();
  info = new Info();
  queries: string[] = [];
  covers: string[] = [];
}

export class Music {
  host = new Host();

  /** The song now playing, once its lookups are done. */
  track: Track | undefined = undefined;

  /** What the page says when nothing is shown: a problem, or why it's hidden. */
  problem: string | undefined = undefined;

  /** When the song was first seen, for the time played. */
  started = 0;
  shown: Json | undefined = undefined;
  spotify = false;
  games: string[] = [];

  /** A poll is out; `generation` tells its answers from older ones. */
  busy = false;
  stuck = 0;
  generation = 0;
  job = new Job();

  /** Ticks to leave alone after a failure, and failures in a row. */
  skip = 0;
  failures = 0;

  /** Finished songs and covers, kept 15 minutes: (when, what). */
  done: Record<string, [number, Track]> = Object.create(null);
  covers: Record<string, [number, string | undefined]> = Object.create(null);

  /** The key of the song `track` is, and the (still unfinished) one being looked up. */
  playing_key = "";

  backend() {
    return Backend.parse(this.host.string("backend"));
  }

  get() {
    return (key: string) => {
      const settingResult = this.host.setting(key);
      if (settingResult != null && typeof settingResult === "string") {
        const text = settingResult;
        return text;
      } else if (settingResult != null && typeof settingResult === "boolean") {
        const flag = settingResult;
        return h.to_string(flag);
      } else if ((settingResult != null && settingResult === null) || settingResult == null) {
        return "";
      } else if (settingResult != null) {
        const other = settingResult;
        return h.to_string(other);
      }
    };
  }

  /** The ListenBrainz addresses: (instance, API). */
  bases() {
    if (this.backend() === "Compatible")
      return [
        h.trim_end_matches(this.host.string("instance_url"), "/"),
        h.trim_end_matches(this.host.string("instance_api_url"), "/"),
      ];
    return ["https://listenbrainz.org", "https://api.listenbrainz.org"];
  }

  /** Why nothing is asked now: no username, or a self-hosted server with no addresses. */
  unready() {
    if (this.host.string("username").trim().length === 0) return "Enter your username to start.";
    if (
      this.backend() === "Compatible" &&
      (this.host.string("instance_url").length === 0 || this.host.string("instance_api_url").length === 0)
    )
      return "Provide both the API Base URL and the Instance Base URL for your custom ListenBrainz instance, or switch back to ListenBrainz or Last.FM.";
  }

  /** Why the presence is hidden, if it is. */
  withHidden() {
    if (this.host.boolean("hide_with_spotify") && this.spotify) return "Hidden while Spotify is playing.";
    if (this.host.boolean("hide_with_activity") && this.games.length !== 0)
      return "Hidden while you're playing a game.";
  }

  intervalMs() {
    return Math.trunc(h.clamp(integerSetting(this.host, "refresh_seconds"), 15, 300)) * 1000;
  }

  restartTimer() {
    h.timers_cancel("poll");
    h.timers_every(this.intervalMs(), "poll");
  }

  /** The timer: ask what plays, unless it's pointless or the service needs a rest. */
  tick() {
    if (this.busy) {
      this.stuck += 1;
      if (this.stuck < STUCK_TICKS) return;
      this.busy = false;
    }
    if (this.skip > 0) {
      this.skip -= 1;
      return;
    }
    this.poll();
  }

  poll() {
    if (this.unready() != null || this.withHidden() != null) return;
    this.generation += 1;
    this.busy = true;
    this.stuck = 0;
    const user = enc(this.host.string("username").trim());
    let request;
    const backendResult = this.backend();
    if (backendResult === "LastFm") {
      const key = this.host.string("api_key");
      const nextKey = key.trim().length === 0 ? LASTFM_API_KEY : key.trim();
      request = h.http_HttpRequest_get(
        `https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&api_key=${enc(nextKey)}&user=${user}&limit=1&format=json`,
      );
    } else {
      request = h.http_HttpRequest_get(`${this.bases()[1]}/1/user/${user}/playing-now`);
    }
    this.fetch(request, "now", 0);
  }

  fetch(request: any, kind: string, index: number) {
    const tag = `${kind}:${this.generation}:${index}`;
    const answer = this.host.ask("http.fetch", request, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  /** An answer to one of the requests above. */
  handleReply(tag: string, answer: Answer) {
    const parts = h.splitn(tag, 3, ":");
    const entry = [
      parts.next() ?? "",
      h.and_then(parts.next(), (g) => h.ok(h.parse(g))),
      h.and_then(parts.next(), (i) => h.ok(h.parse(i))) ?? 0,
    ] as const;
    const kind = entry[0];
    const generation = entry[1];
    const index = entry[2];
    if (!h.equal(generation, this.generation) || !this.busy) return;
    if (kind === "now") {
      const parseNowResult = this.parseNow(answer);
      if (!h.failed(parseNowResult) && parseNowResult != null) {
        const [track, info] = parseNowResult;
        this.withFound(track, info);
      } else if (!h.failed(parseNowResult) && parseNowResult == null) {
        this.finish(undefined);
      } else if (h.failed(parseNowResult)) {
        const problem = parseNowResult.failure;
        this.fail(problem);
      }
    } else if (kind === "mb") {
      this.mbAnswer(index, answer);
    } else if (kind === "cover") {
      this.coverAnswer(index, answer);
    } else if (kind === "youtube") {
      const httpOfResult = httpOf(answer);
      let nextEntry;
      let nextPage;
      if (!h.failed(httpOfResult)) {
        const [response, page] = httpOfResult;
        if (
          h.http_HttpResponse_is_success(response) &&
          ((nextEntry = page), typeof nextEntry === "string") &&
          ((nextPage = nextEntry), true)
        ) {
          this.job.track.youtube = youtubeLink(nextPage) ?? "";
        }
      }
      this.afterLastfmPage();
    } else if (kind === "soundcloud") {
      const httpOfResult = httpOf(answer);
      if (!h.failed(httpOfResult)) {
        const [response, body] = httpOfResult;
        if (h.http_HttpResponse_is_success(response)) {
          this.job.track.soundcloud = soundcloudLink(body, this.job.track.name) ?? "";
        }
      }
      this.finishJob();
    }
  }

  parseNow(answer: Answer) {
    try {
      const requireValueResult = h.requireValue(httpOf(answer));
      const [response, body] = requireValueResult;
      const now = appNowMs();
      if (this.backend() === "LastFm") {
        if (!h.http_HttpResponse_is_success(response) && h.get(body, "error") == null)
          return h.error(`Last.fm answered with error ${response.status}.`);
        const recent = Math.trunc(Math.max(integerSetting(this.host, "recent_minutes"), 0));
        return h.map(parseLastfm(body, now, recent), (found) => h.map(found, (track) => [track, new Info()]));
      }
      if (response.status === 204) return;
      if (!h.http_HttpResponse_is_success(response))
        return h.error(`${Backend.withName(this.backend())} answered with error ${response.status}.`);
      return parseListenbrainz(body);
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** The service named a song: reuse what is known of it, or look it up. */
  withFound(track: Track, info: Info) {
    const key = `${track.withKey()}{${info.recording}`;
    const now = appNowMs();
    const getResult = h.get(this.done, key);
    if (getResult != null) {
      const [at, kept] = getResult;
      if (h.saturating_sub(now, at) < KEEP_MS) {
        const nextKept = h.clone(kept);
        this.finish(nextKept);
        return;
      }
    }
    this.job = Object.assign(new Job(), {
      track,
      info,
    });
    if (this.backend() === "LastFm") return this.lastfmLookups();
    this.listenbrainzLookups();
  }

  lastfmLookups() {
    const url = this.job.track.track_url;
    if (this.host.boolean("youtube_button") && h.starts_with(url, "https://"))
      return this.fetch(h.http_HttpRequest_get(url), "youtube", 0);
    this.afterLastfmPage();
  }

  afterLastfmPage() {
    const key = this.host.string("soundcloud_key");
    if (key.trim().length !== 0 && this.job.track.name.length !== 0) {
      const t = this.job.track;
      const q47 = t.album.length === 0 ? t.artist : `${t.artist} - ${t.album}`;
      const url = `https://api-v2.soundcloud.com/search?q=${enc(`${q47} - ${t.name}`)}&facet=model&limit=1&offset=0&linked_partitioning=1&app_version=1657010671&app_locale=en`;
      const token = key.trim();
      const nextToken = token.startsWith("OAuth ") ? token : `OAuth ${token}`;
      return this.fetch(h.http_HttpRequest_get(url).withHeader("Authorization", nextToken), "soundcloud", 0);
    }
    this.finishJob();
  }

  /** Vencord's `getUrls`: with the recording's id the links are known and only a cover is looked for; without, MusicBrainz is searched (by ISRC, then by name). */
  listenbrainzLookups() {
    const basesResult = this.bases();
    const instance = basesResult[0];
    const info = h.clone(this.job.info);
    if (!h.is_empty(info.recording)) {
      const t = this.job.track;
      t.track_url = `${instance}/track/${info.recording}`;
      this.job.covers = h.collect(
        h.map(
          h.filter(
            h.iter([
              ["release", info.release],
              ["release-group", info.release_group],
            ]),
            (item) => {
              const id = item[1];
              return !h.is_empty(id);
            },
          ),
          (item) => {
            const [kind, id] = item;
            return `/${kind}/${id}`;
          },
        ),
      );
      return this.cover(0);
    }
    const t = this.job.track;
    const name = mbQuery(t.artist, t.name, info.release_raw);
    this.job.queries = h.is_empty(info.isrc) ? [name] : [escapeLucene(enc(`isrc:${info.isrc}`)), name];
    this.mb(0);
  }

  mb(index: number) {
    const getResult = h.get(this.job.queries, index);
    if (getResult == null) {
      this.job.track.image = youtubeThumbnail(this.job.info.origin_url);
      return this.finishJob();
    }
    const query = getResult;
    const url = `https://musicbrainz.org/ws/2/recording/?fmt=json&limit=1&query=${query}`;
    this.fetch(h.http_HttpRequest_get(url), "mb", index);
  }

  mbAnswer(index: number, answer: Answer) {
    let recording;
    const httpOfResult = httpOf(answer);
    if (
      !h.failed(httpOfResult) &&
      (() => {
        const [response] = httpOfResult;
        return h.http_HttpResponse_is_success(response);
      })()
    ) {
      const [, body] = httpOfResult;
      recording = h.clone(h.and_then(h.as_array(body?.recordings), (r) => h.first(r)));
    } else {
      recording = undefined;
    }
    const entry = recording;
    if (entry == null) return this.mb(index + 1);
    const basesResult = this.bases();
    const instance = basesResult[0];
    const releaseName = this.job.info.release_raw;
    const release =
      h.clone(
        h.and_then(h.as_array(entry?.releases), (all) =>
          h.otherwise(
            all.find((r) => h.equal(h.as_str(r?.title), releaseName)),
            () => h.first(all),
          ),
        ),
      ) ?? null;
    const id = textOf(entry?.id);
    const t = this.job.track;
    if (!h.is_empty(id)) {
      t.track_url = `${instance}/track/${id}/`;
    }
    t.album = (() => {
      if (this.job.info.release_name.length !== 0) return this.job.info.release_name;
      if (!h.is_empty(textOf(release?.title))) return textOf(release?.title);
      return "Unknown";
    })();
    const releaseId = textOf(release?.id);
    const groupId = textOf(release?.["release-group"]?.id);
    this.job.covers = h.collect(
      h.map(
        h.filter(
          h.iter([
            ["release", releaseId],
            ["release-group", groupId],
          ]),
          (item) => {
            const nextId = item[1];
            return !h.is_empty(nextId);
          },
        ),
        (item) => {
          const [kind, nextId] = item;
          return `/${kind}/${nextId}`;
        },
      ),
    );
    this.cover(0);
  }

  cover(index: number): void {
    const cloneResult = h.clone(h.get(this.job.covers, index));
    if (cloneResult == null) {
      this.job.track.image = youtubeThumbnail(this.job.info.origin_url);
      return this.finishJob();
    }
    const path = cloneResult;
    const now = appNowMs();
    const getResult = h.get(this.covers, path);
    if (getResult != null) {
      const [at, kept] = getResult;
      if (h.saturating_sub(now, at) < KEEP_MS)
        return (() => {
          const nextCloneResult = h.clone(kept);
          if (nextCloneResult != null) {
            const image = nextCloneResult;
            this.job.track.image = image;
            this.finishJob();
          } else return this.cover(index + 1);
        })();
    }
    this.fetch(h.http_HttpRequest_get(`https://coverartarchive.org${path}`), "cover", index);
  }

  coverAnswer(index: number, answer: Answer) {
    const path = h.clone(h.get(this.job.covers, index)) ?? "";
    let image;
    const httpOfResult = httpOf(answer);
    if (
      !h.failed(httpOfResult) &&
      (() => {
        const [response] = httpOfResult;
        return h.http_HttpResponse_is_success(response);
      })()
    ) {
      const [, body] = httpOfResult;
      image = h.map(h.as_str(body?.images[0]?.thumbnails?.large), https);
    } else {
      image = undefined;
    }
    if (h.len(this.covers) > 64) {
      this.covers = h.clear(this.covers);
    }
    h.insert(this.covers, path, [appNowMs(), h.clone(image)]);
    const nextImage = image;
    if (nextImage != null) {
      this.job.track.image = nextImage;
      this.finishJob();
    } else {
      this.cover(index + 1);
    }
  }

  finishJob() {
    const track = h.take(this.job.track, (next) => (this.job.track = next));
    const key = `${track.withKey()}{${this.job.info.recording}`;
    if (h.len(this.done) > 64) {
      this.done = h.clear(this.done);
    }
    h.insert(this.done, key, [appNowMs(), h.clone(track)]);
    this.finish(track);
  }

  /** A poll came to an end: nothing is playing, or this is. */
  finish(track: Track | undefined) {
    this.busy = false;
    this.failures = 0;
    this.skip = 0;
    this.problem = undefined;
    if (track != null) {
      const key = track.withKey();
      if (key !== this.playing_key) {
        this.started = appNowMs();
        this.playing_key = key;
      }
    } else {
      this.playing_key = h.clear(this.playing_key);
    }
    this.track = track;
    this.apply();
    this.page();
  }

  /** A poll failed: quiet, asked less and less often, cleared after a few. */
  fail(problem: string) {
    this.busy = false;
    this.failures += 1;
    this.skip = this.host.boolean("back_off") ? Math.min((1 << Math.min(this.failures, 4)) - 1, 15) : 0;
    this.problem = problem;
    if (this.failures >= Math.trunc(h.clamp(integerSetting(this.host, "clear_after"), 1, 10))) {
      this.track = undefined;
      this.playing_key = h.clear(this.playing_key);
      this.apply();
    }
    this.page();
  }

  /** Makes the activity what the settings and the song say. */
  apply() {
    let wanted;
    const entry = [this.track, this.withHidden(), this.unready()] as const;
    if (entry[0] != null && entry[1] == null && entry[2] == null) {
      const track = entry[0];
      wanted = activity(this.get(), track, this.started);
    } else {
      wanted = undefined;
    }
    if (h.equal(wanted, this.shown)) return;
    const payload = wanted;
    if (payload != null) {
      this.host.ask("activity.set", h.clone(payload), "set");
    } else {
      this.host.ask("activity.clear", {}, "clear");
    }
    this.shown = wanted;
  }

  /** A setting that changes what is asked: forget what's known and ask now. */
  refresh() {
    this.done = h.clear(this.done);
    this.covers = h.clear(this.covers);
    this.generation += 1;
    this.busy = false;
    this.skip = 0;
    this.failures = 0;
    this.problem = undefined;
    this.track = undefined;
    this.playing_key = h.clear(this.playing_key);
    this.apply();
    this.poll();
    this.page();
  }

  page() {
    let rows: Row[] = [];
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    let now;
    const entry = [this.unready(), this.withHidden(), this.track, this.problem] as const;
    if (entry[0] != null) {
      const why = entry[0];
      now = uiLib.empty_state("music", "No song yet", why);
    } else if (entry[0] == null && entry[1] != null) {
      const why = entry[1];
      now = uiLib.empty_state("eye-off", "Not shown", why);
    } else if (entry[0] == null && entry[1] == null && entry[2] != null) {
      const track = entry[2];
      const sub = [track.artist, track.album].filter((s) => !h.is_empty(s)).join(" - ");
      const picture =
        track.image.startsWith("https://") && !h.contains(track.image, LASTFM_PLACEHOLDER_IMAGE_HASH)
          ? track.image
          : "";
      now = uiLib.list_row(picture, track.name, sub, false, []);
    } else if (entry[0] == null && entry[1] == null && entry[2] == null && entry[3] != null) {
      const problem = entry[3];
      now = uiLib.empty_state("alert", "Couldn't ask", problem);
    } else {
      now = uiLib.empty_state(
        "music",
        "Nothing is playing",
        `${Backend.withName(this.backend())} says nothing is playing now.`,
      );
    }
    rows = h.extended(rows, uiLib.group("Now playing", [uiLib.row([now])]));
    if (this.backend() === "LastFm") {
      rows = h.extended(
        rows,
        uiLib.group("Last.FM", [
          uiLib.row([
            uiLib.muted(
              "How to create an API key: set Application name and Application description to anything and leave the rest blank.",
            ),
          ]),
          uiLib.row([uiLib.small(uiLib.secondary("open.apikey", "Create API key"))]),
        ]),
      );
    }
    rows = h.extended(
      rows,
      uiLib.group("Service", [
        form([
          "backend",
          "username",
          "api_key",
          "instance_url",
          "instance_api_url",
          "soundcloud_key",
          "refresh_seconds",
          "clear_after",
          "back_off",
          "recent_minutes",
        ]),
      ]),
    );
    rows = h.extended(
      rows,
      uiLib.group("Status", [
        form(["name_format", "status_name", "use_listening", "state_format", "show_elapsed"]),
      ]),
    );
    rows = h.extended(
      rows,
      uiLib.group("Pictures", [form(["show_album_cover", "missing_art", "show_logo"])]),
    );
    rows = h.extended(
      rows,
      uiLib.group("Buttons", [form(["share_username", "track_button", "youtube_button"])]),
    );
    rows = h.extended(rows, uiLib.group("Hiding", [form(["hide_with_spotify", "hide_with_activity"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  listenTo(event: Event) {
    const payload = event.payload;
    const kind = event.kind;
    if (kind === "spotify_state") {
      this.spotify = h.get(payload, "playing") === true;
    } else if (kind === "game_start") {
      const name = textOf(h.get(payload, "name"));
      if (!h.contains(this.games, name)) {
        this.games = h.append(this.games, name);
      }
    } else if (kind === "game_stop") {
      const name = textOf(h.get(payload, "name"));
      h.retain(this.games, (game) => game !== name);
    } else {
      return;
    }
    if (this.withHidden() == null && this.shown == null) {
      this.poll();
    }
    this.apply();
    this.page();
  }

  activate() {
    this.host.load(manifest);
    this.page();
    this.restartTimer();
    const askResult = this.host.ask("spotify.now", {}, "spotify");
    if (askResult != null && h.has(askResult, "ok")) {
      const now = askResult.ok;
      this.spotify = h.get(now, "playing") === true;
    }
    this.poll();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    const changed = h.clone(answers.settings);
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      const asStrResult = h.as_str(tag);
      if (asStrResult === "spotify") {
        if (h.has(answer, "ok")) {
          const now = answer.ok;
          this.spotify = h.get(now, "playing") === true;
          this.apply();
          this.page();
        }
      } else if (asStrResult === "set" || asStrResult === "clear") {
        if (!!(h.has(answer, "error") || h.has(answer, "denied"))) {
          this.shown = undefined;
        }
      } else {
        this.handleReply(tag, answer);
      }
    }
    if (h.any(h.iter(changed), (key) => h.contains(ASKING, h.as_str(key)))) {
      this.refresh();
    } else if (!h.is_empty(changed)) {
      if (h.any(h.iter(changed), (key) => key === "refresh_seconds")) {
        this.restartTimer();
      }
      this.apply();
      this.page();
      if (
        h.any(h.iter(changed), (key) => h.starts_with(key, "hide_with")) &&
        this.withHidden() == null &&
        this.track == null &&
        !this.busy
      ) {
        this.poll();
      }
    }
  }

  handleTimer(tag: string) {
    if (tag === "poll") {
      this.tick();
    }
  }

  handleEvent(event: Event) {
    this.listenTo(event);
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      if (slot === "settings.page") {
        if (id === "#opened") {
          this.page();
        } else if (id === "open.apikey") {
          post("open.url", {
            url: "https://www.last.fm/api/account/create",
          });
        }
      }
    }
  }
}

export class Backend {
  static parse(text: string) {
    if (text === "listenbrainz") return "ListenBrainz";
    if (text === "listenbrainz_compatible") return "Compatible";
    return "LastFm";
  }

  /** The asset prefix of Vencord's application: `lastfm`, `listenbrainz`. */
  static withId(kind: string) {
    if (kind === "LastFm") return "lastfm";
    return "listenbrainz";
  }

  static withName(kind: string) {
    if (kind === "LastFm") return "Last.FM";
    return "ListenBrainz";
  }
}

const plugin = new Music();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
