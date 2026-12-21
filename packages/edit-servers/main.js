import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as lookLib from "../../kit/look";
import * as railLib from "../../kit/rail";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const SERVERS = "servers";
export const SECTIONS = [["Server list", ["guild_list", "add_original_tooltip"]]];
export const CDN = ["cdn.discordapp.com", "media.discordapp.net"];
export function cdn_picture(icon) {
  let icon1 = icon.trim();
  return (
    h.len(icon1) <= 512 &&
    h.is_some_and(
      h.and_then(h.strip_prefix(icon1, "https://"), (rest) => h.split(rest, ["/", "?", "#"]).next()),
      (host) => h.any(h.iter(CDN), (cdn) => h.eq_ignore_ascii_case(host, cdn)),
    )
  );
}
export function server_of(target) {
  return textLib.server_id(target.trim());
}
export function servers_of(answer) {
  try {
    let value2 = answer;
    if (!(h.has(value2, "ok") && Array.isArray(value2.ok))) {
      return undefined;
    }
    let list = value2.ok;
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
export function tabs(id, pages) {
  let pages4 = h.collect(
    h.map(h.iter(pages), (arg3) => {
      let label = arg3[0];
      let rows = arg3[1];
      return { label: label, rows: rows };
    }),
  );
  return { kind: "tabs", id: id, tabs: pages4 };
}
export class Edit {
  name = "";
  icon = "";
  colour = "";
  $name() {
    let name = this.name.trim();
    return !h.is_empty(name) ? (() => uiLib.clip(name, railLib.PlaceMark.NAME_CHARS))() : undefined;
  }
  $icon() {
    return cdn_picture(this.icon) ? (() => this.icon.trim())() : undefined;
  }
  $colour() {
    return lookLib.own_colour(this.colour);
  }
  $is_empty() {
    return this.$name() == null && this.$icon() == null && this.$colour() == null;
  }
  $mark(id, original, tooltip) {
    let mark = railLib.PlaceMark.server(id);
    {
      let value5;
      let name;
      if (((value5 = this.$name()), value5 != null) && ((name = value5), true)) {
        {
          let value6;
          let original8;
          if (
            tooltip &&
            ((value6 = h.filter(
              original,
              (original7) => !h.is_empty(original7) && !h.equal(original7, name),
            )),
            value6 != null) &&
            ((original8 = value6), true)
          ) {
            mark = mark.$tooltip(`Originally ${original8}`);
          }
        }
        mark = mark.$name(name);
      }
    }
    {
      let value9;
      let icon;
      if (((value9 = this.$icon()), value9 != null) && ((icon = value9), true)) {
        mark = mark.$icon(icon);
      }
    }
    {
      let value10;
      let colour;
      if (((value10 = this.$colour()), value10 != null) && ((colour = value10), true)) {
        mark = mark.$colour(colour);
      }
    }
    return mark;
  }
  $summary() {
    let parts = [];
    {
      let value11;
      let name;
      if (((value11 = this.$name()), value11 != null) && ((name = value11), true)) {
        parts = h.append(parts, `Name ${uiLib.clip(name, 32)}`);
      }
    }
    if (this.$icon() != null) {
      parts = h.append(parts, "icon");
    }

    {
      let value12;
      let colour;
      if (((value12 = this.$colour()), value12 != null) && ((colour = value12), true)) {
        parts = h.append(parts, colour);
      }
    }
    return parts.join(" \u{b7} ");
  }
}
export class Server {
  id = "";
  name = "";
  icon = "";
}
export class EditServers {
  host = new hostLib.Host();
  servers = [];
  editing = undefined;
  confirming = false;
  marked = [];
  picked = "";
  page_open = false;
  $edits() {
    return h.records(hostLib.get(this.host, "edits"), Edit);
  }
  $save(edits) {
    hostLib.put(this.host, "edits", edits);
  }
  $server(id) {
    return h.find(h.iter(this.servers), (server) => h.equal(server.id, id));
  }
  $name_of(id) {
    return h.otherwise(
      h.filter(
        h.map(this.$server(id), (server) => h.clone(server.name)),
        (name) => !h.is_empty(name),
      ),
      () => "The server",
    );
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
    let edits15;
    if (this.host.boolean("guild_list")) {
      edits15 = this.$edits();
    } else {
      edits15 = Object.create(null);
    }

    let tooltip = this.host.boolean("add_original_tooltip");
    let wanted = h.collect(
      h.map(
        h.filter(h.iter(edits15), (arg17) => {
          let edit = arg17[1];
          return !h.is_empty(edit);
        }),
        (arg16) => {
          let id = arg16[0];
          return h.clone(id);
        },
      ),
    );
    for (const item18 of h.items(h.take(this.marked, (next) => (this.marked = next)))) {
      let id = item18;
      if (!h.contains(wanted, id)) {
        railLib.clear("Server", id).$done();
      }
    }
    for (const item19 of h.items(wanted)) {
      let id = item19;
      let original = h.map(this.$server(id), (server) => h.clone(server.name));
      edits15[id].$mark(id, original, tooltip).$send();
    }
    this.marked = wanted;
  }
  $label_of(server) {
    if (h.filter(h.iter(this.servers), (other) => h.equal(other.name, server.name)).count() > 1) {
      return `${server.name} · ${server.id}`;
    } else {
      return h.clone(server.name);
    }
  }
  $picker_options() {
    return h.collect(h.map(h.iter(this.servers), (server) => [this.$label_of(server), h.clone(server.icon)]));
  }
  $page() {
    let edits = this.$edits();
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Changes are on this computer only. The new name, icon and tint show on the server's tile on the rail.",
        ),
      ]),
    ];
    rows = h.extended(rows, formLib.sections(SECTIONS));
    let changed = h.collect(
      h.filter(h.iter(edits), (arg20) => {
        let edit = arg20[1];
        return !h.is_empty(edit);
      }),
    );
    let caption21;
    if (h.is_empty(changed)) {
      caption21 = "Changed Servers";
    } else {
      caption21 = `Changed Servers · ${h.len(changed)}`;
    }

    rows = h.append(rows, uiLib.row([uiLib.caption(caption21)]));
    if (h.is_empty(changed)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.empty_state(
            "pencil",
            "No server changed yet",
            "Pick one below, or right-click a server and choose Local server settings.",
          ),
        ]),
      );
    }

    for (const item22 of h.items(changed)) {
      let id = item22[0];
      let edit = item22[1];
      let picture =
        h.otherwise(edit.$icon(), () => h.map(this.$server(id), (server) => h.clone(server.icon))) ?? "";
      let name = h.otherwise(
        h.filter(
          h.map(this.$server(id), (server) => h.clone(server.name)),
          (name) => !h.is_empty(name),
        ),
        () => `Server ${id}`,
      );
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.list_row(picture, name, edit.$summary(), false, [
            uiLib.ghost(`open.${id}`, "Edit"),
            uiLib.ghost(`remove.${id}`, "Remove"),
          ]),
        ]),
      );
    }
    if (!h.is_empty(this.servers)) {
      let options = this.$picker_options();
      let value = h.map(this.$server(this.picked), (server) => this.$label_of(server)) ?? "";
      rows = h.append(rows, uiLib.row([uiLib.caption("Edit a server")]));
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.picker_with_icons("pick", "Server", options, value),
          uiLib.primary("edit_picked", "Edit"),
        ]),
      );
    }

    if (!h.is_empty(changed)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.setting(
            "Reset all",
            "Every changed server goes back to how Discord shows it.",
            uiLib.small(uiLib.danger("reset_all", "Reset")),
          ),
        ]),
      );
    }

    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $dialog() {
    let value23 = this.editing;
    if (!(value23 != null)) {
      return;
    }
    let id = value23[0];
    let edit = value23[1];
    let original = this.$name_of(id);
    let picture = h.map(this.$server(id), (server) => h.clone(server.icon)) ?? "";
    let server = uiLib.group("Server Name", [
      uiLib.row([uiLib.input("name", uiLib.clip(original, 64), edit.name)]),
    ]);
    server = h.extended(
      server,
      uiLib.group("Server Icon", [
        uiLib.row([uiLib.input("icon", uiLib.clip(picture, 64), edit.icon)]),
        uiLib.row([
          uiLib.muted(
            "A picture on Discord's CDN (cdn.discordapp.com or media.discordapp.net). Yapfast loads no other address on the rail.",
          ),
        ]),
      ]),
    );
    let colour = uiLib.group("Server Colour", [
      uiLib.row([uiLib.color("colour", edit.colour)]),
      uiLib.row([uiLib.muted("Tints the server's tile while it sits in an open folder.")]),
    ]);
    let rows = [
      uiLib.row([uiLib.title("Local server settings")]),
      uiLib.row([uiLib.muted(original)]),
      uiLib.row([
        tabs("tab", [
          ["Server", server],
          ["Colour", colour],
        ]),
      ]),
      uiLib.end_buttons([uiLib.danger("reset", "Reset server"), uiLib.primary("save", "Save")]),
    ];
    uiLib.dialog(uiLib.tree(rows));
  }
  $open(id) {
    if (h.is_empty(id)) {
      return;
    }

    this.confirming = false;
    let edit = h.clone(h.get(this.$edits(), id)) ?? new Edit();
    this.editing = [id, edit];
    if (this.$server(id) == null) {
      this.$ask_servers();
    }

    this.$dialog();
  }
  $remove(id) {
    let edits = this.$edits();
    let had = h.remove(edits, id) != null;
    if (had) {
      this.$save(edits);
      this.$apply();
    }

    return had;
  }
  $redraw() {
    if (this.page_open) {
      this.$page();
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$apply();
    this.$page();
    this.$ask_servers();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item24 of h.items(answers.replies)) {
      let tag = item24[0];
      let answer = item24[1];
      if (h.equal(tag, SERVERS)) {
        this.$listed(answer);
      }
    }
    if (answers.touched()) {
      this.$apply();
      this.$page();
    }
  }
  $event(_ctx, event) {
    if (
      (() => {
        const value25 = h.as_str(h.to_string(event.kind));
        if (value25 === "server_join" || value25 === "server_remove") {
          return true;
        } else {
          return false;
        }
      })()
    ) {
      this.$ask_servers();
    }

    return undefined;
  }
  $input(_ctx, input) {
    const value26 = input;
    if (value26?.kind === "menu") {
      let action = value26.action;
      let target = value26.target;
      {
        let id = server_of(target);
        {
          const value27 = h.as_str(action);
          if (value27 === "edit") {
            this.$open(id);
          } else if (value27 === "reset") {
            if (this.$remove(id)) {
              this.$redraw();
              uiLib.toast(`Reset ${this.$name_of(id)}`);
            }
          } else {
          }
        }
      }
    } else if (
      value26?.kind === "widget" &&
      (() => {
        let slot = value26.slot;
        let id = value26.id;
        let value = value26.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value26.slot;
      let id = value26.id;
      let value = value26.value;

      if (h.equal(id, "#opened")) {
        this.page_open = true;
        this.$ask_servers();
        this.$page();
      } else {
        if (h.equal(id, "pick")) {
          this.picked =
            h.map(
              h.find(h.iter(this.servers), (server) => h.equal(this.$label_of(server), value)),
              (server) => h.clone(server.id),
            ) ?? "";
        } else {
          if (h.equal(id, "edit_picked")) {
            let picked = h.clone(this.picked);
            this.$open(picked);
          } else {
            if (h.equal(id, "reset_all")) {
              this.editing = undefined;
              this.confirming = true;
              uiLib.dialog(
                uiLib.tree([
                  uiLib.row([uiLib.title("Reset all")]),
                  uiLib.row([uiLib.text("Are you sure you want to reset all Servers?")]),
                  uiLib.dialog_buttons(["cancel", "Cancel"], ["reset_all_yes", "Reset"], "danger"),
                ]),
              );
            } else {
              let server = h.strip_prefix(id, "open.");
              if (server != null) {
                this.$open(server);
              } else {
                let server = h.strip_prefix(id, "remove.");
                if (server != null) {
                  this.$remove(server);
                  this.$page();
                }
              }
            }
          }
        }
      }
    } else if (
      value26?.kind === "widget" &&
      (() => {
        let slot = value26.slot;
        let id = value26.id;
        return h.equal(slot, "dialog") && this.confirming;
      })()
    ) {
      let slot = value26.slot;
      let id = value26.id;

      this.confirming = false;
      uiLib.clear_slot("dialog");
      if (h.equal(id, "reset_all_yes")) {
        this.$save(Object.create(null));
        this.$apply();
        this.$page();
        uiLib.toast("Reset every changed server");
      }
    } else if (
      value26?.kind === "widget" &&
      (() => {
        let slot = value26.slot;
        let id = value26.id;
        let value = value26.value;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value26.slot;
      let id = value26.id;
      let value = value26.value;
      {
        let value30 = this.editing;
        if (!(value30 != null)) {
          return;
        }
        let server = value30[0];
        let edit = value30[1];
        {
          const value31 = h.as_str(id);
          if (value31 === "name") {
            edit.name = value;
          } else if (value31 === "icon") {
            edit.icon = value;
          } else if (value31 === "colour") {
            let colour = uiLib.hex_colour(value);
            if (colour != null) {
              edit.colour = colour;
            } else {
              if (h.is_empty(value.trim())) {
                edit.colour = h.clear(edit.colour);
              }
            }
          } else if (value31 === "save" || value31 === "reset") {
            let server33 = h.clone(server);
            let edit34 = h.clone(edit);
            let edits = this.$edits();
            let saved = h.equal(id, "save") && !h.is_empty(edit34);
            let dropped_icon =
              h.equal(id, "save") && !h.is_empty(edit34.icon.trim()) && edit34.$icon() == null;
            if (saved) {
              h.insert(edits, h.clone(server33), edit34);
            } else {
              h.remove(edits, server33);
            }

            this.$save(edits);
            this.editing = undefined;
            uiLib.clear_slot("dialog");
            this.$apply();
            this.$page();
            let name = this.$name_of(server33);
            uiLib.toast(
              (() => {
                if (dropped_icon) {
                  return `Saved ${name}, but the icon is not a Discord CDN picture, so the rail keeps the old one`;
                } else {
                  if (saved) {
                    return `Saved ${name}'s Local server settings`;
                  } else {
                    return `Reset ${name}`;
                  }
                }
              })(),
            );
          } else {
          }
        }
      }
    } else if (
      value26?.kind === "dismissed" &&
      (() => {
        let slot = value26.slot;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value26.slot;

      this.editing = undefined;
      this.confirming = false;
    } else {
    }
  }
}
const plugin = new EditServers();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
