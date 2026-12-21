import { register, type Batch, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { as_str as asString, hydrate } from "../../kit/helpers";
import { Host, getStored, removeStored } from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import { Labels, Picker } from "../../kit/people";
import { SERVERS_TAG, Servers, store } from "./servers";
import { migrate } from "../../kit/settings";
import {
  discord_id as discordId,
  is_snowflake as isSnowflake,
  room_parts as roomParts,
} from "../../kit/text";
import * as ui from "../../kit/ui";

/** Snowflakes in a typed list, in whatever separates them. */
export function ids(list: string) {
  return list.split(/\D+/).filter(isSnowflake);
}

const host = new Host();
/** The original's Users To Block, picked by name with their avatars; a person's menu adds and removes too. */
const users = Picker.named("blocked")
  .withFixed(false)
  .withLabels(
    Object.assign(Labels.defaults(), {
      list: "Users To Block",
      empty_except: "Nobody yet. Add someone here or from their menu's Hide this person.",
    }),
  );
/** Guild Black List and Guild White List, as lists picked by name. */
let off: string[] = [];

let only: string[] = [];
const servers = new Servers();
/** Older versions' typed Users To Block and the people hidden from their menu, moved into the list once. */
function onMigrate() {
  migrate(host, "users", "blocked", (old: Json) => {
    const text = asString(old);
    if (text == null) return;
    const people = ids(text).map((id) => ({
      id,
      name: "",
    }));
    return {
      allow: false,
      people,
    };
  });
  users.load(host);
  const menu = getStored(host, "hidden");
  if (menu != null) {
    for (const id of Object.keys(menu)) {
      users.addFromMenu(host, id, "");
    }
    removeStored(host, "hidden");
  }
}

function withHidden(person: string) {
  const userId = discordId(person);
  if (userId == null) return false;
  return users.listed(userId);
}

function here(room: string) {
  const parts = roomParts(room);
  if (parts != null && parts[0] === "@me") return host.boolean("dms");
  if (parts != null) {
    const server = parts[0];
    return !off.some((id) => id === server) && (only.length === 0 || only.some((id) => id === server));
  } else return true;
}

function readLists() {
  off = ids(host.string("servers_off"));
  only = ids(host.string("servers_only"));
}
/** The settings page: the original's rows in its order, the guild lists picked by name with their icons, then the port's DM switch. */
function page(): undefined {
  const rows = users.rows("Their messages are hidden, on this screen only.");
  rows.push(
    ...servers.rows("off", "Guild Black List", "Guilds to disable functionality in.", "None yet.", off),
  );
  rows.push(
    ...servers.rows(
      "only",
      "Guild White List",
      "Guilds to enable functionality in. Empty works in every server.",
      "None yet, so it works in every server.",
      only,
    ),
  );
  rows.push(ui.row([ui.settings_form(["dms"])]));
  ui.set_slot("settings.page", ui.tree(rows));
}

function decorate(request: DecorateRequest) {
  if (request.own || !withHidden(request.author) || !here(request.room)) return;
  return Object.assign(new Decoration(), {
    hide: true,
  }).intoAnswer();
}

function handleResults(batch: Batch) {
  const answers = host.absorb(batch);
  let redraw = false;
  for (const [tag, answer] of answers.replies) {
    redraw = users.handleResults(tag, answer) || redraw;
    if (tag === SERVERS_TAG && servers.serversAnswered(answer)) {
      redraw = true;
    }
  }
  if (answers.touched()) {
    readLists();
    redecorate();
    redraw = true;
  }
  if (redraw) {
    page();
  }
}

function handleCommand() {
  const people = users.people.people;
  if (people.length === 0)
    return {
      notice: {
        text: "Nobody is hidden",
      },
    };
  const names = people.map((person) => {
    if (!person.name?.length) return person.id;
    return person.name;
  });
  return {
    notice: {
      text: `Hidden: ${names.join(", ")}`,
    },
  };
}

register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    host.load(manifest);
    host.read_all();
    onMigrate();
    readLists();
    page();
  },
  input(input: Input) {
    if (input.kind === "widget" && input.slot === "settings.page") {
      const { id, value } = input;
      if (id === "#opened") {
        users.refresh(host);
        servers.refresh(host);
        return page();
      }
      if (users.handleInput(host, id, value)) {
        redecorate();
        return page();
      }
      if (users.takeRedraw()) return page();
      for (const [list, key] of [
        ["off", "servers_off"],
        ["only", "servers_only"],
      ]) {
        const taken = list === "off" ? [...off] : [...only];
        const changed = servers.handleInput(list, id, value, taken);
        if (changed != null) {
          store(host, key, changed);
          if (list === "off") {
            off = changed;
          } else {
            only = changed;
          }
          redecorate();
          return page();
        }
      }
      if (servers.takeRedraw()) {
        page();
      }
    } else if (input.kind === "menu") {
      const { action, target } = input;
      const id = discordId(target);
      if (id == null) return;
      let hide;
      if (action === "toggle") {
        hide = !users.people.listed(id);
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
      }) => people.people.find((person) => person.id === id && person.name.length !== 0)?.name;
      const before = known(users.people);
      const changed = hide ? users.addFromMenu(host, id, "") : users.remove(host, id);
      if (changed && action === "toggle") {
        const name = known(users.people) ?? before ?? `User ${id}`;
        ui.toast(hide ? `${name} is hidden now` : `${name} shows again`);
      }
      if (changed) {
        redecorate();
        page();
      }
    }
  },
  command(command) {
    return handleCommand();
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
