import { register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  MAX,
  asArray,
  asString,
  parseEmoji,
  discordEmojiUrl,
  emojiMarkup,
  getField,
  hasField,
  parseInteger,
  answerReason,
  splitLast as rsplitOnce,
  splitOnce,
  stripPrefix,
  stripSuffix,
} from "../../kit/helpers";
import { Host, settingField, settingFlag, settingRows } from "../../kit/host";
import { discordId, fill, isSnowflake, urlEncode } from "../../kit/text";
import * as ui from "../../kit/ui";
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
  const encoded = urlEncode(picture);
  return nextTemplate.includes("{url}") || nextTemplate.includes("{raw}")
    ? fill(nextTemplate, [
        ["url", encoded],
        ["raw", picture],
      ])
    : `${nextTemplate}${encoded}`;
}

/** A custom emoji's picture from its key (`name:id`, `<a:name:id>`), as ImageUtilities' "Custom Emojis/Emotes" place; a standard emoji has none. */
export function emojiAddress(key: string) {
  const emoji = parseEmoji(key);
  if (emoji == null) return;
  if ("url" in emoji) return emoji.url ?? discordEmojiUrl(emoji.id, emoji.animated);
}

/** An attachment's subject, `d:<id>:<index>`, as the message and the index. */
export function attachment(subject: string): SearchTarget | undefined {
  const result = rsplitOnce(subject, ":");
  if (result == null) return;
  const [message, index] = result;
  const nextIndex = parseInteger(index);
  if (nextIndex == null) return;
  return !!message?.length
    ? {
        variant: "Attachment",
        message,
        index: nextIndex,
        id: subject,
      }
    : undefined;
}

