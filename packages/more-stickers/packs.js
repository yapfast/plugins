import * as h from "../../kit/helpers";
export const CDN = "https://stickershop.line-scdn.net";
export function line_pack(text) {
  let text1 = text.trim();
  let ok_id = (id) =>
    !h.is_empty(id) && h.len(id) <= 40 && h.all(h.bytes(id), (b) => h.is_ascii_alphanumeric(b));
  for (const item2 of h.items([
    ["/stickershop/product/", false],
    ["/emojishop/product/", true],
  ])) {
    let shop = item2[0];
    let emoji = item2[1];
    {
      let at = h.find(text1, shop);
      if (at != null) {
        let host_ok = h.ends_with(
          h.trim_end_matches(
            h.trim_start_matches(h.trim_start_matches(text1.slice(0, at), "https://"), "http://"),
            "/",
          ),
          "line.me",
        );
        let id = h.split(text1.slice(at + h.len(shop), undefined), ["/", "?", "#"]).next() ?? "";
        if (host_ok && ok_id(id)) {
          return (() => {
            if (emoji) {
              return { variant: "Emoji", data: id };
            } else {
              return { variant: "Stickers", data: id };
            }
          })();
        }

        return undefined;
      }
    }
  }
  if (!h.is_empty(text1) && h.len(text1) <= 12 && /^[0-9]*$/.test(text1)) {
    return { variant: "Stickers", data: text1 };
  }

  if (h.equal(h.len(text1), 24) && h.all(h.bytes(text1), (b) => h.is_ascii_hexdigit(b))) {
    return { variant: "Emoji", data: text1.toLowerCase() };
  }

  return undefined;
}
export function line_pack_in_html(html) {
  if (!h.contains(html, "line.me")) {
    return undefined;
  }

  let best = undefined;
  for (const item4 of h.items([
    ["/stickershop/product/", false],
    ["/emojishop/product/", true],
  ])) {
    let shop = item4[0];
    let emoji = item4[1];
    {
      let at = h.find(html, shop);
      if (at != null) {
        let id = h.joinText(
          h.take_while(h.chars(html.slice(at + h.len(shop), undefined)), h.is_ascii_alphanumeric),
        );
        if (
          !h.is_empty(id) &&
          h.len(id) <= 40 &&
          h.is_none_or(best, (arg6) => {
            let first = arg6[0];
            return at < first;
          })
        ) {
          best = [
            at,
            (() => {
              if (emoji) {
                return { variant: "Emoji", data: id };
              } else {
                return { variant: "Stickers", data: id };
              }
            })(),
          ];
        }
      }
    }
  }
  return h.map(best, (arg7) => {
    let line = arg7[1];
    return line;
  });
}
export function meta_url(line) {
  const value8 = line;
  if (value8?.variant === "Stickers") {
    let id = value8.data;
    return `${CDN}/stickershop/v1/product/${id}/iphone/productInfo.meta`;
  } else if (value8?.variant === "Emoji") {
    let id = value8.data;
    return `${CDN}/sticonshop/v1/${id}/sticon/iphone/meta.json`;
  }
}
export function store_url(line, language) {
  let lang9;
  {
    const value10 = language;
    if (value10 === "zh_TW") {
      lang9 = "zh-Hant";
    } else if (value10 === "zh_CN") {
      lang9 = "zh-Hans";
    } else {
      let other = value10;
      lang9 = other;
    }
  }
  {
    const value11 = line;
    if (value11?.variant === "Stickers") {
      let id = value11.data;
      return `https://store.line.me/stickershop/product/${id}/${lang9}`;
    } else if (value11?.variant === "Emoji") {
      let id = value11.data;
      return `https://store.line.me/emojishop/product/${id}/${lang9}`;
    }
  }
}
export function localized(names, language) {
  let keys12;
  {
    const value13 = language;
    if (value13 === "zh_TW") {
      keys12 = ["zh_TW", "zh-Hant"];
    } else if (value13 === "zh_CN") {
      keys12 = ["zh_CN", "zh-Hans"];
    } else if (value13 === "id") {
      keys12 = ["id", "in"];
    } else {
      let other = value13;
      keys12 = [other];
    }
  }
  for (const item14 of h.items(h.chain(h.iter(keys12), ["en"]))) {
    let key = item14;
    {
      let value15;
      let name;
      if (
        ((value15 = h.filter(h.as_str(names[key]), (name) => !h.is_empty(name))), value15 != null) &&
        ((name = value15), true)
      ) {
        return name;
      }
    }
  }
  return h.and_then(h.as_object(names), (all) => h.find_map(h.values(all), h.as_str)) ?? "";
}
export function sticker_pack(id, meta, language) {
  try {
    let stickers = h.requireValue(h.as_array(meta?.["stickers"]));
    let kind = h.as_str(meta?.["stickerResourceType"]) ?? "STATIC";
    let moving =
      h.equal(meta?.["hasAnimation"], true) || h.contains(kind, "ANIMATION") || h.contains(kind, "POPUP");
    let pack = `line:${id}`;
    let list = h.collect(
      h.filter_map(h.iter(stickers), (sticker) => {
        let sid16;
        {
          const value17 = sticker?.["id"];
          if (typeof value17 === "number") {
            let n = value17;
            sid16 = h.to_string(n);
          } else if (typeof value17 === "string") {
            let s = value17;
            sid16 = h.clone(s);
          } else {
            return undefined;
          }
        }
        let base = `${CDN}/stickershop/v1/sticker/${sid16}/iPhone`;
        let anim18;
        if (h.contains(kind, "POPUP")) {
          anim18 = `${base}/sticker_popup.png`;
        } else {
          if (moving) {
            anim18 = `${base}/sticker_animation@2x.png`;
          } else {
            anim18 = "";
          }
        }

        return Object.assign(new Sticker(), {
          id: h.clone(sid16),
          title: sid16,
          image: `${base}/sticker@2x.png`,
          anim: anim18,
          pack: h.clone(pack),
        });
      }),
    );
    return Object.assign(new Pack(), {
      id: pack,
      title: localized(meta?.["title"], language),
      author: localized(meta?.["author"], language),
      logo: `${CDN}/stickershop/v1/product/${id}/LINEStorePC/main.png`,
      stickers: list,
    });
  } catch (error) {
    return h.propagate(error);
  }
}
export function emoji_pack(id, meta, title) {
  try {
    let orders = h.requireValue(h.as_array(meta?.["orders"]));
    let pack = `line-emoji:${id}`;
    let stickers = h.collect(
      h.map(h.filter_map(h.iter(orders), h.as_str), (order) =>
        Object.assign(new Sticker(), {
          id: `${id}:${order}`,
          title: h.as_str(meta?.["altTexts"][order]) ?? order,
          image: `${CDN}/sticonshop/v1/sticon/${id}/iPhone/${order}.png`,
          anim: "",
          pack: h.clone(pack),
        }),
      ),
    );
    return Object.assign(new Pack(), {
      id: pack,
      title: (() => {
        if (h.is_empty(title)) {
          return `LINE emoji ${id}`;
        } else {
          return title;
        }
      })(),
      author: "",
      logo: `${CDN}/sticonshop/v1/sticon/${id}/iPhone/tab_on.png`,
      stickers: stickers,
    });
  } catch (error) {
    return h.propagate(error);
  }
}
export function unescape(text) {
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
export function page_title(html) {
  let value19 = h.find(html, 'property="og:title"');
  if (!(value19 != null)) {
    return "";
  }
  let at = value19;
  let tag_start = h.rfind(html.slice(0, at), "<") ?? 0;
  let tag_end = h.map(h.find(html.slice(at, undefined), ">"), (end) => at + end) ?? h.len(html);
  let tag = html.slice(tag_start, tag_end);
  let value20 = h.find(tag, 'content="');
  if (!(value20 != null)) {
    return "";
  }
  let content = value20;
  let value = tag.slice(content + 9, undefined);
  let value21 = h.split(value, '"').next() ?? "";
  let title = unescape(value21);
  let title22 = h.split(title, " – LINE").next() ?? title;
  return (h.split(title22, " - LINE").next() ?? title22).trim();
}
export function small(url) {
  return h.replace(url, "@2x.", ".");
}
export function reachable(url) {
  return (
    h.starts_with(url, "https://stickershop.line-scdn.net/") || h.starts_with(url, "https://store.line.me/")
  );
}
export function import_(text) {
  try {
    let value = h.requireValue(h.map_err(h.json(text), (error) => `it isn't JSON: ${error}`));
    let list23;
    {
      const value24 = value;
      if (Array.isArray(value24)) {
        let list = value24;
        list23 = list;
      } else if (h.object(value24)) {
        let one = value24;
        list23 = [one];
      } else {
        return h.error("it holds no sticker pack");
      }
    }
    let packs = [];
    for (const item25 of h.items(list23)) {
      let item = item25;
      let id = h.as_str(item?.["id"]) ?? "";
      let stickers = h.collect(
        h.filter_map(h.iter(h.as_array(item?.["stickers"])), (sticker) => {
          try {
            let image = h.requireValue(
              h.filter(h.as_str(sticker?.["image"]), (image) => h.starts_with(image, "https://")),
            );
            let moving = h.equal(sticker?.["isAnimated"], true);
            return Object.assign(new Sticker(), {
              id: h.as_str(sticker?.["id"]) ?? image,
              title: h.as_str(sticker?.["title"]) ?? "",
              anim: (() => {
                if (moving) {
                  return h.clone(image);
                } else {
                  return "";
                }
              })(),
              image: image,
              pack: h.clone(id),
            });
          } catch (error) {
            return h.propagate(error);
          }
        }),
      );
      if (h.is_empty(id) || h.is_empty(stickers)) {
        continue;
      }

      let author26;
      {
        const value27 = item?.["author"];
        if (typeof value27 === "string") {
          let name = value27;
          author26 = h.clone(name);
        } else {
          let other = value27;
          author26 = h.as_str(other?.["name"]) ?? "";
        }
      }
      let logo = h.otherwise(
        h.map(h.as_str(item?.["logo"]?.["image"]) ?? h.as_str(item?.["logo"]), h.to_owned),
        () => h.clone(stickers[0].image),
      );
      packs = h.append(
        packs,
        Object.assign(new Pack(), {
          title: h.filter(h.as_str(item?.["title"]), (t) => !h.equal(t, "null")) ?? id,
          id: id,
          author: author26,
          logo: logo,
          stickers: stickers,
        }),
      );
    }
    if (h.is_empty(packs)) {
      return h.error("it holds no sticker pack with pictures");
    }

    return packs;
  } catch (error) {
    return h.propagate(error);
  }
}
export function export_(packs) {
  let as_sticker = (sticker) => {
    let moving = !h.is_empty(sticker.anim);
    return {
      id: sticker.id,
      image: (() => {
        if (moving) {
          return sticker.anim;
        } else {
          return sticker.image;
        }
      })(),
      title: sticker.title,
      stickerPackId: sticker.pack,
      isAnimated: moving,
    };
  };
  let list = h.collect(
    h.map(h.iter(packs), (pack) => ({
      id: pack.id,
      title: pack.title,
      author: { name: pack.author },
      logo: { id: `${pack.id}:logo`, image: pack.logo, title: pack.title, stickerPackId: pack.id },
      stickers: h.collect(h.map(h.iter(pack.stickers), as_sticker)),
    })),
  );
  return h.json_to_string(list) ?? "";
}
export class Sticker {
  toJSON() {
    const result = { ...this };
    if (h.is_empty(this.anim)) delete result.anim;
    return result;
  }
  id = "";
  title = "";
  image = "";
  anim = "";
  pack = "";
}
export class Pack {
  id = "";
  title = "";
  author = "";
  logo = "";
  stickers = [];
}
