import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as uiLib from "../../kit/ui";
export function named(id) {
  let bare = h.strip_prefix(id, "d:") ?? id;
  return `d:${bare}`;
}
export class Hidden {
  messages = [];
  rooms = [];
}
export class Hide {
  host = new hostLib.Host();
  hidden = new Hidden();
  loaded = false;
  $load() {
    if (!this.loaded) {
      this.hidden = hostLib.get(this.host, "hidden") ?? new Hidden();
      this.loaded = true;
    }
  }
  $save() {
    hostLib.put(this.host, "hidden", this.hidden);
    indexLib.redecorate();
  }
  $draw() {
    if (!this.host.boolean("hide_popover_button")) {
      uiLib.set_slot(
        "message.actions",
        uiLib.tree([uiLib.row([uiLib.tip(uiLib.icon_button("hide", "eye-off", "Hide"), "Hide")])]),
      );
    } else {
      uiLib.clear_slot("message.actions");
    }
  }
  $decorate(request) {
    this.$load();
    if (
      h.contains(this.hidden.rooms, request.room) ||
      h.contains(this.hidden.messages, named(request.message))
    ) {
      return Object.assign(new indexLib.Decoration(), { hide: true }).$into_answer();
    }

    return undefined;
  }
  $activate(_ctx, activation) {
    this.host.load(manifest);
    this.host.read_all();
    if (activation.state == null) {
      hostLib.remove(this.host, "hidden");
      this.loaded = true;
    }

    this.$draw();
    return undefined;
  }
  $deactivate(_ctx) {
    return "kept";
  }
  $answered(ctx) {
    if (this.host.absorb(ctx).touched()) {
      this.$draw();
    }
  }
  $input(_ctx, input) {
    this.$load();
    {
      const value1 = input;
      if (
        value1?.kind === "widget" &&
        (() => {
          let id = value1.id;
          let subject = value1.subject;
          return h.equal(id, "hide");
        })()
      ) {
        let id = value1.id;
        let subject = value1.subject;

        h.insert(this.hidden.messages, named(subject));
        this.$save();
      } else if (
        value1?.kind === "menu" &&
        (() => {
          let action = value1.action;
          let target = value1.target;
          return h.equal(action, "hide");
        })()
      ) {
        let action = value1.action;
        let target = value1.target;

        h.insert(this.hidden.messages, named(target));
        this.$save();
      } else if (
        value1?.kind === "menu" &&
        (() => {
          let action = value1.action;
          let target = value1.target;
          return h.equal(action, "hide_room");
        })()
      ) {
        let action = value1.action;
        let target = value1.target;

        h.insert(this.hidden.rooms, target);
        this.$save();
      } else {
      }
    }
  }
  $command(_ctx, command) {
    this.$load();
    if (h.equal(command.name, "unhide")) {
      this.hidden = new Hidden();
      this.$save();
      return { notice: { text: "Everything is shown again." } };
    }

    return {
      notice: {
        text: `Hidden until Yapfast restarts: ${h.len(this.hidden.messages)} messages and ${h.len(this.hidden.rooms)} conversations.`,
      },
    };
  }
}
const plugin = new Hide();
register({
  decorate(request) {
    return plugin.$decorate(h.hydrate(new indexLib.DecorateRequest(), request));
  },
  activate(data) {
    plugin.$activate({}, data);
  },
  deactivate() {
    return { state: plugin.$deactivate({}) };
  },
  input(input) {
    plugin.$input(input, input);
  },
  command(command) {
    return plugin.$command({}, command);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
