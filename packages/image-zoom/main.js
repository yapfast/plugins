import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };

import * as hostLib from "../../kit/host";
import * as mediaLib from "../../kit/media";
export function options(wheel, invert, speed, most) {
  if (!wheel) {
    return mediaLib.MediaOptions.new_();
  }

  return mediaLib.MediaOptions.new_()
    .$viewer_zoom(true)
    .$invert_scroll(!invert)
    .$zoom_speed(speed)
    .$max_zoom(most);
}
export class ImageZoom {
  host = new hostLib.Host();
  $apply() {
    options(
      this.host.boolean("wheel_zoom"),
      this.host.boolean("invert_scroll"),
      hostLib.number(this.host, "zoom_speed"),
      hostLib.number(this.host, "max_zoom"),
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
const plugin = new ImageZoom();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
