import type { Json } from "@yapfast/sdk";
import {
  all as dataAll,
  and_then as andThen,
  as_array as asArray,
  as_object as asObject,
  as_str as asString,
  bytes,
  chars,
  error as failure,
  failed,
  filter as filterValue,
  find as findItem,
  find_map as findMap,
  get as getField,
  is_ascii_alphanumeric as isAsciiAlphanumeric,
  is_ascii_hexdigit as isAsciiHexdigit,
  is_none_or as missingOrMatches,
  joinText,
  json,
  json_to_string as jsonToString,
  map as mapOptional,
  object,
  replace as replaceText,
  rfind,
  split as splitText,
  take_while as takeWhile,
  to_string as stringify,
  trim_end_matches as trimEndMatches,
  trim_start_matches as trimStartMatches,
  values,
} from "../../kit/helpers";

export const CDN = "https://stickershop.line-scdn.net";

/** A LINE store link's pack: `store.line.me/stickershop/product/<id>/…` or `…/emojishop/product/<id>/…`, or a bare id (digits for stickers, 24 hex characters for emoji). */
export type LinePack = { variant: "Stickers" | "Emoji"; data: string };

export function linePack(text: string): LinePack | undefined {
  const nextText = text.trim();
  const okId = (id: string) =>
    id.length !== 0 && id.length <= 40 && dataAll(bytes(id), (b) => isAsciiAlphanumeric(b));
  for (const [shop, emoji] of [
    ["/stickershop/product/", false],
    ["/emojishop/product/", true],
  ] as const) {
    const at = findItem(nextText, shop);
    if (at != null) {
      const hostOk = trimEndMatches(
        trimStartMatches(trimStartMatches(nextText.slice(0, at), "https://"), "http://"),
        "/",
      ).endsWith("line.me");
      const id = splitText(nextText.slice(at + shop.length), ["/", "?", "#"]).next() ?? "";
      if (hostOk && okId(id))
        return emoji
          ? {
              variant: "Emoji",
              data: id,
            }
          : {
              variant: "Stickers",
              data: id,
            };
      return;
    }
  }
  if (nextText.length !== 0 && nextText.length <= 12 && /^[0-9]*$/.test(nextText))
    return {
      variant: "Stickers",
      data: nextText,
    };
  if (nextText.length === 24 && dataAll(bytes(nextText), (b) => isAsciiHexdigit(b)))
    return {
      variant: "Emoji",
      data: nextText.toLowerCase(),
    };
}

/** The pack a LINE store page's HTML is about, for MoreStickers' "Add from HTML" (a page pasted when the link itself won't load): the first sticker or emoji shop product the page links to. */
export function linePackInHtml(html: string) {
  if (!html.includes("line.me")) return;
  let best = undefined;
  for (const [shop, emoji] of [
    ["/stickershop/product/", false],
    ["/emojishop/product/", true],
  ] as const) {
    const at = findItem(html, shop);
    if (at != null) {
      const id = joinText(takeWhile(chars(html.slice(at + shop.length)), isAsciiAlphanumeric));
      if (
        id.length !== 0 &&
        id.length <= 40 &&
        missingOrMatches(best, (nextItem) => {
          const first = nextItem[0];
          return at < first;
        })
      ) {
        best = [
          at,
          emoji
            ? {
                variant: "Emoji",
                data: id,
              }
            : {
                variant: "Stickers",
                data: id,
              },
        ];
      }
    }
  }
  return best?.[1];
}

/** Where LINE keeps a pack's list. */
export function metaUrl(line: LinePack) {
  if (typeof line !== "string" && line?.variant === "Stickers") {
    const id = line.data;
    return `${CDN}/stickershop/v1/product/${id}/iphone/productInfo.meta`;
  } else if (typeof line !== "string" && line?.variant === "Emoji") {
    const id = line.data;
    return `${CDN}/sticonshop/v1/${id}/sticon/iphone/meta.json`;
  }
}

