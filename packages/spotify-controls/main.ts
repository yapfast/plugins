import {
  register,
  type Answer,
  type Batch,
  type Cell,
  type Event,
  type Json,
  type Row,
  post,
} from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  clamp,
  get as getField,
  as_str as asString,
  as_bool as asBoolean,
  as_u64 as asUnsigned,
  as_i64 as asInteger,
  requireValue,
  strip_prefix as stripPrefix,
  propagate,
  clone,
  is_empty as isEmpty,
  equal,
  decimal as parseDecimal,
  has as hasField,
  reason as answerReason,
} from "../../kit/helpers";
import { Host, appNowMs, integerSetting } from "../../kit/host";
import * as uiLib from "../../kit/ui";

export const IDLE_MS = 5 * 60 * 1000;
export const NOW_RETRIES = 4;

/** `m:ss`, as Vencord's `formatDuration`. */
export function clock(ms: number) {
  const seconds = Math.trunc(ms / 1000);
  return `${Math.trunc(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
}

/** One of the player's 32 px icon buttons. */
export function playerButton(id: string, icon: string, label: string) {
  const button = uiLib.icon_button(id, icon, label);
  button.width = 32;
  return button;
}

/** Shuffle or repeat, on a light green wash while on. */
export function toggled(button: Cell, on: boolean) {
  if (on) {
    button.selected = true;
    button.tone = "success";
  }
  return button;
}

/** The player's tree: its info row, seek bar and buttons. */
export function player(now: Playing, shown: Shown) {
  const rows: Row[] = [];
  const lines = [];
  const [by, on] = shown.add_by ? ["by ", "on "] : ["", ""];
  if (now.artists.length !== 0) {
    lines.push(`${by}${now.artists.join(", ")}`);
  }
  if (shown.album && now.album.length !== 0) {
    lines.push(`${on}${now.album}`);
  }
  const art = shown.art && now.art.startsWith("https://") ? now.art : "";
  const info = uiLib.list_choice("song", art, now.track, lines.join("\n"), false, false);
  info.small = true;
  info.width = 40;
  if (art.length !== 0) {
    info.hover_src = art;
  }
  info.tooltip = uiLib.clip(`Open ${now.track} in Spotify`, 256);
  rows.push(uiLib.row([info]));
  if (shown.seek && now.duration > 0) {
    const bar = uiLib.progress("", Math.min(now.position, now.duration), 0.0, now.duration, "normal");
    bar.id = "seek";
    bar.fill = true;
    bar.small = true;
    rows.push(uiLib.row([bar]));
    rows.push(
      uiLib.row([
        uiLib.muted(clock(Math.min(now.position, now.duration))),
        uiLib.at_end(uiLib.muted(clock(now.duration))),
      ]),
    );
  }
  const buttons: Cell[] = [];
  const canShare = now.uri.startsWith("spotify:track:");
  if (shown.share && (canShare || !shown.hide_disabled)) {
    buttons.push(playerButton("share", "link", "Share"));
  }
  if (shown.shuffle) {
    buttons.push(
      toggled(
        playerButton("shuffle", "shuffle", now.shuffle ? "Disable shuffle" : "Enable shuffle"),
        now.shuffle,
      ),
    );
  }
  if (shown.previous) {
    buttons.push(playerButton("previous", "previous", "Previous"));
  }
  if (shown.play) {
    buttons.push(
      now.playing ? playerButton("toggle", "pause", "Pause") : playerButton("toggle", "play", "Play"),
    );
  }
  if (shown.next) {
    buttons.push(playerButton("next", "next", "Next"));
  }
  if (shown.repeat) {
    const [icon, label, nextOn] =
      now.repeat === "context"
        ? (["repeat", "Repeat song", true] as const)
        : now.repeat === "track"
          ? (["repeat-one", "Disable repeat", true] as const)
          : (["repeat", "Enable repeat", false] as const);
    buttons.push(toggled(playerButton("repeat", icon, label), nextOn));
  }
  const volume = shown.volume && (now.volume >= 0 || !shown.hide_disabled);
  if (volume) {
    buttons.push(
      toggled(
        playerButton("volume", now.volume === 0 ? "volume-off" : "volume", "Volume"),
        shown.volume_open,
      ),
    );
  }
  const controls = uiLib.row(buttons);
  controls.center = true;
  rows.push(controls);
  if (volume && shown.volume_open) {
    const bar = uiLib.progress("", clamp(now.volume, 0, 100), 0.0, 100.0, "normal");
    bar.id = "volume.set";
    bar.fill = true;
    bar.small = true;
    bar.tooltip = `Volume ${clamp(now.volume, 0, 100)}%`;
    rows.push(uiLib.row([bar]));
  }
  return uiLib.tree(rows);
}

/** Previous, play or pause, and next: the voice panel's and the message box's. */
export function transport(playing: boolean) {
  return [
    uiLib.icon_button("previous", "previous", "Previous"),
    playing ? uiLib.icon_button("toggle", "pause", "Pause") : uiLib.icon_button("toggle", "play", "Play"),
    uiLib.icon_button("next", "next", "Next"),
  ];
}

export class Playing {
  playing = false;
  track = "";
  artists: string[] = [];
  album = "";
  duration = 0;
  position = 0;
  shuffle = false;
  repeat = "";
  volume = 0;
  art = "";
  uri = "";
  static read(value: Json) {
    let artists: string[];
    const names = getField(value, "artists");
    if (Array.isArray(names)) {
      artists = names.map(asString).filter((value) => value != null);
    } else if (typeof names === "string" && names.length !== 0) {
      artists = [names];
    } else {
      artists = [];
    }
    return Object.assign(new Playing(), {
      playing: asBoolean(getField(value, "playing")) ?? false,
      track: asString(getField(value, "track")) ?? "",
      artists,
      album: asString(getField(value, "album")) ?? "",
      duration: asUnsigned(getField(value, "duration_ms")) ?? 0,
      position: asUnsigned(getField(value, "position_ms")) ?? 0,
      shuffle: asBoolean(getField(value, "shuffle")) ?? false,
      repeat: asString(getField(value, "repeat")) ?? "off",
      volume: asInteger(getField(value, "volume")) ?? -1,
      art: asString(getField(value, "album_art")) ?? "",
      uri: asString(getField(value, "uri")) ?? "",
    });
  }

  /** The song's page, or its `spotify:` URI when the setting asks for it. */
  link(uri: boolean) {
    try {
      const id = requireValue(stripPrefix(this.uri, "spotify:track:"));
      return uri ? this.uri : `https://open.spotify.com/track/${id}`;
    } catch (error) {
      return propagate(error);
    }
  }
}

