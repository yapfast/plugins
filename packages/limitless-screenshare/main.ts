import { register, type Answer, type Batch } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, getStored, integerSetting, putStored } from "../../kit/host";
import { Request, answer as requestAnswer } from "../../kit/request";
import * as uiLib from "../../kit/ui";
import * as voiceLib from "../../kit/voice";

export const RESOLUTIONS = [
  ["480", "480p"],
  ["720", "720p"],
  ["1080", "1080p"],
  ["1440", "1440p"],
  ["source", "Source"],
];

/** The presets the setting names: numbers in 1..=`max`, each once, ascending. */
export function presets(text: string, max: number) {
  const found = h.collect(
    h.filter(
      h.filter_map(
        h.split(text, (c: string) => c === "," || h.is_whitespace(c)),
        (word) => h.ok(h.parse(word)),
      ),
      (fps) => h.contains(h.range(1, h.clamp(max, 1, 120) + 1), fps),
    ),
  );
  h.sort_unstable(found);
  h.dedup(found);
  return found;
}

/** A typed frame rate: a number clamped to 1..=`max`; `undefined` while the field is empty or half typed. */
export function typedFps(text: string, max: number) {
  try {
    const value = h.requireValue(h.ok(h.parse(text.trim())));
    if (!h.is_finite(value)) return;
    return Math.trunc(h.clamp(Math.trunc(Math.round(value)), 1, Math.trunc(h.clamp(max, 1, 120))));
  } catch (error) {
    return h.propagate(error);
  }
}

/** Whether this account is sharing a screen now (`voice.state`); false when unknown. */
export function streaming() {
  const call = requestAnswer(Request.create("voice.state", null).call());
  return h.is_some_and(call, (nextCall) => h.as_bool(nextCall?.streaming) ?? false);
}

export class Limitless {
  host = new Host();
  dialog = false;
  resolution = "";
  fps = 0;

  /** A Go live on its way: Yapfast hasn't answered the share (or the stop before it) yet, as when it asks the person first. A second click waits. */
  starting = false;

  maxFps() {
    return Math.trunc(h.clamp(integerSetting(this.host, "max_fps"), 1, 120));
  }

  /** The resolutions the settings offer; never none. */
  offered() {
    const shown = RESOLUTIONS.filter((item) => {
      const value = item[0];
      return this.host.boolean(`show_${value}`);
    });
    if (shown.length === 0) return h.clone(RESOLUTIONS);
    return shown;
  }

  startPick() {
    const remembered = this.host.boolean("remember") ? getStored(this.host, "last") : undefined;
    const otherwiseResult = h.otherwise(remembered, () => [
      this.host.string("default_resolution"),
      Math.trunc(h.clamp(integerSetting(this.host, "default_fps"), 1, 120)),
    ]);
    const [resolution, fps] = otherwiseResult;
    this.fps = h.clamp(fps, 1, this.maxFps());
    this.resolution = voiceLib.Resolution.parse(resolution) != null ? resolution : "1080";
    if (
      !h.any(h.iter(this.offered()), (item) => {
        const value = item[0];
        return h.equal(value, this.resolution);
      })
    ) {
      this.resolution = this.offered()[0][0];
    }
  }

  draw() {
    const button = uiLib.tree([uiLib.row([uiLib.icon_button("open", "sparkles", "Stream quality")])]);
    const asStrResult = this.host.string("button");
    if (asStrResult === "panel") {
      uiLib.set_slot("voice.panel", button);
      uiLib.clear_slot("call.actions");
    } else if (asStrResult === "call") {
      uiLib.set_slot("call.actions", button);
      uiLib.clear_slot("voice.panel");
    } else {
      uiLib.clear_slot("voice.panel");
      uiLib.clear_slot("call.actions");
    }
    if (this.dialog) {
      this.drawDialog();
    }
  }

