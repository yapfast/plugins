import { call, register, type Answer, type VoiceView } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { Host, integerSetting } from "../../kit/host";
import { toast_icon as toastIcon } from "../../kit/ui";

const host = new Host();
let room: string | null = null;
let joinedAt = 0;
let askedAt: number | undefined;
let explained = false;
let request = 0;
let first = true;
let hiding = false;

function hideOthers() {
  const all = host.boolean("hide_others");
  if (all === hiding) return;
  const reply = call("voice.hide_video", {
    all,
    people: [],
  });
  if (reply !== "unsupported" && "ok" in reply) hiding = all;
}

function cameraResult(tag: string, answer: Answer) {
  if (
    tag !== String(request) ||
    explained ||
    answer === "unsupported" ||
    !("ok" in answer) ||
    answer.ok !== true
  )
    return;
  explained = true;
  toastIcon("Disable Cameras turned your camera off", "eye-off");
}

function update(
  view:
    | VoiceView
    | {
        room: null;
      },
  at: number,
) {
  if (view.room !== room) {
    room = view.room;
    // A connected call on startup may have been joined long ago.
    joinedAt = first && view.room !== null && view.phase === "connected" ? 0 : at;
    askedAt = undefined;
    explained = false;
    request++; // Ignore late replies, including those from an earlier visit to the same room.
    hiding = false;
    hideOthers();
  }
  first = false;
  if (view.room === null || !(view.video || view.people?.some((p) => p.own && p.video))) return;
  const mode = host.string("mode");
  const window = Math.max(integerSetting(host, "join_seconds"), 0) * 1000;
  if (mode !== "always" && (mode !== "join" || at - joinedAt > window)) return;
  if (askedAt != null && at - askedAt < 1000) return;
  askedAt = at;
  const tag = String(++request);
  const reply = host.ask(
    "voice.set_camera",
    {
      on: false,
    },
    tag,
  );
  if (reply) cameraResult(tag, reply);
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
    hideOthers();
  },
  event(batch) {
    const answers = host.absorb(batch);
    if (answers.touched()) hideOthers();
    for (const [tag, answer] of answers.replies) cameraResult(tag, answer);
    for (const { kind, payload, at } of batch.events) {
      if (kind === "voice_state" && "room" in payload) update(payload, at);
    }
  },
});
