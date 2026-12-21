import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, integerSetting } from "../../kit/host";
import { Request, answer as requestAnswer } from "../../kit/request";
import * as scopeLib from "../../kit/scope";
import * as uiLib from "../../kit/ui";
import * as voiceLib from "../../kit/voice";

export const SECTIONS = [
  [
    "When you join a call",
    ["instant_screenshare", "source_kind", "source_name", "audio", "resolution", "fps"],
  ],
  ["Key", ["keybind_screenshare"]],
];

/** The share's size and rate the settings ask for; `undefined` is the one used last. */
export function quality(resolution: string, fps: number) {
  const nextResolution = resolution === "last" ? undefined : voiceLib.Resolution.parse(resolution);
  return [nextResolution, fps >= 1 ? Math.trunc(h.clamp(fps, 1, 120)) : undefined];
}

/** Whether `rooms.list` says this room is a stage channel. */
export function isStage(room: string) {
  const rooms = requestAnswer(
    Request.create("rooms.list", {
      limit: 2000,
    }).call(),
  );
  return h.is_some_and(
    h.and_then(rooms, (nextRooms) => h.clone(h.as_array(nextRooms))),
    (nextRooms) =>
      h.any(h.iter(nextRooms), (r) => h.equal(h.as_str(r?.room), room) && h.as_str(r?.kind) === "stage"),
  );
}

/** Whether this account is sharing a screen now (`voice.state`); false when unknown. */
export function streaming() {
  const call = requestAnswer(Request.create("voice.state", null).call());
  return h.is_some_and(call, (nextCall) => h.as_bool(nextCall?.streaming) ?? false);
}

export class Instant {
  host = new Host();
  scope = scopeLib.Picker.defaults();

  /** The call being watched; it starts a share once, as the original's `hasStreamed` does, until you leave. */
  started = false;

  /** No event heard since the plugin started yet. */
  first_seen = false;

  /** A share on its way: Yapfast hasn't answered `voice.go_live` yet, as when it asks the person first. Another start waits for that answer. */
  starting = false;

  static defaults() {
    return Object.assign(new Instant(), {
      host: new Host(),
      scope: scopeLib.Picker.defaults().withLabels(
        Object.assign(scopeLib.Labels.defaults(), {
          mode: "Where a share starts",
        }),
      ),
      started: false,
      first_seen: false,
      starting: false,
    });
  }

  page() {
    let rows = formSections(SECTIONS);
    rows = h.extended(rows, this.scope.rows("Where a share starts when you join."));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  start() {
    if (this.starting) return;
    const qualityResult = quality(this.host.string("resolution"), integerSetting(this.host, "fps"));
    const [resolution, fps] = qualityResult;
    const name = this.host.string("source_name");
    const nextName = name.trim();
    const kind = this.host.string("source_kind");
    const source =
      kind !== "last"
        ? {
            kind,
            id: undefined,
            name: nextName.length !== 0 ? nextName : undefined,
          }
        : undefined;
    const audio = this.host.string("audio");
    const nextAudio = audio !== "last" ? audio : undefined;
    this.starting = true;
    const answer = voiceLib.go_live_with(resolution, fps, source, nextAudio).ask(this.host, "golive");
    if (answer != null) {
      this.wentLive(answer);
    }
  }

  /** Yapfast's answer to the share, at once or later. */
  wentLive(answer: Answer) {
    this.starting = false;
    if (h.has(answer, "denied") || h.has(answer, "error")) {
      const reason = h.reason(answer);
      uiLib.toast_icon(`Couldn't start the share: ${reason}`, "eye-off");
    }
  }

  voiceState(call: Json) {
    const room = h.as_str(h.get(call, "room"));
    const first = h.take(this.first_seen, () => (this.first_seen = false));
    if (room == null) {
      this.started = false;
      return;
    }
    if (this.started || h.as_str(h.get(call, "phase")) !== "connected") return;
    this.started = true;
    if (first || !this.host.boolean("instant_screenshare") || !this.scope.scope.covers(room)) return;
    if (isStage(room)) return;
    if (h.as_bool(h.get(call, "streaming")) ?? false) {
      voiceLib.stop_live().done();
      return;
    }
    this.start();
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.scope.load(this.host);
    this.first_seen = true;
    this.page();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    let redraw = answers.touched();
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (tag === "golive") {
        this.wentLive(answer);
        continue;
      }
      redraw = this.scope.handleResults(tag, answer) || redraw;
    }
    if (redraw) {
      this.page();
    }
  }

  handleEvent(event: Event) {
    if (event.kind === "voice_state") {
      this.voiceState(event.payload);
    }
  }

  handleInput(input: Input) {
    if (input.kind === "keybind" && input.action === "share") {
      if (!this.host.boolean("keybind_screenshare")) {
        uiLib.toast('Turn on "Use a key to start and stop a share" in Instant Screenshare\'s settings');
      } else if (!this.starting)
        if (streaming()) {
          voiceLib.stop_live().done();
        } else {
          this.start();
        }
    } else if (input.kind === "keybind" && input.action === "toggle") {
      const on = !this.host.boolean("instant_screenshare");
      this.host.set("instant_screenshare", on);
      uiLib.toast_icon(
        on ? "Instant Screenshare is on" : "Instant Screenshare is off",
        on ? "eye" : "eye-off",
      );
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        this.scope.refresh(this.host);
        return this.page();
      }
      if ([this.scope.handleInput(this.host, id, value), this.scope.takeRedraw()].some(Boolean)) {
        this.page();
      }
    }
  }
}

const plugin = Instant.defaults();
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
