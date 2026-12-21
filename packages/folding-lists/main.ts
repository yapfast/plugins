import { call, log, register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { showForm } from "../../kit/form";
import { Host, getStored, integerSetting, putStored } from "../../kit/host";
import * as ui from "../../kit/ui";
export const SECTIONS = [
  ["Side panels", ["fold_channels", "fold_members"]],
  ["Timing", ["unroll_delay", "fold_delay"]],
  ["Folded", ["folded_unread", "folded_voice", "folded_server"]],
  ["Unrolled", ["unrolled_shadow", "pin_button"]],
  ["Motion", ["animations"]],
];
export const PIN_CHANNELS = "pin_channels";
export const PIN_MEMBERS = "pin_members";
export const SLIDE_MS = 250;

const host = new Host();
let channelsPinned = false;

function pane(enabled: string, pin: string) {
  if (!host.boolean(enabled)) return;
  return {
    open_ms: Math.min(1000, Math.max(0, integerSetting(host, "unroll_delay"))),
    close_ms: Math.min(1500, Math.max(0, integerSetting(host, "fold_delay"))),
    shadow: host.boolean("unrolled_shadow"),
    pin_button: host.boolean("pin_button"),
    animate_ms: host.boolean("animations") ? SLIDE_MS : 0,
    pinned: getStored(host, pin) === true,
    sliver:
      pin === PIN_CHANNELS
        ? {
            unread: host.boolean("folded_unread"),
            voice: host.boolean("folded_voice"),
            server_icon: host.boolean("folded_server"),
          }
        : undefined,
  };
}

function apply() {
  const sidebar = pane("fold_channels", PIN_CHANNELS);
  const members = pane("fold_members", PIN_MEMBERS);
  channelsPinned = sidebar?.pinned ?? false;
  const answer = call("ui.fold_panes", {
    sidebar,
    members,
  });
  if (answer !== "unsupported" && "ok" in answer) {
    const result: unknown = answer.ok;
    if (result && typeof result === "object" && "refused" in result && result.refused != null)
      log("the theme keeps these panes from folding: " + result.refused);
  }
}

register({
  activate() {
    host.load(manifest);
    showForm(undefined, SECTIONS);
    apply();
  },
  event(batch) {
    if (host.absorb(batch).touched()) apply();
    for (const { kind, payload } of batch.events) {
      if (kind !== "pane_fold" || !("pane" in payload)) continue;
      const key = payload.pane === "sidebar" ? PIN_CHANNELS : PIN_MEMBERS;
      const pinned = payload.pinned === true;
      if (key === PIN_CHANNELS) channelsPinned = pinned;
      if ((getStored(host, key) ?? false) !== pinned) putStored(host, key, pinned);
    }
  },
  input({ kind, action }) {
    if (kind === "keybind" && action === "pin_channels" && host.boolean("fold_channels"))
      ui.pin_pane("sidebar", !channelsPinned);
  },
});
