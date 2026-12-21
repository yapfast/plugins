import { type RailEntry, register, type Answer } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_str as asString,
  clone,
  contains,
  filter as filterValue,
  get as getField,
  has as hasField,
  is_empty as isEmpty,
  is_some_and as matchesValue,
  len as lengthOf,
  strip_prefix as stripPrefix,
  to_string as toString,
} from "../../kit/helpers";
import {
  folder_of_target as folderOfTarget,
  servers as foldersServers,
  read,
  folders as foldersFolders,
} from "../../kit/folders";
import { formSections } from "../../kit/form";
import { Host, getStored, putStored } from "../../kit/host";
import { MemberBadge } from "../../kit/look";
import { clear, PlaceMark } from "../../kit/rail";
import { server_id as serverId } from "../../kit/text";
import * as ui from "../../kit/ui";
export const SERVERS = "servers";
export const BUTTON = "hidden";
export const SECTIONS = [["The button and the notes", ["show_indicator", "tell_me"]]];

/** A menu target's server: a bare guild, or `discord:<guild>`. */
export function serverOf(target: string) {
  return serverId(target.trim());
}

/** A menu target's folder: `discord-folder:<id>`, or the bare id. */
export function folderOf(target: string) {
  return folderOfTarget(target) ?? target.trim();
}

/** Adds or takes out one id; whether the list changed. */
export function setIn(list: string[], id: string, on: boolean) {
  const index = list.indexOf(id);
  if (on === index >= 0) return false;
  if (on) list.push(id);
  else list.splice(index, 1);
  return true;
}

/** The servers the rail loses: hidden themselves, or in a hidden folder. Servers the account left are not counted. */
export function hiddenCount(servers: Server[], hidden: string[], hiddenFolders: string[], rail: RailEntry[]) {
  const inHiddenFolder = (id: string) =>
    rail.some(
      (e) => e.servers?.includes(id) && matchesValue(e.folder?.id, (f) => contains(hiddenFolders, f)),
    );
  return servers.filter((s) => hidden.includes(s.id) || inHiddenFolder(s.id)).length;
}