/** The store page, which names an emoji pack. */
export function storeUrl(line: LinePack, language: string) {
  let lang;
  if (language === "zh_TW") {
    lang = "zh-Hant";
  } else if (language === "zh_CN") {
    lang = "zh-Hans";
  } else {
    lang = language;
  }
  if (typeof line !== "string" && line?.variant === "Stickers") {
    const id = line.data;
    return `https://store.line.me/stickershop/product/${id}/${lang}`;
  } else if (typeof line !== "string" && line?.variant === "Emoji") {
    const id = line.data;
    return `https://store.line.me/emojishop/product/${id}/${lang}`;
  }
}

export function localized(names: Json, language: string) {
  let keys;
  if (language === "zh_TW") {
    keys = ["zh_TW", "zh-Hant"];
  } else if (language === "zh_CN") {
    keys = ["zh_CN", "zh-Hans"];
  } else if (language === "id") {
    keys = ["id", "in"];
  } else {
    keys = [language];
  }
  for (const key of [...keys, ...["en"]]) {
    const name = asString(getField(names, key)) || undefined;
    if (name != null) {
      return name;
    }
  }
  return andThen(asObject(names), (all) => findMap(values(all), asString)) ?? "";
}

/** A sticker pack from LINE's `productInfo.meta`. */
export function stickerPack(id: string, meta: Json, language: string) {
  const stickers = asArray(getField(meta, "stickers"));
  if (stickers == null) return;
  const kind = asString(getField(meta, "stickerResourceType")) ?? "STATIC";
  const moving =
    getField(meta, "hasAnimation") === true || kind.includes("ANIMATION") || kind.includes("POPUP");
  const pack = `line:${id}`;
  const list = stickers
    .map((sticker) => {
      let sid;
      const n = sticker?.id;
      if (typeof n === "number") {
        sid = stringify(n);
      } else if (typeof n === "string") {
        sid = n;
      } else {
        return;
      }
      const base = `${CDN}/stickershop/v1/sticker/${sid}/iPhone`;
      let anim;
      if (kind.includes("POPUP")) {
        anim = `${base}/sticker_popup.png`;
      } else if (moving) {
        anim = `${base}/sticker_animation@2x.png`;
      } else {
        anim = "";
      }
      return Object.assign(new Sticker(), {
        id: sid,
        title: sid,
        image: `${base}/sticker@2x.png`,
        anim,
        pack,
      });
    })
    .filter((value) => value != null);
  return Object.assign(new Pack(), {
    id: pack,
    title: localized(getField(meta, "title"), language),
    author: localized(getField(meta, "author"), language),
    logo: `${CDN}/stickershop/v1/product/${id}/LINEStorePC/main.png`,
    stickers: list,
  });
}

/** An emoji pack from LINE's `meta.json`, named from its store page. */
export function emojiPack(id: string, meta: Json, title: string) {
  const orders = asArray(getField(meta, "orders"));
  if (orders == null) return;
  const pack = `line-emoji:${id}`;
  const stickers = orders
    .map(asString)
    .filter((value) => value != null)
    .map((order) =>
      Object.assign(new Sticker(), {
        id: `${id}:${order}`,
        title: asString(getField(meta, "altTexts")[order]) ?? order,
        image: `${CDN}/sticonshop/v1/sticon/${id}/iPhone/${order}.png`,
        anim: "",
        pack,
      }),
    );
  return Object.assign(new Pack(), {
    id: pack,
    title: title.length === 0 ? `LINE emoji ${id}` : title,
    author: "",
    logo: `${CDN}/sticonshop/v1/sticon/${id}/iPhone/tab_on.png`,
    stickers,
  });
}

export function unescape(text: string) {
  return replaceText(
    replaceText(
      replaceText(
        replaceText(replaceText(replaceText(text, "&quot;", '"'), "&#39;", "'"), "&#x27;", "'"),
        "&lt;",
        "<",
      ),
      "&gt;",
      ">",
    ),
    "&amp;",
    "&",
  );
}

