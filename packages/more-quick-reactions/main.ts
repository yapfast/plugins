import { register, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, integerSetting, post } from "../../kit/host";
import * as uiLib from "../../kit/ui";

/** The emoji listed, at most `count` (and never more than the six the slots hold). */
export function emojiList(text: string, count: number) {
  return h.collect(h.split_whitespace(text).take(Math.min(count, 6)));
}

export class Quick {
  host = new Host();
  room = "";

  /** The open conversation: the last one selected (a plugin that starts with one open hears of it first, with `start: true`). */
  openRoom() {
    return this.room;
  }

  emojis() {
    return emojiList(
      this.host.string("emojis"),
      Math.trunc(h.clamp(integerSetting(this.host, "reaction_count"), 0, 6)),
    );
  }

  draw() {
    const all = this.emojis();
    const bar = h.collect(
      h.map(h.enumerate(h.iter(all).take(2)), (item) => {
        const [i, e] = item;
        return uiLib.tip(uiLib.button(`r${i}`, e), "React");
      }),
    );
    const menu = h.collect(
      h.map(h.enumerate(h.skip(h.iter(all), 2)), (item) => {
        const [i, e] = item;
        const row = uiLib.button(`r${i + 2}`, `React ${e}`);
        row.icon = "smile";
        return row;
      }),
    );
    if (this.host.boolean("bar") && bar.length !== 0) {
      uiLib.set_slot("message.actions", uiLib.tree([uiLib.row(bar)]));
    } else {
      uiLib.clear_slot("message.actions");
    }
    if (this.host.boolean("menu") && menu.length !== 0) {
      uiLib.set_slot("menu.message", uiLib.tree(h.map(h.iter(menu), (b) => uiLib.row([b]))));
    } else {
      uiLib.clear_slot("menu.message");
    }
  }

  react(id: string, message: string) {
    const andThenResult = h.and_then(h.strip_prefix(id, "r"), (n) => h.ok(h.parse(n)));
    if (andThenResult == null) return;
    const index = andThenResult;
    const cloneResult = h.clone(h.get(this.emojis(), index));
    if (cloneResult == null) return;
    const emoji = cloneResult;
    const room = this.openRoom();
    if (h.is_empty(room)) return;
    post("messages.react", {
      room,
      message,
      emoji,
      add: true,
    });
  }

  activate() {
    this.host.load(manifest);
    this.draw();
  }

  handleResults(ctx: Batch) {
    if (this.host.absorb(ctx).touched()) {
      this.draw();
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const id = input.id;
      const subject = input.subject;
      this.react(id, subject);
    }
  }
}

const plugin = new Quick();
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
