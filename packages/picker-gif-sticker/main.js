import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as pickerLib from "../../kit/picker";
export function options(gif_pick, sticker_pick, gif_tab) {
  let options1 = pickerLib.PickerOptions.new_();
  if (h.equal(gif_pick, "insert")) {
    options1 = options1.$gif_pick("Insert");
  }

  if (h.equal(sticker_pick, "insert")) {
    options1 = options1.$sticker_pick("Insert");
  }

  if (h.equal(gif_tab, "favourites")) {
    options1 = options1.$gif_tab_favourites(true);
  }

  return options1;
}
export class PickerGifSticker {
  host = new hostLib.Host();
  $apply() {
    options(
      this.host.string("gif_pick"),
      this.host.string("sticker_pick"),
      this.host.string("gif_tab"),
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
const plugin = new PickerGifSticker();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