/** A pack's name from its store page's `og:title`, without " – LINE …". */
export function pageTitle(html: string) {
  const at = findItem(html, 'property="og:title"');
  if (at == null) return "";
  const tagStart = rfind(html.slice(0, at), "<") ?? 0;
  const tagEnd = mapOptional(findItem(html.slice(at), ">"), (end) => at + end) ?? html.length;
  const tag = html.slice(tagStart, tagEnd);
  const contentStart = findItem(tag, 'content="');
  if (contentStart == null) return "";
  const content = contentStart;
  const value = tag.slice(content + 9);
  const entry = value.split('"')[0] ?? "";
  const title = unescape(entry);
  const nextTitle = title.split(" – LINE")[0] ?? title;
  return (nextTitle.split(" - LINE")[0] ?? nextTitle).trim();
}

/** The smaller picture LINE keeps beside the larger. */
export function small(url: string) {
  return replaceText(url, "@2x.", ".");
}

/** Whether a picture can be shown and fetched: on a host the manifest lists. */
export function reachable(url: string) {
  return url.startsWith("https://stickershop.line-scdn.net/") || url.startsWith("https://store.line.me/");
}

export function import_(text: string) {
  const list = json(text);
  if (failed(list)) return failure(`it isn't JSON: ${list.failure}`);
  let nextList;
  if (Array.isArray(list)) {
    nextList = list;
  } else if (object(list)) {
    nextList = [list];
  } else {
    return failure("it holds no sticker pack");
  }
  const packs = [];
  for (const item of nextList) {
    const id = asString(item?.id) ?? "";
    const stickers = (asArray(item?.stickers) ?? [])
      .map((sticker) => {
        const image = filterValue(asString(sticker?.image), (image) => image.startsWith("https://"));
        if (image == null) return;
        const moving = sticker?.isAnimated === true;
        return Object.assign(new Sticker(), {
          id: asString(sticker?.id) ?? image,
          title: asString(sticker?.title) ?? "",
          anim: moving ? image : "",
          image,
          pack: id,
        });
      })
      .filter((value) => value != null);
    if (!id?.length || stickers.length === 0) continue;
    let author;
    const other = item?.author;
    if (typeof other === "string") {
      author = other;
    } else {
      author = asString(other?.name) ?? "";
    }
    const logo = asString(item?.logo?.image) ?? asString(item?.logo) ?? stickers[0].image;
    packs.push(
      Object.assign(new Pack(), {
        title: filterValue(asString(item?.title), (t) => t !== "null") ?? id,
        id,
        author,
        logo,
        stickers,
      }),
    );
  }
  if (!packs?.length) return failure("it holds no sticker pack with pictures");
  return packs;
}

export function export_(packs: Pack[]) {
  const asSticker = (sticker: Sticker) => {
    const moving = sticker.anim.length !== 0;
    return {
      id: sticker.id,
      image: moving ? sticker.anim : sticker.image,
      title: sticker.title,
      stickerPackId: sticker.pack,
      isAnimated: moving,
    };
  };
  const list = packs.map((pack) => ({
    id: pack.id,
    title: pack.title,
    author: {
      name: pack.author,
    },
    logo: {
      id: `${pack.id}:logo`,
      image: pack.logo,
      title: pack.title,
      stickerPackId: pack.id,
    },
    stickers: pack.stickers.map(asSticker),
  }));
  return jsonToString(list) ?? "";
}

export class Sticker {
  toJSON() {
    const result: Partial<this> = {
      ...this,
    };
    if (this.anim.length === 0) delete result.anim;
    return result;
  }
  id = "";
  title = "";

  /** The still picture, at its larger size. */
  image = "";

  /** The moving one, when it has one. */
  anim = "";
  pack = "";
}

export class Pack {
  id = "";
  title = "";
  author = "";
  logo = "";
  stickers: Sticker[] = [];
}
