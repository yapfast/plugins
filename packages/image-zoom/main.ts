import { numericSetting, watchSettings } from "../../kit/host";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { MediaOptions } from "../../kit/media";

export function options(wheel: boolean, invert: boolean, speed: number, most: number) {
  if (!wheel) return MediaOptions.create();
  return MediaOptions.create().viewerZoom(true).invertScroll(!invert).zoomSpeed(speed).maxZoom(most);
}

watchSettings(manifest, (host) => {
  options(
    host.boolean("wheel_zoom"),
    host.boolean("invert_scroll"),
    numericSetting(host, "zoom_speed"),
    numericSetting(host, "max_zoom"),
  ).send();
});
