import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as foldersLib from "../../kit/folders";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export function read_folders(entries) {
  let folders = [];
  let open = [];
  for (const item1 of h.items(entries)) {
    let entry = item1;
    let value2 = entry.folder;
    if (!(value2 != null)) {
      continue;
    }
    let folder = value2;
    let value3 = h.clone(folder.id);
    if (!(value3 != null)) {
      continue;
    }
    let id = value3;
    if (h.equal(folder.open, true)) {
      h.insert(open, h.clone(id));
    }

    folders = h.append(
      folders,
      Object.assign(new FolderInfo(), {
        id: id,
        name: h.clone(folder.name),
        servers: h.clone(entry.servers),
      }),
    );
  }
  return [folders, open];
}
export class FolderInfo {
  id = "";
  name = undefined;
  servers = [];
}
export class BetterFolders {
  host = new hostLib.Host();
  folders = [];
  open = [];
  badged = [];
  last_server = undefined;
  closing = [];
  $on(key) {
    return this.host.boolean(key);
  }
  $folder_of(server) {
    return h.find(h.iter(this.folders), (folder) =>
      h.any(h.iter(folder.servers), (held) => h.equal(held, server)),
    );
  }
  $ask_folders() {
    let answer = foldersLib.folders().$ask(this.host, "folders");
    if (answer != null) {
      this.$take_folders(answer);
    }
  }
  $take_folders(answer) {
    let entries = foldersLib.read(answer);
    if (entries != null) {
      let value6 = read_folders(entries);
      let folders = value6[0];
      let open = value6[1];
      this.folders = folders;
      this.open = open;
      this.$draw();
      this.$badge();
    }
  }
  $faces() {
    const value7 = h.as_str(this.host.string("show_folder_icon"));
    if (value7 === "never") {
      return false;
    } else if (value7 === "more_than_one") {
      return h.len(this.open) > 1;
    } else {
      return true;
    }
  }
  $entries() {
    let entries = [];
    let separators = this.$on("add_separators");
    for (const item8 of h.items(this.folders)) {
      let folder = item8;
      if (!h.contains(this.open, folder.id)) {
        continue;
      }

      if (separators && !h.is_empty(entries)) {
        entries = h.append(entries, uiLib.ColumnEntry.divider());
      }

      entries = h.append(entries, uiLib.ColumnEntry.folder(folder.id));
    }
    return entries;
  }
  $draw() {
    if (!this.$on("sidebar")) {
      h.io_clear_column();
      return;
    }

    let column = { items: this.$entries(), folder_faces: this.$faces(), keep_open: undefined };
    h.io_set_column(column);
  }
  $badge() {
    let wanted9;
    if (this.$on("show_count_badge")) {
      wanted9 = h.collect(h.map(h.iter(this.folders), (folder) => h.clone(folder.id)));
    } else {
      wanted9 = [];
    }

    for (const item10 of h.items(h.difference(this.badged, wanted9))) {
      let gone = item10;
      h.io_clear_badge(gone);
    }
    for (const item11 of h.items(this.folders)) {
      let folder = item11;
      if (!h.contains(wanted9, folder.id)) {
        continue;
      }

      h.io_badge(folder.id, h.len(folder.servers));
    }
    this.badged = wanted9;
  }
  $set_open(folder, open) {
    if (open) {
      h.insert(this.open, folder);
    } else {
      h.remove(this.open, folder);
    }
  }
  $open_folder(folder, open) {
    if (h.equal(h.contains(this.open, folder), open)) {
      return;
    }

    if (!open) {
      h.insert(this.closing, folder);
    }

    this.$set_open(folder, open);
    h.io_open_folder(folder, open);
  }
  $close_all() {
    let open = h.collect(h.clone(h.iter(this.open)));
    for (const item12 of h.items(open)) {
      let folder = item12;
      this.$open_folder(folder, false);
    }
  }
  $toggled(folder, open) {
    this.$set_open(folder, open);
    if (!open) {
      h.remove(this.closing, folder);
    } else {
      if (this.$on("close_others")) {
        let others = h.collect(
          h.clone(h.filter(h.iter(this.open), (held) => !h.equal(h.as_str(held), folder))),
        );
        for (const item13 of h.items(others)) {
          let other = item13;
          this.$open_folder(other, false);
        }
      }
    }

    this.$draw();
  }
  $selected(server, dm) {
    let server14 = h.map(server, h.to_owned);
    if (h.equal(server14, this.last_server)) {
      return;
    }

    this.last_server = h.clone(server14);
    {
      const value15 = server14;
      if (value15 != null) {
        let server16 = value15;
        {
          let folder = h.map(this.$folder_of(server16), (folder) => h.clone(folder.id));
          {
            const value17 = folder;
            if (value17 != null) {
              let folder18 = value17;
              {
                let was_open = h.contains(this.open, folder18);
                if (this.$on("force_open") && !was_open) {
                  this.$open_folder(folder18, true);
                }

                if (this.$on("close_server_folder") && was_open) {
                  this.$open_folder(folder18, false);
                }
              }
            } else if (value17 == null) {
              if (this.$on("close_all_folders")) {
                this.$close_all();
              }
            }
          }
        }
      } else if (value15 == null) {
        if (dm && this.$on("close_all_home_button")) {
          this.$close_all();
        }
      }
    }
    this.$draw();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$ask_folders();
    this.$draw();
    return undefined;
  }
  $deactivate(_ctx) {
    h.io_clear_column();
    for (const item19 of h.items(h.take(this.badged, (next) => (this.badged = next)))) {
      let folder = item19;
      h.io_clear_badge(folder);
    }
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item20 of h.items(answers.replies)) {
      let tag = item20[0];
      let reply = item20[1];
      if (h.equal(tag, "folders")) {
        this.$take_folders(reply);
      }
    }
    if (answers.touched()) {
      this.$draw();
      this.$badge();
    }
  }
  $event(_ctx, event) {
    let payload = h.clone(event.payload);
    {
      const value21 = event;
      if (value21?.kind === "room_selected") {
        let server = h.map(h.as_str(payload?.["server"]), h.to_owned);
        let dm = h.as_bool(payload?.["dm"]) ?? false;
        if (h.equal(h.as_bool(payload?.["start"]), true)) {
          this.last_server = server;
          return undefined;
        }

        this.$selected(server, dm);
      } else if (value21?.kind != null) {
        const value22 = event.kind;
        if (
          typeof value22 === "string" &&
          (() => {
            let name = value22;
            return h.equal(name, "folder_toggle");
          })()
        ) {
          let name = value22;
          {
            let folder = h.as_str(payload?.["folder"]) ?? "";
            let open = h.as_bool(payload?.["open"]) ?? false;
            if (!h.is_empty(folder)) {
              this.$toggled(folder, open);
            }
          }
        } else if (
          typeof value22 === "string" &&
          (() => {
            let name = value22;
            return h.equal(name, "folders_change");
          })()
        ) {
          let name = value22;

          let entries = foldersLib.changed(payload);
          if (entries != null) {
            let value24 = read_folders(entries);
            let folders = value24[0];
            let open = value24[1];
            this.folders = folders;
            if (
              h.any(h.iter(entries), (entry) => h.is_some_and(entry.folder, (folder) => folder.open != null))
            ) {
              this.open = open;
            }

            this.$draw();
            this.$badge();
          }
        } else {
        }
      } else {
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    input;
  }
}
const plugin = new BetterFolders();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  deactivate() {
    return { state: plugin.$deactivate({}) };
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
