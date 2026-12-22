import { call, type PickerOptions } from "@yapfast/sdk";
import { watchSettings } from "../../kit/host";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };

watchSettings(manifest, (host) => {
  const options: PickerOptions = {};
  if (host.string("gif_pick") === "insert") options.gif_pick = "insert";
  if (host.string("sticker_pick") === "insert") options.sticker_pick = "insert";
  if (host.string("gif_tab") === "favourites") options.gif_tab = "favourites";
  call("ui.picker_options", options);
});
