import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, getStored, integerSetting, numericSetting, putStored } from "../../kit/host";
import * as uiLib from "../../kit/ui";

export const OPEN_TABS = "open_tabs";
export const OPEN_INDEX = "open_index";
export const TAB_SET = "tab_set";
export const BOOKMARKS = "bookmarks";
export const CLOSED_KEPT = 32;
export const TAB = "t";
export const BOOKMARK = "b";

export function nowMs() {
  return appNowMs();
}

/** The room a menu target names: a channel's, a thread's or a group DM's own id. */
export function roomOfTarget(target: string) {
  return target.startsWith("discord:") && h.matches(target, ":").count() >= 2 ? target : undefined;
}

/** Which tab a strip id names. */
export function tabId(stripId: string) {
  try {
    return h.ok(h.parse(h.requireValue(h.strip_prefix(stripId, TAB))));
  } catch (error) {
    return h.propagate(error);
  }
}

/** Which bookmark a strip id names: its index, and its place in a folder. */
export function bookmarkAt(stripId: string) {
  try {
    const rest = h.requireValue(h.strip_prefix(stripId, BOOKMARK));
    const parts = h.split(rest, ".");
    const index = h.requireValue(h.ok(h.parse(h.requireValue(parts.next()))));
    const inner = h.and_then(parts.next(), (part) => h.ok(h.parse(part)));
    return [index, inner];
  } catch (error) {
    return h.propagate(error);
  }
}

export function openRoom(room: string) {
  h.io_open_room(room);
}

export function markRead(room: string) {
  h.io_mark_read(room);
}

export class TabState {
  id = 0;
  room = "";
  compact = false;
}

export class Bookmark {
  toJSON() {
    const result: Partial<this> = {
      ...this,
    };
    if (this.colour == null) delete result.colour;
    if (this.items.length === 0) delete result.items;
    return result;
  }
  room = "";
  name = "";

  /** A folder's colour, `#rrggbb`, and its bookmarks. */
  colour: string | undefined = undefined;
  items: Bookmark[] = [];

  isFolder() {
    return this.room.length === 0;
  }
}

export class RoomInfo {
  name = "";
  dm = false;
  server: string | undefined = undefined;
}

export class ChannelTabs {
  host = new Host();
  tabs: TabState[] = [];

  /** The open tab, and the order tabs were opened in, most recent last. */
  open: number | undefined = undefined;
  history: number[] = [];
  closed: TabState[] = [];
  bookmarks: Bookmark[] = [];
  rooms: Record<string, RoomInfo> = Object.create(null);
  next_id = 0;

  /** The conversation that is open. */
  current = "";

  /** The room this plugin asked to open (a tab's click, a close), whose `room_selected` changes no tab. */
  navigating: string | undefined = undefined;

  /** A bookmark opened apart from the tabs: the next `room_selected` is its, and leaves the tabs alone. */
  viewing_bookmark = false;

  /** When the person last moved between channels (rapid navigation). */
  last_switch_ms = 0;
  restored = false;

  /** The bookmark folder whose list is open as a dialog. */
  folder_open: number | undefined = undefined;

  /** The bookmark being edited in a dialog, and the words typed so far. */
  editing: [number, number | undefined] | undefined = undefined;
  edit_name = "";

  settingOn(key: string) {
    return this.host.boolean(key);
  }

  startup() {
    return this.host.string("on_startup");
  }

  maxTabs() {
    return Math.trunc(Math.max(integerSetting(this.host, "max_open_tabs"), 0));
  }

  info(room: string) {
    return h.clone(h.get(this.rooms, room)) ?? "";
  }

  label(room: string) {
    const info = this.info(room);
    if (h.is_empty(info.name)) return "Unknown channel";
    return info.name;
  }

  serverOf(room: string) {
    return h.and_then(h.get(this.rooms, room), (info) => h.clone(info.server));
  }

