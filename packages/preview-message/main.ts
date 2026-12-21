import { register, type Answer, type Batch, type Event, type Json, type Reply } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, integerSetting } from "../../kit/host";
import * as uiLib from "../../kit/ui";

/** The preview's tree for `draft`: a title, the draft drawn in a card, its counts under it and, when asked, the text as typed. */
export function preview(draft: string, counts: boolean, limit: number, raw: boolean) {
  let rows = [uiLib.row([uiLib.title("Preview Message")])];
  if (draft.trim().length === 0) {
    rows.push(
      uiLib.row([
        uiLib.empty_state("search", "The draft is empty", "Write something to see how it will look."),
      ]),
    );
  } else {
    rows.push(uiLib.card([uiLib.text(draft)]));
  }
  if (counts) {
    const characters = h.chars(draft).count();
    const messages = Math.max(h.div_ceil(characters, Math.max(limit, 1)), 1);
    const words = h.split_whitespace(draft).count();
    let line = `${characters} characters · ${words} words`;
    if (characters > limit) {
      line += ` · ${messages} messages at ${limit} each`;
      rows.push(uiLib.row([uiLib.muted(line), uiLib.badge("Too long for one message", "warning")]));
    } else {
      rows.push(uiLib.row([uiLib.muted(line)]));
    }
  }
  if (raw && draft.length !== 0) {
    rows = h.extended(rows, uiLib.group("As typed", [uiLib.row([uiLib.code(draft)])]));
  }
  return uiLib.tree(rows);
}

export class Preview {
  host = new Host();
  room = "";

  /** The open conversation: the last one selected (a plugin that starts with one open hears of it first, with `start: true`). */
  openRoom() {
    return this.room;
  }

  askDraft(room: string) {
    const nextRoom = room.length === 0 ? this.openRoom() : room;
    this.room = h.clone(nextRoom);
    this.ask(
      "composer.get_draft",
      {
        room: nextRoom,
      },
      "draft",
    );
  }

  show(draft: string) {
    if (draft.trim().length === 0 && !this.host.boolean("empty")) {
      uiLib.toast("Nothing to preview yet");
      return;
    }
    const tree = preview(
      draft,
      this.host.boolean("counts"),
      Math.trunc(Math.max(integerSetting(this.host, "limit"), 1)),
      this.host.boolean("raw"),
    );
    if (this.host.string("where") === "banner") {
      uiLib.set_slot("banner", tree);
    } else {
      uiLib.dialog(tree);
    }
  }

  ask(method: string, payload: Json | object, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    const entry = [tag, answer] as const;
    if (entry[0] === "draft" && h.has(entry[1], "ok") && typeof entry[1].ok === "string") {
      const draft = entry[1].ok;
      this.show(draft);
    } else if (entry[0] === "draft" && h.has(entry[1], "ok")) {
      this.show("");
    } else {
      const other = entry[1];
      h.log_warn(`the draft: ${h.format(other, "?")}`);
    }
  }

  activate() {
    this.host.load(manifest);
    uiLib.set_slot(
      "composer",
      uiLib.tree([uiLib.row([uiLib.icon_button("preview", "eye", "Preview Message")])]),
    );
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
    }
  }

  handleCommand(): Reply {
    const room = this.room;
    this.askDraft(room);
    return "none";
  }

  handleInput(input: Input) {
    if (input.kind === "widget" && input.slot === "composer" && input.id === "preview") {
      const subject = input.subject;
      this.askDraft(subject);
    } else if (input.kind === "keybind" && input.action === "preview") {
      const room = this.room;
      this.askDraft(room);
    }
  }
}

const plugin = new Preview();
register({
  activate() {
    plugin.activate();
  },

  command(command) {
    return plugin.handleCommand();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
