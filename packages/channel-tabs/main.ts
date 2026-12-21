import { post, register, type TabView, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_str as asString,
  clamp,
  get as getField,
  has as hasField,
  matches,
  otherwise,
  parse as parseInteger,
  remove,
  retain,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { Host, appNowMs, getStored, integerSetting, numericSetting, putStored } from "../../kit/host";
import * as ui from "../../kit/ui";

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
  return target.startsWith("discord:") && matches(target, ":").count() >= 2 ? target : undefined;
}

/** Which tab a strip id names. */
export function tabId(stripId: string) {
  const suffix = stripPrefix(stripId, TAB);
  if (suffix == null) return;
  return parseInteger(suffix);
}

/** Which bookmark a strip id names: its index, and its place in a folder. */
export function bookmarkAt(stripId: string): [number, number | undefined] | undefined {
  if (!stripId.startsWith(BOOKMARK)) return;
  const [folder, item] = stripId.slice(BOOKMARK.length).split(".");
  const index = parseInteger(folder);
  if (index != null) return [index, parseInteger(item)];
}

export function openRoom(room: string) {
  post("discord.open_room", {
    room,
  });
}

export function markRead(room: string) {
  post("discord.mark_read", {
    room,
  });
}

export type TabState = {
  id: number;
  room: string;
  compact: boolean;
};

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

export type RoomInfo = {
  name: string;
  dm: boolean;
  server: string | undefined;
};

const host = new Host();
const currentTabs: TabState[] = [];
/** The open tab, and the order tabs were opened in, most recent last. */
let currentOpen: number | undefined;
let history: number[] = [];
let currentClosed: TabState[] = [];
let currentBookmarks: Bookmark[] = [];
const currentRooms: Record<string, RoomInfo> = Object.create(null);
let nextId = 0;
/** The conversation that is open. */
let selectedRoom = "";
/** The room this plugin asked to open (a tab's click, a close), whose `room_selected` changes no tab. */
let navigating: string | undefined;
/** A bookmark opened apart from the tabs: the next `room_selected` is its, and leaves the tabs alone. */
let viewingBookmark = false;
/** When the person last moved between channels (rapid navigation). */
let lastSwitchMs = 0;
let restored = false;
/** The bookmark folder whose list is open as a dialog. */
let folderOpen: number | undefined;
/** The bookmark being edited in a dialog, and the words typed so far. */
let currentEditing: [number, number | undefined] | undefined;
let editName = "";

function settingOn(key: string) {
  return host.boolean(key);
}

function startup() {
  return host.string("on_startup");
}

function maxTabs() {
  return Math.trunc(Math.max(integerSetting(host, "max_open_tabs"), 0));
}

function label(room: string) {
  return currentRooms[room]?.name || "Unknown channel";
}

function serverOf(room: string) {
  return currentRooms[room]?.server;
}

function readRooms(answer: Answer) {
  if (!(answer !== "unsupported" && "ok" in answer && Array.isArray(answer.ok))) return;
  const rooms = answer.ok;
  for (const room of rooms) {
    if (!room || typeof room !== "object" || Array.isArray(room)) continue;
    const id = asString(room?.id);
    if (id == null) continue;
    currentRooms[id] = {
      name: asString(room?.name) ?? "",
      dm: room?.dm === true,
      server: asString(room?.server),
    };
  }
}

function readRoomView(room: Json) {
  const id = asString(getField(room, "id"));
  if (id != null) {
    currentRooms[id] = {
      name: asString(getField(room, "name")) ?? "",
      dm: getField(room, "dm") === true,
      server: asString(getField(room, "server")),
    };
  }
}

function askRooms() {
  const answer = host.ask(
    "rooms.list",
    {
      limit: 400,
    },
    "rooms",
  );
  if (answer != null) {
    readRooms(answer);
  }
}

function tabIndex(id: number | undefined) {
  const index = currentTabs.findIndex((tab) => tab.id === id);
  if (index >= 0) return index;
}