  readRooms(answer: Answer) {
    if (!(h.has(answer, "ok") && Array.isArray(answer.ok))) return;
    const rooms = answer.ok;
    for (const room of h.items(rooms)) {
      const asStrResult = h.as_str(room?.id);
      if (asStrResult == null) continue;
      const id = asStrResult;
      h.insert(
        this.rooms,
        id,
        Object.assign(new RoomInfo(), {
          name: h.as_str(room?.name) ?? "",
          dm: h.as_bool(room?.dm) ?? false,
          server: h.as_str(room?.server),
        }),
      );
    }
  }

  readRoomView(room: Json) {
    const id = h.as_str(h.get(room, "id"));
    if (id != null) {
      h.insert(
        this.rooms,
        id,
        Object.assign(new RoomInfo(), {
          name: h.as_str(h.get(room, "name")) ?? "",
          dm: h.as_bool(h.get(room, "dm")) ?? false,
          server: h.as_str(h.get(room, "server")),
        }),
      );
    }
  }

  askRooms() {
    const answer = this.host.ask(
      "rooms.list",
      {
        limit: 400,
      },
      "rooms",
    );
    if (answer != null) {
      this.readRooms(answer);
    }
  }

  tabIndex(id: number) {
    return h.position(h.iter(this.tabs), (tab) => tab.id === id);
  }

  openTab() {
    return h.and_then(this.open, (id) => this.tabs.find((tab) => tab.id === id));
  }

  genId() {
    this.next_id += 1;
    return this.next_id;
  }

  /** `createTab`: one tab per server reuses the server's tab; past the most open tabs the current tab takes the room; else a new tab. */
  createTab(room: string, focusTab: boolean, compact: boolean | undefined, bypassOne: boolean) {
    const nextCompact = h.otherwise(compact, () => this.settingOn("open_new_tabs_in_compact_mode"));
    const server = this.serverOf(room);
    let entry;
    let nextServer: string | undefined;
    let nextEntry;
    let existing;
    if (
      !bypassOne &&
      this.settingOn("one_tab_per_server") &&
      ((entry = server), entry != null) &&
      ((nextServer = entry), true) &&
      ((nextEntry = h.position(h.iter(this.tabs), (tab) =>
        h.equal(this.serverOf(tab.room), h.as_str(nextServer)),
      )),
      nextEntry != null) &&
      ((existing = nextEntry), true)
    ) {
      this.tabs[existing].room = room;
      this.tabs[existing].compact = nextCompact;
      const id = this.tabs[existing].id;
      if (focusTab) {
        this.moveToTab(id);
      }
      this.save();
      return;
    }
    const most = this.maxTabs();
    if (most > 0 && this.tabs.length >= most) {
      const index = h.and_then(this.open, (id) => this.tabIndex(id));
      if (index != null) {
        this.tabs[index].room = room;
        this.tabs[index].compact = nextCompact;
        const id = this.tabs[index].id;
        if (!focusTab) {
          this.moveToTab(id);
        }
      }
      this.save();
      return;
    }
    const id = this.genId();
    this.tabs = h.append(
      this.tabs,
      Object.assign(new TabState(), {
        id,
        room,
        compact: nextCompact,
      }),
    );
    if (focusTab) {
      this.moveToTab(id);
    }
    this.save();
  }

  /** `moveToTab`: the tab becomes the open one, its room opens. */
  moveToTab(id: number) {
    const cloneResult = h.clone(this.tabs.find((tab) => tab.id === id));
    if (cloneResult == null) return;
    const tab = cloneResult;
    this.viewing_bookmark = false;
    this.open = id;
    h.retain(this.history, (held) => held !== id);
    this.history = h.append(this.history, id);
    if (!h.equal(tab.room, this.current)) {
      this.navigating = h.clone(tab.room);
      openRoom(tab.room);
    }
    this.draw();
  }

