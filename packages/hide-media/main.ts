import { register, type Batch } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, getStored, integerSetting, putStored } from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import { discord_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

/** A message id as kept: the digits, whatever prefix the surface gave it. */
export function key(id: string) {
  return discord_id(id) ?? id;
}

export class Hide {
  host = new Host();
  ids: string[] | undefined = undefined;

  withIds() {
    if (this.ids == null) {
      this.ids = getStored(this.host, "ids") ?? [];
    }
    return this.ids ?? [];
  }

  toggle(id: string) {
    const nextId = key(id);
    const most = Math.trunc(Math.max(integerSetting(this.host, "most"), 50));
    let ids = this.withIds();
    const at = h.position(h.iter(ids), (known) => known === nextId);
    if (at != null) {
      h.remove(ids, at);
    } else {
      ids.push(nextId);
      const over = h.saturating_sub(ids.length, most);
      h.drain(ids, h.range(0, over));
    }
    this.save();
  }

  save() {
    const ids = h.clone(this.withIds());
    putStored(this.host, "ids", ids);
    redecorate();
  }

  draw() {
    if (this.host.boolean("button")) {
      uiLib.set_slot(
        "message.actions",
        uiLib.tree([
          uiLib.row([
            uiLib.tip(
              uiLib.icon_button("toggle", "image", "Hide media / show media"),
              "Hide media / show media",
            ),
          ]),
        ]),
      );
    } else {
      uiLib.clear_slot("message.actions");
    }
  }

  decorate(request: DecorateRequest) {
    const id = key(request.message);
    if (!h.contains(this.withIds(), id)) return;
    const answer = Object.assign(new Decoration(), {
      hide_media: true,
    });
    if (this.host.boolean("placeholder")) {
      answer.tree = uiLib.tree([
        uiLib.row([uiLib.muted("Media Hidden"), uiLib.link("toggle", "Show Media")]),
      ]);
    }
    return answer.intoAnswer();
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.withIds();
    this.draw();
  }

  handleResults(ctx: Batch) {
    if (this.host.absorb(ctx).touched()) {
      this.draw();
      redecorate();
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const id = input.id;
      const subject = input.subject;
      if (id === "toggle") {
        this.toggle(subject);
      }
    }
  }

  handleCommand() {
    const count = this.withIds().length;
    this.withIds().splice(0);
    this.save();
    return {
      notice: {
        text: `Showing the media of ${count} messages again`,
      },
    };
  }
}

const plugin = new Hide();
register({
  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
  },

  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  command(command) {
    return plugin.handleCommand();
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
