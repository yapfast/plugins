import { register, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs } from "../../kit/host";
import { Request } from "../../kit/request";
import * as uiLib from "../../kit/ui";

export const GIVE_UP_MS = 50_000;
export const RETRY_MS = 2_000;
export const SETTINGS_SECTIONS = [
  "account",
  "voice",
  "messages",
  "accessibility",
  "notifications",
  "discord",
  "sounds",
  "advanced",
  "appearance",
  "themes",
  "games",
  "keybinds",
  "plugins",
  "about",
];

export function target(page: string, dm: string, server: string, channel: string, section: string) {
  function room(id: string, label: string) {
    const data = id.trim();
    return data
      ? {
          variant: "Room",
          data,
        }
      : {
          variant: "Missing",
          data: "Pick " + label + " in the plugin's settings",
        };
  }
  if (page === "dm") return room(dm, "a direct message or group");
  if (page === "server") return room(server, "a server");
  if (page === "channel") return room(channel, "a channel");
  if (page === "friends" || page === "requests" || page === "dms" || page === "favorites")
    return {
      variant: "Page",
      data: page,
    };
  if (page === "settings") {
    const nextSection = section.trim();
    if (SETTINGS_SECTIONS.includes(nextSection))
      return {
        variant: "Page",
        data: `settings/${nextSection}`,
      };
    return {
      variant: "Page",
      data: "settings",
    };
  } else {
    return "Own";
  }
}

export function pageName(page: string) {
  if (page === "dm") return "your direct message";
  if (page === "server") return "your server";
  if (page === "channel") return "your channel";
  if (page === "requests") return "Requests";
  if (page === "dms") return "Direct Messages";
  if (page === "favorites") return "Favorites";
  if (page === "settings") return "Settings";
  return "Friends";
}

export function firstText(value: Json) {
  const first = Array.isArray(value) ? value[0] : value;
  return typeof first === "string" ? first : "";
}

export class StartUpPage {
  host = new Host();

  /** Done for this run: opened, or nothing to open (original `hasNavigated`). */
  done = false;

  /** When the tries began, in the plugin's own clock. */
  began = 0;

  /** The sidebar's direct messages and groups: (room, name), for the page's drop-down. */
  dms: [string, string][] = [];

  say(words: string, icon: string) {
    if (this.host.boolean("notify")) {
      uiLib.toast_icon(words, icon);
    }
  }

  readDms() {
    try {
      const callResult = Request.create("rooms.list", {
        limit: 1000,
      }).call();
      if (h.has(callResult, "ok") && Array.isArray(callResult.ok)) {
        const rooms = callResult.ok;
        this.dms = h.collect(
          h.filter_map(
            h.filter(
              h.iter(rooms),
              (r) => (h.as_bool(h.get(r, "dm")) ?? false) || (h.as_bool(h.get(r, "group")) ?? false),
            ),
            (r) => {
              try {
                return [h.requireValue(h.as_str(h.get(r, "id"))), h.requireValue(h.as_str(h.get(r, "name")))];
              } catch (error) {
                return h.propagate(error);
              }
            },
          ),
        );
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** One try at opening the page, now. */
  open() {
    if (this.done) return;
    const page = this.host.string("startup_page");
    const wanted = target(
      page,
      this.host.string("dm_room"),
      firstText(this.host.setting("server") ?? ""),
      firstText(this.host.setting("channel") ?? ""),
      this.host.string("settings_page"),
    );
    let opened;
    if (wanted === "Own") {
      this.done = true;
      return;
    } else if (wanted?.variant === "Missing") {
      const why = wanted.data;
      this.done = true;
      this.say(why, "close");
      return;
    } else if (wanted?.variant === "Page") {
      const nextPage = wanted.data;
      opened = Request.create("ui.open_page", {
        page: nextPage,
      }).call();
    } else if (wanted?.variant === "Room") {
      const room = wanted.data;
      opened = Request.create("discord.open_room", {
        room,
      }).call();
    }
    const entry = opened;
    if (h.has(entry, "ok")) {
      this.done = true;
      this.say(`Opened ${pageName(page)}`, "check");
    } else if (h.saturating_sub(appNowMs(), this.began) < GIVE_UP_MS) {
      h.timers_after(RETRY_MS, "retry");
    } else {
      this.done = true;
      this.say("Couldn't open the startup page", "close");
    }
  }

  page() {
    this.readDms();
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Startup page", [form(["startup_page"])]);
    const asStrResult = this.host.string("startup_page");
    if (asStrResult === "dm") {
      const options = this.dms.map((item) => {
        const name = item[1];
        return [name, ""];
      });
      const current = this.host.string("dm_room");
      const value =
        h.map(
          this.dms.find((item) => {
            const room = item[0];
            return room === current;
          }),
          (item) => {
            const name = item[1];
            return h.as_str(name);
          },
        ) ?? "";
      rows.push(
        uiLib.row([
          uiLib.setting(
            "Direct message or group",
            "Opens it when Yapfast starts. Only used when the startup page is Direct message or group.",
            uiLib.picker_with_icons("dm", "Direct message or group", options, value),
          ),
        ]),
      );
    } else if (asStrResult === "server") {
      rows.push(form(["server"]));
    } else if (asStrResult === "channel") {
      rows.push(form(["channel"]));
    } else if (asStrResult === "settings") {
      rows.push(form(["settings_page"]));
    }
    rows = h.extended(rows, uiLib.group("Notices", [form(["notify"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.began = appNowMs();
    this.page();
    this.open();
  }

  handleResults(ctx: Batch) {
    if (this.host.absorb(ctx).touched()) {
      this.page();
    }
  }

  handleEvent(event: Event) {
    if (event.kind === "account_ready") {
      this.open();
    }
  }

  handleTimer(tag: string) {
    if (tag === "retry") {
      this.open();
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const value = input.value;
      if (slot === "settings.page") {
        if (id === "dm") {
          const findResult = this.dms.find((item) => {
            const name = item[1];
            return name === value;
          });
          if (findResult != null) {
            const room = findResult[0];
            const nextRoom = h.clone(room);
            this.host.set("dm_room", nextRoom);
          }
        }
        this.page();
      }
    }
  }
}

const plugin = new StartUpPage();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
