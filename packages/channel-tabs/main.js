import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export const OPEN_TABS = "open_tabs";
export const OPEN_INDEX = "open_index";
export const TAB_SET = "tab_set";
export const BOOKMARKS = "bookmarks";
export const CLOSED_KEPT = 32;
export const TAB = "t";
export const BOOKMARK = "b";
export function now_ms() {
  return hostLib.now_ms();
}
export function room_of_target(target) {
  return h.starts_with(target, "discord:") && h.matches(target, ":").count() >= 2
    ? (() => target)()
    : undefined;
}
export function tab_id(strip_id) {
  try {
    return h.ok(h.parse(h.requireValue(h.strip_prefix(strip_id, TAB))));
  } catch (error) {
    return h.propagate(error);
  }
}
export function bookmark_at(strip_id) {
  try {
    let rest = h.requireValue(h.strip_prefix(strip_id, BOOKMARK));
    let parts = h.split(rest, ".");
    let index = h.requireValue(h.ok(h.parse(h.requireValue(parts.next()))));
    let inner = h.and_then(parts.next(), (part) => h.ok(h.parse(part)));
    return [index, inner];
  } catch (error) {
    return h.propagate(error);
  }
}
export function open_room(room) {
  h.io_open_room(room);
}
export function mark_read(room) {
  h.io_mark_read(room);
}
export class TabState {
  id = 0;
  room = "";
  compact = false;
}
export class Bookmark {
  toJSON() {
    const result = { ...this };
    if (this.colour == null) delete result.colour;
    if (h.is_empty(this.items)) delete result.items;
    return result;
  }
  room = "";
  name = "";
  colour = undefined;
  items = [];
  $is_folder() {
    return h.is_empty(this.room);
  }
}
export class RoomInfo {
  name = "";
  dm = false;
  server = undefined;
}
export class ChannelTabs {
  host = new hostLib.Host();
  tabs = [];
  open = undefined;
  history = [];
  closed = [];
  bookmarks = [];
  rooms = Object.create(null);
  next_id = 0;
  current = "";
  navigating = undefined;
  viewing_bookmark = false;
  last_switch_ms = 0;
  restored = false;
  folder_open = undefined;
  editing = undefined;
  edit_name = "";
  $setting_on(key) {
    return this.host.boolean(key);
  }
  $startup() {
    return this.host.string("on_startup");
  }
  $max_tabs() {
    return h.integer(Math.max(hostLib.integer(this.host, "max_open_tabs"), 0));
  }
  $info(room) {
    return h.clone(h.get(this.rooms, room)) ?? "";
  }
  $label(room) {
    let info = this.$info(room);
    if (h.is_empty(info.name)) {
      return "Unknown channel";
    } else {
      return info.name;
    }
  }
  $server_of(room) {
    return h.and_then(h.get(this.rooms, room), (info) => h.clone(info.server));
  }
  $read_rooms(answer) {
    let value1 = answer;
    if (!(h.has(value1, "ok") && Array.isArray(value1.ok))) {
      return;
    }
    let rooms = value1.ok;
    for (const item2 of h.items(rooms)) {
      let room = item2;
      let value3 = h.as_str(room?.["id"]);
      if (!(value3 != null)) {
        continue;
      }
      let id = value3;
      h.insert(
        this.rooms,
        id,
        Object.assign(new RoomInfo(), {
          name: h.as_str(room?.["name"]) ?? "",
          dm: h.as_bool(room?.["dm"]) ?? false,
          server: h.map(h.as_str(room?.["server"]), h.to_owned),
        }),
      );
    }
  }
  $read_room_view(room) {
    let value4;
    let id;
    if (((value4 = h.as_str(room?.["id"])), value4 != null) && ((id = value4), true)) {
      h.insert(
        this.rooms,
        id,
        Object.assign(new RoomInfo(), {
          name: h.as_str(room?.["name"]) ?? "",
          dm: h.as_bool(room?.["dm"]) ?? false,
          server: h.map(h.as_str(room?.["server"]), h.to_owned),
        }),
      );
    }
  }
  $ask_rooms() {
    let answer = this.host.ask("rooms.list", { limit: 400 }, "rooms");
    if (answer != null) {
      this.$read_rooms(answer);
    }
  }
  $tab_index(id) {
    return h.position(h.iter(this.tabs), (tab) => h.equal(tab.id, id));
  }
  $open_tab() {
    return h.and_then(this.open, (id) => h.find(h.iter(this.tabs), (tab) => h.equal(tab.id, id)));
  }
  $gen_id() {
    this.next_id += 1;
    return this.next_id;
  }
  $create_tab(room, switch_, compact, bypass_one) {
    let compact6 = h.otherwise(compact, () => this.$setting_on("open_new_tabs_in_compact_mode"));
    let server = this.$server_of(room);
    {
      let value7;
      let server8;
      let value9;
      let existing;
      if (
        !bypass_one &&
        this.$setting_on("one_tab_per_server") &&
        ((value7 = server), value7 != null) &&
        ((server8 = value7), true) &&
        ((value9 = h.position(h.iter(this.tabs), (tab) =>
          h.equal(this.$server_of(tab.room), h.as_str(server8)),
        )),
        value9 != null) &&
        ((existing = value9), true)
      ) {
        this.tabs[existing].room = room;
        this.tabs[existing].compact = compact6;
        let id = this.tabs[existing].id;
        if (switch_) {
          this.$move_to_tab(id);
        }

        this.$save();
        return;
      }
    }
    let most = this.$max_tabs();
    if (most > 0 && h.len(this.tabs) >= most) {
      {
        let value10;
        let index;
        if (
          ((value10 = h.and_then(this.open, (id) => this.$tab_index(id))), value10 != null) &&
          ((index = value10), true)
        ) {
          this.tabs[index].room = room;
          this.tabs[index].compact = compact6;
          let id = this.tabs[index].id;
          if (!switch_) {
            this.$move_to_tab(id);
          }
        }
      }
      this.$save();
      return;
    }

    let id = this.$gen_id();
    this.tabs = h.append(this.tabs, Object.assign(new TabState(), { id: id, room: room, compact: compact6 }));
    if (switch_) {
      this.$move_to_tab(id);
    }

    this.$save();
  }
  $move_to_tab(id) {
    let value11 = h.clone(h.find(h.iter(this.tabs), (tab) => h.equal(tab.id, id)));
    if (!(value11 != null)) {
      return;
    }
    let tab = value11;
    this.viewing_bookmark = false;
    this.open = id;
    h.retain(this.history, (held) => !h.equal(held, id));
    this.history = h.append(this.history, id);
    if (!h.equal(tab.room, this.current)) {
      this.navigating = h.clone(tab.room);
      open_room(tab.room);
    }

    this.$draw();
  }
  $close_tab(id) {
    if (h.len(this.tabs) <= 1) {
      return;
    }

    let value12 = this.$tab_index(id);
    if (!(value12 != null)) {
      return;
    }
    let index = value12;
    let closed = h.remove(this.tabs, index);
    this.$remember_closed(closed);
    h.retain(this.history, (held) => !h.equal(held, id));
    if (h.equal(this.open, id)) {
      let next = h.otherwise(
        h.find(h.rev(h.iter(this.history)), (held) => this.$tab_index(held) != null),
        () => {
          let fallback13;
          if (index < h.len(this.tabs)) {
            fallback13 = index;
          } else {
            fallback13 = 0;
          }

          return this.tabs[fallback13].id;
        },
      );
      this.$move_to_tab(next);
    }

    this.$save();
  }
  $remember_closed(tab) {
    this.closed = h.append(this.closed, tab);
    if (h.len(this.closed) > CLOSED_KEPT) {
      h.remove(this.closed, 0);
    }
  }
  $close_others(id) {
    let value14 = h.clone(h.find(h.iter(this.tabs), (tab) => h.equal(tab.id, id)));
    if (!(value14 != null)) {
      return;
    }
    let kept = value14;
    let removed = h.collect(
      h.filter(h.drain(this.tabs, h.range(0, undefined)), (tab) => !h.equal(tab.id, id)),
    );
    for (const item15 of h.items(h.rev(h.iter(removed)))) {
      let tab = item15;
      this.$remember_closed(tab);
    }
    this.tabs = h.append(this.tabs, kept);
    this.history = h.clear(this.history);
    this.$move_to_tab(id);
    this.$save();
  }
  $close_right(id) {
    let value16 = this.$tab_index(id);
    if (!(value16 != null)) {
      return;
    }
    let index = value16;
    let removed = h.collect(h.drain(this.tabs, h.range(index + 1, undefined)));
    for (const item17 of h.items(h.rev(h.iter(removed)))) {
      let tab = item17;
      this.$remember_closed(tab);
    }
    if (!h.is_some_and(this.open, (open) => this.$tab_index(open) != null)) {
      let last = h.map(h.last(this.tabs), (tab) => tab.id);
      {
        let last19 = last;
        if (last19 != null) {
          this.$move_to_tab(last19);
        }
      }
    }

    this.$save();
  }
  $close_left(id) {
    let value20 = this.$tab_index(id);
    if (!(value20 != null)) {
      return;
    }
    let index = value20;
    let removed = h.collect(h.drain(this.tabs, h.range(0, index)));
    for (const item21 of h.items(h.rev(h.iter(removed)))) {
      let tab = item21;
      this.$remember_closed(tab);
    }
    if (!h.is_some_and(this.open, (open) => this.$tab_index(open) != null)) {
      let first = h.map(h.first(this.tabs), (tab) => tab.id);
      {
        let first23 = first;
        if (first23 != null) {
          this.$move_to_tab(first23);
        }
      }
    }

    this.$save();
  }
  $reopen_closed() {
    let value24 = this.closed.pop();
    if (!(value24 != null)) {
      uiLib.toast("No closed tab to reopen");
      return;
    }
    let tab = value24;
    this.$create_tab(tab.room, true, tab.compact, false);
  }
  $toggle_compact(id) {
    let index = this.$tab_index(id);
    if (index != null) {
      this.tabs[index].compact = !this.tabs[index].compact;
      this.$save();
    }
  }
  $reorder(id, to) {
    let value26 = this.$tab_index(id);
    if (!(value26 != null)) {
      return;
    }
    let from = value26;
    let tab = h.remove(this.tabs, from);
    let to27 = Math.min(to, h.len(this.tabs));
    h.insert(this.tabs, to27, tab);
    this.$save();
  }
  $cycle(forward) {
    if (h.is_empty(this.tabs)) {
      return;
    }

    let at = h.and_then(this.open, (id) => this.$tab_index(id)) ?? 0;
    let next28;
    if (forward) {
      next28 = (at + 1) % h.len(this.tabs);
    } else {
      next28 = (at + h.len(this.tabs) - 1) % h.len(this.tabs);
    }

    let id = this.tabs[next28].id;
    this.$move_to_tab(id);
  }
  $channel_switched(room) {
    if (this.viewing_bookmark && this.$setting_on("bookmarks_independent_from_tabs")) {
      return;
    }

    this.viewing_bookmark = false;
    let existing = h.map(
      h.find(h.iter(this.tabs), (tab) => h.equal(tab.room, room)),
      (tab) => tab.id,
    );
    {
      let value29;
      let id;
      if (
        this.$setting_on("switch_to_existing_tab") &&
        ((value29 = existing), value29 != null) &&
        ((id = value29), true)
      ) {
        this.open = id;
        h.retain(this.history, (held) => !h.equal(held, id));
        this.history = h.append(this.history, id);
        this.$save();
        return;
      }
    }
    if (this.$setting_on("create_new_tab_if_not_exists")) {
      let now = now_ms();
      let window_ms = h.integer(
        Math.max(hostLib.number(this.host, "rapid_navigation_threshold"), 1.0) * 1000.0,
      );
      let rapid = h.saturating_sub(now, this.last_switch_ms) < window_ms;
      this.last_switch_ms = now;
      {
        let value30;
        let index;
        if (
          rapid &&
          this.$setting_on("enable_rapid_navigation") &&
          ((value30 = h.and_then(this.open, (id) => this.$tab_index(id))), value30 != null) &&
          ((index = value30), true) &&
          !h.equal(this.tabs[index].room, room)
        ) {
          this.tabs[index].room = room;
          this.$save();
          return;
        }
      }
      if (existing == null) {
        this.$create_tab(room, true, undefined, false);
      } else {
        let id = existing;
        if (id != null) {
          this.open = id;
          this.$save();
        }
      }

      return;
    }

    {
      let value32;
      let index;
      if (
        ((value32 = h.and_then(this.open, (id) => this.$tab_index(id))), value32 != null) &&
        ((index = value32), true)
      ) {
        if (!h.equal(this.tabs[index].room, room)) {
          this.tabs[index].room = room;
          this.$save();
        }
      } else {
        this.$create_tab(room, true, undefined, false);
      }
    }
  }
  $restore() {
    if (this.restored || h.is_empty(this.current)) {
      return;
    }

    this.restored = true;
    this.closed = h.clear(this.closed);
    this.history = h.clear(this.history);
    {
      const value33 = h.as_str(this.$startup());
      if (value33 === "remember") {
        let saved = hostLib.get(this.host, OPEN_TABS) ?? [];
        let index = hostLib.get(this.host, OPEN_INDEX) ?? 0;
        if (h.is_empty(saved)) {
          uiLib.toast("Channel Tabs: no saved tabs to restore");
        } else {
          for (const item34 of h.items(saved)) {
            let tab = item34;
            this.$create_tab(tab.room, false, tab.compact, true);
          }
          this.open = h.map(h.get(this.tabs, index) ?? h.first(this.tabs), (tab) => tab.id);
        }
      } else if (value33 === "preset") {
        let set = hostLib.get(this.host, TAB_SET) ?? [];
        for (const item35 of h.items(set)) {
          let tab = item35;
          this.$create_tab(tab.room, false, tab.compact, true);
        }
        this.open = h.map(h.first(this.tabs), (tab) => tab.id);
      } else {
      }
    }
    if (h.is_empty(this.tabs)) {
      let current = h.clone(this.current);
      this.$create_tab(current, false, undefined, true);
      this.open = h.map(h.first(this.tabs), (tab) => tab.id);
    }

    {
      let id = this.open;
      if (id != null) {
        this.$move_to_tab(id);
      }
    }
    this.$save();
  }
  $save() {
    let tabs = h.clone(this.tabs);
    let index = h.and_then(this.open, (id) => this.$tab_index(id)) ?? 0;
    hostLib.put(this.host, OPEN_TABS, tabs);
    hostLib.put(this.host, OPEN_INDEX, index);
    this.$draw();
  }
  $save_set() {
    let tabs = h.clone(this.tabs);
    hostLib.put(this.host, TAB_SET, tabs);
    uiLib.toast(`Saved ${h.len(tabs)} tab(s) as the start set`);
  }
  $save_bookmarks() {
    let bookmarks = h.clone(this.bookmarks);
    hostLib.put(this.host, BOOKMARKS, bookmarks);
    this.$draw();
  }
  $add_bookmark(room) {
    let name = this.$label(room);
    this.bookmarks = h.append(this.bookmarks, Object.assign(new Bookmark(), { room: room, name: name }));
    uiLib.toast("Bookmarked");
    this.$save_bookmarks();
  }
  $bookmark_mut(at) {
    try {
      let value37 = at;
      let index = value37[0];
      let inner = value37[1];
      let bookmark = h.requireValue(h.get_mut(this.bookmarks, index));
      {
        const value38 = inner;
        if (value38 != null) {
          let inner39 = value38;
          return h.get_mut(bookmark.items, inner39);
        } else if (value38 == null) {
          return bookmark;
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $bookmark(at) {
    try {
      let value40 = at;
      let index = value40[0];
      let inner = value40[1];
      let bookmark = h.requireValue(h.get(this.bookmarks, index));
      {
        const value41 = inner;
        if (value41 != null) {
          let inner42 = value41;
          return h.get(bookmark.items, inner42);
        } else if (value41 == null) {
          return bookmark;
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $open_bookmark(at) {
    let value43 = h.clone(this.$bookmark(at));
    if (!(value43 != null)) {
      return;
    }
    let bookmark = value43;
    if (bookmark.$is_folder()) {
      this.folder_open = at[0];
      this.$draw_folder();
      return;
    }

    if (this.$setting_on("bookmarks_independent_from_tabs")) {
      this.viewing_bookmark = true;
      this.navigating = h.clone(bookmark.room);
      if (!h.equal(bookmark.room, this.current)) {
        open_room(bookmark.room);
      }

      this.$draw();
    } else {
      this.$channel_switched(h.clone(bookmark.room));
    }
  }
  $delete_bookmark(at) {
    {
      const value44 = at;
      if (value44[1] != null) {
        let index = value44[0];
        let inner = value44[1];

        let value45;
        let folder;
        if (
          ((value45 = h.get_mut(this.bookmarks, index)), value45 != null) &&
          ((folder = value45), true) &&
          inner < h.len(folder.items)
        ) {
          h.remove(folder.items, inner);
        }
      } else if (value44[1] == null) {
        let index = value44[0];

        if (index < h.len(this.bookmarks)) {
          h.remove(this.bookmarks, index);
        }
      }
    }
    this.$save_bookmarks();
  }
  $draw_edit() {
    let value46 = this.editing;
    if (!(value46 != null)) {
      return;
    }
    let at = value46;
    let value47 = this.$bookmark(at);
    if (!(value47 != null)) {
      return;
    }
    let bookmark = value47;
    let what48;
    if (bookmark.$is_folder()) {
      what48 = "folder";
    } else {
      what48 = "bookmark";
    }

    let rows = [
      uiLib.row([uiLib.title(`Edit ${what48}`)]),
      uiLib.row([uiLib.input("name", "Name", this.edit_name)]),
    ];
    if (!bookmark.$is_folder()) {
      rows = h.append(rows, uiLib.row([uiLib.muted(`Opens ${this.$label(bookmark.room)}`)]));
    }

    let buttons = [uiLib.danger("delete", "Delete")];
    if (!bookmark.$is_folder() && at[1] == null) {
      buttons = h.append(buttons, uiLib.secondary("to_folder", "Put in a new folder"));
    }

    buttons = h.append(buttons, uiLib.primary("save", "Save"));
    rows = h.append(rows, uiLib.end_buttons(buttons));
    uiLib.dialog(uiLib.tree(rows));
  }
  $draw_folder() {
    let value49 = this.folder_open;
    if (!(value49 != null)) {
      return;
    }
    let index = value49;
    let value50 = h.get(this.bookmarks, index);
    if (!(value50 != null)) {
      return;
    }
    let folder = value50;
    let rows = [
      uiLib.row([
        uiLib.title(
          (() => {
            if (h.is_empty(folder.name)) {
              return "Folder";
            } else {
              return h.as_str(folder.name);
            }
          })(),
        ),
      ]),
    ];
    if (h.is_empty(folder.items)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.muted(
            "No bookmarks in this folder yet. Bookmark a tab, then edit the bookmark to move it here.",
          ),
        ]),
      );
    }

    for (const item51 of h.items(h.enumerate(h.iter(folder.items)))) {
      let inner = item51[0];
      let bookmark = item51[1];
      rows = h.append(
        rows,
        uiLib.row([uiLib.button(`open.${inner}`, bookmark.name), uiLib.ghost(`edit.${inner}`, "Edit")]),
      );
    }
    rows = h.append(
      rows,
      uiLib.end_buttons([uiLib.secondary("rename", "Rename folder"), uiLib.primary("close", "Close")]),
    );
    uiLib.dialog(uiLib.tree(rows));
  }
  $dialog_act(id, value) {
    if (h.equal(id, "name")) {
      this.edit_name = value;
      return;
    }

    {
      let at = this.editing;
      if (at != null) {
        {
          const value53 = id;
          if (value53 === "save") {
            let name = this.edit_name.trim();
            {
              let bookmark = this.$bookmark_mut(at);
              if (bookmark != null) {
                if (!h.is_empty(name)) {
                  bookmark.name = name;
                }
              }
            }
            this.editing = undefined;
            uiLib.clear_slot("dialog");
            this.$save_bookmarks();
          } else if (value53 === "delete") {
            this.editing = undefined;
            uiLib.clear_slot("dialog");
            this.$delete_bookmark(at);
          } else if (value53 === "to_folder") {
            {
              let value55;
              let index;
              if (
                ((value55 = at), value55[1] == null) &&
                ((index = value55[0]), true) &&
                index < h.len(this.bookmarks)
              ) {
                let bookmark = h.remove(this.bookmarks, index);
                let name = this.edit_name.trim();
                h.insert(
                  this.bookmarks,
                  index,
                  Object.assign(new Bookmark(), {
                    room: "",
                    name: (() => {
                      if (h.is_empty(name)) {
                        return "Folder";
                      } else {
                        return name;
                      }
                    })(),
                    colour: undefined,
                    items: [bookmark],
                  }),
                );
              }
            }
            this.editing = undefined;
            uiLib.clear_slot("dialog");
            this.$save_bookmarks();
          } else {
          }
        }
        return;
      }
    }
    {
      let index = this.folder_open;
      if (index != null) {
        const value57 = id;
        if (value57 === "close") {
          this.folder_open = undefined;
          uiLib.clear_slot("dialog");
        } else if (value57 === "rename") {
          this.folder_open = undefined;
          this.edit_name = h.map(h.get(this.bookmarks, index), (folder) => h.clone(folder.name)) ?? "";
          this.editing = [index, undefined];
          this.$draw_edit();
        } else {
          let other = value57;

          let value58;
          let inner;
          if (
            ((value58 = h.and_then(h.strip_prefix(other, "open."), (n) => h.ok(h.parse(n)))),
            value58 != null) &&
            ((inner = value58), true)
          ) {
            this.folder_open = undefined;
            uiLib.clear_slot("dialog");
            this.$open_bookmark([index, inner]);
          } else {
            let value59;
            let inner;
            if (
              ((value59 = h.and_then(h.strip_prefix(other, "edit."), (n) => h.ok(h.parse(n)))),
              value59 != null) &&
              ((inner = value59), true)
            ) {
              this.folder_open = undefined;
              this.edit_name =
                h.map(this.$bookmark([index, inner]), (bookmark) => h.clone(bookmark.name)) ?? "";
              this.editing = [index, inner];
              this.$draw_edit();
            }
          }
        }
      }
    }
  }
  $draw() {
    if (!this.$setting_on("show_tab_bar")) {
      h.io_clear_tabs();
      return;
    }

    let unread_tabs = this.$setting_on("show_tab_unread_badges");
    let mentions_tabs = this.$setting_on("show_tab_mention_badges");
    let unread_active = this.$setting_on("show_active_tab_unread_badges");
    let mentions_active = this.$setting_on("show_active_tab_mention_badges");
    let expand_selected = this.$setting_on("compact_auto_expand_selected");
    let tabs = h.collect(
      h.map(h.iter(this.tabs), (tab) => {
        let active = h.equal(this.open, tab.id) && !this.viewing_bookmark;
        let unread60;
        if (active) {
          unread60 = unread_active;
        } else {
          unread60 = unread_tabs;
        }

        let mentions61;
        if (active) {
          mentions61 = mentions_active;
        } else {
          mentions61 = mentions_tabs;
        }

        return Object.assign(
          {},
          {
            id: `${TAB}${tab.id}`,
            label: this.$label(tab.room),
            room: h.clone(tab.room),
            compact: tab.compact && !(active && expand_selected),
            active: active,
            unread: !unread60 ? false : undefined,
            mentions: !mentions61 ? 0 : undefined,
          },
        );
      }),
    );
    let bookmarks62;
    if (this.$setting_on("show_bookmark_bar")) {
      let dot = this.$setting_on("bookmark_notification_dot");
      let pills = this.$setting_on("show_fav_mention_badges");
      bookmarks62 = h.collect(
        h.map(h.enumerate(h.iter(this.bookmarks)), (arg63) => {
          let index = arg63[0];
          let bookmark = arg63[1];
          if (bookmark.$is_folder()) {
            return Object.assign(
              {},
              {
                id: `${BOOKMARK}${index}`,
                label: h.clone(bookmark.name),
                icon: "folder",
                tooltip: `${h.len(bookmark.items)} bookmark(s)`,
                colour: h.clone(bookmark.colour),
              },
            );
          } else {
            return Object.assign(
              {},
              {
                id: `${BOOKMARK}${index}`,
                label: h.clone(bookmark.name),
                room: h.clone(bookmark.room),
                unread: !dot ? false : undefined,
                mentions: !pills ? 0 : undefined,
              },
            );
          }
        }),
      );
    } else {
      bookmarks62 = [];
    }

    let width = h.integer(h.clamp(hostLib.integer(this.host, "tab_width_scale"), 50, 200));
    if (this.$setting_on("wider_tabs_and_bookmarks")) {
      width = h.integer(Math.min(Math.trunc((Number(width) * 4) / 3), 200));
    }

    let numbers64;
    if (this.$setting_on("show_tab_numbers")) {
      numbers64 = this.host.string("tab_number_position");
    } else {
      numbers64 = "none";
    }

    let strip = {
      tabs: tabs,
      bookmarks: bookmarks62,
      position: this.host.string("tab_bar_position"),
      add_button: true,
      close_buttons: true,
      numbers: numbers64,
      opens_rooms: true,
      width_percent: width,
    };
    h.io_set_tabs(strip);
  }
  $tab_menu(action, target) {
    {
      let at = bookmark_at(target);
      if (at != null) {
        {
          const value66 = action;
          if (value66 === "tab_read") {
            let value67;
            let room;
            if (
              ((value67 = h.filter(
                h.map(this.$bookmark(at), (bookmark) => h.clone(bookmark.room)),
                (room) => !h.is_empty(room),
              )),
              value67 != null) &&
              ((room = value67), true)
            ) {
              mark_read(room);
            }
          } else if (value66 === "tab_bookmark") {
            this.edit_name = h.map(this.$bookmark(at), (bookmark) => h.clone(bookmark.name)) ?? "";
            this.editing = at;
            this.$draw_edit();
          } else if (value66 === "tab_close") {
            this.$delete_bookmark(at);
          } else if (value66 === "tab_reopen") {
            this.$reopen_closed();
          } else if (value66 === "tab_save_set") {
            this.$save_set();
          } else {
            uiLib.toast("That is a bookmark: edit or remove it from its menu");
          }
        }
        return;
      }
    }
    let value68 = tab_id(target);
    if (!(value68 != null)) {
      return;
    }
    let id = value68;
    {
      const value69 = action;
      if (value69 === "tab_read") {
        let value70;
        let room;
        if (
          ((value70 = h.map(
            h.find(h.iter(this.tabs), (tab) => h.equal(tab.id, id)),
            (tab) => h.clone(tab.room),
          )),
          value70 != null) &&
          ((room = value70), true)
        ) {
          mark_read(room);
        }
      } else if (value69 === "tab_compact") {
        this.$toggle_compact(id);
      } else if (value69 === "tab_bookmark") {
        let value71;
        let room;
        if (
          ((value71 = h.map(
            h.find(h.iter(this.tabs), (tab) => h.equal(tab.id, id)),
            (tab) => h.clone(tab.room),
          )),
          value71 != null) &&
          ((room = value71), true)
        ) {
          this.$add_bookmark(room);
        }
      } else if (value69 === "tab_close") {
        this.$close_tab(id);
      } else if (value69 === "tab_close_others") {
        this.$close_others(id);
      } else if (value69 === "tab_close_right") {
        this.$close_right(id);
      } else if (value69 === "tab_close_left") {
        this.$close_left(id);
      } else if (value69 === "tab_reopen") {
        this.$reopen_closed();
      } else if (value69 === "tab_save_set") {
        this.$save_set();
      } else {
      }
    }
  }
  $keybind(action) {
    const value72 = action;
    if (value72 === "close_tab" && (() => this.$setting_on("enable_close_tab_shortcut"))()) {
      let id = this.open;
      if (id != null) {
        this.$close_tab(id);
      }
    } else if (value72 === "new_tab" && (() => this.$setting_on("enable_new_tab_shortcut"))()) {
      let current = h.clone(this.current);
      let switch_ = this.$setting_on("always_focus_new_tabs");
      this.$create_tab(current, switch_, undefined, false);
    } else if (value72 === "next_tab" && (() => this.$setting_on("enable_tab_cycle_shortcut"))()) {
      this.$cycle(true);
    } else if (value72 === "previous_tab" && (() => this.$setting_on("enable_tab_cycle_shortcut"))()) {
      this.$cycle(false);
    } else if (value72 === "reopen_tab") {
      this.$reopen_closed();
    } else {
      let other = value72;

      let value74;
      let number;
      let value75;
      let tab;
      if (
        ((value74 = h.and_then(h.strip_prefix(other, "tab_"), (n) => h.ok(h.parse(n)))), value74 != null) &&
        ((number = value74), true) &&
        this.$setting_on("enable_number_key_switching") &&
        number >= 1 &&
        number <= h.integer(h.clamp(hostLib.integer(this.host, "number_key_switch_count"), 1, 9)) &&
        ((value75 = h.get(this.tabs, number - 1)), value75 != null) &&
        ((tab = value75), true)
      ) {
        let id = tab.id;
        this.$move_to_tab(id);
      }
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.bookmarks = hostLib.get(this.host, BOOKMARKS) ?? [];
    let saved = hostLib.get(this.host, OPEN_TABS) ?? [];
    let set = hostLib.get(this.host, TAB_SET) ?? [];
    this.next_id = h.max(h.map(h.chain(h.iter(saved), h.iter(set)), (tab) => tab.id)) ?? 0;
    this.$ask_rooms();
    {
      let value76;
      let room;
      if (
        ((value76 = this.host.ask("rooms.selected", {}, "selected")),
        value76 != null && h.has(value76, "ok")) &&
        ((room = value76.ok), true)
      ) {
        this.$read_room_view(room);
        this.current = h.as_str(room?.["id"]) ?? "";
      }
    }
    this.$restore();
    this.$draw();
    return undefined;
  }
  $deactivate(_ctx) {
    h.io_clear_tabs();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item77 of h.items(answers.replies)) {
      let tag = item77[0];
      let reply = item77[1];
      {
        const value78 = h.as_str(tag);
        if (value78 === "rooms") {
          this.$read_rooms(reply);
          this.$draw();
        } else if (value78 === "selected") {
          let value79;
          let room;
          if (((value79 = reply), h.has(value79, "ok")) && ((room = value79.ok), true)) {
            this.$read_room_view(room);
            this.current = h.as_str(room?.["id"]) ?? "";
            this.$restore();
          }
        } else {
        }
      }
    }
    if (answers.touched()) {
      this.$draw();
    }
  }
  $event(_ctx, event) {
    {
      let value80;
      if (((value80 = event), value80?.kind === "room_selected")) {
        let payload = h.clone(event.payload);
        this.$read_room_view(payload);
        let room = h.as_str(payload?.["id"]) ?? "";
        if (h.is_empty(room)) {
          return undefined;
        }

        let first = h.is_empty(this.current);
        this.current = h.clone(room);
        if (first || !this.restored) {
          this.$restore();
          return undefined;
        }

        if (
          h.equal(
            h.take(this.navigating, (v) => (this.navigating = undefined)),
            h.as_str(room),
          )
        ) {
          this.$draw();
          return undefined;
        }

        this.$channel_switched(room);
        this.$draw();
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    const value81 = input;
    if (value81?.kind === "tab_select") {
      let id = value81.id;
      let bookmark = value81.bookmark;

      if (bookmark) {
        let at = bookmark_at(id);
        if (at != null) {
          this.$open_bookmark(at);
        }
      } else {
        let tab = tab_id(id);
        if (tab != null) {
          {
            let value84;
            let room;
            if (
              ((value84 = h.map(
                h.find(h.iter(this.tabs), (held) => h.equal(held.id, tab)),
                (held) => h.clone(held.room),
              )),
              value84 != null) &&
              ((room = value84), true)
            ) {
              this.navigating = room;
            }
          }
          this.$move_to_tab(tab);
          this.$save();
        }
      }
    } else if (value81?.kind === "tab_close") {
      let id = value81.id;

      let tab = tab_id(id);
      if (tab != null) {
        this.$close_tab(tab);
      } else {
        let at = bookmark_at(id);
        if (at != null) {
          this.$delete_bookmark(at);
        }
      }
    } else if (value81?.kind === "tab_reorder") {
      let id = value81.id;
      let to = value81.to;

      let tab = tab_id(id);
      if (tab != null) {
        this.$reorder(tab, to);
      }
    } else if (value81?.kind === "tab_add") {
      let current = h.clone(this.current);
      let switch_ = this.$setting_on("always_focus_new_tabs");
      this.$create_tab(current, switch_, undefined, false);
    } else if (
      value81?.kind === "menu" &&
      (() => {
        let action = value81.action;
        let target = value81.target;
        return h.equal(action, "open_tab");
      })()
    ) {
      let action = value81.action;
      let target = value81.target;

      let room = room_of_target(target);
      if (room != null) {
        let switch_ = this.$setting_on("open_in_new_tab_auto_switch");
        this.$create_tab(room, switch_, undefined, true);
      }
    } else if (
      value81?.kind === "menu" &&
      (() => {
        let action = value81.action;
        let target = value81.target;
        return h.starts_with(action, "tab_");
      })()
    ) {
      let action = value81.action;
      let target = value81.target;
      this.$tab_menu(action, target);
    } else if (value81?.kind === "keybind") {
      let action = value81.action;
      this.$keybind(action);
    } else if (
      value81?.kind === "widget" &&
      (() => {
        let slot = value81.slot;
        let id = value81.id;
        let value = value81.value;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value81.slot;
      let id = value81.id;
      let value = value81.value;
      this.$dialog_act(id, value);
    } else if (
      value81?.kind === "dismissed" &&
      (() => {
        let slot = value81.slot;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value81.slot;

      this.editing = undefined;
      this.folder_open = undefined;
    } else {
    }
  }
}
const plugin = new ChannelTabs();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  deactivate() {
    return { state: plugin.$deactivate({}) };
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
