import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as requestLib from "../../kit/request";
import * as uiLib from "../../kit/ui";
import * as voiceLib from "../../kit/voice";
export const SECTIONS = [
  ["Default sources", ["screen_to_stream", "device_to_stream"]],
  ["Stream options", ["share_audio"]],
  ["", ["behavior_if_streaming", "show_toast"]],
];
export function options(kind, screen, device, game, sound) {
  let named = (name) =>
    h.map(
      h.filter(name.trim(), (name1) => !h.is_empty(name1)),
      h.to_owned,
    );
  {
    const value2 = kind;
    if (value2 === "Screen") {
      return Object.assign(new Options(), {
        kind: "screen",
        name: named(screen),
        audio: (() => {
          if (sound) {
            return "all";
          } else {
            return "off";
          }
        })(),
      });
    } else if (value2 === "Device") {
      return Object.assign(new Options(), { kind: "camera", name: named(device), audio: undefined });
    } else if (value2 === "Game") {
      return h.map(h.and_then(game, named), (name) =>
        Object.assign(new Options(), {
          kind: "window",
          name: name,
          audio: (() => {
            if (sound) {
              return "window";
            } else {
              return "off";
            }
          })(),
        }),
      );
    }
  }
}
export function call_state() {
  let call = requestLib.answer(requestLib.Request.new_("voice.state", {}).$call());
  {
    const value3 = call;
    if (value3 != null) {
      let call4 = value3;
      return [
        h.is_some_and(h.as_str(call4?.["room"]), (room) => !h.is_empty(room)) &&
          h.is_none_or(h.as_str(call4?.["phase"]), (phase) => h.equal(phase, "connected")),
        h.as_bool(call4?.["streaming"]) ?? false,
      ];
    } else if (value3 == null) {
      return [false, false];
    }
  }
}
export class Options {
  kind = "";
  name = undefined;
  audio = undefined;
}
export class Shortcut {
  host = new hostLib.Host();
  current = undefined;
  games = [];
  applied_audio = false;
  static default_() {
    return Object.assign(new Shortcut(), {
      host: new hostLib.Host(),
      current: undefined,
      games: [],
      applied_audio: true,
    });
  }
  $page() {
    let rows = [
      uiLib.row([uiLib.muted("Bind the keys in Settings > Keybinds, under Shortcut Screenshare Screen.")]),
      uiLib.row([uiLib.button("open_keybinds", "Open keybinds")]),
    ];
    rows = h.extended(rows, formLib.sections(SECTIONS));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $say(words, tone) {
    if (this.host.boolean("show_toast")) {
      uiLib.toast_icon(words, Tone.prototype.$icon.call(tone));
    }
  }
  $options_for(kind) {
    return options(
      kind,
      this.host.string("screen_to_stream"),
      this.host.string("device_to_stream"),
      h.map(h.last(this.games), h.as_str),
      this.host.boolean("share_audio"),
    );
  }
  $go_live(kind, none) {
    let value5 = this.$options_for(kind);
    if (!(value5 != null)) {
      this.$say(h.replace(none, "{}", Kind.prototype.$word.call(kind)), "Error");
      return false;
    }
    let options6 = value5;
    let source = { kind: options6.kind, id: undefined, name: options6.name };
    {
      const value7 = voiceLib.go_live_with(undefined, undefined, source, options6.audio).$call();
      if (h.has(value7, "denied")) {
        let reason = value7.error?.message ?? value7.denied?.reason;

        uiLib.toast_icon(`Couldn't start the share: ${reason}`, Tone.prototype.$icon.call("Error"));
        return false;
      } else if (h.has(value7, "error")) {
        this.$say(h.replace(none, "{}", Kind.prototype.$word.call(kind)), "Error");
        return false;
      } else {
        this.current = kind;
        return true;
      }
    }
  }
  $start(kind) {
    let value8 = call_state();
    let connected = value8[0];
    let streaming = value8[1];
    if (!connected) {
      return this.$say("No active call to start screenshare!", "Error");
    }

    if (!streaming) {
      if (this.$go_live(kind, "No available sources to start stream with for type {}!")) {
        this.$say("Screenshare started!", "Success");
      }
    } else {
      if (h.equal(this.host.string("behavior_if_streaming"), "toggle_source")) {
        let current = this.current ?? "Screen";
        let new_9;
        if (h.equal(current, kind)) {
          new_9 = Kind.prototype.$switched.call(current);
        } else {
          new_9 = kind;
        }

        if (this.$go_live(new_9, "No available sources to switch to for type {}!")) {
          this.$say(`Screenshare source switched to ${Kind.prototype.$word.call(new_9)}!`, "Info");
        }
      } else {
        this.$stop();
      }
    }
  }
  $stop() {
    if (call_state()[1]) {
      voiceLib.stop_live().$done();
      this.current = undefined;
      this.$say("Screenshare stopped!", "Info");
    } else {
      this.$say("No active screenshare to stop!", "Warning");
    }
  }
  $update() {
    if (call_state()[1]) {
      let kind = this.current ?? "Screen";
      if (this.$go_live(kind, "No available sources to update stream with!")) {
        this.$say("Screenshare updated!", "Info");
      }
    } else {
      this.$say("No active screenshare to update!", "Warning");
    }
  }
  $switch_source() {
    if (call_state()[1]) {
      let new_ = Kind.prototype.$switched.call(this.current ?? "Screen");
      if (this.$go_live(new_, "No available sources to switch to for type {}!")) {
        this.$say(`Screenshare source switched to ${Kind.prototype.$word.call(new_)}!`, "Info");
      }
    } else {
      this.$say("No active screenshare to switch source on!", "Warning");
    }
  }
  $toggle_audio() {
    let on = !this.host.boolean("share_audio");
    this.host.set("share_audio", on);
    this.applied_audio = on;
    this.$update();
    this.$say(
      `Stream Audio sharing ${(() => {
        if (on) {
          return "enabled";
        } else {
          return "disabled";
        }
      })()}!`,
      "Info",
    );
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.applied_audio = this.host.boolean("share_audio");
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let audio = this.host.boolean("share_audio");
    if (
      h.any(h.iter(answers.settings), (key) => h.equal(key, "share_audio")) &&
      !h.equal(audio, this.applied_audio)
    ) {
      this.applied_audio = audio;
      this.$update();
    }
  }
  $event(_ctx, event) {
    let payload = event.payload;
    {
      const value10 = h.as_str(h.to_string(event.kind));
      if (value10 === "voice_state") {
        if (!(h.as_bool(payload?.["streaming"]) ?? false)) {
          this.current = undefined;
        }
      } else if (value10 === "game_start") {
        let name = h.as_str(payload?.["name"]) ?? "";
        h.retain(this.games, (game) => !h.equal(game, name));
        if (!h.is_empty(name)) {
          this.games = h.append(this.games, name);
        }
      } else if (value10 === "game_stop") {
        let name = h.as_str(payload?.["name"]) ?? "";
        h.retain(this.games, (game) => !h.equal(game, name));
      } else {
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    const value11 = input;
    if (value11?.kind === "keybind") {
      let action = value11.action;
      {
        const value12 = h.as_str(action);
        if (value12 === "stream_screen") {
          this.$start("Screen");
        } else if (value12 === "stream_device") {
          this.$start("Device");
        } else if (value12 === "stream_game") {
          this.$start("Game");
        } else if (value12 === "stream_stop") {
          this.$stop();
        } else if (value12 === "toggle_switch_source") {
          this.$switch_source();
        } else if (value12 === "toggle_share_audio") {
          this.$toggle_audio();
        } else {
        }
      }
    } else if (
      value11?.kind === "widget" &&
      (() => {
        let slot = value11.slot;
        let id = value11.id;
        return h.equal(slot, "settings.page") && h.equal(id, "open_keybinds");
      })()
    ) {
      let slot = value11.slot;
      let id = value11.id;

      requestLib.Request.new_("ui.open_page", { page: "settings/keybinds" }).$call();
    } else {
    }
  }
}
export class Kind {
  $word() {
    const value13 = this;
    if (value13 === "Screen") {
      return "screen";
    } else if (value13 === "Device") {
      return "device";
    } else if (value13 === "Game") {
      return "game";
    }
  }
  $switched() {
    const value14 = this;
    if (value14 === "Screen") {
      return "Game";
    } else if (value14 === "Device" || value14 === "Game") {
      return "Screen";
    }
  }
}
export class Tone {
  $icon() {
    const value15 = this;
    if (value15 === "Success") {
      return "check";
    } else if (value15 === "Info") {
      return "eye";
    } else if (value15 === "Warning") {
      return "eye-off";
    } else if (value15 === "Error") {
      return "ban";
    }
  }
}
const plugin = Shortcut.default_();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
