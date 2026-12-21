import { post, register, type Activation, type Answer, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_bytes as utf8Bytes,
  as_str as asString,
  chars as characters,
  clamp,
  eq_ignore_ascii_case as eqIgnoreAsciiCase,
  filter as filterValue,
  from_utf8 as fromUtf8,
  get as getField,
  is_some_and as matchesValue,
  joinText,
  log_info as logInfo,
  ok as success,
  retain,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, appNowMs, getStored, integerSetting, putStored, removeStored } from "../../kit/host";
import * as ui from "../../kit/ui";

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
  return eqIgnoreAsciiCase(a.trim(), b.trim()) || a.trim().toLowerCase() === b.trim().toLowerCase();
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
  return utf8Bytes(name).toHex();
}

export function unhex(text: string) {
  try {
    return success(fromUtf8(Uint8Array.fromHex(text)));
  } catch (error) {
    if (!(error instanceof SyntaxError)) throw error;
  }
}

/** A game's name as the list keeps it. */
export function tidy(name: string) {
  return joinText(characters(name.trim()).take(100));
}

export function statusOf(answer: Answer) {
  if (answer !== "unsupported" && "ok" in answer) {
    const me = answer.ok;
    return asString(getField(me, "status"));
  } else {
    return;
  }
}

const host = new Host();

let currentPlaying: string[] = [];
/** Whether this plugin changed the status, and the one it replaced. */
let switched = false;
let currentSaved = "";
/** What is typed in the page's add field. */
let draft = "";
/** BetterDiscord's `statusChangeCount`: games that switched the status in this window, and when it began. */
let changes = 0;
let window = 0;

function gameList() {
  return getStored(host, "listed") ?? [];
}

function seenGames() {
  return getStored(host, "seen") ?? [];
}

function keepPlaying() {
  const playing = [...currentPlaying];
  putStored(host, "playing", playing);
}

function keepSwitched() {
  if (switched) {
    putStored(host, "switched", true);
    const saved = currentSaved;
    putStored(host, "saved", saved);
  } else {
    removeStored(host, "switched");
    removeStored(host, "saved");
  }
}
/** BetterDiscord's `updateStatus` guard: with the limit reached, no change is made until the ten minutes are up. */
function mayChange() {
  const now = appNowMs();
  if (window === 0 || Math.max(0, now - window) >= WINDOW_MS) {
    window = now;
    changes = 0;
  }
  const limit = Math.trunc(clamp(integerSetting(host, "change_limit"), 0, 1000));
  return limit === 0 || changes < limit;
}