  /** `closeTab`: never the last tab; the open one closed goes to the most recently used, else the one to its right, else the first. */
  closeTab(id: number) {
    if (this.tabs.length <= 1) return;
    const tabIndexResult = this.tabIndex(id);
    if (tabIndexResult == null) return;
    const index = tabIndexResult;
    const closed = h.remove(this.tabs, index);
    this.rememberClosed(closed);
    h.retain(this.history, (held) => held !== id);
    if (h.equal(this.open, id)) {
      const next = h.otherwise(
        h.find(h.rev(h.iter(this.history)), (held) => this.tabIndex(held) != null),
        () => {
          const fallback = index < this.tabs.length ? index : 0;
          return this.tabs[fallback].id;
        },
      );
      this.moveToTab(next);
    }
    this.save();
  }

  rememberClosed(tab: TabState) {
    this.closed = h.append(this.closed, tab);
    if (this.closed.length > CLOSED_KEPT) {
      h.remove(this.closed, 0);
    }
  }

  closeOthers(id: number) {
    const cloneResult = h.clone(this.tabs.find((tab) => tab.id === id));
    if (cloneResult == null) return;
    const kept = cloneResult;
    const removed = h.collect(
      h.filter(h.drain(this.tabs, h.range(0, undefined)), (tab) => !h.equal(tab.id, id)),
    );
    for (const item of h.items(h.rev(h.iter(removed)))) {
      const tab = item;
      this.rememberClosed(tab);
    }
    this.tabs = h.append(this.tabs, kept);
    this.history = h.clear(this.history);
    this.moveToTab(id);
    this.save();
  }

  closeRight(id: number) {
    const tabIndexResult = this.tabIndex(id);
    if (tabIndexResult == null) return;
    const index = tabIndexResult;
    const removed = h.collect(h.drain(this.tabs, h.range(index + 1, undefined)));
    for (const item of h.items(h.rev(h.iter(removed)))) {
      const tab = item;
      this.rememberClosed(tab);
    }
    if (!h.is_some_and(this.open, (open) => this.tabIndex(open) != null)) {
      const last = h.map(h.last(this.tabs), (tab) => tab.id);
      if (last != null) {
        this.moveToTab(last);
      }
    }
    this.save();
  }

  closeLeft(id: number) {
    const tabIndexResult = this.tabIndex(id);
    if (tabIndexResult == null) return;
    const index = tabIndexResult;
    const removed = h.collect(h.drain(this.tabs, h.range(0, index)));
    for (const item of h.items(h.rev(h.iter(removed)))) {
      const tab = item;
      this.rememberClosed(tab);
    }
    if (!h.is_some_and(this.open, (open) => this.tabIndex(open) != null)) {
      const first = h.map(h.first(this.tabs), (tab) => tab.id);
      if (first != null) {
        this.moveToTab(first);
      }
    }
    this.save();
  }

  reopenClosed() {
    const popResult = this.closed.pop();
    if (popResult == null) {
      uiLib.toast("No closed tab to reopen");
      return;
    }
    const tab = popResult;
    this.createTab(tab.room, true, tab.compact, false);
  }

  toggleCompact(id: number) {
    const index = this.tabIndex(id);
    if (index != null) {
      this.tabs[index].compact = !this.tabs[index].compact;
      this.save();
    }
  }

  reorder(id: number, to: number) {
    const tabIndexResult = this.tabIndex(id);
    if (tabIndexResult == null) return;
    const from = tabIndexResult;
    const tab = h.remove(this.tabs, from);
    const nextTo = Math.min(to, this.tabs.length);
    h.insert(this.tabs, nextTo, tab);
    this.save();
  }

  cycle(forward: boolean) {
    if (this.tabs.length === 0) return;
    const at = h.and_then(this.open, (id) => this.tabIndex(id)) ?? 0;
    const next = forward ? (at + 1) % this.tabs.length : (at + this.tabs.length - 1) % this.tabs.length;
    const id = this.tabs[next].id;
    this.moveToTab(id);
  }

