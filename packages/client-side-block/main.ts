import { register, type Batch, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, getStored, removeStored } from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import * as peopleLib from "../../kit/people";
import * as serversLib from "./servers";
import { migrate } from "../../kit/settings";
import { discord_id, is_snowflake, room_parts } from "../../kit/text";
import * as uiLib from "../../kit/ui";

/** Snowflakes in a typed list, in whatever separates them. */
export function ids(list: string) {
  return h.collect(
    h.filter(
      h.split(list, (c: string) => !h.is_ascii_digit(c)),
      (part) => is_snowflake(part),
    ),
  );
}

export class Block {
  host = new Host();

  /** The original's Users To Block, picked by name with their avatars; a person's menu adds and removes too. */
  users = peopleLib.Picker.defaults();

  /** Guild Black List and Guild White List, as lists picked by name. */
  off: string[] = [];
  only: string[] = [];
  servers = new serversLib.Servers();

  static defaults() {
    return Object.assign(new Block(), {
      host: new Host(),
      users: peopleLib.Picker.named("blocked")
        .withFixed(false)
        .withLabels(
          Object.assign(peopleLib.Labels.defaults(), {
            list: "Users To Block",
            empty_except: "Nobody yet. Add someone here or from their menu's Hide this person.",
          }),
        ),
      off: [],
      only: [],
      servers: new serversLib.Servers(),
    });
  }

  /** Older versions' typed Users To Block and the people hidden from their menu, moved into the list once. */
  migrate() {
    try {
      migrate(this.host, "users", "blocked", (old: Json) => {
        try {
          const people = ids(h.requireValue(h.as_str(old))).map((id) => ({
            id,
            name: "",
          }));
          return {
            allow: false,
            people,
          };
        } catch (error) {
          return h.propagate(error);
        }
      });
      this.users.load(this.host);
      const menu = getStored(this.host, "hidden");
      if (menu != null) {
        for (const item of h.items(h.keys(menu))) {
          const id = item;
          this.users.addFromMenu(this.host, id, "");
        }
        removeStored(this.host, "hidden");
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  withHidden(person: string) {
    const discordIdResult = discord_id(person);
    if (discordIdResult == null) return false;
    const id = discordIdResult;
    return this.users.listed(id);
  }

  here(room: string) {
    const roomPartsResult = room_parts(room);
    if (roomPartsResult != null && roomPartsResult[0] === "@me") return this.host.boolean("dms");
    if (roomPartsResult != null) {
      const server = roomPartsResult[0];
      return (
        !this.off.some((id) => id === server) &&
        (this.only.length === 0 || this.only.some((id) => id === server))
      );
    } else return true;
  }

  readLists() {
    this.off = ids(this.host.string("servers_off"));
    this.only = ids(this.host.string("servers_only"));
  }

  /** The settings page: the original's rows in its order, the guild lists picked by name with their icons, then the port's DM switch. */
  page() {
    let rows = this.users.rows("Their messages are hidden, on this screen only.");
    rows = h.extended(
      rows,
      this.servers.rows(
        "off",
        "Guild Black List",
        "Guilds to disable functionality in.",
        "None yet.",
        this.off,
      ),
    );
    rows = h.extended(
      rows,
      this.servers.rows(
        "only",
        "Guild White List",
        "Guilds to enable functionality in. Empty works in every server.",
        "None yet, so it works in every server.",
        this.only,
      ),
    );
    rows = h.append(rows, uiLib.row([uiLib.settings_form(["dms"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  decorate(request: DecorateRequest) {
    if (request.own || !this.withHidden(request.author) || !this.here(request.room)) return;
    return Object.assign(new Decoration(), {
      hide: true,
    }).intoAnswer();
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.migrate();
    this.readLists();
    this.page();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    let redraw = false;
    for (const item of answers.replies) {
      const [tag, answer] = item;
      redraw = this.users.handleResults(tag, answer) || redraw;
      if (h.equal(tag, serversLib.SERVERS_TAG) && this.servers.serversAnswered(answer)) {
        redraw = true;
      }
    }
    if (answers.touched()) {
      this.readLists();
      redecorate();
      redraw = true;
    }
    if (redraw) {
      this.page();
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        this.users.refresh(this.host);
        this.servers.refresh(this.host);
        return this.page();
      }
      if (this.users.handleInput(this.host, id, value)) {
        redecorate();
        return this.page();
      }
      if (this.users.takeRedraw()) return this.page();
      for (const item of [
        ["off", "servers_off"],
        ["only", "servers_only"],
      ]) {
        const [list, key] = item;
        const taken = list === "off" ? h.clone(this.off) : h.clone(this.only);
        const changed = this.servers.handleInput(list, id, value, taken);
        if (changed != null) {
          serversLib.store(this.host, key, changed);
          if (list === "off") {
            this.off = changed;
          } else {
            this.only = changed;
          }
          redecorate();
          return this.page();
        }
      }
      if (this.servers.takeRedraw()) {
        this.page();
      }
    } else if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      const discordIdResult = discord_id(target);
      if (discordIdResult == null) return;
      const id = discordIdResult;
      let hide;
      if (action === "toggle") {
        hide = !this.users.people.listed(id);
      } else if (action === "hide") {
        hide = true;
      } else if (action === "show") {
        hide = false;
      } else {
        return;
      }
      const known = (people: {
        people: {
          name: string;
          id: string;
        }[];
      }) =>
        h.map(
          people.people.find((person) => person.id === id && person.name.length !== 0),
          (person) => h.clone(person.name),
        );
      const before = known(this.users.people);
      const changed = hide ? this.users.addFromMenu(this.host, id, "") : this.users.remove(this.host, id);
      if (changed && action === "toggle") {
        const name = h.otherwise(known(this.users.people) ?? before, () => `User ${id}`);
        uiLib.toast(hide ? `${name} is hidden now` : `${name} shows again`);
      }
      if (changed) {
        redecorate();
        this.page();
      }
    }
  }

  handleCommand() {
    const people = this.users.people.people;
    if (people.length === 0)
      return {
        notice: {
          text: "Nobody is hidden",
        },
      };
    const names = people.map((person) => {
      if (h.is_empty(person.name)) return h.clone(person.id);
      return h.clone(person.name);
    });
    return {
      notice: {
        text: `Hidden: ${names.join(", ")}`,
      },
    };
  }
}

const plugin = Block.defaults();
register({
  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
  },

  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  command(command) {
    return plugin.handleCommand();
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
