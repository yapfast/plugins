import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_bool as asBoolean,
  as_str as asString,
  get as getField,
  has as hasField,
  is_some_and as matchesValue,
  reason as answerReason,
} from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, integerSetting } from "../../kit/host";
import { Request, answer as requestAnswer } from "../../kit/request";
import { Picker, Labels } from "../../kit/scope";
import * as ui from "../../kit/ui";
import { Resolution, go_live_with as goLiveWith, stop_live as stopLive } from "../../kit/voice";
export const SECTIONS = [
  [
    "When you join a call",
    ["instant_screenshare", "source_kind", "source_name", "audio", "resolution", "fps"],
  ],
  ["Key", ["keybind_screenshare"]],
];

/** The share's size and rate the settings ask for; `undefined` is the one used last. */
export function quality(resolution: string, fps: number) {
  const nextResolution = resolution === "last" ? undefined : Resolution.parse(resolution);
  return [nextResolution, fps >= 1 ? Math.trunc(Math.min(120, Math.max(1, fps))) : undefined];
}

/** Whether `rooms.list` says this room is a stage channel. */
export function isStage(room: string) {
  const rooms = requestAnswer(
    Request.create("rooms.list", {
      limit: 2000,
    }).call(),
  );
  return (
    Array.isArray(rooms) && rooms.some((roomView) => roomView?.room === room && roomView.kind === "stage")
  );
}

/** Whether this account is sharing a screen now (`voice.state`); false when unknown. */
export function streaming() {
  const call = requestAnswer(Request.create("voice.state", null).call());
  return matchesValue(call, (nextCall) => asBoolean(nextCall?.streaming) ?? false);
}

const host = new Host();
const scope = Picker.defaults().withLabels(
  Object.assign(Labels.defaults(), {
    mode: "Where a share starts",
  }),
);
/** The call being watched; it starts a share once, as the original's `hasStreamed` does, until you leave. */
let started = false;
/** No event heard since the plugin started yet. */
let firstSeen = false;
/** A share on its way: Yapfast hasn't answered `voice.go_live` yet, as when it asks the person first. Another start waits for that answer. */
let starting = false;

function page() {
  const rows = formSections(SECTIONS);
  rows.push(...scope.rows("Where a share starts when you join."));
  ui.set_slot("settings.page", ui.tree(rows));
}

function start() {
  if (starting) return;
  const [resolution, fps] = quality(host.string("resolution"), integerSetting(host, "fps"));
  const name = host.string("source_name");
  const nextName = name.trim();
  const kind = host.string("source_kind");
  const source =
    kind !== "last"
      ? {
          kind,
          id: undefined,
          name: nextName.length !== 0 ? nextName : undefined,
        }
      : undefined;
  const audio = host.string("audio");
  const nextAudio = audio !== "last" ? audio : undefined;
  starting = true;
  const answer = goLiveWith(resolution, fps, source, nextAudio).ask(host, "golive");
  if (answer != null) {
    wentLive(answer);
  }
}
/** Yapfast's answer to the share, at once or later. */
function wentLive(answer: Answer) {
  starting = false;
  if (hasField(answer, "denied") || hasField(answer, "error")) {
    const reason = answerReason(answer);
    ui.toast_icon(`Couldn't start the share: ${reason}`, "eye-off");
  }
}

function voiceState(call: Json) {
  const room = asString(getField(call, "room"));
  const first = firstSeen;
  firstSeen = false;
  if (room == null) {
    started = false;
    return;
  }
  if (started || asString(getField(call, "phase")) !== "connected") return;
  started = true;
  if (first || !host.boolean("instant_screenshare") || !scope.scope.covers(room)) return;
  if (isStage(room)) return;
  if (asBoolean(getField(call, "streaming")) ?? false) {
    stopLive().done();
    return;
  }
  start();
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  let redraw = answers.touched();
  for (const [tag, answer] of answers.replies) {
    if (tag === "golive") {
      wentLive(answer);
      continue;
    }
    redraw = scope.handleResults(tag, answer) || redraw;
  }
  if (redraw) {
    page();
  }
}

function handleEvent(event: Event) {
  if (event.kind === "voice_state") {
    voiceState(event.payload);
  }
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
    scope.load(host);
    firstSeen = true;
    page();
  },
  input(input: Input) {
    if (input.kind === "keybind" && input.action === "share") {
      if (!host.boolean("keybind_screenshare")) {
        ui.toast('Turn on "Use a key to start and stop a share" in Instant Screenshare\'s settings');
      } else if (!starting)
        if (streaming()) {
          stopLive().done();
        } else {
          start();
        }
    } else if (input.kind === "keybind" && input.action === "toggle") {
      const on = !host.boolean("instant_screenshare");
      host.set("instant_screenshare", on);
      ui.toast_icon(on ? "Instant Screenshare is on" : "Instant Screenshare is off", on ? "eye" : "eye-off");
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        scope.refresh(host);
        page();
        return;
      }
      if ([scope.handleInput(host, id, value), scope.takeRedraw()].some(Boolean)) {
        page();
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