export class Shown {
  art = false;
  album = false;
  seek = false;
  shuffle = false;
  repeat = false;
  volume = false;

  /** The volume bar under the buttons is open. */
  volume_open = false;

  /** "by" before the artists and "on" before the album (BD's addBy). */
  add_by = false;

  /** BD SpotifyControls' Share, Previous, Pause/Play and Next buttons. */
  share = false;
  previous = false;
  play = false;
  next = false;

  /** BD's hideDisabled: no buttons that can't do anything. */
  hide_disabled = false;
  static defaults() {
    return Object.assign(new Shown(), {
      art: true,
      album: true,
      seek: true,
      shuffle: true,
      repeat: true,
      volume: true,
      volume_open: false,
      add_by: false,
      share: false,
      previous: true,
      play: true,
      next: true,
      hide_disabled: false,
    });
  }
}
const host = new Host();
let currentNow = new Playing();

/** When the song's position was last read (the app's clock). */
let readAt = 0;

/** When it was paused, for hiding the player five minutes later. */
let pausedAt: number | undefined;

/** The tick's interval while one runs. */
let ticking: number | undefined;
let volumeOpen = false;

/** How many times what plays was asked again after Spotify said no. */
let nowRetries = 0;

function withShown() {
  return Object.assign(new Shown(), {
    art: host.boolean("art"),
    album: host.boolean("album"),
    seek: host.boolean("seek"),
    shuffle: host.boolean("shuffle"),
    repeat: host.boolean("repeat"),
    volume: host.boolean("volume"),
    volume_open: volumeOpen,
    add_by: host.boolean("add_by"),
    share: host.boolean("share"),
    previous: host.boolean("previous_button"),
    play: host.boolean("play_button"),
    next: host.boolean("next_button"),
    hide_disabled: host.boolean("hide_disabled"),
  });
}

