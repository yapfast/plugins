import { call, post, register, setting, ui } from "@yapfast/sdk";
import { base64_encode as base64, http_body as readBody, reason as answerReason } from "../../kit/helpers";
import { replies, value, settingsChanges } from "../../kit/replies";
import { clip, toast_icon as toast } from "../../kit/ui";

const soundUrl =
  "https://raw.githubusercontent.com/Equicord/Equibored/main/sounds/waitForSlot/notification.mp3";
const { receive, event: dispatch } = replies();
let waiting: string | undefined;
let sound: string | undefined;
let downloading = false;
let settingsChanged: ReturnType<typeof settingsChanges>;

function channel(room: string) {
  const view = value(call("rooms.get", { room }));
  const count = view?.voice?.length ?? 0;
  const limit = view?.user_limit ?? 0;
  return {
    name: view?.name ?? "the channel",
    full: limit > 0 && count >= limit,
    occupancy: limit > 0 ? `${count} of ${limit} in` : `${count} in, no limit`,
  };
}

function downloadSound() {
  if (sound || downloading || !setting("notification_sound", true)) return;
  downloading = true;
  receive(call("http.fetch", { method: "GET", url: soundUrl, headers: [] }), (reply) => {
    downloading = false;
    const response = value(reply);
    if (response && response.status >= 200 && response.status < 300) {
      const bytes = readBody(response);
      if ((Array.isArray(bytes) || bytes instanceof Uint8Array) && bytes.length) sound = base64(bytes);
    }
    if (!sound) toast("Wait For Slot couldn't download its sound from GitHub", "close");
  });
}

function toggle(room: string) {
  if (waiting === room) {
    waiting = undefined;
    toast("Left the queue", "close");
    return;
  }
  const { name, full, occupancy } = channel(room);
  if (!full && !setting("queue_any", false)) {
    toast(`${name} isn't full (${occupancy}): join it from its row`, "headphones");
    return;
  }
  waiting = room;
  toast(`Waiting for a spot in ${name} (${occupancy})`, "headphones");
}

function checkSlot(room: string) {
  const { name, full } = channel(room);
  if (full) return;
  if (sound && setting("notification_sound", true)) post("audio.play", { sound_base64: sound });
  if (!setting("keep_waiting", false)) waiting = undefined;
  if (!setting("notification_notice", true)) return;

  const tree = ui.row({
    kind: "item",
    src: "",
    text: clip(`A spot may have opened in ${name}`, 80),
    description: "Someone just left",
    cells: [ui.button(`join:${room}`, "Join", { variant: "primary", small: true })],
  });
  post("ui.set_slot", { slot: "toast", tree });
}

register({
  activate() {
    settingsChanged = settingsChanges();
    downloadSound();
  },
  event(batch) {
    dispatch(batch);
    if (settingsChanged(batch, "notification_sound")) downloadSound();
    for (const { kind, payload } of batch.events) {
      if (waiting && kind === "voice_leave" && "room" in payload && payload.room === waiting)
        checkSlot(waiting);
    }
  },
  input({ kind, action, target, slot, id }) {
    if (kind === "menu" && action === "vc-wait-for-slot" && target) toggle(target);
    if (kind !== "widget" || slot !== "toast" || !id?.startsWith("join:")) return;
    const room = id.slice("join:".length);
    post("ui.clear_slot", { slot: "toast" });
    const reply = call("voice.join", { room, video: false });
    if (!value(reply))
      toast(`Couldn't join: ${answerReason(reply) ?? "Voice calls are unavailable"}`, "close");
    else if (waiting === room) waiting = undefined;
  },
});