/** An avatar's address at the biggest size, as a still PNG unless it is animated: the CDN takes the format and `size` as asked, and a search engine wants the picture itself, not Yapfast's small copy. */
export function avatarAddress(avatar: string) {
  const lower = avatar.toLowerCase();
  if (!(lower.startsWith("https://cdn.discordapp.com/") || lower.startsWith("https://media.discordapp.net/")))
    return;
  const bare = avatar.split(/[?#]/, 1)[0] ?? avatar;
  let nextBare;
  const stem = stripSuffix(bare, ".webp");
  if (stem != null) {
    nextBare = `${stem}.png`;
  } else {
    nextBare = bare;
  }
  return `${nextBare}?size=1024`;
}

/** A sticker's picture, as Discord's media proxy serves it. */
export function stickerAddress(id: string) {
  const nextId = discordId(id) ?? id;
  return isSnowflake(nextId) ? `https://media.discordapp.net/stickers/${nextId}.png?size=320` : undefined;
}
export class Engine {
  name = "";
  address = "";
}
const host = new Host();
let currentRoom = "";

/** The picture the open dialog is about, and what it offers. */
let currentPicture = "";
let offered: Engine[] = [];

/** The engines that are on: the built-in ones in order, then your own. */
function enabledEngines() {
  const out = ENGINES.filter(([key]) => host.boolean(key)).map(([, name, address]) =>
    Object.assign(new Engine(), {
      name,
      address,
    }),
  );
  for (const row of settingRows(host, "custom")) {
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
function openRoom() {
  return currentRoom;
}
type SearchTarget =
  | {
      variant: "Attachment";
      message: string;
      index: number;
      id: string;
    }
  | {
      variant: "Emoji" | "Sticker" | "Avatar" | "Server";
      data: string;
    };
function start(wanted: SearchTarget) {
  if (wanted?.variant === "Attachment") {
    const message = wanted.message;
    const index = wanted.index;
    const id = wanted.id;
    const tag = `message:${index}:${id}`;
    const room = openRoom();
    const answer = host.ask(
      "messages.get",
      {
        room,
        message,
      },
      tag,
    );
    if (answer != null) {
      handleReply(tag, answer);
    }
  } else if (wanted?.variant === "Emoji") {
    const key = wanted.data;
    const address = emojiAddress(key);
    if (address != null) {
      withFound(address, "this emoji");
    } else {
      ui.toast("That emoji has no picture to search");
    }
  } else if (wanted?.variant === "Sticker") {
    const id = wanted.data;
    const address = stickerAddress(id);
    if (address != null) {
      withFound(address, "this sticker");
    } else {
      ui.toast("That sticker has no picture to search");
    }
  } else if (wanted?.variant === "Avatar") {
    const person = wanted.data;
    const tag = `avatar:${person}`;
    const answer = host.ask(
      "people.get",
      {
        person,
      },
      tag,
    );
    if (answer != null) {
      handleReply(tag, answer);
    }
  } else if (wanted?.variant === "Server") {
    const server = wanted.data;
    const tag = `servers:${server}`;
    const answer = host.ask("servers.list", {}, tag);
    if (answer != null) {
      handleReply(tag, answer);
    }
  }
}
function handleReply(tag: string, answer: Answer) {
  let entry;
  if (hasField(answer, "ok")) {
    const value = answer.ok;
    entry = value;
  } else if (hasField(answer, "error") || hasField(answer, "denied")) {
    const message = answerReason(answer);
    ui.toast(`Couldn't find the picture: ${message}`);
    return;
  } else {
    return;
  }
  const rest = stripPrefix(tag, "message:");
  if (rest != null) {
    const nextEntry = splitOnce(rest, ":") ?? [rest, ""];
    const [index, id] = nextEntry;
    const nextIndex = parseInteger(index) ?? MAX;
    const files = asArray(getField(entry, "attachments")) ?? [];
    const file = files.find((file) => asString(file?.id) === id) ?? files[nextIndex];
    const address = asString(file?.media);
    if (address?.startsWith("https://")) {
      const name = asString(file?.name) ?? "this picture";
      withFound(address, name);
    } else {
      ui.toast("That picture has no address a search engine could open");
    }
  } else if (tag.startsWith("avatar:")) {
    const name =
      asString(getField(entry, "display_name")) ?? asString(getField(entry, "name")) ?? "this person";
    const avatar = asString(getField(entry, "avatar"));
    const address = avatar == null ? undefined : avatarAddress(avatar);
    if (address != null) {
      withFound(address, `${name}'s avatar`);
    } else {
      ui.toast(`Yapfast has no picture of ${name}'s avatar to search`);
    }
  } else {
    const server = stripPrefix(tag, "servers:");
    if (server != null) {
      const bare = discordId(server) ?? server;
      const match = asArray(entry)?.find((one) => {
        const id = asString(one?.id);
        return id != null && (discordId(id) ?? id) === bare;
      });
      const address = asString(match?.icon);
      if (!match) ui.toast("Yapfast doesn't know that server");
      else if (address == null) ui.toast("That server has no icon");
      else {
        const name = asString(match.name) ?? "this server";
        withFound(address.includes("?") ? address : `${address}?size=1024`, `${name}'s icon`);
      }
    }
  }
}

/** The picture is known: open the engines, or offer them. */
function withFound(picture: string, what: string) {
  const engines = enabledEngines();
  if (engines.length === 0) {
    ui.toast("No search engine is on: turn some on in the plugin's settings");
    return;
  }
  const row = host.string("row");
  if (row === "all") {
    openAll(picture, what, engines);
  } else if (row === "pick") {
    offer(picture, what, engines);
  } else {
    const match = ENGINES.find(([k]) => k === row);
    if (match != null) {
      const name = match[1];
      const address = match[2];
      if (
        !open(
          picture,
          Object.assign(new Engine(), {
            name,
            address,
          }),
        )
      ) {
        offer(picture, what, engines);
      }
    } else {
      offer(picture, what, engines);
    }
  }
}

/** Vencord's Search Image submenu as a dialog: each engine a row, then All. */
function offer(picture: string, what: string, engines: Engine[]) {
  const rows = [ui.row([ui.title("Search Image")]), ui.row([ui.muted(ui.clip(what, 120))])];
  rows.push(
    ...engines.map((engine, index) =>
      ui.row([
        ui.glyph("search", "muted"),
        ui.listChoice(`engine.${index}`, "", engine.name, "", false, false),
      ]),
    ),
  );
  if (host.boolean("all_row") && engines.length > 1) {
    rows.push(
      ui.row([
        ui.glyph("globe", "muted"),
        ui.tip(
          ui.listChoice("engine.all", "", "All", "", false, false),
          "Open every engine that is on, each in its own tab",
        ),
      ]),
    );
  }
  currentPicture = picture;
  offered = engines;
  ui.dialog(ui.tree(rows));
}

/** Opens one engine; false when Yapfast refused because the click is too old by now (the server list answered late), which the list then asks again. */
function open(picture: string, engine: Engine) {
  const url = searchAddress(engine.address, picture);
  if (url != null) {
    const reply = host.ask(
      "open.url",
      {
        url,
      },
      "opened",
    );
    return !hasField(reply, "denied");
  } else {
    ui.toast(`${engine.name}'s address doesn't start with https://`);
    return true;
  }
}
function openAll(picture: string, what: string, engines: Engine[]) {
  for (const engine of engines) {
    if (!open(picture, engine)) return offer(picture, what, engines);
  }
}
function page() {
  const builtin = ENGINES.map((item) => item[0]);
  const rows = [
    ui.row([
      ui.muted(
        "A picture's, a sticker's, a reaction's (custom emoji), a server's and a person's menu get a Search row. Each engine is sent the picture's address, never the picture or anything else.",
      ),
    ]),
  ];
  rows.push(...ui.group("The menu row", [ui.row([ui.settingsForm(["row", "all_row"])])]));
  rows.push(...ui.group("Reverse Image Search Engines", [ui.row([ui.settingsForm(builtin)])]));
  rows.push(...ui.group("Your own engines", [ui.row([ui.settingsForm(["custom"])])]));
  ui.setSlot("settings.page", ui.tree(rows));
}
function activate(): undefined {
  host.load(manifest);
  page();
}
function handleResults(ctx: Batch) {
  for (const [tag, answer] of host.absorb(ctx).replies) {
    handleReply(tag, answer);
  }
}
function handleEvent(event: Event) {
  if (event.kind === "room_selected") {
    currentRoom = event.room ?? "";
  }
}
function handleInput(input: Input): undefined {
  if (input.kind === "menu") {
    const action = input.action;
    const target = input.target;
    let wanted: SearchTarget | undefined;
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
        data: input.emoji == null ? target : emojiMarkup(input.emoji),
      };
    } else {
      wanted = undefined;
    }
    const nextWanted = wanted;
    if (nextWanted != null) {
      start(nextWanted);
    } else {
      ui.toast("That isn't a picture this plugin can search");
    }
  } else if (input.kind === "widget" && input.slot === "settings.page" && input.id === "#opened") {
    page();
  } else if (input.kind === "widget" && input.slot === "dialog") {
    const id = input.id;
    const picture = currentPicture;
    if (id === "engine.all") {
      const engines = offered;
      openAll(picture, "This picture", engines);
    } else {
      const matchedValue2 = stripPrefix(id, "engine.");
      const matchedValue3 = matchedValue2 == null ? undefined : parseInteger(matchedValue2);
      const engine = matchedValue3 == null ? undefined : offered[matchedValue3];
      if (engine != null) {
        open(picture, engine);
      }
    }
  }
}
register({
  activate,
  input: handleInput,
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
