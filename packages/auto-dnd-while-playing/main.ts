import { register, type Activation, type Answer, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, appNowMs, getStored, integerSetting, post, putStored, removeStored } from "../../kit/host";
import * as uiLib from "../../kit/ui";

export const SEEN_MOST = 60;
export const LISTED_MOST = 256;
export const WINDOW_MS = 10 * 60 * 1000;

/** A status as the person reads it. */
export function statusName(status: string) {
  if (status === "online") return "Online";
  if (status === "idle") return "Idle";
  if (status === "dnd") return "Do Not Disturb";
  if (status === "invisible") return "Invisible";
  return "Online";
}

export function same(a: string, b: string) {
  return h.eq_ignore_ascii_case(a.trim(), b.trim()) || a.trim().toLowerCase() === b.trim().toLowerCase();
}

export function onList(list: string[], name: string) {
  return list.some((listed) => same(listed, name));
}

/** Whether a game counts, by the mode and the list. */
export function counts(mode: string, list: string[], name: string) {
  if (mode === "allow") return onList(list, name);
  if (mode === "block") return !onList(list, name);
  return true;
}

/** Whether a game starting changes the status, given the one set now. */
export function shouldSwitch(current: string, target: string, skipInvisible: boolean) {
  return current !== target && !(skipInvisible && current === "invisible");
}

/** The status to put back, if any: none when the person changed it themselves meanwhile (it is neither the one this plugin set nor the one it replaced) or when it already is what would come back. */
export function putBack(current: string, target: string, saved: string, after: string, keepManual: boolean) {
  if (keepManual && current !== target && current !== saved) return;
  const to = after === "previous" ? saved : after;
  return to !== current ? to : undefined;
}

export function hex(name: string) {
  return h.as_bytes(name).toHex();
}

export function unhex(text: string) {
  try {
    return h.ok(h.from_utf8(Uint8Array.fromHex(text)));
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
  }
}

/** A game's name as the list keeps it. */
export function tidy(name: string) {
  return h.joinText(h.chars(name.trim()).take(100));
}

export function statusOf(answer: Answer) {
  if (h.has(answer, "ok")) {
    const me = answer.ok;
    return h.as_str(h.get(me, "status"));
  } else {
    return;
  }
}

export class Dnd {
  host = new Host();
  playing: string[] = [];

  /** Whether this plugin changed the status, and the one it replaced. */
  switched = false;
  saved = "";

  /** What is typed in the page's add field. */
  draft = "";

  /** BetterDiscord's `statusChangeCount`: games that switched the status in this window, and when it began. */
  changes = 0;
  window = 0;

  list() {
    return getStored(this.host, "listed") ?? [];
  }

  seen() {
    return getStored(this.host, "seen") ?? [];
  }

  keepPlaying() {
    const playing = h.clone(this.playing);
    putStored(this.host, "playing", playing);
  }

  keepSwitched() {
    if (this.switched) {
      putStored(this.host, "switched", true);
      const saved = this.saved;
      putStored(this.host, "saved", saved);
    } else {
      removeStored(this.host, "switched");
      removeStored(this.host, "saved");
    }
  }

  /** BetterDiscord's `updateStatus` guard: with the limit reached, no change is made until the ten minutes are up. */
  mayChange() {
    const now = appNowMs();
    if (this.window === 0 || h.saturating_sub(now, this.window) >= WINDOW_MS) {
      this.window = now;
      this.changes = 0;
    }
    const limit = Math.trunc(h.clamp(integerSetting(this.host, "change_limit"), 0, 1000));
    return limit === 0 || this.changes < limit;
  }

  note(words: string, icon: string) {
    if (this.host.boolean("toast")) {
      uiLib.toast_icon(words, icon);
    }
  }

