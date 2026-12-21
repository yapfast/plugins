import { register, type Answer, type Batch } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, numericSetting } from "../../kit/host";
import * as moderateLib from "../../kit/moderate";
import { Request, refusal } from "../../kit/request";
import * as uiLib from "../../kit/ui";

/** What a menu row does, with the sentence for the note. */
export function actionOf(menu: string) {
  if (menu === "voice-tools-disconnect-all") return ["disconnect", "Disconnected"];
  if (menu === "voice-tools-mute-all") return ["mute", "Muted"];
  if (menu === "voice-tools-unmute-all") return ["unmute", "Unmuted"];
  if (menu === "voice-tools-deafen-all") return ["deafen", "Deafened"];
  if (menu === "voice-tools-undeafen-all") return ["undeafen", "Undeafened"];
}

export function bare(id: string) {
  return h.discord_person_id(id);
}

/** A channel's bare id from `discord:<server>:<channel>`. */
export function bareRoom(room: string) {
  return h.rsplit(room, ":").next() ?? room;
}

export class VoiceChatUtilities {
  host = new Host();

  /** What is left to do: (server, person, action, channel). */
  queue: [string, string, string, string | undefined][] = [];
  label = "";
  done = 0;
  failed = 0;
  last_error = "";
  waiting = false;

  moving?: { room: string; target: string; choices: { id: string; name: string }[] };
  sent = 0;

  withMe() {
    const callResult = Request.create("account.me", {}).call();
    if (h.has(callResult, "ok")) {
      const v = callResult.ok;
      return h.map(h.as_str(h.get(v, "id")), (s) => bare(s)) ?? "";
    } else {
      return "";
    }
  }

  /** The room and the people in it, as the sidebar lists them. */
  withPeople(room: string) {
    try {
      const callResult = Request.create("rooms.get", {
        room,
      }).call();
      if (!h.has(callResult, "ok")) return;
      const v = callResult.ok;
      const server = h.requireValue(h.as_str(h.get(v, "server")));
      const me = this.withMe();
      const people = h.collect(
        h.filter_map(h.iter(h.requireValue(h.as_array(h.get(v, "voice")))), (p) => {
          try {
            const id = bare(h.requireValue(h.as_str(p?.id)));
            return [id, id === me || h.as_bool(p?.own) === true];
          } catch (error) {
            return h.propagate(error);
          }
        }),
      );
      return [server, people];
    } catch (error) {
      return h.propagate(error);
    }
  }

  begin(room: string, action: string, label: string, to: string | undefined) {
    const peopleResult = this.withPeople(room);
    if (peopleResult == null) {
      uiLib.toast_icon("Couldn't read who is in that channel", "close");
      return;
    }
    const [server, people] = peopleResult;
    const withMe = this.host.boolean("include_self") || action === "move";
    for (const item of h.items(people)) {
      const [id, own] = item;
      if (own && !withMe) continue;
      h.push_back(this.queue, [h.clone(server), id, action, to]);
    }
    if (this.queue.length === 0) {
      uiLib.toast_icon("There is nobody to do that to", "close");
      return;
    }
    this.label = label;
    this.done = 0;
    this.failed = 0;
    this.sent = 0;
    this.last_error = h.clear(this.last_error);
    this.step();
  }

  /** One batch, then a pause. */
  step() {
    const batch = Math.trunc(Math.max(Math.round(numericSetting(this.host, "wait_after")), 1.0));
    let n = 0;
    while (n < batch) {
      const popFrontResult = h.pop_front(this.queue);
      if (popFrontResult == null) break;
      const server = popFrontResult[0];
      const person = popFrontResult[1];
      const action = popFrontResult[2];
      const to = popFrontResult[3];
      let moderation;
      if (action === "move") {
        moderation = moderateLib.move_to(server, person, to ?? "");
      } else if (action === "disconnect") {
        moderation = moderateLib.disconnect(server, person);
      } else if (action === "mute") {
        moderation = moderateLib.mute(server, person, true);
      } else if (action === "unmute") {
        moderation = moderateLib.mute(server, person, false);
      } else if (action === "deafen") {
        moderation = moderateLib.deafen(server, person, true);
      } else {
        moderation = moderateLib.deafen(server, person, false);
      }
      this.sent += 1;
      const answer = moderation.request().ask(this.host, "mod");
      if (answer != null) {
        this.settle(answer);
      }
      n += 1;
    }
    if (this.queue.length === 0) {
      this.waiting = false;
      this.finishSoon();
    } else {
      this.waiting = true;
      const ms = Math.trunc(Math.max(Math.round(numericSetting(this.host, "wait_seconds") * 1000.0), 500.0));
      h.timers_after(ms, "next");
    }
  }

