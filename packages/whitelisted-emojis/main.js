import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as emojiLib from "./emoji";
import * as hostLib from "../../kit/host";
import * as pickerLib from "../../kit/picker";
import * as settingsLib from "../../kit/settings";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const COMMON = [
  "😂",
  "😭",
  "❤️",
  "👍",
  "👎",
  "🙏",
  "😊",
  "😍",
  "🥺",
  "😅",
  "🤣",
  "😎",
  "😢",
  "😡",
  "🔥",
  "✨",
  "💀",
  "👀",
  "🎉",
  "💯",
  "✅",
  "❌",
  "👋",
  "🤔",
  "😳",
  "🙄",
  "😴",
  "🥰",
  "😘",
  "💖",
  "🫡",
  "🤷",
];
export const SHOWN = 80;
export const OPTIONS = 64;
export const ALLOWED_MARK = " \u{b7} allowed";
export const PICTURES = 4000;
export function suggested(list) {
  let out = [];
  for (const item1 of h.items(h.filter(h.iter(list), (entry) => !h.is_empty(entry.id)))) {
    let entry = item1;
    let insert = `<${(() => {
      if (entry.animated) {
        return "a";
      } else {
        return "";
      }
    })()}:${entry.name}:${entry.id}>`;
    let suggestion = pickerLib.Suggestion.new_(entry.name, insert).$detail(entry.server_name);
    if (suggestion.$usable() && !h.any(h.iter(out), (known) => h.equal(known.insert, suggestion.insert))) {
      out = h.append(out, suggestion);
    }
  }
  return out;
}
export function reaction(key) {
  let key2 = key.trim();
  {
    let value3;
    let id;
    let name;
    if (
      ((value3 = h.iter(emojiLib.scan(key2)).next()), value3 != null && value3?.variant === "Custom") &&
      ((id = value3.id), true) &&
      ((name = value3.name), true)
    ) {
      let animated = h.starts_with(key2, "<a:");
      return Object.assign(Allowed.custom(id, name, "", ""), { animated: animated });
    }
  }
  {
    let value4;
    let name;
    let id;
    if (
      ((value4 = h.rsplit_once(h.trim_start_matches(key2, "a:"), ":")), value4 != null) &&
      ((name = value4[0]), true) &&
      ((id = value4[1]), true) &&
      !h.is_empty(id) &&
      /^[0-9]*$/.test(id)
    ) {
      return Object.assign(Allowed.custom(id, name, "", ""), { animated: h.starts_with(key2, "a:") });
    }
  }
  return h.map(h.iter(emojiLib.unicode_in(key2)).next(), (text) => Allowed.unicode(text));
}
export function import_(text) {
  try {
    let value = h.requireValue(h.map_err(h.json(text), (error) => `it isn't JSON: ${error}`));
    let items = h.requireValue(h.ok_or(h.as_array(value?.["emojis"]), "it has no `emojis` list"));
    let out = [];
    for (const item5 of h.items(items)) {
      let item = item5;
      let surrogates = h.as_str(item?.["surrogates"]) ?? h.as_str(item?.["text"]) ?? "";
      let id = h.as_str(item?.["id"]) ?? "";
      let entry6;
      if (!h.is_empty(surrogates)) {
        entry6 = Object.assign(Allowed.unicode(surrogates), { name: h.as_str(item?.["name"]) ?? "" });
      } else {
        if (!h.is_empty(id) && /^[0-9]*$/.test(id)) {
          entry6 = Object.assign(
            Allowed.custom(
              id,
              h.as_str(item?.["name"]) ?? "emoji",
              h.as_str(item?.["guildId"]) ?? h.as_str(item?.["server"]) ?? "",
              h.as_str(item?.["guildName"]) ?? "",
            ),
            { animated: h.as_bool(item?.["animated"]) ?? false },
          );
        } else {
          continue;
        }
      }

      if (!h.any(h.iter(out), (known) => known.$same(entry6))) {
        out = h.append(out, entry6);
      }
    }
    return out;
  } catch (error) {
    return h.propagate(error);
  }
}
export function export_(list) {
  let emojis = h.collect(
    h.map(h.iter(list), (entry) => {
      if (h.is_empty(entry.id)) {
        return { type: "emoji", id: "", name: entry.name, surrogates: entry.text };
      } else {
        return {
          type: "emoji",
          id: entry.id,
          name: entry.name,
          guildId: entry.server,
          guildName: entry.server_name,
          animated: entry.animated,
        };
      }
    }),
  );
  return h.json_to_string_pretty({ emojis: emojis }) ?? "";
}
export function servers_of_rooms(rooms) {
  let servers = [];
  for (const item7 of h.items(rooms)) {
    let room = item7;
    let value8 = h.as_str(room?.["server"]);
    if (!(value8 != null)) {
      continue;
    }
    let server = value8;
    if (h.equal(server, "@me") || h.any(h.iter(servers), (entry) => h.equal(entry.id, server))) {
      continue;
    }

    let names = h.collect(
      h.filter_map(
        h.filter(h.iter(rooms), (other) => h.equal(other?.["server"], server)),
        (other) => h.as_str(other?.["name"]),
      ),
    );
    let name9;
    {
      const value10 = h.len(names);
      if (value10 === 0) {
        name9 = `Server ${server}`;
      } else if (value10 === 1 || value10 === 2) {
        name9 = `Server · ${h.collect(h.map(h.iter(names), (name) => `#${name}`)).join(", ")}`;
      } else {
        let more = value10;
        name9 = `Server · #${names[0]}, #${names[1]} +${more - 2}`;
      }
    }
    servers = h.append(servers, Object.assign(new Named(), { id: server, name: name9 }));
  }
  return servers;
}
export class Allowed {
  id = "";
  name = "";
  text = "";
  server = "";
  server_name = "";
  animated = false;
  static custom(id, name, server, server_name) {
    return Object.assign(new Allowed(), { id: id, name: name, server: server, server_name: server_name });
  }
  static unicode(text) {
    return Object.assign(new Allowed(), { text: text });
  }
  $same(other) {
    if (h.is_empty(this.id) && h.is_empty(other.id)) {
      return h.equal(emojiLib.base(this.text), emojiLib.base(other.text));
    } else {
      return h.equal(this.id, other.id);
    }
  }
}
export class Named {
  id = "";
  name = "";
}
export class Whitelist {
  host = new hostLib.Host();
  list = [];
  servers = [];
  emojis = Object.create(null);
  moving = [];
  chosen = Object.create(null);
  finding = Object.create(null);
  typed = "";
  pictures = Object.create(null);
  page_open = false;
  reading = undefined;
  $apply() {
    if (this.host.boolean("custom")) {
      pickerLib.PickerOptions.new_().$suggest("Unicode").$send();
      pickerLib.suggestions(suggested(this.list)).$done();
    } else {
      pickerLib.PickerOptions.new_().$send();
      pickerLib.suggestions([]).$done();
    }
  }
  $toast(text) {
    if (!this.host.boolean("disable_toasts")) {
      uiLib.toast(text);
    }
  }
  $save() {
    let list = h.clone(this.list);
    hostLib.put(this.host, "list", list);
    this.$apply();
    if (this.page_open) {
      this.$draw_page();
    }
  }
  $add_many(entries) {
    let added = 0;
    for (const item11 of h.items(entries)) {
      let entry = item11;
      if (!h.any(h.iter(this.list), (known) => known.$same(entry))) {
        this.list = h.append(this.list, entry);
        added += 1;
      }
    }
    return added;
  }
  $migrate_toasts() {
    settingsLib.migrate(this.host, "toasts", "disable_toasts", (old) =>
      h.map(h.as_bool(old), (show) => !show),
    );
  }
  $ask(method, payload, tag) {
    let answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.$reply(tag, answer);
    }
  }
  $server_name(id) {
    return h.otherwise(
      h.map(
        h.find(h.iter(this.servers), (server) => h.equal(server.id, id)),
        (server) => h.clone(server.name),
      ),
      () => `Server ${id}`,
    );
  }
  $details(server, tag) {
    this.$ask("servers.details", { server: server }, `${tag}:${server}`);
  }
  $reply(tag, answer) {
    try {
      if (
        h.equal(tag, "servers") &&
        (() => {
          const value13 = answer;
          if (value13 === "unsupported") {
            return true;
          } else {
            return false;
          }
        })()
      ) {
        this.$ask("rooms.list", { limit: 400 }, "rooms");
        return;
      }

      if (h.equal(tag, "opened") || h.equal(tag, "read")) {
        this.$import_reply(tag, answer);
        return;
      }

      if (h.equal(tag, "saved")) {
        {
          const value14 = answer;
          if (
            h.has(value14, "ok") &&
            (() => {
              let value = value14.ok;
              return h.equal(value?.["saved"], true);
            })()
          ) {
            let value = value14.ok;
            this.$toast("Successfully exported emojis");
          } else if (h.has(value14, "ok")) {
          } else if (h.has(value14, "denied") || h.has(value14, "error")) {
            let reason = value14.error?.message ?? value14.denied?.reason;
            uiLib.toast(`Couldn't export: ${reason}`);
          } else {
            uiLib.toast("Couldn't export: this Yapfast can't save files");
          }
        }
        return;
      }

      let value15;
      {
        const value16 = answer;
        if (h.has(value16, "ok")) {
          let value = value16.ok;
          value15 = value;
        } else if (h.has(value16, "denied") || h.has(value16, "error")) {
          let reason = value16.error?.message ?? value16.denied?.reason;

          if (h.starts_with(tag, "allow:")) {
            uiLib.toast(`Couldn't read that server's emoji: ${reason}`);
          }

          return;
        } else {
          return;
        }
      }
      {
        const value17 = tag;
        if (value17 === "servers") {
          this.servers = h.collect(
            h.filter_map(h.iter(h.as_array(value15)), (server) => {
              try {
                return Object.assign(new Named(), {
                  id: h.requireValue(h.as_str(server?.["id"])),
                  name: h.as_str(server?.["name"]) ?? "Server",
                });
              } catch (error) {
                return h.propagate(error);
              }
            }),
          );
          h.sort_by_key(this.servers, (server) => server.name.toLowerCase());
          for (const item18 of h.items(h.iter(h.as_array(value15)))) {
            let server = item18;
            this.$keep_picture(h.as_str(server?.["id"]), h.as_str(server?.["icon"]));
          }
        } else if (value17 === "rooms") {
          this.servers = servers_of_rooms(h.map(h.as_array(value15), h.as_slice) ?? []);
        } else {
          let value19 = h.split_once(tag, ":");
          if (!(value19 != null)) {
            return;
          }
          let kind = value19[0];
          let server = value19[1];
          let list = h.collect(
            h.filter_map(h.iter(h.as_array(value15?.["emojis"])), (emoji) => {
              try {
                return [h.requireValue(h.as_str(emoji?.["id"])), h.as_str(emoji?.["name"]) ?? "emoji"];
              } catch (error) {
                return h.propagate(error);
              }
            }),
          );
          h.insert(this.emojis, server, h.clone(list));
          for (const item20 of h.items(h.iter(h.as_array(value15?.["emojis"])))) {
            let emoji = item20;
            {
              let value21;
              let id;
              if (
                ((value21 = [h.as_str(emoji?.["id"]), h.as_bool(emoji?.["animated"])]),
                value21[0] != null && value21[1] != null && value21[1] === true) &&
                ((id = value21[0]), true)
              ) {
                h.insert(this.moving, id);
              }
            }
          }
          for (const item22 of h.items(h.iter(h.as_array(value15?.["emojis"])))) {
            let emoji = item22;
            this.$keep_picture(h.as_str(emoji?.["id"]), h.as_str(emoji?.["url"]));
          }
          let server_name = this.$server_name(server);
          {
            const value23 = kind;
            if (value23 === "allow") {
              let added = this.$add_many(
                h.collect(
                  h.map(h.iter(list), (arg24) => {
                    let id = arg24[0];
                    let name = arg24[1];
                    return Object.assign(Allowed.custom(id, name, server, server_name), {
                      animated: h.contains(this.moving, id),
                    });
                  }),
                ),
              );
              this.$toast(`Added ${added} emojis to the list, ${h.len(list) - added} already in the list`);
              this.$save();
              return;
            } else if (value23 === "remove") {
              let before = h.len(this.list);
              let ids = h.unique(
                h.map(h.iter(list), (arg25) => {
                  let id = arg25[0];
                  return id;
                }),
              );
              h.retain(this.list, (entry) => !h.equal(entry.server, server) && !h.contains(ids, entry.id));
              this.$toast(`Removed ${before - h.len(this.list)} emojis from the list`);
              this.$save();
              return;
            } else {
            }
          }
        }
      }
      if (this.page_open) {
        this.$draw_page();
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $import_reply(tag, answer) {
    let value26;
    {
      const value27 = answer;
      if (h.has(value27, "ok")) {
        let value = value27.ok;
        value26 = value;
      } else if (value27 === "unsupported") {
        uiLib.toast("Couldn't import: this Yapfast can't open files for plugins yet");
        this.reading = undefined;
        return;
      } else if (h.has(value27, "denied") || h.has(value27, "error")) {
        let reason = value27.error?.message ?? value27.denied?.reason;

        uiLib.toast(`Couldn't import: ${reason}`);
        this.reading = undefined;
        return;
      } else if (h.has(value27, "pending")) {
        return;
      }
    }
    if (h.equal(tag, "opened")) {
      if (!h.equal(value26?.["opened"], true)) {
        return;
      }

      let value28 = h.as_u64(value26?.["body"]);
      if (!(value28 != null)) {
        return;
      }
      let body = value28;
      this.reading = [body, []];
      this.$read_more();
      return;
    }

    let value29 = h.take(this.reading, (v) => (this.reading = undefined));
    if (!(value29 != null)) {
      return;
    }
    let body = value29[0];
    let bytes = value29[1];
    let piece = h.and_then(h.as_str(value26?.["data_base64"]), h.base64_decode) ?? "";
    h.extend_from_slice(bytes, piece);
    if (h.equal(value26?.["eof"], true) || h.is_empty(piece)) {
      hostLib.post("http.release", { body: body });
      {
        const value30 = import_(h.from_utf8_lossy(bytes));
        if (!h.failed(value30)) {
          let list = value30;

          this.list = list;
          this.$toast("Successfully imported emojis");
          this.$save();
        } else if (h.failed(value30)) {
          let why = value30.failure;
          uiLib.toast(`Failed to import emojis: ${why}`);
        }
      }
      return;
    }

    this.reading = [body, bytes];
    this.$read_more();
  }
  $read_more() {
    let value31 = this.reading;
    if (!(value31 != null)) {
      return;
    }
    let body = value31[0];
    let bytes = value31[1];
    let payload = { body: body, offset: h.len(bytes), length: 512 * 1024 };
    this.$ask("http.read", payload, "read");
  }
  $open_page() {
    this.page_open = true;
    this.$ask("servers.list", {}, "servers");
    this.$draw_page();
  }
  $offered_servers() {
    let find = h.map(h.get(this.finding, "server"), (find) => find.trim().toLowerCase()) ?? "";
    let matching = h.collect(
      h.clone(
        h.filter(
          h.iter(this.servers),
          (server) => h.is_empty(find) || h.contains(server.name.toLowerCase(), find),
        ),
      ),
    );
    let more = h.saturating_sub(h.len(matching), OPTIONS);
    return [h.collect(h.iter(matching).take(OPTIONS)), more];
  }
  $offered_emojis(server) {
    let find =
      h.map(h.get(this.finding, "emoji"), (find) => h.trim_matches(find.trim(), ":").toLowerCase()) ?? "";
    let matching = h.collect(
      h.clone(
        h.filter(h.iter(h.get(this.emojis, server)), (arg32) => {
          let name = arg32[1];
          return h.is_empty(find) || h.contains(name.toLowerCase(), find);
        }),
      ),
    );
    let more = h.saturating_sub(h.len(matching), OPTIONS);
    return [h.collect(h.iter(matching).take(OPTIONS)), more];
  }
  $search_rows(key, more, what) {
    let finding = h.clone(h.get(this.finding, key)) ?? "";
    let rows = [];
    if (more > 0 || !h.is_empty(finding)) {
      rows = h.append(rows, uiLib.row([uiLib.input(`find.${key}`, `Search for ${what}`, finding)]));
    }

    if (more > 0) {
      rows = h.append(rows, uiLib.row([uiLib.muted(`${more} more: search to find them.`)]));
    }

    return rows;
  }
  $picked_server() {
    try {
      let label = h.clone(h.get(this.chosen, "server"));
      let value33 = this.$offered_servers();
      let servers = value33[0];
      let server = h.requireValue(
        h.otherwise(
          h.and_then(label, (label34) =>
            h.clone(h.find(h.iter(servers), (server) => h.equal(server.name, label34))),
          ),
          () => h.clone(h.first(servers)),
        ),
      );
      if (!h.contains_key(this.emojis, server.id)) {
        h.insert(this.emojis, h.clone(server.id), []);
        this.$details(server.id, "emojis");
      }

      return server;
    } catch (error) {
      return h.propagate(error);
    }
  }
  $keep_picture(id, picture) {
    let value35 = [id, picture];
    if (!(value35[0] != null && value35[1] != null)) {
      return;
    }
    let id36 = value35[0];
    let picture37 = value35[1];
    if (
      h.starts_with(picture37, "https://") &&
      (h.len(this.pictures) < PICTURES || h.contains_key(this.pictures, id36))
    ) {
      h.insert(this.pictures, id36, picture37);
    }
  }
  $picture(id) {
    return h.clone(h.get(this.pictures, id)) ?? "";
  }
  static group_head(name, id) {
    return uiLib.row([uiLib.heading(name), uiLib.at_end(uiLib.small(uiLib.secondary(id, "Remove all")))]);
  }
  $emoji_item(index, entry) {
    let value39 = (() => {
      if (h.is_empty(entry.id)) {
        return ["", h.clone(entry.text)];
      } else {
        let known = this.$picture(entry.id);
        let picture38;
        if (h.is_empty(known)) {
          picture38 = `${h.discord_emoji_url(entry.id, false)}?size=64`;
        } else {
          picture38 = known;
        }

        return [picture38, h.clone(entry.name)];
      }
    })();
    let picture = value39[0];
    let name = value39[1];
    return uiLib.list_row(picture, name, "", false, [uiLib.ghost(`rm.${index}`, "Remove")]);
  }
  $draw_page() {
    let rows = [uiLib.row([uiLib.settings_form(["unicode", "custom", "disable_toasts"])])];
    let shown = 0;
    let defaults = h.collect(
      h.filter(h.enumerate(h.iter(this.list)), (arg40) => {
        let entry = arg40[1];
        return h.is_empty(entry.server);
      }),
    );
    let groups = Object.create(null);
    for (const item42 of h.items(
      h.filter(h.enumerate(h.iter(this.list)), (arg41) => {
        let entry = arg41[1];
        return !h.is_empty(entry.server);
      }),
    )) {
      let index = item42[0];
      let entry = item42[1];
      h.append(h.entry(groups, h.clone(entry.server)).$or_default(), [index, entry]);
    }
    let sections = [];
    if (!h.is_empty(defaults)) {
      sections = h.append(sections, ["Default emojis", "rmgroup.default", defaults]);
    }

    for (const item43 of h.items(h.enumerate(h.iter(groups)))) {
      let group = item43[0];
      let server = item43[1][0];
      let entries = item43[1][1];
      let name = h.otherwise(
        h.map(
          h.find(h.iter(entries), (arg45) => {
            let entry = arg45[1];
            return !h.is_empty(entry.server_name);
          }),
          (arg44) => {
            let entry = arg44[1];
            return h.clone(entry.server_name);
          },
        ),
        () => this.$server_name(server),
      );
      sections = h.append(sections, [`${name} emojis`, `rmgroup.${group}`, entries]);
    }
    for (const item46 of h.items(sections)) {
      let name = item46[0];
      let remove_all = item46[1];
      let entries = item46[2];
      let room = h.saturating_sub(SHOWN, shown);
      let cells = h.collect(
        h.map(h.iter(entries).take(room), (arg47) => {
          let index = arg47[0];
          let entry = arg47[1];
          return this.$emoji_item(index, entry);
        }),
      );
      shown += h.len(cells);
      rows = h.append(rows, Whitelist.group_head(name, remove_all));
      rows = h.extended(
        rows,
        h.map(h.iter(cells), (cell) => uiLib.row([cell])),
      );
      if (h.len(entries) > room) {
        rows = h.append(rows, uiLib.row([uiLib.muted(`${h.len(entries) - room} more`)]));
      }
    }
    if (h.is_empty(this.list)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.empty_state(
            "image",
            "No emojis in the whitelist",
            "Add them below, or from a reaction's or a server's menu.",
          ),
        ]),
      );
    }

    rows = h.append(
      rows,
      uiLib.end_buttons([
        uiLib.secondary("export", "Export emojis"),
        uiLib.secondary("import", "Import emojis"),
        uiLib.secondary("reset", "Reset emojis"),
      ]),
    );
    let custom = [];
    let value48 = this.$offered_servers();
    let servers = value48[0];
    let more_servers = value48[1];
    custom = h.extended(custom, this.$search_rows("server", more_servers, "a server"));
    {
      const value49 = this.$picked_server();
      if (value49 == null && (() => h.is_empty(this.servers))()) {
        custom = h.append(
          custom,
          uiLib.row([
            uiLib.muted(
              "Your servers load here. You can also right-click a server for Add all guild emojis, or a reaction to add or remove it.",
            ),
          ]),
        );
      } else if (value49 == null) {
        custom = h.append(custom, uiLib.row([uiLib.muted("No server matches the search.")]));
      } else if (value49 != null) {
        let server = value49;
        {
          let options = h.collect(
            h.map(h.iter(servers), (server50) => [h.clone(server50.name), this.$picture(server50.id)]),
          );
          custom = h.append(
            custom,
            uiLib.row([
              uiLib.setting("Server", "", uiLib.picker_with_icons("pick.server", "", options, server.name)),
            ]),
          );
          let value51 = this.$offered_emojis(server.id);
          let emojis = value51[0];
          let more_emoji = value51[1];
          custom = h.extended(custom, this.$search_rows("emoji", more_emoji, "an emoji"));
          if (h.is_empty(emojis)) {
            let searched = h.is_some_and(h.get(this.finding, "emoji"), (find) => !h.is_empty(find.trim()));
            custom = h.append(
              custom,
              uiLib.row([
                uiLib.muted(
                  (() => {
                    if (searched) {
                      return "No emoji matches the search.";
                    } else {
                      return "No custom emoji in this server, or they are still loading.";
                    }
                  })(),
                ),
              ]),
            );
          } else {
            let options54 = h.collect(
              h.map(h.iter(emojis), (arg52) => {
                let id = arg52[0];
                let name = arg52[1];
                let mark53;
                if (h.any(h.iter(this.list), (entry) => h.equal(entry.id, id))) {
                  mark53 = ALLOWED_MARK;
                } else {
                  mark53 = "";
                }

                return [`:${name}:${mark53}`, this.$picture(id)];
              }),
            );
            let chosen = h.otherwise(
              h.clone(
                h.filter(h.get(this.chosen, "emoji"), (label) =>
                  h.any(h.iter(options54), (arg55) => {
                    let name = arg55[0];
                    return h.equal(name, label);
                  }),
                ),
              ),
              () => h.clone(options54[0][0]),
            );
            custom = h.append(
              custom,
              uiLib.row([
                uiLib.setting_with("Emoji", "", [
                  uiLib.picker_with_icons("pick.emoji", "", options54, chosen),
                  uiLib.small(uiLib.secondary("add.emoji", "Add")),
                ]),
              ]),
            );
          }

          custom = h.append(
            custom,
            uiLib.row([
              uiLib.setting_with("All guild emojis", "", [
                uiLib.small(uiLib.secondary("remove.server", "Remove all")),
                uiLib.small(uiLib.secondary("add.server", "Add all")),
              ]),
            ]),
          );
        }
      }
    }
    rows = h.extended(rows, uiLib.group("Add custom emojis", custom));
    let picks = h.collect(
      h.map(
        h.filter(h.enumerate(h.iter(COMMON)), (arg57) => {
          let text = arg57[1];
          return !h.any(
            h.iter(this.list),
            (entry) => h.is_empty(entry.id) && h.equal(emojiLib.base(entry.text), emojiLib.base(text)),
          );
        }),
        (arg56) => {
          let index = arg56[0];
          let text = arg56[1];
          return uiLib.tip(uiLib.small(uiLib.ghost(`common.${index}`, text)), "Add to Whitelist");
        },
      ),
    );
    let unicode_rows = [];
    if (!h.is_empty(picks)) {
      unicode_rows = h.append(unicode_rows, uiLib.row([uiLib.grid(8, picks)]));
    }

    unicode_rows = h.append(
      unicode_rows,
      uiLib.row([
        uiLib.input("typed", "Type or paste emoji", this.typed),
        uiLib.small(uiLib.secondary("add.typed", "Add these")),
      ]),
    );
    rows = h.extended(rows, uiLib.group("Add Unicode emojis", unicode_rows));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $confirm(body, yes) {
    uiLib.dialog(
      uiLib.tree([
        uiLib.row([uiLib.title("Are you sure?")]),
        uiLib.row([uiLib.text(body)]),
        uiLib.dialog_buttons(["confirm.cancel", "Cancel"], yes, "danger"),
      ]),
    );
  }
  $page_input(id, value) {
    {
      const value58 = id;
      if (value58 === "#opened") {
        return this.$open_page();
      } else if (value58 === "find.server" || value58 === "find.emoji") {
        h.insert(this.finding, h.trim_start_matches(id, "find."), value);
      } else if (value58 === "pick.server") {
        h.insert(this.chosen, "server", value);
        h.remove(this.chosen, "emoji");
      } else if (value58 === "pick.emoji") {
        h.insert(this.chosen, "emoji", value);
        return;
      } else if (value58 === "typed") {
        this.typed = value;
        return;
      } else if (value58 === "add.emoji") {
        let value59 = this.$picked_server();
        if (!(value59 != null)) {
          return;
        }
        let server = value59;
        let value60 = this.$offered_emojis(server.id);
        let emojis = value60[0];
        let chosen = h.map(h.get(this.chosen, "emoji"), (label) =>
          h.trim_matches(h.trim_end_matches(label, ALLOWED_MARK), ":"),
        );
        let found = h.otherwise(
          h.and_then(chosen, (name) =>
            h.clone(
              h.find(h.iter(emojis), (arg61) => {
                let n = arg61[1];
                return h.equal(n, name);
              }),
            ),
          ),
          () => h.clone(h.first(emojis)),
        );
        let value62 = found;
        if (!(value62 != null)) {
          return;
        }
        let emoji = value62[0];
        let name = value62[1];
        if (
          this.$add_many([
            Object.assign(Allowed.custom(emoji, name, server.id, server.name), {
              animated: h.contains(this.moving, emoji),
            }),
          ]) > 0
        ) {
          this.$toast(`Added \":${name}:\" to the list`);
        } else {
          this.$toast(`\":${name}:\" is already in the list`);
        }

        return this.$save();
      } else if (value58 === "add.server" || value58 === "remove.server") {
        let value63 = this.$picked_server();
        if (!(value63 != null)) {
          return;
        }
        let server = value63;
        let kind64;
        if (h.equal(id, "add.server")) {
          kind64 = "allow";
        } else {
          kind64 = "remove";
        }

        return this.$details(server.id, kind64);
      } else if (value58 === "add.typed") {
        let found = emojiLib.unicode_in(this.typed);
        if (h.is_empty(found)) {
          uiLib.toast("Couldn't allow them: there's no emoji in what you typed");
          return;
        }

        let added = this.$add_many(h.collect(h.map(h.iter(found), (text) => Allowed.unicode(text))));
        this.$toast(`Added ${added} emojis to the list, ${h.len(found) - added} already in the list`);
        this.typed = h.clear(this.typed);
        return this.$save();
      } else if (value58 === "export") {
        let text = export_(this.list);
        {
          let answer = this.host.ask("files.save", { name: "whitelisted-emojis.json", text: text }, "saved");
          if (answer != null) {
            this.$reply("saved", answer);
          }
        }
        return;
      } else if (value58 === "import") {
        return this.$confirm("This will overwrite your current whitelist.", ["import.yes", "Import"]);
      } else if (value58 === "reset") {
        return this.$confirm("This will remove all emojis from your whitelist.", ["reset.yes", "Reset"]);
      } else if (value58 === "confirm.cancel") {
        return uiLib.clear_slot("dialog");
      } else if (value58 === "import.yes") {
        uiLib.clear_slot("dialog");
        this.$ask("files.open", { title: "Import Emojis", extensions: ["json"] }, "opened");
        return;
      } else if (value58 === "reset.yes") {
        uiLib.clear_slot("dialog");
        this.list = h.clear(this.list);
        this.$toast("Reset emojis");
        return this.$save();
      } else {
        {
          let value66;
          let index;
          if (
            ((value66 = h.and_then(h.strip_prefix(id, "rm."), (n) => h.ok(h.parse(n)))), value66 != null) &&
            ((index = value66), true)
          ) {
            if (index < h.len(this.list)) {
              let gone = h.remove(this.list, index);
              this.$toast(
                `Removed \"${(() => {
                  if (h.is_empty(gone.id)) {
                    return gone.text;
                  } else {
                    return `:${gone.name}:`;
                  }
                })()}\" from the list`,
              );
            }

            return this.$save();
          }
        }
        {
          let group = h.strip_prefix(id, "rmgroup.");
          if (group != null) {
            let before = h.len(this.list);
            if (h.equal(group, "default")) {
              h.retain(this.list, (entry) => !h.is_empty(entry.server));
            } else {
              let value68;
              let group69;
              if (((value68 = h.parse(group)), !h.failed(value68)) && ((group69 = value68), true)) {
                let servers = h.collect(
                  h.map(
                    h.filter(h.iter(this.list), (entry) => !h.is_empty(entry.server)),
                    (entry) => h.clone(entry.server),
                  ),
                );
                servers.sort();
                h.dedup(servers);
                {
                  let server = h.clone(h.get(servers, group69));
                  if (server != null) {
                    h.retain(this.list, (entry) => !h.equal(entry.server, server));
                  }
                }
              }
            }

            this.$toast(`Removed ${before - h.len(this.list)} emojis from the list`);
            return this.$save();
          }
        }
        {
          let value71;
          let index;
          if (
            ((value71 = h.and_then(h.strip_prefix(id, "common."), (n) => h.ok(h.parse(n)))),
            value71 != null) &&
            ((index = value71), true)
          ) {
            let value72 = h.get(COMMON, index);
            if (!(value72 != null)) {
              return;
            }
            let text = value72;
            let entry = Allowed.unicode(text);
            {
              let value73;
              let at;
              if (
                ((value73 = h.position(h.iter(this.list), (known) => known.$same(entry))), value73 != null) &&
                ((at = value73), true)
              ) {
                h.remove(this.list, at);
              } else {
                this.list = h.append(this.list, entry);
              }
            }
            return this.$save();
          }
        }
        return;
      }
    }
    this.$draw_page();
  }
  $menu(action, target) {
    const value74 = action;
    if (value74 === "emoji") {
      let value75 = reaction(target);
      if (!(value75 != null)) {
        uiLib.toast("Couldn't read that emoji");
        return;
      }
      let entry = value75;
      entry.animated ||= h.contains(this.moving, entry.id);
      let label76;
      if (h.is_empty(entry.id)) {
        label76 = h.clone(entry.text);
      } else {
        label76 = `:${entry.name}:`;
      }

      {
        let value77;
        let at;
        if (
          ((value77 = h.position(h.iter(this.list), (known) => known.$same(entry))), value77 != null) &&
          ((at = value77), true)
        ) {
          h.remove(this.list, at);
          this.$toast(`Removed \"${label76}\" from the list`);
        } else {
          this.list = h.append(this.list, entry);
          this.$toast(`Added \"${label76}\" to the list`);
        }
      }
      this.$save();
    } else if (value74 === "allow-server") {
      let server = textLib.discord_id(target) ?? target;
      this.$details(server, "allow");
    } else if (value74 === "remove-server") {
      let server = textLib.discord_id(target) ?? target;
      this.$details(server, "remove");
    } else {
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.list = (hostLib.get(this.host, "list") ?? []).map((item) => h.hydrate(new Allowed(), item));
    this.$migrate_toasts();
    this.$apply();
    this.$ask("servers.list", {}, "servers");
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.$apply();
      if (this.page_open) {
        this.$draw_page();
      }
    }

    for (const item78 of h.items(answers.replies)) {
      let tag = item78[0];
      let answer = item78[1];
      this.$reply(tag, answer);
    }
  }
  $input(_ctx, input) {
    const value79 = input;
    if (value79?.kind === "menu") {
      let action = value79.action;
      let target = value79.target;
      this.$menu(action, target);
    } else if (
      value79?.kind === "widget" &&
      (() => {
        let slot = value79.slot;
        let id = value79.id;
        let value = value79.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value79.slot;
      let id = value79.id;
      let value = value79.value;
      this.$page_input(id, value);
    } else if (
      value79?.kind === "widget" &&
      (() => {
        let slot = value79.slot;
        let id = value79.id;
        let value = value79.value;
        return (
          h.equal(slot, "dialog") &&
          (() => {
            const value80 = h.as_str(id);
            if (value80 === "confirm.cancel" || value80 === "import.yes" || value80 === "reset.yes") {
              return true;
            } else {
              return false;
            }
          })()
        );
      })()
    ) {
      let slot = value79.slot;
      let id = value79.id;
      let value = value79.value;
      this.$page_input(id, value);
    } else {
    }
  }
}
const plugin = new Whitelist();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
