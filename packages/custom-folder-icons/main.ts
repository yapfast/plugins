import { register, type Answer, type Batch, type Event, type RailEntry } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_str as asString,
  clone,
  eq_ignore_ascii_case as eqIgnoreAsciiCase,
  equal,
  filter as filterValue,
  get as getField,
  insert,
  is_some_and as matchesValue,
  records,
  remove as removeEntry,
  split as splitText,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { folder_of_target as folderOfTarget, folders as foldersFolders, read } from "../../kit/folders";
import { formSections } from "../../kit/form";
import { Host, getStored, putStored } from "../../kit/host";
import { own_colour as ownColour } from "../../kit/look";
import { PlaceMark, clear } from "../../kit/rail";
import * as ui from "../../kit/ui";

export const SERVERS = "servers";
export const FOLDERS = "folders";

export const SECTIONS = [["Folder icons", ["show_icons"]]];
export const CDN = ["cdn.discordapp.com", "media.discordapp.net"];

/** Whether `icon` is a picture on Discord's CDN, the only kind the rail loads. */
export function cdnPicture(icon: string) {
  const nextIcon = icon.trim();
  return (
    nextIcon.length <= 512 &&
    matchesValue(
      andThen(stripPrefix(nextIcon, "https://"), (rest) => splitText(rest, ["/", "?", "#"]).next()),
      (host) => CDN.some((cdn) => eqIgnoreAsciiCase(host, cdn)),
    )
  );
}

/** The folders (with an id) of a rail list. */
export function places(list: RailEntry[]) {
  return list
    .map((entry) => {
      const folder = entry.folder;
      if (folder == null) return;
      const id = folder.id || undefined;
      if (id == null) return;
      return {
        id,
        name: filterValue(folder.name, (n) => !!n.trim()?.length),
        servers: entry.servers,
      };
    })
    .filter((value) => value != null);
}

/** Yapfast's tabs cell (the kit has no builder for it). */
export function tabs(id: string, pages: [string, object[]][]) {
  const nextPages = pages.map(([label, rows]) => ({
    label,
    rows,
  }));
  return {
    kind: "tabs",
    id,
    tabs: nextPages,
  };
}

export class Choice {
  /** The picture of the closed folder. */
  icon = "";
  colour = "";
  withIcon() {
    return cdnPicture(this.icon) ? this.icon.trim() : undefined;
  }
  withColour() {
    return ownColour(this.colour);
  }

  /** Whether it changes anything the rail can show. */
  isEmpty() {
    return this.withIcon() == null && this.withColour() == null;
  }
  mark(id: string) {
    let mark = PlaceMark.folder(id);
    const icon = this.withIcon();
    if (icon != null) {
      mark = mark.withIcon(icon);
    }
    const colour = this.withColour();
    if (colour != null) {
      mark = mark.withColour(colour);
    }
    return mark;
  }
  summary() {
    const parts = [];
    if (this.withIcon() != null) {
      parts.push("Picture");
    }
    const colour = this.withColour();
    if (colour != null) {
      parts.push(`Colour ${colour}`);
    }
    return parts.join(" \u{b7} ");
  }
}

export type Place = {
  id: string;
  name: string | undefined;
  servers: string[];
};

const currentHost = new Host();
let folders: Place[] = [];
/** Server id -> name, to name a folder that has none the way Discord does. */
let currentNames: Record<string, string> = Object.create(null);
let currentEditing: [string, Choice] | undefined;
let confirming = false;
let marked: string[] = [];
let currentPicked = "";
let pageOpen = false;

function loadChoices(): Record<string, Choice> {
  return records(getStored(currentHost, "choices"), Choice);
}

function save(choices: Record<string, Choice>) {
  putStored(currentHost, "choices", choices);
}

function findPlace(id: string) {
  return folders.find((p) => p.id === id);
}
/** A folder's name, or its servers' names as Discord names an unnamed one. */
function nameOf(id: string) {
  const place = findPlace(id);
  if (place == null) return `Folder ${id}`;
  const nextName = place.name;
  if (nextName != null) {
    return nextName;
  }
  const names = place.servers
    .map((server) => currentNames[server])
    .filter((name) => name != null)
    .slice(0, 3);
  if (names.length === 0) return "Folder";
  return ui.clip(names.join(", "), 48);
}

