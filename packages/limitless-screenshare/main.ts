import { call, register, type Answer, type Batch } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_str as asString,
  clamp,
  has as hasField,
  is_finite as isFinite,
  parse as parseInteger,
  reason as answerReason,
  split_whitespace as splitWhitespace,
} from "../../kit/helpers";
import { Host, getStored, integerSetting, putStored } from "../../kit/host";
import * as ui from "../../kit/ui";
import { Resolution, go_live as goLive, stop_live as stopLive } from "../../kit/voice";

export const RESOLUTIONS = [
  ["480", "480p"],
  ["720", "720p"],
  ["1080", "1080p"],
  ["1440", "1440p"],
  ["source", "Source"],
];

/** The presets the setting names: numbers in 1..=`max`, each once, ascending. */
export function presets(text: string, max: number) {
  const upper = clamp(max, 1, 120);
  const rates = text
    .split(/[,\s]+/)
    .map(parseInteger)
    .filter((rate): rate is number => rate != null && rate >= 1 && rate <= upper);
  return [...new Set(rates)].sort((a, b) => a - b);
}

/** A typed frame rate: a number clamped to 1..=`max`; `undefined` while the field is empty or half typed. */
export function typedFps(text: string, max: number) {
  const value = parseInteger(text.trim());
  if (value == null) return;
  if (!isFinite(value)) return;
  return Math.trunc(clamp(Math.trunc(Math.round(value)), 1, Math.trunc(clamp(max, 1, 120))));
}

/** Whether this account is sharing a screen now (`voice.state`); false when unknown. */
export function streaming() {
  const answer = call("voice.state");
  return answer !== "unsupported" && "ok" in answer && answer.ok?.streaming === true;
}

const host = new Host();
let dialog = false;
let currentResolution = "";
let currentFps = 0;

/** A Go live on its way: Yapfast hasn't answered the share (or the stop before it) yet, as when it asks the person first. A second click waits. */
let starting = false;

function maxFps() {
  return Math.trunc(clamp(integerSetting(host, "max_fps"), 1, 120));
}

/** The resolutions the settings offer; never none. */
function getOffered() {
  const shown = RESOLUTIONS.filter((item) => {
    const value = item[0];
    return host.boolean(`show_${value}`);
  });
  if (shown.length === 0) return RESOLUTIONS;
  return shown;
}

function startPick() {
  const remembered = host.boolean("remember") ? getStored(host, "last") : undefined;
  const [resolution, fps] = remembered ?? [
    host.string("default_resolution"),
    Math.trunc(clamp(integerSetting(host, "default_fps"), 1, 120)),
  ];
  currentFps = clamp(fps, 1, maxFps());
  currentResolution = Resolution.parse(resolution) != null ? resolution : "1080";
  if (
    !getOffered().some((item) => {
      const value = item[0];
      return value === currentResolution;
    })
  ) {
    currentResolution = getOffered()[0][0];
  }
}

function draw() {
  const button = ui.tree([ui.row([ui.icon_button("open", "sparkles", "Stream quality")])]);
  const selectedButton = host.string("button");
  if (selectedButton === "panel") {
    ui.set_slot("voice.panel", button);
    ui.clear_slot("call.actions");
  } else if (selectedButton === "call") {
    ui.set_slot("call.actions", button);
    ui.clear_slot("voice.panel");
  } else {
    ui.clear_slot("voice.panel");
    ui.clear_slot("call.actions");
  }
  if (dialog) {
    drawDialog();
  }
}

