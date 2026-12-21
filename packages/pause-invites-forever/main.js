import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as requestLib from "../../kit/request";
import * as serverLib from "../../kit/server";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export function server_of(target) {
  return textLib.server_id(target.trim());
}
export function tag(pause) {
  if (pause) {
    return "pause";
  } else {
    return "resume";
  }
}
export function failure(pause, why) {
  let verb1;
  if (pause) {
    verb1 = "pause";
  } else {
    verb1 = "resume";
  }

  return `Couldn't ${verb1} the invites: ${why}`;
}
export class PauseInvitesForever {
  host = new hostLib.Host();
  $run(pause, target) {
    let server = server_of(target);
    if (h.is_empty(server)) {
      uiLib.toast_icon("Couldn't tell which server that is.", "close");
      return;
    }

    {
      let answer = serverLib.set_invites_disabled(server, pause).$ask(this.host, tag(pause));
      if (answer != null) {
        this.$finished(pause, answer);
      }
    }
  }
  $finished(pause, answer) {
    const value3 = answer;
    if (
      h.has(value3, "ok") &&
      (() => {
        let value = value3.ok;
        return !h.equal(value, { variant: "Bool", data: false });
      })()
    ) {
      let value = value3.ok;

      if (this.host.boolean("say_done")) {
        if (pause) {
          uiLib.toast_icon("Invites paused with no end", "pause");
        } else {
          uiLib.toast_icon("Invites let in again", "play");
        }
      }
    } else {
      let other = value3;
      {
        let why = h.otherwise(requestLib.refusal(other), () => "Discord said no");
        uiLib.toast_icon(failure(pause, why), "close");
      }
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    return undefined;
  }
  $answered(ctx) {
    for (const item4 of h.items(this.host.absorb(ctx).replies)) {
      let tag5 = item4[0];
      let answer = item4[1];
      {
        const value6 = h.as_str(tag5);
        if (value6 === "pause") {
          this.$finished(true, answer);
        } else if (value6 === "resume") {
          this.$finished(false, answer);
        } else {
        }
      }
    }
  }
  $input(_ctx, input) {
    let value7;
    let action;
    let target;
    if (
      ((value7 = input), value7?.kind === "menu") &&
      ((action = value7.action), true) &&
      ((target = value7.target), true)
    ) {
      const value8 = h.as_str(action);
      if (value8 === "pause") {
        this.$run(true, target);
      } else if (value8 === "resume") {
        this.$run(false, target);
      } else {
      }
    }
  }
}
const plugin = new PauseInvitesForever();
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
