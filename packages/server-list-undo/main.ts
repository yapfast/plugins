import { register, type RailEntry, type Answer, type Batch, type Event, post } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  filter as filterValue,
  equal,
  has as hasField,
  clone,
  truncate,
  wrapping_add as wrappingAdd,
  contains,
  take,
  and_then as andThen,
  strip_prefix as stripPrefix,
  ok as success,
  parse as parseInteger,
} from "../../kit/helpers";
import {
  folders,
  read as foldersRead,
  arrange,
  folder_of_target as foldersFolderOfTarget,
  find,
  changed as foldersChanged,
} from "../../kit/folders";
import { Host } from "../../kit/host";
import { own_colour as ownColour } from "../../kit/look";
import * as uiLib from "../../kit/ui";

export const UNDO_MS = 6000;
export const COLOURS = [
  ["#5865f2", "Blurple (default)"],
  ["#1abc9c", "Teal"],
  ["#2ecc71", "Green"],
  ["#3498db", "Blue"],
  ["#9b59b6", "Purple"],
  ["#e91e63", "Magenta"],
  ["#f1c40f", "Gold"],
  ["#e67e22", "Orange"],
  ["#e74c3c", "Red"],
  ["#95a5a6", "Light grey"],
  ["#607d8b", "Blue grey"],
  ["#11806a", "Dark teal"],
  ["#1f8b4c", "Dark green"],
  ["#206694", "Dark blue"],
  ["#71368a", "Dark purple"],
  ["#ad1457", "Dark magenta"],
  ["#c27c0e", "Dark gold"],
  ["#a84300", "Dark orange"],
  ["#992d22", "Dark red"],
  ["#979c9f", "Grey"],
  ["#546e7a", "Dark blue grey"],
];

/** The same servers, however arranged. */
export function sameServers(a: RailEntry[], b: RailEntry[]) {
  const servers = (list: RailEntry[]) => list.flatMap((entry) => entry.servers).sort();
  const left = servers(a),
    right = servers(b);
  return left.length === right.length && left.every((server, i) => server === right[i]);
}

export function folderIds(list: RailEntry[]) {
  return list.map((entry) => entry.folder?.id).filter((id) => id != null);
}

/** The colour as a swatch index: the default (or none) is 0. */
export function swatchOf(colour: string | undefined) {
  if (colour == null) return 0;
  const index = COLOURS.findIndex(([hex]) => hex === colour.toLowerCase());
  return index < 0 ? undefined : index;
}

/** A colour to send: none for Discord's default. */
export function sentColour(colour: string | undefined) {
  const hex = colour == null ? undefined : ownColour(colour);
  return hex === COLOURS[0][0] ? undefined : hex;
}

/** The list with one folder's name and colour set; none when there is no such folder or nothing changes (a blank name is none, the default colour is none). */
export function withSettings(list: RailEntry[], folder: string, name: string, colour: string | undefined) {
  const index = list.findIndex((entry) => entry.folder?.id === folder);
  const entry = list[index];
  if (!entry?.folder) return;
  const nextName = name.trim() || undefined;
  const nextColour = sentColour(colour);
  if (entry.folder.name === nextName && sentColour(entry.folder.colour) === nextColour) return;
  const next = list.slice();
  next[index] = {
    ...entry,
    folder: {
      ...entry.folder,
      name: nextName,
      colour: nextColour,
    },
  };
  return next;
}

/** Folders this change made: ids that weren't there, with no colour. */
export function newPlainFolders(before: RailEntry[], after: RailEntry[]) {
  const old = new Set(folderIds(before));
  return after.flatMap(({ folder }) =>
    folder?.id != null && folder.colour == null && !old.has(folder.id) ? [folder.id] : [],
  );
}

