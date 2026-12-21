import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as foldersLib from "../../kit/folders";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as lookLib from "../../kit/look";
import * as railLib from "../../kit/rail";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const SERVERS = "servers";
export const BUTTON = "hidden";
export const SECTIONS = [["The button and the notes", ["show_indicator", "tell_me"]]];
export function server_of(target) {
  return textLib.server_id(target.trim());
}
export function folder_of(target) {
  return h.otherwise(foldersLib.folder_of_target(target), () => target.trim());
}
export function set_in(list, id, on) {
  let at = h.position(h.iter(list), (x) => h.equal(x, id));
  {
    const value1 = [on, at];
    if (value1[0] === true && value1[1] == null) {
      list = h.append(list, id);
      return true;
    } else if (value1[0] === false && value1[1] != null) {
      let at2 = value1[1];

      h.remove(list, at2);
      return true;
    } else {
      return false;
    }
  }
}
export function hidden_count(servers, hidden, hidden_folders, rail) {
  let in_hidden_folder = (id) =>
    h.any(
      h.iter(rail),
      (e) =>
        h.any(h.iter(e.servers), (s) => h.equal(s, id)) &&
        h.is_some_and(
          h.and_then(e.folder, (f) => f.id),
          (f) => h.contains(hidden_folders, f),
        ),
    );
  return h.filter(h.iter(servers), (s) => h.contains(hidden, s.id) || in_hidden_folder(s.id)).count();
}
export function rows(servers, hidden, hidden_folders, rail) {
  let out = [];
  for (const item3 of h.items(rail)) {
    let entry = item3;
    let value4 = entry.folder;
    if (!(value4 != null)) {
      continue;
    }
    let folder = value4;
    let value5 = h.filter(folder.id, (id) => h.contains(hidden_folders, id));
    if (!(value5 != null)) {
      continue;
    }
    let id = value5;
    let name = h.otherwise(
      h.filter(h.clone(folder.name), (n) => !h.is_empty(n)),
      () => "Folder",
    );
    out = h.append(out, {
      variant: "Folder",
      ...{ id: h.clone(id), name: name, servers: h.len(entry.servers) },
    });
  }
  let order6;
  if (h.is_empty(rail)) {
    order6 = h.collect(h.map(h.iter(servers), (s) => h.as_str(s.id)));
  } else {
    order6 = foldersLib.servers(rail);
  }

  let listed = h.collect(h.filter(h.iter(servers), (s) => h.contains(hidden, s.id)));
  h.sort_by_key(listed, (s) => h.position(h.iter(order6), (id) => h.equal(id, s.id)) ?? h.MAX);
  for (const item7 of h.items(listed)) {
    let server = item7;
    out = h.append(out, {
      variant: "Server",
      ...{ id: h.clone(server.id), name: h.clone(server.name), icon: h.clone(server.icon) },
    });
  }
  return out;
}
export function servers_of(answer) {
  try {
    let value8 = answer;
    if (!(h.has(value8, "ok") && Array.isArray(value8.ok))) {
      return undefined;
    }
    let list = value8.ok;
    return h.collect(
      h.filter_map(h.iter(list), (s) => {
        try {
          return Object.assign(new Server(), {
            id: h.requireValue(h.as_str(s?.["id"])),
            name: h.as_str(s?.["name"]) ?? "",
            icon: h.as_str(s?.["icon"]) ?? "",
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
export function count(n) {
  if (h.equal(n, 1)) {
    return "1 server";
  } else {
    return `${n} servers`;
  }
}
export class Server {
  id = "";
  name = "";
  icon = "";
}
export class HideServers {
  host = new hostLib.Host();
  servers = [];
  hidden_servers = [];
  hidden_folders = [];
  marked = [];
  page_open = false;
  dialog_open = false;
  $rail() {
    return foldersLib.read(foldersLib.folders().$call()) ?? [];
  }
  $load() {
    this.hidden_servers = hostLib.get(this.host, "hidden_servers") ?? [];
    this.hidden_folders = hostLib.get(this.host, "hidden_folders") ?? [];
  }
  $save() {
    let value9 = [h.clone(this.hidden_servers), h.clone(this.hidden_folders)];
    let servers = value9[0];
    let folders = value9[1];
    hostLib.put(this.host, "hidden_servers", servers);
    hostLib.put(this.host, "hidden_folders", folders);
  }
  $ask_servers() {
    let answer = this.host.ask("servers.list", {}, SERVERS);
    if (answer != null) {
      this.$listed(answer);
    }
  }
  $listed(answer) {
    let list = servers_of(answer);
    if (list != null) {
      this.servers = list;
      this.$apply();
      this.$redraw();
    }
  }
  $apply() {
    let wanted = h.collect(
      h.chain(
        h.map(h.iter(this.hidden_servers), (id) => ["Server", h.clone(id)]),
        h.map(h.iter(this.hidden_folders), (id) => ["Folder", h.clone(id)]),
      ),
    );
    for (const item12 of h.items(h.take(this.marked, (next) => (this.marked = next)))) {
      let spot = item12[0];
      let id = item12[1];
      if (!h.contains(wanted, [spot, h.clone(id)])) {
        railLib.clear(spot, id).$done();
      }
    }
    for (const item13 of h.items(wanted)) {
      let spot = item13[0];
      let id = item13[1];
      {
        const value14 = spot;
        if (value14 === "Folder") {
          railLib.PlaceMark.folder(id).$hidden(true).$send();
        } else {
          railLib.PlaceMark.server(id).$hidden(true).$send();
        }
      }
    }
    this.marked = wanted;
    let n = hidden_count(this.servers, this.hidden_servers, this.hidden_folders, this.$rail());
    if (n > 0 && this.host.boolean("show_indicator")) {
      railLib.PlaceMark.rail_item(BUTTON)
        .$badge(lookLib.MemberBadge.new_(h.to_string(n), "accent"))
        .$tooltip(`${count(n)} hidden`)
        .$send();
    } else {
      railLib.PlaceMark.rail_item(BUTTON).$hidden(true).$send();
    }
  }
  $name_of(id) {
    return h.otherwise(
      h.filter(
        h.map(
          h.find(h.iter(this.servers), (s) => h.equal(s.id, id)),
          (s) => h.clone(s.name),
        ),
        (n) => !h.is_empty(n),
      ),
      () => "The server",
    );
  }
  $is_open(id) {
    const value15 = this.host.ask("rooms.selected", {}, "selected");
    if (value15 != null && h.has(value15, "ok")) {
      let room = value15.ok;
      return h.is_some_and(h.as_str(room?.["server"]), (server) => h.equal(textLib.server_id(server), id));
    } else {
      return false;
    }
  }
  $say(words) {
    if (this.host.boolean("tell_me")) {
      uiLib.toast_icon(words, "eye-off");
    }
  }
  $hide_server(target) {
    let id = server_of(target);
    if (h.is_empty(id) || !set_in(this.hidden_servers, id, true)) {
      return;
    }

    this.$save();
    this.$apply();
    this.$redraw();
    let name = this.$name_of(id);
    let words16;
    if (this.$is_open(id)) {
      words16 = `${name} is hidden. It leaves the rail when you open another server; Hidden servers, at the foot of the rail, brings it back.`;
    } else {
      words16 = `${name} is hidden. Hidden servers, at the foot of the rail, brings it back.`;
    }

    this.$say(words16);
  }
  $hide_folder(target) {
    let id = folder_of(target);
    if (h.is_empty(id) || !set_in(this.hidden_folders, id, true)) {
      return;
    }

    this.$save();
    this.$apply();
    this.$redraw();
    this.$say(
      "The folder and its servers are hidden. Hidden servers, at the foot of the rail, brings them back.",
    );
  }
  $show(id, folder) {
    let changed17;
    if (folder) {
      changed17 = set_in(this.hidden_folders, id, false);
    } else {
      changed17 = set_in(this.hidden_servers, id, false);
    }

    if (changed17) {
      this.$save();
      this.$apply();
      this.$redraw();
    }
  }
  $show_all() {
    if (h.is_empty(this.hidden_servers) && h.is_empty(this.hidden_folders)) {
      return;
    }

    this.hidden_servers = h.clear(this.hidden_servers);
    this.hidden_folders = h.clear(this.hidden_folders);
    this.$save();
    this.$apply();
    this.$redraw();
    this.$say("Every server and folder is back on the rail.");
  }
  $list() {
    let shown = rows(this.servers, this.hidden_servers, this.hidden_folders, this.$rail());
    if (h.is_empty(shown)) {
      return [
        uiLib.row([
          uiLib.empty_state(
            "eye",
            "Nothing is hidden",
            "Right-click a server or folder on the rail and choose Hide.",
          ),
        ]),
      ];
    }

    return h.collect(
      h.map(h.iter(shown), (item) => {
        const value18 = item;
        if (value18?.variant === "Folder") {
          let id = value18.id;
          let name = value18.name;
          let servers = value18.servers;

          return uiLib.row([
            uiLib.list_row("", name, `Folder, ${count(servers)}`, false, [
              uiLib.small(uiLib.secondary(`f.${id}`, "Show")),
            ]),
          ]);
        } else if (value18?.variant === "Server") {
          let id = value18.id;
          let name = value18.name;
          let icon = value18.icon;
          return uiLib.row([
            uiLib.list_row(icon, name, "", false, [uiLib.small(uiLib.secondary(`s.${id}`, "Show"))]),
          ]);
        }
      }),
    );
  }
  $page() {
    let rows19 = [
      uiLib.row([
        uiLib.muted(
          "Servers and folders you hide leave the rail. Yapfast keeps the server you have open and the one your call is in on it.",
        ),
      ]),
    ];
    rows19 = h.append(rows19, uiLib.row([uiLib.caption("Hidden")]));
    rows19 = h.extended(rows19, this.$list());
    rows19 = h.append(
      rows19,
      uiLib.row([
        uiLib.setting_with("Show everything again", "Takes every server and folder off the hidden list.", [
          uiLib.danger("show_all", "Show all"),
        ]),
      ]),
    );
    rows19 = h.extended(rows19, formLib.sections(SECTIONS));
    uiLib.set_slot("settings.page", uiLib.tree(rows19));
  }
  $dialog() {
    let rows20 = [uiLib.row([uiLib.title("Hidden servers")])];
    rows20 = h.extended(rows20, this.$list());
    rows20 = h.append(rows20, uiLib.dialog_buttons(["show_all", "Show all"], ["close", "Done"], "primary"));
    return uiLib.tree(rows20);
  }
  $redraw() {
    if (this.page_open) {
      this.$page();
    }

    if (this.dialog_open) {
      uiLib.dialog(this.$dialog());
    }
  }
  $pressed(id) {
    let server = h.strip_prefix(id, "s.");
    if (server != null) {
      this.$show(server, false);
    } else {
      let folder = h.strip_prefix(id, "f.");
      if (folder != null) {
        this.$show(folder, true);
      } else {
        if (h.equal(id, "show_all")) {
          this.$show_all();
        }
      }
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$load();
    this.$apply();
    this.$page();
    this.$ask_servers();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item23 of h.items(answers.replies)) {
      let tag = item23[0];
      let answer = item23[1];
      if (h.equal(tag, SERVERS)) {
        this.$listed(answer);
      }
    }
    if (answers.touched()) {
      this.$apply();
      this.$page();
    }
  }
  $input(_ctx, input) {
    const value24 = input;
    if (value24?.kind === "menu") {
      let action = value24.action;
      let target = value24.target;
      {
        const value25 = h.as_str(action);
        if (value25 === "hide_server") {
          this.$hide_server(target);
        } else if (value25 === "hide_folder") {
          this.$hide_folder(target);
        } else if (value25 === "hidden") {
          this.dialog_open = true;
          this.$ask_servers();
          uiLib.dialog(this.$dialog());
        } else {
        }
      }
    } else if (
      value24?.kind === "widget" &&
      (() => {
        let slot = value24.slot;
        let id = value24.id;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value24.slot;
      let id = value24.id;

      if (h.equal(id, "#opened")) {
        this.page_open = true;
        this.$ask_servers();
        this.$page();
      } else {
        this.$pressed(id);
      }
    } else if (
      value24?.kind === "widget" &&
      (() => {
        let slot = value24.slot;
        let id = value24.id;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value24.slot;
      let id = value24.id;

      if (h.equal(id, "close")) {
        this.dialog_open = false;
        uiLib.clear_slot("dialog");
      } else {
        this.$pressed(id);
      }
    } else if (
      value24?.kind === "dismissed" &&
      (() => {
        let slot = value24.slot;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value24.slot;
      this.dialog_open = false;
    } else {
    }
  }
}
const plugin = new HideServers();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
