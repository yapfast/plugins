import { register, type Batch } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_str as asString,
  clone,
  contains,
  equal,
  find as findIndex,
  get as getField,
  has as hasField,
  hydrate,
  insert,
  is_some_and as matchesValue,
  records,
  remove as removeEntry,
  replace as replaceText,
  rsplit,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, getStored, putStored } from "../../kit/host";
import { DecorateRequest, Decoration, TextSwap, redecorate } from "../../kit/index";
import { MemberBadge, own_colour as ownColour } from "../../kit/look";
import { Request } from "../../kit/request";
import { RowMark as rowsRowMark, clear } from "../../kit/rows";
import * as ui from "../../kit/ui";

export const SECTIONS = [
  ["Look", ["change_channel_icon", "add_original_tooltip"]],
  ["Change channels in", ["channel_list", "mentions"]],
];

/** The marks the edits ask for: a rename, the colour on the name (and a category's heading) and as a mark after the name, and the original name as a tooltip. */
export function plan(edits: Record<string, Edit>, items: Item[], opts: Opts) {
  if (!opts.list) return [];
  const marks: rowsRowMark[] = [];
  for (const nextItem of items) {
    const edit = getField(edits, nextItem.id);
    const parent = nextItem.parent == null ? undefined : getField(edits, nextItem.parent);
    const inherited = parent?.inherit ? parent.withColour() : undefined;
    const colour = edit?.withColour() ?? inherited;
    const name = edit?.withName();
    if (name == null && (colour == null || (nextItem.category && !opts.name_colour))) continue;
    let mark = rowsRowMark.room(nextItem.id);
    if (name != null) {
      mark = mark.withName(name);
      if (opts.tooltip && !equal(name, nextItem.name) && !!nextItem.name?.length) {
        mark = mark.withTooltip(`Originally ${nextItem.name}`);
      }
    }
    const entry = [opts.name_colour, colour] as const;
    if (entry[0] === true && entry[1] != null) {
      const nextColour = entry[1];
      mark = mark.withColour(nextColour);
    }
    const nextEntry = [opts.colour, colour, nextItem.category] as const;
    if (nextEntry[0] === true && nextEntry[1] != null && nextEntry[2] === false) {
      const nextColour = nextEntry[1];
      mark = mark.badge(
        MemberBadge.create("", "normal").withIcon("hash").withColour(nextColour).withLook("Plain"),
      );
    }
    marks.push(mark);
  }
  return marks;
}

/** The `<#id>` mentions of a message's text, each with the channel number. */
export function mentionIds(text: string) {
  const found: string[] = [];
  let rest = text;
  while (true) {
    const at = rest.indexOf("<#");
    if (at < 0) break;
    rest = rest.slice(at + 2);
    const end = findIndex(rest, ">");
    if (end != null) {
      const id = rest.slice(0, end);
      if (id.length !== 0 && /^[0-9]*$/.test(id) && !found.includes(id)) {
        found.push(id);
      }
      rest = rest.slice(end);
    }
  }
  return found;
}

/** A name as plain words in markdown: its own marks do not format the sentence. */
export function plain(name: string) {
  let out = "";
  for (const c of Array.from(name)) {
    if (contains("\\*_~`|>[]()#", c)) {
      out += "\\";
    }
    out += c;
  }
  return out;
}

/** `<#id>` shown as the channel's new name, for each mentioned channel that has one. */
export function swaps(bodyRaw: string, names: Record<string, string>) {
  const replacements = [];
  for (const id of mentionIds(bodyRaw)) {
    const name = getField(names, id);
    if (name == null) continue;
    replacements.push(TextSwap.create(`<#${id}>`, `#${plain(name)}`));
    if (replacements.length === TextSwap.MAX) break;
  }
  return replacements;
}

export function channelNumber(room: string) {
  return rsplit(room, ":").next() ?? room;
}

/** A widget id takes no `@`: a room id as its last part, and which kind of row it was. */
export function widgetId(item: string) {
  return replaceText(item, "@", "_");
}

export class Edit {
  name = "";
  colour = "";

  /** On a category: its colour is the colour of its channels that have none of their own. */
  inherit = false;
  withName() {
    const name = this.name.trim();
    return name.length !== 0 ? ui.clip(name, rowsRowMark.NAME_CHARS) : undefined;
  }
  withColour() {
    return ownColour(this.colour);
  }

