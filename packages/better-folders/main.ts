import { register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as foldersLib from "../../kit/folders";
import { Host } from "../../kit/host";
import * as uiLib from "../../kit/ui";

/** The folders and their open state, read from a `servers.folders` answer or a `folders_change` payload. */
export function readFolders(entries: any[]) {
  let folders = [];
  const open: string[] = [];
  for (const entry of entries) {
    const nextFolder = entry.folder;
    if (nextFolder == null) continue;
    const cloneResult = h.clone(nextFolder.id);
    if (cloneResult == null) continue;
    const id = cloneResult;
    if (nextFolder.open === true) {
      h.insert(open, h.clone(id));
    }
    folders = h.append(
      folders,
      Object.assign(new FolderInfo(), {
        id,
        name: h.clone(nextFolder.name),
        servers: h.clone(entry.servers),
      }),
    );
  }
  return [folders, open];
}

export class FolderInfo {
  id = "";
  name: string | undefined = undefined;
  servers: string[] = [];
}

export class BetterFolders {
  host = new Host();

  /** The rail's folders in order, and which are open. */
  folders: FolderInfo[] = [];
  open: string[] = [];

  /** The folders whose tile carries this plugin's count badge. */
  badged: string[] = [];

  /** The server the open conversation is in, or none at home. */
  last_server: string | undefined = undefined;

  /** Folders this plugin is closing itself (close others), whose toggles close nothing more. */
  closing: string[] = [];

  on(key: string) {
    return this.host.boolean(key);
  }

  folderOf(server: string) {
    return this.folders.find((folder) => folder.servers.some((held) => held === server));
  }

  askFolders() {
    const answer = foldersLib.folders().ask(this.host, "folders");
    if (answer != null) {
      this.takeFolders(answer);
    }
  }

  takeFolders(answer: Answer) {
    const entries = foldersLib.read(answer);
    if (entries != null) {
      const readFoldersResult = readFolders(entries);
      const [folders, open] = readFoldersResult;
      this.folders = folders;
      this.open = open;
      this.draw();
      this.badge();
    }
  }

  /** Whether the folder's face shows over its servers. */
  faces() {
    const asStrResult = this.host.string("show_folder_icon");
    if (asStrResult === "never") return false;
    if (asStrResult === "more_than_one") return this.open.length > 1;
    return true;
  }

  /** The column: every open folder's servers, in the rail's order. */
  entries() {
    let entries = [];
    const separators = this.on("add_separators");
    for (const item of this.folders) {
      const folder = item;
      if (!h.contains(this.open, folder.id)) continue;
      if (separators && !h.is_empty(entries)) {
        entries = h.append(entries, uiLib.ColumnEntry.divider());
      }
      entries = h.append(entries, uiLib.ColumnEntry.folder(folder.id));
    }
    return entries;
  }

  draw() {
    if (!this.on("sidebar")) {
      h.io_clear_column();
      return;
    }
    const column = {
      items: this.entries(),
      folder_faces: this.faces(),
      keep_open: undefined,
    };
    h.io_set_column(column);
  }

  /** The count badge on each folder's tile, as ServerFolders shows how many servers a folder holds; taken off the folders that lost it. */
  badge() {
    const wanted = this.on("show_count_badge") ? this.folders.map((folder) => folder.id) : [];
    for (const gone of h.items(h.difference(this.badged, wanted))) {
      h.io_clear_badge(gone);
    }
    for (const item of this.folders) {
      const folder = item;
      if (!h.contains(wanted, folder.id)) continue;
      h.io_badge(folder.id, h.len(folder.servers));
    }
    this.badged = wanted;
  }

  setOpen(folder: string, open: boolean) {
    if (open) {
      h.insert(this.open, folder);
    } else {
      h.remove(this.open, folder);
    }
  }

  openFolder(folder: string, open: boolean) {
    if (h.equal(h.contains(this.open, folder), open)) return;
    if (!open) {
      h.insert(this.closing, folder);
    }
    this.setOpen(folder, open);
    h.io_open_folder(folder, open);
  }

  closeAll() {
    const open = h.collect(h.clone(h.iter(this.open)));
    for (const folder of open) {
      this.openFolder(folder, false);
    }
  }

  /** TOGGLE_GUILD_FOLDER_EXPAND: a folder opened or closed, by the person, a theme's tree or this plugin. */
  toggled(folder: string, open: boolean) {
    this.setOpen(folder, open);
    if (!open) {
      h.remove(this.closing, folder);
    } else if (this.on("close_others")) {
      const others = h.collect(h.clone(h.filter(h.iter(this.open), (held) => !h.equal(held, folder))));
      for (const other of others) {
        this.openFolder(other, false);
      }
    }
    this.draw();
  }

  /** CHANNEL_SELECT: the conversation's server changed. */
  selected(server: string | undefined, dm: boolean) {
    if (h.equal(server, this.last_server)) return;
    this.last_server = h.clone(server);
    if (server != null) {
      const folder = h.map(this.folderOf(server), (folder) => h.clone(folder.id));
      if (folder != null) {
        const wasOpen = h.contains(this.open, folder);
        if (this.on("force_open") && !wasOpen) {
          this.openFolder(folder, true);
        }
        if (this.on("close_server_folder") && wasOpen) {
          this.openFolder(folder, false);
        }
      } else if (this.on("close_all_folders")) {
        this.closeAll();
      }
    } else if (dm && this.on("close_all_home_button")) {
      this.closeAll();
    }
    this.draw();
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.askFolders();
    this.draw();
  }

  deactivate() {
    h.io_clear_column();
    for (const folder of h.items(h.take(this.badged, (next) => (this.badged = next)))) {
      h.io_clear_badge(folder);
    }
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of answers.replies) {
      const [tag, reply] = item;
      if (tag === "folders") {
        this.takeFolders(reply);
      }
    }
    if (answers.touched()) {
      this.draw();
      this.badge();
    }
  }

  handleEvent(event: Event) {
    const payload = h.clone(event.payload);
    if (event?.kind === "room_selected") {
      const server = h.as_str(payload?.server);
      const dm = h.as_bool(payload?.dm) ?? false;
      if (h.as_bool(payload?.start) === true) {
        this.last_server = server;
        return;
      }
      this.selected(server, dm);
    } else if (event?.kind != null) {
      const kind = event.kind;
      if (typeof kind === "string" && kind === "folder_toggle") {
        const folder = h.as_str(payload?.folder) ?? "";
        const open = h.as_bool(payload?.open) ?? false;
        if (!h.is_empty(folder)) {
          this.toggled(folder, open);
        }
      } else if (typeof kind === "string" && kind === "folders_change") {
        const entries = foldersLib.changed(payload);
        if (entries != null) {
          const readFoldersResult = readFolders(entries);
          const [folders, open] = readFoldersResult;
          this.folders = folders;
          if (
            h.any(h.iter(entries), (entry) => h.is_some_and(entry.folder, (folder) => folder.open != null))
          ) {
            this.open = open;
          }
          this.draw();
          this.badge();
        }
      }
    }
  }

  handleInput(input: Input) {}
}

const plugin = new BetterFolders();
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
