import { call, type PickerOptions } from "@yapfast/sdk";
import { watchSettings } from "../../kit/host";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };

watchSettings(manifest, (host) => {
  const options: PickerOptions = {};
  const mode = host.string("shown_emojis");
  if (host.boolean("hide_unavailable")) options.hide_unavailable = true;
  if (host.boolean("favourites_first")) options.favourites_first = true;
  if (mode === "onlyUnicode") options.suggest = "unicode";
  if (mode === "currentServer") options.suggest = "here";
  call("ui.picker_options", options);
});
