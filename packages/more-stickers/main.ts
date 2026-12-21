import { register, type Answer, type Batch, type Cell, type Json, type Row } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import {
  Host,
  appNowMs,
  getStored,
  httpBodyText,
  integerSetting,
  post,
  putStored,
  removeStored,
} from "../../kit/host";
import * as packsLib from "./packs";
import * as uiLib from "../../kit/ui";

export const PER_PAGE = 40;
export const MOST_PACKS = 24;
export const GESTURE_MS = 4_500;
export const MOST_SAVED = 740 << 10;

/** A file name for a sticker: its title, or its id, and the picture's kind. */
export function fileName(sticker: any, url: string) {
  const base = h.is_empty(sticker.title.trim()) ? h.clone(sticker.id) : h.clone(sticker.title);
  const nextBase = h.joinText(
    h
      .map(h.chars(base), (c) => {
        if (h.is_alphanumeric(c) || c === "-" || c === "_") return c;
        return "_";
      })
      .take(60),
  );
  const ext = h.otherwise(
    h.filter(
      h.map(
        h.and_then(h.split(url, ["?", ";", "#"]).next(), (path) => h.rsplit_once(path, ".")),
        (item) => {
          const ext = item[1];
          return ext.toLowerCase();
        },
      ),
      (ext) =>
        (() => {
          const asStrResult = h.as_str(ext);
          return (
            asStrResult === "png" ||
            asStrResult === "gif" ||
            asStrResult === "jpg" ||
            asStrResult === "jpeg" ||
            asStrResult === "webp"
          );
        })(),
    ),
    () => "png",
  );
  return `${nextBase.length === 0 ? "sticker" : nextBase}.${ext}`;
}

/** The stickers a search finds: its words in a sticker's title or its pack's. */
export function search(packs: any[], query: string) {
  const nextQuery = query.trim().toLowerCase();
  if (nextQuery.length === 0) return [];
  return h.collect(
    h
      .flat_map(h.iter(packs), (pack) => {
        const packHit = h.contains(pack.title.toLowerCase(), nextQuery);
        return h.filter(
          h.iter(pack.stickers),
          (sticker) => packHit || h.contains(sticker.title.toLowerCase(), nextQuery),
        );
      })
      .take(200),
  );
}

/** A rail tile's name on one line: cut to `most` characters, its spaces unbreakable so it never wraps to a second line (the tooltip has it all). */
export function oneLine(text: string, most: number) {
  if (h.chars(text).count() <= most) return h.replace(text, " ", "\u{a0}");
  const cut = h.joinText(h.chars(text).take(h.saturating_sub(most, 1)));
  return h.replace(`${cut.trimEnd()}…`, " ", "\u{a0}");
}

/** A storage key for a pack. */
export function packKey(id: string) {
  const safe = h.joinText(
    h.map(h.chars(id), (c) => {
      if (h.is_ascii_alphanumeric(c) || c === "-" || c === "_") return c;
      return "_";
    }),
  );
  return `pack.${safe}`;
}

export function packsFile(sticker: any, url: string) {
  return fileName(sticker, url);
}

export class Adding {
  line: any = undefined;
  meta: Json | undefined = undefined;
}

export class Sending {
  room = "";
  name = "";
  file: Json | undefined = undefined;
  body: number | undefined = undefined;
}

export class More {
  host = new Host();
  packs: any[] = [];
  recent: any[] = [];
  favourites: any[] = [];
  view: any = undefined;
  query = "";
  searching = false;
  page = 0;
  star_mode = false;
  status = "";
  page_open = false;
  link = "";

  /** The HTML pasted in "Add from HTML". */
  html = "";
  page_status = "";
  adding: Adding | undefined = undefined;
  reading: [number, number[]] | undefined = undefined;
  sending: Sending | undefined = undefined;
  asked_at = 0;

