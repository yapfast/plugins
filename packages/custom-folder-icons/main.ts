import { register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as foldersLib from "../../kit/folders";
import { formSections } from "../../kit/form";
import { Host, getStored, putStored } from "../../kit/host";
import { own_colour } from "../../kit/look";
import * as railLib from "../../kit/rail";
import * as uiLib from "../../kit/ui";

export const SERVERS = "servers";
export const FOLDERS = "folders";
export const SECTIONS = [["Folder icons", ["show_icons"]]];
export const CDN = ["cdn.discordapp.com", "media.discordapp.net"];

/** Whether `icon` is a picture on Discord's CDN, the only kind the rail loads. */
export function cdnPicture(icon: string) {
  const nextIcon = icon.trim();
  return (
    nextIcon.length <= 512 &&
    h.is_some_and(
      h.and_then(h.strip_prefix(nextIcon, "https://"), (rest) => h.split(rest, ["/", "?", "#"]).next()),
      (host) => CDN.some((cdn) => h.eq_ignore_ascii_case(host, cdn)),
    )
  );
}

/** The folders (with an id) of a rail list. */
export function places(list: any[]) {
  try {
    return h.collect(
      h.filter_map(h.iter(list), (entry) => {
        try {
          const folder = h.requireValue(entry.folder);
          const id = h.requireValue(h.filter(h.clone(folder.id), (id) => !h.is_empty(id)));
          return Object.assign(new Place(), {
            id,
            name: h.filter(h.clone(folder.name), (n) => !h.is_empty(n.trim())),
            servers: h.clone(entry.servers),
          });
        } catch (error) {
          return h.propagate(error);
        }
      }),
    );
  } catch (error) {
    return h.propagate(error);
  }
}

/** Yapfast's tabs cell (the kit has no builder for it). */
export function tabs(id: string, pages: any) {
  const nextPages = h.collect(
    h.map(h.iter(pages), (item) => {
      const [label, rows] = item;
      return {
        label,
        rows,
      };
    }),
  );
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
    return own_colour(this.colour);
  }

  /** Whether it changes anything the rail can show. */
  isEmpty() {
    return this.withIcon() == null && this.withColour() == null;
  }

  mark(id: string) {
    let mark = railLib.PlaceMark.folder(id);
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
    let parts = [];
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

export class Place {
  id = "";
  name: string | undefined = undefined;
  servers: string[] = [];
}

export class CustomFolderIcons {
  host = new Host();
  folders: Place[] = [];

  /** Server id -> name, to name a folder that has none the way Discord does. */
  names: Record<string, string> = Object.create(null);
  editing: [string, Choice] | undefined = undefined;
  confirming = false;
  marked: string[] = [];
  picked = "";
  page_open = false;

  choices() {
    return h.records(getStored(this.host, "choices"), Choice);
  }

  save(choices: Record<string, Choice>) {
    putStored(this.host, "choices", choices);
  }

  place(id: string) {
    return this.folders.find((p) => p.id === id);
  }

  /** A folder's name, or its servers' names as Discord names an unnamed one. */
  nameOf(id: string) {
    const placeResult = this.place(id);
    if (placeResult == null) return `Folder ${id}`;
    const place = placeResult;
    const nextName = place.name;
    if (nextName != null) {
      return h.clone(nextName);
    }
    const names = h.collect(
      h.filter_map(h.iter(place.servers), (s) => h.map(h.get(this.names, s), h.as_str)).take(3),
    );
    if (names.length === 0) return "Folder";
    return uiLib.clip(names.join(", "), 48);
  }

  labelOf(place: Place) {
    const name = this.nameOf(place.id);
    if (h.filter(h.iter(this.folders), (p) => h.equal(this.nameOf(p.id), name)).count() > 1)
      return `${name} · ${place.id}`;
    return name;
  }

  ask() {
    {
      const answer = foldersLib.folders().ask(this.host, FOLDERS);
      if (answer != null) {
        this.listed(answer);
      }
    }
    {
      const answer = this.host.ask("servers.list", {}, SERVERS);
      if (answer != null) {
        this.serversListed(answer);
      }
    }
  }

  listed(answer: Answer) {
    const list = foldersLib.read(answer);
    if (list != null) {
      this.folders = places(list);
      this.redraw();
    }
  }

  serversListed(answer: Answer) {
    try {
      if (h.has(answer, "ok") && Array.isArray(answer.ok)) {
        const list = answer.ok;
        this.names = h.dictionary(
          h.filter_map(h.iter(list), (s) => {
            try {
              return [h.requireValue(h.as_str(h.get(s, "id"))), h.requireValue(h.as_str(h.get(s, "name")))];
            } catch (error) {
              return h.propagate(error);
            }
          }),
        );
        this.redraw();
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** One mark per changed folder; takes back the ones no longer changed (all of them with the switch off). */
  apply() {
    const choices = this.host.boolean("show_icons") ? this.choices() : Object.create(null);
    const wanted = h.collect(
      h.map(
        h.filter(h.iter(choices), (item) => {
          const c = item[1];
          return !h.is_empty(c);
        }),
        (item) => {
          const id = item[0];
          return h.clone(id);
        },
      ),
    );
    for (const item of h.items(h.take(this.marked, (next) => (this.marked = next)))) {
      const id = item;
      if (!h.contains(wanted, id)) {
        railLib.clear("Folder", id).done();
      }
    }
    for (const item of wanted) {
      const id = item;
      choices[id].mark(id).send();
    }
    this.marked = wanted;
  }

  page() {
    const choices = this.choices();
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Changes are on this computer only. The picture shows on the closed folder; the colour is the folder's own on this computer.",
        ),
      ]),
    ];
    rows = h.extended(rows, formSections(SECTIONS));
    const changed = h.collect(
      h.filter(h.iter(choices), (item) => {
        const c = item[1];
        return !h.is_empty(c);
      }),
    );
    const caption = changed.length === 0 ? "Changed Folders" : `Changed Folders · ${changed.length}`;
    rows.push(uiLib.row([uiLib.caption(caption)]));
    if (changed.length === 0) {
      rows.push(
        uiLib.row([
          uiLib.empty_state(
            "folder",
            "No folder changed yet",
            "Pick one below, or right-click a folder and choose Change folder icon.",
          ),
        ]),
      );
    }
    for (const item of changed) {
      const [id, choice] = item;
      rows.push(
        uiLib.row([
          uiLib.list_row(choice.withIcon() ?? "", this.nameOf(id), choice.summary(), false, [
            uiLib.ghost(`open.${id}`, "Edit"),
            uiLib.ghost(`remove.${id}`, "Remove"),
          ]),
        ]),
      );
    }
    if (this.folders.length !== 0) {
      const options = this.folders.map((p) => [
        this.labelOf(p),
        h.and_then(h.get(choices, p.id), (v) => v.withIcon()) ?? "",
      ]);
      const value = h.map(this.place(this.picked), (p) => this.labelOf(p)) ?? "";
      rows.push(uiLib.row([uiLib.caption("Edit a folder")]));
      rows.push(
        uiLib.row([
          uiLib.picker_with_icons("pick", "Folder", options, value),
          uiLib.primary("edit_picked", "Edit"),
        ]),
      );
    }
    if (changed.length !== 0) {
      rows.push(
        uiLib.row([
          uiLib.setting(
            "Reset all",
            "Every changed folder goes back to how Yapfast draws it.",
            uiLib.small(uiLib.danger("reset_all", "Reset")),
          ),
        ]),
      );
    }
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  dialog() {
    const editing = this.editing;
    if (editing == null) return;
    const [id, choice] = editing;
    const icon = uiLib.group("Folder Icon", [
      uiLib.row([uiLib.input("icon", "https://cdn.discordapp.com/...", choice.icon)]),
      uiLib.row([
        uiLib.muted(
          "A picture on Discord's CDN (cdn.discordapp.com or media.discordapp.net). Yapfast loads no other address on the rail.",
        ),
      ]),
    ]);
    const tint = uiLib.group("Folder Colour", [
      uiLib.row([uiLib.color("colour", choice.colour)]),
      uiLib.row([
        uiLib.muted(
          "The folder's colour on this computer: its background while closed, its icon and strip while open.",
        ),
      ]),
    ]);
    const rows = [
      uiLib.row([uiLib.title("Change folder icon")]),
      uiLib.row([uiLib.muted(this.nameOf(id))]),
      uiLib.row([
        tabs("tab", [
          ["Closed", icon],
          ["Colour", tint],
        ]),
      ]),
      uiLib.end_buttons([uiLib.danger("reset", "Unset"), uiLib.primary("save", "Save")]),
    ];
    uiLib.dialog(uiLib.tree(rows));
  }

  open(id: string) {
    if (id.length === 0) return;
    this.confirming = false;
    const choice = h.clone(h.get(this.choices(), id)) ?? new Choice();
    this.editing = [id, choice];
    if (this.place(id) == null) {
      this.ask();
    }
    this.dialog();
  }

  remove(id: string) {
    const choices = this.choices();
    const had = h.remove(choices, id) != null;
    if (had) {
      this.save(choices);
      this.apply();
    }
    return had;
  }

  redraw() {
    if (this.page_open) {
      this.page();
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.apply();
    this.page();
    this.ask();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of answers.replies) {
      const [tag, answer] = item;
      const asStrResult = h.as_str(tag);
      if (asStrResult === FOLDERS) {
        this.listed(answer);
      } else if (asStrResult === SERVERS) {
        this.serversListed(answer);
      }
    }
    if (answers.touched()) {
      this.apply();
      this.page();
    }
  }

  handleEvent(event: Event) {
    let entry;
    let list;
    if (
      event.kind === "folders_change" &&
      ((entry = foldersLib.changed(event.payload)), entry != null) &&
      ((list = entry), true)
    ) {
      this.folders = places(list);
      this.redraw();
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      const folderOfTargetResult = foldersLib.folder_of_target(target);
      if (folderOfTargetResult == null) return;
      const id = folderOfTargetResult;
      if (action === "edit") {
        this.open(id);
      } else if (action === "reset") {
        if (this.remove(id)) {
          this.redraw();
          uiLib.toast(`Reset the icon of ${this.nameOf(id)}`);
        }
      }
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        this.page_open = true;
        this.ask();
        this.page();
      } else if (id === "pick") {
        this.picked =
          h.map(
            this.folders.find((p) => h.equal(this.labelOf(p), value)),
            (p) => h.clone(p.id),
          ) ?? "";
      } else if (id === "edit_picked") {
        const picked = this.picked;
        this.open(picked);
      } else if (id === "reset_all") {
        this.editing = undefined;
        this.confirming = true;
        uiLib.dialog(
          uiLib.tree([
            uiLib.row([uiLib.title("Reset all")]),
            uiLib.row([uiLib.text("Are you sure you want to reset every folder icon?")]),
            uiLib.dialog_buttons(["cancel", "Cancel"], ["reset_all_yes", "Reset"], "danger"),
          ]),
        );
      } else {
        const folder = h.strip_prefix(id, "open.");
        if (folder != null) {
          this.open(folder);
        } else {
          const folder = h.strip_prefix(id, "remove.");
          if (folder != null) {
            this.remove(folder);
            this.page();
          }
        }
      }
    } else if (input.kind === "widget" && input.slot === "dialog" && this.confirming) {
      const id = input.id;
      this.confirming = false;
      uiLib.clear_slot("dialog");
      if (id === "reset_all_yes") {
        this.save(Object.create(null));
        this.apply();
        this.page();
        uiLib.toast("Reset every folder icon");
      }
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const value = input.value;
      const editing = this.editing;
      if (editing == null) return;
      const [folder, choice] = editing;
      if (id === "icon") {
        choice.icon = value;
      } else if (id === "colour") {
        const colour = uiLib.hex_colour(value);
        if (colour != null) {
          choice.colour = colour;
        } else if (value.trim().length === 0) {
          choice.colour = h.clear(choice.colour);
        }
      } else if (id === "save" || id === "reset") {
        const nextChoice = h.clone(choice);
        const choices = this.choices();
        const saved = id === "save" && !h.is_empty(nextChoice);
        const dropped = id === "save" && !h.is_empty(nextChoice.icon.trim()) && nextChoice.withIcon() == null;
        if (saved) {
          h.insert(choices, h.clone(folder), nextChoice);
        } else {
          h.remove(choices, folder);
        }
        this.save(choices);
        this.editing = undefined;
        uiLib.clear_slot("dialog");
        this.apply();
        this.page();
        const name = this.nameOf(folder);
        uiLib.toast(
          (() => {
            if (dropped)
              return `Saved ${name}, but the icon is not a Discord CDN picture, so the rail does not show it`;
            if (saved) return `Saved the icon of ${name}`;
            return `Reset the icon of ${name}`;
          })(),
        );
      }
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      this.editing = undefined;
      this.confirming = false;
    }
  }
}

const plugin = new CustomFolderIcons();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
