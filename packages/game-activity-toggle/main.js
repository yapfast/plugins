import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as requestLib from "../../kit/request";
import * as uiLib from "../../kit/ui";
export const PLAY_BUILTIN = "audio.play_builtin";
export function tip(shown) {
  if (shown) {
    return "Disable Game Activity";
  } else {
    return "Enable Game Activity";
  }
}
export function icon(style, shown) {
  const value1 = [style, shown];
  if (value1[0] === "eye" && value1[1] === true) {
    return "eye";
  } else if (value1[0] === "eye" && value1[1] === false) {
    return "eye-off";
  } else {
    return "gamepad";
  }
}
export function loudness(volume) {
  return h.integer(Math.round(Math.sqrt(h.clamp(volume, 0, 100) / 100.0) * 100.0));
}
export function slot_for(place) {
  const value2 = place;
  if (value2 === "voice") {
    return "voice.panel";
  } else if (value2 === "call") {
    return "call.actions";
  } else {
    return "account.panel";
  }
}
export const SLOTS = ["account.panel", "voice.panel", "call.actions"];
export class Toggle {
  host = new hostLib.Host();
  shown = false;
  before = undefined;
  said = false;
  $draw() {
    let place = this.host.string("place");
    let wanted3;
    if (this.host.boolean("show_button")) {
      wanted3 = slot_for(place);
    } else {
      wanted3 = undefined;
    }

    for (const item4 of h.items(SLOTS)) {
      let slot = item4;
      if (!h.equal(slot, wanted3)) {
        uiLib.clear_slot(slot);
      }
    }
    {
      let slot = wanted3;
      if (slot != null) {
        let button = uiLib.icon_button("toggle", icon(this.host.string("icon"), this.shown), tip(this.shown));
        if (!this.shown) {
          button["selected"] = true;
          if (this.host.boolean("glow") && !h.equal(slot, "call.actions")) {
            button["tone"] = "danger";
          }
        }

        if (h.equal(slot, "account.panel")) {
          button = uiLib.at_end(button);
        }

        uiLib.set_slot(slot, uiLib.tree([uiLib.row([button])]));
      }
    }
  }
  $sound(shown) {
    let value6 = (() => {
      if (shown) {
        return ["play_enable", "enable_sound"];
      } else {
        return ["play_disable", "disable_sound"];
      }
    })();
    let play = value6[0];
    let pick = value6[1];
    let volume = h.clamp(hostLib.integer(this.host, "volume"), 0, 100);
    if (!this.host.boolean(play) || h.equal(volume, 0)) {
      return;
    }

    let answer = requestLib.Request.new_(PLAY_BUILTIN, {
      sound: this.host.string(pick),
      volume: loudness(volume),
    }).$call();
    {
      let value7;
      let why;
      if (((value7 = requestLib.refusal(answer)), value7 != null) && ((why = value7), true) && !this.said) {
        this.said = true;
        uiLib.toast(`Couldn't play Discord's sound: ${why}`);
      }
    }
  }
  $set(shown) {
    this.before = this.shown;
    this.shown = shown;
    hostLib.put(this.host, "shown", shown);
    this.$sound(shown);
    if (this.host.boolean("notice")) {
      uiLib.toast_icon(
        (() => {
          if (shown) {
            return "Game activity shown";
          } else {
            return "Game activity hidden";
          }
        })(),
        (() => {
          if (shown) {
            return "eye";
          } else {
            return "eye-off";
          }
        })(),
      );
    }

    this.$draw();
    {
      let answer = this.host.ask("discord.set_activity", { enabled: shown }, "set");
      if (answer != null) {
        this.$reply("set", answer);
      }
    }
  }
  $reply(tag, answer) {
    if (!h.equal(tag, "set")) {
      return;
    }

    {
      const value9 = answer;
      if (h.has(value9, "ok")) {
        this.before = undefined;
      } else if (h.has(value9, "denied") || h.has(value9, "error")) {
        let reason = value9.error?.message ?? value9.denied?.reason;

        {
          let value10;
          let before;
          if (
            ((value10 = h.take(this.before, (v) => (this.before = undefined))), value10 != null) &&
            ((before = value10), true)
          ) {
            this.shown = before;
            hostLib.put(this.host, "shown", before);
            this.$draw();
          }
        }
        uiLib.toast(`Couldn't change your game activity: ${reason}`);
      } else {
      }
    }
  }
  $draw_page() {
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Button", [form(["show_button", "place", "icon", "glow", "show_item"])]);
    rows = h.extended(
      rows,
      uiLib.group("Feedback", [
        form(["notice", "play_enable", "enable_sound", "play_disable", "disable_sound", "volume"]),
      ]),
    );
    rows = h.extended(rows, uiLib.group("When Yapfast starts", [form(["restore"])]));
    let line11;
    if (this.shown) {
      line11 = "Your game activity is shown, as far as this plugin knows.";
    } else {
      line11 = "Your game activity is hidden, as far as this plugin knows.";
    }

    rows = h.extended(
      rows,
      uiLib.group("State", [
        uiLib.row([uiLib.muted(line11)]),
        uiLib.row([
          uiLib.muted(
            "Yapfast can't tell a plugin whether it is shown, so if you changed it somewhere else, set it here again.",
          ),
        ]),
        uiLib.row([uiLib.button("page.show", "Show my game"), uiLib.button("page.hide", "Hide my game")]),
      ]),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    let kept = hostLib.get(this.host, "shown");
    this.shown = kept ?? true;
    if (h.equal(kept, false) && this.host.boolean("restore")) {
      this.host.ask("discord.set_activity", { enabled: false }, "restore");
    }

    this.$draw();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let touched = answers.touched();
    for (const item12 of h.items(answers.replies)) {
      let tag = item12[0];
      let answer = item12[1];
      this.$reply(tag, answer);
    }
    if (touched) {
      this.$draw();
    }
  }
  $input(_ctx, input) {
    const value13 = input;
    if (
      value13?.kind === "widget" &&
      (() => {
        let id = value13.id;
        return h.equal(id, "toggle");
      })()
    ) {
      let id = value13.id;
      this.$set(!this.shown);
    } else if (
      value13?.kind === "widget" &&
      (() => {
        let slot = value13.slot;
        let id = value13.id;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value13.slot;
      let id = value13.id;
      {
        const value14 = h.as_str(id);
        if (value14 === "#opened") {
          this.$draw_page();
        } else if (value14 === "page.show") {
          this.$set(true);
          this.$draw_page();
        } else if (value14 === "page.hide") {
          this.$set(false);
          this.$draw_page();
        } else {
        }
      }
    } else if (
      value13?.kind === "menu" &&
      (() => {
        let action = value13.action;
        return h.equal(action, "toggle");
      })()
    ) {
      let action = value13.action;
      this.$set(!this.shown);
    } else if (value13?.kind === "keybind") {
      let action = value13.action;
      {
        const value15 = h.as_str(action);
        if (value15 === "toggle") {
          this.$set(!this.shown);
        } else if (value15 === "enable") {
          this.$set(true);
        } else if (value15 === "disable") {
          this.$set(false);
        } else {
        }
      }
    } else {
    }
  }
}
const plugin = new Toggle();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