function genId() {
  nextId += 1;
  return nextId;
}
/** `createTab`: one tab per server reuses the server's tab; past the most open tabs the current tab takes the room; else a new tab. */
function createTab(room: string, focusTab: boolean, compact: boolean | undefined, bypassOne: boolean) {
  const nextCompact = compact ?? settingOn("open_new_tabs_in_compact_mode");
  const server = serverOf(room);
  if (!bypassOne && settingOn("one_tab_per_server") && server != null) {
    const existing = currentTabs.find((tab) => serverOf(tab.room) === server);
    if (existing) {
      existing.room = room;
      existing.compact = nextCompact;
      if (focusTab) moveToTab(existing.id);
      save();
      return;
    }
  }
  const most = maxTabs();
  if (most > 0 && currentTabs.length >= most) {
    const index = tabIndex(currentOpen);
    if (index != null) {
      currentTabs[index].room = room;
      currentTabs[index].compact = nextCompact;
      const id = currentTabs[index].id;
      if (!focusTab) {
        moveToTab(id);
      }
    }
    save();
    return;
  }
  const id = genId();
  currentTabs.push({
    id,
    room,
    compact: nextCompact,
  });
  if (focusTab) {
    moveToTab(id);
  }
  save();
}
/** `moveToTab`: the tab becomes the open one, its room opens. */
function moveToTab(id: number) {
  const selected = currentTabs.find((tab) => tab.id === id);
  if (selected == null) return;
  const tab = selected;
  viewingBookmark = false;
  currentOpen = id;
  retain(history, (held) => held !== id);
  history.push(id);
  if (tab.room !== selectedRoom) {
    navigating = tab.room;
    openRoom(tab.room);
  }
  draw();
}
/** `closeTab`: never the last tab; the open one closed goes to the most recently used, else the one to its right, else the first. */
function closeTab(id: number) {
  if (currentTabs.length <= 1) return;
  const index = tabIndex(id);
  if (index == null) return;
  const closed = currentTabs.splice(index, 1)[0];
  rememberClosed(closed);
  retain(history, (held) => held !== id);
  if (currentOpen === id) {
    const next = otherwise(
      history
        .slice()
        .reverse()
        .find((held) => tabIndex(held) != null),
      () => {
        const fallback = index < currentTabs.length ? index : 0;
        return currentTabs[fallback].id;
      },
    );
    moveToTab(next);
  }
  save();
}

function rememberClosed(tab: TabState) {
  currentClosed.push(tab);
  if (currentClosed.length > CLOSED_KEPT) {
    currentClosed.shift();
  }
}

function closeOthers(id: number) {
  const selected = currentTabs.find((tab) => tab.id === id);
  if (selected == null) return;
  const removed = currentTabs.splice(0).filter((tab) => tab.id !== id);
  for (const tab of removed.reverse()) {
    rememberClosed(tab);
  }
  currentTabs.push(selected);
  history = [];
  moveToTab(id);
  save();
}

function closeRight(id: number) {
  const index = tabIndex(id);
  if (index == null) return;
  const removed = currentTabs.splice(index + 1);
  for (const tab of removed.reverse()) {
    rememberClosed(tab);
  }
  if (tabIndex(currentOpen) == null) {
    const last = currentTabs.at(-1)?.id;
    if (last != null) {
      moveToTab(last);
    }
  }
  save();
}

function closeLeft(id: number) {
  const index = tabIndex(id);
  if (index == null) return;
  const removed = currentTabs.splice(0, index);
  for (const tab of removed.reverse()) {
    rememberClosed(tab);
  }
  if (tabIndex(currentOpen) == null) {
    const first = currentTabs?.[0]?.id;
    if (first != null) {
      moveToTab(first);
    }
  }
  save();
}

function reopenClosed() {
  const tab = currentClosed.pop();
  if (tab == null) {
    ui.toast("No closed tab to reopen");
    return;
  }
  createTab(tab.room, true, tab.compact, false);
}

function toggleCompact(id: number) {
  const index = tabIndex(id);
  if (index != null) {
    currentTabs[index].compact = !currentTabs[index].compact;
    save();
  }
}

function reorder(id: number, to: number) {
  const index = tabIndex(id);
  if (index == null) return;
  const tab = currentTabs.splice(index, 1)[0];
  const nextTo = Math.min(to, currentTabs.length);
  currentTabs.splice(nextTo, 0, tab);
  save();
}