  /** `handleChannelSwitch`: the person opened a channel from the sidebar (or a link), not from a tab. */
  channelSwitched(room: string) {
    if (this.viewing_bookmark && this.settingOn("bookmarks_independent_from_tabs")) return;
    this.viewing_bookmark = false;
    const existing = h.map(
      this.tabs.find((tab) => tab.room === room),
      (tab) => tab.id,
    );
    {
      let entry;
      let id: number | undefined;
      if (
        this.settingOn("switch_to_existing_tab") &&
        ((entry = existing), entry != null) &&
        ((id = entry), true)
      ) {
        this.open = id;
        h.retain(this.history, (held) => held !== id);
        this.history = h.append(this.history, id);
        this.save();
        return;
      }
    }
    if (this.settingOn("create_new_tab_if_not_exists")) {
      const now = nowMs();
      const windowMs = Math.trunc(
        Math.max(numericSetting(this.host, "rapid_navigation_threshold"), 1.0) * 1000.0,
      );
      const rapid = h.saturating_sub(now, this.last_switch_ms) < windowMs;
      this.last_switch_ms = now;
      let entry;
      let index;
      if (
        rapid &&
        this.settingOn("enable_rapid_navigation") &&
        ((entry = h.and_then(this.open, (id) => this.tabIndex(id))), entry != null) &&
        ((index = entry), true) &&
        this.tabs[index].room !== room
      ) {
        this.tabs[index].room = room;
        this.save();
        return;
      }
      if (existing == null) {
        this.createTab(room, true, undefined, false);
      } else {
        if (existing != null) {
          this.open = existing;
          this.save();
        }
      }
      return;
    }
    const andThenResult = h.and_then(this.open, (id) => this.tabIndex(id));
    if (andThenResult != null) {
      const index = andThenResult;
      if (this.tabs[index].room !== room) {
        this.tabs[index].room = room;
        this.save();
      }
    } else {
      this.createTab(room, true, undefined, false);
    }
  }

  /** `openStartupTabs`, once the open room is known. */
  restore() {
    if (this.restored || this.current.length === 0) return;
    this.restored = true;
    this.closed = h.clear(this.closed);
    this.history = h.clear(this.history);
    const asStrResult = this.startup();
    if (asStrResult === "remember") {
      const saved = getStored(this.host, OPEN_TABS) ?? [];
      const index = getStored(this.host, OPEN_INDEX) ?? 0;
      if (h.is_empty(saved)) {
        uiLib.toast("Channel Tabs: no saved tabs to restore");
      } else {
        for (const item of h.items(saved)) {
          const tab = item;
          this.createTab(tab.room, false, tab.compact, true);
        }
        this.open = h.map(h.get(this.tabs, index) ?? h.first(this.tabs), (tab) => tab.id);
      }
    } else if (asStrResult === "preset") {
      const set = getStored(this.host, TAB_SET) ?? [];
      for (const item of h.items(set)) {
        const tab = item;
        this.createTab(tab.room, false, tab.compact, true);
      }
      this.open = h.map(h.first(this.tabs), (tab) => tab.id);
    }
    if (this.tabs.length === 0) {
      const current = this.current;
      this.createTab(current, false, undefined, true);
      this.open = h.map(h.first(this.tabs), (tab) => tab.id);
    }
    {
      const id = this.open;
      if (id != null) {
        this.moveToTab(id);
      }
    }
    this.save();
  }

  save() {
    const tabs = h.clone(this.tabs);
    const index = h.and_then(this.open, (id) => this.tabIndex(id)) ?? 0;
    putStored(this.host, OPEN_TABS, tabs);
    putStored(this.host, OPEN_INDEX, index);
    this.draw();
  }

  saveSet() {
    const tabs = h.clone(this.tabs);
    putStored(this.host, TAB_SET, tabs);
    uiLib.toast(`Saved ${h.len(tabs)} tab(s) as the start set`);
  }

  saveBookmarks() {
    const bookmarks = h.clone(this.bookmarks);
    putStored(this.host, BOOKMARKS, bookmarks);
    this.draw();
  }

