import type { Input } from "../../kit/input";
import { UNESCAPED } from "../../kit/markers";
import { register, post, type Answer, type Batch, type Event, type Json, type Row } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_array as asArray,
  as_str as asString,
  bytes,
  chars,
  clamp,
  clone,
  equal as deepEqual,
  error as failure,
  failed,
  find as findItem,
  format as kitFormat,
  from_utf8_lossy as fromUtf8Lossy,
  get as getField,
  has as hasField,
  http_HttpRequest_get as httpGet,
  http_HttpResponse_is_success as isSuccess,
  http_body as httpBody,
  insert,
  is_ascii_alphanumeric as isAsciiAlphanumeric,
  is_object as isObject,
  is_some_and as matchesValue,
  joinText,
  json_Map_new as jsonMapNew,
  json_from_slice as jsonFromSlice,
  map as mapValue,
  map_err as mapErr,
  object as isRecord,
  otherwise as valueOr,
  parse as parseInteger,
  reason as answerReason,
  retain,
  strip_prefix as stripPrefix,
  take_while as takeWhile,
  timers_cancel as timersCancel,
  timers_every as timersEvery,
  trim_end_matches as trimEndMatches,
  trim_start_matches as trimStartMatches,
} from "../../kit/helpers";
import { Host, appNowMs, integerSetting } from "../../kit/host";
import * as ui from "../../kit/ui";

export const DISCORD_APP_ID = "1108588077900898414";
export const LASTFM_PLACEHOLDER_IMAGE_HASH = "2a96cbd8b46e442fc41c2b86b821562f";
export const LASTFM_API_KEY = "790c37d90400163a5a5fe00d6ca32ef0";
export const KEEP_MS = 15 * 60 * 1000;
export const STUCK_TICKS = 8;

