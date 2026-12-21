import { register, type Answer, type Batch, type Cell, type Json, type Row, post } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_str as asString,
  as_u64 as asUnsigned,
  base64_decode as base64Decode,
  clamp,
  clone,
  contains,
  div_ceil as divCeil,
  equal,
  extend_from_slice as extendFromSlice,
  failed,
  from_utf8_lossy as fromUtf8Lossy,
  get as getField,
  has as hasField,
  http_HttpRequest_get as httpGet,
  is_alphanumeric as isAlphanumeric,
  is_ascii_alphanumeric as isAsciiAlphanumeric,
  json,
  map_or_else as mapOrElse,
  ok as success,
  parse as parseInteger,
  range,
  reason as answerReason,
  remove,
  replace as replaceText,
  retain,
  strip_prefix as stripPrefix,
  truncate,
} from "../../kit/helpers";
import {
  Host,
  appNowMs,
  getStored,
  httpBodyText,
  integerSetting,
  putStored,
  removeStored,
} from "../../kit/host";
import {
  type LinePack,
  Pack,
  Sticker,
  emojiPack,
  export_ as exportPacks,
  import_ as importPacks,
  linePack,
  linePackInHtml,
  metaUrl,
  pageTitle,
  reachable,
  small,
  stickerPack,
  storeUrl,
} from "./packs";
import * as ui from "../../kit/ui";

export const PER_PAGE = 40;
export const MOST_PACKS = 24;
export const GESTURE_MS = 4_500;
export const MOST_SAVED = 740 << 10;