  /** Whether it changes anything. */
  isEmpty() {
    return this.withName() == null && this.withColour() == null && !this.inherit;
  }

  /** What the edit changes, for its row on the page. */
  summary() {
    const parts = [];
    const name = this.withName();
    if (name != null) {
      parts.push(`Name ${ui.clip(name, 32)}`);
    }
    const colour = this.withColour();
    if (colour != null) {
      parts.push(colour);
    }
    if (this.inherit) {
      parts.push("colours its channels");
    }
    return parts.join(" \u{b7} ");
  }
}

export type Item = {
  id: string;
  name: string;
  category: boolean /** For a channel: the category it is listed under. */;
  parent: string | undefined /** Where it is, for the page's picker ("Lantern", "Direct messages"). */;
  place: string;
};

export type Opts = {
  list: boolean /** The # mark in the colour after the name (the original's Change Color of Channel Icon). */;
  colour: boolean /** The name itself in the colour, and a category's heading (ui.mark_row colour, host-r20). */;
  name_colour: boolean;
  tooltip: boolean;
};

const host = new Host();
let currentItems: Item[] = [];
/** Whom the open window edits, and what it holds so far. */
let currentEditing: [string, Edit] | undefined;
let confirming = false;
let marked: string[] = [];
let currentPicked = "";
let pageOpen = false;

function loadEdits(): Record<string, Edit> {
  return records(getStored(host, "edits"), Edit);
}

function save(edits: Record<string, Edit>) {
  putStored(host, "edits", edits);
}

function findItem(id: string) {
  return currentItems.find((item) => item.id === id);
}

function nameOf(id: string) {
  return (findItem(id)?.name || undefined) ?? "The channel";
}

function onOpts(): Opts {
  return {
    list: host.boolean("channel_list"),
    colour: host.boolean("change_channel_icon"),
    name_colour: host.boolean("change_channel_name"),
    tooltip: host.boolean("add_original_tooltip"),
  };
}
/** The sidebar's channels, its categories and its DMs. */
function onList() {
  const reply = Request.create("rooms.list", {}).call();
  if (!(hasField(reply, "ok") && Array.isArray(reply.ok))) return;
  const list = reply.ok;
  let servers;
  const serverReply = Request.create("servers.list", {}).call();
  if (hasField(serverReply, "ok") && Array.isArray(serverReply.ok)) {
    const nextList = serverReply.ok;
    servers = nextList
      .map((s) => {
        const id = asString(getField(s, "id"));
        if (id == null) return;
        const name = asString(getField(s, "name"));
        if (name == null) return;
        return [id, name];
      })
      .filter((value) => value != null);
  } else {
    servers = Object.create(null);
  }
  const items = [];
  const seen: string[] = [];
  for (const room of list) {
    if (!room || typeof room !== "object" || Array.isArray(room)) continue;
    const entry = [asString(room?.id), asString(room?.name)] as const;
    if (!(entry[0] != null && entry[1] != null)) continue;
    const [id, name] = entry;
    const direct = room?.dm === true;
    items.push({
      id,
      name,
      category: false,
      parent: asString(room?.category_id),
      place: direct
        ? "Direct messages"
        : (clone(andThen(asString(room?.server), (nextId) => getField(servers, nextId))) ?? "A server"),
    });
    const nextEntry = [asString(room?.category_id), asString(room?.category_name)] as const;
    if (nextEntry[0] != null && nextEntry[1] != null) {
      const [category, label] = nextEntry;
      if (insert(seen, category)) {
        items.push({
          id: category,
          name: label,
          category: true,
          parent: undefined,
          place: "Category",
        });
      }
    }
  }
  currentItems = items;
}
/** Puts the marks on the list; takes back the ones no longer wanted. */
function apply() {
  const edits = loadEdits();
  const marks = plan(edits, currentItems, onOpts());
  const now: string[] = [];
  for (const mark of marks) {
    if (mark.send()) {
      const id = asString(mark.request().payload?.room);
      if (id != null) {
        insert(now, id);
      }
    }
  }
  for (const id of marked) {
    if (!now.includes(id)) {
      clear(id).done();
    }
  }
  marked = now;
  redecorate();
}

