import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const ENGINES = [
  ["google_lens", "Google", "https://lens.google.com/uploadbyurl?url={url}"],
  ["yandex", "Yandex", "https://yandex.com/images/search?rpt=imageview&url={url}"],
  ["saucenao", "SauceNAO", "https://saucenao.com/search.php?url={url}"],
  ["iqdb", "IQDB", "https://iqdb.org/?url={url}"],
  ["bing", "Bing", "https://www.bing.com/images/search?view=detailv2&iss=sbi&q=imgurl:{url}"],
  ["tineye", "TinEye", "https://tineye.com/search?url={url}"],
  ["imgops", "ImgOps", "https://imgops.com/start?url={url}"],
  ["google", "Google Images", "https://www.google.com/searchbyimage?sbisrc=cr_1&image_url={url}"],
  ["baidu", "Baidu", "https://image.baidu.com/pcdutu?queryImageUrl={url}"],
  ["sogou", "Sogou", "https://pic.sogou.com/ris?flag=1&drag=0&query={url}"],
  ["karmadecay", "KarmaDecay (Reddit)", "https://karmadecay.com/search?q={url}"],
  ["tracemoe", "trace.moe (anime scenes)", "https://trace.moe/?url={url}"],
  ["ascii2d", "ascii2d", "https://ascii2d.net/search/url/{url}"],
];
export function search_address(template, picture) {
  let template1 = template.trim();
  if (!(h.starts_with(template1, "https://") || h.starts_with(template1, "http://"))) {
    return undefined;
  }

  let encoded = textLib.url_encode(picture);
  return (() => {
    if (h.contains(template1, "{url}") || h.contains(template1, "{raw}")) {
      return textLib.fill(template1, [
        ["url", encoded],
        ["raw", picture],
      ]);
    } else {
      return `${template1}${encoded}`;
    }
  })();
}
export function emoji_address(key) {
  try {
    let emoji = h.requireValue(h.discord_Emoji_parse(key));
    return h.otherwise(emoji.url, () => h.map(emoji.id, (id) => h.discord_emoji_url(id, emoji.animated)));
  } catch (error) {
    return h.propagate(error);
  }
}
export function attachment(subject) {
  try {
    let value2 = h.requireValue(h.rsplit_once(subject, ":"));
    let message = value2[0];
    let index = value2[1];
    let index3 = h.requireValue(h.ok(h.parse(index)));
    return !h.is_empty(message)
      ? (() => ({ variant: "Attachment", ...{ message: message, index: index3, id: subject } }))()
      : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export function avatar_address(avatar) {
  let lower = avatar.toLowerCase();
  if (!(
    h.starts_with(lower, "https://cdn.discordapp.com/") ||
    h.starts_with(lower, "https://media.discordapp.net/")
  )) {
    return undefined;
  }

  let bare = h.split(avatar, ["?", "#"]).next() ?? avatar;
  let bare4;
  {
    const value5 = h.strip_suffix(bare, ".webp");
    if (value5 != null) {
      let stem = value5;
      bare4 = `${stem}.png`;
    } else if (value5 == null) {
      bare4 = bare;
    }
  }
  return `${bare4}?size=1024`;
}
export function sticker_address(id) {
  let id6 = textLib.discord_id(id) ?? id;
  return textLib.is_snowflake(id6)
    ? (() => `https://media.discordapp.net/stickers/${id6}.png?size=320`)()
    : undefined;
}
export class Engine {
  name = "";
  address = "";
}
export class Search {
  host = new hostLib.Host();
  room = "";
  picture = "";
  offered = [];
  $engines() {
    let out = h.collect(
      h.map(
        h.filter(h.iter(ENGINES), (arg8) => {
          let key = arg8[0];
          return this.host.boolean(key);
        }),
        (arg7) => {
          let name = arg7[1];
          let address = arg7[2];
          return Object.assign(new Engine(), { name: name, address: address });
        },
      ),
    );
    for (const item9 of h.items(hostLib.rows(this.host, "custom"))) {
      let row = item9;
      let name = hostLib.field(row, "name");
      let address = hostLib.field(row, "url");
      if (hostLib.flag(row, "on", true) && !h.is_empty(address.trim())) {
        let name10;
        if (h.is_empty(name.trim())) {
          name10 = h.clone(address);
        } else {
          name10 = name;
        }

        out = h.append(out, Object.assign(new Engine(), { name: name10, address: address }));
      }
    }
    return out;
  }
  $open_room() {
    return h.clone(this.room);
  }
  $start(wanted) {
    const value11 = wanted;
    if (value11?.variant === "Attachment") {
      let message = value11.message;
      let index = value11.index;
      let id = value11.id;
      {
        let tag = `message:${index}:${id}`;
        let room = this.$open_room();
        {
          let answer = this.host.ask("messages.get", { room: room, message: message }, tag);
          if (answer != null) {
            this.$reply(tag, answer);
          }
        }
      }
    } else if (value11?.variant === "Emoji") {
      let key = value11.data;
      {
        const value13 = emoji_address(key);
        if (value13 != null) {
          let address = value13;
          this.$found(address, "this emoji");
        } else if (value13 == null) {
          uiLib.toast("That emoji has no picture to search");
        }
      }
    } else if (value11?.variant === "Sticker") {
      let id = value11.data;
      {
        const value14 = sticker_address(id);
        if (value14 != null) {
          let address = value14;
          this.$found(address, "this sticker");
        } else if (value14 == null) {
          uiLib.toast("That sticker has no picture to search");
        }
      }
    } else if (value11?.variant === "Avatar") {
      let person = value11.data;
      {
        let tag = `avatar:${person}`;
        {
          let answer = this.host.ask("people.get", { person: person }, tag);
          if (answer != null) {
            this.$reply(tag, answer);
          }
        }
      }
    } else if (value11?.variant === "Server") {
      let server = value11.data;
      {
        let tag = `servers:${server}`;
        {
          let answer = this.host.ask("servers.list", {}, tag);
          if (answer != null) {
            this.$reply(tag, answer);
          }
        }
      }
    }
  }
  $reply(tag, answer) {
    try {
      let value17;
      {
        const value18 = answer;
        if (h.has(value18, "ok")) {
          let value = value18.ok;
          value17 = value;
        } else if (h.has(value18, "error") || h.has(value18, "denied")) {
          let message = value18.error?.message ?? value18.denied?.reason;

          uiLib.toast(`Couldn't find the picture: ${message}`);
          return;
        } else {
          return;
        }
      }
      {
        let rest = h.strip_prefix(tag, "message:");
        if (rest != null) {
          let value20 = h.split_once(rest, ":") ?? [rest, ""];
          let index = value20[0];
          let id = value20[1];
          let index21 = h.parse(index) ?? h.MAX;
          let files = h.clone(h.as_array(value17?.["attachments"])) ?? [];
          let file = h.otherwise(
            h.find(h.iter(files), (file) => h.equal(h.as_str(file?.["id"]), id)),
            () => h.get(files, index21),
          );
          {
            const value22 = h.and_then(file, (file23) => {
              try {
                return [
                  h.requireValue(h.as_str(file23?.["media"])),
                  h.as_str(file23?.["name"]) ?? "this picture",
                ];
              } catch (error) {
                return h.propagate(error);
              }
            });
            if (
              value22 != null &&
              (() => {
                let address = value22[0];
                let name = value22[1];
                return h.starts_with(address, "https://");
              })()
            ) {
              let address = value22[0];
              let name = value22[1];
              this.$found(address, name);
            } else {
              uiLib.toast("That picture has no address a search engine could open");
            }
          }
        } else {
          if (h.starts_with(tag, "avatar:")) {
            let name = h.as_str(value17?.["display_name"]) ?? h.as_str(value17?.["name"]) ?? "this person";
            {
              const value24 = h.and_then(h.as_str(value17?.["avatar"]), avatar_address);
              if (value24 != null) {
                let address = value24;
                this.$found(address, `${name}'s avatar`);
              } else if (value24 == null) {
                uiLib.toast(`Yapfast has no picture of ${name}'s avatar to search`);
              }
            }
          } else {
            let server = h.strip_prefix(tag, "servers:");
            if (server != null) {
              let bare = textLib.discord_id(server) ?? server;
              let icon = h.find_map(h.iter(h.as_array(value17)), (one) => {
                try {
                  let id = h.requireValue(h.as_str(one?.["id"]));
                  return h.equal(textLib.discord_id(id) ?? id, bare)
                    ? (() => [
                        h.map(h.as_str(one?.["icon"]), h.to_owned),
                        h.as_str(one?.["name"]) ?? "this server",
                      ])()
                    : undefined;
                } catch (error) {
                  return h.propagate(error);
                }
              });
              {
                const value26 = icon;
                if (value26 != null && value26[0] != null) {
                  let address = value26[0];
                  let name = value26[1];
                  {
                    let sized27;
                    if (h.contains(address, "?")) {
                      sized27 = address;
                    } else {
                      sized27 = `${address}?size=1024`;
                    }

                    this.$found(sized27, `${name}'s icon`);
                  }
                } else if (value26 != null && value26[0] == null) {
                  uiLib.toast("That server has no icon");
                } else if (value26 == null) {
                  uiLib.toast("Yapfast doesn't know that server");
                }
              }
            }
          }
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $found(picture, what) {
    let engines = this.$engines();
    if (h.is_empty(engines)) {
      uiLib.toast("No search engine is on: turn some on in the plugin's settings");
      return;
    }

    let row = this.host.string("row");
    {
      const value28 = h.as_str(row);
      if (value28 === "all") {
        this.$open_all(picture, what, engines);
      } else if (value28 === "pick") {
        this.$offer(picture, what, engines);
      } else {
        let key = value28;
        {
          const value29 = h.find(h.iter(ENGINES), (arg30) => {
            let k = arg30[0];
            return h.equal(k, key);
          });
          if (value29 != null) {
            let name = value29[1];
            let address = value29[2];

            if (!this.$open(picture, Object.assign(new Engine(), { name: name, address: address }))) {
              this.$offer(picture, what, engines);
            }
          } else if (value29 == null) {
            this.$offer(picture, what, engines);
          }
        }
      }
    }
  }
  $offer(picture, what, engines) {
    let rows = [uiLib.row([uiLib.title("Search Image")]), uiLib.row([uiLib.muted(uiLib.clip(what, 120))])];
    rows = h.extended(
      rows,
      h.map(h.enumerate(h.iter(engines)), (arg31) => {
        let index = arg31[0];
        let engine = arg31[1];
        return uiLib.row([
          uiLib.glyph("search", "muted"),
          uiLib.list_choice(`engine.${index}`, "", engine.name, "", false, false),
        ]);
      }),
    );
    if (this.host.boolean("all_row") && h.len(engines) > 1) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.glyph("globe", "muted"),
          uiLib.tip(
            uiLib.list_choice("engine.all", "", "All", "", false, false),
            "Open every engine that is on, each in its own tab",
          ),
        ]),
      );
    }

    this.picture = picture;
    this.offered = engines;
    uiLib.dialog(uiLib.tree(rows));
  }
  $open(picture, engine) {
    const value32 = search_address(engine.address, picture);
    if (value32 != null) {
      let url = value32;
      return !(() => {
        const value33 = this.host.ask("open.url", { url: url }, "opened");
        if (value33 != null && h.has(value33, "denied")) {
          return true;
        } else {
          return false;
        }
      })();
    } else if (value32 == null) {
      uiLib.toast(`${engine.name}'s address doesn't start with https://`);
      return true;
    }
  }
  $open_all(picture, what, engines) {
    for (const item34 of h.items(engines)) {
      let engine = item34;
      if (!this.$open(picture, engine)) {
        return this.$offer(picture, what, h.clone(engines));
      }
    }
  }
  $page() {
    let builtin = h.collect(
      h.map(h.iter(ENGINES), (arg35) => {
        let key = arg35[0];
        return key;
      }),
    );
    let rows = [
      uiLib.row([
        uiLib.muted(
          "A picture's, a sticker's, a reaction's (custom emoji), a server's and a person's menu get a Search row. Each engine is sent the picture's address, never the picture or anything else.",
        ),
      ]),
    ];
    rows = h.extended(
      rows,
      uiLib.group("The menu row", [uiLib.row([uiLib.settings_form(["row", "all_row"])])]),
    );
    rows = h.extended(
      rows,
      uiLib.group("Reverse Image Search Engines", [uiLib.row([uiLib.settings_form(builtin)])]),
    );
    rows = h.extended(rows, uiLib.group("Your own engines", [uiLib.row([uiLib.settings_form(["custom"])])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    for (const item36 of h.items(this.host.absorb(ctx).replies)) {
      let tag = item36[0];
      let answer = item36[1];
      this.$reply(tag, answer);
    }
  }
  $event(_ctx, event) {
    {
      let value37;
      if (((value37 = event), value37?.kind === "room_selected")) {
        this.room = event.room ?? "";
      }
    }
    return undefined;
  }
  $input(ctx, input) {
    const value38 = input;
    if (value38?.kind === "menu") {
      let action = value38.action;
      let target = value38.target;
      {
        let wanted39;
        {
          const value40 = h.as_str(action);
          if (value40 === "image") {
            wanted39 = attachment(target);
          } else if (value40 === "sticker") {
            wanted39 = { variant: "Sticker", data: target };
          } else if (value40 === "server") {
            wanted39 = { variant: "Server", data: target };
          } else if (value40 === "avatar") {
            wanted39 = { variant: "Avatar", data: target };
          } else if (value40 === "emoji") {
            wanted39 = {
              variant: "Emoji",
              data: h.map_or(ctx.emoji, target, (emoji) => h.emojiMarkup(emoji)),
            };
          } else {
            wanted39 = undefined;
          }
        }
        {
          const value41 = wanted39;
          if (value41 != null) {
            let wanted42 = value41;
            this.$start(wanted42);
          } else if (value41 == null) {
            uiLib.toast("That isn't a picture this plugin can search");
          }
        }
      }
    } else if (
      value38?.kind === "widget" &&
      (() => {
        let slot = value38.slot;
        let id = value38.id;
        return h.equal(slot, "settings.page") && h.equal(id, "#opened");
      })()
    ) {
      let slot = value38.slot;
      let id = value38.id;
      this.$page();
    } else if (
      value38?.kind === "widget" &&
      (() => {
        let slot = value38.slot;
        let id = value38.id;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value38.slot;
      let id = value38.id;
      {
        let picture = h.clone(this.picture);
        if (h.equal(id, "engine.all")) {
          let engines = h.clone(this.offered);
          this.$open_all(picture, "This picture", engines);
        } else {
          let value43;
          let engine;
          if (
            ((value43 = h.clone(
              h.and_then(
                h.and_then(h.strip_prefix(id, "engine."), (n) => h.ok(h.parse(n))),
                (n) => h.get(this.offered, n),
              ),
            )),
            value43 != null) &&
            ((engine = value43), true)
          ) {
            this.$open(picture, engine);
          }
        }
      }
    } else {
    }
  }
}
const plugin = new Search();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
