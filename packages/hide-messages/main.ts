import { register, type Activation, type Batch, type Command } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, getStored, putStored, removeStored } from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import * as uiLib from "../../kit/ui";

/** The message as Yapfast names it everywhere: `d:<id>`. */
export function named(id: string) {
  const bare = h.strip_prefix(id, "d:") ?? id;
  return `d:${bare}`;
}

export class Hidden {
  messages: string[] = [];
  rooms: string[] = [];
}

export class Hide {
  host = new Host();
  hidden = new Hidden();
  loaded = false;

  load() {
    if (!this.loaded) {
      this.hidden = getStored(this.host, "hidden") ?? new Hidden();
      this.loaded = true;
    }
  }

  save() {
    putStored(this.host, "hidden", this.hidden);
    redecorate();
  }

  draw() {
    if (!this.host.boolean("hide_popover_button")) {
      uiLib.set_slot(
        "message.actions",
        uiLib.tree([uiLib.row([uiLib.tip(uiLib.icon_button("hide", "eye-off", "Hide"), "Hide")])]),
      );
    } else {
      uiLib.clear_slot("message.actions");
    }
  }

  decorate(request: DecorateRequest) {
    this.load();
    if (
      h.contains(this.hidden.rooms, request.room) ||
      h.contains(this.hidden.messages, named(request.message))
    )
      return Object.assign(new Decoration(), {
        hide: true,
      }).intoAnswer();
  }

  activate(activation: Activation) {
    this.host.load(manifest);
    this.host.read_all();
    if (activation.state == null) {
      removeStored(this.host, "hidden");
      this.loaded = true;
    }
    this.draw();
  }

  deactivate() {
    return "kept";
  }

  handleResults(ctx: Batch) {
    if (this.host.absorb(ctx).touched()) {
      this.draw();
    }
  }

  handleInput(input: Input) {
    this.load();
    if (input.kind === "widget" && input.id === "hide") {
      const subject = input.subject;
      h.insert(this.hidden.messages, named(subject));
      this.save();
    } else if (input.kind === "menu" && input.action === "hide") {
      const target = input.target;
      h.insert(this.hidden.messages, named(target));
      this.save();
    } else if (input.kind === "menu" && input.action === "hide_room") {
      const target = input.target;
      h.insert(this.hidden.rooms, target);
      this.save();
    }
  }

  handleCommand(command: Command) {
    this.load();
    if (command.name === "unhide") {
      this.hidden = new Hidden();
      this.save();
      return {
        notice: {
          text: "Everything is shown again.",
        },
      };
    }
    return {
      notice: {
        text: `Hidden until Yapfast restarts: ${this.hidden.messages.length} messages and ${this.hidden.rooms.length} conversations.`,
      },
    };
  }
}

const plugin = new Hide();
register({
  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
  },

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

  command(command) {
    return plugin.handleCommand(command);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
