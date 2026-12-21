import { register, type Answer, type Batch } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as foldersLib from "../../kit/folders";
import { formSections } from "../../kit/form";
import { Host, getStored, putStored } from "../../kit/host";
import { MemberBadge } from "../../kit/look";
import * as railLib from "../../kit/rail";
import { server_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const SERVERS = "servers";
export const BUTTON = "hidden";
export const SECTIONS = [["The button and the notes", ["show_indicator", "tell_me"]]];

/** A menu target's server: a bare guild, or `discord:<guild>`. */
export function serverOf(target: string) {
  return server_id(target.trim());
}

/** A menu target's folder: `discord-folder:<id>`, or the bare id. */
export function folderOf(target: string) {
  return h.otherwise(foldersLib.folder_of_target(target), () => target.trim());
}

/** Adds or takes out one id; whether the list changed. */
export function setIn(list: string[], id: string, on: boolean) {
  const at = h.position(h.iter(list), (x) => x === id);
  const entry = [on, at] as const;
  if (entry[0] === true && entry[1] == null) {
    list.push(id);
    return true;
  } else if (entry[0] === false && entry[1] != null) {
    const nextAt = entry[1];
    h.remove(list, nextAt);
    return true;
  } else {
    return false;
  }
}

/** The servers the rail loses: hidden themselves, or in a hidden folder. Servers the account left are not counted. */
export function hiddenCount(servers: Server[], hidden: string[], hiddenFolders: string[], rail: any[]) {
  const inHiddenFolder = (id: string) =>
    rail.some(
      (e) =>
        h.any(h.iter(e.servers), (s) => h.equal(s, id)) &&
        h.is_some_and(
          h.and_then(e.folder, (f) => f.id),
          (f) => h.contains(hiddenFolders, f),
        ),
    );
  return h.filter(h.iter(servers), (s) => h.contains(hidden, s.id) || inHiddenFolder(s.id)).count();
}

/** What the page and the dialog list: hidden folders first, then the servers hidden on their own, each in the rail's order. Ones the account has left are left out. */
export function rows(servers: Server[], hidden: string[], hiddenFolders: string[], rail: any[]) {
  let out = [];
  for (const entry of rail) {
    const nextFolder = entry.folder;
    if (nextFolder == null) continue;
    const filterResult = h.filter(nextFolder.id, (id) => h.contains(hiddenFolders, id));
    if (filterResult == null) continue;
    const id = filterResult;
    const name = h.otherwise(
      h.filter(h.clone(nextFolder.name), (n) => !h.is_empty(n)),
      () => "Folder",
    );
    out = h.append(out, {
      variant: "Folder",
      ...{
        id: h.clone(id),
        name,
        servers: h.len(entry.servers),
      },
    });
  }
  const order = rail.length === 0 ? servers.map((s) => s.id) : foldersLib.servers(rail);
  const listed = servers.filter((s) => h.contains(hidden, s.id));
  h.sort_by_key(listed, (s) => h.position(h.iter(order), (id) => h.equal(id, s.id)) ?? h.MAX);
  for (const server of listed) {
    out = h.append(out, {
      variant: "Server",
      ...{
        id: h.clone(server.id),
        name: h.clone(server.name),
        icon: h.clone(server.icon),
      },
    });
  }
  return out;
}

export function serversOf(answer: Answer) {
  try {
    if (!(h.has(answer, "ok") && Array.isArray(answer.ok))) return;
    const list = answer.ok;
    return h.collect(
      h.filter_map(h.iter(list), (s) => {
        try {
          return Object.assign(new Server(), {
            id: h.requireValue(h.as_str(h.get(s, "id"))),
            name: h.as_str(h.get(s, "name")) ?? "",
            icon: h.as_str(h.get(s, "icon")) ?? "",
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

/** `1 server`, `3 servers`. */
export function count(n: number) {
  if (n === 1) return "1 server";
  return `${n} servers`;
}

export class Server {
  id = "";
  name = "";
  icon = "";
}

export class HideServers {
  host = new Host();
  servers: Server[] = [];
  hidden_servers: string[] = [];
  hidden_folders: string[] = [];

  /** The tiles marked now, to take back the ones shown again. */
  marked: [any, string][] = [];
  page_open = false;
  dialog_open = false;

  rail() {
    return foldersLib.read(foldersLib.folders().call()) ?? [];
  }

  load() {
    this.hidden_servers = getStored(this.host, "hidden_servers") ?? [];
    this.hidden_folders = getStored(this.host, "hidden_folders") ?? [];
  }

  save() {
    const entry = [h.clone(this.hidden_servers), h.clone(this.hidden_folders)] as const;
    const [servers, folders] = entry;
    putStored(this.host, "hidden_servers", servers);
    putStored(this.host, "hidden_folders", folders);
  }

  askServers() {
    const answer = this.host.ask("servers.list", {}, SERVERS);
    if (answer != null) {
      this.listed(answer);
    }
  }

  listed(answer: Answer) {
    const list = serversOf(answer);
    if (list != null) {
      this.servers = list;
      this.apply();
      this.redraw();
    }
  }

  /** Puts the marks on the rail: every hidden server and folder, and the button's count; takes back the ones that are shown again. */
  apply() {
    const wanted = h.collect(
      h.chain(
        h.map(h.iter(this.hidden_servers), (id) => ["Server", id]),
        h.map(h.iter(this.hidden_folders), (id) => ["Folder", id]),
      ),
    );
    for (const item of h.items(h.take(this.marked, (next) => (this.marked = next)))) {
      const [spot, id] = item;
      if (!h.contains(wanted, [spot, h.clone(id)])) {
        railLib.clear(spot, id).done();
      }
    }
    for (const item of wanted) {
      const [spot, id] = item;
      if (spot === "Folder") {
        railLib.PlaceMark.folder(id).withHidden(true).send();
      } else {
        railLib.PlaceMark.server(id).withHidden(true).send();
      }
    }
    this.marked = wanted;
    const n = hiddenCount(this.servers, this.hidden_servers, this.hidden_folders, this.rail());
    if (n > 0 && this.host.boolean("show_indicator")) {
      railLib.PlaceMark.rail_item(BUTTON)
        .badge(MemberBadge.create(h.to_string(n), "accent"))
        .withTooltip(`${count(n)} hidden`)
        .send();
    } else {
      railLib.PlaceMark.rail_item(BUTTON).withHidden(true).send();
    }
  }

  nameOf(id: string) {
    return h.otherwise(
      h.filter(
        h.map(
          this.servers.find((s) => s.id === id),
          (s) => h.clone(s.name),
        ),
        (n) => !h.is_empty(n),
      ),
      () => "The server",
    );
  }

  /** Whether `id` is the server of the open conversation: Yapfast keeps that tile on the rail. */
  isOpen(id: string) {
    const askResult = this.host.ask("rooms.selected", {}, "selected");
    if (askResult != null && h.has(askResult, "ok")) {
      const room = askResult.ok;
      return h.is_some_and(h.as_str(h.get(room, "server")), (server) => server_id(server) === id);
    } else {
      return false;
    }
  }

  say(words: string) {
    if (this.host.boolean("tell_me")) {
      uiLib.toast_icon(words, "eye-off");
    }
  }

  hideServer(target: string) {
    const id = serverOf(target);
    if (id.length === 0 || !setIn(this.hidden_servers, id, true)) return;
    this.save();
    this.apply();
    this.redraw();
    const name = this.nameOf(id);
    const words = this.isOpen(id)
      ? `${name} is hidden. It leaves the rail when you open another server; Hidden servers, at the foot of the rail, brings it back.`
      : `${name} is hidden. Hidden servers, at the foot of the rail, brings it back.`;
    this.say(words);
  }

  hideFolder(target: string) {
    const id = folderOf(target);
    if (h.is_empty(id) || !setIn(this.hidden_folders, id, true)) return;
    this.save();
    this.apply();
    this.redraw();
    this.say(
      "The folder and its servers are hidden. Hidden servers, at the foot of the rail, brings them back.",
    );
  }

  show(id: string, folder: boolean) {
    const changed = folder ? setIn(this.hidden_folders, id, false) : setIn(this.hidden_servers, id, false);
    if (changed) {
      this.save();
      this.apply();
      this.redraw();
    }
  }

  showAll() {
    if (this.hidden_servers.length === 0 && this.hidden_folders.length === 0) return;
    this.hidden_servers = h.clear(this.hidden_servers);
    this.hidden_folders = h.clear(this.hidden_folders);
    this.save();
    this.apply();
    this.redraw();
    this.say("Every server and folder is back on the rail.");
  }

  /** What is hidden, as rows with a Show button each. */
  list() {
    const shown = rows(this.servers, this.hidden_servers, this.hidden_folders, this.rail());
    if (h.is_empty(shown))
      return [
        uiLib.row([
          uiLib.empty_state(
            "eye",
            "Nothing is hidden",
            "Right-click a server or folder on the rail and choose Hide.",
          ),
        ]),
      ];
    return h.collect(
      h.map(h.iter(shown), (item) => {
        if (item?.variant === "Folder") {
          const id = item.id;
          const name = item.name;
          const servers = item.servers;
          return uiLib.row([
            uiLib.list_row("", name, `Folder, ${count(servers)}`, false, [
              uiLib.small(uiLib.secondary(`f.${id}`, "Show")),
            ]),
          ]);
        } else if (item?.variant === "Server") {
          const id = item.id;
          const name = item.name;
          const icon = item.icon;
          return uiLib.row([
            uiLib.list_row(icon, name, "", false, [uiLib.small(uiLib.secondary(`s.${id}`, "Show"))]),
          ]);
        }
      }),
    );
  }

  page() {
    let nextRows = [
      uiLib.row([
        uiLib.muted(
          "Servers and folders you hide leave the rail. Yapfast keeps the server you have open and the one your call is in on it.",
        ),
      ]),
    ];
    nextRows.push(uiLib.row([uiLib.caption("Hidden")]));
    nextRows = h.extended(nextRows, this.list());
    nextRows.push(
      uiLib.row([
        uiLib.setting_with("Show everything again", "Takes every server and folder off the hidden list.", [
          uiLib.danger("show_all", "Show all"),
        ]),
      ]),
    );
    nextRows = h.extended(nextRows, formSections(SECTIONS));
    uiLib.set_slot("settings.page", uiLib.tree(nextRows));
  }

  dialog() {
    let nextRows = [uiLib.row([uiLib.title("Hidden servers")])];
    nextRows = h.extended(nextRows, this.list());
    nextRows.push(uiLib.dialog_buttons(["show_all", "Show all"], ["close", "Done"], "primary"));
    return uiLib.tree(nextRows);
  }

  redraw() {
    if (this.page_open) {
      this.page();
    }
    if (this.dialog_open) {
      uiLib.dialog(this.dialog());
    }
  }

  /** A press on a row's Show or on Show all, from the page or the dialog. */
  pressed(id: string) {
    const server = h.strip_prefix(id, "s.");
    if (server != null) {
      this.show(server, false);
    } else {
      const folder = h.strip_prefix(id, "f.");
      if (folder != null) {
        this.show(folder, true);
      } else if (id === "show_all") {
        this.showAll();
      }
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.load();
    this.apply();
    this.page();
    this.askServers();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (h.equal(tag, SERVERS)) {
        this.listed(answer);
      }
    }
    if (answers.touched()) {
      this.apply();
      this.page();
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      if (action === "hide_server") {
        this.hideServer(target);
      } else if (action === "hide_folder") {
        this.hideFolder(target);
      } else if (action === "hidden") {
        this.dialog_open = true;
        this.askServers();
        uiLib.dialog(this.dialog());
      }
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      if (id === "#opened") {
        this.page_open = true;
        this.askServers();
        this.page();
      } else {
        this.pressed(id);
      }
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      if (id === "close") {
        this.dialog_open = false;
        uiLib.clear_slot("dialog");
      } else {
        this.pressed(id);
      }
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      this.dialog_open = false;
    }
  }
}

const plugin = new HideServers();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
