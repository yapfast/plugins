import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as requestLib from "../../kit/request";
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
export function target(page, dm, server, channel, section) {
  let some = (s) => (!h.is_empty(s.trim()) ? (() => s.trim())() : undefined);
  {
    const value1 = page;
    if (value1 === "dm") {
      return h.map_or(
        some(dm),
        { variant: "Missing", data: "Pick a direct message or group in the plugin's settings" },
        "Room",
      );
    } else if (value1 === "server") {
      return h.map_or(
        some(server),
        { variant: "Missing", data: "Pick a server in the plugin's settings" },
        "Room",
      );
    } else if (value1 === "channel") {
      return h.map_or(
        some(channel),
        { variant: "Missing", data: "Pick a channel in the plugin's settings" },
        "Room",
      );
    } else if (value1 === "friends" || value1 === "requests" || value1 === "dms" || value1 === "favorites") {
      return { variant: "Page", data: page };
    } else if (value1 === "settings") {
      let section2 = section.trim();
      if (h.contains(SETTINGS_SECTIONS, section2)) {
        return { variant: "Page", data: `settings/${section2}` };
      } else {
        return { variant: "Page", data: "settings" };
      }
    } else {
      return "Own";
    }
  }
}
export function page_name(page) {
  const value3 = page;
  if (value3 === "dm") {
    return "your direct message";
  } else if (value3 === "server") {
    return "your server";
  } else if (value3 === "channel") {
    return "your channel";
  } else if (value3 === "requests") {
    return "Requests";
  } else if (value3 === "dms") {
    return "Direct Messages";
  } else if (value3 === "favorites") {
    return "Favorites";
  } else if (value3 === "settings") {
    return "Settings";
  } else {
    return "Friends";
  }
}
export function first_text(value) {
  const value4 = value;
  if (Array.isArray(value4)) {
    let list = value4;
    return h.and_then(h.first(list), h.as_str) ?? "";
  } else {
    let other = value4;
    return h.as_str(other) ?? "";
  }
}
export class StartUpPage {
  host = new hostLib.Host();
  done = false;
  began = 0;
  dms = [];
  $say(words, icon) {
    if (this.host.boolean("notify")) {
      uiLib.toast_icon(words, icon);
    }
  }
  $read_dms() {
    try {
      let value5;
      let rooms;
      if (
        ((value5 = requestLib.Request.new_("rooms.list", { limit: 1000 }).$call()),
        h.has(value5, "ok") && Array.isArray(value5.ok)) &&
        ((rooms = value5.ok), true)
      ) {
        this.dms = h.collect(
          h.filter_map(
            h.filter(
              h.iter(rooms),
              (r) => (h.as_bool(r?.["dm"]) ?? false) || (h.as_bool(r?.["group"]) ?? false),
            ),
            (r) => {
              try {
                return [h.requireValue(h.as_str(r?.["id"])), h.requireValue(h.as_str(r?.["name"]))];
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
  $open() {
    if (this.done) {
      return;
    }

    let page = this.host.string("startup_page");
    let wanted = target(
      page,
      this.host.string("dm_room"),
      first_text(this.host.setting("server") ?? ""),
      first_text(this.host.setting("channel") ?? ""),
      this.host.string("settings_page"),
    );
    let opened6;
    {
      const value7 = wanted;
      if (value7 === "Own") {
        this.done = true;
        return;
      } else if (value7?.variant === "Missing") {
        let why = value7.data;

        this.done = true;
        this.$say(why, "close");
        return;
      } else if (value7?.variant === "Page") {
        let page8 = value7.data;
        opened6 = requestLib.Request.new_("ui.open_page", { page: page8 }).$call();
      } else if (value7?.variant === "Room") {
        let room = value7.data;
        opened6 = requestLib.Request.new_("discord.open_room", { room: room }).$call();
      }
    }
    {
      const value9 = opened6;
      if (h.has(value9, "ok")) {
        this.done = true;
        this.$say(`Opened ${page_name(page)}`, "check");
      } else {
        if (h.saturating_sub(hostLib.now_ms(), this.began) < GIVE_UP_MS) {
          h.timers_after(RETRY_MS, "retry");
        } else {
          this.done = true;
          this.$say("Couldn't open the startup page", "close");
        }
      }
    }
  }
  $page() {
    this.$read_dms();
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Startup page", [form(["startup_page"])]);
    {
      const value10 = h.as_str(this.host.string("startup_page"));
      if (value10 === "dm") {
        let options = h.collect(
          h.map(h.iter(this.dms), (arg11) => {
            let name = arg11[1];
            return [h.clone(name), ""];
          }),
        );
        let current = this.host.string("dm_room");
        let value =
          h.map(
            h.find(h.iter(this.dms), (arg13) => {
              let room = arg13[0];
              return h.equal(room, current);
            }),
            (arg12) => {
              let name = arg12[1];
              return h.as_str(name);
            },
          ) ?? "";
        rows = h.append(
          rows,
          uiLib.row([
            uiLib.setting(
              "Direct message or group",
              "Opens it when Yapfast starts. Only used when the startup page is Direct message or group.",
              uiLib.picker_with_icons("dm", "Direct message or group", options, value),
            ),
          ]),
        );
      } else if (value10 === "server") {
        rows = h.append(rows, form(["server"]));
      } else if (value10 === "channel") {
        rows = h.append(rows, form(["channel"]));
      } else if (value10 === "settings") {
        rows = h.append(rows, form(["settings_page"]));
      } else {
      }
    }
    rows = h.extended(rows, uiLib.group("Notices", [form(["notify"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.began = hostLib.now_ms();
    this.$page();
    this.$open();
    return undefined;
  }
  $answered(ctx) {
    if (this.host.absorb(ctx).touched()) {
      this.$page();
    }
  }
  $event(_ctx, event) {
    if (h.equal(h.to_string(event.kind), "account_ready")) {
      this.$open();
    }

    return undefined;
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "retry")) {
      this.$open();
    }

    return undefined;
  }
  $input(_ctx, input) {
    let value14;
    let slot;
    let id;
    let value;
    if (
      ((value14 = input), value14?.kind === "widget") &&
      ((slot = value14.slot), true) &&
      ((id = value14.id), true) &&
      ((value = value14.value), true) &&
      h.equal(slot, "settings.page")
    ) {
      if (h.equal(id, "dm")) {
        let value15;
        let room;
        if (
          ((value15 = h.find(h.iter(this.dms), (arg16) => {
            let name = arg16[1];
            return h.equal(name, value);
          })),
          value15 != null) &&
          ((room = value15[0]), true)
        ) {
          let room17 = h.clone(room);
          this.host.set("dm_room", room17);
        }
      }

      this.$page();
    }
  }
}
const plugin = new StartUpPage();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