/** What the page and the dialog list: hidden folders first, then the servers hidden on their own, each in the rail's order. Ones the account has left are left out. */
export function rows(servers: Server[], hidden: string[], hiddenFolders: string[], rail: RailEntry[]) {
  const out = [];
  for (const entry of rail) {
    const nextFolder = entry.folder;
    if (nextFolder == null) continue;
    const id = filterValue(nextFolder.id, (id) => contains(hiddenFolders, id));
    if (id == null) continue;
    const name = (nextFolder.name || undefined) ?? "Folder";
    out.push({
      variant: "Folder" as const,
      ...{
        id,
        name,
        servers: lengthOf(entry.servers),
      },
    });
  }
  const order = rail.length === 0 ? servers.map((s) => s.id) : foldersServers(rail);
  const listed = servers.filter((s) => hidden.includes(s.id));
  const positions = new Map<string, number>();
  for (const [i, id] of order.entries()) if (!positions.has(id)) positions.set(id, i);
  listed.sort((a, b) => (positions.get(a.id) ?? Infinity) - (positions.get(b.id) ?? Infinity));
  for (const server of listed) {
    out.push({
      variant: "Server" as const,
      ...{
        id: server.id,
        name: server.name,
        icon: server.icon,
      },
    });
  }
  return out;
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

/** `1 server`, `3 servers`. */
export function count(n: number) {
  if (n === 1) return "1 server";
  return `${n} servers`;
}

type Server = {
  id: string;
  name: string;
  icon: string;
};

const host = new Host();
let currentServers: Server[] = [];
let hiddenServers: string[] = [];
let currentHiddenFolders: string[] = [];
/** The tiles marked now, to take back the ones shown again. */
let marked: [string, string][] = [];
let pageOpen = false;
let dialogOpen = false;

function serverRail() {
  return read(foldersFolders().call()) ?? [];
}

function load() {
  hiddenServers = getStored(host, "hidden_servers") ?? [];
  currentHiddenFolders = getStored(host, "hidden_folders") ?? [];
}

function save() {
  const [servers, folders] = [clone(hiddenServers), clone(currentHiddenFolders)];
  putStored(host, "hidden_servers", servers);
  putStored(host, "hidden_folders", folders);
}

function askServers() {
  const answer = host.ask("servers.list", {}, SERVERS);
  if (answer != null) {
    listedPeople(answer);
  }
}

function listedPeople(answer: Answer) {
  const list = serversOf(answer);
  if (list != null) {
    currentServers = list;
    apply();
    redraw();
  }
}
/** Puts the marks on the rail: every hidden server and folder, and the button's count; takes back the ones that are shown again. */
function apply() {
  const wanted: [string, string][] = [];
  for (const id of hiddenServers) wanted.push(["Server", id]);
  for (const id of currentHiddenFolders) wanted.push(["Folder", id]);
  for (const [spot, id] of marked) {
    if (!wanted.some(([kind, key]) => kind === spot && key === id)) {
      clear(spot, id).done();
    }
  }
  for (const [spot, id] of wanted) {
    if (spot === "Folder") {
      PlaceMark.folder(id).withHidden(true).send();
    } else {
      PlaceMark.server(id).withHidden(true).send();
    }
  }
  marked = wanted;
  const n = hiddenCount(currentServers, hiddenServers, currentHiddenFolders, serverRail());
  if (n > 0 && host.boolean("show_indicator")) {
    PlaceMark.rail_item(BUTTON)
      .badge(MemberBadge.create(toString(n), "accent"))
      .withTooltip(`${count(n)} hidden`)
      .send();
  } else {
    PlaceMark.rail_item(BUTTON).withHidden(true).send();
  }
}

function nameOf(id: string) {
  return (currentServers.find((s) => s.id === id)?.name || undefined) ?? "The server";
}
/** Whether `id` is the server of the open conversation: Yapfast keeps that tile on the rail. */
function isOpen(id: string) {
  const reply = host.ask("rooms.selected", {}, "selected");
  if (reply != null && hasField(reply, "ok")) {
    const room = reply.ok;
    return matchesValue(asString(getField(room, "server")), (server) => serverId(server) === id);
  } else {
    return false;
  }
}

function say(words: string) {
  if (host.boolean("tell_me")) {
    ui.toast_icon(words, "eye-off");
  }
}

function hideServer(target: string) {
  const id = serverOf(target);
  if (id.length === 0 || !setIn(hiddenServers, id, true)) return;
  save();
  apply();
  redraw();
  const name = nameOf(id);
  const words = isOpen(id)
    ? `${name} is hidden. It leaves the rail when you open another server; Hidden servers, at the foot of the rail, brings it back.`
    : `${name} is hidden. Hidden servers, at the foot of the rail, brings it back.`;
  say(words);
}

function hideFolder(target: string) {
  const id = folderOf(target);
  if (isEmpty(id) || !setIn(currentHiddenFolders, id, true)) return;
  save();
  apply();
  redraw();
  say("The folder and its servers are hidden. Hidden servers, at the foot of the rail, brings them back.");
}

function show(id: string, folder: boolean) {
  const changed = folder ? setIn(currentHiddenFolders, id, false) : setIn(hiddenServers, id, false);
  if (changed) {
    save();
    apply();
    redraw();
  }
}

function showAll() {
  if (hiddenServers.length === 0 && currentHiddenFolders.length === 0) return;
  hiddenServers = [];
  currentHiddenFolders = [];
  save();
  apply();
  redraw();
  say("Every server and folder is back on the rail.");
}
/** What is hidden, as rows with a Show button each. */
function hiddenRows() {
  const shown = rows(currentServers, hiddenServers, currentHiddenFolders, serverRail());
  if (isEmpty(shown))
    return [
      ui.row([
        ui.empty_state(
          "eye",
          "Nothing is hidden",
          "Right-click a server or folder on the rail and choose Hide.",
        ),
      ]),
    ];
  return shown.map((item) => {
    if (item?.variant === "Folder") {
      const id = item.id;
      const name = item.name;
      const servers = item.servers;
      return ui.row([
        ui.list_row("", name, `Folder, ${count(servers)}`, false, [
          ui.small(ui.secondary(`f.${id}`, "Show")),
        ]),
      ]);
    } else {
      const id = item.id;
      const name = item.name;
      const icon = item.icon;
      return ui.row([ui.list_row(icon, name, "", false, [ui.small(ui.secondary(`s.${id}`, "Show"))])]);
    }
  });
}

function page() {
  const nextRows = [
    ui.row([
      ui.muted(
        "Servers and folders you hide leave the rail. Yapfast keeps the server you have open and the one your call is in on it.",
      ),
    ]),
  ];
  nextRows.push(ui.row([ui.caption("Hidden")]));
  nextRows.push(...hiddenRows());
  nextRows.push(
    ui.row([
      ui.setting_with("Show everything again", "Takes every server and folder off the hidden list.", [
        ui.danger("show_all", "Show all"),
      ]),
    ]),
  );
  nextRows.push(...formSections(SECTIONS));
  ui.set_slot("settings.page", ui.tree(nextRows));
}

function dialog() {
  const nextRows = [ui.row([ui.title("Hidden servers")])];
  nextRows.push(...hiddenRows());
  nextRows.push(ui.dialog_buttons(["show_all", "Show all"], ["close", "Done"], "primary"));
  return ui.tree(nextRows);
}

function redraw() {
  if (pageOpen) {
    page();
  }
  if (dialogOpen) {
    ui.dialog(dialog());
  }
}
/** A press on a row's Show or on Show all, from the page or the dialog. */
function pressed(id: string) {
  const server = stripPrefix(id, "s.");
  if (server != null) {
    show(server, false);
  } else {
    const folder = stripPrefix(id, "f.");
    if (folder != null) {
      show(folder, true);
    } else if (id === "show_all") {
      showAll();
    }
  }
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
    load();
    apply();
    page();
    askServers();
  },
  input(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      if (action === "hide_server") {
        hideServer(target);
      } else if (action === "hide_folder") {
        hideFolder(target);
      } else if (action === "hidden") {
        dialogOpen = true;
        askServers();
        ui.dialog(dialog());
      }
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      if (id === "#opened") {
        pageOpen = true;
        askServers();
        page();
      } else {
        pressed(id);
      }
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      if (id === "close") {
        dialogOpen = false;
        ui.clear_slot("dialog");
      } else {
        pressed(id);
      }
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      dialogOpen = false;
    }
  },
  event(batch) {
    if (!batch.results.length) return;
    const answers = host.absorb(batch);
    for (const [tag, answer] of answers.replies) {
      if (tag === SERVERS) {
        listedPeople(answer);
      }
    }
    if (answers.touched()) {
      apply();
      page();
    }
  },
});
