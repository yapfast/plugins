import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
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
export function fold(ask) {
  if (!ask.on) {
    return undefined;
  }

  let fold1 = {
    open_ms: Math.min(ask.open_ms, 1000),
    close_ms: Math.min(ask.close_ms, 1500),
    shadow: ask.shadow,
    pin_button: ask.pin_button,
    animate_ms: (() => {
      if (ask.animate) {
        return SLIDE_MS;
      } else {
        return 0;
      }
    })(),
    pinned: ask.pinned,
  };
  {
    let value2;
    let unread;
    let voice;
    let server_icon;
    if (
      ((value2 = ask.sliver), value2 != null) &&
      ((unread = value2[0]), true) &&
      ((voice = value2[1]), true) &&
      ((server_icon = value2[2]), true)
    ) {
      fold1["sliver"] = { unread: unread, voice: voice, server_icon: server_icon };
    }
  }
  return fold1;
}
export class Folding {
  host = new hostLib.Host();
  channels_pinned = false;
  $flag(key) {
    return this.host.boolean(key);
  }
  $millis(key) {
    return h.integer(h.clamp(hostLib.integer(this.host, key), 0, 1500));
  }
  $pinned(key) {
    return hostLib.get(this.host, key) ?? false;
  }
  $apply() {
    let common = (this_, on, pin, sliver) =>
      fold(
        Object.assign(new Ask(), {
          on: this_.$flag(on),
          open_ms: this_.$millis("unroll_delay"),
          close_ms: this_.$millis("fold_delay"),
          shadow: this_.$flag("unrolled_shadow"),
          pin_button: this_.$flag("pin_button"),
          animate: this_.$flag("animations"),
          pinned: this_.$pinned(pin),
          sliver: sliver,
        }),
      );
    let sidebar = common(this, "fold_channels", PIN_CHANNELS, [
      this.$flag("folded_unread"),
      this.$flag("folded_voice"),
      this.$flag("folded_server"),
    ]);
    let members = common(this, "fold_members", PIN_MEMBERS, undefined);
    this.channels_pinned = sidebar != null && this.$pinned(PIN_CHANNELS);
    let answer = h.call_send("ui.fold_panes", { sidebar: sidebar, members: members });
    {
      let value3;
      let answered;
      let value4;
      let refused;
      if (
        ((value3 = answer), !h.failed(value3) && h.has(value3, "ok")) &&
        ((answered = value3.ok), true) &&
        ((value4 = h.get(answered, "refused")), value4 != null) &&
        ((refused = value4), true)
      ) {
        h.log_info(`the theme keeps these panes from folding: ${refused}`);
      }
    }
  }
  $pane_folded(payload) {
    let pinned = h.as_bool(payload?.["pinned"]) ?? false;
    let key5;
    {
      const value6 = h.as_str(payload?.["pane"]);
      if (value6 != null && value6 === "sidebar") {
        this.channels_pinned = pinned;
        key5 = PIN_CHANNELS;
      } else if (value6 != null && value6 === "members") {
        key5 = PIN_MEMBERS;
      } else {
        return;
      }
    }
    if (!h.equal(this.$pinned(key5), pinned)) {
      hostLib.put(this.host, key5, pinned);
    }
  }
  $toggle_channels() {
    if (!this.$flag("fold_channels")) {
      return;
    }

    let pinned = !this.channels_pinned;
    uiLib.pin_pane("sidebar", pinned);
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    formLib.show(undefined, SECTIONS);
    this.$apply();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.$apply();
    }
  }
  $event(_ctx, event) {
    if (
      (() => {
        const value7 = event.kind;
        if (
          typeof value7 === "string" &&
          (() => {
            let name = value7;
            return h.equal(name, "pane_fold");
          })()
        ) {
          let name = value7;
          return true;
        } else {
          return false;
        }
      })()
    ) {
      this.$pane_folded(event.payload);
    }

    return undefined;
  }
  $input(_ctx, input) {
    let value8;
    let action;
    if (
      ((value8 = input), value8?.kind === "keybind") &&
      ((action = value8.action), true) &&
      h.equal(action, "pin_channels")
    ) {
      this.$toggle_channels();
    }
  }
}
export class Ask {
  on = false;
  open_ms = 0;
  close_ms = 0;
  shadow = false;
  pin_button = false;
  animate = false;
  pinned = false;
  sliver = undefined;
}
const plugin = new Folding();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
