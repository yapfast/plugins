import { post, register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_str as asString,
  cmp,
  discord_Emoji_custom as discord_EmojiCustom,
  discord_emoji_url as discordEmojiUrl,
  filter as filterValue,
  get as getField,
  has as hasField,
  insert,
  is_empty as isEmpty,
  len as lengthOf,
  map as mapValue,
  strip_prefix as stripPrefix,
  trim_matches as trimMatches,
} from "../../kit/helpers";
import { Host } from "../../kit/host";
import { room_parts as roomParts } from "../../kit/text";
import * as ui from "../../kit/ui";
export const OPTIONS = 64;

/** The emoji as Discord writes it in a reaction: `name:id` for a custom one, the characters themselves otherwise. */
export function emoji(name: string, id: string) {
  const [nextName, nextId] = [trimMatches(name.trim(), ":"), id.trim()];
  if (nextId.length === 0) return nextName;
  return discord_EmojiCustom(nextName, nextId, false).key;
}

/** The emoji `servers.details` answered with. */
export function emojisOf(details: Json) {
  const list = getField(details, "emojis");
  const result: Emoji[] = [];
  if (!Array.isArray(list)) return result;
  for (const emoji of list) {
    if (emoji?.available === false || typeof emoji?.id !== "string" || typeof emoji.name !== "string")
      continue;
    result.push(
      Object.assign(new Emoji(), {
        id: emoji.id,
        name: emoji.name,
        animated: emoji.animated === true,
      }),
    );
  }
  return result;
}

export class Emoji {
  id = "";
  name = "";
  animated = false;

  /** Its picture on Discord's CDN. */
  picture() {
    return `${discordEmojiUrl(this.id, this.animated)}?size=48`;
  }
}

const host = new Host();
let room = "";
/** Each server's emoji, as `servers.details` said. */
const emojis: Record<string, Emoji[]> = Object.create(null);
/** Your servers, for the page's picker: id, name, icon. */
let currentServers: [string, string, string][] = [];
/** The page's chosen server (by name) and emoji (by name). */
let currentServer = "";
let currentChosen = "";

function draw() {
  if (host.boolean("button")) {
    const label = host.string("label");
    const nextLabel = label.trim().length === 0 ? "Husk" : label;
    ui.set_slot(
      "message.actions",
      ui.tree([ui.row([ui.tip(ui.icon_button("react", "smile", nextLabel), nextLabel)])]),
    );
  } else {
    ui.clear_slot("message.actions");
  }
}
/** The server's emoji, asking for them the first time. */
function serverEmojis(server: string): Emoji[] | undefined {
  if (!Object.hasOwn(emojis, server)) {
    const entry = host.ask(
      "servers.details",
      {
        server,
      },
      `details:${server}`,
    );
    if (entry != null && hasField(entry, "ok")) {
      const details = entry.ok;
      insert(emojis, server, emojisOf(details));
    }
  }
  return emojis[server];
}

function emojiId() {
  const id = host.string("emoji_id");
  const name = trimMatches(host.string("emoji_name").trim(), ":");
  if (!host.boolean("find_in_server") || id.trim().length === 0) return id;
  const candidate = filterValue(roomParts(room), (item) => {
    const server = item[0];
    return server !== "@me";
  });
  if (candidate == null) return id;
  const server = candidate[0];
  const found = serverEmojis(server)
    ?.slice()
    .reverse()
    .find((emoji) => emoji.name === name);
  if (found != null) {
    return found.id;
  } else return id;
}

function react(message: string) {
  const id = emojiId();
  const nextEmoji = emoji(host.string("emoji_name"), id);
  if (isEmpty(nextEmoji) || message.length === 0) return;
  post("messages.react", {
    room,
    message,
    emoji: nextEmoji,
    add: true,
  });
}

