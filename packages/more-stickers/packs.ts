import type { Json } from "@yapfast/sdk";
import * as h from "../../kit/helpers";

export const CDN = "https://stickershop.line-scdn.net";

/** A LINE store link's pack: `store.line.me/stickershop/product/<id>/…` or `…/emojishop/product/<id>/…`, or a bare id (digits for stickers, 24 hex characters for emoji). */
export function linePack(text: string) {
  const nextText = text.trim();
  const okId = (id: string) =>
    id.length !== 0 && id.length <= 40 && h.all(h.bytes(id), (b) => h.is_ascii_alphanumeric(b));
  for (const item of h.items([
    ["/stickershop/product/", false],
    ["/emojishop/product/", true],
  ])) {
    const [shop, emoji] = item;
    const at = h.find(nextText, shop);
    if (at != null) {
      const hostOk = h.ends_with(
        h.trim_end_matches(
          h.trim_start_matches(h.trim_start_matches(nextText.slice(0, at), "https://"), "http://"),
          "/",
        ),
        "line.me",
      );
      const id = h.split(nextText.slice(at + h.len(shop), undefined), ["/", "?", "#"]).next() ?? "";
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
  if (nextText.length === 24 && h.all(h.bytes(nextText), (b) => h.is_ascii_hexdigit(b)))
    return {
      variant: "Emoji",
      data: nextText.toLowerCase(),
    };
}

/** The pack a LINE store page's HTML is about, for MoreStickers' "Add from HTML" (a page pasted when the link itself won't load): the first sticker or emoji shop product the page links to. */
export function linePackInHtml(html: string) {
  if (!h.contains(html, "line.me")) return;
  let best = undefined;
  for (const item of h.items([
    ["/stickershop/product/", false],
    ["/emojishop/product/", true],
  ])) {
    const [shop, emoji] = item;
    const at = h.find(html, shop);
    if (at != null) {
      const id = h.joinText(
        h.take_while(h.chars(html.slice(at + h.len(shop), undefined)), h.is_ascii_alphanumeric),
      );
      if (
        id.length !== 0 &&
        id.length <= 40 &&
        h.is_none_or(best, (nextItem) => {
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
  return h.map(best, (item) => item[1]);
}

/** Where LINE keeps a pack's list. */
export function metaUrl(line: any) {
  if (typeof line !== "string" && line?.variant === "Stickers") {
    const id = line.data;
    return `${CDN}/stickershop/v1/product/${id}/iphone/productInfo.meta`;
  } else if (typeof line !== "string" && line?.variant === "Emoji") {
    const id = line.data;
    return `${CDN}/sticonshop/v1/${id}/sticon/iphone/meta.json`;
  }
}

/** The store page, which names an emoji pack. */
export function storeUrl(line: any, language: string) {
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
  for (const key of h.items(h.chain(h.iter(keys), ["en"]))) {
    const filterResult = h.filter(h.as_str(h.get(names, key)), (name) => !h.is_empty(name));
    if (filterResult != null) {
      const name = filterResult;
      return name;
    }
  }
  return h.and_then(h.as_object(names), (all) => h.find_map(h.values(all), h.as_str)) ?? "";
}

/** A sticker pack from LINE's `productInfo.meta`. */
export function stickerPack(id: string, meta: Json, language: string) {
  try {
    const stickers = h.requireValue(h.as_array(h.get(meta, "stickers")));
    const kind = h.as_str(h.get(meta, "stickerResourceType")) ?? "STATIC";
    const moving =
      h.get(meta, "hasAnimation") === true || h.contains(kind, "ANIMATION") || h.contains(kind, "POPUP");
    const pack = `line:${id}`;
    const list = h.collect(
      h.filter_map(h.iter(stickers), (sticker) => {
        let sid;
        const n = sticker?.id;
        if (typeof n === "number") {
          sid = h.to_string(n);
        } else if (typeof n === "string") {
          sid = n;
        } else {
          return;
        }
        const base = `${CDN}/stickershop/v1/sticker/${sid}/iPhone`;
        let anim;
        if (h.contains(kind, "POPUP")) {
          anim = `${base}/sticker_popup.png`;
        } else if (moving) {
          anim = `${base}/sticker_animation@2x.png`;
        } else {
          anim = "";
        }
        return Object.assign(new Sticker(), {
          id: h.clone(sid),
          title: sid,
          image: `${base}/sticker@2x.png`,
          anim,
          pack,
        });
      }),
    );
    return Object.assign(new Pack(), {
      id: pack,
      title: localized(h.get(meta, "title"), language),
      author: localized(h.get(meta, "author"), language),
      logo: `${CDN}/stickershop/v1/product/${id}/LINEStorePC/main.png`,
      stickers: list,
    });
  } catch (error) {
    return h.propagate(error);
  }
}

/** An emoji pack from LINE's `meta.json`, named from its store page. */
export function emojiPack(id: string, meta: Json, title: string) {
  try {
    const orders = h.requireValue(h.as_array(h.get(meta, "orders")));
    const pack = `line-emoji:${id}`;
    const stickers = h.collect(
      h.map(h.filter_map(h.iter(orders), h.as_str), (order) =>
        Object.assign(new Sticker(), {
          id: `${id}:${order}`,
          title: h.as_str(h.get(meta, "altTexts")[order]) ?? order,
          image: `${CDN}/sticonshop/v1/sticon/${id}/iPhone/${order}.png`,
          anim: "",
          pack,
        }),
      ),
    );
    return Object.assign(new Pack(), {
      id: pack,
      title: title.length === 0 ? `LINE emoji ${id}` : title,
      author: "",
      logo: `${CDN}/sticonshop/v1/sticon/${id}/iPhone/tab_on.png`,
      stickers,
    });
  } catch (error) {
    return h.propagate(error);
  }
}

export function unescape(text: string) {
  return h.replace(
    h.replace(
      h.replace(
        h.replace(h.replace(h.replace(text, "&quot;", '"'), "&#39;", "'"), "&#x27;", "'"),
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
  const findResult = h.find(html, 'property="og:title"');
  if (findResult == null) return "";
  const at = findResult;
  const tagStart = h.rfind(html.slice(0, at), "<") ?? 0;
  const tagEnd = h.map(h.find(html.slice(at), ">"), (end) => at + end) ?? html.length;
  const tag = html.slice(tagStart, tagEnd);
  const nextFindResult = h.find(tag, 'content="');
  if (nextFindResult == null) return "";
  const content = nextFindResult;
  const value = tag.slice(content + 9);
  const entry = h.split(value, '"').next() ?? "";
  const title = unescape(entry);
  const nextTitle = h.split(title, " – LINE").next() ?? title;
  return (h.split(nextTitle, " - LINE").next() ?? nextTitle).trim();
}

/** The smaller picture LINE keeps beside the larger. */
export function small(url: string) {
  return h.replace(url, "@2x.", ".");
}

/** Whether a picture can be shown and fetched: on a host the manifest lists. */
export function reachable(url: string) {
  return url.startsWith("https://stickershop.line-scdn.net/") || url.startsWith("https://store.line.me/");
}

export function import_(text: string) {
  try {
    const list = h.requireValue(h.map_err(h.json(text), (error: unknown) => `it isn't JSON: ${error}`));
    let nextList;
    if (Array.isArray(list)) {
      nextList = list;
    } else if (h.object(list)) {
      nextList = [list];
    } else {
      return h.error("it holds no sticker pack");
    }
    let packs = [];
    for (const item of h.items(nextList)) {
      const id = h.as_str(item?.id) ?? "";
      const stickers = h.collect(
        h.filter_map(h.iter(h.as_array(item?.stickers)), (sticker) => {
          try {
            const image = h.requireValue(
              h.filter(h.as_str(sticker?.image), (image) => h.starts_with(image, "https://")),
            );
            const moving = sticker?.isAnimated === true;
            return Object.assign(new Sticker(), {
              id: h.as_str(sticker?.id) ?? image,
              title: h.as_str(sticker?.title) ?? "",
              anim: moving ? h.clone(image) : "",
              image,
              pack: h.clone(id),
            });
          } catch (error) {
            return h.propagate(error);
          }
        }),
      );
      if (h.is_empty(id) || stickers.length === 0) continue;
      let author;
      const other = item?.author;
      if (typeof other === "string") {
        author = other;
      } else {
        author = h.as_str(other?.name) ?? "";
      }
      const logo = h.otherwise(h.as_str(item?.logo?.image) ?? h.as_str(item?.logo), () =>
        h.clone(stickers[0].image),
      );
      packs = h.append(
        packs,
        Object.assign(new Pack(), {
          title: h.filter(h.as_str(item?.title), (t) => t !== "null") ?? id,
          id,
          author,
          logo,
          stickers,
        }),
      );
    }
    if (h.is_empty(packs)) return h.error("it holds no sticker pack with pictures");
    return packs;
  } catch (error) {
    return h.propagate(error);
  }
}

export function export_(packs: any) {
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
  const list = h.collect(
    h.map(h.iter(packs), (pack) => ({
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
      stickers: h.collect(h.map(h.iter(pack.stickers), asSticker)),
    })),
  );
  return h.json_to_string(list) ?? "";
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
