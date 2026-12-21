import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export class AlwaysTrust {
  host = new hostLib.Host();
  $apply() {
    let ask1;
    if (this.host.boolean("domain")) {
      ask1 = false;
    } else {
      ask1 = undefined;
    }

    {
      let value2;
      let error;
      if (((value2 = uiLib.link_options(ask1)), h.failed(value2)) && ((error = value2.failure), true)) {
        h.log_warn(`link options not set: ${error}`);
      }
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$apply();
    return undefined;
  }
  $answered(ctx) {
    if (this.host.absorb(ctx).touched()) {
      this.$apply();
    }
  }
}
const plugin = new AlwaysTrust();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