function chosenServer() {
  return mapValue(
    currentServers.find((item) => {
      const name = item[1];
      return name === currentServer;
    }) ?? currentServers?.[0],
    (item) => {
      const id = item[0];
      return id;
    },
  );
}
/** The settings page: the original's three rows, an emoji picked from your servers by its picture (which fills Emoji Name and Emoji ID), then the port's own rows. */
function page() {
  const rows = [ui.row([ui.settings_form(["find_in_server", "emoji_name", "emoji_id"])])];
  const pick = [];
  if (currentServers.length === 0) {
    pick.push(ui.row([ui.muted("Your servers load here.")]));
  } else {
    const options = currentServers.map((item) => {
      const name = item[1];
      const icon = item[2];
      return [name, icon];
    });
    const serverName = currentServers.some((item) => {
      const name = item[1];
      return name === currentServer;
    })
      ? currentServer
      : options[0][0];
    pick.push(ui.row([ui.setting("Server", "", ui.picker_with_icons("server", "", options, serverName))]));
    const selected = chosenServer();
    const list = selected == null ? undefined : emojis[selected];
    if (list == null) {
      pick.push(ui.row([ui.muted("Its emoji load here.")]));
    } else if (list != null && isEmpty(list)) {
      pick.push(ui.row([ui.muted("This server has no custom emoji.")]));
    } else if (list != null) {
      const nextOptions = list
        .slice(0, OPTIONS)
        .map((nextEmoji) => [`:${nextEmoji.name}:`, nextEmoji.picture()]);
      const chosen =
        mapValue(
          nextOptions.find((item) => {
            const name = item[0];
            return name === currentChosen;
          }),
          (item) => {
            const name = item[0];
            return name;
          },
        ) ?? nextOptions[0][0];
      pick.push(
        ui.row([
          ui.setting_with("Emoji", "Fills Emoji Name and Emoji ID.", [
            ui.picker_with_icons("emoji", "", nextOptions, chosen),
            ui.small(ui.secondary("use", "Use")),
          ]),
        ]),
      );
      if (lengthOf(list) > OPTIONS) {
        pick.push(
          ui.row([ui.muted(`${lengthOf(list) - OPTIONS} more not shown: type the name and ID for those.`)]),
        );
      }
    }
  }
  rows.push(...ui.group("Pick from your servers", pick));
  rows.push(ui.row([ui.settings_form(["label", "button"])]));
  ui.set_slot("settings.page", ui.tree(rows));
}

function serversAnswered(answer: Answer) {
  if (!(answer !== "unsupported" && "ok" in answer && Array.isArray(answer.ok))) return;
  const servers = answer.ok;
  currentServers = [];
  for (const server of servers) {
    const id = asString(getField(server, "id")),
      name = asString(getField(server, "name"));
    if (id == null || name == null) continue;
    const icon = asString(getField(server, "icon"));
    currentServers.push([id, name, icon?.startsWith("https://") ? icon : ""]);
  }
  currentServers.sort((a, b) => cmp(a[1].toLowerCase(), b[1].toLowerCase()));
  askChosen();
}
/** Asks for the chosen server's emoji, when not known yet. */
function askChosen() {
  const server = chosenServer();
  if (server != null) {
    serverEmojis(server);
  }
}

function useChosen() {
  const server = chosenServer();
  if (server == null) return;
  const list = emojis[server];
  if (list == null) return;
  const found = list.find((nextEmoji) => `:${nextEmoji.name}:` === currentChosen) ?? list?.[0];
  if (found == null) return;
  host.ask(
    "settings.set",
    {
      key: "emoji_name",
      value: found.name,
    },
    "set",
  );
  host.ask(
    "settings.set",
    {
      key: "emoji_id",
      value: found.id,
    },
    "set",
  );
  ui.toast(`Husk reacts with :${found.name}: now`);
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  let redraw = false;
  for (const [tag, answer] of answers.replies) {
    if (tag === "servers") {
      serversAnswered(answer);
      redraw = true;
    } else {
      const server = stripPrefix(tag, "details:");
      if (server != null && answer !== "unsupported" && "ok" in answer) {
        emojis[server] = emojisOf(answer.ok);
        redraw = true;
      }
    }
  }
  if (answers.touched()) {
    draw();
    redraw = true;
  }
  if (redraw) {
    page();
  }
}

function handleEvent(event: Event) {
  if (event?.kind === "room_selected") {
    room = event.room ?? "";
    if (host.boolean("find_in_server")) {
      const entry = filterValue(roomParts(room), (item) => {
        const server = item[0];
        return server !== "@me";
      });
      if (entry != null) {
        const server = entry[0];
        const nextServer = server;
        serverEmojis(nextServer);
      }
    }
  }
}

register({
  activate() {
    host.load(manifest);
    draw();
    page();
  },
  input(input: Input) {
    if (input.kind === "widget" && input.id === "react") {
      const subject = input.subject;
      react(subject);
    } else if (input.kind === "menu" && input.action === "husk") {
      const target = input.target;
      react(target);
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        const answer = host.ask("servers.list", {}, "servers");
        if (answer != null) {
          serversAnswered(answer);
        }
      } else if (id === "server") {
        currentServer = value;
        currentChosen = "";
        askChosen();
      } else if (id === "emoji") {
        currentChosen = value;
        return;
      } else if (id === "use") {
        useChosen();
      } else {
        return;
      }
      page();
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
