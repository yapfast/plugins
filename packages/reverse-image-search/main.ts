import { register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, settingField, settingFlag, settingRows } from "../../kit/host";
import { discord_id, fill, is_snowflake, url_encode } from "../../kit/text";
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

export function searchAddress(template: string, picture: string) {
  const nextTemplate = template.trim();
  if (!(nextTemplate.startsWith("https://") || nextTemplate.startsWith("http://"))) return;
  const encoded = url_encode(picture);
  return h.contains(nextTemplate, "{url}") || h.contains(nextTemplate, "{raw}")
    ? fill(nextTemplate, [
        ["url", encoded],
        ["raw", picture],
      ])
    : `${nextTemplate}${encoded}`;
}

/** A custom emoji's picture from its key (`name:id`, `<a:name:id>`), as ImageUtilities' "Custom Emojis/Emotes" place; a standard emoji has none. */
export function emojiAddress(key: string) {
  try {
    const emoji = h.requireValue(h.discord_Emoji_parse(key));
    return h.otherwise(emoji.url, () => h.map(emoji.id, (id) => h.discord_emoji_url(id, emoji.animated)));
  } catch (error) {
    return h.propagate(error);
  }
}

/** An attachment's subject, `d:<id>:<index>`, as the message and the index. */
export function attachment(subject: string) {
  try {
    const requireValueResult = h.requireValue(h.rsplit_once(subject, ":"));
    const [message, index] = requireValueResult;
    const nextIndex = h.requireValue(h.ok(h.parse(index)));
    return !h.is_empty(message)
      ? {
          variant: "Attachment",
          message,
          index: nextIndex,
          id: subject,
        }
      : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}

/** An avatar's address at the biggest size, as a still PNG unless it is animated: the CDN takes the format and `size` as asked, and a search engine wants the picture itself, not Yapfast's small copy. */
export function avatarAddress(avatar: string) {
  const lower = avatar.toLowerCase();
  if (!(lower.startsWith("https://cdn.discordapp.com/") || lower.startsWith("https://media.discordapp.net/")))
    return;
  const bare = h.split(avatar, ["?", "#"]).next() ?? avatar;
  let nextBare;
  const stem = h.strip_suffix(bare, ".webp");
  if (stem != null) {
    nextBare = `${stem}.png`;
  } else {
    nextBare = bare;
  }
  return `${nextBare}?size=1024`;
}

/** A sticker's picture, as Discord's media proxy serves it. */
export function stickerAddress(id: string) {
  const nextId = discord_id(id) ?? id;
  return is_snowflake(nextId) ? `https://media.discordapp.net/stickers/${nextId}.png?size=320` : undefined;
}

export class Engine {
  name = "";
  address = "";
}

export class Search {
  host = new Host();
  room = "";

  /** The picture the open dialog is about, and what it offers. */
  picture = "";
  offered: Engine[] = [];

  /** The engines that are on: the built-in ones in order, then your own. */
  engines() {
    let out = h.collect(
      h.map(
        h.filter(h.iter(ENGINES), (item) => {
          const key = item[0];
          return this.host.boolean(key);
        }),
        (item) => {
          const name = item[1];
          const address = item[2];
          return Object.assign(new Engine(), {
            name,
            address,
          });
        },
      ),
    );
    for (const row of settingRows(this.host, "custom")) {
      const name = settingField(row, "name");
      const address = settingField(row, "url");
      if (settingFlag(row, "on", true) && address.trim().length !== 0) {
        const nextName = name.trim().length === 0 ? address : name;
        out.push(
          Object.assign(new Engine(), {
            name: nextName,
            address,
          }),
        );
      }
    }
    return out;
  }

  /** The open conversation: the last one selected (a plugin that starts with one open hears of it first, with `start: true`). */
  openRoom() {
    return this.room;
  }

  start(wanted: any) {
    if (wanted?.variant === "Attachment") {
      const message = wanted.message;
      const index = wanted.index;
      const id = wanted.id;
      const tag = `message:${index}:${id}`;
      const room = this.openRoom();
      const answer = this.host.ask(
        "messages.get",
        {
          room,
          message,
        },
        tag,
      );
      if (answer != null) {
        this.handleReply(tag, answer);
      }
    } else if (wanted?.variant === "Emoji") {
      const key = wanted.data;
      const emojiAddressResult = emojiAddress(key);
      if (emojiAddressResult != null) {
        const address = emojiAddressResult;
        this.withFound(address, "this emoji");
      } else {
        uiLib.toast("That emoji has no picture to search");
      }
    } else if (wanted?.variant === "Sticker") {
      const id = wanted.data;
      const stickerAddressResult = stickerAddress(id);
      if (stickerAddressResult != null) {
        const address = stickerAddressResult;
        this.withFound(address, "this sticker");
      } else {
        uiLib.toast("That sticker has no picture to search");
      }
    } else if (wanted?.variant === "Avatar") {
      const person = wanted.data;
      const tag = `avatar:${person}`;
      const answer = this.host.ask(
        "people.get",
        {
          person,
        },
        tag,
      );
      if (answer != null) {
        this.handleReply(tag, answer);
      }
    } else if (wanted?.variant === "Server") {
      const server = wanted.data;
      const tag = `servers:${server}`;
      const answer = this.host.ask("servers.list", {}, tag);
      if (answer != null) {
        this.handleReply(tag, answer);
      }
    }
  }

  handleReply(tag: string, answer: Answer) {
    try {
      let entry;
      if (h.has(answer, "ok")) {
        const value = answer.ok;
        entry = value;
      } else if (h.has(answer, "error") || h.has(answer, "denied")) {
        const message = h.reason(answer);
        uiLib.toast(`Couldn't find the picture: ${message}`);
        return;
      } else {
        return;
      }
      const rest = h.strip_prefix(tag, "message:");
      if (rest != null) {
        const nextEntry = h.split_once(rest, ":") ?? [rest, ""];
        const [index, id] = nextEntry;
        const nextIndex = h.parse(index) ?? h.MAX;
        const files = h.clone(h.as_array(h.get(entry, "attachments"))) ?? [];
        const file = h.otherwise(
          h.find(h.iter(files), (file) => h.equal(h.as_str(file?.id), id)),
          () => h.get(files, nextIndex),
        );
        const andThenResult = h.and_then(file, (nextFile) => {
          try {
            return [h.requireValue(h.as_str(nextFile?.media)), h.as_str(nextFile?.name) ?? "this picture"];
          } catch (error) {
            return h.propagate(error);
          }
        });
        if (
          andThenResult != null &&
          (() => {
            const [address] = andThenResult;
            return h.starts_with(address, "https://");
          })()
        ) {
          const [address, name] = andThenResult;
          this.withFound(address, name);
        } else {
          uiLib.toast("That picture has no address a search engine could open");
        }
      } else if (tag.startsWith("avatar:")) {
        const name =
          h.as_str(h.get(entry, "display_name")) ?? h.as_str(h.get(entry, "name")) ?? "this person";
        const andThenResult = h.and_then(h.as_str(h.get(entry, "avatar")), avatarAddress);
        if (andThenResult != null) {
          const address = andThenResult;
          this.withFound(address, `${name}'s avatar`);
        } else {
          uiLib.toast(`Yapfast has no picture of ${name}'s avatar to search`);
        }
      } else {
        const server = h.strip_prefix(tag, "servers:");
        if (server != null) {
          const bare = discord_id(server) ?? server;
          const icon = h.find_map(h.iter(h.as_array(entry)), (one) => {
            try {
              const id = h.requireValue(h.as_str(one?.id));
              return h.equal(discord_id(id) ?? id, bare)
                ? [h.as_str(one?.icon), h.as_str(one?.name) ?? "this server"]
                : undefined;
            } catch (error) {
              return h.propagate(error);
            }
          });
          if (icon != null && icon[0] != null) {
            const [address, name] = icon;
            const sized = h.contains(address, "?") ? address : `${address}?size=1024`;
            this.withFound(sized, `${name}'s icon`);
          } else if (icon != null && icon[0] == null) {
            uiLib.toast("That server has no icon");
          } else if (icon == null) {
            uiLib.toast("Yapfast doesn't know that server");
          }
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** The picture is known: open the engines, or offer them. */
  withFound(picture: string, what: string) {
    const engines = this.engines();
    if (engines.length === 0) {
      uiLib.toast("No search engine is on: turn some on in the plugin's settings");
      return;
    }
    const row = this.host.string("row");
    if (row === "all") {
      this.openAll(picture, what, engines);
    } else if (row === "pick") {
      this.offer(picture, what, engines);
    } else {
      const findResult = ENGINES.find((item) => {
        const k = item[0];
        return k === row;
      });
      if (findResult != null) {
        const name = findResult[1];
        const address = findResult[2];
        if (
          !this.open(
            picture,
            Object.assign(new Engine(), {
              name,
              address,
            }),
          )
        ) {
          this.offer(picture, what, engines);
        }
      } else {
        this.offer(picture, what, engines);
      }
    }
  }

  /** Vencord's Search Image submenu as a dialog: each engine a row, then All. */
  offer(picture: string, what: string, engines: Engine[]) {
    let rows = [uiLib.row([uiLib.title("Search Image")]), uiLib.row([uiLib.muted(uiLib.clip(what, 120))])];
    rows = h.extended(
      rows,
      h.map(h.enumerate(h.iter(engines)), (item) => {
        const [index, engine] = item;
        return uiLib.row([
          uiLib.glyph("search", "muted"),
          uiLib.list_choice(`engine.${index}`, "", engine.name, "", false, false),
        ]);
      }),
    );
    if (this.host.boolean("all_row") && engines.length > 1) {
      rows.push(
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

  /** Opens one engine; false when Yapfast refused because the click is too old by now (the server list answered late), which the list then asks again. */
  open(picture: string, engine: Engine) {
    const searchAddressResult = searchAddress(engine.address, picture);
    if (searchAddressResult != null) {
      const url = searchAddressResult;
      return !(() => {
        const askResult = this.host.ask(
          "open.url",
          {
            url,
          },
          "opened",
        );
        return askResult != null && h.has(askResult, "denied");
      })();
    } else {
      uiLib.toast(`${engine.name}'s address doesn't start with https://`);
      return true;
    }
  }

  openAll(picture: string, what: string, engines: Engine[]) {
    for (const engine of engines) {
      if (!this.open(picture, engine)) return this.offer(picture, what, h.clone(engines));
    }
  }

  page() {
    const builtin = ENGINES.map((item) => item[0]);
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

  activate() {
    this.host.load(manifest);
    this.page();
  }

  handleResults(ctx: Batch) {
    for (const item of this.host.absorb(ctx).replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
    }
  }

  handleInput(ctx: Input, input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      let wanted;
      if (action === "image") {
        wanted = attachment(target);
      } else if (action === "sticker") {
        wanted = {
          variant: "Sticker",
          data: target,
        };
      } else if (action === "server") {
        wanted = {
          variant: "Server",
          data: target,
        };
      } else if (action === "avatar") {
        wanted = {
          variant: "Avatar",
          data: target,
        };
      } else if (action === "emoji") {
        wanted = {
          variant: "Emoji",
          data: h.map_or(ctx.emoji, target, (emoji) => h.emojiMarkup(emoji)),
        };
      } else {
        wanted = undefined;
      }
      const nextWanted = wanted;
      if (nextWanted != null) {
        this.start(nextWanted);
      } else {
        uiLib.toast("That isn't a picture this plugin can search");
      }
    } else if (input.kind === "widget" && input.slot === "settings.page" && input.id === "#opened") {
      this.page();
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const picture = this.picture;
      if (id === "engine.all") {
        const engines = h.clone(this.offered);
        this.openAll(picture, "This picture", engines);
      } else {
        const engine = h.clone(
          h.and_then(
            h.and_then(h.strip_prefix(id, "engine."), (n) => h.ok(h.parse(n))),
            (n) => h.get(this.offered, n),
          ),
        );
        if (engine != null) {
          this.open(picture, engine);
        }
      }
    }
  }
}

const plugin = new Search();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input, input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
