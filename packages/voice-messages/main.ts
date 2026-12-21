import { call, post, register, setting, ui, type Recorded } from "@yapfast/sdk";
import { reason as answerReason } from "../../kit/helpers";
import { replies, value, settingsChanges } from "../../kit/replies";
import * as uiLib from "../../kit/ui";

type Capture = { kind: "recording"; room: string } | { kind: "preview"; room: string; recording: number };

const { receive, event: dispatch } = replies();
let capture: Capture | undefined;
let openRoom = "";
let settingsChanged: ReturnType<typeof settingsChanges>;

function draw() {
  if (!setting("button", true)) {
    post("ui.clear_slot", { slot: "composer" });
    return;
  }
  const button =
    capture?.kind === "recording"
      ? uiLib.icon_button("record", "stop", "Stop recording")
      : uiLib.icon_button("record", "mic", "Record a voice message");
  post("ui.set_slot", { slot: "composer", tree: ui.row(button) });
}

function send(room: string, recording: number) {
  receive(call("messages.voice", { room, recording }), (reply) => {
    if (value(reply)) uiLib.toast("Voice message sent");
    else if (answerReason(reply)) uiLib.toast(`Failed to upload voice message: ${answerReason(reply)}`);
  });
}

function preview(room: string, { recording, duration_ms, stopped_by }: Recorded) {
  capture = { kind: "preview", room, recording };
  const seconds = Math.ceil(duration_ms / 1000);
  const duration = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  const cells = [
    uiLib.enabled(uiLib.icon_button("heard", "mic", "Your recording"), false),
    uiLib.text(duration),
    uiLib.at_end(uiLib.muted("Ready to send")),
  ];
  if (stopped_by === "length") cells.push(uiLib.muted("It stopped at the longest length you set."));
  uiLib.dialog(
    uiLib.tree([
      uiLib.row([uiLib.title("Record Voice Message")]),
      uiLib.row([uiLib.secondary("again", "Start recording")]),
      uiLib.row([uiLib.caption("Preview")]),
      { framed: true, cells },
      uiLib.end_buttons([uiLib.primary("send", "Send")]),
    ]),
  );
}

function toggle(room: string) {
  if (capture?.kind === "recording") {
    post("microphone.stop");
    return;
  }
  if (!room) {
    uiLib.toast("Open a conversation to record a voice message in");
    return;
  }
  // Keep the destination from the start of the recording, even if the user switches rooms.
  capture = { kind: "recording", room };
  draw();
  const max_seconds = Math.min(1200, Math.max(1, Math.round(setting("longest", 120))));
  receive(call("microphone.start", { format: "opus", max_seconds }), (reply) => {
    capture = undefined;
    const audio = value(reply);
    if (!audio) {
      if (answerReason(reply)) uiLib.toast(`Couldn't record: ${answerReason(reply)}`);
    } else if (audio.duration_ms < 300) {
      uiLib.toast("That recording was too short to send");
    } else if (setting("confirm", true)) {
      preview(room, audio);
    } else {
      send(room, audio.recording);
    }
    draw();
  });
}

register({
  activate() {
    settingsChanged = settingsChanges();
    draw();
  },
  event(batch) {
    if (settingsChanged(batch)) draw();
    dispatch(batch);
    for (const event of batch.events) {
      if (event.kind === "room_selected") openRoom = event.room ?? "";
    }
  },
  input({ kind, slot, id, action, subject }) {
    if (kind === "widget" && slot === "composer" && id === "record") {
      toggle(subject || openRoom);
    } else if (kind === "keybind" && action === "record") {
      toggle(capture?.room ?? openRoom);
    } else if (
      slot === "dialog" &&
      capture?.kind === "preview" &&
      (kind === "dismissed" || kind === "widget")
    ) {
      const { room, recording } = capture;
      capture = undefined;
      if (kind === "dismissed") return;
      uiLib.clear_slot("dialog");
      if (id === "send") send(room, recording);
      if (id === "again") toggle(room);
    }
  },
});
