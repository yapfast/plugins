import { register, type Answer, type Batch } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, getStored, integerSetting, putStored } from "../../kit/host";
import { Request, refusal } from "../../kit/request";
import * as uiLib from "../../kit/ui";

export const PLAY_BUILTIN = "audio.play_builtin";

/** The button's words, as the original's tooltip. */
export function tip(shown: boolean) {
  if (shown) return "Disable Game Activity";
  return "Enable Game Activity";
}

/** The icon: a gamepad stays one; the eye is crossed out while hidden. */
export function icon(style: string, shown: boolean) {
  const entry = [style, shown] as const;
  if (entry[0] === "eye" && entry[1] === true) return "eye";
  if (entry[0] === "eye" && entry[1] === false) return "eye-off";
  return "gamepad";
}

export function loudness(volume: number) {
  return Math.trunc(Math.round(Math.sqrt(h.clamp(volume, 0, 100) / 100.0) * 100.0));
}

/** The slot a place setting names, and the slots to empty. */
export function slotFor(place: string) {
  if (place === "voice") return "voice.panel";
  if (place === "call") return "call.actions";
  return "account.panel";
}
export const SLOTS = ["account.panel", "voice.panel", "call.actions"];

export class Toggle {
  host = new Host();

  /** Whether your game is shown, as far as this plugin knows: shown until it says otherwise. */
  shown = false;

  /** What a call that isn't answered yet would undo. */
  before: boolean | undefined = undefined;

  /** Whether the failure to play Discord's sound was said. */
  said = false;

  draw() {
    const place = this.host.string("place");
    const wanted = this.host.boolean("show_button") ? slotFor(place) : undefined;
    for (const slot of SLOTS) {
      if (!h.equal(slot, wanted)) {
        uiLib.clear_slot(slot);
      }
    }
    {
      if (wanted != null) {
        let button = uiLib.icon_button("toggle", icon(this.host.string("icon"), this.shown), tip(this.shown));
        if (!this.shown) {
          button.selected = true;
          if (this.host.boolean("glow") && wanted !== "call.actions") {
            button.tone = "danger";
          }
        }
        if (wanted === "account.panel") {
          button = uiLib.at_end(button);
        }
        uiLib.set_slot(wanted, uiLib.tree([uiLib.row([button])]));
      }
    }
  }

  /** The original's `SoundUtils.playSound(name, .4)`: one of Discord's own sounds by its name, which Yapfast's `audio.play_builtin` plays as Yapfast's own sound for it. */
  sound(shown: boolean) {
    const entry = shown ? ["play_enable", "enable_sound"] : ["play_disable", "disable_sound"];
    const [play, pick] = entry;
    const volume = h.clamp(integerSetting(this.host, "volume"), 0, 100);
    if (!this.host.boolean(play) || volume === 0) return;
    const answer = Request.create(PLAY_BUILTIN, {
      sound: this.host.string(pick),
      volume: loudness(volume),
    }).call();
    const why = refusal(answer);
    if (why != null) {
      if (!this.said) {
        this.said = true;
        uiLib.toast(`Couldn't play Discord's sound: ${why}`);
      }
    }
  }

  /** Sets the state and tells Discord; a refused call puts it back. */
  set(shown: boolean) {
    this.before = this.shown;
    this.shown = shown;
    putStored(this.host, "shown", shown);
    this.sound(shown);
    if (this.host.boolean("notice")) {
      uiLib.toast_icon(shown ? "Game activity shown" : "Game activity hidden", shown ? "eye" : "eye-off");
    }
    this.draw();
    const answer = this.host.ask(
      "discord.set_activity",
      {
        enabled: shown,
      },
      "set",
    );
    if (answer != null) {
      this.handleReply("set", answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    if (tag !== "set") return;
    if (h.has(answer, "ok")) {
      this.before = undefined;
    } else if (h.has(answer, "denied") || h.has(answer, "error")) {
      const reason = h.reason(answer);
      const takeResult = h.take(this.before, (v) => (this.before = undefined));
      if (takeResult != null) {
        const before = takeResult;
        this.shown = before;
        putStored(this.host, "shown", before);
        this.draw();
      }
      uiLib.toast(`Couldn't change your game activity: ${reason}`);
    }
  }

  drawPage() {
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Button", [form(["show_button", "place", "icon", "glow", "show_item"])]);
    rows = h.extended(
      rows,
      uiLib.group("Feedback", [
        form(["notice", "play_enable", "enable_sound", "play_disable", "disable_sound", "volume"]),
      ]),
    );
    rows = h.extended(rows, uiLib.group("When Yapfast starts", [form(["restore"])]));
    const line = this.shown
      ? "Your game activity is shown, as far as this plugin knows."
      : "Your game activity is hidden, as far as this plugin knows.";
    rows = h.extended(
      rows,
      uiLib.group("State", [
        uiLib.row([uiLib.muted(line)]),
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

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    const kept = getStored(this.host, "shown");
    this.shown = kept ?? true;
    if (kept === false && this.host.boolean("restore")) {
      this.host.ask(
        "discord.set_activity",
        {
          enabled: false,
        },
        "restore",
      );
    }
    this.draw();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    const touched = answers.touched();
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
    if (touched) {
      this.draw();
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget" && input.id === "toggle") {
      this.set(!this.shown);
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      if (id === "#opened") {
        this.drawPage();
      } else if (id === "page.show") {
        this.set(true);
        this.drawPage();
      } else if (id === "page.hide") {
        this.set(false);
        this.drawPage();
      }
    } else if (input.kind === "menu" && input.action === "toggle") {
      this.set(!this.shown);
    } else if (input.kind === "keybind") {
      const action = input.action;
      if (action === "toggle") {
        this.set(!this.shown);
      } else if (action === "enable") {
        this.set(true);
      } else if (action === "disable") {
        this.set(false);
      }
    }
  }
}

const plugin = new Toggle();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