function labelOf(place: Place) {
  const name = nameOf(place.id);
  if (folders.filter((p) => equal(nameOf(p.id), name)).length > 1) return `${name} · ${place.id}`;
  return name;
}

function ask() {
  {
    const answer = foldersFolders().ask(currentHost, FOLDERS);
    if (answer != null) {
      listed(answer);
    }
  }
  {
    const answer = currentHost.ask("servers.list", {}, SERVERS);
    if (answer != null) {
      serversListed(answer);
    }
  }
}

function listed(answer: Answer) {
  const list = read(answer);
  if (list != null) {
    folders = places(list);
    redraw();
  }
}

function serversListed(answer: Answer) {
  if (answer !== "unsupported" && "ok" in answer && Array.isArray(answer.ok)) {
    const list = answer.ok;
    currentNames = Object.fromEntries(
      list
        .map((s) => {
          const id = asString(getField(s, "id"));
          if (id == null) return;
          const name = asString(getField(s, "name"));
          if (name == null) return;
          return [id, name];
        })
        .filter((value) => value != null),
    );
    redraw();
  }
}
/** One mark per changed folder; takes back the ones no longer changed (all of them with the switch off). */
function apply() {
  const choices = currentHost.boolean("show_icons") ? loadChoices() : Object.create(null);
  const wanted = Object.keys(choices).filter((id) => !choices[id].isEmpty());
  for (const id of marked) {
    if (!wanted.includes(id)) {
      clear("Folder", id).done();
    }
  }
  for (const id of wanted) {
    choices[id].mark(id).send();
  }
  marked = wanted;
}

function page() {
  const choices = loadChoices();
  const rows = [
    ui.row([
      ui.muted(
        "Changes are on this computer only. The picture shows on the closed folder; the colour is the folder's own on this computer.",
      ),
    ]),
  ];
  rows.push(...formSections(SECTIONS));
  const changed = Object.entries(choices).filter(([, choice]) => !choice.isEmpty());
  const caption = changed.length === 0 ? "Changed Folders" : `Changed Folders · ${changed.length}`;
  rows.push(ui.row([ui.caption(caption)]));
  if (changed.length === 0) {
    rows.push(
      ui.row([
        ui.empty_state(
          "folder",
          "No folder changed yet",
          "Pick one below, or right-click a folder and choose Change folder icon.",
        ),
      ]),
    );
  }
  for (const [id, choice] of changed) {
    rows.push(
      ui.row([
        ui.list_row(choice.withIcon() ?? "", nameOf(id), choice.summary(), false, [
          ui.ghost(`open.${id}`, "Edit"),
          ui.ghost(`remove.${id}`, "Remove"),
        ]),
      ]),
    );
  }
  if (folders.length !== 0) {
    const options = folders.map((p) => [
      labelOf(p),
      andThen(getField(choices, p.id), (v) => v.withIcon()) ?? "",
    ]);
    const value = andThen(findPlace(currentPicked), labelOf) ?? "";
    rows.push(ui.row([ui.caption("Edit a folder")]));
    rows.push(
      ui.row([ui.picker_with_icons("pick", "Folder", options, value), ui.primary("edit_picked", "Edit")]),
    );
  }
  if (changed.length !== 0) {
    rows.push(
      ui.row([
        ui.setting(
          "Reset all",
          "Every changed folder goes back to how Yapfast draws it.",
          ui.small(ui.danger("reset_all", "Reset")),
        ),
      ]),
    );
  }
  ui.set_slot("settings.page", ui.tree(rows));
}

function dialog() {
  const editing = currentEditing;
  if (editing == null) return;
  const [id, choice] = editing;
  const icon = ui.group("Folder Icon", [
    ui.row([ui.input("icon", "https://cdn.discordapp.com/...", choice.icon)]),
    ui.row([
      ui.muted(
        "A picture on Discord's CDN (cdn.discordapp.com or media.discordapp.net). Yapfast loads no other address on the rail.",
      ),
    ]),
  ]);
  const tint = ui.group("Folder Colour", [
    ui.row([ui.color("colour", choice.colour)]),
    ui.row([
      ui.muted(
        "The folder's colour on this computer: its background while closed, its icon and strip while open.",
      ),
    ]),
  ]);
  const rows = [
    ui.row([ui.title("Change folder icon")]),
    ui.row([ui.muted(nameOf(id))]),
    ui.row([
      tabs("tab", [
        ["Closed", icon],
        ["Colour", tint],
      ]),
    ]),
    ui.end_buttons([ui.danger("reset", "Unset"), ui.primary("save", "Save")]),
  ];
  ui.dialog(ui.tree(rows));
}

