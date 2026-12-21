import * as fileBytes from "../../kit/markers";
import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export const DISCORD_APP_ID = "1108588077900898414";
export const LASTFM_PLACEHOLDER_IMAGE_HASH = "2a96cbd8b46e442fc41c2b86b821562f";
export const LASTFM_API_KEY = "790c37d90400163a5a5fe00d6ca32ef0";
export const KEEP_MS = 15 * 60 * 1000;
export const STUCK_TICKS = 8;
export function enc(text) {
  let out = "";
  for (const item1 of h.items(h.bytes(text))) {
    let byte = item1;
    if (h.is_ascii_alphanumeric(byte) || h.contains(fileBytes.UNESCAPED, byte)) {
      out = h.append(out, String.fromCodePoint(byte));
    } else {
      out += `%${h.format(byte, "02X")}`;
    }
  }
  return out;
}
export function mb_query(artist, track, release) {
  let release2;
  if (h.is_empty(release)) {
    release2 = "";
  } else {
    release2 = ` AND release:\"${release}\"`;
  }

  return escape_lucene(enc(`artist:\"${artist}\" AND recording:\"${track}\"${release2}`));
}
export function escape_lucene(encoded) {
  let out = "";
  for (const item3 of h.items(h.chars(encoded))) {
    let c = item3;
    if (h.contains("!()*-~", c)) {
      out += "%5C";
    }

    out = h.append(out, c);
  }
  return out;
}
export function youtube_thumbnail(url) {
  let rest = h.trim_start_matches(
    h.trim_start_matches(h.trim_start_matches(url.trim(), "https:"), "http:"),
    "//",
  );
  let rest4 = h.otherwise(h.strip_prefix(rest, "www."), () => h.strip_prefix(rest, "m.")) ?? rest;
  let id5;
  {
    let short = h.strip_prefix(rest4, "youtu.be/");
    if (short != null) {
      id5 = short;
    } else {
      let value7;
      let path;
      if (
        ((value7 = h.otherwise(h.strip_prefix(rest4, "youtube.com/"), () =>
          h.strip_prefix(rest4, "youtube-nocookie.com/"),
        )),
        value7 != null) &&
        ((path = value7), true)
      ) {
        let at = h.find(path, "v=");
        if (at != null) {
          id5 = path.slice(at + 2, undefined);
        } else {
          let value9;
          let embed;
          if (
            ((value9 = h.find_map(h.iter(["embed/", "live/", "v/"]), (p) => h.strip_prefix(path, p))),
            value9 != null) &&
            ((embed = value9), true)
          ) {
            id5 = embed;
          } else {
            return "";
          }
        }
      } else {
        return "";
      }
    }
  }
  let id10 = h.joinText(
    h.take_while(h.chars(id5), (c) => h.is_ascii_alphanumeric(c) || h.equal(c, "_") || h.equal(c, "-")),
  );
  if (h.is_empty(id10)) {
    return "";
  } else {
    return `https://i.ytimg.com/vi/${id10}/maxresdefault.jpg`;
  }
}
export function https(url) {
  const value11 = h.strip_prefix(url, "http://");
  if (value11 != null) {
    let rest = value11;
    return `https://${rest}`;
  } else if (value11 == null) {
    return url;
  }
}
export function text_of(value) {
  return h.as_str(value) ?? "";
}
export function parse_lastfm(body, now_ms, recent_minutes) {
  {
    let code = h.get(body, "error");
    if (code != null) {
      return h.error(`Last.fm: ${h.as_str(body?.["message"]) ?? h.to_string(code)}`);
    }
  }
  let first13;
  {
    const value14 = body?.["recenttracks"]?.["track"];
    if (Array.isArray(value14)) {
      let tracks = value14;
      first13 = h.first(tracks);
    } else if (h.object(value14)) {
      let one = value14;
      first13 = one;
    } else {
      first13 = undefined;
    }
  }
  let value15 = first13;
  if (!(value15 != null)) {
    return undefined;
  }
  let track = value15;
  let marked =
    h.is_some_and(h.as_str(track?.["@attr"]?.["nowplaying"]), (v) => h.equal(v, "true")) ||
    h.equal(track?.["@attr"]?.["nowplaying"], true);
  if (!marked) {
    let played = h.and_then(h.as_str(track?.["date"]?.["uts"]), (uts) => h.ok(h.parse(uts))) ?? 0;
    let age = h.saturating_sub(now_ms, played * 1000);
    if (h.equal(recent_minutes, 0) || h.equal(played, 0) || age > recent_minutes * 60_000) {
      return undefined;
    }
  }

  let image =
    h.map(
      h.and_then(h.as_array(track?.["image"]), (sizes) =>
        h.find(h.iter(sizes), (size) => h.equal(size?.["size"], "large")),
      ),
      (size) => text_of(size?.["#text"]),
    ) ?? [];
  let name = text_of(track?.["name"]);
  let artist = text_of(track?.["artist"]?.["#text"]);
  return Object.assign(new Track(), {
    name: (() => {
      if (h.is_empty(name)) {
        return "Unknown";
      } else {
        return name;
      }
    })(),
    artist: (() => {
      if (h.is_empty(artist)) {
        return "Unknown";
      } else {
        return artist;
      }
    })(),
    album: text_of(track?.["album"]?.["#text"]),
    track_url: text_of(track?.["url"]),
    image: https(image),
  });
}
export function parse_listenbrainz(body) {
  try {
    let listen = h.requireValue(h.first(h.requireValue(h.as_array(body?.["payload"]?.["listens"]))));
    if (!h.equal(listen?.["playing_now"], true) || !h.is_object(listen?.["track_metadata"])) {
      return undefined;
    }

    let meta = listen?.["track_metadata"];
    let extra = meta?.["additional_info"];
    let name = text_of(meta?.["track_name"]);
    let service =
      h.find(
        h.map(h.iter([extra?.["music_service_name"], extra?.["submission_client"]]), (v) => text_of(v)),
        (v) => !h.is_empty(v),
      ) ?? "";
    let track = Object.assign(new Track(), {
      name: (() => {
        if (h.is_empty(name)) {
          return "Unknown";
        } else {
          return name;
        }
      })(),
      artist: text_of(meta?.["artist_name"]),
      album: (() => {
        if (h.is_empty(text_of(meta?.["release_name"]))) {
          return "Unknown";
        } else {
          return text_of(meta?.["release_name"]);
        }
      })(),
      service: service,
    });
    let info = Object.assign(new Info(), {
      recording: text_of(extra?.["recording_mbid"]),
      release: text_of(extra?.["release_mbid"]),
      release_group: text_of(extra?.["release_group_mbid"]),
      artist:
        h.map(
          h.and_then(h.as_array(extra?.["artist_mbids"]), (ids) => h.first(ids)),
          text_of,
        ) ?? [],
      origin_url: text_of(extra?.["origin_url"]),
      isrc: text_of(extra?.["isrc"]),
      release_name: text_of(extra?.["release_name"]),
      release_raw: text_of(meta?.["release_name"]),
    });
    return [track, info];
  } catch (error) {
    return h.propagate(error);
  }
}
export function youtube_link(page) {
  try {
    let start = h.requireValue(h.find(page, 'data-youtube-url="')) + h.len('data-youtube-url="');
    let end = h.requireValue(h.find(page.slice(start, undefined), '"'));
    let link = h.replace(page.slice(start, start + end), "&amp;", "&");
    return h.starts_with(link, "https://") || h.starts_with(link, "http://") ? link : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export function soundcloud_link(body, name) {
  try {
    let first = h.requireValue(h.first(h.requireValue(h.as_array(body?.["collection"]))));
    return h.filter(
      (() => {
        const value16 = h.requireValue(h.as_str(first?.["kind"]));
        if (value16 === "track") {
          return h.contains(h.requireValue(h.as_str(first?.["title"])), name)
            ? (() => text_of(first?.["permalink_url"]))()
            : undefined;
        } else if (value16 === "playlist") {
          return h.map(
            h.find(h.iter(h.requireValue(h.as_array(first?.["tracks"]))), (t) =>
              h.is_some_and(h.as_str(t?.["title"]), (title) => h.contains(title, name)),
            ),
            (t) => text_of(t?.["permalink_url"]),
          );
        } else {
          return undefined;
        }
      })(),
      (link) => !h.is_empty(link),
    );
  } catch (error) {
    return h.propagate(error);
  }
}
export function fill(template, track) {
  return h.replace(
    h.replace(h.replace(template, "{artist}", track.artist), "{album}", track.album),
    "{title}",
    track.name,
  );
}
export function status_name(format, custom, track) {
  let custom17 = () => fill(custom, track);
  let name18;
  {
    const value19 = format;
    if (value19 === "artist_first") {
      name18 = `${track.artist} - ${track.name}`;
    } else if (value19 === "song_first") {
      name18 = `${track.name} - ${track.artist}`;
    } else if (value19 === "artist") {
      name18 = h.clone(track.artist);
    } else if (value19 === "song") {
      name18 = h.clone(track.name);
    } else if (value19 === "album" && (() => !h.is_empty(track.album))()) {
      name18 = h.clone(track.album);
    } else if (value19 === "service_name" && (() => !h.is_empty(track.service))()) {
      name18 = h.clone(track.service);
    } else {
      name18 = custom17();
    }
  }
  let name20 = h.joinText(h.chars(name18.trim()).take(128));
  if (h.is_empty(name20)) {
    return "Music";
  } else {
    return name20;
  }
}
export function large_image(track, show_cover, missing) {
  if (show_cover && !h.is_empty(track.image) && !h.contains(track.image, LASTFM_PLACEHOLDER_IMAGE_HASH)) {
    return h.clone(track.image);
  }

  return h.equal(missing, "placeholder") ? (() => "placeholder")() : undefined;
}
export function clip(text, most) {
  return h.joinText(h.chars(text.trim()).take(most));
}
export function user_url(backend, username, instance) {
  const value21 = backend;
  if (value21 === "LastFm") {
    return `https://www.last.fm/user/${username}`;
  } else if (value21 === "ListenBrainz") {
    return `https://listenbrainz.org/user/${username}`;
  } else if (value21 === "Compatible") {
    return `${h.trim_end_matches(instance, "/")}/user/${username}`;
  }
}
export function activity(get, track, started) {
  let backend = Backend.parse(get("backend"));
  let flag = (key) => h.equal(get(key), "true");
  let out = h.json_Map_new();
  h.insert(out, "application_id", DISCORD_APP_ID);
  h.insert(out, "name", status_name(get("name_format"), get("status_name"), track));
  h.insert(
    out,
    "kind",
    (() => {
      if (flag("use_listening")) {
        return "listening";
      } else {
        return "playing";
      }
    })(),
  );
  h.insert(out, "details", clip(track.name, 128));
  let state22;
  {
    const value23 = h.as_str(get("state_format"));
    if (value23 === "artist_album" && (() => !h.is_empty(track.album) && !h.is_empty(track.artist))()) {
      state22 = `${track.artist} - ${track.album}`;
    } else if (value23 === "album" && (() => !h.is_empty(track.album))()) {
      state22 = h.clone(track.album);
    } else {
      state22 = h.clone(track.artist);
    }
  }
  if (!h.is_empty(state22.trim())) {
    h.insert(out, "state", clip(state22, 128));
  }

  if (!h.is_empty(track.album)) {
    h.insert(out, "large_text", clip(track.album, 128));
  }

  {
    const value24 = large_image(track, flag("show_album_cover"), get("missing_art"));
    if (value24 != null) {
      let image = value24;

      h.insert(out, "large_image", image);
      if (flag("show_logo")) {
        h.insert(out, "small_image", `${Backend.prototype.$id.call(backend)}-small`);
        h.insert(out, "small_text", Backend.prototype.$id.call(backend));
      }
    } else if (value24 == null) {
      h.insert(out, "large_image", `${Backend.prototype.$id.call(backend)}-large`);
    }
  }
  if (flag("show_elapsed") && started > 0) {
    h.insert(out, "start_ms", started);
  }

  let buttons = [];
  let name = Backend.prototype.$name.call(backend);
  if (flag("share_username") && !h.is_empty(get("username"))) {
    buttons = h.append(buttons, {
      label: `${name} Profile`,
      url: user_url(backend, get("username"), get("instance_url")),
    });
  }

  let secure = (url) =>
    h.filter(h.starts_with(url, "http") ? (() => https(url))() : undefined, (url25) =>
      h.starts_with(url25, "https://"),
    );
  {
    let value26;
    let url;
    if (
      flag("track_button") &&
      ((value26 = secure(track.track_url)), value26 != null) &&
      ((url = value26), true)
    ) {
      buttons = h.append(buttons, { label: `Open on ${name}`, url: url });
    }
  }
  {
    let value27;
    let url;
    if (
      flag("youtube_button") &&
      ((value27 = secure(track.youtube)), value27 != null) &&
      ((url = value27), true)
    ) {
      buttons = h.append(buttons, { label: "Listen on YouTube", url: url });
    }
  }
  {
    let value28;
    let url;
    if (
      !h.is_empty(get("soundcloud_key")) &&
      ((value28 = secure(track.soundcloud)), value28 != null) &&
      ((url = value28), true)
    ) {
      buttons = h.append(buttons, { label: "Listen on Soundcloud", url: url });
    }
  }
  h.truncate(buttons, 2);
  if (!h.is_empty(buttons)) {
    h.insert(out, "buttons", buttons);
  }

  return out;
}
export function http_of(answer) {
  try {
    let value29;
    {
      const value30 = answer;
      if (h.has(value30, "ok")) {
        let value = value30.ok;
        value29 = value;
      } else if (h.has(value30, "error")) {
        let message = value30.error?.message ?? value30.denied?.reason;
        return h.error(message);
      } else if (h.has(value30, "denied")) {
        let reason = value30.error?.message ?? value30.denied?.reason;
        return h.error(reason);
      } else if (value30 === "unsupported") {
        return h.error("this Yapfast can't make the request");
      } else {
        return h.error("an answer this plugin didn't expect");
      }
    }
    let response = h.requireValue(h.map_err(value29, (error) => `the answer made no sense: ${error}`));
    let body = h.requireValue(h.map_err(h.http_body(response), (error) => h.to_string(error)));
    let parsed = h.otherwise(h.json_from_slice(body), (arg31) => h.from_utf8_lossy(body));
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
  $key() {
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
  release_raw = "";
}
export class Job {
  track = new Track();
  info = new Info();
  queries = [];
  covers = [];
}
export class Music {
  host = new hostLib.Host();
  track = undefined;
  problem = undefined;
  started = 0;
  shown = undefined;
  spotify = false;
  games = [];
  busy = false;
  stuck = 0;
  generation = 0;
  job = new Job();
  skip = 0;
  failures = 0;
  done = Object.create(null);
  covers = Object.create(null);
  playing_key = "";
  $backend() {
    return Backend.parse(this.host.string("backend"));
  }
  $get() {
    return (key) => {
      const value32 = this.host.setting(key);
      if (value32 != null && typeof value32 === "string") {
        let text = value32;
        return text;
      } else if (value32 != null && typeof value32 === "boolean") {
        let flag = value32;
        return h.to_string(flag);
      } else if ((value32 != null && value32 === null) || value32 == null) {
        return "";
      } else if (value32 != null) {
        let other = value32;
        return h.to_string(other);
      }
    };
  }
  $bases() {
    if (h.equal(this.$backend(), "Compatible")) {
      return [
        h.trim_end_matches(this.host.string("instance_url"), "/"),
        h.trim_end_matches(this.host.string("instance_api_url"), "/"),
      ];
    } else {
      return ["https://listenbrainz.org", "https://api.listenbrainz.org"];
    }
  }
  $unready() {
    if (h.is_empty(this.host.string("username").trim())) {
      return "Enter your username to start.";
    }

    if (
      h.equal(this.$backend(), "Compatible") &&
      (h.is_empty(this.host.string("instance_url")) || h.is_empty(this.host.string("instance_api_url")))
    ) {
      return "Provide both the API Base URL and the Instance Base URL for your custom ListenBrainz instance, or switch back to ListenBrainz or Last.FM.";
    }

    return undefined;
  }
  $hidden() {
    if (this.host.boolean("hide_with_spotify") && this.spotify) {
      return "Hidden while Spotify is playing.";
    }

    if (this.host.boolean("hide_with_activity") && !h.is_empty(this.games)) {
      return "Hidden while you're playing a game.";
    }

    return undefined;
  }
  $interval_ms() {
    return h.integer(h.clamp(hostLib.integer(this.host, "refresh_seconds"), 15, 300)) * 1000;
  }
  $restart_timer() {
    h.timers_cancel("poll");
    h.timers_every(this.$interval_ms(), "poll");
  }
  $tick() {
    if (this.busy) {
      this.stuck += 1;
      if (this.stuck < STUCK_TICKS) {
        return;
      }

      this.busy = false;
    }

    if (this.skip > 0) {
      this.skip -= 1;
      return;
    }

    this.$poll();
  }
  $poll() {
    if (this.$unready() != null || this.$hidden() != null) {
      return;
    }

    this.generation += 1;
    this.busy = true;
    this.stuck = 0;
    let user = enc(this.host.string("username").trim());
    let request33;
    {
      const value34 = this.$backend();
      if (value34 === "LastFm") {
        let key = this.host.string("api_key");
        let key35;
        if (h.is_empty(key.trim())) {
          key35 = LASTFM_API_KEY;
        } else {
          key35 = key.trim();
        }

        request33 = h.http_HttpRequest_get(
          `https://ws.audioscrobbler.com/2.0/?method=user.getrecenttracks&api_key=${enc(key35)}&user=${user}&limit=1&format=json`,
        );
      } else {
        request33 = h.http_HttpRequest_get(`${this.$bases()[1]}/1/user/${user}/playing-now`);
      }
    }
    this.$fetch(request33, "now", 0);
  }
  $fetch(request, kind, index) {
    let tag = `${kind}:${this.generation}:${index}`;
    {
      let answer = this.host.ask("http.fetch", request, tag);
      if (answer != null) {
        this.$reply(tag, answer);
      }
    }
  }
  $reply(tag, answer) {
    let parts = h.splitn(tag, 3, ":");
    let value37 = [
      parts.next() ?? "",
      h.and_then(parts.next(), (g) => h.ok(h.parse(g))),
      h.and_then(parts.next(), (i) => h.ok(h.parse(i))) ?? 0,
    ];
    let kind = value37[0];
    let generation = value37[1];
    let index = value37[2];
    if (!h.equal(generation, this.generation) || !this.busy) {
      return;
    }

    {
      const value38 = kind;
      if (value38 === "now") {
        const value39 = this.$parse_now(answer);
        if (!h.failed(value39) && value39 != null) {
          let track = value39[0];
          let info = value39[1];
          this.$found(track, info);
        } else if (!h.failed(value39) && value39 == null) {
          this.$finish(undefined);
        } else if (h.failed(value39)) {
          let problem = value39.failure;
          this.$fail(problem);
        }
      } else if (value38 === "mb") {
        this.$mb_answer(index, answer);
      } else if (value38 === "cover") {
        this.$cover_answer(index, answer);
      } else if (value38 === "youtube") {
        {
          let value40;
          let response;
          let page;
          let value41;
          let page42;
          if (
            ((value40 = http_of(answer)), !h.failed(value40)) &&
            ((response = value40[0]), true) &&
            ((page = value40[1]), true) &&
            h.http_HttpResponse_is_success(response) &&
            ((value41 = page), typeof value41 === "string") &&
            ((page42 = value41), true)
          ) {
            this.job.track.youtube = youtube_link(page42) ?? "";
          }
        }
        this.$after_lastfm_page();
      } else if (value38 === "soundcloud") {
        {
          let value43;
          let response;
          let body;
          if (
            ((value43 = http_of(answer)), !h.failed(value43)) &&
            ((response = value43[0]), true) &&
            ((body = value43[1]), true) &&
            h.http_HttpResponse_is_success(response)
          ) {
            this.job.track.soundcloud = soundcloud_link(body, this.job.track.name) ?? "";
          }
        }
        this.$finish_job();
      } else {
      }
    }
  }
  $parse_now(answer) {
    try {
      let value44 = h.requireValue(http_of(answer));
      let response = value44[0];
      let body = value44[1];
      let now = hostLib.now_ms();
      if (h.equal(this.$backend(), "LastFm")) {
        if (!h.http_HttpResponse_is_success(response) && h.get(body, "error") == null) {
          return h.error(`Last.fm answered with error ${response.status}.`);
        }

        let recent = h.integer(Math.max(hostLib.integer(this.host, "recent_minutes"), 0));
        return h.map(parse_lastfm(body, now, recent), (found) =>
          h.map(found, (track) => [track, new Info()]),
        );
      }

      if (h.equal(response.status, 204)) {
        return undefined;
      }

      if (!h.http_HttpResponse_is_success(response)) {
        return h.error(
          `${Backend.prototype.$name.call(this.$backend())} answered with error ${response.status}.`,
        );
      }

      return parse_listenbrainz(body);
    } catch (error) {
      return h.propagate(error);
    }
  }
  $found(track, info) {
    let key = `${track.$key()}{${info.recording}`;
    let now = hostLib.now_ms();
    {
      let value45;
      let at;
      let kept;
      if (
        ((value45 = h.get(this.done, key)), value45 != null) &&
        ((at = value45[0]), true) &&
        ((kept = value45[1]), true) &&
        h.saturating_sub(now, at) < KEEP_MS
      ) {
        let kept46 = h.clone(kept);
        this.$finish(kept46);
        return;
      }
    }
    this.job = Object.assign(new Job(), { track: track, info: info });
    if (h.equal(this.$backend(), "LastFm")) {
      return this.$lastfm_lookups();
    }

    this.$listenbrainz_lookups();
  }
  $lastfm_lookups() {
    let url = h.clone(this.job.track.track_url);
    if (this.host.boolean("youtube_button") && h.starts_with(url, "https://")) {
      return this.$fetch(h.http_HttpRequest_get(url), "youtube", 0);
    }

    this.$after_lastfm_page();
  }
  $after_lastfm_page() {
    let key = this.host.string("soundcloud_key");
    if (!h.is_empty(key.trim()) && !h.is_empty(this.job.track.name)) {
      let t = this.job.track;
      let q47;
      if (h.is_empty(t.album)) {
        q47 = h.clone(t.artist);
      } else {
        q47 = `${t.artist} - ${t.album}`;
      }

      let url = `https://api-v2.soundcloud.com/search?q=${enc(`${q47} - ${t.name}`)}&facet=model&limit=1&offset=0&linked_partitioning=1&app_version=1657010671&app_locale=en`;
      let token = key.trim();
      let token48;
      if (h.starts_with(token, "OAuth ")) {
        token48 = token;
      } else {
        token48 = `OAuth ${token}`;
      }

      return this.$fetch(h.http_HttpRequest_get(url).$with_header("Authorization", token48), "soundcloud", 0);
    }

    this.$finish_job();
  }
  $listenbrainz_lookups() {
    let value49 = this.$bases();
    let instance = value49[0];
    let info = h.clone(this.job.info);
    if (!h.is_empty(info.recording)) {
      let t = this.job.track;
      t.track_url = `${instance}/track/${info.recording}`;
      this.job.covers = h.collect(
        h.map(
          h.filter(
            h.iter([
              ["release", info.release],
              ["release-group", info.release_group],
            ]),
            (arg51) => {
              let id = arg51[1];
              return !h.is_empty(id);
            },
          ),
          (arg50) => {
            let kind = arg50[0];
            let id = arg50[1];
            return `/${kind}/${id}`;
          },
        ),
      );
      return this.$cover(0);
    }

    let t = this.job.track;
    let name = mb_query(t.artist, t.name, info.release_raw);
    this.job.queries = (() => {
      if (h.is_empty(info.isrc)) {
        return [name];
      } else {
        return [escape_lucene(enc(`isrc:${info.isrc}`)), name];
      }
    })();
    this.$mb(0);
  }
  $mb(index) {
    let value52 = h.get(this.job.queries, index);
    if (!(value52 != null)) {
      this.job.track.image = youtube_thumbnail(this.job.info.origin_url);
      return this.$finish_job();
    }
    let query = value52;
    let url = `https://musicbrainz.org/ws/2/recording/?fmt=json&limit=1&query=${query}`;
    this.$fetch(h.http_HttpRequest_get(url), "mb", index);
  }
  $mb_answer(index, answer) {
    let recording53;
    {
      const value54 = http_of(answer);
      if (
        !h.failed(value54) &&
        (() => {
          let response = value54[0];
          let body = value54[1];
          return h.http_HttpResponse_is_success(response);
        })()
      ) {
        let response = value54[0];
        let body = value54[1];
        recording53 = h.clone(h.and_then(h.as_array(body?.["recordings"]), (r) => h.first(r)));
      } else {
        recording53 = undefined;
      }
    }
    let value55 = recording53;
    if (!(value55 != null)) {
      return this.$mb(index + 1);
    }
    let recording56 = value55;
    let value57 = this.$bases();
    let instance = value57[0];
    let release_name = h.clone(this.job.info.release_raw);
    let release =
      h.clone(
        h.and_then(h.as_array(recording56?.["releases"]), (all) =>
          h.otherwise(
            h.find(h.iter(all), (r) => h.equal(h.as_str(r?.["title"]), release_name)),
            () => h.first(all),
          ),
        ),
      ) ?? null;
    let id = text_of(recording56?.["id"]);
    let t = this.job.track;
    if (!h.is_empty(id)) {
      t.track_url = `${instance}/track/${id}/`;
    }

    t.album = (() => {
      if (!h.is_empty(this.job.info.release_name)) {
        return h.clone(this.job.info.release_name);
      } else {
        if (!h.is_empty(text_of(release?.["title"]))) {
          return text_of(release?.["title"]);
        } else {
          return "Unknown";
        }
      }
    })();
    let release_id = text_of(release?.["id"]);
    let group_id = text_of(release?.["release-group"]?.["id"]);
    this.job.covers = h.collect(
      h.map(
        h.filter(
          h.iter([
            ["release", release_id],
            ["release-group", group_id],
          ]),
          (arg60) => {
            let id61 = arg60[1];
            return !h.is_empty(id61);
          },
        ),
        (arg58) => {
          let kind = arg58[0];
          let id59 = arg58[1];
          return `/${kind}/${id59}`;
        },
      ),
    );
    this.$cover(0);
  }
  $cover(index) {
    let value62 = h.clone(h.get(this.job.covers, index));
    if (!(value62 != null)) {
      this.job.track.image = youtube_thumbnail(this.job.info.origin_url);
      return this.$finish_job();
    }
    let path = value62;
    let now = hostLib.now_ms();
    {
      let value63;
      let at;
      let kept;
      if (
        ((value63 = h.get(this.covers, path)), value63 != null) &&
        ((at = value63[0]), true) &&
        ((kept = value63[1]), true) &&
        h.saturating_sub(now, at) < KEEP_MS
      ) {
        return (() => {
          const value64 = h.clone(kept);
          if (value64 != null) {
            let image = value64;

            this.job.track.image = image;
            this.$finish_job();
          } else if (value64 == null) {
            return this.$cover(index + 1);
          }
        })();
      }
    }
    this.$fetch(h.http_HttpRequest_get(`https://coverartarchive.org${path}`), "cover", index);
  }
  $cover_answer(index, answer) {
    let path = h.clone(h.get(this.job.covers, index)) ?? "";
    let image65;
    {
      const value66 = http_of(answer);
      if (
        !h.failed(value66) &&
        (() => {
          let response = value66[0];
          let body = value66[1];
          return h.http_HttpResponse_is_success(response);
        })()
      ) {
        let response = value66[0];
        let body = value66[1];
        image65 = h.map(h.as_str(body?.["images"][0]?.["thumbnails"]?.["large"]), https);
      } else {
        image65 = undefined;
      }
    }
    if (h.len(this.covers) > 64) {
      this.covers = h.clear(this.covers);
    }

    h.insert(this.covers, path, [hostLib.now_ms(), h.clone(image65)]);
    {
      const value67 = image65;
      if (value67 != null) {
        let image68 = value67;

        this.job.track.image = image68;
        this.$finish_job();
      } else if (value67 == null) {
        this.$cover(index + 1);
      }
    }
  }
  $finish_job() {
    let track = h.take(this.job.track, (next) => (this.job.track = next));
    let key = `${track.$key()}{${this.job.info.recording}`;
    if (h.len(this.done) > 64) {
      this.done = h.clear(this.done);
    }

    h.insert(this.done, key, [hostLib.now_ms(), h.clone(track)]);
    this.$finish(track);
  }
  $finish(track) {
    this.busy = false;
    this.failures = 0;
    this.skip = 0;
    this.problem = undefined;
    {
      let track70 = track;
      if (track70 != null) {
        let key = track70.$key();
        if (!h.equal(key, this.playing_key)) {
          this.started = hostLib.now_ms();
          this.playing_key = key;
        }
      } else {
        this.playing_key = h.clear(this.playing_key);
      }
    }
    this.track = track;
    this.$apply();
    this.$page();
  }
  $fail(problem) {
    this.busy = false;
    this.failures += 1;
    this.skip = (() => {
      if (this.host.boolean("back_off")) {
        return Math.min((1 << Math.min(this.failures, 4)) - 1, 15);
      } else {
        return 0;
      }
    })();
    this.problem = problem;
    if (this.failures >= h.integer(h.clamp(hostLib.integer(this.host, "clear_after"), 1, 10))) {
      this.track = undefined;
      this.playing_key = h.clear(this.playing_key);
      this.$apply();
    }

    this.$page();
  }
  $apply() {
    let wanted71;
    {
      const value72 = [this.track, this.$hidden(), this.$unready()];
      if (value72[0] != null && value72[1] == null && value72[2] == null) {
        let track = value72[0];
        wanted71 = activity(this.$get(), track, this.started);
      } else {
        wanted71 = undefined;
      }
    }
    if (h.equal(wanted71, this.shown)) {
      return;
    }

    {
      const value73 = wanted71;
      if (value73 != null) {
        let payload = value73;

        this.host.ask("activity.set", h.clone(payload), "set");
      } else if (value73 == null) {
        this.host.ask("activity.clear", {}, "clear");
      }
    }
    this.shown = wanted71;
  }
  $refresh() {
    this.done = h.clear(this.done);
    this.covers = h.clear(this.covers);
    this.generation += 1;
    this.busy = false;
    this.skip = 0;
    this.failures = 0;
    this.problem = undefined;
    this.track = undefined;
    this.playing_key = h.clear(this.playing_key);
    this.$apply();
    this.$poll();
    this.$page();
  }
  $page() {
    let rows = [];
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
    let now74;
    {
      const value75 = [this.$unready(), this.$hidden(), this.track, this.problem];
      if (value75[0] != null) {
        let why = value75[0];
        now74 = uiLib.empty_state("music", "No song yet", why);
      } else if (value75[0] == null && value75[1] != null) {
        let why = value75[1];
        now74 = uiLib.empty_state("eye-off", "Not shown", why);
      } else if (value75[0] == null && value75[1] == null && value75[2] != null) {
        let track = value75[2];
        {
          let sub = h
            .collect(h.filter(h.iter([h.as_str(track.artist), h.as_str(track.album)]), (s) => !h.is_empty(s)))
            .join(" - ");
          let picture76;
          if (
            h.starts_with(track.image, "https://") &&
            !h.contains(track.image, LASTFM_PLACEHOLDER_IMAGE_HASH)
          ) {
            picture76 = h.clone(track.image);
          } else {
            picture76 = "";
          }

          now74 = uiLib.list_row(picture76, track.name, sub, false, []);
        }
      } else if (value75[0] == null && value75[1] == null && value75[2] == null && value75[3] != null) {
        let problem = value75[3];
        now74 = uiLib.empty_state("alert", "Couldn't ask", problem);
      } else {
        now74 = uiLib.empty_state(
          "music",
          "Nothing is playing",
          `${Backend.prototype.$name.call(this.$backend())} says nothing is playing now.`,
        );
      }
    }
    rows = h.extended(rows, uiLib.group("Now playing", [uiLib.row([now74])]));
    if (h.equal(this.$backend(), "LastFm")) {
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
  $listen_to(event) {
    let payload = event.payload;
    {
      const value77 = h.as_str(h.to_string(event.kind));
      if (value77 === "spotify_state") {
        this.spotify = h.equal(payload?.["playing"], true);
      } else if (value77 === "game_start") {
        let name = text_of(payload?.["name"]);
        if (!h.contains(this.games, name)) {
          this.games = h.append(this.games, name);
        }
      } else if (value77 === "game_stop") {
        let name = text_of(payload?.["name"]);
        h.retain(this.games, (game) => !h.equal(game, name));
      } else {
        return;
      }
    }
    if (this.$hidden() == null && this.shown == null) {
      this.$poll();
    }

    this.$apply();
    this.$page();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$page();
    this.$restart_timer();
    {
      let value78;
      let now;
      if (
        ((value78 = this.host.ask("spotify.now", {}, "spotify")), value78 != null && h.has(value78, "ok")) &&
        ((now = value78.ok), true)
      ) {
        this.spotify = h.equal(now?.["playing"], true);
      }
    }
    this.$poll();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let changed = h.clone(answers.settings);
    for (const item79 of h.items(answers.replies)) {
      let tag = item79[0];
      let answer = item79[1];
      {
        const value80 = h.as_str(tag);
        if (value80 === "spotify") {
          let value81;
          let now;
          if (((value81 = answer), h.has(value81, "ok")) && ((now = value81.ok), true)) {
            this.spotify = h.equal(now?.["playing"], true);
            this.$apply();
            this.$page();
          }
        } else if (value80 === "set" || value80 === "clear") {
          if (
            (() => {
              const value82 = answer;
              if (h.has(value82, "error") || h.has(value82, "denied")) {
                return true;
              } else {
                return false;
              }
            })()
          ) {
            this.shown = undefined;
          }
        } else {
          this.$reply(tag, answer);
        }
      }
    }
    if (h.any(h.iter(changed), (key) => h.contains(ASKING, h.as_str(key)))) {
      this.$refresh();
    } else {
      if (!h.is_empty(changed)) {
        if (h.any(h.iter(changed), (key) => h.equal(key, "refresh_seconds"))) {
          this.$restart_timer();
        }

        this.$apply();
        this.$page();
        if (
          h.any(h.iter(changed), (key) => h.starts_with(key, "hide_with")) &&
          this.$hidden() == null &&
          this.track == null &&
          !this.busy
        ) {
          this.$poll();
        }
      }
    }
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "poll")) {
      this.$tick();
    }

    return undefined;
  }
  $event(_ctx, event) {
    this.$listen_to(event);
    return undefined;
  }
  $input(_ctx, input) {
    let value83;
    let slot;
    let id;
    if (
      ((value83 = input), value83?.kind === "widget") &&
      ((slot = value83.slot), true) &&
      ((id = value83.id), true) &&
      h.equal(slot, "settings.page")
    ) {
      const value84 = h.as_str(id);
      if (value84 === "#opened") {
        this.$page();
      } else if (value84 === "open.apikey") {
        hostLib.post("open.url", { url: "https://www.last.fm/api/account/create" });
      } else {
      }
    }
  }
}
export class Backend {
  static parse(text) {
    const value85 = text;
    if (value85 === "listenbrainz") {
      return "ListenBrainz";
    } else if (value85 === "listenbrainz_compatible") {
      return "Compatible";
    } else {
      return "LastFm";
    }
  }
  $id() {
    if (h.equal(this, "LastFm")) {
      return "lastfm";
    } else {
      return "listenbrainz";
    }
  }
  $name() {
    if (h.equal(this, "LastFm")) {
      return "Last.FM";
    } else {
      return "ListenBrainz";
    }
  }
}
const plugin = new Music();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
