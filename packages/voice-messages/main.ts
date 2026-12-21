import { register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, integerSetting, post } from "../../kit/host";
import * as uiLib from "../../kit/ui";

/** `m:ss`. */
export function clock(ms: number) {
  const seconds = h.div_ceil(ms, 1000);
  return `${Math.trunc(seconds / 60)}:${h.format(seconds % 60, "02")}`;
}

export class Voice {
  host = new Host();
  state:
    | "Idle"
    | {
        variant: "Recording";
        room: string;
      }
    | {
        variant: "Ready";
        room: string;
        recording: number;
        duration_ms: number;
      } = "Idle";

  /** The conversation on screen, for the keybind. */
  room = "";

  /** The open conversation: the last one selected (a plugin that starts with one open hears of it first, with `start: true`). */
  openRoom() {
    return this.room;
  }

  draw() {
    if (!this.host.boolean("button")) {
      uiLib.clear_slot("composer");
      return;
    }
    let button;
    const state = this.state;
    if (typeof state !== "string" && state?.variant === "Recording") {
      button = uiLib.icon_button("record", "stop", "Stop recording");
    } else {
      button = uiLib.icon_button("record", "mic", "Record a voice message");
    }
    uiLib.set_slot("composer", uiLib.tree([uiLib.row([button])]));
  }

  toggle(room: string) {
    const state = this.state;
    if (state === "Idle" || (typeof state !== "string" && state?.variant === "Ready")) {
      const longest = h.clamp(integerSetting(this.host, "longest"), 1, 1200);
      this.state = {
        variant: "Recording",
        room,
      };
      const answer = this.host.ask(
        "microphone.start",
        {
          format: "opus",
          max_seconds: longest,
        },
        "recorded",
      );
      if (answer != null) {
        this.recorded(answer);
      }
    } else if (typeof state !== "string" && state?.variant === "Recording") {
      post("microphone.stop");
    }
    this.draw();
  }

  recorded(answer: Answer) {
    const state = this.state;
    this.state = "Idle";
    if (typeof state === "string" || state?.variant !== "Recording") return;
    const room = state.room;
    let entry;
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      entry = value;
    } else if (h.has(answer, "error") || h.has(answer, "denied")) {
      const message = h.reason(answer);
      uiLib.toast(`Couldn't record: ${message}`);
      this.draw();
      return;
    } else {
      return;
    }
    const recording = h.as_u64(h.get(entry, "recording")) ?? 0;
    const durationMs = h.as_u64(h.get(entry, "duration_ms")) ?? 0;
    if (durationMs < 300) {
      uiLib.toast("That recording was too short to send");
      this.draw();
      return;
    }
    if (this.host.boolean("confirm")) {
      this.state = {
        variant: "Ready",
        room,
        recording,
        duration_ms: durationMs,
      };
      let preview = [
        uiLib.enabled(uiLib.icon_button("heard", "mic", "Your recording"), false),
        uiLib.text(clock(durationMs)),
        uiLib.at_end(uiLib.muted("Ready to send")),
      ];
      if (h.get(entry, "stopped_by") === "length") {
        preview = h.append(preview, uiLib.muted("It stopped at the longest length you set."));
      }
      uiLib.dialog(
        uiLib.tree([
          uiLib.row([uiLib.title("Record Voice Message")]),
          uiLib.row([uiLib.secondary("again", "Start recording")]),
          uiLib.row([uiLib.caption("Preview")]),
          {
            framed: true,
            cells: preview,
          },
          uiLib.end_buttons([uiLib.primary("send", "Send")]),
        ]),
      );
    } else {
      this.send(room, recording);
    }
    this.draw();
  }

  send(room: string, recording: number) {
    const answer = this.host.ask(
      "messages.voice",
      {
        room,
        recording,
      },
      "sent",
    );
    if (answer != null) {
      this.sent(answer);
    }
  }

  sent(answer: Answer) {
    if (h.has(answer, "ok")) {
      uiLib.toast("Voice message sent");
    } else if (h.has(answer, "error") || h.has(answer, "denied")) {
      const message = h.reason(answer);
      uiLib.toast(`Failed to upload voice message: ${message}`);
    }
  }

  activate() {
    this.host.load(manifest);
    this.draw();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.draw();
    }
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      const asStrResult = h.as_str(tag);
      if (asStrResult === "recorded") {
        this.recorded(answer);
      } else if (asStrResult === "sent") {
        this.sent(answer);
      }
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget" && input.slot === "composer" && input.id === "record") {
      const subject = input.subject;
      const room = subject.length === 0 ? this.openRoom() : subject;
      this.toggle(room);
    } else if (input.kind === "keybind" && input.action === "record") {
      let nextRoom;
      const state = this.state;
      if (
        (typeof state !== "string" && state?.variant === "Recording") ||
        (typeof state !== "string" && state?.variant === "Ready")
      ) {
        const room = state.room;
        nextRoom = room;
      } else if (state === "Idle") {
        nextRoom = this.openRoom();
      }
      if (!nextRoom) {
        uiLib.toast("Open a conversation to record a voice message in");
        return;
      }
      this.toggle(nextRoom);
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const state = this.state;
      this.state = "Idle";
      if (typeof state === "string" || state?.variant !== "Ready") return;
      const room = state.room;
      const recording = state.recording;
      uiLib.clear_slot("dialog");
      if (id === "send") {
        this.send(room, recording);
      } else if (id === "again") {
        this.toggle(room);
      }
      this.draw();
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      if (typeof this.state !== "string" && this.state?.variant === "Ready") {
        this.state = "Idle";
      }
    }
  }
}

export class State {
  static defaults() {
    return "Idle";
  }
}

const plugin = new Voice();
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
