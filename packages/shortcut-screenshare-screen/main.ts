import { register, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host } from "../../kit/host";
import { Request, answer as requestAnswer } from "../../kit/request";
import * as uiLib from "../../kit/ui";
import * as voiceLib from "../../kit/voice";

export const SECTIONS = [
  ["Default sources", ["screen_to_stream", "device_to_stream"]],
  ["Stream options", ["share_audio"]],
  ["", ["behavior_if_streaming", "show_toast"]],
];

/** The original's `getStreamOptionsFor`: the source a kind shares and the sound, or `undefined` when there is none (no game is running). */
export function options(
  kind: string,
  screen: string,
  device: string,
  game: string | undefined,
  sound: boolean,
) {
  const named = (name: string) => h.filter(name.trim(), (nextName) => nextName.length !== 0);
  if (kind === "Screen")
    return Object.assign(new Options(), {
      kind: "screen",
      name: named(screen),
      audio: sound ? "all" : "off",
    });
  if (kind === "Device")
    return Object.assign(new Options(), {
      kind: "camera",
      name: named(device),
      audio: undefined,
    });
  if (kind === "Game")
    return h.map(h.and_then(game, named), (name) =>
      Object.assign(new Options(), {
        kind: "window",
        name,
        audio: sound ? "window" : "off",
      }),
    );
}

/** The call as `voice.state` answers it: connected, and sharing. */
export function callState() {
  const call = requestAnswer(Request.create("voice.state", {}).call());
  if (call != null) {
    return [
      h.is_some_and(h.as_str(call?.room), (room) => !h.is_empty(room)) &&
        h.is_none_or(h.as_str(call?.phase), (phase) => phase === "connected"),
      h.as_bool(call?.streaming) ?? false,
    ];
  } else return [false, false];
}

export class Options {
  kind = "";
  name: string | undefined = undefined;
  audio: string | undefined = undefined;
}

export class Shortcut {
  host = new Host();

  /** What this plugin started, as `whatIsStreaming` says it for the original; none once no share runs. */
  current: string | undefined = undefined;

  /** The games Yapfast sees running, the last one the one a game share names. */
  games: string[] = [];

  /** `share_audio` as the share last got it, so a change to what it already has asks for nothing. */
  applied_audio = false;

  static defaults() {
    return Object.assign(new Shortcut(), {
      host: new Host(),
      current: undefined,
      games: [],
      applied_audio: true,
    });
  }