/** Folder settings, as Discord's: the folder's name (blank names it by its servers) and one of its colours, the first its default; Done sends both. */
export function dialog(draft: Draft) {
  const chosen = filterValue(swatchOf(draft.colour), (item) => draft.own == null);
  const tiles = COLOURS.map(([, name], i) => {
    return {
      kind: "tile" as const,
      id: `c.${i}`,
      text: "",
      src: `asset:assets/swatch-${String(i).padStart(2, "0")}.png`,
      width: 40,
      selected: equal(chosen, i),
      tooltip: name,
    };
  });
  const rows = [
    uiLib.row([uiLib.title("Folder settings")]),
    uiLib.row([uiLib.caption("Folder name")]),
    uiLib.row([uiLib.input("name", "", draft.name)]),
    uiLib.row([uiLib.caption("Folder colour")]),
    uiLib.row([uiLib.grid(7, tiles)]),
  ];
  const nextOwn = draft.own;
  if (nextOwn != null) {
    rows.push(uiLib.row([uiLib.swatch(nextOwn, `Its colour now, set elsewhere: ${nextOwn}`)]));
  }
  rows.push(uiLib.dialog_buttons(["cancel", "Cancel"], ["save", "Done"], "primary"));
  return uiLib.tree(rows);
}

export class Draft {
  folder = "";
  name = "";

  /** None is Discord's default colour. */
  colour: string | undefined = undefined;

  /** The colour the folder had when it is none of the swatches (another client picked it): kept until a swatch is chosen. */
  own: string | undefined = undefined;
}
const host = new Host();
let currentKnown: RailEntry[] | undefined;

/** The list before the last change, while the line offers it. */
let undo: RailEntry[] | undefined;

/** What this plugin wrote and has not yet heard back as a change. */
let expect: RailEntry[][] = [];

/** Which drawing of the line the six-second timer belongs to. */
let shown = 0;
let currentDraft: Draft | undefined;

function read() {
  const r = folders().call();
  if (hasField(r, "ok")) {
    return foldersRead(r);
  } else {
    return;
  }
}