function open(id: string) {
  if (id.length === 0) return;
  confirming = false;
  const choice = getField(loadChoices(), id) ?? new Choice();
  currentEditing = [id, choice];
  if (findPlace(id) == null) {
    ask();
  }
  dialog();
}

function remove(id: string) {
  const choices = loadChoices();
  const had = removeEntry(choices, id) != null;
  if (had) {
    save(choices);
    apply();
  }
  return had;
}

function redraw() {
  if (pageOpen) {
    page();
  }
}

function handleResults(batch: Batch) {
  const answers = currentHost.absorb(batch);
  for (const [tag, answer] of answers.replies) {
    const text = asString(tag);
    if (text === FOLDERS) {
      listed(answer);
    } else if (text === SERVERS) {
      serversListed(answer);
    }
  }
  if (answers.touched()) {
    apply();
    page();
  }
}

function handleEvent(event: Event) {
  if (event.kind === "folders_change" && "entries" in event.payload) {
    folders = places(event.payload.entries);
    redraw();
  }
}

register({
  activate() {
    currentHost.load(manifest);
    currentHost.read_all();
    apply();
    page();
    ask();
  },
  input(input: Input) {
    if (input.kind === "menu") {
      const { action, target } = input;
      const id = folderOfTarget(target);
      if (id == null) return;
      if (action === "edit") {
        open(id);
      } else if (action === "reset") {
        if (remove(id)) {
          redraw();
          ui.toast(`Reset the icon of ${nameOf(id)}`);
        }
      }
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const { id, value } = input;
      if (id === "#opened") {
        pageOpen = true;
        ask();
        page();
      } else if (id === "pick") {
        currentPicked = folders.find((p) => labelOf(p) === value)?.id ?? "";
      } else if (id === "edit_picked") {
        const picked = currentPicked;
        open(picked);
      } else if (id === "reset_all") {
        currentEditing = undefined;
        confirming = true;
        ui.dialog(
          ui.tree([
            ui.row([ui.title("Reset all")]),
            ui.row([ui.text("Are you sure you want to reset every folder icon?")]),
            ui.dialog_buttons(["cancel", "Cancel"], ["reset_all_yes", "Reset"], "danger"),
          ]),
        );
      } else {
        const folder = stripPrefix(id, "open.");
        if (folder != null) {
          open(folder);
        } else {
          const folder = stripPrefix(id, "remove.");
          if (folder != null) {
            remove(folder);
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
        ui.toast("Reset every folder icon");
      }
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const { id, value } = input;
      const editing = currentEditing;
      if (editing == null) return;
      const [folder, choice] = editing;
      if (id === "icon") {
        choice.icon = value;
      } else if (id === "colour") {
        const colour = ui.hex_colour(value);
        if (colour != null) {
          choice.colour = colour;
        } else if (value.trim().length === 0) {
          choice.colour = "";
        }
      } else if (id === "save" || id === "reset") {
        const nextChoice = clone(choice);
        const choices = loadChoices();
        const saved = id === "save" && !nextChoice.isEmpty();
        const dropped = id === "save" && !!nextChoice.icon.trim()?.length && nextChoice.withIcon() == null;
        if (saved) {
          insert(choices, folder, nextChoice);
        } else {
          removeEntry(choices, folder);
        }
        save(choices);
        currentEditing = undefined;
        ui.clear_slot("dialog");
        apply();
        page();
        const name = nameOf(folder);
        const message = dropped
          ? `Saved ${name}, but the icon is not a Discord CDN picture, so the rail does not show it`
          : saved
            ? `Saved the icon of ${name}`
            : `Reset the icon of ${name}`;
        ui.toast(message);
      }
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      currentEditing = undefined;
      confirming = false;
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
