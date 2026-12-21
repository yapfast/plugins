import * as h from "./helpers";
import { Request } from "./request";
import * as uiLib from "./ui";
export const SUGGESTIONS = 512;
export function suggestions(items) {
  let items1 = h.collect(h.filter(h.iter(items), (item) => item.usable()).take(SUGGESTIONS));
  return Request.create("ui.set_suggestions", { items: items1 });
}
export class PickerOptions {
  toJSON() {
    const result = { ...this };
    if (this.gif_pick == null) delete result.gif_pick;
    if (this.sticker_pick == null) delete result.sticker_pick;
    if (this.hide_unavailable == null) delete result.hide_unavailable;
    if (h.is_empty(this.hide_servers)) delete result.hide_servers;
    if (this.suggest == null) delete result.suggest;
    if (this.favourites_first == null) delete result.favourites_first;
    if (this.gif_tab == null) delete result.gif_tab;
    return result;
  }
  gif_pick = undefined;
  sticker_pick = undefined;
  hide_unavailable = undefined;
  hide_servers = [];
  suggest = undefined;
  favourites_first = undefined;
  gif_tab = undefined;
  static SERVERS = 512;
  static create() {
    return new PickerOptions();
  }
  gifPick(pick) {
    this.gif_pick = h.enumName(pick);
    return this;
  }
  stickerPick(pick) {
    this.sticker_pick = h.enumName(pick);
    return this;
  }
  hideUnavailable(hide) {
    this.hide_unavailable = hide;
    return this;
  }
  hideServers(servers) {
    this.hide_servers = h.collect(
      h
        .filter(
          h.map(h.iter(servers), (server) => server.trim()),
          (server) => !h.is_empty(server) && h.len(server) <= 128,
        )
        .take(PickerOptions.SERVERS),
    );
    return this;
  }
  withSuggest(suggest) {
    this.suggest = h.enumName(suggest);
    return this;
  }
  favouritesFirst(first) {
    this.favourites_first = first;
    return this;
  }
  gifTabFavourites(favourites) {
    this.gif_tab = (() => {
      if (favourites) {
        return "favourites";
      } else {
        return "trending";
      }
    })();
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
    const result = { ...this };
    if (h.is_empty(this.detail)) delete result.detail;
    return result;
  }
  name = "";
  insert = "";
  detail = "";
  static NAME_CHARS = 32;
  static INSERT_CHARS = 2000;
  static DETAIL_CHARS = 64;
  static create(name, insert) {
    let name2 = h.joinText(
      h
        .filter(
          h.chars(h.trim_matches(name.trim(), ":")),
          (c) => h.is_ascii_alphanumeric(c) || h.contains("_+-", c),
        )
        .take(Suggestion.NAME_CHARS),
    );
    return Object.assign(new Suggestion(), {
      name: name2,
      insert: h.joinText(h.chars(insert).take(Suggestion.INSERT_CHARS)),
      detail: "",
    });
  }
  withDetail(detail) {
    this.detail = uiLib.clip(detail.trim(), Suggestion.DETAIL_CHARS);
    return this;
  }
  usable() {
    return h.chars(this.name).count() >= 2 && !h.is_empty(this.insert);
  }
}
export class ExpressionPick {
  kind = "";
  id = "";
  name = "";
  url = undefined;
  inserted = false;
  static read(payload) {
    return h.filter(h.ok(h.clone(payload)), (pick) => !h.is_empty(pick.kind));
  }
  isEmoji() {
    return h.equal(this.kind, "emoji");
  }
  isSticker() {
    return h.equal(this.kind, "sticker");
  }
  isGif() {
    return h.equal(this.kind, "gif");
  }
  emojiId() {
    return h.filter(
      this.isEmoji()
        ? (() =>
            h.map(h.rsplit_once(this.id, ":"), (arg3) => {
              let id = arg3[1];
              return id;
            }))()
        : undefined,
      (id) => !h.is_empty(id),
    );
  }
}
export class Pick {
  withName() {
    const value4 = this;
    if (value4 === "Send") {
      return "send";
    } else if (value4 === "Insert") {
      return "insert";
    }
  }
}
export class Suggest {
  withName() {
    const value5 = this;
    if (value5 === "All") {
      return "all";
    } else if (value5 === "Unicode") {
      return "unicode";
    } else if (value5 === "Here") {
      return "here";
    }
  }
  static parse(word) {
    const value6 = h.as_str(word.trim().toLowerCase());
    if (value6 === "all") {
      return "All";
    } else if (value6 === "unicode") {
      return "Unicode";
    } else if (value6 === "here") {
      return "Here";
    } else {
      return undefined;
    }
  }
}