function drawDialog() {
  const offered = getOffered();
  const labels = offered.map((item) => item[1]);
  const current =
    offered.find((item) => {
      const value = item[0];
      return value === currentResolution;
    })?.[1] ?? "";
  const max = maxFps();
  const rows = [
    ui.row([ui.title("Stream quality")]),
    ui.row([
      ui.setting(
        "Resolution",
        "Yapfast's own sizes; Source is the screen's.",
        ui.dropdown("resolution", "", labels, current),
      ),
    ]),
    ui.row([
      ui.setting(
        "Frame rate",
        `1 to ${max} frames a second.`,
        ui.number("fps", "", Number(currentFps), 1.0, Number(max), 1.0),
      ),
    ]),
  ];
  const nextPresets = presets(host.string("fps_presets"), max);
  if (nextPresets.length !== 0) {
    const nextLabels = nextPresets.map((fps) => `${fps} fps`);
    const shown = nextLabels.map(asString);
    const nextCurrent = nextLabels[nextPresets.indexOf(currentFps)] ?? "";
    rows.push(ui.row([ui.segmented("preset", shown, nextCurrent)]));
  }
  const nextStreaming = streaming();
  rows.push(
    ui.row([
      ui.muted(
        "Shares the screen or window you picked last (on Wayland, what the system's dialog picks). A high frame rate takes a fast connection and a strong computer.",
      ),
    ]),
  );
  if (nextStreaming) {
    rows.push(
      ui.row([
        ui.muted("Restarting a share briefly stops it; on Wayland the system asks again what to share."),
      ]),
    );
  }
  rows.push(ui.end_buttons([ui.primary("golive", nextStreaming ? "Restart live" : "Go live")]));
  ui.dialog(ui.tree(rows));
}

function drawPage() {
  const form = (keys: string[]) => ui.row([ui.settings_form(keys)]);
  const rows = ui.group("Frame rate", [form(["max_fps", "fps_presets"])]);
  rows.push(
    ...ui.group("Resolutions", [form(["show_480", "show_720", "show_1080", "show_1440", "show_source"])]),
  );
  rows.push(...ui.group("Starting pick", [form(["default_resolution", "default_fps", "remember"])]));
  rows.push(...ui.group("Button", [form(["button"])]));
  ui.set_slot("settings.page", ui.tree(rows));
}

function live() {
  if (starting || Resolution.parse(currentResolution) == null) return;
  if (streaming()) {
    starting = true;
    const answer = stopLive().ask(host, "stop");
    if (answer != null) {
      stopped(answer);
    }
    return;
  }
  start();
}

function start() {
  const resolution = Resolution.parse(currentResolution);
  if (resolution == null) {
    starting = false;
    return;
  }
  starting = true;
  const answer = goLive(resolution, currentFps).ask(host, "golive");
  if (answer != null) {
    wentLive(answer);
  }
}

/** The running share stopped, or didn't: then the new one isn't started. */
function stopped(answer: Answer) {
  if (hasField(answer, "denied") || hasField(answer, "error")) {
    const reason = answerReason(answer);
    starting = false;
    ui.toast(`Couldn't restart: ${reason}`);
  } else {
    start();
  }
}

/** Yapfast's answer to Go live: the dialog closes on a share, and stays with a toast on a refusal. */
function wentLive(answer: Answer) {
  starting = false;
  if (hasField(answer, "ok")) {
    if (host.boolean("remember")) {
      putStored(host, "last", [currentResolution, currentFps]);
    }
    dialog = false;
    ui.clear_slot("dialog");
  } else if (hasField(answer, "denied") || hasField(answer, "error")) {
    const reason = answerReason(answer);
    ui.toast(`Couldn't go live: ${reason}`);
  }
}

function widget(id: string, value: string) {
  if (id === "open") {
    startPick();
    dialog = true;
    drawDialog();
  } else if (id === "resolution") {
    const match = getOffered().find((item) => {
      const label = item[1];
      return label === value;
    });
    if (match != null) {
      const entry = match[0];
      currentResolution = entry;
    }
  } else if (id === "fps") {
    const fps = typedFps(value, maxFps());
    if (fps != null) {
      currentFps = fps;
      drawDialog();
    }
  } else if (id === "golive") {
    live();
  } else if (id === "preset") {
    const fps = parseInteger(splitWhitespace(value).next() ?? "");
    if (fps != null) {
      currentFps = clamp(fps, 1, maxFps());
      drawDialog();
    }
  }
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  for (const [tag, answer] of answers.replies) {
    if (tag === "stop") {
      stopped(answer);
    } else if (tag === "golive") {
      wentLive(answer);
    }
  }
  if (answers.touched()) {
    draw();
  }
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
    draw();
  },
  input(input: Input) {
    if (input.kind === "widget" && ["voice.panel", "call.actions", "dialog"].includes(input.slot)) {
      widget(input.id, input.value);
    } else if (input.kind === "widget" && input.slot === "settings.page" && input.id === "#opened") {
      drawPage();
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      dialog = false;
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
