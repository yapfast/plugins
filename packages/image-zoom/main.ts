import { numericSetting, watchSettings } from "../../kit/host";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { MediaOptions } from "../../kit/media";

watchSettings(manifest, (host) => {
  const options = MediaOptions.create();
  if (host.boolean("wheel_zoom")) {
    options
      .viewerZoom(true)
      .invertScroll(!host.boolean("invert_scroll"))
      .zoomSpeed(numericSetting(host, "zoom_speed"))
      .maxZoom(numericSetting(host, "max_zoom"));
  }
  options.send();
});