/** Percent-encoding as JavaScript's `encodeURIComponent` does it. */
export function enc(text: string) {
  let out = "";
  for (const byte of bytes(text)) {
    if (isAsciiAlphanumeric(byte) || UNESCAPED.includes(byte)) {
      out += String.fromCodePoint(byte);
    } else {
      out += `%${kitFormat(byte, "02X")}`;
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
  for (const c of [...encoded]) {
    if ("!()*-~".includes(c)) {
      out += "%5C";
    }
    out += c;
  }
  return out;
}

/** Vencord's YouTube fallback for a cover: the video's thumbnail. */
export function youtubeThumbnail(url: string) {
  const rest = trimStartMatches(trimStartMatches(trimStartMatches(url.trim(), "https:"), "http:"), "//");
  const nextRest = stripPrefix(rest, "www.") ?? stripPrefix(rest, "m.") ?? rest;
  let id;
  const short = stripPrefix(nextRest, "youtu.be/");
  if (short != null) {
    id = short;
  } else {
    const path = stripPrefix(nextRest, "youtube.com/") ?? stripPrefix(nextRest, "youtube-nocookie.com/");
    if (path != null) {
      const at = findItem(path, "v=");
      if (at != null) {
        id = path.slice(at + 2);
      } else {
        const prefix = ["embed/", "live/", "v/"].find((p) => path.startsWith(p));
        const embed = prefix ? path.slice(prefix.length) : undefined;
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
  const nextId = joinText(takeWhile(chars(id), (c) => isAsciiAlphanumeric(c) || c === "_" || c === "-"));
  if (nextId.length === 0) return "";
  return `https://i.ytimg.com/vi/${nextId}/maxresdefault.jpg`;
}

export function https(url: string) {
  const rest = stripPrefix(url, "http://");
  if (rest != null) {
    return `https://${rest}`;
  } else return url;
}

export function textOf(value: Json) {
  return asString(value) ?? "";
}

/** What Last.fm's `user.getrecenttracks` says is playing: `Ok(None)` for nothing. A scrobble that carries no now-playing mark counts when it is at most `recent_minutes` old (BetterDiscord's fix for Deezer). */
export function parseLastfm(body: Json, nowMs: number, recentMinutes: number) {
  const code = getField(body, "error");
  if (code != null) return failure(`Last.fm: ${asString(getField(body, "message")) ?? String(code)}`);
  let first;
  const tracks = getField(body, "recenttracks")?.track;
  if (Array.isArray(tracks)) {
    first = tracks?.[0];
  } else if (isRecord(tracks)) {
    first = tracks;
  } else {
    first = undefined;
  }
  const nextEntry = first;
  if (nextEntry == null) return;
  const track = nextEntry;
  const marked =
    matchesValue(asString(track?.["@attr"]?.nowplaying), (v) => v === "true") ||
    track?.["@attr"]?.nowplaying === true;
  if (!marked) {
    const played = andThen(asString(track?.date?.uts), (uts) => parseInteger(uts)) ?? 0;
    const age = Math.max(0, nowMs - played * 1000);
    if (recentMinutes === 0 || played === 0 || age > recentMinutes * 60_000) return;
  }
  const image =
    mapValue(
      andThen(asArray(track?.image), (sizes) => sizes.find((size) => size?.size === "large")),
      (size) => textOf(getField(size, "#text")),
    ) ?? [];
  const name = textOf(track?.name);
  const artist = textOf(track?.artist?.["#text"]);
  return Object.assign(new Track(), {
    name: !name?.length ? "Unknown" : name,
    artist: !artist?.length ? "Unknown" : artist,
    album: textOf(track?.album?.["#text"]),
    track_url: textOf(track?.url),
    image: https(image),
  });
}

/** What ListenBrainz's `playing-now` says: the song and its MusicBrainz ids. */
export function parseListenbrainz(body: Json) {
  const listens = asArray(getField(body, "payload")?.listens);
  if (listens == null) return;
  const listen = listens?.[0];
  if (listen == null) return;
  if (listen?.playing_now !== true || !isObject(listen?.track_metadata)) return;
  const meta = listen?.track_metadata;
  const extra = meta?.additional_info;
  const name = textOf(meta?.track_name);
  const service =
    [extra?.music_service_name, extra?.submission_client].map((v) => textOf(v)).find((v) => !!v?.length) ??
    "";
  const track = Object.assign(new Track(), {
    name: !name?.length ? "Unknown" : name,
    artist: textOf(meta?.artist_name),
    album: !textOf(meta?.release_name)?.length ? "Unknown" : textOf(meta?.release_name),
    service,
  });
  const info = Object.assign(new Info(), {
    recording: textOf(extra?.recording_mbid),
    release: textOf(extra?.release_mbid),
    release_group: textOf(extra?.release_group_mbid),
    artist: mapValue(asArray(extra?.artist_mbids)?.[0], textOf) ?? [],
    origin_url: textOf(extra?.origin_url),
    isrc: textOf(extra?.isrc),
    release_name: textOf(extra?.release_name),
    release_raw: textOf(meta?.release_name),
  });
  return [track, info] as const;
}

/** The song's own address from a Last.fm page: its YouTube link. */
export function youtubeLink(page: string) {
  const position = findItem(page, 'data-youtube-url="');
  if (position == null) return;
  const start = position + 'data-youtube-url="'.length;
  const end = findItem(page.slice(start), '"');
  if (end == null) return;
  const link = page.slice(start, start + end).replaceAll("&amp;", "&");
  return link.startsWith("https://") || link.startsWith("http://") ? link : undefined;
}

/** BetterDiscord's SoundCloud lookup: the first result, if its title holds the song's name. */
export function soundcloudLink(body: Json, name: string) {
  const collection = asArray(getField(body, "collection"));
  if (collection == null) return;
  const first = collection?.[0];
  if (first == null) return;
  const track =
    first.kind === "track"
      ? first
      : first.kind === "playlist"
        ? asArray(first.tracks)?.find((t) => asString(t?.title)?.includes(name))
        : undefined;
  if (asString(track?.title)?.includes(name)) return textOf(track.permalink_url) || undefined;
}

export function fill(template: string, track: Track) {
  return template
    .replaceAll("{artist}", () => track.artist)
    .replaceAll("{album}", () => track.album)
    .replaceAll("{title}", () => track.name);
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
  const nextName = [...name.trim()].slice(0, 128).join("");
  if (nextName.length === 0) return "Music";
  return nextName;
}

/** The large picture's key or address, if the song has one worth showing. */
export function largeImage(track: Track, showCover: boolean, missing: string) {
  if (showCover && track.image.length !== 0 && !track.image.includes(LASTFM_PLACEHOLDER_IMAGE_HASH))
    return track.image;
  return missing === "placeholder" ? "placeholder" : undefined;
}

export function clip(text: string, most: number) {
  return [...text.trim()].slice(0, most).join("");
}

/** Where a user's page on the service is. */
export function userUrl(backend: string, username: string, instance: string) {
  if (backend === "LastFm") return `https://www.last.fm/user/${username}`;
  if (backend === "ListenBrainz") return `https://listenbrainz.org/user/${username}`;
  if (backend === "Compatible") return `${trimEndMatches(instance, "/")}/user/${username}`;
}

/** The `activity.set` payload for this song and these settings. */
export function activity(get: (key: string) => string, track: Track, started: number) {
  const backend = Backend.parse(get("backend"));
  const flag = (key: string) => get(key) === "true";
  const out = jsonMapNew();
  out.application_id = DISCORD_APP_ID;
  out.name = statusName(get("name_format"), get("status_name"), track);
  out.kind = flag("use_listening") ? "listening" : "playing";
  out.details = clip(track.name, 128);
  let state;
  const text = asString(get("state_format"));
  if (text === "artist_album" && track.album.length !== 0 && track.artist.length !== 0) {
    state = `${track.artist} - ${track.album}`;
  } else if (text === "album" && track.album.length !== 0) {
    state = track.album;
  } else {
    state = track.artist;
  }
  if (!!state.trim()?.length) {
    out.state = clip(state, 128);
  }
  if (track.album.length !== 0) {
    out.large_text = clip(track.album, 128);
  }
  const image = largeImage(track, flag("show_album_cover"), get("missing_art"));
  if (image != null) {
    out.large_image = image;
    if (flag("show_logo")) {
      out.small_image = `${Backend.withId(backend)}-small`;
      out.small_text = Backend.withId(backend);
    }
  } else {
    out.large_image = `${Backend.withId(backend)}-large`;
  }
  if (flag("show_elapsed") && started > 0) {
    out.start_ms = started;
  }
  const buttons: {
    label: string;
    url: string | undefined;
  }[] = [];
  const name = Backend.withName(backend);
  if (flag("share_username") && !!get("username")?.length) {
    buttons.push({
      label: `${name} Profile`,
      url: userUrl(backend, get("username"), get("instance_url")),
    });
  }
  function addLink(label: string, address: string) {
    if (buttons.length === 2 || !address) return;
    const url = https(address);
    if (url.startsWith("https://")) buttons.push({ label, url });
  }
  if (flag("track_button")) addLink(`Open on ${name}`, track.track_url);
  if (flag("youtube_button")) addLink("Listen on YouTube", track.youtube);
  if (get("soundcloud_key")) addLink("Listen on Soundcloud", track.soundcloud);
  if (buttons.length !== 0) {
    out.buttons = buttons;
  }
  return out;
}

export function httpOf(answer: Answer) {
  let entry;
  if (hasField(answer, "ok")) {
    const value = answer.ok;
    entry = value;
  } else if (hasField(answer, "error")) {
    const message = answerReason(answer);
    return failure(message);
  } else if (hasField(answer, "denied")) {
    const reason = answerReason(answer);
    return failure(reason);
  } else if (answer === "unsupported") {
    return failure("this Yapfast can't make the request");
  } else {
    return failure("an answer this plugin didn't expect");
  }
  const response = mapErr(entry, (error: unknown) => `the answer made no sense: ${error}`);
  if (failed(response)) return response;
  const body = mapErr(httpBody(response), (error: unknown) => String(error));
  if (failed(body)) return body;
  const parsed = valueOr(jsonFromSlice(body), (item: unknown) => fromUtf8Lossy(body));
  return [response, parsed];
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
const host = new Host();

/** The song now playing, once its lookups are done. */
let currentTrack: Track | undefined = undefined;

/** What the page says when nothing is shown: a problem, or why it's hidden. */
let currentProblem: string | undefined = undefined;

/** When the song was first seen, for the time played. */
let currentStarted = 0;
let shown: Json | undefined = undefined;
let spotify = false;
const games: string[] = [];

/** A poll is out; `generation` tells its answers from older ones. */
let busy = false;
let stuck = 0;
let currentGeneration = 0;
let job = new Job();

/** Ticks to leave alone after a failure, and failures in a row. */
let skip = 0;
let failures = 0;

/** Finished songs and covers, kept 15 minutes: (when, what). */
let done: Record<string, [number, Track]> = Object.create(null);
let covers: Record<string, [number, string | undefined]> = Object.create(null);

/** The key of the song `track` is, and the (still unfinished) one being looked up. */
let playingKey = "";

function selectedBackend() {
  return Backend.parse(host.string("backend"));
}

function readSetting(key: string) {
  return String(host.setting(key) ?? "");
}
/** The ListenBrainz addresses: (instance, API). */
function bases() {
  if (selectedBackend() === "Compatible")
    return [
      trimEndMatches(host.string("instance_url"), "/"),
      trimEndMatches(host.string("instance_api_url"), "/"),
    ];
  return ["https://listenbrainz.org", "https://api.listenbrainz.org"];
}

/** Why nothing is asked now: no username, or a self-hosted server with no addresses. */
function unready() {
  if (host.string("username").trim().length === 0) return "Enter your username to start.";
  if (
    selectedBackend() === "Compatible" &&
    (host.string("instance_url").length === 0 || host.string("instance_api_url").length === 0)
  )
    return "Provide both the API Base URL and the Instance Base URL for your custom ListenBrainz instance, or switch back to ListenBrainz or Last.FM.";
}

/** Why the presence is hidden, if it is. */
function withHidden() {
  if (host.boolean("hide_with_spotify") && spotify) return "Hidden while Spotify is playing.";
  if (host.boolean("hide_with_activity") && games.length !== 0) return "Hidden while you're playing a game.";
}

function intervalMs() {
  return Math.trunc(clamp(integerSetting(host, "refresh_seconds"), 15, 300)) * 1000;
}

function restartTimer() {
  timersCancel("poll");
  timersEvery(intervalMs(), "poll");
}

/** The timer: ask what plays, unless it's pointless or the service needs a rest. */
function tick() {
  if (busy) {
    stuck += 1;
    if (stuck < STUCK_TICKS) return;
    busy = false;
  }
  if (skip > 0) {
    skip -= 1;
    return;
  }
  poll();
}

function poll() {
  if (unready() != null || withHidden() != null) return;
  currentGeneration += 1;
  busy = true;
  stuck = 0;
  const user = enc(host.string("username").trim());
  let request;
  const backendValue = selectedBackend();
  if (backendValue === "LastFm") {
    const key = host.string("api_key");
    const nextKey = key.trim().length === 0 ? LASTFM_API_KEY : key.trim();
    request = httpGet(
      `https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&api_key=${enc(nextKey)}&user=${user}&limit=1&format=json`,
    );
  } else {
    request = httpGet(`${bases()[1]}/1/user/${user}/playing-now`);
  }
  fetch(request, "now", 0);
}

function fetch(request: object, kind: string, index: number) {
  const tag = `${kind}:${currentGeneration}:${index}`;
  const answer = host.ask("http.fetch", request, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}

/** An answer to one of the requests above. */
function handleReply(tag: string, answer: Answer) {
  const [kind, generationText, indexText] = tag.split(":");
  const generation = parseInteger(generationText);
  const index = parseInteger(indexText) ?? 0;
  if (generation !== currentGeneration || !busy) return;
  if (kind === "now") {
    const parseNowValue = parseNow(answer);
    if (!failed(parseNowValue) && parseNowValue != null) {
      const [track, info] = parseNowValue;
      withFound(track, info);
    } else if (!failed(parseNowValue) && parseNowValue == null) {
      finish(undefined);
    } else if (failed(parseNowValue)) {
      const problem = parseNowValue.failure;
      fail(problem);
    }
  } else if (kind === "mb") {
    mbAnswer(index, answer);
  } else if (kind === "cover") {
    coverAnswer(index, answer);
  } else if (kind === "youtube") {
    const httpReply = httpOf(answer);

    if (!failed(httpReply)) {
      const [response, page] = httpReply;
      if (isSuccess(response) && typeof page === "string") {
        job.track.youtube = youtubeLink(page) ?? "";
      }
    }
    afterLastfmPage();
  } else if (kind === "soundcloud") {
    const httpReply = httpOf(answer);
    if (!failed(httpReply)) {
      const [response, body] = httpReply;
      if (isSuccess(response)) {
        job.track.soundcloud = soundcloudLink(body, job.track.name) ?? "";
      }
    }
    finishJob();
  }
}

function parseNow(answer: Answer) {
  const result = httpOf(answer);
  if (failed(result)) return result;
  const [response, body] = result;
  const now = appNowMs();
  if (selectedBackend() === "LastFm") {
    if (!isSuccess(response) && getField(body, "error") == null)
      return failure(`Last.fm answered with error ${response.status}.`);
    const recent = Math.trunc(Math.max(integerSetting(host, "recent_minutes"), 0));
    const track = parseLastfm(body, now, recent);
    if (!track || failed(track)) return track;
    return [track, new Info()] as const;
  }
  if (response.status === 204) return;
  if (!isSuccess(response))
    return failure(`${Backend.withName(selectedBackend())} answered with error ${response.status}.`);
  return parseListenbrainz(body);
}

/** The service named a song: reuse what is known of it, or look it up. */
function withFound(track: Track, info: Info) {
  const key = `${track.withKey()}{${info.recording}`;
  const now = appNowMs();
  const stored = getField(done, key);
  if (stored != null) {
    const [at, kept] = stored;
    if (Math.max(0, now - at) < KEEP_MS) {
      const nextKept = clone(kept);
      finish(nextKept);
      return;
    }
  }
  job = Object.assign(new Job(), {
    track,
    info,
  });
  if (selectedBackend() === "LastFm") return lastfmLookups();
  listenbrainzLookups();
}

function lastfmLookups() {
  const url = job.track.track_url;
  if (host.boolean("youtube_button") && url.startsWith("https://")) return fetch(httpGet(url), "youtube", 0);
  afterLastfmPage();
}

function afterLastfmPage() {
  const key = host.string("soundcloud_key");
  if (key.trim().length !== 0 && job.track.name.length !== 0) {
    const t = job.track;
    const query = t.album.length === 0 ? t.artist : `${t.artist} - ${t.album}`;
    const url = `https://api-v2.soundcloud.com/search?q=${enc(`${query} - ${t.name}`)}&facet=model&limit=1&offset=0&linked_partitioning=1&app_version=1657010671&app_locale=en`;
    const token = key.trim();
    const nextToken = token.startsWith("OAuth ") ? token : `OAuth ${token}`;
    return fetch(httpGet(url).withHeader("Authorization", nextToken), "soundcloud", 0);
  }
  finishJob();
}

/** Vencord's `getUrls`: with the recording's id the links are known and only a cover is looked for; without, MusicBrainz is searched (by ISRC, then by name). */
function listenbrainzLookups() {
  const basesValue = bases();
  const instance = basesValue[0];
  const info = job.info;
  if (!!info.recording?.length) {
    const t = job.track;
    t.track_url = `${instance}/track/${info.recording}`;
    job.covers = [
      ["release", info.release],
      ["release-group", info.release_group],
    ]
      .filter((item) => {
        const id = item[1];
        return !!id?.length;
      })
      .map(([kind, id]) => `/${kind}/${id}`);
    return cover(0);
  }
  const t = job.track;
  const name = mbQuery(t.artist, t.name, info.release_raw);
  job.queries = !info.isrc?.length ? [name] : [escapeLucene(enc(`isrc:${info.isrc}`)), name];
  mb(0);
}

function mb(index: number) {
  const stored = getField(job.queries, index);
  if (stored == null) {
    job.track.image = youtubeThumbnail(job.info.origin_url);
    return finishJob();
  }
  const query = stored;
  const url = `https://musicbrainz.org/ws/2/recording/?fmt=json&limit=1&query=${query}`;
  fetch(httpGet(url), "mb", index);
}

function mbAnswer(index: number, answer: Answer) {
  let recording;
  const httpReply = httpOf(answer);
  if (!failed(httpReply) && isSuccess(httpReply[0])) {
    const [, body] = httpReply;
    recording = asArray(body?.recordings)?.[0];
  } else {
    recording = undefined;
  }
  const entry = recording;
  if (entry == null) return mb(index + 1);
  const basesValue = bases();
  const instance = basesValue[0];
  const releaseName = job.info.release_raw;
  const release =
    andThen(
      asArray(entry?.releases),
      (all) => all.find((r) => asString(r?.title) === releaseName) ?? all?.[0],
    ) ?? null;
  const id = textOf(entry?.id);
  const t = job.track;
  if (!!id?.length) {
    t.track_url = `${instance}/track/${id}/`;
  }
  t.album = job.info.release_name || textOf(release?.title) || "Unknown";
  const releaseId = textOf(release?.id);
  const groupId = textOf(release?.["release-group"]?.id);
  job.covers = [
    ["release", releaseId],
    ["release-group", groupId],
  ]
    .filter((item) => {
      const nextId = item[1];
      return !!nextId?.length;
    })
    .map(([kind, nextId]) => `/${kind}/${nextId}`);
  cover(0);
}

function cover(index: number): void {
  const saved = getField(job.covers, index);
  if (saved == null) {
    job.track.image = youtubeThumbnail(job.info.origin_url);
    return finishJob();
  }
  const path = saved;
  const now = appNowMs();
  const stored = getField(covers, path);
  if (stored != null) {
    const [at, kept] = stored;
    if (Math.max(0, now - at) < KEEP_MS) {
      const image = clone(kept);
      if (image != null) {
        job.track.image = image;
        finishJob();
      } else return cover(index + 1);
    }
  }
  fetch(httpGet(`https://coverartarchive.org${path}`), "cover", index);
}

function coverAnswer(index: number, answer: Answer) {
  const path = getField(job.covers, index) ?? "";
  let image;
  const httpReply = httpOf(answer);
  if (!failed(httpReply) && isSuccess(httpReply[0])) {
    const [, body] = httpReply;
    image = mapValue(asString(body?.images?.[0]?.thumbnails?.large), https);
  } else {
    image = undefined;
  }
  if (Object.keys(covers).length > 64) {
    covers = Object.create(null);
  }
  insert(covers, path, [appNowMs(), image]);
  const nextImage = image;
  if (nextImage != null) {
    job.track.image = nextImage;
    finishJob();
  } else {
    cover(index + 1);
  }
}

function finishJob() {
  const track = job.track;
  job.track = new Track();
  const key = `${track.withKey()}{${job.info.recording}`;
  if (Object.keys(done).length > 64) {
    done = Object.create(null);
  }
  insert(done, key, [appNowMs(), clone(track)]);
  finish(track);
}

/** A poll came to an end: nothing is playing, or this is. */
function finish(track: Track | undefined) {
  busy = false;
  failures = 0;
  skip = 0;
  currentProblem = undefined;
  if (track != null) {
    const key = track.withKey();
    if (key !== playingKey) {
      currentStarted = appNowMs();
      playingKey = key;
    }
  } else {
    playingKey = "";
  }
  currentTrack = track;
  apply();
  drawPage();
}

/** A poll failed: quiet, asked less and less often, cleared after a few. */
function fail(problem: string) {
  busy = false;
  failures += 1;
  skip = host.boolean("back_off") ? Math.min((1 << Math.min(failures, 4)) - 1, 15) : 0;
  currentProblem = problem;
  if (failures >= Math.trunc(clamp(integerSetting(host, "clear_after"), 1, 10))) {
    currentTrack = undefined;
    playingKey = "";
    apply();
  }
  drawPage();
}

/** Makes the activity what the settings and the song say. */
function apply() {
  let wanted;
  const entry = [currentTrack, withHidden(), unready()] as const;
  if (entry[0] != null && entry[1] == null && entry[2] == null) {
    const track = entry[0];
    wanted = activity(readSetting, track, currentStarted);
  } else {
    wanted = undefined;
  }
  if (deepEqual(wanted, shown)) return;
  const payload = wanted;
  if (payload != null) {
    host.ask("activity.set", payload, "set");
  } else {
    host.ask("activity.clear", {}, "clear");
  }
  shown = wanted;
}

/** A setting that changes what is asked: forget what's known and ask now. */
function refresh() {
  done = Object.create(null);
  covers = Object.create(null);
  currentGeneration += 1;
  busy = false;
  skip = 0;
  failures = 0;
  currentProblem = undefined;
  currentTrack = undefined;
  playingKey = "";
  apply();
  poll();
  drawPage();
}

function drawPage() {
  const rows: Row[] = [];
  const form = (keys: string[]) => ui.row([ui.settings_form(keys)]);
  let now;
  const entry = [unready(), withHidden(), currentTrack, currentProblem] as const;
  if (entry[0] != null) {
    const why = entry[0];
    now = ui.empty_state("music", "No song yet", why);
  } else if (entry[0] == null && entry[1] != null) {
    const why = entry[1];
    now = ui.empty_state("eye-off", "Not shown", why);
  } else if (entry[0] == null && entry[1] == null && entry[2] != null) {
    const track = entry[2];
    const sub = [track.artist, track.album].filter((s) => !!s?.length).join(" - ");
    const picture =
      track.image.startsWith("https://") && !track.image.includes(LASTFM_PLACEHOLDER_IMAGE_HASH)
        ? track.image
        : "";
    now = ui.list_row(picture, track.name, sub, false, []);
  } else if (entry[0] == null && entry[1] == null && entry[2] == null && entry[3] != null) {
    const problem = entry[3];
    now = ui.empty_state("alert", "Couldn't ask", problem);
  } else {
    now = ui.empty_state(
      "music",
      "Nothing is playing",
      `${Backend.withName(selectedBackend())} says nothing is playing now.`,
    );
  }
  rows.push(...ui.group("Now playing", [ui.row([now])]));
  if (selectedBackend() === "LastFm") {
    rows.push(
      ...ui.group("Last.FM", [
        ui.row([
          ui.muted(
            "How to create an API key: set Application name and Application description to anything and leave the rest blank.",
          ),
        ]),
        ui.row([ui.small(ui.secondary("open.apikey", "Create API key"))]),
      ]),
    );
  }
  rows.push(
    ...ui.group("Service", [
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
  rows.push(
    ...ui.group("Status", [
      form(["name_format", "status_name", "use_listening", "state_format", "show_elapsed"]),
    ]),
  );
  rows.push(...ui.group("Pictures", [form(["show_album_cover", "missing_art", "show_logo"])]));
  rows.push(...ui.group("Buttons", [form(["share_username", "track_button", "youtube_button"])]));
  rows.push(...ui.group("Hiding", [form(["hide_with_spotify", "hide_with_activity"])]));
  ui.set_slot("settings.page", ui.tree(rows));
}

function listenTo(event: Event) {
  const payload = event.payload;
  const kind = event.kind;
  if (kind === "spotify_state") {
    spotify = getField(payload, "playing") === true;
  } else if (kind === "game_start") {
    const name = textOf(getField(payload, "name"));
    if (!games.includes(name)) {
      games.push(name);
    }
  } else if (kind === "game_stop") {
    const name = textOf(getField(payload, "name"));
    retain(games, (game) => game !== name);
  } else {
    return;
  }
  if (withHidden() == null && shown == null) {
    poll();
  }
  apply();
  drawPage();
}

function activate(): undefined {
  host.load(manifest);
  drawPage();
  restartTimer();
  const reply = host.ask("spotify.now", {}, "spotify");
  if (reply != null && hasField(reply, "ok")) {
    const now = reply.ok;
    spotify = getField(now, "playing") === true;
  }
  poll();
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  const changed = answers.settings;
  for (const [tag, answer] of answers.replies) {
    const replyTag = asString(tag);
    if (replyTag === "spotify") {
      if (hasField(answer, "ok")) {
        const now = answer.ok;
        spotify = getField(now, "playing") === true;
        apply();
        drawPage();
      }
    } else if (replyTag === "set" || replyTag === "clear") {
      if (!!(hasField(answer, "error") || hasField(answer, "denied"))) {
        shown = undefined;
      }
    } else {
      handleReply(tag, answer);
    }
  }
  if (changed.some((key) => ASKING.includes(asString(key)))) {
    refresh();
  } else if (!!changed?.length) {
    if (changed.some((key) => key === "refresh_seconds")) {
      restartTimer();
    }
    apply();
    drawPage();
    if (
      changed.some((key) => key.startsWith("hide_with")) &&
      withHidden() == null &&
      currentTrack == null &&
      !busy
    ) {
      poll();
    }
  }
}

function handleTimer(tag: string) {
  if (tag === "poll") {
    tick();
  }
}

function handleEvent(event: Event) {
  listenTo(event);
}

function handleInput(input: Input): undefined {
  if (input.kind === "widget") {
    const slot = input.slot;
    const id = input.id;
    if (slot === "settings.page") {
      if (id === "#opened") {
        drawPage();
      } else if (id === "open.apikey") {
        post("open.url", {
          url: "https://www.last.fm/api/account/create",
        });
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

register({
  activate,
  input: handleInput,
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
