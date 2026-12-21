import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export function key(id) {
  return textLib.discord_id(id) ?? id;
}
export class Hide {
  host = new hostLib.Host();
  ids = undefined;
  $ids() {
    if (this.ids == null) {
      this.ids = hostLib.get(this.host, "ids") ?? [];
    }

    return this.ids;
  }
  $toggle(id) {
    let id1 = key(id);
    let most = h.integer(Math.max(hostLib.integer(this.host, "most"), 50));
    let ids = this.$ids();
    {
      let value2;
      let at;
      if (
        ((value2 = h.position(h.iter(ids), (known) => h.equal(known, id1))), value2 != null) &&
        ((at = value2), true)
      ) {
        h.remove(ids, at);
      } else {
        ids = h.append(ids, id1);
        let over = h.saturating_sub(h.len(ids), most);
        h.drain(ids, h.range(0, over));
      }
    }
    this.$save();
  }
  $save() {
    let ids = h.clone(this.$ids());
    hostLib.put(this.host, "ids", ids);
    indexLib.redecorate();
  }
  $draw() {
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
  $decorate(request) {
    let id = key(request.message);
    if (!h.contains(this.$ids(), id)) {
      return undefined;
    }

    let answer = Object.assign(new indexLib.Decoration(), { hide_media: true });
    if (this.host.boolean("placeholder")) {
      answer.tree = uiLib.tree([
        uiLib.row([uiLib.muted("Media Hidden"), uiLib.link("toggle", "Show Media")]),
      ]);
    }

    return answer.$into_answer();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$ids();
    this.$draw();
    return undefined;
  }
  $answered(ctx) {
    if (this.host.absorb(ctx).touched()) {
      this.$draw();
      indexLib.redecorate();
    }
  }
  $input(_ctx, input) {
    let value3;
    let id;
    let subject;
    if (
      ((value3 = input), value3?.kind === "widget") &&
      ((id = value3.id), true) &&
      ((subject = value3.subject), true) &&
      h.equal(id, "toggle")
    ) {
      this.$toggle(subject);
    }
  }
  $command(_ctx, _command) {
    let count = h.len(this.$ids());
    this.$ids().splice(0);
    this.$save();
    return { notice: { text: `Showing the media of ${count} messages again` } };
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