function labelOf(item: Item) {
  const same =
    currentItems.filter((other) => other.name === item.name && other.category === item.category).length > 1;
  const kind = item.category ? "Category" : "";
  const entry = [same, kind.length === 0] as const;
  if (entry[0] === true) return `${item.name} · ${item.place}`;
  if (entry[0] === false && entry[1] === true) return item.name;
  if (entry[0] === false && entry[1] === false) return `${item.name} · ${kind}`;
}

function page() {
  const edits = loadEdits();
  const rows = [
    ui.row([
      ui.muted(
        "Changes are on this computer only. The new name shows in the sidebar and where the channel is mentioned.",
      ),
    ]),
  ];
  rows.push(...formSections(SECTIONS));
  const changed = Object.entries(edits).filter(([, edit]) => !edit.isEmpty());
  const caption = changed.length === 0 ? "Changed Channels" : `Changed Channels · ${changed.length}`;
  rows.push(ui.row([ui.caption(caption)]));
  if (changed.length === 0) {
    rows.push(
      ui.row([
        ui.empty_state(
          "pencil",
          "No channel changed yet",
          "Pick one below, or right-click a channel and choose Local channel settings.",
        ),
      ]),
    );
  }
  for (const [id, edit] of changed) {
    const name = andThen(findItem(id), labelOf) ?? `Channel ${channelNumber(id)}`;
    const wid = widgetId(id);
    rows.push(
      ui.row([
        ui.list_row("", name, edit.summary(), false, [
          ui.small(ui.ghost(`open.${wid}`, "Edit")),
          ui.small(ui.ghost(`remove.${wid}`, "Remove")),
        ]),
      ]),
    );
  }
  if (currentItems.length !== 0) {
    const options = currentItems.map((item) => [labelOf(item), ""]);
    const value = andThen(findItem(currentPicked), labelOf) ?? "";
    rows.push(ui.row([ui.caption("Edit a channel")]));
    rows.push(
      ui.row([
        ui.picker_with_icons("pick", "Channel, category or DM", options, value),
        ui.primary("edit_picked", "Edit"),
      ]),
    );
  }
  if (changed.length !== 0) {
    rows.push(
      ui.row([
        ui.setting(
          "Reset all",
          "Every changed channel goes back to how Discord shows it.",
          ui.small(ui.danger("reset_all", "Reset")),
        ),
      ]),
    );
  }
  ui.set_slot("settings.page", ui.tree(rows));
}
/** The window: the name over the header, a name field, a colour and, on a category, whether it colours its channels. */
function dialog() {
  const editing = currentEditing;
  if (editing == null) return;
  const [id, edit] = editing;
  const original = nameOf(id);
  const category = matchesValue(findItem(id), (item) => item.category) || categoryTarget(id);
  const rows = [
    ui.row([ui.title(category ? "Local category settings" : "Local channel settings")]),
    ui.row([ui.muted(original)]),
  ];
  rows.push(
    ...ui.group(category ? "Category Name" : "Channel Name", [
      ui.row([ui.input("name", ui.clip(original, 64), edit.name)]),
    ]),
  );
  rows.push(
    ...ui.group("Colour", [
      ui.row([ui.color("colour", edit.colour)]),
      ui.row([ui.muted("The name in this colour in the list, and a # mark after it.")]),
    ]),
  );
  if (category) {
    rows.push(ui.row([ui.toggle("inherit", "Colour its channels the same", edit.inherit)]));
    rows.push(ui.row([ui.muted("A channel with no colour of its own takes this one.")]));
  }
  rows.push(ui.end_buttons([ui.danger("reset", "Reset"), ui.primary("save", "Save")]));
  ui.dialog(ui.tree(rows));
}
/** A menu's category target is a `discord:<server>:<id>` the list may not hold yet. */
function categoryTarget(id: string) {
  return currentItems.some((item) => item.category && item.id === id);
}

function open(id: string, category: boolean) {
  if (id.length === 0) return;
  confirming = false;
  if (findItem(id) == null) {
    onList();
  }
  if (findItem(id) == null) {
    const reply = Request.create("rooms.get", {
      room: id,
    }).call();
    if (hasField(reply, "ok")) {
      const room = reply.ok;
      const name = asString(getField(room, "name")) ?? "";
      currentItems.push({
        id,
        name,
        category: category || getField(room, "category") === true,
        parent: asString(getField(room, "category_id")),
        place: "",
      });
    }
  }
  const edit = getField(loadEdits(), id) ?? new Edit();
  currentEditing = [id, edit];
  dialog();
}