function cycle(forward: boolean) {
  if (currentTabs.length === 0) return;
  const at = tabIndex(currentOpen) ?? 0;
  const next = forward ? (at + 1) % currentTabs.length : (at + currentTabs.length - 1) % currentTabs.length;
  const id = currentTabs[next].id;
  moveToTab(id);
}
/** `handleChannelSwitch`: the person opened a channel from the sidebar (or a link), not from a tab. */
function channelSwitched(room: string) {
  if (viewingBookmark && settingOn("bookmarks_independent_from_tabs")) return;
  viewingBookmark = false;
  const existing = currentTabs.find((tab) => tab.room === room)?.id;
  if (settingOn("switch_to_existing_tab") && existing != null) {
    currentOpen = existing;
    retain(history, (id) => id !== existing);
    history.push(existing);
    save();
    return;
  }
  if (settingOn("create_new_tab_if_not_exists")) {
    const now = nowMs();
    const windowMs = Math.trunc(Math.max(numericSetting(host, "rapid_navigation_threshold"), 1.0) * 1000.0);
    const rapid = Math.max(0, now - lastSwitchMs) < windowMs;
    lastSwitchMs = now;
    if (rapid && settingOn("enable_rapid_navigation")) {
      const active = currentTabs.find((tab) => tab.id === currentOpen);
      if (active && active.room !== room) {
        active.room = room;
        save();
        return;
      }
    }
    if (existing == null) {
      createTab(room, true, undefined, false);
    } else {
      if (existing != null) {
        currentOpen = existing;
        save();
      }
    }
    return;
  }
  const index = tabIndex(currentOpen);
  if (index != null) {
    if (currentTabs[index].room !== room) {
      currentTabs[index].room = room;
      save();
    }
  } else {
    createTab(room, true, undefined, false);
  }
}
/** `openStartupTabs`, once the open room is known. */
function restore() {
  if (restored || selectedRoom.length === 0) return;
  restored = true;
  currentClosed = [];
  history = [];
  const text = startup();
  if (text === "remember") {
    const saved = getStored(host, OPEN_TABS) ?? [];
    const index = getStored(host, OPEN_INDEX) ?? 0;
    if (!saved?.length) {
      ui.toast("Channel Tabs: no saved tabs to restore");
    } else {
      for (const tab of saved) {
        createTab(tab.room, false, tab.compact, true);
      }
      currentOpen = (currentTabs[index] ?? currentTabs?.[0])?.id;
    }
  } else if (text === "preset") {
    const set = getStored(host, TAB_SET) ?? [];
    for (const tab of set) {
      createTab(tab.room, false, tab.compact, true);
    }
    currentOpen = currentTabs?.[0]?.id;
  }
  if (currentTabs.length === 0) {
    const current = selectedRoom;
    createTab(current, false, undefined, true);
    currentOpen = currentTabs?.[0]?.id;
  }
  {
    const id = currentOpen;
    if (id != null) {
      moveToTab(id);
    }
  }
  save();
}

function save() {
  const index = tabIndex(currentOpen) ?? 0;
  putStored(host, OPEN_TABS, currentTabs);
  putStored(host, OPEN_INDEX, index);
  draw();
}

function saveSet() {
  putStored(host, TAB_SET, currentTabs);
  ui.toast(`Saved ${currentTabs.length} tab(s) as the start set`);
}

function saveBookmarks() {
  putStored(host, BOOKMARKS, currentBookmarks);
  draw();
}

function addBookmark(room: string) {
  const name = label(room);
  currentBookmarks.push(
    Object.assign(new Bookmark(), {
      room,
      name,
    }),
  );
  ui.toast("Bookmarked");
  saveBookmarks();
}

function bookmarkAtIndex([index, inner]: [number, number | undefined]) {
  const bookmark = currentBookmarks[index];
  return inner == null ? bookmark : bookmark?.items?.[inner];
}
/** `navigateToBookmark`: apart from the tabs, or in the current tab. */
function openBookmark(at: [number, number | undefined]) {
  const bookmark = bookmarkAtIndex(at);
  if (bookmark == null) return;
  if (bookmark.isFolder()) {
    folderOpen = at[0];
    drawFolder();
    return;
  }
  if (settingOn("bookmarks_independent_from_tabs")) {
    viewingBookmark = true;
    navigating = bookmark.room;
    if (bookmark.room !== selectedRoom) {
      openRoom(bookmark.room);
    }
    draw();
  } else {
    channelSwitched(bookmark.room);
  }
}

