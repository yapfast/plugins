import { register, type Batch, type Event, type Fields, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host, getStored, integerSetting, putStored } from "../../kit/host";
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

/** What `ui.fold_panes` is asked for one pane: `undefined` when it doesn't fold. */
export function fold(ask: Ask) {
  if (!ask.on) return;
  const nextFold: Fields = {
    open_ms: Math.min(ask.open_ms, 1000),
    close_ms: Math.min(ask.close_ms, 1500),
    shadow: ask.shadow,
    pin_button: ask.pin_button,
    animate_ms: ask.animate ? SLIDE_MS : 0,
    pinned: ask.pinned,
  };
  const sliver = ask.sliver;
  if (sliver != null) {
    const unread = sliver[0];
    const voice = sliver[1];
    const serverIcon = sliver[2];
    nextFold.sliver = {
      unread,
      voice,
      server_icon: serverIcon,
    };
  }
  return nextFold;
}

export class Folding {
  host = new Host();

  /** The channel list is pinned now, as `pane_fold` last said. */
  channels_pinned = false;

  flag(key: string) {
    return this.host.boolean(key);
  }

  millis(key: string) {
    return Math.trunc(h.clamp(integerSetting(this.host, key), 0, 1500));
  }

  pinned(key: string) {
    return getStored(this.host, key) ?? false;
  }

  /** Asks Yapfast to fold the panes as the settings say, with the pins kept. */
  apply() {
    const common = (this_: Folding, on: string, pin: string, sliver: boolean[] | undefined) =>
      fold(
        Object.assign(new Ask(), {
          on: this_.flag(on),
          open_ms: this_.millis("unroll_delay"),
          close_ms: this_.millis("fold_delay"),
          shadow: this_.flag("unrolled_shadow"),
          pin_button: this_.flag("pin_button"),
          animate: this_.flag("animations"),
          pinned: this_.pinned(pin),
          sliver,
        }),
      );
    const sidebar = common(this, "fold_channels", PIN_CHANNELS, [
      this.flag("folded_unread"),
      this.flag("folded_voice"),
      this.flag("folded_server"),
    ]);
    const members = common(this, "fold_members", PIN_MEMBERS, undefined);
    this.channels_pinned = sidebar != null && this.pinned(PIN_CHANNELS);
    const answer = h.call_send("ui.fold_panes", {
      sidebar,
      members,
    });
    let entry;
    let refused;
    if (!h.failed(answer) && h.has(answer, "ok")) {
      const answered = answer.ok;
      if (((entry = h.get(answered, "refused")), entry != null) && ((refused = entry), true)) {
        h.log_info(`the theme keeps these panes from folding: ${refused}`);
      }
    }
  }

  /** The person unrolled, folded, pinned or unpinned a pane: the pin is kept for the next start. */
  paneFolded(payload: Json) {
    const pinned = h.as_bool(h.get(payload, "pinned")) ?? false;
    let key;
    const asStrResult = h.as_str(h.get(payload, "pane"));
    if (asStrResult != null && asStrResult === "sidebar") {
      this.channels_pinned = pinned;
      key = PIN_CHANNELS;
    } else if (asStrResult != null && asStrResult === "members") {
      key = PIN_MEMBERS;
    } else {
      return;
    }
    if (!h.equal(this.pinned(key), pinned)) {
      putStored(this.host, key, pinned);
    }
  }

  /** Ctrl+Shift+B: pins or unpins the channel list while it folds. */
  toggleChannels() {
    if (!this.flag("fold_channels")) return;
    const pinned = !this.channels_pinned;
    uiLib.pin_pane("sidebar", pinned);
  }

  activate() {
    this.host.load(manifest);
    showForm(undefined, SECTIONS);
    this.apply();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.apply();
    }
  }

  handleEvent(event: Event) {
    if (
      (() => {
        const kind = event.kind;
        if (typeof kind === "string" && kind === "pane_fold") {
          return true;
        } else {
          return false;
        }
      })()
    ) {
      this.paneFolded(event.payload);
    }
  }

  handleInput(input: Input) {
    if (input.kind === "keybind") {
      const action = input.action;
      if (action === "pin_channels") {
        this.toggleChannels();
      }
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

  /** The channel list's sliver marks: unread, voice, the server's icon. */
  sliver: [boolean, boolean, boolean] | undefined = undefined;
}

const plugin = new Folding();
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