function remove(id: string) {
  const edits = loadEdits();
  const had = removeEntry(edits, id) != null;
  if (had) {
    save(edits);
    apply();
  }
  return had;
}

function redraw() {
  if (pageOpen) {
    page();
  }
}

function idOfWidget(wid: string) {
  return (
    currentItems.find((item) => widgetId(item.id) === wid)?.id ??
    Object.keys(loadEdits()).find((id) => widgetId(id) === wid)
  );
}

function decorate(request: DecorateRequest) {
  if (!host.boolean("mentions") || !request.body_raw.includes("<#")) return;
  const names: Record<string, string> = Object.create(null);
  for (const [id, edit] of Object.entries(loadEdits())) {
    const name = edit.withName();
    if (name != null) names[channelNumber(id)] = name;
  }
  const replace = swaps(request.body_raw, names);
  return Object.assign(new Decoration(), {
    replace,
  }).intoAnswer();
}

function handleResults(batch: Batch) {
  if (host.absorb(batch).touched()) {
    apply();
    page();
  }
}

function handleEvent() {
  onList();
  apply();
}

register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    host.load(manifest);
    host.read_all();
    onList();
    apply();
    page();
  },
  input(input: Input) {
    if (input.kind === "menu") {
      const { action, target } = input;
      const category = categoryTarget(target);
      if (action === "edit") {
        open(target, category);
      } else if (action === "reset") {
        if (remove(target)) {
          redraw();
          ui.toast(`Reset ${nameOf(target)}`);
        } else {
          ui.toast("Nothing to reset here");
        }
      }
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const { id, value } = input;
      if (id === "#opened") {
        pageOpen = true;
        onList();
        page();
      } else if (id === "pick") {
        currentPicked = currentItems.find((item) => labelOf(item) === value)?.id ?? "";
      } else if (id === "edit_picked") {
        const picked = currentPicked;
        const category = matchesValue(findItem(picked), (item) => item.category);
        open(picked, category);
      } else if (id === "reset_all") {
        currentEditing = undefined;
        confirming = true;
        ui.dialog(
          ui.tree([
            ui.row([ui.title("Reset all")]),
            ui.row([ui.text("Are you sure you want to reset all Channels?")]),
            ui.dialog_buttons(["cancel", "Cancel"], ["reset_all_yes", "Reset"], "danger"),
          ]),
        );
      } else {
        const wid = stripPrefix(id, "open.");
        if (wid != null) {
          const room = idOfWidget(wid);
          if (room != null) {
            const category = matchesValue(findItem(room), (item) => item.category);
            open(room, category);
          }
        } else {
          const wid = stripPrefix(id, "remove.");
          if (wid != null) {
            const room = idOfWidget(wid);
            if (room != null) {
              remove(room);
            }
            page();
          }
        }
      }
    } else if (input.kind === "widget" && input.slot === "dialog" && confirming) {
      const id = input.id;
      confirming = false;
      ui.clear_slot("dialog");
      if (id === "reset_all_yes") {
        save(Object.create(null));
        apply();
        page();
        ui.toast("Reset every changed channel");
      }
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const { id, value } = input;
      const editing = currentEditing;
      if (editing == null) return;
      const [room, edit] = editing;
      if (id === "name") {
        edit.name = value;
      } else if (id === "colour") {
        const colour = ui.hex_colour(value);
        if (colour != null) {
          edit.colour = colour;
        } else if (value.trim().length === 0) {
          edit.colour = "";
        }
      } else if (id === "inherit") {
        edit.inherit = !edit.inherit;
        dialog();
      } else if (id === "save" || id === "reset") {
        const [nextRoom, nextEdit] = [room, clone(edit)] as const;
        const edits = loadEdits();
        const saved = id === "save" && !nextEdit.isEmpty();
        if (saved) {
          insert(edits, nextRoom, nextEdit);
        } else {
          removeEntry(edits, nextRoom);
        }
        save(edits);
        currentEditing = undefined;
        ui.clear_slot("dialog");
        apply();
        page();
        const name = nameOf(nextRoom);
        ui.toast(saved ? `Saved ${name}'s Local channel settings` : `Reset ${name}`);
      }
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      currentEditing = undefined;
      confirming = false;
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const _event of batch.events) handleEvent();
  },
});
