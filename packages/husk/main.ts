import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, post } from "../../kit/host";
import { room_parts } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const OPTIONS = 64;

/** The emoji as Discord writes it in a reaction: `name:id` for a custom one, the characters themselves otherwise. */
export function emoji(name: string, id: string) {
  const entry = [h.trim_matches(name.trim(), ":"), id.trim()] as const;
  const [nextName, nextId] = entry;
  if (nextId.length === 0) return nextName;
  return h.discord_Emoji_custom(nextName, nextId, false).key;
}

/** The emoji `servers.details` answered with. */
export function emojisOf(details: Json) {
  try {
    return h.collect(
      h.filter_map(
        h.filter(h.iter(h.as_array(h.get(details, "emojis"))), (nextEmoji) => nextEmoji?.available !== false),
        (nextEmoji) => {
          try {
            return Object.assign(new Emoji(), {
              id: h.requireValue(h.as_str(nextEmoji?.id)),
              name: h.requireValue(h.as_str(nextEmoji?.name)),
              animated: nextEmoji?.animated === true,
            });
          } catch (error) {
            return h.propagate(error);
          }
        },
      ),
    );
  } catch (error) {
    return h.propagate(error);
  }
}

export class Emoji {
  id = "";
  name = "";
  animated = false;

  /** Its picture on Discord's CDN. */
  picture() {
    return `${h.discord_emoji_url(this.id, this.animated)}?size=48`;
  }
}

export class Husk {
  host = new Host();
  room = "";

  /** Each server's emoji, as `servers.details` said. */
  emojis: Record<string, Emoji[]> = Object.create(null);

  /** Your servers, for the page's picker: id, name, icon. */
  servers: [string, string, string][] = [];

  /** The page's chosen server (by name) and emoji (by name). */
  server = "";
  chosen = "";

  draw() {
    if (this.host.boolean("button")) {
      const label = this.host.string("label");
      const nextLabel = label.trim().length === 0 ? "Husk" : label;
      uiLib.set_slot(
        "message.actions",
        uiLib.tree([uiLib.row([uiLib.tip(uiLib.icon_button("react", "smile", nextLabel), nextLabel)])]),
      );
    } else {
      uiLib.clear_slot("message.actions");
    }
  }

  /** The server's emoji, asking for them the first time. */
  serverEmojis(server: string) {
    let entry;
    let details;
    if (
      !h.contains_key(this.emojis, server) &&
      ((entry = this.host.ask(
        "servers.details",
        {
          server,
        },
        `details:${server}`,
      )),
      entry != null && h.has(entry, "ok")) &&
      ((details = h.get(entry, "ok")), true)
    ) {
      h.insert(this.emojis, server, emojisOf(details));
    }
    return h.get(this.emojis, server);
  }

  openRoom() {}
  emojiId() {
    const id = this.host.string("emoji_id");
    const name = h.trim_matches(this.host.string("emoji_name").trim(), ":");
    if (!this.host.boolean("find_in_server") || id.trim().length === 0) return id;
    const filterResult = h.filter(room_parts(this.room), (item) => {
      const server = item[0];
      return server !== "@me";
    });
    if (filterResult == null) return id;
    const server = filterResult[0];
    const found = h.and_then(this.serverEmojis(server), (all) =>
      h.find(h.rev(h.iter(all)), (nextEmoji) => h.equal(nextEmoji.name, name)),
    );
    if (found != null) {
      return h.clone(found.id);
    } else return id;
  }

  react(message: string) {
    this.openRoom();
    const id = this.emojiId();
    const nextEmoji = emoji(this.host.string("emoji_name"), id);
    if (h.is_empty(nextEmoji) || message.length === 0) return;
    post("messages.react", {
      room: this.room,
      message,
      emoji: nextEmoji,
      add: true,
    });
  }

  chosenServer() {
    return h.map(
      this.servers.find((item) => {
        const name = item[1];
        return name === this.server;
      }) ?? h.first(this.servers),
      (item) => {
        const id = item[0];
        return h.clone(id);
      },
    );
  }

