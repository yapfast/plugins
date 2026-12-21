import { call, post, register, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { Host, appNowMs } from "../../kit/host";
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
  if (["friends", "requests", "dms"].includes(page) || page === "favorites")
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
const host = new Host();

/** Done for this run: opened, or nothing to open (original `hasNavigated`). */
let done = false;

/** When the tries began, in the plugin's own clock. */
let began = 0;

/** The sidebar's direct messages and groups: (room, name), for the page's drop-down. */
let dms: [string, string][] = [];

function say(words: string, icon: string) {
  if (host.boolean("notify")) {
    uiLib.toast_icon(words, icon);
  }
}

function readDms() {
  const reply = call("rooms.list", {
    limit: 1000,
  });
  if (reply === "unsupported" || !("ok" in reply) || !Array.isArray(reply.ok)) return;
  dms = [];
  for (const { dm, group, id, name } of reply.ok) {
    if ((dm || group) && typeof id === "string" && typeof name === "string") dms.push([id, name]);
  }
}

/** One try at opening the page, now. */
function open() {
  if (done) return;
  const page = host.string("startup_page");
  const wanted = target(
    page,
    host.string("dm_room"),
    firstText(host.setting("server") ?? ""),
    firstText(host.setting("channel") ?? ""),
    host.string("settings_page"),
  );
  if (wanted === "Own" || wanted.variant === "Missing") {
    done = true;
    if (wanted !== "Own") say(wanted.data, "close");
    return;
  }
  const opened =
    wanted.variant === "Page"
      ? call("ui.open_page", {
          page: wanted.data,
        })
      : call("discord.open_room", {
          room: wanted.data,
        });
  if (opened !== "unsupported" && "ok" in opened) {
    done = true;
    say(`Opened ${pageName(page)}`, "check");
  } else if (Math.max(0, appNowMs() - began) < GIVE_UP_MS) {
    post("timers.after", {
      interval_ms: RETRY_MS,
      tag: "retry",
    });
  } else {
    done = true;
    say("Couldn't open the startup page", "close");
  }
}

function getPage() {
  readDms();
  const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
  const rows = uiLib.group("Startup page", [form(["startup_page"])]);
  const startupPage = host.string("startup_page");
  if (startupPage === "dm") {
    const options = dms.map(([, name]) => [name, ""]);
    const current = host.string("dm_room");
    const value = dms.find(([room]) => room === current)?.[1] ?? "";
    rows.push(
      uiLib.row([
        uiLib.setting(
          "Direct message or group",
          "Opens it when Yapfast starts. Only used when the startup page is Direct message or group.",
          uiLib.picker_with_icons("dm", "Direct message or group", options, value),
        ),
      ]),
    );
  } else if (startupPage === "server") {
    rows.push(form(["server"]));
  } else if (startupPage === "channel") {
    rows.push(form(["channel"]));
  } else if (startupPage === "settings") {
    rows.push(form(["settings_page"]));
  }
  rows.push(...uiLib.group("Notices", [form(["notify"])]));
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}

function handleResults(ctx: Batch) {
  if (host.absorb(ctx).touched()) {
    getPage();
  }
}

function handleEvent(event: Event) {
  if (event.kind === "account_ready") {
    open();
  }
}

function handleTimer(tag: string) {
  if (tag === "retry") {
    open();
  }
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
    began = appNowMs();
    getPage();
    open();
  },
  input(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const value = input.value;
      if (slot === "settings.page") {
        if (id === "dm") {
          const match = dms.find((item) => {
            const name = item[1];
            return name === value;
          });
          if (match != null) {
            const room = match[0];
            const nextRoom = room;
            host.set("dm_room", nextRoom);
          }
        }
        getPage();
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
