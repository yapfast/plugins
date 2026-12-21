import { register, type Answer } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { has as hasField, reason as answerReason } from "../../kit/helpers";
import { Host, getStored, integerSetting, putStored } from "../../kit/host";
import { Request, refusal } from "../../kit/request";
import * as ui from "../../kit/ui";
export const PLAY_BUILTIN = "audio.play_builtin";

/** The button's words, as the original's tooltip. */
export function tip(shown: boolean) {
  if (shown) return "Disable Game Activity";
  return "Enable Game Activity";
}

/** The icon: a gamepad stays one; the eye is crossed out while hidden. */
export function icon(style: string, shown: boolean) {
  if (style !== "eye") return "gamepad";
  return shown ? "eye" : "eye-off";
}

export function loudness(volume: number) {
  return Math.round(Math.sqrt(Math.min(100, Math.max(0, volume)) / 100.0) * 100.0);
}

/** The slot a place setting names, and the slots to empty. */
export function slotFor(place: string) {
  if (place === "voice") return "voice.panel";
  if (place === "call") return "call.actions";
  return "account.panel";
}
export const SLOTS = ["account.panel", "voice.panel", "call.actions"];

const host = new Host();
/** Whether your game is shown, as far as this plugin knows: shown until it says otherwise. */
let currentShown = false;
/** What a call that isn't answered yet would undo. */
let currentBefore: boolean | undefined;
/** Whether the failure to play Discord's sound was said. */
let said = false;

function draw() {
  const place = host.string("place");
  const wanted = host.boolean("show_button") ? slotFor(place) : undefined;
  for (const slot of SLOTS) {
    if (slot !== wanted) {
      ui.clear_slot(slot);
    }
  }
  {
    if (wanted != null) {
      let button = ui.icon_button("toggle", icon(host.string("icon"), currentShown), tip(currentShown));
      if (!currentShown) {
        button.selected = true;
        if (host.boolean("glow") && wanted !== "call.actions") {
          button.tone = "danger";
        }
      }
      if (wanted === "account.panel") {
        button = ui.at_end(button);
      }
      ui.set_slot(wanted, ui.tree([ui.row([button])]));
    }
  }
}
/** The original's `SoundUtils.playSound(name, .4)`: one of Discord's own sounds by its name, which Yapfast's `audio.play_builtin` plays as Yapfast's own sound for it. */
function sound(shown: boolean) {
  const [play, pick] = shown ? ["play_enable", "enable_sound"] : ["play_disable", "disable_sound"];
  const volume = Math.min(100, Math.max(0, integerSetting(host, "volume")));
  if (!host.boolean(play) || volume === 0) return;
  const answer = Request.create(PLAY_BUILTIN, {
    sound: host.string(pick),
    volume: loudness(volume),
  }).call();
  const why = refusal(answer);
  if (why != null) {
    if (!said) {
      said = true;
      ui.toast(`Couldn't play Discord's sound: ${why}`);
    }
  }
}
/** Sets the state and tells Discord; a refused call puts it back. */
function set(shown: boolean) {
  currentBefore = currentShown;
  currentShown = shown;
  putStored(host, "shown", shown);
  sound(shown);
  if (host.boolean("notice")) {
    ui.toast_icon(shown ? "Game activity shown" : "Game activity hidden", shown ? "eye" : "eye-off");
  }
  draw();
  const answer = host.ask(
    "discord.set_activity",
    {
      enabled: shown,
    },
    "set",
  );
  if (answer != null) {
    handleReply("set", answer);
  }
}

function handleReply(tag: string, answer: Answer) {
  if (tag !== "set") return;
  if (answer !== "unsupported" && "ok" in answer) {
    currentBefore = undefined;
  } else if (hasField(answer, "denied") || hasField(answer, "error")) {
    const reason = answerReason(answer);
    const pending = currentBefore;
    currentBefore = undefined;
    if (pending != null) {
      const before = pending;
      currentShown = before;
      putStored(host, "shown", before);
      draw();
    }
    ui.toast(`Couldn't change your game activity: ${reason}`);
  }
}

function drawPage() {
  const form = (keys: string[]) => ui.row([ui.settings_form(keys)]);
  const rows = ui.group("Button", [form(["show_button", "place", "icon", "glow", "show_item"])]);
  rows.push(
    ...ui.group("Feedback", [
      form(["notice", "play_enable", "enable_sound", "play_disable", "disable_sound", "volume"]),
    ]),
  );
  rows.push(...ui.group("When Yapfast starts", [form(["restore"])]));
  const line = currentShown
    ? "Your game activity is shown, as far as this plugin knows."
    : "Your game activity is hidden, as far as this plugin knows.";
  rows.push(
    ...ui.group("State", [
      ui.row([ui.muted(line)]),
      ui.row([
        ui.muted(
          "Yapfast can't tell a plugin whether it is shown, so if you changed it somewhere else, set it here again.",
        ),
      ]),
      ui.row([ui.button("page.show", "Show my game"), ui.button("page.hide", "Hide my game")]),
    ]),
  );
  ui.set_slot("settings.page", ui.tree(rows));
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
    const kept = getStored(host, "shown");
    currentShown = kept ?? true;
    if (kept === false && host.boolean("restore")) {
      host.ask(
        "discord.set_activity",
        {
          enabled: false,
        },
        "restore",
      );
    }
    draw();
  },
  input(input: Input) {
    if (input.kind === "widget" && input.id === "toggle") {
      set(!currentShown);
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      if (id === "#opened") {
        drawPage();
      } else if (id === "page.show") {
        set(true);
        drawPage();
      } else if (id === "page.hide") {
        set(false);
        drawPage();
      }
    } else if (input.kind === "menu" && input.action === "toggle") {
      set(!currentShown);
    } else if (input.kind === "keybind") {
      const action = input.action;
      if (action === "toggle") {
        set(!currentShown);
      } else if (action === "enable") {
        set(true);
      } else if (action === "disable") {
        set(false);
      }
    }
  },
  event(batch) {
    if (!batch.results.length) return;
    const answers = host.absorb(batch);
    const touched = answers.touched();
    for (const [tag, answer] of answers.replies) {
      handleReply(tag, answer);
    }
    if (touched) {
      draw();
    }
  },
});