function note(words: string, icon: string) {
  if (host.boolean("toast")) {
    ui.toast_icon(words, icon);
  }
}
/** Remembers a game seen, newest first, for the page. */
function remember(name: string) {
  const list = gameList();
  const seen = seenGames();
  retain(seen, (known) => !same(known, name));
  seen.unshift(name);
  let kept = 0;
  retain(seen, (known) => {
    if (onList(list, known)) return true;
    kept += 1;
    return kept <= SEEN_MOST;
  });
  putStored(host, "seen", seen);
}
/** Asks for the status now; the answer, if it came at once, is handled here. */
function askStatus(tag: string) {
  const answer = host.ask("account.me", {}, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}

function gameStart(name: string) {
  const nextName = tidy(name);
  if (nextName.length === 0) return;
  remember(nextName);
  const list = gameList();
  if (!counts(host.string("games_mode"), list, nextName)) return;
  if (!onList(currentPlaying, nextName)) {
    currentPlaying.push(nextName);
    keepPlaying();
  }
  post("timers.cancel", {
    tag: "revert",
  });
  if (switched) return;
  const wait = Math.trunc(clamp(integerSetting(host, "start_delay"), 0, 300));
  if (wait === 0) {
    post("timers.cancel", {
      tag: "begin",
    });
    askStatus("me:begin");
  } else {
    post("timers.after", {
      interval_ms: wait * 1000,
      tag: "begin",
    });
  }
}

function gameStop(name: string) {
  const before = currentPlaying.length;
  retain(currentPlaying, (playing) => !same(playing, name));
  if (currentPlaying.length !== before) {
    keepPlaying();
  }
  if (currentPlaying.length !== 0) return;
  post("timers.cancel", {
    tag: "begin",
  });
  if (!switched) return;
  const wait = Math.trunc(clamp(integerSetting(host, "stop_delay"), 0, 600));
  if (wait === 0) {
    post("timers.cancel", {
      tag: "revert",
    });
    askStatus("me:revert");
  } else {
    post("timers.cancel", {
      tag: "revert",
    });
    post("timers.after", {
      interval_ms: wait * 1000,
      tag: "revert",
    });
  }
}

function handleReply(tag: string, answer: Answer) {
  const current = statusOf(answer);
  if (tag === "me:begin") {
    if (currentPlaying.length === 0 || switched) return;
    const target = host.string("status");
    if (!mayChange()) {
      logInfo("Auto DND While Playing: the limit of changes is reached; the status is left as it is");
      return;
    }
    const nextCurrent = current ?? "online";
    if (!shouldSwitch(nextCurrent, target, host.boolean("skip_invisible"))) return;
    switched = true;
    changes += 1;
    currentSaved = nextCurrent;
    keepSwitched();
    post("discord.set_status", {
      status: target,
    });
    const game = currentPlaying?.[0] ?? "";
    note(`${game} is running: status set to ${statusName(target)}`, "gamepad");
  } else if (tag === "me:revert") {
    if (currentPlaying.length !== 0 || !switched) return;
    const target = host.string("status");
    const nextCurrent = current ?? target;
    const back = putBack(
      nextCurrent,
      target,
      currentSaved,
      host.string("after"),
      host.boolean("keep_manual"),
    );
    switched = false;
    currentSaved = "";
    keepSwitched();
    const allowed = mayChange();
    const nextBack = filterValue(back, (item) => allowed);
    if (nextBack != null) {
      post("discord.set_status", {
        status: nextBack,
      });
      note(`No game is running: status back to ${statusName(nextBack)}`, "check");
    }
  } else if (tag === "me:startup") {
    if (matchesValue(current, (nextCurrent) => nextCurrent !== "online") && mayChange()) {
      post("discord.set_status", {
        status: "online",
      });
      note("Status changed to online on startup", "check");
    }
  }
}

function drawPage() {
  const mode = host.string("games_mode");
  const list = gameList();
  const rows = [
    ui.row([
      ui.muted(
        "Your status changes while a game runs, and goes back after. Which games count is up to the list below.",
      ),
    ]),
  ];
  rows.push(
    ...formSections([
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
  const names = seenGames();
  for (const listed of list) {
    if (!onList(names, listed)) {
      names.push(listed);
    }
  }
  const games = [];
  for (const name of names) {
    let row = ui.switch_(`game.${hex(name)}`, name, about, onList(list, name));
    if (mode === "all") {
      row = ui.enabled(row, false);
    }
    games.push(ui.row([row]));
  }
  if (games.length === 0) {
    games.push(
      ui.row([
        ui.empty_state(
          "gamepad",
          "No games yet",
          "Games show here once Yapfast sees you play them. Or add one by its name below.",
        ),
      ]),
    );
  }
  games.push(
    ui.row([
      ui.setting_with(
        "Add a game by its name",
        "As the game's name shows on your profile, such as Minecraft.",
        [ui.input("add.name", "Game name", draft), ui.secondary("add.go", "Add")],
      ),
    ]),
  );
  rows.push(...ui.group("Game list", games));
  rows.push(...formSections([["Messages", ["toast"]]]));
  ui.set_slot("settings.page", ui.tree(rows));
}

function toggleGame(name: string, on: boolean) {
  const list = gameList();
  retain(list, (listed) => !same(listed, name));
  if (on && list.length < LISTED_MOST) {
    list.push(name);
  }
  putStored(host, "listed", list);
}

function inputWidget(id: string, value: string) {
  if (id === "#opened") {
    drawPage();
  } else if (id === "add.name") {
    draft = value;
  } else if (id === "add.go") {
    const name = tidy(draft);
    if (name.length !== 0) {
      toggleGame(name, true);
      const seen = seenGames();
      if (!onList(seen, name)) {
        seen.unshift(name);
        putStored(host, "seen", seen);
      }
    }
    draft = "";
    drawPage();
  } else {
    const name = andThen(stripPrefix(id, "game."), unhex);
    if (name != null) {
      toggleGame(name, value === "true");
      drawPage();
    }
  }
}

function deactivate() {
  return "kept";
}

function handleResults(batch: Batch) {
  const answers = host.absorb(batch);
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
}

function handleTimer(tag: string) {
  if (tag === "begin") {
    if (currentPlaying.length !== 0 && !switched) {
      askStatus("me:begin");
    }
  } else if (tag === "revert") {
    if (currentPlaying.length === 0 && switched) {
      askStatus("me:revert");
    }
  }
}

function handleEvent({ kind, payload }: Event) {
  if (kind !== "game_start" && kind !== "game_stop") return;
  const name = "name" in payload ? payload.name : "";
  if (kind === "game_start") gameStart(name);
  else gameStop(name);
}

register({
  activate(activation: Activation) {
    host.load(manifest);
    host.read_all();
    switched = getStored(host, "switched") ?? false;
    currentSaved = getStored(host, "saved") ?? "";
    currentPlaying = getStored(host, "playing") ?? [];
    if (activation.state == null) {
      currentPlaying = [];
      keepPlaying();
      switched = false;
      keepSwitched();
      if (host.boolean("startup_online")) {
        askStatus("me:startup");
      }
    }
  },
  deactivate() {
    return {
      state: deactivate(),
    };
  },
  input(input: Input) {
    if (input.kind === "widget") {
      const { slot, id, value } = input;
      if (slot === "settings.page") {
        inputWidget(id, value);
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