  /** Remembers a game seen, newest first, for the page. */
  remember(name: string) {
    const list = this.list();
    const seen = this.seen();
    h.retain(seen, (known) => !same(known, name));
    h.insert(seen, 0, name);
    let kept = 0;
    h.retain(seen, (known) => {
      if (onList(list, known)) return true;
      kept += 1;
      return kept <= SEEN_MOST;
    });
    putStored(this.host, "seen", seen);
  }

  /** Asks for the status now; the answer, if it came at once, is handled here. */
  askStatus(tag: string) {
    const answer = this.host.ask("account.me", {}, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  gameStart(name: string) {
    const nextName = tidy(name);
    if (nextName.length === 0) return;
    this.remember(nextName);
    const list = this.list();
    if (!counts(this.host.string("games_mode"), list, nextName)) return;
    if (!onList(this.playing, nextName)) {
      this.playing.push(nextName);
      this.keepPlaying();
    }
    h.timers_cancel("revert");
    if (this.switched) return;
    const wait = Math.trunc(h.clamp(integerSetting(this.host, "start_delay"), 0, 300));
    if (wait === 0) {
      h.timers_cancel("begin");
      this.askStatus("me:begin");
    } else {
      h.timers_after(wait * 1000, "begin");
    }
  }

  gameStop(name: string) {
    const before = this.playing.length;
    h.retain(this.playing, (playing) => !same(playing, name));
    if (!h.equal(this.playing.length, before)) {
      this.keepPlaying();
    }
    if (this.playing.length !== 0) return;
    h.timers_cancel("begin");
    if (!this.switched) return;
    const wait = Math.trunc(h.clamp(integerSetting(this.host, "stop_delay"), 0, 600));
    if (wait === 0) {
      h.timers_cancel("revert");
      this.askStatus("me:revert");
    } else {
      h.timers_cancel("revert");
      h.timers_after(wait * 1000, "revert");
    }
  }

  handleReply(tag: string, answer: Answer) {
    const current = statusOf(answer);
    if (tag === "me:begin") {
      if (this.playing.length === 0 || this.switched) return;
      const target = this.host.string("status");
      if (!this.mayChange()) {
        h.log_info("Auto DND While Playing: the limit of changes is reached; the status is left as it is");
        return;
      }
      const nextCurrent = h.otherwise(current, () => "online");
      if (!shouldSwitch(nextCurrent, target, this.host.boolean("skip_invisible"))) return;
      this.switched = true;
      this.changes += 1;
      this.saved = nextCurrent;
      this.keepSwitched();
      post("discord.set_status", {
        status: target,
      });
      const game = h.clone(h.first(this.playing)) ?? "";
      this.note(`${game} is running: status set to ${statusName(target)}`, "gamepad");
    } else if (tag === "me:revert") {
      if (this.playing.length !== 0 || !this.switched) return;
      const target = this.host.string("status");
      const nextCurrent = h.otherwise(current, () => target);
      const back = putBack(
        nextCurrent,
        target,
        this.saved,
        this.host.string("after"),
        this.host.boolean("keep_manual"),
      );
      this.switched = false;
      this.saved = h.clear(this.saved);
      this.keepSwitched();
      const allowed = this.mayChange();
      const nextBack = h.filter(back, (item) => allowed);
      if (nextBack != null) {
        post("discord.set_status", {
          status: nextBack,
        });
        this.note(`No game is running: status back to ${statusName(nextBack)}`, "check");
      }
    } else if (tag === "me:startup") {
      if (h.is_some_and(current, (nextCurrent) => nextCurrent !== "online") && this.mayChange()) {
        post("discord.set_status", {
          status: "online",
        });
        this.note("Status changed to online on startup", "check");
      }
    }
  }

  drawPage() {
    const mode = this.host.string("games_mode");
    const list = this.list();
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Your status changes while a game runs, and goes back after. Which games count is up to the list below.",
        ),
      ]),
    ];
    rows = h.extended(
      rows,
      formSections([
        ["While playing", ["status", "start_delay", "skip_invisible"]],
        ["After the game", ["after", "stop_delay", "keep_manual"]],
        ["Startup and limit", ["startup_online", "change_limit"]],
        ["Games", ["games_mode"]],
      ]),
    );
    let about;
    if (mode === "allow") {
      about = "On the list: your status changes while it runs.";
    } else if (mode === "block") {
      about = "On the list: your status stays as it is while it runs.";
    } else {
      about = "The list isn't used while every game counts.";
    }
    let names = this.seen();
    for (const listed of h.items(list)) {
      if (!onList(names, listed)) {
        names = h.append(names, h.clone(listed));
      }
    }
    let games = [];
    for (const name of h.items(names)) {
      let row = uiLib.switch_(`game.${hex(name)}`, name, about, onList(list, name));
      if (mode === "all") {
        row = uiLib.enabled(row, false);
      }
      games.push(uiLib.row([row]));
    }
    if (games.length === 0) {
      games.push(
        uiLib.row([
          uiLib.empty_state(
            "gamepad",
            "No games yet",
            "Games show here once Yapfast sees you play them. Or add one by its name below.",
          ),
        ]),
      );
    }
    games.push(
      uiLib.row([
        uiLib.setting_with(
          "Add a game by its name",
          "As the game's name shows on your profile, such as Minecraft.",
          [uiLib.input("add.name", "Game name", this.draft), uiLib.secondary("add.go", "Add")],
        ),
      ]),
    );
    rows = h.extended(rows, uiLib.group("Game list", games));
    rows = h.extended(rows, formSections([["Messages", ["toast"]]]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  toggleGame(name: string, on: boolean) {
    let list = this.list();
    h.retain(list, (listed) => !same(listed, name));
    if (on && h.len(list) < LISTED_MOST) {
      list = h.append(list, name);
    }
    putStored(this.host, "listed", list);
  }

  inputWidget(id: string, value: string) {
    if (id === "#opened") {
      this.drawPage();
    } else if (id === "add.name") {
      this.draft = value;
    } else if (id === "add.go") {
      const name = tidy(this.draft);
      if (name.length !== 0) {
        this.toggleGame(name, true);
        const seen = this.seen();
        if (!onList(seen, name)) {
          h.insert(seen, 0, name);
          putStored(this.host, "seen", seen);
        }
      }
      this.draft = h.clear(this.draft);
      this.drawPage();
    } else {
      const name = h.and_then(h.strip_prefix(id, "game."), unhex);
      if (name != null) {
        this.toggleGame(name, value === "true");
        this.drawPage();
      }
    }
  }

  activate(activation: Activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.switched = getStored(this.host, "switched") ?? false;
    this.saved = getStored(this.host, "saved") ?? "";
    this.playing = getStored(this.host, "playing") ?? [];
    if (activation.state == null) {
      this.playing = h.clear(this.playing);
      this.keepPlaying();
      this.switched = false;
      this.keepSwitched();
      if (this.host.boolean("startup_online")) {
        this.askStatus("me:startup");
      }
    }
  }

  deactivate() {
    return "kept";
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleTimer(tag: string) {
    if (tag === "begin") {
      if (this.playing.length !== 0 && !this.switched) {
        this.askStatus("me:begin");
      }
    } else if (tag === "revert") {
      if (this.playing.length === 0 && this.switched) {
        this.askStatus("me:revert");
      }
    }
  }

  handleEvent(event: Event) {
    const payload = h.clone(event.payload);
    const name = h.as_str(payload?.name) ?? "";
    const kind = event.kind;
    if (kind === "game_start") {
      this.gameStart(name);
    } else if (kind === "game_stop") {
      this.gameStop(name);
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const value = input.value;
      if (slot === "settings.page") {
        this.inputWidget(id, value);
      }
    }
  }
}

const plugin = new Dnd();
register({
  activate(data) {
    plugin.activate(data);
  },

  deactivate() {
    return {
      state: plugin.deactivate(),
    };
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
