import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export const IDLE_MS = 5 * 60 * 1000;
export const NOW_RETRIES = 4;
export function clock(ms) {
  let seconds = Math.trunc(ms / 1000);
  return `${Math.trunc(seconds / 60)}:${h.format(seconds % 60, "02")}`;
}
export function player_button(id, icon, label) {
  let button = uiLib.icon_button(id, icon, label);
  button["width"] = 32;
  return button;
}
export function toggled(button, on) {
  if (on) {
    button["selected"] = true;
    button["tone"] = "success";
  }

  return button;
}
export function player(now, shown) {
  let rows = [];
  let lines = [];
  let value1 = (() => {
    if (shown.add_by) {
      return ["by ", "on "];
    } else {
      return ["", ""];
    }
  })();
  let by = value1[0];
  let on = value1[1];
  if (!h.is_empty(now.artists)) {
    lines = h.append(lines, `${by}${now.artists.join(", ")}`);
  }

  if (shown.album && !h.is_empty(now.album)) {
    lines = h.append(lines, `${on}${now.album}`);
  }

  let art2;
  if (shown.art && h.starts_with(now.art, "https://")) {
    art2 = h.as_str(now.art);
  } else {
    art2 = "";
  }

  let info = uiLib.list_choice("song", art2, now.track, lines.join("\n"), false, false);
  info["small"] = true;
  info["width"] = 40;
  if (!h.is_empty(art2)) {
    info["hover_src"] = art2;
  }

  info["tooltip"] = uiLib.clip(`Open ${now.track} in Spotify`, 256);
  rows = h.append(rows, uiLib.row([info]));
  if (shown.seek && now.duration > 0) {
    let bar = uiLib.progress("", Math.min(now.position, now.duration), 0.0, now.duration, "normal");
    bar["id"] = "seek";
    bar["fill"] = true;
    bar["small"] = true;
    rows = h.append(rows, uiLib.row([bar]));
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.muted(clock(Math.min(now.position, now.duration))),
        uiLib.at_end(uiLib.muted(clock(now.duration))),
      ]),
    );
  }

  let buttons = [];
  let can_share = h.starts_with(now.uri, "spotify:track:");
  if (shown.share && (can_share || !shown.hide_disabled)) {
    buttons = h.append(buttons, player_button("share", "link", "Share"));
  }

  if (shown.shuffle) {
    buttons = h.append(
      buttons,
      toggled(
        player_button(
          "shuffle",
          "shuffle",
          (() => {
            if (now.shuffle) {
              return "Disable shuffle";
            } else {
              return "Enable shuffle";
            }
          })(),
        ),
        now.shuffle,
      ),
    );
  }

  if (shown.previous) {
    buttons = h.append(buttons, player_button("previous", "previous", "Previous"));
  }

  if (shown.play) {
    buttons = h.append(
      buttons,
      (() => {
        if (now.playing) {
          return player_button("toggle", "pause", "Pause");
        } else {
          return player_button("toggle", "play", "Play");
        }
      })(),
    );
  }

  if (shown.next) {
    buttons = h.append(buttons, player_button("next", "next", "Next"));
  }

  if (shown.repeat) {
    let value4 = (() => {
      const value3 = h.as_str(now.repeat);
      if (value3 === "context") {
        return ["repeat", "Repeat song", true];
      } else if (value3 === "track") {
        return ["repeat-one", "Disable repeat", true];
      } else {
        return ["repeat", "Enable repeat", false];
      }
    })();
    let icon = value4[0];
    let label = value4[1];
    let on5 = value4[2];
    buttons = h.append(buttons, toggled(player_button("repeat", icon, label), on5));
  }

  let volume = shown.volume && (now.volume >= 0 || !shown.hide_disabled);
  if (volume) {
    buttons = h.append(
      buttons,
      toggled(
        player_button(
          "volume",
          (() => {
            if (h.equal(now.volume, 0)) {
              return "volume-off";
            } else {
              return "volume";
            }
          })(),
          "Volume",
        ),
        shown.volume_open,
      ),
    );
  }

  let controls = uiLib.row(buttons);
  controls["center"] = true;
  rows = h.append(rows, controls);
  if (volume && shown.volume_open) {
    let bar = uiLib.progress("", h.clamp(now.volume, 0, 100), 0.0, 100.0, "normal");
    bar["id"] = "volume.set";
    bar["fill"] = true;
    bar["small"] = true;
    bar["tooltip"] = `Volume ${h.clamp(now.volume, 0, 100)}%`;
    rows = h.append(rows, uiLib.row([bar]));
  }

  return uiLib.tree(rows);
}
export function transport(playing) {
  return [
    uiLib.icon_button("previous", "previous", "Previous"),
    (() => {
      if (playing) {
        return uiLib.icon_button("toggle", "pause", "Pause");
      } else {
        return uiLib.icon_button("toggle", "play", "Play");
      }
    })(),
    uiLib.icon_button("next", "next", "Next"),
  ];
}
export class Playing {
  playing = false;
  track = "";
  artists = [];
  album = "";
  duration = 0;
  position = 0;
  shuffle = false;
  repeat = "";
  volume = 0;
  art = "";
  uri = "";
  static read(value) {
    let artists6;
    {
      const value7 = value?.["artists"];
      if (Array.isArray(value7)) {
        let names = value7;
        artists6 = h.collect(h.map(h.filter_map(h.iter(names), h.as_str), h.to_owned));
      } else if (
        typeof value7 === "string" &&
        (() => {
          let name = value7;
          return !h.is_empty(name);
        })()
      ) {
        let name = value7;
        artists6 = [h.clone(name)];
      } else {
        artists6 = [];
      }
    }
    return Object.assign(new Playing(), {
      playing: h.as_bool(value?.["playing"]) ?? false,
      track: h.as_str(value?.["track"]) ?? "",
      artists: artists6,
      album: h.as_str(value?.["album"]) ?? "",
      duration: h.as_u64(value?.["duration_ms"]) ?? 0,
      position: h.as_u64(value?.["position_ms"]) ?? 0,
      shuffle: h.as_bool(value?.["shuffle"]) ?? false,
      repeat: h.as_str(value?.["repeat"]) ?? "off",
      volume: h.as_i64(value?.["volume"]) ?? -1,
      art: h.as_str(value?.["album_art"]) ?? "",
      uri: h.as_str(value?.["uri"]) ?? "",
    });
  }
  $link(uri) {
    try {
      let id = h.requireValue(h.strip_prefix(this.uri, "spotify:track:"));
      return (() => {
        if (uri) {
          return h.clone(this.uri);
        } else {
          return `https://open.spotify.com/track/${id}`;
        }
      })();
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
  volume_open = false;
  add_by = false;
  share = false;
  previous = false;
  play = false;
  next = false;
  hide_disabled = false;
  static default_() {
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
  host = new hostLib.Host();
  now = new Playing();
  read_at = 0;
  paused_at = undefined;
  ticking = undefined;
  volume_open = false;
  now_retries = 0;
  $shown() {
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
  $ask_now() {
    let answer = this.host.ask("spotify.now", {}, "now");
    if (answer != null) {
      this.$took_now(answer);
      this.$draw();
    }
  }
  $took_now(answer) {
    const value9 = answer;
    if (h.has(value9, "ok")) {
      let value = value9.ok;

      this.now_retries = 0;
      this.$took(Playing.read(value));
    } else if (true && (() => this.now_retries < NOW_RETRIES)()) {
      this.now_retries += 1;
      let wait = 2000 << this.now_retries;
      hostLib.post("timers.after", { interval_ms: wait, tag: "now" });
    } else {
    }
  }
  $took(now) {
    let at = hostLib.now_ms();
    if (now.playing) {
      this.paused_at = undefined;
    } else {
      if (this.now.playing || this.paused_at == null) {
        this.paused_at = at;
      }
    }

    this.now = now;
    this.read_at = at;
  }
  $position(at) {
    if (this.now.playing) {
      return this.now.position + h.saturating_sub(at, this.read_at);
    } else {
      return this.now.position;
    }
  }
  $draw() {
    let at = hostLib.now_ms();
    let now = h.clone(this.now);
    now.position = Math.min(this.$position(at), Math.max(now.duration, now.position));
    let idle = h.is_some_and(this.paused_at, (paused) => h.saturating_sub(at, paused) >= IDLE_MS);
    if (h.is_empty(now.track) || idle) {
      uiLib.clear_slot("account.panel");
    } else {
      uiLib.set_slot("account.panel", player(now, this.$shown()));
    }

    if (this.host.boolean("panel") && !h.is_empty(now.track)) {
      uiLib.set_slot("voice.panel", uiLib.tree([uiLib.row(transport(now.playing))]));
    } else {
      uiLib.clear_slot("voice.panel");
    }

    if (this.host.boolean("composer") && !h.is_empty(now.track)) {
      let buttons = h.collect(h.skip(h.iter(transport(now.playing)), 1));
      uiLib.set_slot("composer", uiLib.tree([uiLib.row(buttons)]));
    } else {
      uiLib.clear_slot("composer");
    }

    if (this.host.boolean("title") && now.playing && !h.is_empty(now.track)) {
      hostLib.post("window.set_title", { suffix: uiLib.clip(`♪ ${now.track}`, 32) });
    } else {
      hostLib.post("window.set_title", {});
    }

    let tick = !h.is_empty(now.track) && (now.playing || !idle);
    let every10;
    if (now.playing && this.host.boolean("seek")) {
      every10 = 1000;
    } else {
      every10 = 60_000;
    }

    let wanted = tick ? every10 : undefined;
    if (!h.equal(wanted, this.ticking)) {
      if (this.ticking != null) {
        hostLib.post("timers.cancel", { tag: "tick" });
      }

      {
        let every12 = wanted;
        if (every12 != null) {
          hostLib.post("timers.every", { interval_ms: every12, tag: "tick" });
        }
      }
      this.ticking = wanted;
    }
  }
  $act(what, value) {
    let step = h.clamp(hostLib.integer(this.host, "step"), 1, 50);
    let at = hostLib.now_ms();
    let value21 = (() => {
      const value13 = what;
      if (value13 === "toggle" && (() => this.now.playing)()) {
        return ["spotify.pause", {}];
      } else if (value13 === "toggle") {
        return ["spotify.play", {}];
      } else if (value13 === "next") {
        return ["spotify.next", {}];
      } else if (
        value13 === "previous" &&
        (() => this.host.boolean("previous_button_restarts_track") && this.$position(at) > 3000)()
      ) {
        this.now.position = 0;
        this.read_at = at;
        return ["spotify.seek", { position_ms: 0 }];
      } else if (value13 === "previous") {
        return ["spotify.previous", {}];
      } else if (value13 === "shuffle") {
        return ["spotify.shuffle", { on: !this.now.shuffle }];
      } else if (value13 === "repeat") {
        let next14;
        {
          const value15 = h.as_str(this.now.repeat);
          if (value15 === "off") {
            next14 = "context";
          } else if (value15 === "context") {
            next14 = "track";
          } else {
            next14 = "off";
          }
        }
        this.now.repeat = next14;
        return ["spotify.repeat", { mode: next14 }];
      } else if (value13 === "seek") {
        let value16 = h.decimal(value);
        if (!!h.failed(value16)) {
          return;
        }
        let position = value16;
        this.now.position = h.integer(Math.max(position, 0.0));
        this.read_at = at;
        return ["spotify.seek", { position_ms: this.now.position }];
      } else if (value13 === "volume") {
        this.volume_open = !this.volume_open;
        this.$draw();
        return;
      } else if (value13 === "volume.set" || value13 === "louder" || value13 === "quieter") {
        let base17;
        if (this.now.volume < 0) {
          base17 = 50;
        } else {
          base17 = this.now.volume;
        }

        let percent = h.clamp(
          (() => {
            const value18 = what;
            if (value18 === "louder") {
              return base17 + step;
            } else if (value18 === "quieter") {
              return base17 - step;
            } else {
              return h.map_or(h.decimal(value), base17, (v) => h.integer(Math.round(v)));
            }
          })(),
          0,
          100,
        );
        this.now.volume = percent;
        return ["spotify.volume", { percent: percent }];
      } else if (value13 === "share") {
        {
          const value19 = this.now.$link(false);
          if (value19 != null) {
            let link = value19;

            hostLib.post("clipboard.write", { text: link });
            uiLib.toast("Song URL was copied to clipboard");
          } else if (value19 == null) {
            uiLib.toast("Song URL could not be copied to clipboard");
          }
        }
        return;
      } else if (value13 === "song") {
        {
          let value20;
          let link;
          if (
            ((value20 = this.now.$link(this.host.boolean("use_spotify_uris"))), value20 != null) &&
            ((link = value20), true)
          ) {
            this.host.ask("open.url", { url: link }, "open");
          }
        }
        return;
      } else {
        return;
      }
    })();
    if (!value21) return;
    let call = value21[0];
    let payload = value21[1];
    if (h.equal(what, "toggle")) {
      this.now.position = this.$position(at);
      this.read_at = at;
      this.now.playing = !this.now.playing;
    }

    if (h.equal(what, "shuffle")) {
      this.now.shuffle = !this.now.shuffle;
    }

    this.host.ask(call, payload, "control");
    this.$draw();
  }
  $page() {
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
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
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$page();
    this.$ask_now();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let redraw = answers.touched();
    for (const item22 of h.items(answers.replies)) {
      let tag = item22[0];
      let answer = item22[1];
      {
        const value23 = [h.as_str(tag), answer];
        if (value23[0] === "now") {
          let answer24 = value23[1];

          this.$took_now(answer24);
          redraw = true;
        } else if ((value23[0] === "control" || value23[0] === "open") && h.has(value23[1], "ok")) {
        } else if (h.has(value23[1], "error") || h.has(value23[1], "denied")) {
          let message = value23[1].error?.message ?? value23[1].denied?.reason;

          uiLib.toast(`Couldn't control Spotify: ${message}`);
        } else {
        }
      }
    }
    if (redraw) {
      this.$draw();
    }
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "tick")) {
      this.$draw();
    } else {
      if (h.equal(tag, "now")) {
        this.$ask_now();
      }
    }

    return undefined;
  }
  $event(_ctx, event) {
    if (h.equal(h.to_string(event.kind), "spotify_state")) {
      let heard = Playing.read(event.payload);
      if (h.is_empty(heard.track) && !h.is_empty(this.now.track)) {
        let paused = h.clone(this.now);
        paused.position = Math.min(
          this.$position(hostLib.now_ms()),
          Math.max(paused.duration, paused.position),
        );
        paused.playing = false;
        this.$took(paused);
        this.$draw();
        this.$ask_now();
      } else {
        this.$took(heard);
        this.$draw();
      }
    }

    return undefined;
  }
  $input(_ctx, input) {
    const value25 = input;
    if (
      value25?.kind === "widget" &&
      (() => {
        let slot = value25.slot;
        let id = value25.id;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value25.slot;
      let id = value25.id;

      if (h.equal(id, "#opened")) {
        this.$page();
      }
    } else if (value25?.kind === "widget") {
      let id = value25.id;
      let value = value25.value;
      this.$act(id, value);
    } else if (value25?.kind === "keybind") {
      let action = value25.action;
      this.$act(action, "");
    } else {
    }
  }
}
const plugin = new Controls();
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