  settle(answer: Answer) {
    const why = refusal(answer);
    if (why == null) {
      this.done += 1;
    } else {
      this.failed += 1;
      this.last_error = why;
    }
    this.finishSoon();
  }

  finishSoon() {
    if (this.queue.length === 0 && !this.waiting && this.done + this.failed >= this.sent && this.sent > 0) {
      const word = this.label;
      const text =
        this.failed === 0
          ? `${word} ${this.done} ${this.done === 1 ? "person" : "people"}`
          : `${word} ${this.done}, Discord refused ${this.failed}: ${uiLib.clip(this.last_error, 80)}`;
      this.sent = 0;
      if (this.host.boolean("report")) {
        uiLib.toast_icon(text, this.failed === 0 ? "check" : "close");
      }
    }
  }

  mention(room: string) {
    const peopleResult = this.withPeople(room);
    if (peopleResult == null) return;
    const people = peopleResult[1];
    let text = "";
    for (const item of h.items(people)) {
      const [id, own] = item;
      if (!own) {
        text += `<@${id}> `;
      }
    }
    if (text.length === 0) {
      uiLib.toast_icon("There is nobody to mention", "close");
      return;
    }
    let open;
    const callResult = Request.create("rooms.selected", {}).call();
    if (h.has(callResult, "ok")) {
      const v = callResult.ok;
      open = h.as_str(h.get(v, "id"));
    } else {
      open = undefined;
    }
    const nextOpen = open;
    if (nextOpen != null) {
      Request.create("composer.insert", {
        room: nextOpen,
        text,
      }).post();
    }
  }

  moveDialog(room: string) {
    try {
      const peopleResult = this.withPeople(room);
      if (peopleResult == null) return;
      const server = peopleResult[0];
      const callResult = Request.create("rooms.list", {}).call();
      if (!(h.has(callResult, "ok") && Array.isArray(callResult.ok))) return;
      const choices: { id: string; name: string }[] = [];
      for (const candidate of callResult.ok) {
        if (h.get(candidate, "server") !== server || !Array.isArray(h.get(candidate, "voice"))) continue;
        const id = h.as_str(h.get(candidate, "id"));
        const name = h.as_str(h.get(candidate, "name"));
        if (id && id !== room && name) choices.push({ id, name });
      }
      if (choices.length === 0) {
        uiLib.toast_icon("No other voice channel with people in it is listed", "close");
        return;
      }
      const names = choices.map(({ name }) => name);
      uiLib.dialog(
        uiLib.tree([
          uiLib.row([uiLib.title("Move all")]),
          uiLib.row([uiLib.muted("Everyone in this channel, you too, is moved to the channel you pick.")]),
          uiLib.row([uiLib.dropdown("target", "Move to", names, names[0])]),
          uiLib.dialog_buttons(["move_cancel", "Cancel"], ["move_go", "Move all"], "primary"),
        ]),
      );
      this.moving = { room, target: choices[0].id, choices };
    } catch (error) {
      return h.propagate(error);
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
  }

  handleResults(ctx: Batch) {
    for (const item of this.host.absorb(ctx).replies) {
      const answer = item[1];
      this.settle(answer);
    }
  }

  handleTimer(tag: string) {
    if (tag === "next") {
      this.waiting = false;
      if (this.queue.length === 0) {
        this.finishSoon();
      } else {
        this.step();
      }
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      if (action === "voice-tools-mention-all") {
        this.mention(target);
      } else if (action === "voice-tools-move-all") {
        this.moveDialog(target);
      } else {
        const actionOfResult = actionOf(action);
        if (actionOfResult != null) {
          const [what, label] = actionOfResult;
          this.begin(target, what, label, undefined);
        }
      }
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const value = input.value;
      if (id === "target") {
        const moving = this.moving;
        if (!moving) return;
        const choice = moving.choices.find(({ name }) => name === value);
        if (choice) moving.target = choice.id;
      } else if (id === "move_go") {
        uiLib.clear_slot("dialog");
        const moving = this.moving;
        this.moving = undefined;
        if (moving) this.begin(moving.room, "move", "Moved", bareRoom(moving.target));
      } else if (id === "move_cancel") {
        uiLib.clear_slot("dialog");
        this.moving = undefined;
      }
    }
  }
}

const plugin = new VoiceChatUtilities();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
  },
});
