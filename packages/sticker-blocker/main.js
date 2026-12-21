import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const NAMES = 2000;
export function has(list, id) {
  return h.any(h.iter(list), (entry) => h.equal(entry.id, id));
}
export function labels(entries) {
  return h.collect(
    h.map(h.iter(entries), (entry) => {
      let twice = h.filter(h.iter(entries), (other) => h.equal(other.name, entry.name)).count() > 1;
      if (twice) {
        let tail = h.joinText(h.rev(h.iter(h.collect(h.rev(h.chars(entry.id)).take(4)))));
        return `${entry.name} · ${tail}`;
      } else {
        return h.clone(entry.name);
      }
    }),
  );
}
export function servers_of_rooms(rooms) {
  let servers = [];
  for (const item1 of h.items(rooms)) {
    let room = item1;
    let value2 = h.as_str(room?.["server"]);
    if (!(value2 != null)) {
      continue;
    }
    let server = value2;
    if (h.equal(server, "@me") || h.any(h.iter(servers), (entry) => h.equal(entry.id, server))) {
      continue;
    }

    let names = h.collect(
      h.filter_map(
        h.filter(h.iter(rooms), (other) => h.equal(other?.["server"], server)),
        (other) => h.as_str(other?.["name"]),
      ),
    );
    let name3;
    {
      const value4 = h.len(names);
      if (value4 === 0) {
        name3 = `Server ${server}`;
      } else if (value4 === 1 || value4 === 2) {
        name3 = `Server · ${h.collect(h.map(h.iter(names), (name) => `#${name}`)).join(", ")}`;
      } else {
        let more = value4;
        name3 = `Server · #${names[0]}, #${names[1]} +${more - 2}`;
      }
    }
    servers = h.append(servers, Object.assign(new Named(), { id: server, name: name3 }));
  }
  return servers;
}
export const OPTIONS = 64;
export function narrowed(from, find) {
  let find5 = find.trim().toLowerCase();
  let matching = h.collect(
    h.clone(
      h.filter(h.iter(from), (entry) => h.is_empty(find5) || h.contains(entry.name.toLowerCase(), find5)),
    ),
  );
  let more = h.saturating_sub(h.len(matching), OPTIONS);
  return [h.collect(h.iter(matching).take(OPTIONS)), more];
}
export class Named {
  id = "";
  name = "";
}
export class Lists {
  blocked = [];
  allowed = [];
  people = [];
  servers = [];
  $list(name) {
    const value6 = name;
    if (value6 === "allowed") {
      return this.allowed;
    } else if (value6 === "people") {
      return this.people;
    } else if (value6 === "servers") {
      return this.servers;
    } else {
      return this.blocked;
    }
  }
  $list_mut(name) {
    const value7 = name;
    if (value7 === "allowed") {
      return this.allowed;
    } else if (value7 === "people") {
      return this.people;
    } else if (value7 === "servers") {
      return this.servers;
    } else {
      return this.blocked;
    }
  }
  $hides(block_all, sticker, author, server) {
    if (has(this.allowed, sticker)) {
      return undefined;
    }

    if (has(this.blocked, sticker)) {
      return "Blocked";
    }

    if (!h.is_empty(author) && has(this.people, author)) {
      return "Person";
    }

    {
      let value8;
      let server9;
      if (((value8 = server), value8 != null) && ((server9 = value8), true) && has(this.servers, server9)) {
        return "Server";
      }
    }
    return block_all ? "All" : undefined;
  }
  $toggle(list, entry) {
    let items = this.$list_mut(list);
    {
      let value10;
      let at;
      if (
        ((value10 = h.position(h.iter(items), (item) => h.equal(item.id, entry.id))), value10 != null) &&
        ((at = value10), true)
      ) {
        h.remove(items, at);
        return false;
      } else {
        items = h.append(items, entry);
        return true;
      }
    }
  }
  $flip_sticker(block_all, sticker, author, server) {
    if (this.$hides(block_all, sticker.id, author, server) != null) {
      h.retain(this.blocked, (entry) => !h.equal(entry.id, sticker.id));
      if (this.$hides(block_all, sticker.id, author, server) != null) {
        this.allowed = h.append(this.allowed, sticker);
      }

      return false;
    } else {
      h.retain(this.allowed, (entry) => !h.equal(entry.id, sticker.id));
      if (!has(this.blocked, sticker.id)) {
        this.blocked = h.append(this.blocked, sticker);
      }

      return true;
    }
  }
}
export class Blocker {
  host = new hostLib.Host();
  lists = new Lists();
  names = Object.create(null);
  people_names = Object.create(null);
  shown_once = [];
  servers = [];
  stickers = Object.create(null);
  people = [];
  chosen = Object.create(null);
  finding = Object.create(null);
  pictures = Object.create(null);
  page_open = false;
  $save() {
    let lists = h.clone(this.lists);
    hostLib.put(this.host, "lists", lists);
    indexLib.redecorate();
    if (this.page_open) {
      this.$draw_page();
    }
  }
  $sticker_name(id) {
    {
      let name = h.get(this.names, id);
      if (name != null) {
        return h.clone(name);
      }
    }
    return h.otherwise(
      h.map(
        h.find(h.flatten(h.values(this.stickers)), (entry) => h.equal(entry.id, id)),
        (entry) => h.clone(entry.name),
      ),
      () => `Sticker ${id}`,
    );
  }
  $learn(id, name) {
    if (h.is_empty(id) || h.is_empty(name)) {
      return;
    }

    if (h.len(this.names) >= NAMES && !h.contains_key(this.names, id)) {
      let first = h.clone(h.keys(this.names).next());
      if (first != null) {
        h.remove(this.names, first);
      }
    }

    h.insert(this.names, id, name);
    let renamed = false;
    for (const item13 of h.items([this.lists.blocked, this.lists.allowed])) {
      let list = item13;
      for (const item14 of h.items(
        h.filter(h.iter(list), (entry) => h.equal(entry.id, id) && h.starts_with(entry.name, "Sticker ")),
      )) {
        let entry = item14;
        entry.name = name;
        renamed = true;
      }
    }
    if (renamed) {
      let lists = h.clone(this.lists);
      hostLib.put(this.host, "lists", lists);
    }
  }
  $ask(method, payload, tag) {
    let answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.$reply(tag, answer);
    }
  }
  $reply(tag, answer) {
    try {
      if (
        h.equal(tag, "servers") &&
        (() => {
          const value16 = answer;
          if (value16 === "unsupported") {
            return true;
          } else {
            return false;
          }
        })()
      ) {
        this.$ask("rooms.list", { limit: 400 }, "rooms");
        return;
      }

      let value17 = answer;
      if (!h.has(value17, "ok")) {
        return;
      }
      let value = value17.ok;
      {
        const value18 = tag;
        if (value18 === "rooms") {
          let rooms = h.clone(h.as_array(value)) ?? [];
          this.servers = servers_of_rooms(rooms);
        } else if (value18 === "servers") {
          this.servers = h.collect(
            h.filter_map(h.iter(h.as_array(value)), (server) => {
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
          for (const item19 of h.items(h.iter(h.as_array(value)))) {
            let server = item19;
            this.$keep_picture(h.as_str(server?.["id"]), h.as_str(server?.["icon"]));
          }
          h.sort_by_key(this.servers, (server) => server.name.toLowerCase());
        } else if (value18 === "friends" || value18 === "blocked") {
          for (const item20 of h.items(h.iter(h.as_array(value)))) {
            let person = item20;
            let value21 = h.and_then(h.as_str(person?.["id"]), textLib.discord_id);
            if (!(value21 != null)) {
              continue;
            }
            let id = value21;
            let name = h.as_str(person?.["name"]) ?? h.as_str(person?.["username"]) ?? id;
            h.insert(this.people_names, id, name);
            this.$keep_picture(id, h.as_str(person?.["avatar"]));
          }
          this.$refresh_people();
        } else {
          let server = h.strip_prefix(tag, "details:");
          if (server != null) {
            let list = h.collect(
              h.filter_map(h.iter(h.as_array(value?.["stickers"])), (sticker) => {
                try {
                  return Object.assign(new Named(), {
                    id: h.requireValue(h.as_str(sticker?.["id"])),
                    name: h.as_str(sticker?.["name"]) ?? "sticker",
                  });
                } catch (error) {
                  return h.propagate(error);
                }
              }),
            );
            for (const item23 of h.items(list)) {
              let sticker = item23;
              h.entry(this.names, h.clone(sticker.id)).$or_insert_with(() => h.clone(sticker.name));
            }
            for (const item24 of h.items(h.iter(h.as_array(value?.["stickers"])))) {
              let sticker = item24;
              this.$keep_picture(h.as_str(sticker?.["id"]), h.as_str(sticker?.["url"]));
            }
            h.insert(this.stickers, server, list);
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
  $refresh_people() {
    this.people = h.collect(
      h.map(h.iter(this.people_names), (arg25) => {
        let id = arg25[0];
        let name = arg25[1];
        return Object.assign(new Named(), { id: h.clone(id), name: h.clone(name) });
      }),
    );
    h.sort_by_key(this.people, (person) => person.name.toLowerCase());
  }
  $open_page() {
    this.page_open = true;
    this.$refresh_people();
    this.$ask("servers.list", {}, "servers");
    this.$ask("people.friends", {}, "friends");
    this.$ask("people.blocked", {}, "blocked");
    this.$draw_page();
  }
  $offered(key) {
    let from26;
    if (h.equal(key, "people")) {
      from26 = this.people;
    } else {
      from26 = this.servers;
    }

    return narrowed(from26, h.map(h.get(this.finding, key), h.as_str) ?? "");
  }
  $keep_picture(id, picture) {
    let value27 = [id, picture];
    if (!(value27[0] != null && value27[1] != null)) {
      return;
    }
    let id28 = value27[0];
    let picture29 = value27[1];
    if (
      h.starts_with(picture29, "https://") &&
      (h.len(this.pictures) < NAMES || h.contains_key(this.pictures, id28))
    ) {
      h.insert(this.pictures, id28, picture29);
    }
  }
  $picture(id) {
    return h.clone(h.get(this.pictures, id)) ?? "";
  }
  $options(entries) {
    return h.collect(
      h.map(h.zip(h.iter(labels(entries)), entries), (arg30) => {
        let label = arg30[0];
        let entry = arg30[1];
        return [label, this.$picture(entry.id)];
      }),
    );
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
  $picker_server(list) {
    try {
      let label = h.clone(h.get(this.chosen, `${list}.server`));
      let value31 = this.$offered(`${list}.server`);
      let servers = value31[0];
      let names = labels(servers);
      let at =
        h.and_then(label, (label32) => h.position(h.iter(names), (name) => h.equal(name, label32))) ?? 0;
      let server = h.requireValue(h.clone(h.get(servers, at)));
      if (!h.contains_key(this.stickers, server.id)) {
        h.insert(this.stickers, h.clone(server.id), []);
        this.$ask("servers.details", { server: server.id }, `details:${server.id}`);
      }

      return server;
    } catch (error) {
      return h.propagate(error);
    }
  }
  $list_rows(list, title, empty) {
    let entries = this.lists.$list(list);
    let caption33;
    if (h.is_empty(entries)) {
      caption33 = title;
    } else {
      caption33 = `${title} · ${h.len(entries)}`;
    }

    let rows = [uiLib.row([uiLib.caption(caption33)])];
    if (h.is_empty(entries)) {
      rows = h.append(rows, uiLib.row([empty]));
    }

    for (const item34 of h.items(h.enumerate(h.iter(entries)))) {
      let index = item34[0];
      let entry = item34[1];
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.list_row(this.$picture(entry.id), entry.name, "", h.equal(list, "people"), [
            uiLib.ghost(`remove.${list}.${index}`, "Remove"),
          ]),
        ]),
      );
    }
    return rows;
  }
  $sticker_picker(list) {
    let key = `${list}.server`;
    let value35 = this.$offered(key);
    let offered = value35[0];
    let more = value35[1];
    let rows = this.$search_rows(key, more, "a server");
    let value36 = this.$picker_server(list);
    if (!(value36 != null)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.muted(
            (() => {
              if (h.is_empty(this.servers)) {
                return "Your servers load here. You can also right-click a sticker in a message.";
              } else {
                return "No server matches the search.";
              }
            })(),
          ),
        ]),
      );
      return rows;
    }
    let server = value36;
    let servers = this.$options(offered);
    let server_label = h.clone(servers[h.position(h.iter(offered), (s) => h.equal(s.id, server.id)) ?? 0][0]);
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.setting(
          "Add a sticker from",
          "",
          uiLib.picker_with_icons(`pick.${list}.server`, "", servers, server_label),
        ),
      ]),
    );
    let stickers = h.clone(h.get(this.stickers, server.id)) ?? [];
    if (h.is_empty(stickers)) {
      rows = h.append(
        rows,
        uiLib.row([uiLib.muted("No stickers in this server, or they are still loading.")]),
      );
    } else {
      let options = this.$options(stickers);
      let chosen = h.otherwise(
        h.clone(
          h.filter(h.get(this.chosen, `${list}.sticker`), (label) =>
            h.any(h.iter(options), (arg37) => {
              let name = arg37[0];
              return h.equal(name, label);
            }),
          ),
        ),
        () => h.clone(options[0][0]),
      );
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.setting_with("Sticker", "", [
            uiLib.picker_with_icons(`pick.${list}.sticker`, "", options, chosen),
            uiLib.small(uiLib.secondary(`add.${list}`, "Add")),
          ]),
        ]),
      );
    }

    return rows;
  }
  $simple_picker(list, label, what, none) {
    let value38 = this.$offered(list);
    let from = value38[0];
    let more = value38[1];
    let rows = this.$search_rows(list, more, what);
    if (h.is_empty(from)) {
      let searched = h.is_some_and(h.get(this.finding, list), (find) => !h.is_empty(find.trim()));
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.muted(
            (() => {
              if (searched) {
                return "Nothing matches the search.";
              } else {
                return none;
              }
            })(),
          ),
        ]),
      );
      return rows;
    }

    let options = this.$options(from);
    let chosen = h.otherwise(
      h.clone(
        h.filter(h.get(this.chosen, list), (value) =>
          h.any(h.iter(options), (arg39) => {
            let name = arg39[0];
            return h.equal(name, value);
          }),
        ),
      ),
      () => h.clone(options[0][0]),
    );
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.setting_with(label, "", [
          uiLib.picker_with_icons(`pick.${list}`, "", options, chosen),
          uiLib.small(uiLib.secondary(`add.${list}`, "Add")),
        ]),
      ]),
    );
    return rows;
  }
  $draw_page() {
    let rows = [uiLib.row([uiLib.settings_form(["picture", "line", "button"])])];
    rows = h.extended(
      rows,
      this.$list_rows(
        "blocked",
        "Blocked Stickers",
        uiLib.muted(
          "None yet. Right-click a sticker in a message and pick Hide or show this sticker, or add one here.",
        ),
      ),
    );
    rows = h.extended(rows, this.$sticker_picker("blocked"));
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.muted(
          "Hiding a sticker hides its message's pictures and files too: Yapfast hides a message's media together.",
        ),
      ]),
    );
    rows = h.append(rows, uiLib.row([uiLib.settings_form(["block_all", "spare_own"])]));
    rows = h.extended(
      rows,
      this.$list_rows(
        "allowed",
        "Always shown",
        uiLib.muted("None yet. These show even where stickers are hidden, and while every sticker is."),
      ),
    );
    rows = h.extended(rows, this.$sticker_picker("allowed"));
    rows = h.extended(
      rows,
      this.$list_rows(
        "people",
        "People whose stickers are hidden",
        uiLib.muted("Nobody yet. You can also use a person's menu."),
      ),
    );
    rows = h.extended(
      rows,
      this.$simple_picker(
        "people",
        "Add a person",
        "a person",
        "Your friends, the people you blocked and those whose messages you saw while this plugin ran show up here.",
      ),
    );
    rows = h.extended(
      rows,
      this.$list_rows(
        "servers",
        "Servers where stickers are hidden",
        uiLib.muted("None yet. You can also use a server's menu."),
      ),
    );
    rows = h.extended(
      rows,
      this.$simple_picker("servers", "Add a server", "a server", "Your servers load here."),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $page_input(id, value) {
    if (h.equal(id, "#opened")) {
      this.$open_page();
      return;
    }

    {
      let key = h.strip_prefix(id, "find.");
      if (key != null) {
        h.insert(this.finding, key, value);
        this.$draw_page();
        return;
      }
    }
    {
      let what = h.strip_prefix(id, "pick.");
      if (what != null) {
        h.insert(this.chosen, what, value);
        if (h.ends_with(what, ".server")) {
          this.$draw_page();
        }

        return;
      }
    }
    {
      let list = h.strip_prefix(id, "add.");
      if (list != null) {
        let entry43;
        {
          const value44 = list;
          if (value44 === "blocked" || value44 === "allowed") {
            let value45 = this.$picker_server(list);
            if (!(value45 != null)) {
              return;
            }
            let server = value45;
            let stickers = h.clone(h.get(this.stickers, server.id)) ?? [];
            let names = labels(stickers);
            let label = h.clone(h.get(this.chosen, `${list}.sticker`));
            let at =
              h.and_then(label, (label46) => h.position(h.iter(names), (name) => h.equal(name, label46))) ??
              0;
            entry43 = h.clone(h.get(stickers, at));
          } else if (value44 === "people" || value44 === "servers") {
            let value47 = this.$offered(list);
            let from = value47[0];
            let names = labels(from);
            let label = h.clone(h.get(this.chosen, list));
            let at =
              h.and_then(label, (label48) => h.position(h.iter(names), (name) => h.equal(name, label48))) ??
              0;
            entry43 = h.clone(h.get(from, at));
          } else {
            entry43 = undefined;
          }
        }
        let value49 = entry43;
        if (!(value49 != null)) {
          return;
        }
        let entry50 = value49;
        let items = this.lists.$list_mut(list);
        if (!has(items, entry50.id)) {
          items = h.append(items, entry50);
        }

        this.$save();
        return;
      }
    }
    {
      let rest = h.strip_prefix(id, "remove.");
      if (rest != null) {
        let value52 = h.split_once(rest, ".");
        if (!(value52 != null)) {
          return;
        }
        let list = value52[0];
        let index = value52[1];
        let value53 = h.parse(index);
        if (!!h.failed(value53)) {
          return;
        }
        let index54 = value53;
        let items = this.lists.$list_mut(list);
        if (index54 < h.len(items)) {
          h.remove(items, index54);
        }

        this.$save();
        return;
      }
    }
  }
  $menu(action, target) {
    let block_all = this.host.boolean("block_all");
    {
      const value55 = action;
      if (value55 === "sticker") {
        let id = textLib.discord_id(target) ?? target;
        let name = this.$sticker_name(id);
        let hidden = this.lists.$flip_sticker(
          block_all,
          Object.assign(new Named(), { id: id, name: h.clone(name) }),
          "",
          undefined,
        );
        uiLib.toast(
          (() => {
            if (hidden) {
              return `${name} is hidden now`;
            } else {
              return `${name} shows again`;
            }
          })(),
        );
        this.$save();
      } else if (value55 === "person") {
        let id = textLib.discord_id(target) ?? target;
        let name = this.$person_name(id);
        let on = this.lists.$toggle("people", Object.assign(new Named(), { id: id, name: h.clone(name) }));
        uiLib.toast(
          (() => {
            if (on) {
              return `${name}'s stickers are hidden now`;
            } else {
              return `${name}'s stickers show again`;
            }
          })(),
        );
        this.$save();
      } else if (value55 === "server") {
        let id = textLib.discord_id(target) ?? target;
        let name = h.otherwise(
          h.map(
            h.find(h.iter(this.servers), (server) => h.equal(server.id, id)),
            (server) => h.clone(server.name),
          ),
          () => `Server ${id}`,
        );
        let on = this.lists.$toggle("servers", Object.assign(new Named(), { id: id, name: h.clone(name) }));
        uiLib.toast(
          (() => {
            if (on) {
              return `Stickers in ${name} are hidden now`;
            } else {
              return `Stickers in ${name} show again`;
            }
          })(),
        );
        this.$save();
      } else {
      }
    }
  }
  $person_name(id) {
    {
      let name = h.get(this.people_names, id);
      if (name != null) {
        return h.clone(name);
      }
    }
    {
      const value57 = this.host.ask("people.get", { person: id }, "person");
      if (
        value57 != null &&
        h.has(value57, "ok") &&
        (() => {
          let person = value57.ok;
          return !(person == null);
        })()
      ) {
        let person = value57.ok;

        return h.as_str(person?.["display_name"]) ?? h.as_str(person?.["name"]) ?? id;
      } else {
        return `User ${id}`;
      }
    }
  }
  $decoration_input(id, subject) {
    if (h.equal(id, "show")) {
      h.insert(this.shown_once, subject);
      indexLib.redecorate();
      return;
    }

    {
      let sticker = h.strip_prefix(id, "unblock-");
      if (sticker != null) {
        h.retain(this.lists.blocked, (entry) => !h.equal(entry.id, sticker));
        this.$save();
      } else {
        let sticker = h.strip_prefix(id, "always-");
        if (sticker != null) {
          let name = this.$sticker_name(sticker);
          if (!has(this.lists.allowed, sticker)) {
            this.lists.allowed = h.append(
              this.lists.allowed,
              Object.assign(new Named(), { id: sticker, name: name }),
            );
          }

          this.$save();
        }
      }
    }
  }
  $decorate(row) {
    if (h.is_empty(row.stickers) || h.contains(this.shown_once, row.message)) {
      return undefined;
    }

    if (row.own && this.host.boolean("spare_own")) {
      return undefined;
    }

    let block_all = this.host.boolean("block_all");
    let author = textLib.person_id(row.author);
    let server = h.filter(
      h.map(textLib.room_parts(row.room), (arg60) => {
        let server = arg60[0];
        return server;
      }),
      (server) => !h.equal(server, "@me"),
    );
    let hidden = h.collect(
      h.filter_map(h.iter(row.stickers), (sticker) => {
        let id = textLib.discord_id(sticker) ?? sticker;
        return h.map(this.lists.$hides(block_all, id, author, server), (why) => [id, why]);
      }),
    );
    if (h.is_empty(hidden)) {
      return undefined;
    }

    let rows = [];
    if (this.host.boolean("picture")) {
      let picture = uiLib.image("asset:assets/blocked.png", "sticker blocked");
      picture["width"] = 160;
      picture["height"] = 188;
      rows = h.append(rows, uiLib.row([picture]));
    }

    for (const item61 of h.items(hidden)) {
      let id = item61[0];
      let why = item61[1];
      let name = this.$sticker_name(id);
      if (this.host.boolean("line")) {
        let reason62;
        {
          const value63 = why;
          if (value63 === "Blocked") {
            reason62 = "Blocked Sticker";
          } else if (value63 === "All") {
            reason62 = "Hidden Sticker (every sticker is)";
          } else if (value63 === "Person") {
            reason62 = "Hidden Sticker (from someone whose stickers you hide)";
          } else if (value63 === "Server") {
            reason62 = "Hidden Sticker (in a server whose stickers you hide)";
          }
        }
        rows = h.append(rows, uiLib.row([uiLib.text(`${reason62}. ID: ${id}, NAME: ${name}`)]));
      }

      if (this.host.boolean("button")) {
        let called64;
        if (h.equal(name, `Sticker ${id}`)) {
          called64 = "this sticker";
        } else {
          called64 = h.clone(name);
        }

        let value65 = (() => {
          if (h.equal(why, "Blocked")) {
            return [`unblock-${id}`, `Unblock ${called64}`];
          } else {
            return [`always-${id}`, `Always show ${called64}`];
          }
        })();
        let button = value65[0];
        let words = value65[1];
        let unblock66;
        if (h.equal(why, "Blocked")) {
          unblock66 = uiLib.danger(button, words);
        } else {
          unblock66 = uiLib.secondary(button, words);
        }

        rows = h.append(rows, uiLib.row([unblock66, uiLib.secondary("show", "Show once")]));
      }
    }
    return Object.assign(new indexLib.Decoration(), {
      hide_media: true,
      tree: !h.is_empty(rows) ? (() => uiLib.tree(rows))() : undefined,
    }).$into_answer();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.lists = hostLib.get(this.host, "lists") ?? new Lists();
    this.$ask("servers.list", {}, "servers");
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      indexLib.redecorate();
      if (this.page_open) {
        this.$draw_page();
      }
    }

    for (const item67 of h.items(answers.replies)) {
      let tag = item67[0];
      let answer = item67[1];
      this.$reply(tag, answer);
    }
  }
  $event(_ctx, event) {
    {
      let value68;
      let envelope;
      if (((value68 = event), value68?.kind === "message_create") && ((envelope = value68), true)) {
        let payload = envelope.payload;
        for (const item69 of h.items(h.iter(h.as_array(payload?.["stickers"])))) {
          let sticker = item69;
          let id = h.as_str(sticker?.["id"]) ?? "";
          let name = h.as_str(sticker?.["name"]) ?? "";
          this.$learn(id, name);
        }
        let author = payload?.["author"];
        {
          let value70;
          let id;
          if (
            ((value70 = h.and_then(h.as_str(author?.["id"]), textLib.discord_id)), value70 != null) &&
            ((id = value70), true) &&
            !h.equal(author?.["own"], true)
          ) {
            let name = h.as_str(author?.["display_name"]) ?? h.as_str(author?.["name"]) ?? id;
            if (h.len(this.people_names) < NAMES || h.contains_key(this.people_names, id)) {
              h.insert(this.people_names, id, name);
            }
          }
        }
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    const value71 = input;
    if (value71?.kind === "menu") {
      let action = value71.action;
      let target = value71.target;
      this.$menu(action, target);
    } else if (
      value71?.kind === "widget" &&
      (() => {
        let slot = value71.slot;
        let id = value71.id;
        let value = value71.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value71.slot;
      let id = value71.id;
      let value = value71.value;
      this.$page_input(id, value);
    } else if (
      value71?.kind === "widget" &&
      (() => {
        let slot = value71.slot;
        let id = value71.id;
        let subject = value71.subject;
        return h.equal(slot, "message");
      })()
    ) {
      let slot = value71.slot;
      let id = value71.id;
      let subject = value71.subject;
      this.$decoration_input(id, subject);
    } else {
    }
  }
}
const plugin = new Blocker();
register({
  decorate(request) {
    return plugin.$decorate(h.hydrate(new indexLib.DecorateRequest(), request));
  },
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
