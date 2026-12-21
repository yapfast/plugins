import { register, type Batch, type Event, type Hook, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { showForm } from "../../kit/form";
import { Host, getStored, putStored } from "../../kit/host";
import { migrate } from "../../kit/settings";
import * as uiLib from "../../kit/ui";

export const SECTIONS = [
  ["The switch", ["persist", "per_channel", "auto_disable", "start_on"]],
  ["Looks", ["show_button", "toast"]],
];

/** The draft with `@silent` in front, unless it is there already. */
export function silenced(body: string) {
  const trimmed = body.trimStart();
  const already = h.is_some_and(
    h.strip_prefix(trimmed, "@silent"),
    (rest) => h.is_empty(rest) || h.starts_with(rest, h.is_whitespace),
  );
  if (already || body.trim().length === 0) return;
  return `@silent ${body}`;
}

export class Silent {
  host = new Host();

  /** On everywhere, when not per conversation. */
  on = false;

  /** The conversations it is on in, when per conversation. */
  rooms: string[] = [];
  room = "";

  isOn(room: string) {
    if (this.host.boolean("per_channel")) return h.contains(this.rooms, room);
    return this.on;
  }

  set(room: string, on: boolean) {
    if (this.host.boolean("per_channel")) {
      if (on) {
        h.insert(this.rooms, room);
      } else {
        h.remove(this.rooms, room);
      }
      const rooms = h.clone(this.rooms);
      putStored(this.host, "rooms", rooms);
    } else {
      this.on = on;
      putStored(this.host, "on", on);
    }
    if (this.host.boolean("toast")) {
      uiLib.toast(on ? "Silent sending is on" : "Silent sending is off");
    }
    this.draw();
  }

  draw() {
    if (!this.host.boolean("show_button")) {
      uiLib.clear_slot("composer");
      return;
    }
    const on = this.isOn(this.room);
    let button;
    if (on) {
      button = uiLib.icon_button("toggle", "bell", "Disable Silent Message");
    } else {
      const off = uiLib.icon_button("toggle", "bell-off", "Enable Silent Message");
      off.tone = "danger";
      off.selected = true;
      button = off;
    }
    uiLib.set_slot("composer", uiLib.tree([uiLib.row([button])]));
  }

  activate() {
    this.host.load(manifest);
    showForm(undefined, SECTIONS);
    migrate(this.host, "after_send", "auto_disable", (old: Json) => h.as_str(old) !== "stay");
    const kept = this.host.string("persist") === "restarts" ? getStored(this.host, "on") : undefined;
    this.on = kept ?? this.host.boolean("start_on");
    this.rooms = getStored(this.host, "rooms") ?? [];
    this.draw();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.draw();
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      const room = event.room ?? "";
      if (
        room !== this.room &&
        this.room.length !== 0 &&
        this.host.string("persist") === "none" &&
        !this.host.boolean("per_channel")
      ) {
        this.on = false;
        putStored(this.host, "on", false);
      }
      this.room = room;
      this.draw();
    }
  }

  handleHook(hook: Hook) {
    const filterResult = hook.hook === "message_pre_send" ? hook.subject.draft : undefined;
    if (filterResult == null) return "unchanged";
    const draft = filterResult;
    if (!this.isOn(draft.room)) return "unchanged";
    const silencedResult = silenced(draft.body);
    if (silencedResult == null) return "unchanged";
    const body = silencedResult;
    const nextDraft = Object.assign(h.clone(draft), {
      body,
    });
    if (this.host.boolean("auto_disable")) {
      const room = h.clone(nextDraft.room);
      this.set(room, false);
    }
    return {
      changed: {
        draft: nextDraft,
      },
    };
  }

  handleInput(input: Input) {
    let room;
    if (input.kind === "widget" && input.id === "toggle") {
      const subject = input.subject;
      if (subject.length === 0) {
        room = this.room;
      } else {
        room = subject;
      }
    } else if (input.kind === "keybind" && input.action === "toggle") {
      room = this.room;
    } else {
      return;
    }
    const on = !this.isOn(room);
    this.set(room, on);
  }
}

const plugin = new Silent();
register({
  activate() {
    plugin.activate();
  },

  hook(hook) {
    return plugin.handleHook(hook);
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