function write(list: RailEntry[], tag: string) {
  expect.push(clone(list));
  truncate(expect, 4);
  const answer = arrange(list).ask(host, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}

function handleReply(tag: string, answer: Answer) {
  if (!!(answer !== "unsupported" && "ok" in answer)) return;
  expect = [];
  uiLib.toast(tag === "undo" ? "Couldn't put your server list back" : "Couldn't change the server list");
}

function banner() {
  return uiLib.tree([
    uiLib.row([
      uiLib.icon_text("folder", "Your server list changed."),
      uiLib.at_end(uiLib.small(uiLib.ghost("undo", "Undo"))),
      uiLib.small(uiLib.ghost("dismiss", "Dismiss")),
    ]),
  ]);
}

/** Draws the line over the conversation for six seconds (a later drawing restarts the time; the earlier timer is ignored). */
function showUndo() {
  shown = wrappingAdd(shown, 1);
  uiLib.set_slot("banner", banner());
  post("timers.after", {
    interval_ms: UNDO_MS,
    tag: `undo_gone.${shown}`,
  });
}

/** The list changed here or on another client. */
function changed(list: RailEntry[]) {
  const at = expect.findIndex((expected) => equal(expected, list));
  if (at >= 0) {
    expect.splice(0, at + 1);
    currentKnown = list;
    return;
  }
  const known = currentKnown;
  currentKnown = clone(list);
  if (known == null) return;
  if (equal(known, list)) return;
  if (!sameServers(known, list)) {
    dropUndo();
    return;
  }
  if (host.boolean("undo")) {
    if (undo == null) {
      undo = clone(known);
    }
    showUndo();
  }
  const colour = host.boolean("colour_new") ? ownColour(host.string("new_colour")) : undefined;
  if (colour != null) {
    const fresh = newPlainFolders(known, list);
    if (fresh.length !== 0) {
      const coloured = read();
      if (coloured == null) return;
      const current = clone(coloured);
      for (const { folder } of coloured) {
        if (folder?.id != null && folder.colour == null && fresh.includes(folder.id)) {
          folder.colour = sentColour(colour);
        }
      }
      if (!equal(coloured, current)) {
        write(coloured, "colour");
      }
    }
  }
}

function dropUndo() {
  if (take(undo, (v) => (undo = undefined)) != null) {
    uiLib.clear_slot("banner");
  }
}

function undoNow() {
  const previous = undo;
  undo = undefined;
  if (previous == null) return;
  const list = previous;
  uiLib.clear_slot("banner");
  const snapshot = read();
  if (snapshot == null) {
    uiLib.toast("Couldn't put your server list back");
    return;
  }
  const now = snapshot;
  if (!sameServers(now, list)) {
    uiLib.toast("Couldn't undo: a server was joined or left since");
    return;
  }
  const remembered = equal(currentKnown, now) || contains(expect, now);
  if (!remembered) {
    uiLib.toast("Couldn't undo: your server list changed again");
    return;
  }
  write(list, "undo");
}

function openSettings(target: string) {
  const folderOfTarget = foldersFolderOfTarget(target);
  if (folderOfTarget == null) return;
  const id = folderOfTarget;
  const list = read();
  if (list == null) return;
  currentKnown = clone(list);
  const match = find(list, id)?.folder;
  if (match == null) return;
  const folder = match;
  const colour = andThen(folder.colour, ownColour);
  const own = filterValue(clone(colour), (c) => swatchOf(c) == null);
  currentDraft = Object.assign(new Draft(), {
    folder: id,
    name: folder.name ?? "",
    colour: filterValue(colour, (c) => !equal(c, COLOURS[0][0])),
    own,
  });
  show();
}

function show() {
  const nextDraft = currentDraft;
  if (nextDraft != null) {
    uiLib.dialog(dialog(nextDraft));
  }
}

function widget(id: string, value: string) {
  const nextDraft = currentDraft;
  if (nextDraft == null) return;
  if (id === "name") {
    nextDraft.name = value;
  } else if (id === "cancel") {
    currentDraft = undefined;
    uiLib.clear_slot("dialog");
  } else if (id === "save") {
    save();
  } else {
    const index = filterValue(
      andThen(stripPrefix(id, "c."), (n) => success(parseInteger(n))),
      (n) => n < COLOURS.length,
    );
    if (index != null) {
      nextDraft.colour = index > 0 ? COLOURS[index][0] : undefined;
      nextDraft.own = undefined;
      show();
    }
  }
}

function save() {
  const previous = currentDraft;
  currentDraft = undefined;
  if (previous == null) return;
  const draft = previous;
  uiLib.clear_slot("dialog");
  const list = read();
  if (list == null) return;
  const colour = clone(draft.colour) ?? clone(draft.own);
  const entries = withSettings(list, draft.folder, draft.name, colour);
  if (entries != null) {
    write(entries, "settings");
  }
}

function handleTimer(tag: string) {
  if (andThen(stripPrefix(tag, "undo_gone."), (n) => success(parseInteger(n))) === shown) {
    dropUndo();
  }
}

function handleResults(ctx: Batch) {
  for (const [tag, answer] of host.absorb(ctx).replies) {
    handleReply(tag, answer);
  }
}

function handleEvent(event: Event) {
  const list = event.kind === "folders_change" ? foldersChanged(event.payload) : undefined;
  if (list != null) {
    changed(list);
  }
}

register({
  activate() {
    host.load(manifest);
    currentKnown = read();
  },
  input(input: Input) {
    if (input.kind === "menu" && input.action === "settings") {
      const target = input.target;
      openSettings(target);
    } else if (input.kind === "widget" && input.slot === "banner" && input.id === "undo") {
      undoNow();
    } else if (input.kind === "widget" && input.slot === "banner" && input.id === "dismiss") {
      dropUndo();
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const value = input.value;
      widget(id, value);
    } else if (input.kind === "dismissed" && input.slot === "banner") {
      undo = undefined;
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      currentDraft = undefined;
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
