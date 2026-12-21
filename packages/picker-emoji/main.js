import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };

import * as hostLib from "../../kit/host";
import * as pickerLib from "../../kit/picker";
export function options(hide_unavailable, shown_emojis, favourites_first) {
  let options1 = pickerLib.PickerOptions.new_();
  if (hide_unavailable) {
    options1 = options1.$hide_unavailable(true);
  }

  {
    const value2 = shown_emojis;
    if (value2 === "onlyUnicode") {
      options1 = options1.$suggest("Unicode");
    } else if (value2 === "currentServer") {
      options1 = options1.$suggest("Here");
    } else {
    }
  }
  if (favourites_first) {
    options1 = options1.$favourites_first(true);
  }

  return options1;
}
export class PickerEmoji {
  host = new hostLib.Host();
  $apply() {
    options(
      this.host.boolean("hide_unavailable"),
      this.host.string("shown_emojis"),
      this.host.boolean("favourites_first"),
    ).$send();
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
const plugin = new PickerEmoji();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
