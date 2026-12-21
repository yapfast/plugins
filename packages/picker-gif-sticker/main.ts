import { watchSettings } from "../../kit/host";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { PickerOptions } from "../../kit/picker";

export function options(gifPick: string, stickerPick: string, gifTab: string) {
  let picker = PickerOptions.create();
  if (gifPick === "insert") {
    picker = picker.gifPick("Insert");
  }
  if (stickerPick === "insert") {
    picker = picker.stickerPick("Insert");
  }
  if (gifTab === "favourites") {
    picker = picker.gifTabFavourites(true);
  }
  return picker;
}

watchSettings(manifest, (host) => {
  options(host.string("gif_pick"), host.string("sticker_pick"), host.string("gif_tab")).send();
});
