import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as packsLib from "./packs";
import * as uiLib from "../../kit/ui";
export const PER_PAGE = 40;
export const MOST_PACKS = 24;
export const GESTURE_MS = 4_500;
export const MOST_SAVED = 740 << 10;
export function file_name(sticker, url) {
  let base1;
  if (h.is_empty(sticker.title.trim())) {
    base1 = h.clone(sticker.id);
  } else {
    base1 = h.clone(sticker.title);
  }

  let base2 = h.joinText(
    h
      .map(h.chars(base1), (c) => {
        if (h.is_alphanumeric(c) || h.equal(c, "-") || h.equal(c, "_")) {
          return c;
        } else {
          return "_";
        }
      })
      .take(60),
  );
  let ext = h.otherwise(
    h.filter(
      h.map(
        h.and_then(h.split(url, ["?", ";", "#"]).next(), (path) => h.rsplit_once(path, ".")),
        (arg4) => {
          let ext = arg4[1];
          return ext.toLowerCase();
        },
      ),
      (ext) =>
        (() => {
          const value3 = h.as_str(ext);
          if (
            value3 === "png" ||
            value3 === "gif" ||
            value3 === "jpg" ||
            value3 === "jpeg" ||
            value3 === "webp"
          ) {
            return true;
          } else {
            return false;
          }
        })(),
    ),
    () => "png",
  );
  return `${(() => {
    if (h.is_empty(base2)) {
      return "sticker";
    } else {
      return base2;
    }
  })()}.${ext}`;
}
export function search(packs, query) {
  let query5 = query.trim().toLowerCase();
  if (h.is_empty(query5)) {
    return [];
  }

  return h.collect(
    h
      .iter(packs)
      .flat_map((pack) => {
        let pack_hit = h.contains(pack.title.toLowerCase(), query5);
        let query6 = h.clone(query5);
        return h.filter(
          h.iter(pack.stickers),
          (sticker) => pack_hit || h.contains(sticker.title.toLowerCase(), query6),
        );
      })
      .take(200),
  );
}
export function one_line(text, most) {
  if (h.chars(text).count() <= most) {
    return h.replace(text, " ", "\u{a0}");
  }

  let cut = h.joinText(h.chars(text).take(h.saturating_sub(most, 1)));
  return h.replace(`${cut.trimEnd()}…`, " ", "\u{a0}");
}
export function pack_key(id) {
  let safe = h.joinText(
    h.map(h.chars(id), (c) => {
      if (h.is_ascii_alphanumeric(c) || h.equal(c, "-") || h.equal(c, "_")) {
        return c;
      } else {
        return "_";
      }
    }),
  );
  return `pack.${safe}`;
}
export function packs_file(sticker, url) {
  return file_name(sticker, url);
}
export class Adding {
  line = undefined;
  meta = undefined;
}
export class Sending {
  room = "";
  name = "";
  file = undefined;
  body = undefined;
}
export class More {
  host = new hostLib.Host();
  packs = [];
  recent = [];
  favourites = [];
  view = undefined;
  query = "";
  searching = false;
  page = 0;
  star_mode = false;
  status = "";
  page_open = false;
  link = "";
  html = "";
  page_status = "";
  adding = undefined;
  reading = undefined;
  sending = undefined;
  asked_at = 0;
  $ask(method, payload, tag) {
    let answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.$reply(tag, answer);
    }
  }
  $load() {
    let ids = this.host.get("packs") ?? [];
    this.packs = h.collect(h.iter(ids).filter_map((id) => this.host.get(pack_key(id))));
    this.recent = this.host.get("recent") ?? [];
    this.favourites = this.host.get("favourites") ?? [];
    this.view = (() => {
      if (h.is_empty(this.recent) && !h.is_empty(this.packs)) {
        return { variant: "Pack", data: 0 };
      } else {
        return "Recent";
      }
    })();
  }
  $keep_packs() {
    let ids = h.collect(h.map(h.iter(this.packs), (pack) => h.clone(pack.id)));
    this.host.put("packs", ids);
  }
  $add_pack(pack) {
    let key = pack_key(pack.id);
    this.host.put(key, pack);
    {
      const value8 = h.iter(this.packs).position((known) => h.equal(known.id, pack.id));
      if (value8 != null) {
        let at = value8;
        this.packs[at] = pack;
      } else if (value8 == null) {
        this.packs = h.append(this.packs, pack);
      }
    }
    this.$keep_packs();
  }
  $remove_pack(index) {
    if (index >= h.len(this.packs)) {
      return;
    }

    let pack = h.remove(this.packs, index);
    this.host.remove(pack_key(pack.id));
    h.retain(this.recent, (sticker) => !h.equal(sticker.pack, pack.id));
    let recent = h.clone(this.recent);
    this.host.put("recent", recent);
    this.$keep_packs();
    this.view = "Recent";
    this.page = 0;
  }
  $shown() {
    if (this.searching) {
      let found = search(this.packs, this.query);
      return [`Stickers matching “${this.query.trim()}”`, h.collect(h.clone(h.iter(found)))];
    }

    {
      const value9 = h.clone(this.view) ?? "Recent";
      if (value9 === "Recent") {
        return ["Recently used", h.clone(this.recent)];
      } else if (value9 === "Favourites") {
        return ["Favourites", h.clone(this.favourites)];
      } else if (value9?.variant === "Pack") {
        let index = value9.data;
        {
          const value10 = h.get(this.packs, index);
          if (value10 != null) {
            let pack = value10;
            return [
              (() => {
                if (h.is_empty(pack.author)) {
                  return h.clone(pack.title);
                } else {
                  return `${pack.title} · ${pack.author}`;
                }
              })(),
              h.clone(pack.stickers),
            ];
          } else if (value10 == null) {
            return ["Recently used", h.clone(this.recent)];
          }
        }
      }
    }
  }
  $draw_tab() {
    let rows = [
      uiLib.row([
        uiLib.input("q", "Search stickers", this.query),
        uiLib.tip(
          uiLib.toggle("star", "Pick favourites", this.star_mode),
          "While on, a click stars a sticker or takes its star away instead of sending it",
        ),
      ]),
    ];
    let view = h.clone(this.view) ?? "Recent";
    let nav = [
      {
        kind: "tile",
        id: "view.recent",
        text: "Recent",
        icon: "clock",
        width: 64,
        height: 48,
        selected: h.equal(view, "Recent") && !this.searching,
      },
      {
        kind: "tile",
        id: "view.favs",
        text: "Starred",
        icon: "star",
        width: 64,
        height: 48,
        tooltip: "Favourites",
        selected: h.equal(view, "Favourites") && !this.searching,
      },
    ];
    for (const item11 of h.items(h.iter(this.packs).enumerate().take(MOST_PACKS))) {
      let index = item11[0];
      let pack = item11[1];
      let tile = {
        kind: "tile",
        id: `view.p${index}`,
        text: one_line(pack.title, 6),
        width: 64,
        height: 48,
        tooltip: uiLib.clip(pack.title, 200),
      };
      if (packsLib.reachable(pack.logo)) {
        tile["src"] = pack.logo;
      }

      if (h.equal(view, { variant: "Pack", data: index }) && !this.searching) {
        tile["selected"] = true;
      }

      nav = h.append(nav, tile);
    }
    rows = h.append(rows, uiLib.row([uiLib.grid(8, nav)]));
    if (!h.is_empty(this.status)) {
      rows = h.append(rows, uiLib.row([uiLib.muted(this.status)]));
    }

    let value12 = this.$shown();
    let title = value12[0];
    let stickers = value12[1];
    rows = h.append(rows, uiLib.row([uiLib.caption(title)]));
    if (h.is_empty(this.packs)) {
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
    } else {
      if (h.is_empty(stickers)) {
        let value13 = (() => {
          if (this.searching) {
            return ["search", "No stickers match", "Try other words."];
          } else {
            if (h.equal(view, "Favourites")) {
              return [
                "star",
                "No favourites yet",
                "Turn on Pick favourites and click stickers to star them.",
              ];
            } else {
              return ["history", "No recent stickers", "Stickers you send show here."];
            }
          }
        })();
        let icon = value13[0];
        let what = value13[1];
        let how = value13[2];
        rows = h.append(rows, uiLib.row([uiLib.empty_state(icon, what, how)]));
      }
    }

    let pages = Math.max(h.div_ceil(h.len(stickers), PER_PAGE), 1);
    let page = Math.min(this.page, pages - 1);
    let columns = h.integer(h.clamp(this.host.integer("columns"), 2, 8));
    let cells = h.collect(
      h.map(
        h
          .iter(stickers)
          .enumerate()
          .skip(page * PER_PAGE)
          .take(PER_PAGE),
        (arg14) => {
          let index = arg14[0];
          let sticker = arg14[1];
          let starred = h
            .iter(this.favourites)
            .any((fav) => h.equal(fav.id, sticker.id) && h.equal(fav.pack, sticker.pack));
          let named15;
          if (h.is_empty(sticker.title.trim()) || h.bytes(sticker.title).all((b) => h.is_ascii_digit(b))) {
            named15 = h.map_or_else(
              h.find(h.iter(this.packs), (pack) => h.equal(pack.id, sticker.pack)),
              () => "Sticker",
              (pack) => h.clone(pack.title),
            );
          } else {
            named15 = h.clone(sticker.title);
          }

          let tile = {
            kind: "tile",
            id: `s.${index}`,
            text: uiLib.clip(named15, 12),
            width: 72,
            tooltip: uiLib.clip(
              `${(() => {
                if (starred) {
                  return "⭐ ";
                } else {
                  return "";
                }
              })()}${named15}`,
              200,
            ),
          };
          if (packsLib.reachable(sticker.image)) {
            tile["src"] = packsLib.small(sticker.image);
          }

          if (this.star_mode && starred) {
            tile["selected"] = true;
          }

          return tile;
        },
      ),
    );
    if (!h.is_empty(cells)) {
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
  $draw_page() {
    if (!this.page_open) {
      return;
    }

    let tab = (label, rows) => ({ label: label, rows: rows });
    let add_url = [
      uiLib.row([uiLib.heading("Add sticker pack from URL")]),
      uiLib.row([uiLib.muted("Currently LINE stickers/emojis supported only.")]),
      uiLib.row([
        uiLib.input("link", "Sticker Pack URL", this.link),
        uiLib.small(uiLib.primary("add", "Insert")),
      ]),
    ];
    let add_html = [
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
    let add_file = [
      uiLib.row([uiLib.heading("Add sticker pack from file")]),
      uiLib.row([
        uiLib.muted(
          "MoreStickers' .stickerpack and .stickerpacks files, such as MoreStickersConverter's Telegram packs.",
        ),
      ]),
      uiLib.row([uiLib.small(uiLib.primary("import", "Open sticker pack file"))]),
    ];
    let misc = [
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
              tab("Add from URL", add_url),
              tab("Add from HTML", add_html),
              tab("Add from File", add_file),
              tab("Misc", misc),
            ],
          },
        ]),
      ]),
    );
    if (!h.is_empty(this.page_status)) {
      rows = h.append(rows, uiLib.row([uiLib.muted(this.page_status)]));
    }

    rows = h.append(rows, uiLib.row([uiLib.caption("Stickers management")]));
    if (h.is_empty(this.packs)) {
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
      let tiles = h.collect(
        h.map(h.iter(this.packs).enumerate(), (arg16) => {
          let index = arg16[0];
          let pack = arg16[1];
          let tile = {
            kind: "tile",
            text: uiLib.clip(pack.title, 24),
            width: 96,
            tooltip: `${h.len(pack.stickers)} stickers${(() => {
              if (h.is_empty(pack.author)) {
                return "";
              } else {
                return ` · ${pack.author}`;
              }
            })()}`,
          };
          if (packsLib.reachable(pack.logo)) {
            tile["src"] = pack.logo;
          }

          return uiLib.grid(1, [tile, uiLib.small(uiLib.ghost(`remove.${index}`, "Remove"))]);
        }),
      );
      rows = h.append(rows, uiLib.row([uiLib.grid(6, tiles)]));
    }

    let tree = uiLib.tree(rows);
    uiLib.set_slot("settings.page", tree);
  }
  $redraw() {
    this.$draw_tab();
    this.$draw_page();
  }
  $start_add() {
    let value17 = packsLib.line_pack(this.link);
    if (!(value17 != null)) {
      this.page_status = "That isn't a LINE store link of a sticker or emoji pack.";
      return this.$draw_page();
    }
    let line = value17;
    this.page_status = "Reading the pack from LINE…";
    this.adding = Object.assign(new Adding(), { line: h.clone(line), meta: undefined });
    this.$draw_page();
    this.$ask("http.fetch", h.http_HttpRequest_get(packsLib.meta_url(line)), "meta");
  }
  $added(pack) {
    let title = h.clone(pack.title);
    let count = h.len(pack.stickers);
    let index = h.iter(this.packs).position((known) => h.equal(known.id, pack.id));
    this.$add_pack(pack);
    this.page_status = `Added ${title}, ${count} stickers.`;
    this.link = h.clear(this.link);
    this.adding = undefined;
    this.view = { variant: "Pack", data: index ?? h.len(this.packs) - 1 };
    this.searching = false;
    this.page = 0;
    uiLib.toast("Sticker Pack added");
    this.$redraw();
  }
  $pick(index, room) {
    let value18 = this.$shown();
    let stickers = value18[1];
    let value19 = h.clone(h.get(stickers, index));
    if (!(value19 != null)) {
      return;
    }
    let sticker = value19;
    if (this.star_mode) {
      {
        const value20 = h
          .iter(this.favourites)
          .position((fav) => h.equal(fav.id, sticker.id) && h.equal(fav.pack, sticker.pack));
        if (value20 != null) {
          let at = value20;

          h.remove(this.favourites, at);
        } else if (value20 == null) {
          this.favourites = h.append(this.favourites, sticker);
        }
      }
      let favourites = h.clone(this.favourites);
      this.host.put("favourites", favourites);
      return this.$draw_tab();
    }

    let most = h.integer(h.clamp(this.host.integer("recent"), 0, 48));
    h.retain(this.recent, (known) => !(h.equal(known.id, sticker.id) && h.equal(known.pack, sticker.pack)));
    h.insert(this.recent, 0, h.clone(sticker));
    h.truncate(this.recent, most);
    let recent = h.clone(this.recent);
    this.host.put("recent", recent);
    let url21;
    if (this.host.boolean("animated") && !h.is_empty(sticker.anim)) {
      url21 = h.clone(sticker.anim);
    } else {
      url21 = h.clone(sticker.image);
    }

    let url22;
    if (h.equal(this.host.string("size"), "small")) {
      url22 = packsLib.small(url21);
    } else {
      url22 = url21;
    }

    let how = this.host.string("when_picked");
    if (h.equal(how, "send") && !packsLib.reachable(url22)) {
      this.status = "That sticker's picture is on a site this plugin doesn't reach, so its link was sent.";
      how = "link";
    }

    {
      const value23 = h.as_str(how);
      if (value23 === "insert") {
        hostLib.post("composer.insert", { room: room, text: `${url22} ` });
      } else if (value23 === "link") {
        hostLib.post("messages.send", { room: room, body: url22 });
      } else {
        this.asked_at = hostLib.now_ms();
        this.status = `Sending ${sticker.title}…`;
        this.sending = Object.assign(new Sending(), {
          room: room,
          name: packs_file(sticker, url22),
          file: undefined,
          body: undefined,
        });
        this.$ask("http.fetch", h.http_HttpRequest_get(url22), "sticker");
      }
    }
    this.$draw_tab();
  }
  $send_now() {
    let value24 = this.sending;
    if (!(value24 != null)) {
      return;
    }
    let sending = value24;
    let value25 = h.clone(sending.file);
    if (!(value25 != null)) {
      return;
    }
    let file = value25;
    let payload = { room: sending.room, body: "", attachments: [file] };
    this.$ask("messages.attach", payload, "attached");
  }
  $reply(tag, answer) {
    const value26 = tag;
    if (value26 === "meta") {
      let value27 = h.clone(this.adding);
      if (!(value27 != null)) {
        return;
      }
      let adding = value27;
      let meta28;
      {
        const value29 = hostLib.body_text(answer);
        if (!h.failed(value29) && value29[0] === 200) {
          let text = value29[1];
          meta28 = h.ok(h.json(text));
        } else if (!h.failed(value29) && (value29[0] === 404 || value29[0] === 403)) {
          this.page_status = "LINE has no pack at that link (or it isn't sold in any region).";
          this.adding = undefined;
          return this.$draw_page();
        } else if (!h.failed(value29)) {
          let status = value29[0];

          this.page_status = `LINE answered ${status}.`;
          this.adding = undefined;
          return this.$draw_page();
        } else if (h.failed(value29)) {
          let why = value29.failure;

          this.page_status = `Couldn't reach LINE: ${why}`;
          this.adding = undefined;
          return this.$draw_page();
        }
      }
      let value30 = meta28;
      if (!(value30 != null)) {
        this.page_status = "LINE's answer wasn't a pack list.";
        this.adding = undefined;
        return this.$draw_page();
      }
      let meta31 = value30;
      {
        const value32 = adding.line;
        if (value32?.variant === "Stickers") {
          let id = value32.data;
          {
            const value33 = packsLib.sticker_pack(id, meta31, this.host.string("language"));
            if (value33 != null) {
              let pack = value33;
              this.$added(pack);
            } else if (value33 == null) {
              this.page_status = "LINE's pack list had no stickers.";
              this.adding = undefined;
              this.$draw_page();
            }
          }
        } else if (value32?.variant === "Emoji") {
          this.adding = Object.assign(h.clone(adding), { meta: meta31 });
          let url = packsLib.store_url(adding.line, this.host.string("language"));
          this.$ask("http.fetch", h.http_HttpRequest_get(url), "title");
        }
      }
    } else if (value26 === "title") {
      let value34 = h.clone(this.adding);
      if (!(value34 != null && value34.line?.variant === "Emoji" && value34.meta != null)) {
        return;
      }
      let id = value34.line.data;
      let meta = value34.meta;
      let title35;
      {
        const value36 = hostLib.body_text(answer);
        if (!h.failed(value36) && value36[0] === 200) {
          let html = value36[1];
          title35 = packsLib.page_title(html);
        } else {
          title35 = "";
        }
      }
      {
        const value37 = packsLib.emoji_pack(id, meta, title35);
        if (value37 != null) {
          let pack = value37;
          this.$added(pack);
        } else if (value37 == null) {
          this.page_status = "LINE's emoji list was empty.";
          this.adding = undefined;
          this.$draw_page();
        }
      }
    } else if (value26 === "sticker") {
      let value38 = this.sending;
      if (!(value38 != null)) {
        return;
      }
      let sending = value38;
      let value39;
      {
        const value40 = answer;
        if (
          h.has(value40, "ok") &&
          (() => {
            let value = value40.ok;
            return h.contains(h.range(200, 300), h.as_u64(value?.["status"]) ?? 0);
          })()
        ) {
          let value = value40.ok;
          value39 = value;
        } else if (h.has(value40, "ok")) {
          let value = value40.ok;

          this.status = `LINE answered ${value?.["status"]} for that sticker.`;
          this.sending = undefined;
          return this.$draw_tab();
        } else if (h.has(value40, "denied") || h.has(value40, "error")) {
          let reason = value40.error?.message ?? value40.denied?.reason;

          this.status = `Couldn't fetch the sticker: ${reason}`;
          this.sending = undefined;
          return this.$draw_tab();
        } else {
          return;
        }
      }
      let name = h.clone(sending.name);
      {
        let encoded = h.as_str(value39?.["body_base64"]);
        if (encoded != null) {
          sending.file = { name: name, bytes_base64: encoded };
        } else {
          let body = h.as_u64(value39?.["body_id"]);
          if (body != null) {
            sending.file = { name: name, body: body };
            sending.body = body;
          } else {
            this.status = "LINE sent an empty sticker.";
            this.sending = undefined;
            return this.$draw_tab();
          }
        }
      }
      if (h.saturating_sub(hostLib.now_ms(), this.asked_at) <= GESTURE_MS) {
        this.$send_now();
      } else {
        this.$ask_click();
      }
    } else if (value26 === "attached") {
      const value43 = answer;
      if (h.has(value43, "ok")) {
        {
          let value44;
          let body;
          if (
            ((value44 = h.and_then(
              h.take(this.sending, (v) => (this.sending = undefined)),
              (sending) => sending.body,
            )),
            value44 != null) &&
            ((body = value44), true)
          ) {
            hostLib.post("http.release", { body: body });
          }
        }
        this.status = h.clear(this.status);
        this.$draw_tab();
      } else if (
        h.has(value43, "denied") &&
        (() => {
          let reason = value43.error?.message ?? value43.denied?.reason;
          return (
            h.contains(reason, "gesture") || h.contains(reason, "click") || h.contains(reason, "background")
          );
        })()
      ) {
        let reason = value43.error?.message ?? value43.denied?.reason;
        this.$ask_click();
      } else if (h.has(value43, "denied") || h.has(value43, "error")) {
        let reason = value43.error?.message ?? value43.denied?.reason;

        {
          let value45;
          let body;
          if (
            ((value45 = h.and_then(
              h.take(this.sending, (v) => (this.sending = undefined)),
              (sending) => sending.body,
            )),
            value45 != null) &&
            ((body = value45), true)
          ) {
            hostLib.post("http.release", { body: body });
          }
        }
        this.status = `Couldn't send the sticker: ${reason}`;
        uiLib.toast(this.status);
        this.$draw_tab();
      } else {
      }
    } else if (value26 === "opened" || value26 === "read") {
      this.$import_reply(tag, answer);
    } else if (value26 === "saved") {
      const value46 = answer;
      if (
        h.has(value46, "ok") &&
        (() => {
          let value = value46.ok;
          return h.equal(value?.["saved"], true);
        })()
      ) {
        let value = value46.ok;
        uiLib.toast("Sticker Packs exported");
      } else if (h.has(value46, "denied") || h.has(value46, "error")) {
        let reason = value46.error?.message ?? value46.denied?.reason;
        uiLib.toast(`Couldn't export: ${reason}`);
      } else {
      }
    } else {
    }
  }
  $ask_click() {
    let name = h.map(this.sending, (sending) => h.clone(sending.name)) ?? "";
    this.status = `${name} is ready: click the toast to send it.`;
    uiLib.toast_with(`Click here to send ${name}`, undefined, "send");
    this.$draw_tab();
  }
  $import_reply(tag, answer) {
    let value47;
    {
      const value48 = answer;
      if (h.has(value48, "ok")) {
        let value = value48.ok;
        value47 = value;
      } else if (value48 === "unsupported") {
        this.page_status = "This Yapfast can't open files for plugins yet.";
        return this.$draw_page();
      } else if (h.has(value48, "denied") || h.has(value48, "error")) {
        let reason = value48.error?.message ?? value48.denied?.reason;

        this.page_status = `Couldn't import: ${reason}`;
        this.reading = undefined;
        return this.$draw_page();
      } else if (h.has(value48, "pending")) {
        return;
      }
    }
    if (h.equal(tag, "opened")) {
      if (!h.equal(value47?.["opened"], true)) {
        return;
      }

      let value49 = h.as_u64(value47?.["body"]);
      if (!(value49 != null)) {
        return;
      }
      let body = value49;
      this.reading = [body, []];
      return this.$read_more();
    }

    let value50 = h.take(this.reading, (v) => (this.reading = undefined));
    if (!(value50 != null)) {
      return;
    }
    let body = value50[0];
    let bytes = value50[1];
    let piece = h.and_then(h.as_str(value47?.["data_base64"]), h.base64_decode) ?? "";
    h.extend_from_slice(bytes, piece);
    if (h.equal(value47?.["eof"], true) || h.is_empty(piece)) {
      hostLib.post("http.release", { body: body });
      {
        const value51 = packsLib.import_(h.from_utf8_lossy(bytes));
        if (!h.failed(value51)) {
          let list = value51;
          {
            let count = h.len(list);
            for (const item52 of h.items(list)) {
              let pack = item52;
              this.$add_pack(pack);
            }
            this.page_status = `Imported ${count} pack${(() => {
              if (h.equal(count, 1)) {
                return "";
              } else {
                return "s";
              }
            })()}.`;
            uiLib.toast("Sticker Packs added");
          }
        } else if (h.failed(value51)) {
          let why = value51.failure;
          this.page_status = `Couldn't import: ${why}`;
        }
      }
      return this.$redraw();
    }

    this.reading = [body, bytes];
    this.$read_more();
  }
  $read_more() {
    let value53 = this.reading;
    if (!(value53 != null)) {
      return;
    }
    let body = value53[0];
    let bytes = value53[1];
    let payload = { body: body, offset: h.len(bytes), length: 512 * 1024 };
    this.$ask("http.read", payload, "read");
  }
  $tab_input(id, value, subject) {
    {
      const value54 = id;
      if (value54 === "q") {
        this.query = value;
        this.searching = !h.is_empty(this.query.trim());
        this.page = 0;
      } else if (value54 === "search") {
        this.searching = !h.is_empty(this.query.trim());
        this.page = 0;
      } else if (value54 === "star") {
        this.star_mode = !this.star_mode;
      } else if (value54 === "view.recent") {
        this.$set_view("Recent");
      } else if (value54 === "view.favs") {
        this.$set_view("Favourites");
      } else if (value54 === "page.prev") {
        this.page = h.saturating_sub(this.page, 1);
      } else if (value54 === "page.next") {
        let value55 = this.$shown();
        let stickers = value55[1];
        if ((this.page + 1) * PER_PAGE < h.len(stickers)) {
          this.page += 1;
        }
      } else {
        let value56;
        let index;
        if (
          ((value56 = h.and_then(h.strip_prefix(id, "view.p"), (n) => h.ok(h.parse(n)))), value56 != null) &&
          ((index = value56), true)
        ) {
          this.$set_view({ variant: "Pack", data: index });
        } else {
          let value57;
          let index;
          if (
            ((value57 = h.and_then(h.strip_prefix(id, "s."), (n) => h.ok(h.parse(n)))), value57 != null) &&
            ((index = value57), true)
          ) {
            return this.$pick(index, subject);
          } else {
            return;
          }
        }
      }
    }
    this.$draw_tab();
  }
  $set_view(view) {
    this.view = view;
    this.searching = false;
    this.query = h.clear(this.query);
    this.page = 0;
  }
  $page_input(id, value) {
    const value58 = id;
    if (value58 === "#opened") {
      this.page_open = true;
      this.$draw_page();
    } else if (value58 === "link") {
      this.link = value;
    } else if (value58 === "add") {
      this.$start_add();
    } else if (value58 === "html") {
      this.html = value;
    } else if (value58 === "add.html") {
      const value59 = packsLib.line_pack_in_html(this.html);
      if (value59 != null) {
        let line = value59;

        this.html = h.clear(this.html);
        this.link = (() => {
          const value60 = line;
          if (value60?.variant === "Stickers") {
            let id61 = value60.data;
            return `https://store.line.me/stickershop/product/${id61}/en`;
          } else if (value60?.variant === "Emoji") {
            let id62 = value60.data;
            return `https://store.line.me/emojishop/product/${id62}/en`;
          }
        })();
        this.$start_add();
      } else if (value59 == null) {
        this.page_status = "That HTML isn't a LINE sticker or emoji pack's page.";
        this.$draw_page();
      }
    } else if (value58 === "import") {
      this.$ask(
        "files.open",
        {
          title: "Add sticker packs from a MoreStickers file",
          extensions: ["stickerpack", "stickerpacks", "json"],
        },
        "opened",
      );
    } else if (value58 === "export") {
      let text = packsLib.export_(this.packs);
      if (h.len(text) > MOST_SAVED) {
        this.page_status = `The packs come to ${Math.trunc(h.len(text) / 1024)} KB, more than one save carries (about 740 KB).`;
        return this.$draw_page();
      }

      this.$ask("files.save", { name: "MoreStickers.stickerpacks", text: text }, "saved");
    } else {
      let value63;
      let index;
      if (
        ((value63 = h.and_then(h.strip_prefix(id, "remove."), (n) => h.ok(h.parse(n)))), value63 != null) &&
        ((index = value63), true)
      ) {
        this.$remove_pack(index);
        uiLib.toast("Sticker Pack deleted");
        this.$redraw();
      }
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$load();
    this.$draw_tab();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.$draw_tab();
    }

    for (const item64 of h.items(answers.replies)) {
      let tag = item64[0];
      let answer = item64[1];
      this.$reply(tag, answer);
    }
  }
  $input(_ctx, input) {
    const value65 = input;
    if (
      value65?.kind === "widget" &&
      (() => {
        let slot = value65.slot;
        let id = value65.id;
        let value = value65.value;
        let subject = value65.subject;
        return h.equal(slot, "picker.tab");
      })()
    ) {
      let slot = value65.slot;
      let id = value65.id;
      let value = value65.value;
      let subject = value65.subject;
      this.$tab_input(id, value, subject);
    } else if (
      value65?.kind === "widget" &&
      (() => {
        let slot = value65.slot;
        let id = value65.id;
        let value = value65.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value65.slot;
      let id = value65.id;
      let value = value65.value;
      this.$page_input(id, value);
    } else if (
      value65?.kind === "clicked" &&
      (() => {
        let id = value65.id;
        return h.equal(id, "send");
      })()
    ) {
      let id = value65.id;

      this.asked_at = hostLib.now_ms();
      this.$send_now();
    } else {
    }
  }
}
const plugin = new More();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