/** Asks what plays; an answer that comes at once is taken now. */
function askNow() {
  const answer = host.ask("spotify.now", {}, "now");
  if (answer != null) {
    tookNow(answer);
    draw();
  }
}

/** What `spotify.now` answered. A refusal here is no control the person asked for, so it isn't toasted: the question goes again a little later (the link may not have been lent yet), a few times. */
function tookNow(answer: Answer) {
  if (answer !== "unsupported" && "ok" in answer) {
    const value = answer.ok;
    nowRetries = 0;
    took(Playing.read(value));
  } else if (nowRetries < NOW_RETRIES) {
    nowRetries += 1;
    const wait = 2000 << nowRetries;
    post("timers.after", {
      interval_ms: wait,
      tag: "now",
    });
  }
}

/** Took in a new state: the position counts on from now. */
function took(now: Playing) {
  const at = appNowMs();
  if (now.playing) {
    pausedAt = undefined;
  } else if (currentNow.playing || pausedAt == null) {
    pausedAt = at;
  }
  currentNow = now;
  readAt = at;
}

/** The position now, counted on from the last read while it plays. */
function getPosition(at: number) {
  if (currentNow.playing) return currentNow.position + Math.max(0, at - readAt);
  return currentNow.position;
}

function draw() {
  const at = appNowMs();
  const now = clone(currentNow);
  now.position = Math.min(getPosition(at), Math.max(now.duration, now.position));
  const idle = pausedAt != null && Math.max(0, at - pausedAt) >= IDLE_MS;
  if (isEmpty(now.track) || idle) {
    uiLib.clear_slot("account.panel");
  } else {
    uiLib.set_slot("account.panel", player(now, withShown()));
  }
  if (host.boolean("panel") && !isEmpty(now.track)) {
    uiLib.set_slot("voice.panel", uiLib.tree([uiLib.row(transport(now.playing))]));
  } else {
    uiLib.clear_slot("voice.panel");
  }
  if (host.boolean("composer") && !isEmpty(now.track)) {
    const buttons = transport(now.playing).slice(1);
    uiLib.set_slot("composer", uiLib.tree([uiLib.row(buttons)]));
  } else {
    uiLib.clear_slot("composer");
  }
  if (host.boolean("title") && now.playing && !isEmpty(now.track)) {
    post("window.set_title", {
      suffix: uiLib.clip(`♪ ${now.track}`, 32),
    });
  } else {
    post("window.set_title", {});
  }
  const tick = !isEmpty(now.track) && (now.playing || !idle);
  const every = now.playing && host.boolean("seek") ? 1000 : 60_000;
  const wanted = tick ? every : undefined;
  if (!equal(wanted, ticking)) {
    if (ticking != null) {
      post("timers.cancel", {
        tag: "tick",
      });
    }
    if (wanted != null) {
      post("timers.every", {
        interval_ms: wanted,
        tag: "tick",
      });
    }
    ticking = wanted;
  }
}

