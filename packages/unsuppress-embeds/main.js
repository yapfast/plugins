import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as messageLib from "../../kit/message";
import * as uiLib from "../../kit/ui";
export class UnsuppressEmbeds {
  host = new hostLib.Host();
  $run(suppress, message, room) {
    let value2 = h.filter(room, (room1) => !h.is_empty(room1));
    if (!(value2 != null)) {
      uiLib.toast_icon("Couldn't tell which conversation that message is in.", "close");
      return;
    }
    let room3 = value2;
    {
      let value4;
      let answer;
      if (
        ((value4 = messageLib.suppress_embeds(room3, message, suppress).$ask(
          this.host,
          (() => {
            if (suppress) {
              return "suppress";
            } else {
              return "unsuppress";
            }
          })(),
        )),
        value4 != null) &&
        ((answer = value4), true)
      ) {
        this.$finished(suppress, answer);
      }
    }
  }
  $finished(suppress, answer) {
    const value5 = answer;
    if (h.has(value5, "ok")) {
      if (this.host.boolean("say_done")) {
        if (suppress) {
          uiLib.toast_icon("Embeds hidden", "eye-off");
        } else {
          uiLib.toast_icon("Embeds shown again", "image");
        }
      }
    } else if (h.has(value5, "error")) {
      let message = value5.error?.message ?? value5.denied?.reason;
      {
        let verb6;
        if (suppress) {
          verb6 = "hide";
        } else {
          verb6 = "show";
        }

        uiLib.toast_icon(`Couldn't ${verb6} the embeds: ${message}`, "close");
      }
    } else {
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    return undefined;
  }
  $answered(ctx) {
    for (const item7 of h.items(this.host.absorb(ctx).replies)) {
      let tag = item7[0];
      let answer = item7[1];
      {
        const value8 = h.as_str(tag);
        if (value8 === "suppress") {
          this.$finished(true, answer);
        } else if (value8 === "unsuppress") {
          this.$finished(false, answer);
        } else {
        }
      }
    }
  }
  $input(ctx, input) {
    let value9;
    let action;
    let target;
    if (
      ((value9 = input), value9?.kind === "menu") &&
      ((action = value9.action), true) &&
      ((target = value9.target), true)
    ) {
      const value10 = h.as_str(action);
      if (value10 === "suppress") {
        this.$run(true, target, ctx.room);
      } else if (value10 === "unsuppress") {
        this.$run(false, target, ctx.room);
      } else {
      }
    }
  }
}
const plugin = new UnsuppressEmbeds();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
