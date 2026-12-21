import * as h from "./helpers";
import { Request } from "./request";
import * as uiLib from "./ui";
export const SUGGESTIONS = 512;
export function suggestions(items: Suggestion[]) {
  return Request.create("ui.set_suggestions", {
    items: items.filter((item) => item.usable()).slice(0, SUGGESTIONS),
  });
}
export class PickerOptions {
  gif_pick?: string;
  sticker_pick?: string;
  hide_unavailable?: boolean;
  hide_servers?: string[];
  suggest?: string;
  favourites_first?: boolean;
  gif_tab?: string;
  static SERVERS = 512;
  static create() {
    return new PickerOptions();
  }
  gifPick(pick: string) {
    this.gif_pick = h.enumName(pick);
    return this;
  }
  stickerPick(pick: string) {
    this.sticker_pick = h.enumName(pick);
    return this;
  }
  hideUnavailable(hide: boolean) {
    this.hide_unavailable = hide;
    return this;
  }
  hideServers(servers: string[]) {
    const ids = servers.map((server) => server.trim()).filter((id) => id && id.length <= 128);
    this.hide_servers = ids.length ? ids.slice(0, PickerOptions.SERVERS) : undefined;
    return this;
  }
  withSuggest(suggest: string) {
    this.suggest = h.enumName(suggest);
    return this;
  }
  favouritesFirst(first: boolean) {
    this.favourites_first = first;
    return this;
  }
  gifTabFavourites(favourites: boolean) {
    this.gif_tab = favourites ? "favourites" : "trending";
    return this;
  }
  request() {
    return Request.create("ui.picker_options", this);
  }
  send() {
    return this.request().done();
  }
}
export class Suggestion {
  toJSON() {
    return { name: this.name, insert: this.insert, detail: this.detail || undefined };
  }
  name = "";
  insert = "";
  detail = "";
  static NAME_CHARS = 32;
  static INSERT_CHARS = 2000;
  static DETAIL_CHARS = 64;
  static create(name: string, insert: string) {
    return Object.assign(new Suggestion(), {
      name: name.replace(/[^A-Za-z0-9_+-]/g, "").slice(0, Suggestion.NAME_CHARS),
      insert: Array.from(insert).slice(0, Suggestion.INSERT_CHARS).join(""),
    });
  }
  withDetail(detail: string) {
    this.detail = uiLib.clip(detail.trim(), Suggestion.DETAIL_CHARS);
    return this;
  }
  usable() {
    return this.name.length >= 2 && !!this.insert;
  }
}
