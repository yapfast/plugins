import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export const SEEN_MOST = 60;
export const LISTED_MOST = 256;
export const WINDOW_MS = 10 * 60 * 1000;
export function status_name(status) {
  const value1 = status;
  if (value1 === "online") {
    return "Online";
  } else if (value1 === "idle") {
    return "Idle";
  } else if (value1 === "dnd") {
    return "Do Not Disturb";
  } else if (value1 === "invisible") {
    return "Invisible";
  } else {
    return "Online";
  }
}
export function same(a, b) {
  return (
    h.eq_ignore_ascii_case(a.trim(), b.trim()) || h.equal(a.trim().toLowerCase(), b.trim().toLowerCase())
  );
}
export function on_list(list, name) {
  return h.iter(list).any((listed) => same(listed, name));
}
export function counts(mode, list, name) {
  const value2 = mode;
  if (value2 === "allow") {
    return on_list(list, name);
  } else if (value2 === "block") {
    return !on_list(list, name);
  } else {
    return true;
  }
}
export function should_switch(current, target, skip_invisible) {
  return !h.equal(current, target) && !(skip_invisible && h.equal(current, "invisible"));
}
export function put_back(current, target, saved, after, keep_manual) {
  if (keep_manual && !h.equal(current, target) && !h.equal(current, saved)) {
    return undefined;
  }

  let to3;
  if (h.equal(after, "previous")) {
    to3 = saved;
  } else {
    to3 = after;
  }

  return !h.equal(to3, current) ? (() => to3)() : undefined;
}
export function hex(name) {
  return h.joinText(h.map(h.bytes(name), (byte) => `${h.format(byte, "02x")}`));
}
export function unhex(text) {
  try {
    if (!h.equal(h.len(text) % 2, 0) || !h.is_ascii(text)) {
      return undefined;
    }

    let bytes = h.collect(
      h.map(h.range(0, h.len(text)).step_by(2), (at) => h.ok(h.from_str_radix(text.slice(at, at + 2), 16))),
    );
    return h.ok(h.from_utf8(h.requireValue(bytes)));
  } catch (error) {
    return h.propagate(error);
  }
}
export function tidy(name) {
  return h.joinText(h.chars(name.trim()).take(100));
}
export function status_of(answer) {
  const value4 = answer;
  if (h.has(value4, "ok")) {
    let me = value4.ok;
    return h.map(h.as_str(me?.["status"]), h.to_owned);
  } else {
    return undefined;
  }
}
export class Dnd {
  host = new hostLib.Host();
  playing = [];
  switched = false;
  saved = "";
  draft = "";
  changes = 0;
  window = 0;
  $list() {
    return this.host.get("listed") ?? [];
  }
  $seen() {
    return this.host.get("seen") ?? [];
  }
  $keep_playing() {
    let playing = h.clone(this.playing);
    this.host.put("playing", playing);
  }
  $keep_switched() {
    if (this.switched) {
      this.host.put("switched", true);
      let saved = h.clone(this.saved);
      this.host.put("saved", saved);
    } else {
      this.host.remove("switched");
      this.host.remove("saved");
    }
  }
  $may_change() {
    let now = hostLib.now_ms();
    if (h.equal(this.window, 0) || h.saturating_sub(now, this.window) >= WINDOW_MS) {
      this.window = now;
      this.changes = 0;
    }

    let limit = h.integer(h.clamp(this.host.integer("change_limit"), 0, 1000));
    return h.equal(limit, 0) || this.changes < limit;
  }
  $note(words, icon) {
    if (this.host.boolean("toast")) {
      uiLib.toast_icon(words, icon);
    }
  }
  $remember(name) {
    let list = this.$list();
    let seen = this.$seen();
    h.retain(seen, (known) => !same(known, name));
    h.insert(seen, 0, name);
    let kept = 0;
    h.retain(seen, (known) => {
      if (on_list(list, known)) {
        return true;
      }

      kept += 1;
      return kept <= SEEN_MOST;
    });
    this.host.put("seen", seen);
  }
  $ask_status(tag) {
    let answer = this.host.ask("account.me", {}, tag);
    if (answer != null) {
      this.$reply(tag, answer);
    }
  }
  $game_start(name) {
    let name6 = tidy(name);
    if (h.is_empty(name6)) {
      return;
    }

    this.$remember(name6);
    let list = this.$list();
    if (!counts(this.host.string("games_mode"), list, name6)) {
      return;
    }

    if (!on_list(this.playing, name6)) {
      this.playing = h.append(this.playing, name6);
      this.$keep_playing();
    }

    h.timers_cancel("revert");
    if (this.switched) {
      return;
    }

    let wait = h.integer(h.clamp(this.host.integer("start_delay"), 0, 300));
    if (h.equal(wait, 0)) {
      h.timers_cancel("begin");
      this.$ask_status("me:begin");
    } else {
      h.timers_after(wait * 1000, "begin");
    }
  }
  $game_stop(name) {
    let before = h.len(this.playing);
    h.retain(this.playing, (playing) => !same(playing, name));
    if (!h.equal(h.len(this.playing), before)) {
      this.$keep_playing();
    }

    if (!h.is_empty(this.playing)) {
      return;
    }

    h.timers_cancel("begin");
    if (!this.switched) {
      return;
    }

    let wait = h.integer(h.clamp(this.host.integer("stop_delay"), 0, 600));
    if (h.equal(wait, 0)) {
      h.timers_cancel("revert");
      this.$ask_status("me:revert");
    } else {
      h.timers_cancel("revert");
      h.timers_after(wait * 1000, "revert");
    }
  }
  $reply(tag, answer) {
    let current = status_of(answer);
    {
      const value7 = tag;
      if (value7 === "me:begin") {
        if (h.is_empty(this.playing) || this.switched) {
          return;
        }

        let target = this.host.string("status");
        if (!this.$may_change()) {
          h.log_info("Auto DND While Playing: the limit of changes is reached; the status is left as it is");
          return;
        }

        let current8 = h.otherwise(current, () => "online");
        if (!should_switch(current8, target, this.host.boolean("skip_invisible"))) {
          return;
        }

        this.switched = true;
        this.changes += 1;
        this.saved = current8;
        this.$keep_switched();
        hostLib.post("discord.set_status", { status: target });
        let game = h.clone(h.first(this.playing)) ?? "";
        this.$note(`${game} is running: status set to ${status_name(target)}`, "gamepad");
      } else if (value7 === "me:revert") {
        if (!h.is_empty(this.playing) || !this.switched) {
          return;
        }

        let target = this.host.string("status");
        let current9 = h.otherwise(current, () => h.clone(target));
        let back = put_back(
          current9,
          target,
          this.saved,
          this.host.string("after"),
          this.host.boolean("keep_manual"),
        );
        this.switched = false;
        this.saved = h.clear(this.saved);
        this.$keep_switched();
        let allowed = this.$may_change();
        {
          let value10;
          let back12;
          if (
            ((value10 = h.filter(back, (arg11) => allowed)), value10 != null) &&
            ((back12 = value10), true)
          ) {
            hostLib.post("discord.set_status", { status: back12 });
            this.$note(`No game is running: status back to ${status_name(back12)}`, "check");
          }
        }
      } else if (value7 === "me:startup") {
        if (h.is_some_and(current, (current13) => !h.equal(current13, "online")) && this.$may_change()) {
          hostLib.post("discord.set_status", { status: "online" });
          this.$note("Status changed to online on startup", "check");
        }
      } else {
      }
    }
  }
  $draw_page() {
    let mode = this.host.string("games_mode");
    let list = this.$list();
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Your status changes while a game runs, and goes back after. Which games count is up to the list below.",
        ),
      ]),
    ];
    rows = h.extended(
      rows,
      formLib.sections([
        ["While playing", ["status", "start_delay", "skip_invisible"]],
        ["After the game", ["after", "stop_delay", "keep_manual"]],
        ["Startup and limit", ["startup_online", "change_limit"]],
        ["Games", ["games_mode"]],
      ]),
    );
    let about14;
    {
      const value15 = h.as_str(mode);
      if (value15 === "allow") {
        about14 = "On the list: your status changes while it runs.";
      } else if (value15 === "block") {
        about14 = "On the list: your status stays as it is while it runs.";
      } else {
        about14 = "The list isn't used while every game counts.";
      }
    }
    let names = this.$seen();
    for (const item16 of h.items(list)) {
      let listed = item16;
      if (!on_list(names, listed)) {
        names = h.append(names, h.clone(listed));
      }
    }
    let games = [];
    for (const item17 of h.items(names)) {
      let name = item17;
      let row = uiLib.switch_(`game.${hex(name)}`, name, about14, on_list(list, name));
      if (h.equal(mode, "all")) {
        row = uiLib.enabled(row, false);
      }

      games = h.append(games, uiLib.row([row]));
    }
    if (h.is_empty(games)) {
      games = h.append(
        games,
        uiLib.row([
          uiLib.empty_state(
            "gamepad",
            "No games yet",
            "Games show here once Yapfast sees you play them. Or add one by its name below.",
          ),
        ]),
      );
    }

    games = h.append(
      games,
      uiLib.row([
        uiLib.setting_with(
          "Add a game by its name",
          "As the game's name shows on your profile, such as Minecraft.",
          [uiLib.input("add.name", "Game name", this.draft), uiLib.secondary("add.go", "Add")],
        ),
      ]),
    );
    rows = h.extended(rows, uiLib.group("Game list", games));
    rows = h.extended(rows, formLib.sections([["Messages", ["toast"]]]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $toggle_game(name, on) {
    let list = this.$list();
    h.retain(list, (listed) => !same(listed, name));
    if (on && h.len(list) < LISTED_MOST) {
      list = h.append(list, name);
    }

    this.host.put("listed", list);
  }
  $input_widget(id, value) {
    const value18 = id;
    if (value18 === "#opened") {
      this.$draw_page();
    } else if (value18 === "add.name") {
      this.draft = value;
    } else if (value18 === "add.go") {
      let name = tidy(this.draft);
      if (!h.is_empty(name)) {
        this.$toggle_game(name, true);
        let seen = this.$seen();
        if (!on_list(seen, name)) {
          h.insert(seen, 0, name);
          this.host.put("seen", seen);
        }
      }

      this.draft = h.clear(this.draft);
      this.$draw_page();
    } else {
      let name = h.and_then(h.strip_prefix(id, "game."), unhex);
      if (name != null) {
        this.$toggle_game(name, h.equal(value, "true"));
        this.$draw_page();
      }
    }
  }
  $activate(_ctx, activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.switched = this.host.get("switched") ?? false;
    this.saved = this.host.get("saved") ?? "";
    this.playing = this.host.get("playing") ?? [];
    if (activation.state == null) {
      this.playing = h.clear(this.playing);
      this.$keep_playing();
      this.switched = false;
      this.$keep_switched();
      if (this.host.boolean("startup_online")) {
        this.$ask_status("me:startup");
      }
    }

    return undefined;
  }
  $deactivate(_ctx) {
    return "kept";
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item20 of h.items(answers.replies)) {
      let tag = item20[0];
      let answer = item20[1];
      this.$reply(tag, answer);
    }
  }
  $timer(_ctx, tag) {
    {
      const value21 = tag;
      if (value21 === "begin") {
        if (!h.is_empty(this.playing) && !this.switched) {
          this.$ask_status("me:begin");
        }
      } else if (value21 === "revert") {
        if (h.is_empty(this.playing) && this.switched) {
          this.$ask_status("me:revert");
        }
      } else {
      }
    }
    return undefined;
  }
  $event(_ctx, event) {
    let payload = h.clone(event.payload);
    let name = h.as_str(payload?.["name"]) ?? "";
    {
      const value22 = h.as_str(h.to_string(event.kind));
      if (value22 === "game_start") {
        this.$game_start(name);
      } else if (value22 === "game_stop") {
        this.$game_stop(name);
      } else {
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    let value23;
    let slot;
    let id;
    let value;
    if (
      ((value23 = input), value23?.kind === "widget") &&
      ((slot = value23.slot), true) &&
      ((id = value23.id), true) &&
      ((value = value23.value), true) &&
      h.equal(slot, "settings.page")
    ) {
      this.$input_widget(id, value);
    }
  }
}
const plugin = new Dnd();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  deactivate() {
    return { state: plugin.$deactivate({}) };
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