function control(what: string, value: string, at: number): [string, object] | undefined {
  const step = clamp(integerSetting(host, "step"), 1, 50);
  if (what === "toggle" && currentNow.playing) return ["spotify.pause", {}];
  if (what === "toggle") return ["spotify.play", {}];
  if (what === "next") return ["spotify.next", {}];
  if (what === "previous" && host.boolean("previous_button_restarts_track") && getPosition(at) > 3000) {
    currentNow.position = 0;
    readAt = at;
    return [
      "spotify.seek",
      {
        position_ms: 0,
      },
    ];
  } else if (what === "previous") {
    return ["spotify.previous", {}];
  } else if (what === "shuffle") {
    return [
      "spotify.shuffle",
      {
        on: !currentNow.shuffle,
      },
    ];
  } else if (what === "repeat") {
    let next;
    const choice = currentNow.repeat;
    if (choice === "off") {
      next = "context";
    } else if (choice === "context") {
      next = "track";
    } else {
      next = "off";
    }
    currentNow.repeat = next;
    return [
      "spotify.repeat",
      {
        mode: next,
      },
    ];
  } else if (what === "seek") {
    const decimal = parseDecimal(value);
    if (decimal == null) return;
    const position = decimal;
    currentNow.position = Math.trunc(Math.max(position, 0.0));
    readAt = at;
    return [
      "spotify.seek",
      {
        position_ms: currentNow.position,
      },
    ];
  } else if (what === "volume") {
    volumeOpen = !volumeOpen;
    draw();
    return;
  } else if (["volume.set", "louder", "quieter"].includes(what)) {
    const base = currentNow.volume < 0 ? 50 : currentNow.volume;
    const requested =
      what === "louder"
        ? base + step
        : what === "quieter"
          ? base - step
          : Math.round(parseDecimal(value) ?? base);
    const percent = clamp(requested, 0, 100);
    currentNow.volume = percent;
    return [
      "spotify.volume",
      {
        percent,
      },
    ];
  } else if (what === "share") {
    const link = currentNow.link(false);
    if (link != null) {
      post("clipboard.write", {
        text: link,
      });
      uiLib.toast("Song URL was copied to clipboard");
    } else {
      uiLib.toast("Song URL could not be copied to clipboard");
    }
    return;
  } else if (what === "song") {
    const link = currentNow.link(host.boolean("use_spotify_uris"));
    if (link != null) {
      host.ask(
        "open.url",
        {
          url: link,
        },
        "open",
      );
    }
    return;
  } else {
    return;
  }
}

function act(what: string, value: string) {
  const at = appNowMs();
  const result = control(what, value, at);
  if (!result) return;
  const [call, payload] = result;
  if (what === "toggle") {
    currentNow.position = getPosition(at);
    readAt = at;
    currentNow.playing = !currentNow.playing;
  }
  if (what === "shuffle") {
    currentNow.shuffle = !currentNow.shuffle;
  }
  host.ask(call, payload, "control");
  draw();
}

/** The page: the manifest's settings in groups, Vencord's own three first, then the player, its buttons (BD's list) and the other places. */
function page() {
  const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
  const rows = uiLib.group("Controls", [
    form(["use_spotify_uris", "previous_button_restarts_track", "step"]),
  ]);
  rows.push(...uiLib.group("Player", [form(["art", "album", "add_by", "seek"])]));
  rows.push(
    ...uiLib.group("Buttons", [
      form([
        "share",
        "shuffle",
        "previous_button",
        "play_button",
        "next_button",
        "repeat",
        "volume",
        "hide_disabled",
      ]),
    ]),
  );
  rows.push(...uiLib.group("Elsewhere", [form(["panel", "composer", "title"])]));
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  let redraw = answers.touched();
  for (const [tag, answer] of answers.replies) {
    const entry = [asString(tag), answer] as const;
    if (entry[0] === "now") {
      const nextAnswer = entry[1];
      tookNow(nextAnswer);
      redraw = true;
    } else if (
      !((entry[0] === "control" || entry[0] === "open") && hasField(entry[1], "ok")) &&
      (hasField(entry[1], "error") || hasField(entry[1], "denied"))
    ) {
      const message = answerReason(entry[1]);
      uiLib.toast(`Couldn't control Spotify: ${message}`);
    }
  }
  if (redraw) {
    draw();
  }
}

function handleTimer(tag: string) {
  if (tag === "tick") {
    draw();
  } else if (tag === "now") {
    askNow();
  }
}

function handleEvent(event: Event) {
  if (event.kind === "spotify_state") {
    const heard = Playing.read(event.payload);
    if (isEmpty(heard.track) && currentNow.track.length !== 0) {
      const paused = clone(currentNow);
      paused.position = Math.min(getPosition(appNowMs()), Math.max(paused.duration, paused.position));
      paused.playing = false;
      took(paused);
      draw();
      askNow();
    } else {
      took(heard);
      draw();
    }
  }
}

register({
  activate() {
    host.load(manifest);
    page();
    askNow();
  },
  input(input: Input) {
    if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      if (id === "#opened") {
        page();
      }
    } else if (input.kind === "widget") {
      const id = input.id;
      const value = input.value;
      act(id, value);
    } else if (input.kind === "keybind") {
      const action = input.action;
      act(action, "");
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