  page() {
    let rows = [
      uiLib.row([uiLib.muted("Bind the keys in Settings > Keybinds, under Shortcut Screenshare Screen.")]),
      uiLib.row([uiLib.button("open_keybinds", "Open keybinds")]),
    ];
    rows = h.extended(rows, formSections(SECTIONS));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  /** The original's `showToast`: said only while Show toasts is on. */
  say(words: string, tone: string) {
    if (this.host.boolean("show_toast")) {
      uiLib.toast_icon(words, Tone.withIcon(tone));
    }
  }

  optionsFor(kind: string) {
    return options(
      kind,
      this.host.string("screen_to_stream"),
      this.host.string("device_to_stream"),
      h.map(h.last(this.games), h.as_str),
      this.host.boolean("share_audio"),
    );
  }

  /** STREAM_START with the options for `kind`: true when Yapfast took it. A refusal of the permission says why; a source that isn't there says what the original says for one. */
  goLive(kind: string, none: string) {
    const optionsForResult = this.optionsFor(kind);
    if (optionsForResult == null) {
      this.say(h.replace(none, "{}", Kind.word(kind)), "Error");
      return false;
    }
    const source = {
      kind: optionsForResult.kind,
      id: undefined,
      name: optionsForResult.name,
    };
    const callResult = voiceLib.go_live_with(undefined, undefined, source, optionsForResult.audio).call();
    if (h.has(callResult, "denied")) {
      const reason = h.reason(callResult);
      uiLib.toast_icon(`Couldn't start the share: ${reason}`, Tone.withIcon("Error"));
      return false;
    } else if (h.has(callResult, "error")) {
      this.say(h.replace(none, "{}", Kind.word(kind)), "Error");
      return false;
    } else {
      this.current = kind;
      return true;
    }
  }

  /** The original's `startStream`. */
  start(kind: string) {
    const callStateResult = callState();
    const [connected, streaming] = callStateResult;
    if (!connected) return this.say("No active call to start screenshare!", "Error");
    if (!streaming) {
      if (this.goLive(kind, "No available sources to start stream with for type {}!")) {
        this.say("Screenshare started!", "Success");
      }
    } else if (this.host.string("behavior_if_streaming") === "toggle_source") {
      const current = this.current ?? "Screen";
      const new_ = current === kind ? Kind.switched(current) : kind;
      if (this.goLive(new_, "No available sources to switch to for type {}!")) {
        this.say(`Screenshare source switched to ${Kind.word(new_)}!`, "Info");
      }
    } else {
      this.stop();
    }
  }

  /** The original's `stopStream`. */
  stop() {
    if (callState()[1]) {
      voiceLib.stop_live().done();
      this.current = undefined;
      this.say("Screenshare stopped!", "Info");
    } else {
      this.say("No active screenshare to stop!", "Warning");
    }
  }

  /** The original's `updateStream`: the same share again with the settings as they are now. */
  update() {
    if (callState()[1]) {
      const kind = this.current ?? "Screen";
      if (this.goLive(kind, "No available sources to update stream with!")) {
        this.say("Screenshare updated!", "Info");
      }
    } else {
      this.say("No active screenshare to update!", "Warning");
    }
  }

  /** The original's `toggleSwitchSource`. */
  switchSource() {
    if (callState()[1]) {
      const new_ = Kind.switched(this.current ?? "Screen");
      if (this.goLive(new_, "No available sources to switch to for type {}!")) {
        this.say(`Screenshare source switched to ${Kind.word(new_)}!`, "Info");
      }
    } else {
      this.say("No active screenshare to switch source on!", "Warning");
    }
  }

  /** The original's `toggleShareAudio`. */
  toggleAudio() {
    const on = !this.host.boolean("share_audio");
    this.host.set("share_audio", on);
    this.applied_audio = on;
    this.update();
    this.say(`Stream Audio sharing ${on ? "enabled" : "disabled"}!`, "Info");
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.applied_audio = this.host.boolean("share_audio");
    this.page();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    const audio = this.host.boolean("share_audio");
    if (answers.settings.some((key) => key === "share_audio") && audio !== this.applied_audio) {
      this.applied_audio = audio;
      this.update();
    }
  }

  handleEvent(event: Event) {
    const payload = event.payload;
    const kind = event.kind;
    if (kind === "voice_state") {
      if (!(h.as_bool(h.get(payload, "streaming")) ?? false)) {
        this.current = undefined;
      }
    } else if (kind === "game_start") {
      const name = h.as_str(h.get(payload, "name")) ?? "";
      h.retain(this.games, (game) => game !== name);
      if (!h.is_empty(name)) {
        this.games.push(name);
      }
    } else if (kind === "game_stop") {
      const name = h.as_str(h.get(payload, "name")) ?? "";
      h.retain(this.games, (game) => game !== name);
    }
  }

  handleInput(input: Input) {
    if (input.kind === "keybind") {
      const action = input.action;
      if (action === "stream_screen") {
        this.start("Screen");
      } else if (action === "stream_device") {
        this.start("Device");
      } else if (action === "stream_game") {
        this.start("Game");
      } else if (action === "stream_stop") {
        this.stop();
      } else if (action === "toggle_switch_source") {
        this.switchSource();
      } else if (action === "toggle_share_audio") {
        this.toggleAudio();
      }
    } else if (input.kind === "widget" && input.slot === "settings.page" && input.id === "open_keybinds") {
      Request.create("ui.open_page", {
        page: "settings/keybinds",
      }).call();
    }
  }
}

export class Kind {
  /** The word the original's toasts use. */
  static word(kind: string) {
    if (kind === "Screen") return "screen";
    if (kind === "Device") return "device";
    if (kind === "Game") return "game";
  }

  /** The original's `mappedSourcesTypes`: where "switch source" goes from here. */
  static switched(kind: string) {
    if (kind === "Screen") return "Game";
    return "Screen";
  }
}

export class Tone {
  static withIcon(kind: string) {
    if (kind === "Success") return "check";
    if (kind === "Info") return "eye";
    if (kind === "Warning") return "eye-off";
    if (kind === "Error") return "ban";
  }
}

const plugin = Shortcut.defaults();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
