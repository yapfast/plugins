import { register, type Answer, type Batch, type Cell, type Event, type Json, type Row } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, integerSetting, post } from "../../kit/host";
import * as uiLib from "../../kit/ui";

export const IDLE_MS = 5 * 60 * 1000;
export const NOW_RETRIES = 4;

/** `m:ss`, as Vencord's `formatDuration`. */
export function clock(ms: number) {
  const seconds = Math.trunc(ms / 1000);
  return `${Math.trunc(seconds / 60)}:${h.format(seconds % 60, "02")}`;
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
  let rows: Row[] = [];
  let lines = [];
  const entry = shown.add_by ? ["by ", "on "] : ["", ""];
  const [by, on] = entry;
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
  if (!h.is_empty(art)) {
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
  let buttons: Cell[] = [];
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
    const result = (() => {
      const asStrResult = now.repeat;
      if (asStrResult === "context") return ["repeat", "Repeat song", true] as const;
      if (asStrResult === "track") return ["repeat-one", "Disable repeat", true] as const;
      return ["repeat", "Enable repeat", false] as const;
    })();
    const icon = result[0];
    const label = result[1];
    const nextOn = result[2];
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
    const bar = uiLib.progress("", h.clamp(now.volume, 0, 100), 0.0, 100.0, "normal");
    bar.id = "volume.set";
    bar.fill = true;
    bar.small = true;
    bar.tooltip = `Volume ${h.clamp(now.volume, 0, 100)}%`;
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
    let artists;
    const names = h.get(value, "artists");
    if (Array.isArray(names)) {
      artists = h.collect(h.filter_map(h.iter(names), h.as_str));
    } else if (typeof names === "string" && names.length !== 0) {
      artists = [names];
    } else {
      artists = [];
    }
    return Object.assign(new Playing(), {
      playing: h.as_bool(h.get(value, "playing")) ?? false,
      track: h.as_str(h.get(value, "track")) ?? "",
      artists,
      album: h.as_str(h.get(value, "album")) ?? "",
      duration: h.as_u64(h.get(value, "duration_ms")) ?? 0,
      position: h.as_u64(h.get(value, "position_ms")) ?? 0,
      shuffle: h.as_bool(h.get(value, "shuffle")) ?? false,
      repeat: h.as_str(h.get(value, "repeat")) ?? "off",
      volume: h.as_i64(h.get(value, "volume")) ?? -1,
      art: h.as_str(h.get(value, "album_art")) ?? "",
      uri: h.as_str(h.get(value, "uri")) ?? "",
    });
  }

  /** The song's page, or its `spotify:` URI when the setting asks for it. */
  link(uri: boolean) {
    try {
      const id = h.requireValue(h.strip_prefix(this.uri, "spotify:track:"));
      return uri ? this.uri : `https://open.spotify.com/track/${id}`;
    } catch (error) {
      return h.propagate(error);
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

export class Controls {
  host = new Host();
  now = new Playing();

  /** When the song's position was last read (the app's clock). */
  read_at = 0;

  /** When it was paused, for hiding the player five minutes later. */
  paused_at: number | undefined = undefined;

  /** The tick's interval while one runs. */
  ticking: number | undefined = undefined;
  volume_open = false;

  /** How many times what plays was asked again after Spotify said no. */
  now_retries = 0;

  withShown() {
    return Object.assign(new Shown(), {
      art: this.host.boolean("art"),
      album: this.host.boolean("album"),
      seek: this.host.boolean("seek"),
      shuffle: this.host.boolean("shuffle"),
      repeat: this.host.boolean("repeat"),
      volume: this.host.boolean("volume"),
      volume_open: this.volume_open,
      add_by: this.host.boolean("add_by"),
      share: this.host.boolean("share"),
      previous: this.host.boolean("previous_button"),
      play: this.host.boolean("play_button"),
      next: this.host.boolean("next_button"),
      hide_disabled: this.host.boolean("hide_disabled"),
    });
  }

  /** Asks what plays; an answer that comes at once is taken now. */
  askNow() {
    const answer = this.host.ask("spotify.now", {}, "now");
    if (answer != null) {
      this.tookNow(answer);
      this.draw();
    }
  }

  /** What `spotify.now` answered. A refusal here is no control the person asked for, so it isn't toasted: the question goes again a little later (the link may not have been lent yet), a few times. */
  tookNow(answer: Answer) {
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      this.now_retries = 0;
      this.took(Playing.read(value));
    } else if (this.now_retries < NOW_RETRIES) {
      this.now_retries += 1;
      const wait = 2000 << this.now_retries;
      post("timers.after", {
        interval_ms: wait,
        tag: "now",
      });
    }
  }

  /** Took in a new state: the position counts on from now. */
  took(now: Playing) {
    const at = appNowMs();
    if (now.playing) {
      this.paused_at = undefined;
    } else if (this.now.playing || this.paused_at == null) {
      this.paused_at = at;
    }
    this.now = now;
    this.read_at = at;
  }

  /** The position now, counted on from the last read while it plays. */
  position(at: number) {
    if (this.now.playing) return this.now.position + h.saturating_sub(at, this.read_at);
    return this.now.position;
  }

  draw() {
    const at = appNowMs();
    const now = h.clone(this.now);
    now.position = Math.min(this.position(at), Math.max(now.duration, now.position));
    const idle = h.is_some_and(this.paused_at, (paused) => h.saturating_sub(at, paused) >= IDLE_MS);
    if (h.is_empty(now.track) || idle) {
      uiLib.clear_slot("account.panel");
    } else {
      uiLib.set_slot("account.panel", player(now, this.withShown()));
    }
    if (this.host.boolean("panel") && !h.is_empty(now.track)) {
      uiLib.set_slot("voice.panel", uiLib.tree([uiLib.row(transport(now.playing))]));
    } else {
      uiLib.clear_slot("voice.panel");
    }
    if (this.host.boolean("composer") && !h.is_empty(now.track)) {
      const buttons = h.collect(h.skip(h.iter(transport(now.playing)), 1));
      uiLib.set_slot("composer", uiLib.tree([uiLib.row(buttons)]));
    } else {
      uiLib.clear_slot("composer");
    }
    if (this.host.boolean("title") && now.playing && !h.is_empty(now.track)) {
      post("window.set_title", {
        suffix: uiLib.clip(`♪ ${now.track}`, 32),
      });
    } else {
      post("window.set_title", {});
    }
    const tick = !h.is_empty(now.track) && (now.playing || !idle);
    const every = now.playing && this.host.boolean("seek") ? 1000 : 60_000;
    const wanted = tick ? every : undefined;
    if (!h.equal(wanted, this.ticking)) {
      if (this.ticking != null) {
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
      this.ticking = wanted;
    }
  }

  act(what: string, value: string) {
    const step = h.clamp(integerSetting(this.host, "step"), 1, 50);
    const at = appNowMs();
    const result = (() => {
      if (what === "toggle" && this.now.playing) return ["spotify.pause", {}];
      if (what === "toggle") return ["spotify.play", {}];
      if (what === "next") return ["spotify.next", {}];
      if (
        what === "previous" &&
        this.host.boolean("previous_button_restarts_track") &&
        this.position(at) > 3000
      ) {
        this.now.position = 0;
        this.read_at = at;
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
            on: !this.now.shuffle,
          },
        ];
      } else if (what === "repeat") {
        let next;
        const asStrResult = this.now.repeat;
        if (asStrResult === "off") {
          next = "context";
        } else if (asStrResult === "context") {
          next = "track";
        } else {
          next = "off";
        }
        this.now.repeat = next;
        return [
          "spotify.repeat",
          {
            mode: next,
          },
        ];
      } else if (what === "seek") {
        const decimalResult = h.decimal(value);
        if (decimalResult == null) return;
        const position = decimalResult;
        this.now.position = Math.trunc(Math.max(position, 0.0));
        this.read_at = at;
        return [
          "spotify.seek",
          {
            position_ms: this.now.position,
          },
        ];
      } else if (what === "volume") {
        this.volume_open = !this.volume_open;
        this.draw();
        return;
      } else if (what === "volume.set" || what === "louder" || what === "quieter") {
        const base = this.now.volume < 0 ? 50 : this.now.volume;
        const percent = h.clamp(
          (() => {
            if (what === "louder") return base + step;
            if (what === "quieter") return base - step;
            return h.map_or(h.decimal(value), base, (v) => Math.trunc(Math.round(v)));
          })(),
          0,
          100,
        );
        this.now.volume = percent;
        return [
          "spotify.volume",
          {
            percent,
          },
        ];
      } else if (what === "share") {
        const linkResult = this.now.link(false);
        if (linkResult != null) {
          const link = linkResult;
          post("clipboard.write", {
            text: link,
          });
          uiLib.toast("Song URL was copied to clipboard");
        } else {
          uiLib.toast("Song URL could not be copied to clipboard");
        }
        return;
      } else if (what === "song") {
        const linkResult = this.now.link(this.host.boolean("use_spotify_uris"));
        if (linkResult != null) {
          const link = linkResult;
          this.host.ask(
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
    })();
    if (!result) return;
    const [call, payload] = result;
    if (what === "toggle") {
      this.now.position = this.position(at);
      this.read_at = at;
      this.now.playing = !this.now.playing;
    }
    if (what === "shuffle") {
      this.now.shuffle = !this.now.shuffle;
    }
    this.host.ask(String(call), payload, "control");
    this.draw();
  }

  /** The page: the manifest's settings in groups, Vencord's own three first, then the player, its buttons (BD's list) and the other places. */
  page() {
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Controls", [
      form(["use_spotify_uris", "previous_button_restarts_track", "step"]),
    ]);
    rows = h.extended(rows, uiLib.group("Player", [form(["art", "album", "add_by", "seek"])]));
    rows = h.extended(
      rows,
      uiLib.group("Buttons", [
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
    rows = h.extended(rows, uiLib.group("Elsewhere", [form(["panel", "composer", "title"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  activate() {
    this.host.load(manifest);
    this.page();
    this.askNow();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    let redraw = answers.touched();
    for (const item of answers.replies) {
      const [tag, answer] = item;
      const entry = [h.as_str(tag), answer] as const;
      if (entry[0] === "now") {
        const nextAnswer = entry[1];
        this.tookNow(nextAnswer);
        redraw = true;
      } else if (
        !((entry[0] === "control" || entry[0] === "open") && h.has(entry[1], "ok")) &&
        (h.has(entry[1], "error") || h.has(entry[1], "denied"))
      ) {
        const message = h.reason(entry[1]);
        uiLib.toast(`Couldn't control Spotify: ${message}`);
      }
    }
    if (redraw) {
      this.draw();
    }
  }

  handleTimer(tag: string) {
    if (tag === "tick") {
      this.draw();
    } else if (tag === "now") {
      this.askNow();
    }
  }

  handleEvent(event: Event) {
    if (event.kind === "spotify_state") {
      const heard = Playing.read(event.payload);
      if (h.is_empty(heard.track) && this.now.track.length !== 0) {
        const paused = h.clone(this.now);
        paused.position = Math.min(this.position(appNowMs()), Math.max(paused.duration, paused.position));
        paused.playing = false;
        this.took(paused);
        this.draw();
        this.askNow();
      } else {
        this.took(heard);
        this.draw();
      }
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      if (id === "#opened") {
        this.page();
      }
    } else if (input.kind === "widget") {
      const id = input.id;
      const value = input.value;
      this.act(id, value);
    } else if (input.kind === "keybind") {
      const action = input.action;
      this.act(action, "");
    }
  }
}

const plugin = new Controls();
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