function deleteBookmark(at: [number, number | undefined]) {
  if (at[1] != null) {
    const [index, inner] = at;
    const folder = currentBookmarks[index];
    if (folder != null) {
      if (inner < folder.items.length) {
        remove(folder.items, inner);
      }
    }
  } else {
    const index = at[0];
    if (index < currentBookmarks.length) {
      currentBookmarks.splice(index, 1);
    }
  }
  saveBookmarks();
}
/** The dialog that edits a bookmark's name (`EditModal`), or makes a folder of it. */
function drawEdit() {
  const editing = currentEditing;
  if (editing == null) return;
  const bookmark = bookmarkAtIndex(editing);
  if (bookmark == null) return;
  const what = bookmark.isFolder() ? "folder" : "bookmark";
  const rows = [ui.row([ui.title(`Edit ${what}`)]), ui.row([ui.input("name", "Name", editName)])];
  if (!bookmark.isFolder()) {
    rows.push(ui.row([ui.muted(`Opens ${label(bookmark.room)}`)]));
  }
  const buttons = [ui.danger("delete", "Delete")];
  if (!bookmark.isFolder() && editing[1] == null) {
    buttons.push(ui.secondary("to_folder", "Put in a new folder"));
  }
  buttons.push(ui.primary("save", "Save"));
  rows.push(ui.end_buttons(buttons));
  ui.dialog(ui.tree(rows));
}
/** The dialog that lists a folder's bookmarks (the original's popout). */
function drawFolder() {
  const folder_open = folderOpen;
  if (folder_open == null) return;
  const folder = currentBookmarks[folder_open];
  if (folder == null) return;
  const rows = [ui.row([ui.title(!folder.name?.length ? "Folder" : asString(folder.name))])];
  if (!folder.items?.length) {
    rows.push(
      ui.row([
        ui.muted("No bookmarks in this folder yet. Bookmark a tab, then edit the bookmark to move it here."),
      ]),
    );
  }
  for (const [inner, bookmark] of folder.items.entries()) {
    rows.push(ui.row([ui.button(`open.${inner}`, bookmark.name), ui.ghost(`edit.${inner}`, "Edit")]));
  }
  rows.push(ui.end_buttons([ui.secondary("rename", "Rename folder"), ui.primary("close", "Close")]));
  ui.dialog(ui.tree(rows));
}