  addBookmark(room: string) {
    const name = this.label(room);
    this.bookmarks = h.append(
      this.bookmarks,
      Object.assign(new Bookmark(), {
        room,
        name,
      }),
    );
    uiLib.toast("Bookmarked");
    this.saveBookmarks();
  }

  bookmarkMut(at: [number, number | undefined]) {
    try {
      const [index, inner] = at;
      const bookmark = h.requireValue(h.get_mut(this.bookmarks, index));
      if (inner != null) {
        return h.get_mut(bookmark.items, inner);
      } else return bookmark;
    } catch (error) {
      return h.propagate(error);
    }
  }

  bookmark(at: [number, number | undefined]) {
    try {
      const [index, inner] = at;
      const bookmark = h.requireValue(h.get(this.bookmarks, index));
      if (inner != null) {
        return h.get(bookmark.items, inner);
      } else return bookmark;
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** `navigateToBookmark`: apart from the tabs, or in the current tab. */
  openBookmark(at: [number, number | undefined]) {
    const cloneResult = h.clone(this.bookmark(at));
    if (cloneResult == null) return;
    const bookmark = cloneResult;
    if (bookmark.isFolder()) {
      this.folder_open = at[0];
      this.drawFolder();
      return;
    }
    if (this.settingOn("bookmarks_independent_from_tabs")) {
      this.viewing_bookmark = true;
      this.navigating = h.clone(bookmark.room);
      if (!h.equal(bookmark.room, this.current)) {
        openRoom(bookmark.room);
      }
      this.draw();
    } else {
      this.channelSwitched(h.clone(bookmark.room));
    }
  }

  deleteBookmark(at: [number, number | undefined]) {
    if (at[1] != null) {
      const [index, inner] = at;
      const folder = h.get_mut(this.bookmarks, index);
      if (folder != null) {
        if (inner < h.len(folder.items)) {
          h.remove(folder.items, inner);
        }
      }
    } else {
      const index = at[0];
      if (index < this.bookmarks.length) {
        h.remove(this.bookmarks, index);
      }
    }
    this.saveBookmarks();
  }

  /** The dialog that edits a bookmark's name (`EditModal`), or makes a folder of it. */
  drawEdit() {
    const editing = this.editing;
    if (editing == null) return;
    const bookmarkResult = this.bookmark(editing);
    if (bookmarkResult == null) return;
    const bookmark = bookmarkResult;
    const what = bookmark.isFolder() ? "folder" : "bookmark";
    let rows = [
      uiLib.row([uiLib.title(`Edit ${what}`)]),
      uiLib.row([uiLib.input("name", "Name", this.edit_name)]),
    ];
    if (!bookmark.isFolder()) {
      rows = h.append(rows, uiLib.row([uiLib.muted(`Opens ${this.label(bookmark.room)}`)]));
    }
    let buttons = [uiLib.danger("delete", "Delete")];
    if (!bookmark.isFolder() && editing[1] == null) {
      buttons = h.append(buttons, uiLib.secondary("to_folder", "Put in a new folder"));
    }
    buttons = h.append(buttons, uiLib.primary("save", "Save"));
    rows = h.append(rows, uiLib.end_buttons(buttons));
    uiLib.dialog(uiLib.tree(rows));
  }

  /** The dialog that lists a folder's bookmarks (the original's popout). */
  drawFolder() {
    const folder_open = this.folder_open;
    if (folder_open == null) return;
    const getResult = h.get(this.bookmarks, folder_open);
    if (getResult == null) return;
    const folder = getResult;
    let rows = [uiLib.row([uiLib.title(h.is_empty(folder.name) ? "Folder" : h.as_str(folder.name))])];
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
    for (const item of h.items(h.enumerate(h.iter(folder.items)))) {
      const [inner, bookmark] = item;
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

  dialogAct(id: string, value: string) {
    if (id === "name") {
      this.edit_name = value;
      return;
    }
    const at = this.editing;
    if (at != null) {
      if (id === "save") {
        const name = this.edit_name.trim();
        const bookmark = this.bookmarkMut(at);
        if (bookmark != null) {
          if (name.length !== 0) {
            bookmark.name = name;
          }
        }
        this.editing = undefined;
        uiLib.clear_slot("dialog");
        this.saveBookmarks();
      } else if (id === "delete") {
        this.editing = undefined;
        uiLib.clear_slot("dialog");
        this.deleteBookmark(at);
      } else if (id === "to_folder") {
        if (at[1] == null) {
          const index = at[0];
          if (index < this.bookmarks.length) {
            const bookmark = h.remove(this.bookmarks, index);
            const name = this.edit_name.trim();
            h.insert(
              this.bookmarks,
              index,
              Object.assign(new Bookmark(), {
                room: "",
                name: name.length === 0 ? "Folder" : name,
                colour: undefined,
                items: [bookmark],
              }),
            );
          }
        }
        this.editing = undefined;
        uiLib.clear_slot("dialog");
        this.saveBookmarks();
      }
      return;
    }
    {
      const index = this.folder_open;
      if (index != null) {
        if (id === "close") {
          this.folder_open = undefined;
          uiLib.clear_slot("dialog");
        } else if (id === "rename") {
          this.folder_open = undefined;
          this.edit_name = h.map(h.get(this.bookmarks, index), (folder) => h.clone(folder.name)) ?? "";
          this.editing = [index, undefined];
          this.drawEdit();
        } else {
          const andThenResult = h.and_then(h.strip_prefix(id, "open."), (n) => h.ok(h.parse(n)));
          if (andThenResult != null) {
            const inner = andThenResult;
            this.folder_open = undefined;
            uiLib.clear_slot("dialog");
            this.openBookmark([index, inner]);
          } else {
            const nextAndThenResult = h.and_then(h.strip_prefix(id, "edit."), (n) => h.ok(h.parse(n)));
            if (nextAndThenResult != null) {
              const inner = nextAndThenResult;
              this.folder_open = undefined;
              this.edit_name =
                h.map(this.bookmark([index, inner]), (bookmark) => h.clone(bookmark.name)) ?? "";
              this.editing = [index, inner];
              this.drawEdit();
            }
          }
        }
      }
    }
  }

  /** The strip, as the settings shape it. */
  draw() {
    if (!this.settingOn("show_tab_bar")) {
      h.io_clear_tabs();
      return;
    }
    const unreadTabs = this.settingOn("show_tab_unread_badges");
    const mentionsTabs = this.settingOn("show_tab_mention_badges");
    const unreadActive = this.settingOn("show_active_tab_unread_badges");
    const mentionsActive = this.settingOn("show_active_tab_mention_badges");
    const expandSelected = this.settingOn("compact_auto_expand_selected");
    const tabs = this.tabs.map((tab) => {
      const active = h.equal(this.open, tab.id) && !this.viewing_bookmark;
      const unread = active ? unreadActive : unreadTabs;
      const mentions = active ? mentionsActive : mentionsTabs;
      return Object.assign(
        {},
        {
          id: `${TAB}${tab.id}`,
          label: this.label(tab.room),
          room: tab.room,
          compact: tab.compact && !(active && expandSelected),
          active,
          unread: !unread ? false : undefined,
          mentions: !mentions ? 0 : undefined,
        },
      );
    });
    let bookmarks;
    if (this.settingOn("show_bookmark_bar")) {
      const dot = this.settingOn("bookmark_notification_dot");
      const pills = this.settingOn("show_fav_mention_badges");
      bookmarks = h.collect(
        h.map(h.enumerate(h.iter(this.bookmarks)), (item) => {
          const [index, bookmark] = item;
          if (bookmark.isFolder())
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
        }),
      );
    } else {
      bookmarks = [];
    }
    let width = Math.trunc(h.clamp(integerSetting(this.host, "tab_width_scale"), 50, 200));
    if (this.settingOn("wider_tabs_and_bookmarks")) {
      width = Math.trunc(Math.min(Math.trunc((Number(width) * 4) / 3), 200));
    }
    const numbers = this.settingOn("show_tab_numbers") ? this.host.string("tab_number_position") : "none";
    const strip = {
      tabs,
      bookmarks,
      position: this.host.string("tab_bar_position"),
      add_button: true,
      close_buttons: true,
      numbers,
      opens_rooms: true,
      width_percent: width,
    };
    h.io_set_tabs(strip);
  }

  tabMenu(action: string, target: string) {
    const at = bookmarkAt(target);
    if (at != null) {
      if (action === "tab_read") {
        const filterResult = h.filter(
          h.map(this.bookmark(at), (bookmark) => h.clone(bookmark.room)),
          (room) => !h.is_empty(room),
        );
        if (filterResult != null) {
          const room = filterResult;
          markRead(room);
        }
      } else if (action === "tab_bookmark") {
        this.edit_name = h.map(this.bookmark(at), (bookmark) => h.clone(bookmark.name)) ?? "";
        this.editing = at;
        this.drawEdit();
      } else if (action === "tab_close") {
        this.deleteBookmark(at);
      } else if (action === "tab_reopen") {
        this.reopenClosed();
      } else if (action === "tab_save_set") {
        this.saveSet();
      } else {
        uiLib.toast("That is a bookmark: edit or remove it from its menu");
      }
      return;
    }
    const tabIdResult = tabId(target);
    if (tabIdResult == null) return;
    const id = tabIdResult;
    if (action === "tab_read") {
      const mapResult = h.map(
        this.tabs.find((tab) => tab.id === id),
        (tab) => h.clone(tab.room),
      );
      if (mapResult != null) {
        const room = mapResult;
        markRead(room);
      }
    } else if (action === "tab_compact") {
      this.toggleCompact(id);
    } else if (action === "tab_bookmark") {
      const mapResult = h.map(
        this.tabs.find((tab) => tab.id === id),
        (tab) => h.clone(tab.room),
      );
      if (mapResult != null) {
        const room = mapResult;
        this.addBookmark(room);
      }
    } else if (action === "tab_close") {
      this.closeTab(id);
    } else if (action === "tab_close_others") {
      this.closeOthers(id);
    } else if (action === "tab_close_right") {
      this.closeRight(id);
    } else if (action === "tab_close_left") {
      this.closeLeft(id);
    } else if (action === "tab_reopen") {
      this.reopenClosed();
    } else if (action === "tab_save_set") {
      this.saveSet();
    }
  }

  keybind(action: string) {
    if (action === "close_tab" && this.settingOn("enable_close_tab_shortcut")) {
      const id = this.open;
      if (id != null) {
        this.closeTab(id);
      }
    } else if (action === "new_tab" && this.settingOn("enable_new_tab_shortcut")) {
      const current = this.current;
      const focusTab = this.settingOn("always_focus_new_tabs");
      this.createTab(current, focusTab, undefined, false);
    } else if (action === "next_tab" && this.settingOn("enable_tab_cycle_shortcut")) {
      this.cycle(true);
    } else if (action === "previous_tab" && this.settingOn("enable_tab_cycle_shortcut")) {
      this.cycle(false);
    } else if (action === "reopen_tab") {
      this.reopenClosed();
    } else {
      const number = h.and_then(h.strip_prefix(action, "tab_"), (n) => h.ok(h.parse(n)));
      let entry;
      let tab;
      if (number != null) {
        if (
          this.settingOn("enable_number_key_switching") &&
          number >= 1 &&
          number <= Math.trunc(h.clamp(integerSetting(this.host, "number_key_switch_count"), 1, 9)) &&
          ((entry = h.get(this.tabs, number - 1)), entry != null) &&
          ((tab = entry), true)
        ) {
          const id = tab.id;
          this.moveToTab(id);
        }
      }
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.bookmarks = getStored(this.host, BOOKMARKS) ?? [];
    const saved = getStored(this.host, OPEN_TABS) ?? [];
    const set = getStored(this.host, TAB_SET) ?? [];
    this.next_id = h.max(h.map(h.chain(h.iter(saved), h.iter(set)), (tab) => tab.id)) ?? 0;
    this.askRooms();
    const askResult = this.host.ask("rooms.selected", {}, "selected");
    if (askResult != null && h.has(askResult, "ok")) {
      const room = askResult.ok;
      this.readRoomView(room);
      this.current = h.as_str(h.get(room, "id")) ?? "";
    }
    this.restore();
    this.draw();
  }

  deactivate() {
    h.io_clear_tabs();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of h.items(answers.replies)) {
      const [tag, reply] = item;
      const asStrResult = h.as_str(tag);
      if (asStrResult === "rooms") {
        this.readRooms(reply);
        this.draw();
      } else if (asStrResult === "selected") {
        if (h.has(reply, "ok")) {
          const room = reply.ok;
          this.readRoomView(room);
          this.current = h.as_str(h.get(room, "id")) ?? "";
          this.restore();
        }
      }
    }
    if (answers.touched()) {
      this.draw();
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      const payload = h.clone(event.payload);
      this.readRoomView(payload);
      const room = h.as_str(payload?.id) ?? "";
      if (h.is_empty(room)) return;
      const first = this.current.length === 0;
      this.current = h.clone(room);
      if (first || !this.restored) {
        this.restore();
        return;
      }
      if (
        h.equal(
          h.take(this.navigating, (v) => (this.navigating = undefined)),
          h.as_str(room),
        )
      ) {
        this.draw();
        return;
      }
      this.channelSwitched(room);
      this.draw();
    }
  }

  handleInput(input: Input) {
    if (input.kind === "tab_select") {
      const id = input.id;
      const bookmark = input.bookmark;
      if (bookmark) {
        const at = bookmarkAt(id);
        if (at != null) {
          this.openBookmark(at);
        }
      } else {
        const tab = tabId(id);
        if (tab != null) {
          const mapResult = h.map(
            this.tabs.find((held) => held.id === tab),
            (held) => h.clone(held.room),
          );
          if (mapResult != null) {
            const room = mapResult;
            this.navigating = room;
          }
          this.moveToTab(tab);
          this.save();
        }
      }
    } else if (input.kind === "tab_close") {
      const id = input.id;
      const tab = tabId(id);
      if (tab != null) {
        this.closeTab(tab);
      } else {
        const at = bookmarkAt(id);
        if (at != null) {
          this.deleteBookmark(at);
        }
      }
    } else if (input.kind === "tab_reorder") {
      const id = input.id;
      const to = input.to;
      const tab = tabId(id);
      if (tab != null) {
        this.reorder(tab, to);
      }
    } else if (input.kind === "tab_add") {
      const current = this.current;
      const focusTab = this.settingOn("always_focus_new_tabs");
      this.createTab(current, focusTab, undefined, false);
    } else if (input.kind === "menu" && input.action === "open_tab") {
      const target = input.target;
      const room = roomOfTarget(target);
      if (room != null) {
        const focusTab = this.settingOn("open_in_new_tab_auto_switch");
        this.createTab(room, focusTab, undefined, true);
      }
    } else if (input.kind === "menu" && input.action.startsWith("tab_")) {
      const action = input.action;
      const target = input.target;
      this.tabMenu(action, target);
    } else if (input.kind === "keybind") {
      const action = input.action;
      this.keybind(action);
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const value = input.value;
      this.dialogAct(id, value);
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      this.editing = undefined;
      this.folder_open = undefined;
    }
  }
}

const plugin = new ChannelTabs();
register({
  activate() {
    plugin.activate();
  },

  deactivate() {
    plugin.deactivate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