  ask(method: string, payload: Json | object, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  load() {
    const ids = getStored(this.host, "packs") ?? [];
    this.packs = h.collect(h.filter_map(h.iter(ids), (id) => getStored(this.host, packKey(id))));
    this.recent = getStored(this.host, "recent") ?? [];
    this.favourites = getStored(this.host, "favourites") ?? [];
    this.view =
      this.recent.length === 0 && this.packs.length !== 0
        ? {
            variant: "Pack",
            data: 0,
          }
        : "Recent";
  }

  keepPacks() {
    const ids = this.packs.map((pack) => h.clone(pack.id));
    putStored(this.host, "packs", ids);
  }

  addPack(pack: any) {
    const key = packKey(pack.id);
    putStored(this.host, key, pack);
    const at = h.position(h.iter(this.packs), (known) => h.equal(known.id, pack.id));
    if (at != null) {
      this.packs[at] = pack;
    } else {
      this.packs = h.append(this.packs, pack);
    }
    this.keepPacks();
  }

  removePack(index: number) {
    if (index >= this.packs.length) return;
    const pack = h.remove(this.packs, index);
    removeStored(this.host, packKey(pack.id));
    h.retain(this.recent, (sticker) => !h.equal(sticker.pack, pack.id));
    const recent = h.clone(this.recent);
    putStored(this.host, "recent", recent);
    this.keepPacks();
    this.view = "Recent";
    this.page = 0;
  }

  /** The stickers the tab shows now. */
  withShown() {
    if (this.searching) {
      const found = search(this.packs, this.query);
      return [`Stickers matching “${this.query.trim()}”`, h.collect(h.clone(h.iter(found)))];
    }
    const entry = h.clone(this.view) ?? "Recent";
    if (entry === "Recent") return ["Recently used", h.clone(this.recent)];
    if (entry === "Favourites") return ["Favourites", h.clone(this.favourites)];
    if (typeof entry !== "string" && entry?.variant === "Pack") {
      const index = entry.data;
      const pack = h.get(this.packs, index);
      if (pack != null) {
        return [
          h.is_empty(pack.author) ? h.clone(pack.title) : `${pack.title} · ${pack.author}`,
          h.clone(pack.stickers),
        ];
      }
    }
    return ["Recently used", h.clone(this.recent)];
  }

  drawTab() {
    let rows = [
      uiLib.row([
        uiLib.input("q", "Search stickers", this.query),
        uiLib.tip(
          uiLib.toggle("star", "Pick favourites", this.star_mode),
          "While on, a click stars a sticker or takes its star away instead of sending it",
        ),
      ]),
    ];
    const view = h.clone(this.view) ?? "Recent";
    let nav = [
      {
        kind: "tile",
        id: "view.recent",
        text: "Recent",
        icon: "clock",
        width: 64,
        height: 48,
        selected: view === "Recent" && !this.searching,
      },
      {
        kind: "tile",
        id: "view.favs",
        text: "Starred",
        icon: "star",
        width: 64,
        height: 48,
        tooltip: "Favourites",
        selected: view === "Favourites" && !this.searching,
      },
    ];
    for (const item of h.items(h.enumerate(h.iter(this.packs)).take(MOST_PACKS))) {
      const [index, pack] = item;
      const tile: Cell = {
        kind: "tile",
        id: `view.p${index}`,
        text: oneLine(pack.title, 6),
        width: 64,
        height: 48,
        tooltip: uiLib.clip(pack.title, 200),
      };
      if (packsLib.reachable(pack.logo)) {
        tile.src = pack.logo;
      }
      if (
        h.equal(view, {
          variant: "Pack",
          data: index,
        }) &&
        !this.searching
      ) {
        tile.selected = true;
      }
      nav = h.append(nav, tile);
    }
    rows = h.append(rows, uiLib.row([uiLib.grid(8, nav)]));
    if (this.status.length !== 0) {
      rows = h.append(rows, uiLib.row([uiLib.muted(this.status)]));
    }
    const shownResult = this.withShown();
    const [title, stickers] = shownResult;
    rows = h.append(rows, uiLib.row([uiLib.caption(title)]));
    if (this.packs.length === 0) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.empty_state(
            "sticker",
            "No packs yet",
            "Add LINE sticker and emoji packs by their store link on this plugin's settings page.",
          ),
        ]),
      );
    } else if (h.is_empty(stickers)) {
      const result = (() => {
        if (this.searching) return ["search", "No stickers match", "Try other words."];
        if (view === "Favourites")
          return ["star", "No favourites yet", "Turn on Pick favourites and click stickers to star them."];
        return ["history", "No recent stickers", "Stickers you send show here."];
      })();
      const icon = result[0];
      const what = result[1];
      const how = result[2];
      rows = h.append(rows, uiLib.row([uiLib.empty_state(icon, what, how)]));
    }
    const pages = Math.max(h.div_ceil(h.len(stickers), PER_PAGE), 1);
    const page = Math.min(this.page, pages - 1);
    const columns = Math.trunc(h.clamp(integerSetting(this.host, "columns"), 2, 8));
    const cells = h.collect(
      h.map(h.skip(h.enumerate(h.iter(stickers)), page * PER_PAGE).take(PER_PAGE), (item) => {
        const [index, sticker] = item;
        const starred = this.favourites.some(
          (fav) => h.equal(fav.id, sticker.id) && h.equal(fav.pack, sticker.pack),
        );
        const named =
          h.is_empty(sticker.title.trim()) || /^[0-9]*$/.test(sticker.title)
            ? h.map_or_else(
                this.packs.find((pack) => h.equal(pack.id, sticker.pack)),
                () => "Sticker",
                (pack) => h.clone(pack.title),
              )
            : h.clone(sticker.title);
        const tile: Cell = {
          kind: "tile",
          id: `s.${index}`,
          text: uiLib.clip(named, 12),
          width: 72,
          tooltip: uiLib.clip(`${starred ? "⭐ " : ""}${named}`, 200),
        };
        if (packsLib.reachable(sticker.image)) {
          tile.src = packsLib.small(sticker.image);
        }
        if (this.star_mode && starred) {
          tile.selected = true;
        }
        return tile;
      }),
    );
    if (cells.length !== 0) {
      rows = h.append(rows, uiLib.row([uiLib.grid(columns, cells)]));
    }
    if (pages > 1) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.small(uiLib.secondary("page.prev", "Back")),
          uiLib.muted(`Page ${page + 1} of ${pages}`),
          uiLib.small(uiLib.secondary("page.next", "More")),
        ]),
      );
    }
    uiLib.set_slot("picker.tab", uiLib.tree(rows));
  }

  drawPage() {
    if (!this.page_open) return;
    const tab = (label: string, rows: Row[]) => ({
      label,
      rows,
    });
    const addUrl = [
      uiLib.row([uiLib.heading("Add sticker pack from URL")]),
      uiLib.row([uiLib.muted("Currently LINE stickers/emojis supported only.")]),
      uiLib.row([
        uiLib.input("link", "Sticker Pack URL", this.link),
        uiLib.small(uiLib.primary("add", "Insert")),
      ]),
    ];
    const addHtml = [
      uiLib.row([uiLib.heading("Add sticker pack from HTML")]),
      uiLib.row([
        uiLib.muted(
          "When encountering errors while adding a sticker pack, you can try to add it using the HTML source code of the sticker pack page. This applies to stickers which are region locked / OS locked / etc.",
        ),
      ]),
      uiLib.row([
        uiLib.textarea("html", "Paste HTML here", this.html),
        uiLib.small(uiLib.primary("add.html", "Insert from HTML")),
      ]),
    ];
    const addFile = [
      uiLib.row([uiLib.heading("Add sticker pack from file")]),
      uiLib.row([
        uiLib.muted(
          "MoreStickers' .stickerpack and .stickerpacks files, such as MoreStickersConverter's Telegram packs.",
        ),
      ]),
      uiLib.row([uiLib.small(uiLib.primary("import", "Open sticker pack file"))]),
    ];
    const misc = [
      uiLib.row([uiLib.heading("Misc tools")]),
      uiLib.row([uiLib.small(uiLib.primary("export", "Export sticker packs"))]),
    ];
    let rows = uiLib.group("Stickers", [uiLib.row([uiLib.settings_form([])])]);
    rows = h.extended(
      rows,
      uiLib.group("Packs", [
        uiLib.row([
          {
            kind: "tabs",
            id: "packs.tab",
            tabs: [
              tab("Add from URL", addUrl),
              tab("Add from HTML", addHtml),
              tab("Add from File", addFile),
              tab("Misc", misc),
            ],
          },
        ]),
      ]),
    );
    if (this.page_status.length !== 0) {
      rows = h.append(rows, uiLib.row([uiLib.muted(this.page_status)]));
    }
    rows = h.append(rows, uiLib.row([uiLib.caption("Stickers management")]));
    if (this.packs.length === 0) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.empty_state(
            "sticker",
            "No sticker packs yet",
            "Add one from a LINE store link, its page's HTML or a file above.",
          ),
        ]),
      );
    } else {
      const tiles = h.collect(
        h.map(h.enumerate(h.iter(this.packs)), (item) => {
          const [index, pack] = item;
          const tile: Cell = {
            kind: "tile",
            text: uiLib.clip(pack.title, 24),
            width: 96,
            tooltip: `${h.len(pack.stickers)} stickers${h.is_empty(pack.author) ? "" : ` · ${pack.author}`}`,
          };
          if (packsLib.reachable(pack.logo)) {
            tile.src = pack.logo;
          }
          return uiLib.grid(1, [tile, uiLib.small(uiLib.ghost(`remove.${index}`, "Remove"))]);
        }),
      );
      rows = h.append(rows, uiLib.row([uiLib.grid(6, tiles)]));
    }
    const tree = uiLib.tree(rows);
    uiLib.set_slot("settings.page", tree);
  }

  redraw() {
    this.drawTab();
    this.drawPage();
  }

  startAdd() {
    const linePackResult = packsLib.linePack(this.link);
    if (linePackResult == null) {
      this.page_status = "That isn't a LINE store link of a sticker or emoji pack.";
      return this.drawPage();
    }
    const line = linePackResult;
    this.page_status = "Reading the pack from LINE…";
    this.adding = Object.assign(new Adding(), {
      line: h.clone(line),
      meta: undefined,
    });
    this.drawPage();
    this.ask("http.fetch", h.http_HttpRequest_get(packsLib.metaUrl(line)), "meta");
  }

  added(pack: any) {
    const title = h.clone(pack.title);
    const count = h.len(pack.stickers);
    const index = h.position(h.iter(this.packs), (known) => h.equal(known.id, pack.id));
    this.addPack(pack);
    this.page_status = `Added ${title}, ${count} stickers.`;
    this.link = h.clear(this.link);
    this.adding = undefined;
    this.view = {
      variant: "Pack",
      data: index ?? this.packs.length - 1,
    };
    this.searching = false;
    this.page = 0;
    uiLib.toast("Sticker Pack added");
    this.redraw();
  }

  pick(index: number, room: string) {
    const shownResult = this.withShown();
    if (!shownResult) return;
    const stickers = shownResult[1];
    const cloneResult = h.clone(h.get(stickers, index));
    if (cloneResult == null) return;
    const sticker = cloneResult;
    if (this.star_mode) {
      const at = h.position(
        h.iter(this.favourites),
        (fav) => h.equal(fav.id, sticker.id) && h.equal(fav.pack, sticker.pack),
      );
      if (at != null) {
        h.remove(this.favourites, at);
      } else {
        this.favourites = h.append(this.favourites, sticker);
      }
      const favourites = h.clone(this.favourites);
      putStored(this.host, "favourites", favourites);
      return this.drawTab();
    }
    const most = Math.trunc(h.clamp(integerSetting(this.host, "recent"), 0, 48));
    h.retain(this.recent, (known) => !(h.equal(known.id, sticker.id) && h.equal(known.pack, sticker.pack)));
    h.insert(this.recent, 0, h.clone(sticker));
    h.truncate(this.recent, most);
    const recent = h.clone(this.recent);
    putStored(this.host, "recent", recent);
    const url =
      this.host.boolean("animated") && !h.is_empty(sticker.anim)
        ? h.clone(sticker.anim)
        : h.clone(sticker.image);
    const nextUrl = this.host.string("size") === "small" ? packsLib.small(url) : url;
    let how = this.host.string("when_picked");
    if (how === "send" && !packsLib.reachable(nextUrl)) {
      this.status = "That sticker's picture is on a site this plugin doesn't reach, so its link was sent.";
      how = "link";
    }
    const asStrResult = how;
    if (asStrResult === "insert") {
      post("composer.insert", {
        room,
        text: `${nextUrl} `,
      });
    } else if (asStrResult === "link") {
      post("messages.send", {
        room,
        body: nextUrl,
      });
    } else {
      this.asked_at = appNowMs();
      this.status = `Sending ${sticker.title}…`;
      this.sending = Object.assign(new Sending(), {
        room,
        name: packsFile(sticker, nextUrl),
        file: undefined,
        body: undefined,
      });
      this.ask("http.fetch", h.http_HttpRequest_get(nextUrl), "sticker");
    }
    this.drawTab();
  }

  sendNow() {
    const nextSending = this.sending;
    if (nextSending == null) return;
    const cloneResult = h.clone(nextSending.file);
    if (cloneResult == null) return;
    const file = cloneResult;
    const payload = {
      room: nextSending.room,
      body: "",
      attachments: [file],
    };
    this.ask("messages.attach", payload, "attached");
  }

  handleReply(tag: string, answer: Answer) {
    if (tag === "meta") {
      const cloneResult = h.clone(this.adding);
      if (cloneResult == null) return;
      const adding = cloneResult;
      let meta;
      const bodyTextResult = httpBodyText(answer);
      if (!h.failed(bodyTextResult) && bodyTextResult[0] === 200) {
        const text = bodyTextResult[1];
        meta = h.ok(h.json(text));
      } else if (!h.failed(bodyTextResult) && (bodyTextResult[0] === 404 || bodyTextResult[0] === 403)) {
        this.page_status = "LINE has no pack at that link (or it isn't sold in any region).";
        this.adding = undefined;
        return this.drawPage();
      } else if (!h.failed(bodyTextResult)) {
        const status = bodyTextResult[0];
        this.page_status = `LINE answered ${status}.`;
        this.adding = undefined;
        return this.drawPage();
      } else if (h.failed(bodyTextResult)) {
        const why = bodyTextResult.failure;
        this.page_status = `Couldn't reach LINE: ${why}`;
        this.adding = undefined;
        return this.drawPage();
      }
      const entry = meta;
      if (entry == null) {
        this.page_status = "LINE's answer wasn't a pack list.";
        this.adding = undefined;
        return this.drawPage();
      }
      const line = adding.line;
      if (typeof line !== "string" && line?.variant === "Stickers") {
        const id = line.data;
        const stickerPackResult = packsLib.stickerPack(id, entry, this.host.string("language"));
        if (stickerPackResult != null) {
          const pack = stickerPackResult;
          this.added(pack);
        } else {
          this.page_status = "LINE's pack list had no stickers.";
          this.adding = undefined;
          this.drawPage();
        }
      } else if (typeof line !== "string" && line?.variant === "Emoji") {
        this.adding = Object.assign(h.clone(adding), {
          meta: entry,
        });
        const url = packsLib.storeUrl(adding.line, this.host.string("language"));
        this.ask("http.fetch", h.http_HttpRequest_get(url), "title");
      }
    } else if (tag === "title") {
      const cloneResult = h.clone(this.adding);
      if (!(cloneResult != null && cloneResult.line?.variant === "Emoji" && cloneResult.meta != null)) return;
      const id = cloneResult.line.data;
      const meta = cloneResult.meta;
      let title;
      const bodyTextResult = httpBodyText(answer);
      if (!h.failed(bodyTextResult) && bodyTextResult[0] === 200) {
        const html = bodyTextResult[1];
        title = packsLib.pageTitle(html);
      } else {
        title = "";
      }
      const emojiPackResult = packsLib.emojiPack(id, meta, title);
      if (emojiPackResult != null) {
        const pack = emojiPackResult;
        this.added(pack);
      } else {
        this.page_status = "LINE's emoji list was empty.";
        this.adding = undefined;
        this.drawPage();
      }
    } else if (tag === "sticker") {
      const nextSending = this.sending;
      if (nextSending == null) return;
      let entry;
      if (h.has(answer, "ok") && h.contains(h.range(200, 300), h.as_u64(h.get(answer.ok, "status")) ?? 0)) {
        const value = answer.ok;
        entry = value;
      } else if (h.has(answer, "ok")) {
        const value = answer.ok;
        this.status = `LINE answered ${h.get(value, "status")} for that sticker.`;
        this.sending = undefined;
        return this.drawTab();
      } else if (h.has(answer, "denied") || h.has(answer, "error")) {
        const reason = h.reason(answer);
        this.status = `Couldn't fetch the sticker: ${reason}`;
        this.sending = undefined;
        return this.drawTab();
      } else {
        return;
      }
      const name = nextSending.name;
      const encoded = h.as_str(h.get(entry, "body_base64"));
      if (encoded != null) {
        nextSending.file = {
          name,
          bytes_base64: encoded,
        };
      } else {
        const body = h.as_u64(h.get(entry, "body_id"));
        if (body != null) {
          nextSending.file = {
            name,
            body,
          };
          nextSending.body = body;
        } else {
          this.status = "LINE sent an empty sticker.";
          this.sending = undefined;
          return this.drawTab();
        }
      }
      if (h.saturating_sub(appNowMs(), this.asked_at) <= GESTURE_MS) {
        this.sendNow();
      } else {
        this.askClick();
      }
    } else if (tag === "attached") {
      if (h.has(answer, "ok")) {
        const andThenResult = h.and_then(
          h.take(this.sending, (v) => (this.sending = undefined)),
          (sending) => sending.body,
        );
        if (andThenResult != null) {
          const body = andThenResult;
          post("http.release", {
            body,
          });
        }
        this.status = h.clear(this.status);
        this.drawTab();
      } else if (
        h.has(answer, "denied") &&
        (() => {
          const reason = h.reason(answer);
          return (
            h.contains(reason, "gesture") || h.contains(reason, "click") || h.contains(reason, "background")
          );
        })()
      ) {
        this.askClick();
      } else if (h.has(answer, "denied") || h.has(answer, "error")) {
        const reason = h.reason(answer);
        const andThenResult = h.and_then(
          h.take(this.sending, (v) => (this.sending = undefined)),
          (sending) => sending.body,
        );
        if (andThenResult != null) {
          const body = andThenResult;
          post("http.release", {
            body,
          });
        }
        this.status = `Couldn't send the sticker: ${reason}`;
        uiLib.toast(this.status);
        this.drawTab();
      }
    } else if (tag === "opened" || tag === "read") {
      this.importReply(tag, answer);
    } else if (tag === "saved") {
      if (h.has(answer, "ok") && h.get(answer.ok, "saved") === true) {
        uiLib.toast("Sticker Packs exported");
      } else if (h.has(answer, "denied") || h.has(answer, "error")) {
        const reason = h.reason(answer);
        uiLib.toast(`Couldn't export: ${reason}`);
      }
    }
  }

  /** The fetch took longer than a click lasts: a toast to click sends it. */
  askClick() {
    const name = h.map(this.sending, (sending) => sending.name) ?? "";
    this.status = `${name} is ready: click the toast to send it.`;
    uiLib.toast_with(`Click here to send ${name}`, undefined, "send");
    this.drawTab();
  }

  importReply(tag: string, answer: Answer) {
    let entry;
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      entry = value;
    } else if (answer === "unsupported") {
      this.page_status = "This Yapfast can't open files for plugins yet.";
      return this.drawPage();
    } else if (h.has(answer, "denied") || h.has(answer, "error")) {
      const reason = h.reason(answer);
      this.page_status = `Couldn't import: ${reason}`;
      this.reading = undefined;
      return this.drawPage();
    } else if (h.has(answer, "pending")) return;
    if (tag === "opened") {
      if (h.get(entry, "opened") !== true) return;
      const asU64Result = h.as_u64(h.get(entry, "body"));
      if (asU64Result == null) return;
      const body = asU64Result;
      this.reading = [body, []];
      return this.readMore();
    }
    const takeResult = h.take(this.reading, (v) => (this.reading = undefined));
    if (takeResult == null) return;
    const [body, bytes] = takeResult;
    const piece = h.and_then(h.as_str(h.get(entry, "data_base64")), h.base64_decode) ?? "";
    h.extend_from_slice(bytes, piece);
    if (h.get(entry, "eof") === true || h.is_empty(piece)) {
      post("http.release", {
        body,
      });
      const list = packsLib.import_(h.from_utf8_lossy(bytes));
      if (!h.failed(list)) {
        const count = h.len(list);
        for (const pack of h.items(list)) {
          this.addPack(pack);
        }
        this.page_status = `Imported ${count} pack${count === 1 ? "" : "s"}.`;
        uiLib.toast("Sticker Packs added");
      } else if (h.failed(list)) {
        const why = list.failure;
        this.page_status = `Couldn't import: ${why}`;
      }
      return this.redraw();
    }
    this.reading = [body, bytes];
    this.readMore();
  }

  readMore() {
    const reading = this.reading;
    if (reading == null) return;
    const [body, bytes] = reading;
    const payload = {
      body,
      offset: bytes.length,
      length: 512 * 1024,
    };
    this.ask("http.read", payload, "read");
  }

  tabInput(id: string, value: string, subject: string) {
    if (id === "q") {
      this.query = value;
      this.searching = this.query.trim().length !== 0;
      this.page = 0;
    } else if (id === "search") {
      this.searching = this.query.trim().length !== 0;
      this.page = 0;
    } else if (id === "star") {
      this.star_mode = !this.star_mode;
    } else if (id === "view.recent") {
      this.setView("Recent");
    } else if (id === "view.favs") {
      this.setView("Favourites");
    } else if (id === "page.prev") {
      this.page = h.saturating_sub(this.page, 1);
    } else if (id === "page.next") {
      const shownResult = this.withShown();
      if (!shownResult) return;
      const stickers = shownResult[1];
      if ((this.page + 1) * PER_PAGE < h.len(stickers)) {
        this.page += 1;
      }
    } else {
      const andThenResult = h.and_then(h.strip_prefix(id, "view.p"), (n) => h.ok(h.parse(n)));
      if (andThenResult != null) {
        const index = andThenResult;
        this.setView({
          variant: "Pack",
          data: index,
        });
      } else {
        const nextAndThenResult = h.and_then(h.strip_prefix(id, "s."), (n) => h.ok(h.parse(n)));
        if (nextAndThenResult != null) {
          const index = nextAndThenResult;
          return this.pick(index, subject);
        }
        return;
      }
    }
    this.drawTab();
  }

  setView(view: any) {
    this.view = view;
    this.searching = false;
    this.query = h.clear(this.query);
    this.page = 0;
  }

  pageInput(id: string, value: string) {
    if (id === "#opened") {
      this.page_open = true;
      this.drawPage();
    } else if (id === "link") {
      this.link = value;
    } else if (id === "add") {
      this.startAdd();
    } else if (id === "html") {
      this.html = value;
    } else if (id === "add.html") {
      const line = packsLib.linePackInHtml(this.html);
      if (line != null) {
        this.html = h.clear(this.html);
        this.link =
          (() => {
            if (typeof line !== "string" && line?.variant === "Stickers") {
              const nextId = h.get(line, "data");
              return `https://store.line.me/stickershop/product/${nextId}/en`;
            } else if (typeof line !== "string" && line?.variant === "Emoji") {
              const nextId = h.get(line, "data");
              return `https://store.line.me/emojishop/product/${nextId}/en`;
            }
          })() ?? "";
        this.startAdd();
      } else {
        this.page_status = "That HTML isn't a LINE sticker or emoji pack's page.";
        this.drawPage();
      }
    } else if (id === "import") {
      this.ask(
        "files.open",
        {
          title: "Add sticker packs from a MoreStickers file",
          extensions: ["stickerpack", "stickerpacks", "json"],
        },
        "opened",
      );
    } else if (id === "export") {
      const text = packsLib.export_(this.packs);
      if (text.length > MOST_SAVED) {
        this.page_status = `The packs come to ${Math.trunc(text.length / 1024)} KB, more than one save carries (about 740 KB).`;
        return this.drawPage();
      }
      this.ask(
        "files.save",
        {
          name: "MoreStickers.stickerpacks",
          text,
        },
        "saved",
      );
    } else {
      const index = h.and_then(h.strip_prefix(id, "remove."), (n) => h.ok(h.parse(n)));
      if (index != null) {
        this.removePack(index);
        uiLib.toast("Sticker Pack deleted");
        this.redraw();
      }
    }
  }

  activate() {
    this.host.load(manifest);
    this.load();
    this.drawTab();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.drawTab();
    }
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget" && input.slot === "picker.tab") {
      const id = input.id;
      const value = input.value;
      const subject = input.subject;
      this.tabInput(id, value, subject);
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      this.pageInput(id, value);
    } else if (input.kind === "clicked" && input.id === "send") {
      this.asked_at = appNowMs();
      this.sendNow();
    }
  }
}

const plugin = new More();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