/** A file name for a sticker: its title, or its id, and the picture's kind. */
export function fileName(sticker: Sticker, url: string) {
  const base = !sticker.title.trim()?.length ? sticker.id : sticker.title;
  const nextBase = [...base]
    .map((c) => {
      if (isAlphanumeric(c) || c === "-" || c === "_") return c;
      return "_";
    })
    .slice(0, 60)
    .join("");
  const path = url.split(/[?;#]/)[0];
  const extension = path.slice(path.lastIndexOf(".") + 1).toLowerCase();
  const ext = ["png", "gif", "jpg", "jpeg", "webp"].includes(extension) ? extension : "png";
  return `${nextBase.length === 0 ? "sticker" : nextBase}.${ext}`;
}

/** The stickers a search finds: its words in a sticker's title or its pack's. */
export function search(packs: Pack[], query: string) {
  const nextQuery = query.trim().toLowerCase();
  if (nextQuery.length === 0) return [];
  return packs
    .flatMap((pack) => {
      const packHit = pack.title.toLowerCase().includes(nextQuery);
      return pack.stickers.filter((sticker) => packHit || sticker.title.toLowerCase().includes(nextQuery));
    })
    .slice(0, 200);
}

/** A rail tile's name on one line: cut to `most` characters, its spaces unbreakable so it never wraps to a second line (the tooltip has it all). */
export function oneLine(text: string, most: number) {
  if ([...text].length <= most) return replaceText(text, " ", "\u{a0}");
  const cut = [...text].slice(0, Math.max(0, most - 1)).join("");
  return replaceText(`${cut.trimEnd()}…`, " ", "\u{a0}");
}

/** A storage key for a pack. */
export function packKey(id: string) {
  const safe = [...id]
    .map((c) => {
      if (isAsciiAlphanumeric(c) || c === "-" || c === "_") return c;
      return "_";
    })
    .join("");
  return `pack.${safe}`;
}

export function packsFile(sticker: Sticker, url: string) {
  return fileName(sticker, url);
}

type Adding = { line: LinePack; meta?: Json };

type StickerView = "Recent" | "Favourites" | { variant: "Pack"; data: number };

export interface Sending {
  room: string;
  name: string;
  file: Json | undefined;
  body: number | undefined;
}

const host = new Host();
let currentPacks: Pack[] = [];
let currentRecent: Sticker[] = [];
let currentFavourites: Sticker[] = [];
let currentView: StickerView = "Recent";
let currentQuery = "";
let searching = false;
let currentPage = 0;
let starMode = false;
let currentStatus = "";
let pageOpen = false;
let link = "";

/** The HTML pasted in "Add from HTML". */
let currentHtml = "";
let pageStatus = "";
let currentAdding: Adding | undefined = undefined;
let currentReading: [number, number[]] | undefined = undefined;
let currentSending: Sending | undefined = undefined;
let askedAt = 0;

function ask(method: string, payload: Json | object, tag: string) {
  const answer = host.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}

function load() {
  const ids: string[] = getStored(host, "packs") ?? [];
  currentPacks = ids.map((id) => getStored(host, packKey(id))).filter((value) => value != null);
  currentRecent = getStored(host, "recent") ?? [];
  currentFavourites = getStored(host, "favourites") ?? [];
  currentView =
    currentRecent.length === 0 && currentPacks.length !== 0
      ? {
          variant: "Pack",
          data: 0,
        }
      : "Recent";
}

function keepPacks() {
  const ids = currentPacks.map((pack) => pack.id);
  putStored(host, "packs", ids);
}

function addPack(pack: Pack) {
  const key = packKey(pack.id);
  putStored(host, key, pack);
  const at = currentPacks.findIndex((known) => known.id === pack.id);
  if (at >= 0) {
    currentPacks[at] = pack;
  } else {
    currentPacks.push(pack);
  }
  keepPacks();
}

function removePack(index: number) {
  if (index >= currentPacks.length) return;
  const pack = remove(currentPacks, index);
  removeStored(host, packKey(pack.id));
  retain(currentRecent, (sticker) => sticker.pack !== pack.id);
  const recent = currentRecent;
  putStored(host, "recent", recent);
  keepPacks();
  currentView = "Recent";
  currentPage = 0;
}

/** The stickers the tab shows now. */
function withShown(): [string, Sticker[]] {
  if (searching) {
    const found = search(currentPacks, currentQuery);
    return [`Stickers matching “${currentQuery.trim()}”`, found];
  }
  const entry = currentView ?? "Recent";
  if (entry === "Recent") return ["Recently used", currentRecent];
  if (entry === "Favourites") return ["Favourites", currentFavourites];
  if (typeof entry !== "string" && entry?.variant === "Pack") {
    const index = entry.data;
    const pack = currentPacks[index];
    if (pack != null) {
      return [!pack.author?.length ? pack.title : `${pack.title} · ${pack.author}`, pack.stickers];
    }
  }
  return ["Recently used", currentRecent];
}

function drawTab() {
  const rows = [
    ui.row([
      ui.input("q", "Search stickers", currentQuery),
      ui.tip(
        ui.toggle("star", "Pick favourites", starMode),
        "While on, a click stars a sticker or takes its star away instead of sending it",
      ),
    ]),
  ];
  const view = currentView ?? "Recent";
  const nav: Cell[] = [
    {
      kind: "tile",
      id: "view.recent",
      text: "Recent",
      icon: "clock",
      width: 64,
      height: 48,
      selected: view === "Recent" && !searching,
    },
    {
      kind: "tile",
      id: "view.favs",
      text: "Starred",
      icon: "star",
      width: 64,
      height: 48,
      tooltip: "Favourites",
      selected: view === "Favourites" && !searching,
    },
  ];
  for (const [index, pack] of Array.from(currentPacks.entries()).slice(0, MOST_PACKS)) {
    const tile: Cell = {
      kind: "tile",
      id: `view.p${index}`,
      text: oneLine(pack.title, 6),
      width: 64,
      height: 48,
      tooltip: ui.clip(pack.title, 200),
    };
    if (reachable(pack.logo)) {
      tile.src = pack.logo;
    }
    if (
      equal(view, {
        variant: "Pack",
        data: index,
      }) &&
      !searching
    ) {
      tile.selected = true;
    }
    nav.push(tile);
  }
  rows.push(ui.row([ui.grid(8, nav)]));
  if (currentStatus.length !== 0) {
    rows.push(ui.row([ui.muted(currentStatus)]));
  }
  const [title, stickers] = withShown();
  rows.push(ui.row([ui.caption(title)]));
  if (currentPacks.length === 0) {
    rows.push(
      ui.row([
        ui.empty_state(
          "sticker",
          "No packs yet",
          "Add LINE sticker and emoji packs by their store link on this plugin's settings page.",
        ),
      ]),
    );
  } else if (!stickers?.length) {
    const [icon, what, how] = searching
      ? ["search", "No stickers match", "Try other words."]
      : view === "Favourites"
        ? ["star", "No favourites yet", "Turn on Pick favourites and click stickers to star them."]
        : ["history", "No recent stickers", "Stickers you send show here."];
    rows.push(ui.row([ui.empty_state(icon, what, how)]));
  }
  const pages = Math.max(divCeil(stickers.length, PER_PAGE), 1);
  const page = Math.min(currentPage, pages - 1);
  const columns = Math.trunc(clamp(integerSetting(host, "columns"), 2, 8));
  const cells = Array.from(stickers.entries())
    .slice(page * PER_PAGE)
    .slice(0, PER_PAGE)
    .map(([index, sticker]) => {
      const starred = currentFavourites.some((fav) => fav.id === sticker.id && fav.pack === sticker.pack);
      const named =
        !sticker.title.trim()?.length || /^[0-9]*$/.test(sticker.title)
          ? mapOrElse(
              currentPacks.find((pack) => pack.id === sticker.pack),
              () => "Sticker",
              (pack) => pack.title,
            )
          : sticker.title;
      const tile: Cell = {
        kind: "tile",
        id: `s.${index}`,
        text: ui.clip(named, 12),
        width: 72,
        tooltip: ui.clip(`${starred ? "⭐ " : ""}${named}`, 200),
      };
      if (reachable(sticker.image)) {
        tile.src = small(sticker.image);
      }
      if (starMode && starred) {
        tile.selected = true;
      }
      return tile;
    });
  if (cells.length !== 0) {
    rows.push(ui.row([ui.grid(columns, cells)]));
  }
  if (pages > 1) {
    rows.push(
      ui.row([
        ui.small(ui.secondary("page.prev", "Back")),
        ui.muted(`Page ${page + 1} of ${pages}`),
        ui.small(ui.secondary("page.next", "More")),
      ]),
    );
  }
  ui.set_slot("picker.tab", ui.tree(rows));
}

function drawPage() {
  if (!pageOpen) return;
  const tab = (label: string, rows: Row[]) => ({
    label,
    rows,
  });
  const addUrl = [
    ui.row([ui.heading("Add sticker pack from URL")]),
    ui.row([ui.muted("Currently LINE stickers/emojis supported only.")]),
    ui.row([ui.input("link", "Sticker Pack URL", link), ui.small(ui.primary("add", "Insert"))]),
  ];
  const addHtml = [
    ui.row([ui.heading("Add sticker pack from HTML")]),
    ui.row([
      ui.muted(
        "When encountering errors while adding a sticker pack, you can try to add it using the HTML source code of the sticker pack page. This applies to stickers which are region locked / OS locked / etc.",
      ),
    ]),
    ui.row([
      ui.textarea("html", "Paste HTML here", currentHtml),
      ui.small(ui.primary("add.html", "Insert from HTML")),
    ]),
  ];
  const addFile = [
    ui.row([ui.heading("Add sticker pack from file")]),
    ui.row([
      ui.muted(
        "MoreStickers' .stickerpack and .stickerpacks files, such as MoreStickersConverter's Telegram packs.",
      ),
    ]),
    ui.row([ui.small(ui.primary("import", "Open sticker pack file"))]),
  ];
  const misc = [
    ui.row([ui.heading("Misc tools")]),
    ui.row([ui.small(ui.primary("export", "Export sticker packs"))]),
  ];
  const rows = ui.group("Stickers", [ui.row([ui.settings_form([])])]);
  rows.push(
    ...ui.group("Packs", [
      ui.row([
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
  if (pageStatus.length !== 0) {
    rows.push(ui.row([ui.muted(pageStatus)]));
  }
  rows.push(ui.row([ui.caption("Stickers management")]));
  if (currentPacks.length === 0) {
    rows.push(
      ui.row([
        ui.empty_state(
          "sticker",
          "No sticker packs yet",
          "Add one from a LINE store link, its page's HTML or a file above.",
        ),
      ]),
    );
  } else {
    const tiles = Array.from(currentPacks.entries()).map(([index, pack]) => {
      const tile: Cell = {
        kind: "tile",
        text: ui.clip(pack.title, 24),
        width: 96,
        tooltip: `${pack.stickers.length} stickers${!pack.author?.length ? "" : ` · ${pack.author}`}`,
      };
      if (reachable(pack.logo)) {
        tile.src = pack.logo;
      }
      return ui.grid(1, [tile, ui.small(ui.ghost(`remove.${index}`, "Remove"))]);
    });
    rows.push(ui.row([ui.grid(6, tiles)]));
  }
  const tree = ui.tree(rows);
  ui.set_slot("settings.page", tree);
}

function redraw() {
  drawTab();
  drawPage();
}

function startAdd() {
  const line = linePack(link);
  if (line == null) {
    pageStatus = "That isn't a LINE store link of a sticker or emoji pack.";
    return drawPage();
  }
  pageStatus = "Reading the pack from LINE…";
  currentAdding = { line };
  drawPage();
  ask("http.fetch", httpGet(metaUrl(line)), "meta");
}

function added(pack: Pack) {
  const title = pack.title;
  const count = pack.stickers.length;
  const index = currentPacks.findIndex((known) => known.id === pack.id);
  addPack(pack);
  pageStatus = `Added ${title}, ${count} stickers.`;
  link = "";
  currentAdding = undefined;
  currentView = {
    variant: "Pack",
    data: index >= 0 ? index : currentPacks.length - 1,
  };
  searching = false;
  currentPage = 0;
  ui.toast("Sticker Pack added");
  redraw();
}

function pick(index: number, room: string) {
  const selection = withShown();
  if (!selection) return;
  const stickers = selection[1];
  const sticker = stickers[index];
  if (sticker == null) return;
  if (starMode) {
    const at = currentFavourites.findIndex((fav) => fav.id === sticker.id && fav.pack === sticker.pack);
    if (at >= 0) {
      remove(currentFavourites, at);
    } else {
      currentFavourites.push(sticker);
    }
    const favourites = currentFavourites;
    putStored(host, "favourites", favourites);
    return drawTab();
  }
  const most = Math.trunc(clamp(integerSetting(host, "recent"), 0, 48));
  retain(currentRecent, (known) => !(known.id === sticker.id && known.pack === sticker.pack));
  currentRecent.unshift(sticker);
  truncate(currentRecent, most);
  const recent = currentRecent;
  putStored(host, "recent", recent);
  const url = host.boolean("animated") && (sticker.anim?.length ?? 0) > 0 ? sticker.anim : sticker.image;
  const nextUrl = host.string("size") === "small" ? small(url) : url;
  let how = host.string("when_picked");
  if (how === "send" && !reachable(nextUrl)) {
    currentStatus = "That sticker's picture is on a site this plugin doesn't reach, so its link was sent.";
    how = "link";
  }
  const mode = how;
  if (mode === "insert") {
    post("composer.insert", {
      room,
      text: `${nextUrl} `,
    });
  } else if (mode === "link") {
    post("messages.send", {
      room,
      body: nextUrl,
    });
  } else {
    askedAt = appNowMs();
    currentStatus = `Sending ${sticker.title}…`;
    currentSending = {
      room,
      name: packsFile(sticker, nextUrl),
      file: undefined,
      body: undefined,
    } satisfies Sending;
    ask("http.fetch", httpGet(nextUrl), "sticker");
  }
  drawTab();
}

function sendNow() {
  const nextSending = currentSending;
  if (nextSending == null) return;
  const attachment = nextSending.file;
  if (attachment == null) return;
  const file = attachment;
  const payload = {
    room: nextSending.room,
    body: "",
    attachments: [file],
  };
  ask("messages.attach", payload, "attached");
}

function handleReply(tag: string, answer: Answer) {
  if (tag === "meta") {
    const adding = currentAdding;
    if (adding == null) return;
    let meta;
    const response = httpBodyText(answer);
    if (!failed(response) && response[0] === 200) {
      const text = response[1];
      meta = success(json(text));
    } else if (!failed(response) && (response[0] === 404 || response[0] === 403)) {
      pageStatus = "LINE has no pack at that link (or it isn't sold in any region).";
      currentAdding = undefined;
      return drawPage();
    } else if (!failed(response)) {
      const status = response[0];
      pageStatus = `LINE answered ${status}.`;
      currentAdding = undefined;
      return drawPage();
    } else if (failed(response)) {
      const why = response.failure;
      pageStatus = `Couldn't reach LINE: ${why}`;
      currentAdding = undefined;
      return drawPage();
    }
    const entry = meta;
    if (entry == null) {
      pageStatus = "LINE's answer wasn't a pack list.";
      currentAdding = undefined;
      return drawPage();
    }
    const line = adding.line;
    if (typeof line !== "string" && line?.variant === "Stickers") {
      const id = line.data;
      const pack = stickerPack(id, entry, host.string("language"));
      if (pack != null) {
        added(pack);
      } else {
        pageStatus = "LINE's pack list had no stickers.";
        currentAdding = undefined;
        drawPage();
      }
    } else if (typeof line !== "string" && line?.variant === "Emoji") {
      currentAdding = Object.assign(clone(adding), {
        meta: entry,
      });
      const url = storeUrl(adding.line, host.string("language"));
      ask("http.fetch", httpGet(url), "title");
    }
  } else if (tag === "title") {
    const addition = currentAdding;
    if (!(addition != null && addition.line?.variant === "Emoji" && addition.meta != null)) return;
    const id = addition.line.data;
    const meta = addition.meta;
    let title;
    const response = httpBodyText(answer);
    if (!failed(response) && response[0] === 200) {
      const html = response[1];
      title = pageTitle(html);
    } else {
      title = "";
    }
    const pack = emojiPack(id, meta, title);
    if (pack != null) {
      added(pack);
    } else {
      pageStatus = "LINE's emoji list was empty.";
      currentAdding = undefined;
      drawPage();
    }
  } else if (tag === "sticker") {
    const nextSending = currentSending;
    if (nextSending == null) return;
    let entry;
    if (hasField(answer, "ok") && contains(range(200, 300), asUnsigned(getField(answer.ok, "status")) ?? 0)) {
      const value = answer.ok;
      entry = value;
    } else if (hasField(answer, "ok")) {
      const value = answer.ok;
      currentStatus = `LINE answered ${getField(value, "status")} for that sticker.`;
      currentSending = undefined;
      return drawTab();
    } else if (hasField(answer, "denied") || hasField(answer, "error")) {
      const reason = answerReason(answer);
      currentStatus = `Couldn't fetch the sticker: ${reason}`;
      currentSending = undefined;
      return drawTab();
    } else {
      return;
    }
    const name = nextSending.name;
    const encoded = asString(getField(entry, "body_base64"));
    if (encoded != null) {
      nextSending.file = {
        name,
        bytes_base64: encoded,
      };
    } else {
      const body = asUnsigned(getField(entry, "body_id"));
      if (body != null) {
        nextSending.file = {
          name,
          body,
        };
        nextSending.body = body;
      } else {
        currentStatus = "LINE sent an empty sticker.";
        currentSending = undefined;
        return drawTab();
      }
    }
    if (Math.max(0, appNowMs() - askedAt) <= GESTURE_MS) {
      sendNow();
    } else {
      askClick();
    }
  } else if (tag === "attached") {
    if (hasField(answer, "ok")) {
      const bodyId = currentSending?.body;
      currentSending = undefined;
      if (bodyId != null) {
        const body = bodyId;
        post("http.release", {
          body,
        });
      }
      currentStatus = "";
      drawTab();
    } else if (hasField(answer, "denied") && /gesture|click|background/.test(answerReason(answer))) {
      askClick();
    } else if (hasField(answer, "denied") || hasField(answer, "error")) {
      const reason = answerReason(answer);
      const bodyId = currentSending?.body;
      currentSending = undefined;
      if (bodyId != null) {
        const body = bodyId;
        post("http.release", {
          body,
        });
      }
      currentStatus = `Couldn't send the sticker: ${reason}`;
      ui.toast(currentStatus);
      drawTab();
    }
  } else if (tag === "opened" || tag === "read") {
    importReply(tag, answer);
  } else if (tag === "saved") {
    if (hasField(answer, "ok") && getField(answer.ok, "saved") === true) {
      ui.toast("Sticker Packs exported");
    } else if (hasField(answer, "denied") || hasField(answer, "error")) {
      const reason = answerReason(answer);
      ui.toast(`Couldn't export: ${reason}`);
    }
  }
}

/** The fetch took longer than a click lasts: a toast to click sends it. */
function askClick() {
  const name = currentSending?.name ?? "";
  currentStatus = `${name} is ready: click the toast to send it.`;
  ui.toast_with(`Click here to send ${name}`, undefined, "send");
  drawTab();
}

function importReply(tag: string, answer: Answer) {
  let entry;
  if (hasField(answer, "ok")) {
    const value = answer.ok;
    entry = value;
  } else if (answer === "unsupported") {
    pageStatus = "This Yapfast can't open files for plugins yet.";
    return drawPage();
  } else if (hasField(answer, "denied") || hasField(answer, "error")) {
    const reason = answerReason(answer);
    pageStatus = `Couldn't import: ${reason}`;
    currentReading = undefined;
    return drawPage();
  } else if (hasField(answer, "pending")) return;
  if (tag === "opened") {
    if (getField(entry, "opened") !== true) return;
    const bodyId = asUnsigned(getField(entry, "body"));
    if (bodyId == null) return;
    const body = bodyId;
    currentReading = [body, []];
    return readMore();
  }
  const pendingRead = currentReading;
  currentReading = undefined;
  if (pendingRead == null) return;
  const [body, bytes] = pendingRead;
  const piece = andThen(asString(getField(entry, "data_base64")), base64Decode) ?? "";
  extendFromSlice(bytes, piece);
  if (getField(entry, "eof") === true || !piece?.length) {
    post("http.release", {
      body,
    });
    const list = importPacks(fromUtf8Lossy(bytes));
    if (!failed(list)) {
      const count = list.length;
      for (const pack of list) {
        addPack(pack);
      }
      pageStatus = `Imported ${count} pack${count === 1 ? "" : "s"}.`;
      ui.toast("Sticker Packs added");
    } else if (failed(list)) {
      const why = list.failure;
      pageStatus = `Couldn't import: ${why}`;
    }
    return redraw();
  }
  currentReading = [body, bytes];
  readMore();
}

function readMore() {
  const reading = currentReading;
  if (reading == null) return;
  const [body, bytes] = reading;
  const payload = {
    body,
    offset: bytes.length,
    length: 512 * 1024,
  };
  ask("http.read", payload, "read");
}

function tabInput(id: string, value: string, subject: string) {
  if (id === "q") {
    currentQuery = value;
    searching = currentQuery.trim().length !== 0;
    currentPage = 0;
  } else if (id === "search") {
    searching = currentQuery.trim().length !== 0;
    currentPage = 0;
  } else if (id === "star") {
    starMode = !starMode;
  } else if (id === "view.recent") {
    setView("Recent");
  } else if (id === "view.favs") {
    setView("Favourites");
  } else if (id === "page.prev") {
    currentPage = Math.max(0, currentPage - 1);
  } else if (id === "page.next") {
    const selection = withShown();
    if (!selection) return;
    const stickers = selection[1];
    if ((currentPage + 1) * PER_PAGE < stickers.length) {
      currentPage += 1;
    }
  } else {
    const index = parseInteger(stripPrefix(id, "view.p") ?? "");
    if (index != null) {
      setView({
        variant: "Pack",
        data: index,
      });
    } else {
      const index = parseInteger(stripPrefix(id, "s.") ?? "");
      if (index != null) {
        return pick(index, subject);
      }
      return;
    }
  }
  drawTab();
}

function setView(view: StickerView) {
  currentView = view;
  searching = false;
  currentQuery = "";
  currentPage = 0;
}

function pageInput(id: string, value: string) {
  if (id === "#opened") {
    pageOpen = true;
    drawPage();
  } else if (id === "link") {
    link = value;
  } else if (id === "add") {
    startAdd();
  } else if (id === "html") {
    currentHtml = value;
  } else if (id === "add.html") {
    const line = linePackInHtml(currentHtml);
    if (line != null) {
      currentHtml = "";
      const shop = line.variant === "Stickers" ? "stickershop" : "emojishop";
      link = `https://store.line.me/${shop}/product/${line.data}/en`;
      startAdd();
    } else {
      pageStatus = "That HTML isn't a LINE sticker or emoji pack's page.";
      drawPage();
    }
  } else if (id === "import") {
    ask(
      "files.open",
      {
        title: "Add sticker packs from a MoreStickers file",
        extensions: ["stickerpack", "stickerpacks", "json"],
      },
      "opened",
    );
  } else if (id === "export") {
    const text = exportPacks(currentPacks);
    if (text.length > MOST_SAVED) {
      pageStatus = `The packs come to ${Math.trunc(text.length / 1024)} KB, more than one save carries (about 740 KB).`;
      return drawPage();
    }
    ask(
      "files.save",
      {
        name: "MoreStickers.stickerpacks",
        text,
      },
      "saved",
    );
  } else {
    const index = parseInteger(stripPrefix(id, "remove.") ?? "");
    if (index != null) {
      removePack(index);
      ui.toast("Sticker Pack deleted");
      redraw();
    }
  }
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  if (answers.touched()) {
    drawTab();
  }
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
}

register({
  activate() {
    host.load(manifest);
    load();
    drawTab();
  },
  input(input: Input) {
    if (input.kind === "widget" && input.slot === "picker.tab") {
      const id = input.id;
      const value = input.value;
      const subject = input.subject;
      tabInput(id, value, subject);
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      pageInput(id, value);
    } else if (input.kind === "clicked" && input.id === "send") {
      askedAt = appNowMs();
      sendNow();
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