  drawDialog() {
    const offered = this.offered();
    const labels = h.collect(h.map(h.iter(offered), (item) => item[1]));
    const current =
      h.map(
        h.find(h.iter(offered), (item) => {
          const value = item[0];
          return h.equal(value, this.resolution);
        }),
        (item) => item[1],
      ) ?? "";
    const max = this.maxFps();
    let rows = [
      uiLib.row([uiLib.title("Stream quality")]),
      uiLib.row([
        uiLib.setting(
          "Resolution",
          "Yapfast's own sizes; Source is the screen's.",
          uiLib.dropdown("resolution", "", labels, current),
        ),
      ]),
      uiLib.row([
        uiLib.setting(
          "Frame rate",
          `1 to ${max} frames a second.`,
          uiLib.number("fps", "", Number(this.fps), 1.0, Number(max), 1.0),
        ),
      ]),
    ];
    const nextPresets = presets(this.host.string("fps_presets"), max);
    if (nextPresets.length !== 0) {
      const nextLabels = nextPresets.map((fps) => `${fps} fps`);
      const shown = h.collect(h.map(h.iter(nextLabels), h.as_str));
      const nextCurrent =
        h.map(
          h.position(h.iter(nextPresets), (fps) => h.equal(fps, this.fps)),
          (at) => h.as_str(nextLabels[at]),
        ) ?? "";
      rows.push(uiLib.row([uiLib.segmented("preset", shown, nextCurrent)]));
    }
    const nextStreaming = streaming();
    rows.push(
      uiLib.row([
        uiLib.muted(
          "Shares the screen or window you picked last (on Wayland, what the system's dialog picks). A high frame rate takes a fast connection and a strong computer.",
        ),
      ]),
    );
    if (nextStreaming) {
      rows.push(
        uiLib.row([
          uiLib.muted("Restarting a share briefly stops it; on Wayland the system asks again what to share."),
        ]),
      );
    }
    rows.push(uiLib.end_buttons([uiLib.primary("golive", nextStreaming ? "Restart live" : "Go live")]));
    uiLib.dialog(uiLib.tree(rows));
  }

  drawPage() {
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Frame rate", [form(["max_fps", "fps_presets"])]);
    rows = h.extended(
      rows,
      uiLib.group("Resolutions", [form(["show_480", "show_720", "show_1080", "show_1440", "show_source"])]),
    );
    rows = h.extended(
      rows,
      uiLib.group("Starting pick", [form(["default_resolution", "default_fps", "remember"])]),
    );
    rows = h.extended(rows, uiLib.group("Button", [form(["button"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  live() {
    if (this.starting || voiceLib.Resolution.parse(this.resolution) == null) return;
    if (streaming()) {
      this.starting = true;
      const answer = voiceLib.stop_live().ask(this.host, "stop");
      if (answer != null) {
        this.stopped(answer);
      }
      return;
    }
    this.start();
  }

  start() {
    const parseResult = voiceLib.Resolution.parse(this.resolution);
    if (parseResult == null) {
      this.starting = false;
      return;
    }
    const resolution = parseResult;
    this.starting = true;
    const answer = voiceLib.go_live(resolution, this.fps).ask(this.host, "golive");
    if (answer != null) {
      this.wentLive(answer);
    }
  }

  /** The running share stopped, or didn't: then the new one isn't started. */
  stopped(answer: Answer) {
    if (h.has(answer, "denied") || h.has(answer, "error")) {
      const reason = h.reason(answer);
      this.starting = false;
      uiLib.toast(`Couldn't restart: ${reason}`);
    } else {
      this.start();
    }
  }

  /** Yapfast's answer to Go live: the dialog closes on a share, and stays with a toast on a refusal. */
  wentLive(answer: Answer) {
    this.starting = false;
    if (h.has(answer, "ok")) {
      if (this.host.boolean("remember")) {
        putStored(this.host, "last", [this.resolution, this.fps]);
      }
      this.dialog = false;
      uiLib.clear_slot("dialog");
    } else if (h.has(answer, "denied") || h.has(answer, "error")) {
      const reason = h.reason(answer);
      uiLib.toast(`Couldn't go live: ${reason}`);
    }
  }

  widget(id: string, value: string) {
    if (id === "open") {
      this.startPick();
      this.dialog = true;
      this.drawDialog();
    } else if (id === "resolution") {
      const findResult = h.find(h.iter(this.offered()), (item) => {
        const label = item[1];
        return h.equal(label, value);
      });
      if (findResult != null) {
        const entry = findResult[0];
        this.resolution = entry;
      }
    } else if (id === "fps") {
      const fps = typedFps(value, this.maxFps());
      if (fps != null) {
        this.fps = fps;
        this.drawDialog();
      }
    } else if (id === "golive") {
      this.live();
    } else if (id === "preset") {
      const andThenResult = h.and_then(h.split_whitespace(value).next(), (n) => h.ok(h.parse(n)));
      if (andThenResult != null) {
        const fps = andThenResult;
        this.fps = h.clamp(fps, 1, this.maxFps());
        this.drawDialog();
      }
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.draw();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of answers.replies) {
      const [tag, answer] = item;
      const asStrResult = h.as_str(tag);
      if (asStrResult === "stop") {
        this.stopped(answer);
      } else if (asStrResult === "golive") {
        this.wentLive(answer);
      }
    }
    if (answers.touched()) {
      this.draw();
    }
  }

  handleInput(input: Input) {
    if (
      input.kind === "widget" &&
      (() => {
        const slot = input.slot;
        return slot === "voice.panel" || slot === "call.actions" || slot === "dialog";
      })()
    ) {
      const id = input.id;
      const value = input.value;
      this.widget(id, value);
    } else if (input.kind === "widget" && input.slot === "settings.page" && input.id === "#opened") {
      this.drawPage();
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      this.dialog = false;
    }
  }
}

const plugin = new Limitless();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
