import { watchSettings } from "../../kit/host";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { PickerOptions } from "../../kit/picker";

export function options(hideUnavailable: boolean, shownEmojis: string, favouritesFirst: boolean) {
  let picker = PickerOptions.create();
  if (hideUnavailable) {
    picker = picker.hideUnavailable(true);
  }
  if (shownEmojis === "onlyUnicode") {
    picker = picker.withSuggest("Unicode");
  } else if (shownEmojis === "currentServer") {
    picker = picker.withSuggest("Here");
  }
  if (favouritesFirst) {
    picker = picker.favouritesFirst(true);
  }
  return picker;
}

watchSettings(manifest, (host) => {
  options(
    host.boolean("hide_unavailable"),
    host.string("shown_emojis"),
    host.boolean("favourites_first"),
  ).send();
});
