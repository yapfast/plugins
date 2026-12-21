import { register, type Answer, type Batch } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host } from "../../kit/host";
import { refusal } from "../../kit/request";
import { set_invites_disabled } from "../../kit/server";
import { server_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

/** A menu target's server: a bare guild, or `discord:<guild>`. */
export function serverOf(target: string) {
  return server_id(target.trim());
}

/** The tag a call is asked under, so its answer says what it was. */
export function tag(pause: boolean) {
  if (pause) return "pause";
  return "resume";
}

/** What a refusal is said as. */
export function failure(pause: boolean, why: string) {
  const verb = pause ? "pause" : "resume";
  return `Couldn't ${verb} the invites: ${why}`;
}

export class PauseInvitesForever {
  host = new Host();

  run(pause: boolean, target: string) {
    const server = serverOf(target);
    if (server.length === 0) {
      uiLib.toast_icon("Couldn't tell which server that is.", "close");
      return;
    }
    const answer = set_invites_disabled(server, pause).ask(this.host, tag(pause));
    if (answer != null) {
      this.finished(pause, answer);
    }
  }

  finished(pause: boolean, answer: Answer) {
    if (
      h.has(answer, "ok") &&
      !h.equal(answer.ok, {
        variant: "Bool",
        data: false,
      })
    ) {
      if (this.host.boolean("say_done")) {
        if (pause) {
          uiLib.toast_icon("Invites paused with no end", "pause");
        } else {
          uiLib.toast_icon("Invites let in again", "play");
        }
      }
    } else {
      const why = h.otherwise(refusal(answer), () => "Discord said no");
      uiLib.toast_icon(failure(pause, why), "close");
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
  }

  handleResults(ctx: Batch) {
    for (const item of this.host.absorb(ctx).replies) {
      const [nextTag, answer] = item;
      const asStrResult = h.as_str(nextTag);
      if (asStrResult === "pause") {
        this.finished(true, answer);
      } else if (asStrResult === "resume") {
        this.finished(false, answer);
      }
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      if (action === "pause") {
        this.run(true, target);
      } else if (action === "resume") {
        this.run(false, target);
      }
    }
  }
}

const plugin = new PauseInvitesForever();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
