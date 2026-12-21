import { call, post, register, setting, ui } from "@yapfast/sdk";
import { value } from "../../kit/replies";
import { reason as answerReason } from "../../kit/helpers";
import { person_id as personId } from "../../kit/text";
import { clip } from "../../kit/ui";

let inCall = false;
let waitingToOffer = false;

function rememberCall(room: string | null, at: number) {
  // An idle snapshot at startup doesn't mean we left the saved call.
  if (!room && !inCall) return;

  inCall = !!room;
  if (room) post("storage.set", { key: "last_call", value: { room, at } });
  post("storage.set", { key: "in_call", value: inCall });
}

function rejoinTarget(room: string, at: number) {
  const now = value(call("app.now"));
  if (now == null || now - at > setting("rejoin_timeout", 30) * 1000) return;
  if (value(call("voice.state")) !== null) return;

  const view = value(call("rooms.get", { room }));
  if (!view) return;
  const direct = view.dm || view.group;
  if (!direct && setting("apply_only_to_dms", false)) return;

  const mode = setting("prevent_reconnect_if_call_ended", "both");
  if (mode === "both" || mode === (direct ? "dms" : "servers")) {
    const me = personId(value(call("account.me"))?.id ?? "");
    const hasOthers = view.voice?.some(({ id, own }) => !own && personId(id) !== me);
    if (!hasOthers) return;
  }
  return view;
}

function offerRejoin() {
  if (inCall) return;
  if (value(call("storage.get", { key: "in_call" })) === false) {
    post("storage.delete", { key: "last_call" });
    return;
  }

  const saved = value(call("storage.get", { key: "last_call" }));
  if (!saved || typeof saved !== "object" || Array.isArray(saved)) return;
  const { room, at } = saved;
  if (typeof room !== "string" || !room || typeof at !== "number") return;

  const view = rejoinTarget(room, at);
  if (!view) {
    post("storage.set", { key: "in_call", value: false });
    return;
  }

  const tree = ui.row({
    kind: "item",
    src: "",
    text: clip(`Rejoin ${view.name ?? "your call"}?`, 80),
    description: "You were in this call when Yapfast closed",
    cells: [ui.button(`join:${room}`, "Join", { variant: "primary", small: true })],
  });
  post("ui.set_slot", { slot: "toast", tree });
}

register({
  event({ events, timers }) {
    if (waitingToOffer && timers?.includes("offer")) {
      waitingToOffer = false;
      offerRejoin();
    }

    for (const { kind, payload, at } of events) {
      if (kind === "voice_state" && "room" in payload) {
        rememberCall(payload.room, at);
      } else if (kind === "account_ready") {
        waitingToOffer = true;
        const delay = Math.round(setting("rejoin_delay", 2) * 1000);
        post("timers.after", { tag: "offer", interval_ms: Math.max(500, delay) });
      }
    }
  },

  input({ kind, slot, id }) {
    if (kind !== "widget" || slot !== "toast" || !id?.startsWith("join:")) return;
    const room = id.slice("join:".length).trim();
    if (!room) return;

    post("ui.clear_slot", { slot: "toast" });
    const joined = call("voice.join", { room, video: false });
    if (value(joined)) return;

    const error = answerReason(joined) ?? "Voice calls are unavailable";
    post("ui.toast", { text: clip(`Couldn't rejoin: ${error}`, 400), icon: "close" });
  },
});
