import { call, post, register, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { has as hasField, reason as answerReason } from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host } from "../../kit/host";
import * as uiLib from "../../kit/ui";
import { go_live_with as goLiveWith, stop_live as stopLive } from "../../kit/voice";

export const SECTIONS = [
  ["Default sources", ["screen_to_stream", "device_to_stream"]],
  ["Stream options", ["share_audio"]],
  ["", ["behavior_if_streaming", "show_toast"]],
];

type Source = "Screen" | "Device" | "Game";
type Tone = "Success" | "Info" | "Warning" | "Error";
const icons = { Success: "check", Info: "eye", Warning: "eye-off", Error: "ban" };
function callState() {
  const reply = call("voice.state");
  const state = reply !== "unsupported" && "ok" in reply ? reply.ok : null;
  const connected = !!state?.room && (!state.phase || state.phase === "connected");
  return [connected, !!state?.streaming] as const;
}
const host = new Host();

/** What this plugin started, as `whatIsStreaming` says it for the original; none once no share runs. */
let activeSource: Source | undefined;

/** The games Yapfast sees running, the last one the one a game share names. */
const games: string[] = [];

/** `share_audio` as the share last got it, so a change to what it already has asks for nothing. */
let appliedAudio = true;

function page() {
  const rows = [
    uiLib.row([uiLib.muted("Bind the keys in Settings > Keybinds, under Shortcut Screenshare Screen.")]),
    uiLib.row([uiLib.button("open_keybinds", "Open keybinds")]),
  ];
  rows.push(...formSections(SECTIONS));
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}

function say(words: string, tone: Tone) {
  if (host.boolean("show_toast")) {
    uiLib.toast_icon(words, icons[tone]);
  }
}

function optionsFor(kind: Source) {
  const audio = host.boolean("share_audio");
  if (kind === "Screen")
    return {
      kind: "screen",
      name: host.string("screen_to_stream").trim() || undefined,
      audio: audio ? "all" : "off",
    };
  if (kind === "Device")
    return { kind: "camera", name: host.string("device_to_stream").trim() || undefined, audio: undefined };
  const name = games.at(-1)?.trim();
  if (name) return { kind: "window", name, audio: audio ? "window" : "off" };
}

/** STREAM_START with the options for `kind`: true when Yapfast took it. A refusal of the permission says why; a source that isn't there says what the original says for one. */
function goLive(kind: Source, none: string) {
  const options = optionsFor(kind);
  if (options == null) {
    say(none.replace("{}", kind.toLowerCase()), "Error");
    return false;
  }
  const source = {
    kind: options.kind,
    id: undefined,
    name: options.name,
  };
  const reply = goLiveWith(undefined, undefined, source, options.audio).call();
  if (hasField(reply, "denied")) {
    const reason = answerReason(reply);
    uiLib.toast_icon(`Couldn't start the share: ${reason}`, icons.Error);
    return false;
  } else if (hasField(reply, "error")) {
    say(none.replace("{}", kind.toLowerCase()), "Error");
    return false;
  } else {
    activeSource = kind;
    return true;
  }
}

function start(kind: Source) {
  const [connected, streaming] = callState();
  if (!connected) return say("No active call to start screenshare!", "Error");
  if (!streaming) {
    if (goLive(kind, "No available sources to start stream with for type {}!")) {
      say("Screenshare started!", "Success");
    }
  } else if (host.string("behavior_if_streaming") === "toggle_source") {
    const current = activeSource ?? "Screen";
    const nextSource = current === kind ? switched(current) : kind;
    if (goLive(nextSource, "No available sources to switch to for type {}!")) {
      say(`Screenshare source switched to ${nextSource.toLowerCase()}!`, "Info");
    }
  } else {
    stop();
  }
}

function stop() {
  if (callState()[1]) {
    stopLive().done();
    activeSource = undefined;
    say("Screenshare stopped!", "Info");
  } else {
    say("No active screenshare to stop!", "Warning");
  }
}

function update() {
  if (callState()[1]) {
    const kind = activeSource ?? "Screen";
    if (goLive(kind, "No available sources to update stream with!")) {
      say("Screenshare updated!", "Info");
    }
  } else {
    say("No active screenshare to update!", "Warning");
  }
}

function switchSource() {
  if (callState()[1]) {
    const nextSource = switched(activeSource ?? "Screen");
    if (goLive(nextSource, "No available sources to switch to for type {}!")) {
      say(`Screenshare source switched to ${nextSource.toLowerCase()}!`, "Info");
    }
  } else {
    say("No active screenshare to switch source on!", "Warning");
  }
}

function toggleAudio() {
  const on = !host.boolean("share_audio");
  host.set("share_audio", on);
  appliedAudio = on;
  update();
  say(`Stream Audio sharing ${on ? "enabled" : "disabled"}!`, "Info");
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  const audio = host.boolean("share_audio");
  if (answers.settings.some((key) => key === "share_audio") && audio !== appliedAudio) {
    appliedAudio = audio;
    update();
  }
}

function handleEvent({ kind, payload }: Event) {
  if (kind === "voice_state") {
    if (!("streaming" in payload && payload.streaming)) activeSource = undefined;
    return;
  }
  if (kind !== "game_start" && kind !== "game_stop") return;
  if (!("name" in payload) || !payload.name) return;
  const index = games.indexOf(payload.name);
  if (index >= 0) games.splice(index, 1);
  if (kind === "game_start") games.push(payload.name);
}
function switched(kind: Source): Source {
  return kind === "Screen" ? "Game" : "Screen";
}
register({
  activate() {
    host.load(manifest);
    host.read_all();
    appliedAudio = host.boolean("share_audio");
    page();
  },
  input(input: Input) {
    if (input.kind === "keybind") {
      const action = input.action;
      if (action === "stream_screen") {
        start("Screen");
      } else if (action === "stream_device") {
        start("Device");
      } else if (action === "stream_game") {
        start("Game");
      } else if (action === "stream_stop") {
        stop();
      } else if (action === "toggle_switch_source") {
        switchSource();
      } else if (action === "toggle_share_audio") {
        toggleAudio();
      }
    } else if (input.kind === "widget" && input.slot === "settings.page" && input.id === "open_keybinds") {
      post("ui.open_page", { page: "settings/keybinds" });
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