function dialogAct(id: string, value: string) {
  if (id === "name") {
    editName = value;
    return;
  }
  const at = currentEditing;
  if (at != null) {
    if (id === "save") {
      const name = editName.trim();
      const bookmark = bookmarkAtIndex(at);
      if (bookmark != null) {
        if (name.length !== 0) {
          bookmark.name = name;
        }
      }
      currentEditing = undefined;
      ui.clear_slot("dialog");
      saveBookmarks();
    } else if (id === "delete") {
      currentEditing = undefined;
      ui.clear_slot("dialog");
      deleteBookmark(at);
    } else if (id === "to_folder") {
      if (at[1] == null) {
        const index = at[0];
        if (index < currentBookmarks.length) {
          const bookmark = currentBookmarks.splice(index, 1)[0];
          const name = editName.trim();
          currentBookmarks.splice(
            index,
            0,
            Object.assign(new Bookmark(), {
              room: "",
              name: name.length === 0 ? "Folder" : name,
              colour: undefined,
              items: [bookmark],
            }),
          );
        }
      }
      currentEditing = undefined;
      ui.clear_slot("dialog");
      saveBookmarks();
    }
    return;
  }
  {
    const index = folderOpen;
    if (index != null) {
      if (id === "close") {
        folderOpen = undefined;
        ui.clear_slot("dialog");
      } else if (id === "rename") {
        folderOpen = undefined;
        editName = currentBookmarks[index]?.name ?? "";
        currentEditing = [index, undefined];
        drawEdit();
      } else {
        const inner = parseInteger(stripPrefix(id, "open."));
        if (inner != null) {
          folderOpen = undefined;
          ui.clear_slot("dialog");
          openBookmark([index, inner]);
        } else {
          const candidate = parseInteger(stripPrefix(id, "edit."));
          if (candidate != null) {
            const inner = candidate;
            folderOpen = undefined;
            editName = bookmarkAtIndex([index, inner])?.name ?? "";
            currentEditing = [index, inner];
            drawEdit();
          }
        }
      }
    }
  }
}
/** The strip, as the settings shape it. */
function draw() {
  if (!settingOn("show_tab_bar")) {
    post("ui.clear_tabs");
    return;
  }
  const unreadTabs = settingOn("show_tab_unread_badges");
  const mentionsTabs = settingOn("show_tab_mention_badges");
  const unreadActive = settingOn("show_active_tab_unread_badges");
  const mentionsActive = settingOn("show_active_tab_mention_badges");
  const expandSelected = settingOn("compact_auto_expand_selected");
  const tabs = currentTabs.map((tab) => {
    const active = currentOpen === tab.id && !viewingBookmark;
    const unread = active ? unreadActive : unreadTabs;
    const mentions = active ? mentionsActive : mentionsTabs;
    return {
      id: `${TAB}${tab.id}`,
      label: label(tab.room),
      room: tab.room,
      compact: tab.compact && !(active && expandSelected),
      active,
      unread: !unread ? false : undefined,
      mentions: !mentions ? 0 : undefined,
    };
  });
  let bookmarks: TabView[];
  if (settingOn("show_bookmark_bar")) {
    const dot = settingOn("bookmark_notification_dot");
    const pills = settingOn("show_fav_mention_badges");
    bookmarks = currentBookmarks.map((bookmark, index) => {
      if (bookmark.isFolder())
        return {
          id: `${BOOKMARK}${index}`,
          label: bookmark.name,
          icon: "folder",
          tooltip: `${bookmark.items.length} bookmark(s)`,
          colour: bookmark.colour,
        };
      return {
        id: `${BOOKMARK}${index}`,
        label: bookmark.name,
        room: bookmark.room,
        unread: !dot ? false : undefined,
        mentions: !pills ? 0 : undefined,
      };
    });
  } else {
    bookmarks = [];
  }
  let width = Math.trunc(clamp(integerSetting(host, "tab_width_scale"), 50, 200));
  if (settingOn("wider_tabs_and_bookmarks")) {
    width = Math.trunc(Math.min(Math.trunc((Number(width) * 4) / 3), 200));
  }
  const numbers = settingOn("show_tab_numbers") ? host.string("tab_number_position") : "none";
  const strip = {
    tabs,
    bookmarks,
    position: host.string("tab_bar_position"),
    add_button: true,
    close_buttons: true,
    numbers,
    opens_rooms: true,
    width_percent: width,
  };
  post("ui.set_tabs", strip);
}

function tabMenu(action: string, target: string) {
  const at = bookmarkAt(target);
  if (at != null) {
    if (action === "tab_read") {
      const match = bookmarkAtIndex(at)?.room || undefined;
      if (match != null) {
        markRead(match);
      }
    } else if (action === "tab_bookmark") {
      editName = bookmarkAtIndex(at)?.name ?? "";
      currentEditing = at;
      drawEdit();
    } else if (action === "tab_close") {
      deleteBookmark(at);
    } else if (action === "tab_reopen") {
      reopenClosed();
    } else if (action === "tab_save_set") {
      saveSet();
    } else {
      ui.toast("That is a bookmark: edit or remove it from its menu");
    }
    return;
  }
  const id = tabId(target);
  if (id == null) return;
  if (action === "tab_read") {
    const mapped = currentTabs.find((tab) => tab.id === id)?.room;
    if (mapped != null) {
      markRead(mapped);
    }
  } else if (action === "tab_compact") {
    toggleCompact(id);
  } else if (action === "tab_bookmark") {
    const mapped = currentTabs.find((tab) => tab.id === id)?.room;
    if (mapped != null) {
      addBookmark(mapped);
    }
  } else if (action === "tab_close") {
    closeTab(id);
  } else if (action === "tab_close_others") {
    closeOthers(id);
  } else if (action === "tab_close_right") {
    closeRight(id);
  } else if (action === "tab_close_left") {
    closeLeft(id);
  } else if (action === "tab_reopen") {
    reopenClosed();
  } else if (action === "tab_save_set") {
    saveSet();
  }
}

