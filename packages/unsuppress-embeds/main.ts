import { register, type Answer, type Batch } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host } from "../../kit/host";
import { suppress_embeds } from "../../kit/message";
import * as uiLib from "../../kit/ui";

export class UnsuppressEmbeds {
  host = new Host();

  run(suppress: boolean, message: string, room: string | undefined) {
    const filterResult = h.filter(room, (room1) => room1.length !== 0);
    if (filterResult == null) {
      uiLib.toast_icon("Couldn't tell which conversation that message is in.", "close");
      return;
    }
    const answer = suppress_embeds(filterResult, message, suppress).ask(
      this.host,
      suppress ? "suppress" : "unsuppress",
    );
    if (answer != null) {
      this.finished(suppress, answer);
    }
  }

  finished(suppress: boolean, answer: Answer) {
    if (h.has(answer, "ok")) {
      if (this.host.boolean("say_done")) {
        if (suppress) {
          uiLib.toast_icon("Embeds hidden", "eye-off");
        } else {
          uiLib.toast_icon("Embeds shown again", "image");
        }
      }
    } else if (h.has(answer, "error")) {
      const message = h.reason(answer);
      const verb = suppress ? "hide" : "show";
      uiLib.toast_icon(`Couldn't ${verb} the embeds: ${message}`, "close");
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
  }

  handleResults(ctx: Batch) {
    for (const item of this.host.absorb(ctx).replies) {
      const [tag, answer] = item;
      const asStrResult = h.as_str(tag);
      if (asStrResult === "suppress") {
        this.finished(true, answer);
      } else if (asStrResult === "unsuppress") {
        this.finished(false, answer);
      }
    }
  }

  handleInput(ctx: Input, input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      if (action === "suppress") {
        this.run(true, target, ctx.room);
      } else if (action === "unsuppress") {
        this.run(false, target, ctx.room);
      }
    }
  }
}

const plugin = new UnsuppressEmbeds();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input, input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