  /** The settings page: the original's three rows, an emoji picked from your servers by its picture (which fills Emoji Name and Emoji ID), then the port's own rows. */
  page() {
    let rows = [uiLib.row([uiLib.settings_form(["find_in_server", "emoji_name", "emoji_id"])])];
    let pick = [];
    if (this.servers.length === 0) {
      pick.push(uiLib.row([uiLib.muted("Your servers load here.")]));
    } else {
      const options = this.servers.map((item) => {
        const name = item[1];
        const icon = item[2];
        return [name, icon];
      });
      const serverName = this.servers.some((item) => {
        const name = item[1];
        return name === this.server;
      })
        ? this.server
        : h.clone(options[0][0]);
      pick.push(
        uiLib.row([uiLib.setting("Server", "", uiLib.picker_with_icons("server", "", options, serverName))]),
      );
      const list = h.and_then(this.chosenServer(), (server) => h.get(this.emojis, server));
      if (list == null) {
        pick.push(uiLib.row([uiLib.muted("Its emoji load here.")]));
      } else if (list != null && h.is_empty(list)) {
        pick.push(uiLib.row([uiLib.muted("This server has no custom emoji.")]));
      } else if (list != null) {
        const nextOptions = h.collect(
          h.map(h.iter(list).take(OPTIONS), (nextEmoji) => [`:${nextEmoji.name}:`, nextEmoji.picture()]),
        );
        const chosen = h.otherwise(
          h.map(
            nextOptions.find((item) => {
              const name = item[0];
              return h.equal(name, this.chosen);
            }),
            (item) => {
              const name = item[0];
              return h.clone(name);
            },
          ),
          () => h.clone(nextOptions[0][0]),
        );
        pick.push(
          uiLib.row([
            uiLib.setting_with("Emoji", "Fills Emoji Name and Emoji ID.", [
              uiLib.picker_with_icons("emoji", "", nextOptions, chosen),
              uiLib.small(uiLib.secondary("use", "Use")),
            ]),
          ]),
        );
        if (h.len(list) > OPTIONS) {
          pick.push(
            uiLib.row([
              uiLib.muted(`${h.len(list) - OPTIONS} more not shown: type the name and ID for those.`),
            ]),
          );
        }
      }
    }
    rows = h.extended(rows, uiLib.group("Pick from your servers", pick));
    rows.push(uiLib.row([uiLib.settings_form(["label", "button"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  serversAnswered(answer: Answer) {
    try {
      if (!(h.has(answer, "ok") && Array.isArray(answer.ok))) return;
      const servers = answer.ok;
      this.servers = h.collect(
        h.filter_map(h.iter(servers), (server) => {
          try {
            const icon =
              h.filter(h.as_str(h.get(server, "icon")), (icon) => h.starts_with(icon, "https://")) ?? "";
            return [
              h.requireValue(h.as_str(h.get(server, "id"))),
              h.requireValue(h.as_str(h.get(server, "name"))),
              icon,
            ];
          } catch (error) {
            return h.propagate(error);
          }
        }),
      );
      h.sort_by(this.servers, (a, b) => h.cmp(a[1].toLowerCase(), b[1].toLowerCase()));
      this.askChosen();
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** Asks for the chosen server's emoji, when not known yet. */
  askChosen() {
    const server = this.chosenServer();
    if (server != null) {
      this.serverEmojis(server);
    }
  }

  useChosen() {
    const chosenServerResult = this.chosenServer();
    if (chosenServerResult == null) return;
    const server = chosenServerResult;
    const getResult = h.get(this.emojis, server);
    if (getResult == null) return;
    const list = getResult;
    const found = h.clone(
      h.find(h.iter(list), (nextEmoji) => `:${nextEmoji.name}:` === this.chosen) ?? h.first(list),
    );
    if (found == null) return;
    this.host.ask(
      "settings.set",
      {
        key: "emoji_name",
        value: found.name,
      },
      "set",
    );
    this.host.ask(
      "settings.set",
      {
        key: "emoji_id",
        value: found.id,
      },
      "set",
    );
    uiLib.toast(`Husk reacts with :${found.name}: now`);
  }

  activate() {
    this.host.load(manifest);
    this.draw();
    this.page();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    let redraw = false;
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (tag === "servers") {
        this.serversAnswered(answer);
        redraw = true;
      } else {
        const entry = [h.strip_prefix(tag, "details:"), answer] as const;
        if (entry[0] != null && h.has(entry[1], "ok")) {
          const server = entry[0];
          const details = entry[1].ok;
          h.insert(this.emojis, server, emojisOf(details));
          redraw = true;
        }
      }
    }
    if (answers.touched()) {
      this.draw();
      redraw = true;
    }
    if (redraw) {
      this.page();
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
      let entry;
      let server;
      if (
        this.host.boolean("find_in_server") &&
        ((entry = h.filter(room_parts(this.room), (item) => {
          const server = item[0];
          return server !== "@me";
        })),
        entry != null) &&
        ((server = entry[0]), true)
      ) {
        const nextServer = server;
        this.serverEmojis(nextServer);
      }
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget" && input.id === "react") {
      const subject = input.subject;
      this.react(subject);
    } else if (input.kind === "menu" && input.action === "husk") {
      const target = input.target;
      this.react(target);
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        const answer = this.host.ask("servers.list", {}, "servers");
        if (answer != null) {
          this.serversAnswered(answer);
        }
      } else if (id === "server") {
        this.server = value;
        this.chosen = h.clear(this.chosen);
        this.askChosen();
      } else if (id === "emoji") {
        this.chosen = value;
        return;
      } else if (id === "use") {
        this.useChosen();
      } else {
        return;
      }
      this.page();
    }
  }
}

const plugin = new Husk();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
