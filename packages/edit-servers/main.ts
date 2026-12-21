import { register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  clone,
  contains,
  filter as filterValue,
  get as getField,
  insert,
  is_empty as isEmpty,
  is_some_and as matchesValue,
  map as mapValue,
  records,
  remove as removeItem,
  split as splitText,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, getStored, putStored } from "../../kit/host";
import { own_colour as ownColour } from "../../kit/look";
import { PlaceMark, clear } from "../../kit/rail";
import { server_id as serverId } from "../../kit/text";
import * as ui from "../../kit/ui";
export const SERVERS = "servers";
export const SECTIONS = [["Server list", ["guild_list", "add_original_tooltip"]]];
export const CDN = ["cdn.discordapp.com", "media.discordapp.net"];

/** Whether `icon` is a picture on Discord's CDN, the only kind the rail loads. */
export function cdnPicture(icon: string) {
  const nextIcon = icon.trim();
  return (
    nextIcon.length <= 512 &&
    matchesValue(
      andThen(stripPrefix(nextIcon, "https://"), (rest) => splitText(rest, ["/", "?", "#"]).next()),
      (host) => CDN.some((cdn) => host.toLowerCase() === cdn.toLowerCase()),
    )
  );
}

/** A menu target's server: a bare guild, or `discord:<guild>`. */
export function serverOf(target: string) {
  return serverId(target.trim());
}

export function serversOf(answer: Answer) {
  if (answer === "unsupported" || !("ok" in answer) || !Array.isArray(answer.ok)) return;
  const servers: Server[] = [];
  for (const server of answer.ok) {
    if (!server || typeof server !== "object" || Array.isArray(server) || typeof server.id !== "string")
      continue;
    servers.push({
      id: server.id,
      name: typeof server.name === "string" ? server.name : "",
      icon: typeof server.icon === "string" ? server.icon : "",
    });
  }
  return servers;
}

