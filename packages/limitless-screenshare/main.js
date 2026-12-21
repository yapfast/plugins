import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as requestLib from "../../kit/request";
import * as uiLib from "../../kit/ui";
import * as voiceLib from "../../kit/voice";
export const RESOLUTIONS = [
  ["480", "480p"],
  ["720", "720p"],
  ["1080", "1080p"],
  ["1440", "1440p"],
  ["source", "Source"],
];
export function presets(text, max) {
  let found = h.collect(
    h.filter(
      h.filter_map(
        h.split(text, (c) => h.equal(c, ",") || h.is_whitespace(c)),
        (word) => h.ok(h.parse(word)),
      ),
      (fps) => h.contains(h.range(1, h.clamp(max, 1, 120) + 1), fps),
    ),
  );
  h.sort_unstable(found);
  h.dedup(found);
  return found;
}
export function typed_fps(text, max) {
  try {
    let value = h.requireValue(h.ok(h.parse(text.trim())));
    if (!h.is_finite(value)) {
      return undefined;
    }

    return h.integer(h.clamp(h.integer(Math.round(value)), 1, h.integer(h.clamp(max, 1, 120))));
  } catch (error) {
    return h.propagate(error);
  }
}
export function streaming() {
  let call = requestLib.answer(requestLib.Request.new_("voice.state", null).$call());
  return h.is_some_and(call, (call1) => h.as_bool(call1?.["streaming"]) ?? false);
}
export class Limitless {
  host = new hostLib.Host();
  dialog = false;
  resolution = "";
  fps = 0;
  starting = false;
  $max_fps() {
    return h.integer(h.clamp(hostLib.integer(this.host, "max_fps"), 1, 120));
  }
  $offered() {
    let shown = h.collect(
      h.filter(h.iter(RESOLUTIONS), (arg2) => {
        let value = arg2[0];
        return this.host.boolean(`show_${value}`);
      }),
    );
    if (h.is_empty(shown)) {
      return h.clone(RESOLUTIONS);
    } else {
      return shown;
    }
  }
  $start_pick() {
    let remembered3;
    if (this.host.boolean("remember")) {
      remembered3 = hostLib.get(this.host, "last");
    } else {
      remembered3 = undefined;
    }

    let value4 = h.otherwise(remembered3, () => [
      this.host.string("default_resolution"),
      h.integer(h.clamp(hostLib.integer(this.host, "default_fps"), 1, 120)),
    ]);
    let resolution = value4[0];
    let fps = value4[1];
    this.fps = h.clamp(fps, 1, this.$max_fps());
    this.resolution = (() => {
      if (voiceLib.Resolution.parse(resolution) != null) {
        return resolution;
      } else {
        return "1080";
      }
    })();
    if (
      !h.any(h.iter(this.$offered()), (arg5) => {
        let value = arg5[0];
        return h.equal(value, this.resolution);
      })
    ) {
      this.resolution = this.$offered()[0][0];
    }
  }
  $draw() {
    let button = uiLib.tree([uiLib.row([uiLib.icon_button("open", "sparkles", "Stream quality")])]);
    {
      const value6 = h.as_str(this.host.string("button"));
      if (value6 === "panel") {
        uiLib.set_slot("voice.panel", button);
        uiLib.clear_slot("call.actions");
      } else if (value6 === "call") {
        uiLib.set_slot("call.actions", button);
        uiLib.clear_slot("voice.panel");
      } else {
        uiLib.clear_slot("voice.panel");
        uiLib.clear_slot("call.actions");
      }
    }
    if (this.dialog) {
      this.$draw_dialog();
    }
  }
  $draw_dialog() {
    let offered = this.$offered();
    let labels = h.collect(
      h.map(h.iter(offered), (arg7) => {
        let label = arg7[1];
        return label;
      }),
    );
    let current =
      h.map(
        h.find(h.iter(offered), (arg9) => {
          let value = arg9[0];
          return h.equal(value, this.resolution);
        }),
        (arg8) => {
          let label = arg8[1];
          return label;
        },
      ) ?? "";
    let max = this.$max_fps();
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
    let presets10 = presets(this.host.string("fps_presets"), max);
    if (!h.is_empty(presets10)) {
      let labels11 = h.collect(h.map(h.iter(presets10), (fps) => `${fps} fps`));
      let shown = h.collect(h.map(h.iter(labels11), h.as_str));
      let current12 =
        h.map(
          h.position(h.iter(presets10), (fps) => h.equal(fps, this.fps)),
          (at) => h.as_str(labels11[at]),
        ) ?? "";
      rows = h.append(rows, uiLib.row([uiLib.segmented("preset", shown, current12)]));
    }

    let streaming13 = streaming();
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.muted(
          "Shares the screen or window you picked last (on Wayland, what the system's dialog picks). A high frame rate takes a fast connection and a strong computer.",
        ),
      ]),
    );
    if (streaming13) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.muted("Restarting a share briefly stops it; on Wayland the system asks again what to share."),
        ]),
      );
    }

    rows = h.append(
      rows,
      uiLib.end_buttons([
        uiLib.primary(
          "golive",
          (() => {
            if (streaming13) {
              return "Restart live";
            } else {
              return "Go live";
            }
          })(),
        ),
      ]),
    );
    uiLib.dialog(uiLib.tree(rows));
  }
  $draw_page() {
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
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
  $live() {
    if (this.starting || voiceLib.Resolution.parse(this.resolution) == null) {
      return;
    }

    if (streaming()) {
      this.starting = true;
      {
        let answer = voiceLib.stop_live().$ask(this.host, "stop");
        if (answer != null) {
          this.$stopped(answer);
        }
      }
      return;
    }

    this.$start();
  }
  $start() {
    let value15 = voiceLib.Resolution.parse(this.resolution);
    if (!(value15 != null)) {
      this.starting = false;
      return;
    }
    let resolution = value15;
    this.starting = true;
    {
      let answer = voiceLib.go_live(resolution, this.fps).$ask(this.host, "golive");
      if (answer != null) {
        this.$went_live(answer);
      }
    }
  }
  $stopped(answer) {
    const value17 = answer;
    if (h.has(value17, "denied") || h.has(value17, "error")) {
      let reason = value17.error?.message ?? value17.denied?.reason;

      this.starting = false;
      uiLib.toast(`Couldn't restart: ${reason}`);
    } else {
      this.$start();
    }
  }
  $went_live(answer) {
    this.starting = false;
    {
      const value18 = answer;
      if (h.has(value18, "ok")) {
        if (this.host.boolean("remember")) {
          hostLib.put(this.host, "last", [h.clone(this.resolution), this.fps]);
        }

        this.dialog = false;
        uiLib.clear_slot("dialog");
      } else if (h.has(value18, "denied") || h.has(value18, "error")) {
        let reason = value18.error?.message ?? value18.denied?.reason;
        uiLib.toast(`Couldn't go live: ${reason}`);
      } else {
      }
    }
  }
  $widget(id, value) {
    const value19 = id;
    if (value19 === "open") {
      this.$start_pick();
      this.dialog = true;
      this.$draw_dialog();
    } else if (value19 === "resolution") {
      let value20;
      let value22;
      if (
        ((value20 = h.find(h.iter(this.$offered()), (arg21) => {
          let label = arg21[1];
          return h.equal(label, value);
        })),
        value20 != null) &&
        ((value22 = value20[0]), true)
      ) {
        this.resolution = value22;
      }
    } else if (value19 === "fps") {
      let fps = typed_fps(value, this.$max_fps());
      if (fps != null) {
        this.fps = fps;
        this.$draw_dialog();
      }
    } else if (value19 === "golive") {
      this.$live();
    } else if (value19 === "preset") {
      let value24;
      let fps;
      if (
        ((value24 = h.and_then(h.split_whitespace(value).next(), (n) => h.ok(h.parse(n)))),
        value24 != null) &&
        ((fps = value24), true)
      ) {
        this.fps = h.clamp(fps, 1, this.$max_fps());
        this.$draw_dialog();
      }
    } else {
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$draw();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item25 of h.items(answers.replies)) {
      let tag = item25[0];
      let answer = item25[1];
      {
        const value26 = h.as_str(tag);
        if (value26 === "stop") {
          this.$stopped(answer);
        } else if (value26 === "golive") {
          this.$went_live(answer);
        } else {
        }
      }
    }
    if (answers.touched()) {
      this.$draw();
    }
  }
  $input(_ctx, input) {
    const value27 = input;
    if (
      value27?.kind === "widget" &&
      (() => {
        let slot = value27.slot;
        let id = value27.id;
        let value = value27.value;
        return (() => {
          const value28 = h.as_str(slot);
          if (value28 === "voice.panel" || value28 === "call.actions" || value28 === "dialog") {
            return true;
          } else {
            return false;
          }
        })();
      })()
    ) {
      let slot = value27.slot;
      let id = value27.id;
      let value = value27.value;

      this.$widget(id, value);
    } else if (
      value27?.kind === "widget" &&
      (() => {
        let slot = value27.slot;
        let id = value27.id;
        return h.equal(slot, "settings.page") && h.equal(id, "#opened");
      })()
    ) {
      let slot = value27.slot;
      let id = value27.id;
      this.$draw_page();
    } else if (
      value27?.kind === "dismissed" &&
      (() => {
        let slot = value27.slot;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value27.slot;
      this.dialog = false;
    } else {
    }
  }
}
const plugin = new Limitless();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