function keybind(action: string) {
  if (action === "close_tab" && settingOn("enable_close_tab_shortcut")) {
    const id = currentOpen;
    if (id != null) {
      closeTab(id);
    }
  } else if (action === "new_tab" && settingOn("enable_new_tab_shortcut")) {
    const current = selectedRoom;
    const focusTab = settingOn("always_focus_new_tabs");
    createTab(current, focusTab, undefined, false);
  } else if (action === "next_tab" && settingOn("enable_tab_cycle_shortcut")) {
    cycle(true);
  } else if (action === "previous_tab" && settingOn("enable_tab_cycle_shortcut")) {
    cycle(false);
  } else if (action === "reopen_tab") {
    reopenClosed();
  } else {
    const number = parseInteger(stripPrefix(action, "tab_"));
    if (number == null || !settingOn("enable_number_key_switching")) return;
    const limit = clamp(integerSetting(host, "number_key_switch_count"), 1, 9);
    const tab = currentTabs[number - 1];
    if (number >= 1 && number <= limit && tab) moveToTab(tab.id);
  }
}

function handleResults(batch: Batch) {
  const answers = host.absorb(batch);
  for (const [tag, reply] of answers.replies) {
    const text = asString(tag);
    if (text === "rooms") {
      readRooms(reply);
      draw();
    } else if (text === "selected") {
      if (reply !== "unsupported" && "ok" in reply) {
        const room = reply.ok;
        readRoomView(room);
        selectedRoom = asString(getField(room, "id")) ?? "";
        restore();
      }
    }
  }
  if (answers.touched()) {
    draw();
  }
}

function handleEvent(event: Event) {
  if (event.kind === "room_selected") {
    const payload = event.payload;
    if (!("id" in payload)) return;
    readRoomView(payload);
    const room = asString(payload?.id) ?? "";
    if (!room?.length) return;
    const first = selectedRoom.length === 0;
    selectedRoom = room;
    if (first || !restored) {
      restore();
      return;
    }
    const requested = navigating;
    navigating = undefined;
    if (requested === room) {
      draw();
      return;
    }
    channelSwitched(room);
    draw();
  }
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
    const stored = getStored(host, BOOKMARKS);
    if (Array.isArray(stored))
      currentBookmarks = stored.map((bookmark) => Object.assign(new Bookmark(), bookmark));
    const saved = getStored(host, OPEN_TABS) ?? [];
    const set = getStored(host, TAB_SET) ?? [];
    nextId = 0;
    for (const list of [saved, set]) for (const tab of list) nextId = Math.max(nextId, tab.id);
    askRooms();
    const reply = host.ask("rooms.selected", {}, "selected");
    if (reply != null && hasField(reply, "ok")) {
      const room = reply.ok;
      readRoomView(room);
      selectedRoom = asString(getField(room, "id")) ?? "";
    }
    restore();
    draw();
  },
  deactivate() {
    post("ui.clear_tabs");
  },
  input(input: Input) {
    if (input.kind === "tab_select") {
      const { id, bookmark } = input;
      if (bookmark) {
        const at = bookmarkAt(id);
        if (at != null) {
          openBookmark(at);
        }
      } else {
        const tab = tabId(id);
        if (tab != null) {
          const mapped = currentTabs.find((held) => held.id === tab)?.room;
          if (mapped != null) {
            navigating = mapped;
          }
          moveToTab(tab);
          save();
        }
      }
    } else if (input.kind === "tab_close") {
      const id = input.id;
      const tab = tabId(id);
      if (tab != null) {
        closeTab(tab);
      } else {
        const at = bookmarkAt(id);
        if (at != null) {
          deleteBookmark(at);
        }
      }
    } else if (input.kind === "tab_reorder") {
      const { id, to } = input;
      const tab = tabId(id);
      if (tab != null) {
        reorder(tab, to);
      }
    } else if (input.kind === "tab_add") {
      const current = selectedRoom;
      const focusTab = settingOn("always_focus_new_tabs");
      createTab(current, focusTab, undefined, false);
    } else if (input.kind === "menu" && input.action === "open_tab") {
      const target = input.target;
      const room = roomOfTarget(target);
      if (room != null) {
        const focusTab = settingOn("open_in_new_tab_auto_switch");
        createTab(room, focusTab, undefined, true);
      }
    } else if (input.kind === "menu" && input.action.startsWith("tab_")) {
      const { action, target } = input;
      tabMenu(action, target);
    } else if (input.kind === "keybind") {
      const action = input.action;
      keybind(action);
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const { id, value } = input;
      dialogAct(id, value);
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      currentEditing = undefined;
      folderOpen = undefined;
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