/** Yapfast's tabs cell (the kit has no builder for it). */
export function tabs(id: string, pages: [string, unknown[]][]) {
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

export class Edit {
  name = "";
  icon = "";
  colour = "";
  withName() {
    const name = this.name.trim();
    return name.length !== 0 ? ui.clip(name, PlaceMark.NAME_CHARS) : undefined;
  }
  withIcon() {
    return cdnPicture(this.icon) ? this.icon.trim() : undefined;
  }
  withColour() {
    return ownColour(this.colour);
  }

  /** Whether it changes anything the rail can show. */
  isEmpty() {
    return this.withName() == null && this.withIcon() == null && this.withColour() == null;
  }

  /** The mark for `id`, with the original name as a tooltip line when asked. */
  mark(id: string, original: string | undefined, tooltip: boolean) {
    let mark = PlaceMark.server(id);
    const name = this.withName();
    if (name != null) {
      if (tooltip) {
        const entry = filterValue(original, (original7) => original7.length !== 0 && original7 !== name);
        if (entry != null) {
          const nextOriginal = entry;
          mark = mark.withTooltip(`Originally ${nextOriginal}`);
        }
      }
      mark = mark.withName(name);
    }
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

  /** What the edit changes, for its row on the page. */
  summary() {
    const parts = [];
    const name = this.withName();
    if (name != null) {
      parts.push(`Name ${ui.clip(name, 32)}`);
    }
    if (this.withIcon() != null) {
      parts.push("icon");
    }
    const colour = this.withColour();
    if (colour != null) {
      parts.push(colour);
    }
    return parts.join(" \u{b7} ");
  }
}

type Server = {
  id: string;
  name: string;
  icon: string;
};

const host = new Host();
let servers: Server[] = [];
/** Whom the open dialog edits, and what it holds so far. */
let currentEditing: [string, Edit] | undefined;
/** Whether the dialog asks to reset every server. */
let confirming = false;
/** The tiles marked now, to take back the ones no longer changed. */
let marked: string[] = [];
/** The server picked on the page, to edit. */
let currentPicked = "";
let pageOpen = false;

function editsById(): Record<string, Edit> {
  return records(getStored(host, "edits"), Edit);
}

function save(edits: Record<string, Edit>) {
  putStored(host, "edits", edits);
}

function findServer(id: string) {
  return servers.find((server) => server.id === id);
}

function nameOf(id: string) {
  return (findServer(id)?.name || undefined) ?? "The server";
}

function askServers() {
  const answer = host.ask("servers.list", {}, SERVERS);
  if (answer != null) {
    listed(answer);
  }
}

function listed(answer: Answer) {
  const list = serversOf(answer);
  if (list != null) {
    servers = list;
    apply();
    redraw();
  }
}
/** Puts the marks on the rail: one per changed server; takes back the ones that are no longer changed (or all, with the Server list switch off). */
function apply() {
  const edits = host.boolean("guild_list") ? editsById() : Object.create(null);
  const tooltip = host.boolean("add_original_tooltip");
  const wanted = Object.entries(edits)
    .filter((item) => {
      const edit = item[1];
      return !isEmpty(edit);
    })
    .map((item) => {
      const id = item[0];
      return id;
    });
  for (const id of marked) {
    if (!contains(wanted, id)) {
      clear("Server", id).done();
    }
  }
  for (const id of wanted) {
    const original = findServer(id)?.name;
    edits[id].mark(id, original, tooltip).send();
  }
  marked = wanted;
}

function labelOf(server: Server) {
  if (servers.filter((other) => other.name === server.name).length > 1)
    return `${server.name} · ${server.id}`;
  return server.name;
}

function pickerOptions() {
  return servers.map((server) => [labelOf(server), server.icon]);
}
/** The plugin's page: the settings, Changed Servers with Edit and Remove on each, a server to edit by name, and Reset all. */
function page() {
  const edits = editsById();
  const rows = [
    ui.row([
      ui.muted(
        "Changes are on this computer only. The new name, icon and tint show on the server's tile on the rail.",
      ),
    ]),
  ];
  rows.push(...formSections(SECTIONS));
  const changed = Object.entries(edits).filter(([, edit]) => !edit.isEmpty());
  const caption = changed.length === 0 ? "Changed Servers" : `Changed Servers · ${changed.length}`;
  rows.push(ui.row([ui.caption(caption)]));
  if (changed.length === 0) {
    rows.push(
      ui.row([
        ui.empty_state(
          "pencil",
          "No server changed yet",
          "Pick one below, or right-click a server and choose Local server settings.",
        ),
      ]),
    );
  }
  for (const [id, edit] of changed) {
    const picture = edit.withIcon() ?? findServer(id)?.icon ?? "";
    const name = (findServer(id)?.name || undefined) ?? `Server ${id}`;
    rows.push(
      ui.row([
        ui.list_row(picture, name, edit.summary(), false, [
          ui.ghost(`open.${id}`, "Edit"),
          ui.ghost(`remove.${id}`, "Remove"),
        ]),
      ]),
    );
  }
  if (servers.length !== 0) {
    const options = pickerOptions();
    const value = mapValue(findServer(currentPicked), (server) => labelOf(server)) ?? "";
    rows.push(ui.row([ui.caption("Edit a server")]));
    rows.push(
      ui.row([ui.picker_with_icons("pick", "Server", options, value), ui.primary("edit_picked", "Edit")]),
    );
  }
  if (changed.length !== 0) {
    rows.push(
      ui.row([
        ui.setting(
          "Reset all",
          "Every changed server goes back to how Discord shows it.",
          ui.small(ui.danger("reset_all", "Reset")),
        ),
      ]),
    );
  }
  ui.set_slot("settings.page", ui.tree(rows));
}
/** EditServers' "Change Server Settings" window: the server's name under the header, a Server tab (name, icon) and a Colour tab, and Save. */
function dialog() {
  const editing = currentEditing;
  if (editing == null) return;
  const [id, edit] = editing;
  const original = nameOf(id);
  const picture = findServer(id)?.icon ?? "";
  const server = ui.group("Server Name", [ui.row([ui.input("name", ui.clip(original, 64), edit.name)])]);
  server.push(
    ...ui.group("Server Icon", [
      ui.row([ui.input("icon", ui.clip(picture, 64), edit.icon)]),
      ui.row([
        ui.muted(
          "A picture on Discord's CDN (cdn.discordapp.com or media.discordapp.net). Yapfast loads no other address on the rail.",
        ),
      ]),
    ]),
  );
  const colour = ui.group("Server Colour", [
    ui.row([ui.color("colour", edit.colour)]),
    ui.row([ui.muted("Tints the server's tile while it sits in an open folder.")]),
  ]);
  const rows = [
    ui.row([ui.title("Local server settings")]),
    ui.row([ui.muted(original)]),
    ui.row([
      tabs("tab", [
        ["Server", server],
        ["Colour", colour],
      ]),
    ]),
    ui.end_buttons([ui.danger("reset", "Reset server"), ui.primary("save", "Save")]),
  ];
  ui.dialog(ui.tree(rows));
}

function open(id: string) {
  if (id.length === 0) return;
  confirming = false;
  const edit = getField(editsById(), id) ?? new Edit();
  currentEditing = [id, edit];
  if (findServer(id) == null) {
    askServers();
  }
  dialog();
}

function remove(id: string) {
  const edits = editsById();
  const had = removeItem(edits, id) != null;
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

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  for (const [tag, answer] of answers.replies) {
    if (tag === SERVERS) {
      listed(answer);
    }
  }
  if (answers.touched()) {
    apply();
    page();
  }
}

function handleEvent(event: Event) {
  if (event.kind === "server_join" || event.kind === "server_remove") {
    askServers();
  }
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
    apply();
    page();
    askServers();
  },
  input(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      const id = serverOf(target);
      if (action === "edit") {
        open(id);
      } else if (action === "reset") {
        if (remove(id)) {
          redraw();
          ui.toast(`Reset ${nameOf(id)}`);
        }
      }
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        pageOpen = true;
        askServers();
        page();
      } else if (id === "pick") {
        currentPicked = servers.find((server) => labelOf(server) === value)?.id ?? "";
      } else if (id === "edit_picked") {
        const picked = currentPicked;
        open(picked);
      } else if (id === "reset_all") {
        currentEditing = undefined;
        confirming = true;
        ui.dialog(
          ui.tree([
            ui.row([ui.title("Reset all")]),
            ui.row([ui.text("Are you sure you want to reset all Servers?")]),
            ui.dialog_buttons(["cancel", "Cancel"], ["reset_all_yes", "Reset"], "danger"),
          ]),
        );
      } else {
        const server = stripPrefix(id, "open.");
        if (server != null) {
          open(server);
        } else {
          const server = stripPrefix(id, "remove.");
          if (server != null) {
            remove(server);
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
        ui.toast("Reset every changed server");
      }
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const value = input.value;
      const editing = currentEditing;
      if (editing == null) return;
      const [server, edit] = editing;
      if (id === "name") {
        edit.name = value;
      } else if (id === "icon") {
        edit.icon = value;
      } else if (id === "colour") {
        const colour = ui.hex_colour(value);
        if (colour != null) {
          edit.colour = colour;
        } else if (value.trim().length === 0) {
          edit.colour = "";
        }
      } else if (id === "save" || id === "reset") {
        const nextEdit = clone(edit);
        const edits = editsById();
        const saved = id === "save" && !isEmpty(nextEdit);
        const droppedIcon = id === "save" && nextEdit.icon.trim() !== "" && nextEdit.withIcon() == null;
        if (saved) {
          insert(edits, server, nextEdit);
        } else {
          removeItem(edits, server);
        }
        save(edits);
        currentEditing = undefined;
        ui.clear_slot("dialog");
        apply();
        page();
        const name = nameOf(server);
        if (droppedIcon)
          ui.toast(`Saved ${name}, but the icon is not a Discord CDN picture, so the rail keeps the old one`);
        else ui.toast(saved ? `Saved ${name}'s Local server settings` : `Reset ${name}`);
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
