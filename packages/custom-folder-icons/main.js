import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as foldersLib from "../../kit/folders";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as lookLib from "../../kit/look";
import * as railLib from "../../kit/rail";
import * as uiLib from "../../kit/ui";
export const SERVERS = "servers";
export const FOLDERS = "folders";
export const SECTIONS = [["Folder icons", ["show_icons"]]];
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
export function places(list) {
  try {
    return h.collect(
      h.filter_map(h.iter(list), (entry) => {
        try {
          let folder = h.requireValue(entry.folder);
          let id = h.requireValue(h.filter(h.clone(folder.id), (id) => !h.is_empty(id)));
          return Object.assign(new Place(), {
            id: id,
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
export function tabs(id, pages) {
  let pages3 = h.collect(
    h.map(h.iter(pages), (arg2) => {
      let label = arg2[0];
      let rows = arg2[1];
      return { label: label, rows: rows };
    }),
  );
  return { kind: "tabs", id: id, tabs: pages3 };
}
export class Choice {
  icon = "";
  colour = "";
  $icon() {
    return cdn_picture(this.icon) ? (() => this.icon.trim())() : undefined;
  }
  $colour() {
    return lookLib.own_colour(this.colour);
  }
  $is_empty() {
    return this.$icon() == null && this.$colour() == null;
  }
  $mark(id) {
    let mark = railLib.PlaceMark.folder(id);
    {
      let value4;
      let icon;
      if (((value4 = this.$icon()), value4 != null) && ((icon = value4), true)) {
        mark = mark.$icon(icon);
      }
    }
    {
      let value5;
      let colour;
      if (((value5 = this.$colour()), value5 != null) && ((colour = value5), true)) {
        mark = mark.$colour(colour);
      }
    }
    return mark;
  }
  $summary() {
    let parts = [];
    if (this.$icon() != null) {
      parts = h.append(parts, "Picture");
    }

    {
      let value6;
      let colour;
      if (((value6 = this.$colour()), value6 != null) && ((colour = value6), true)) {
        parts = h.append(parts, `Colour ${colour}`);
      }
    }
    return parts.join(" \u{b7} ");
  }
}
export class Place {
  id = "";
  name = undefined;
  servers = [];
}
export class CustomFolderIcons {
  host = new hostLib.Host();
  folders = [];
  names = Object.create(null);
  editing = undefined;
  confirming = false;
  marked = [];
  picked = "";
  page_open = false;
  $choices() {
    return h.records(hostLib.get(this.host, "choices"), Choice);
  }
  $save(choices) {
    hostLib.put(this.host, "choices", choices);
  }
  $place(id) {
    return h.find(h.iter(this.folders), (p) => h.equal(p.id, id));
  }
  $name_of(id) {
    let value7 = this.$place(id);
    if (!(value7 != null)) {
      return `Folder ${id}`;
    }
    let place = value7;
    {
      let value8;
      let name;
      if (((value8 = place.name), value8 != null) && ((name = value8), true)) {
        return h.clone(name);
      }
    }
    let names = h.collect(
      h.filter_map(h.iter(place.servers), (s) => h.map(h.get(this.names, s), h.as_str)).take(3),
    );
    if (h.is_empty(names)) {
      return "Folder";
    } else {
      return uiLib.clip(names.join(", "), 48);
    }
  }
  $label_of(place) {
    let name = this.$name_of(place.id);
    if (h.filter(h.iter(this.folders), (p) => h.equal(this.$name_of(p.id), name)).count() > 1) {
      return `${name} · ${place.id}`;
    } else {
      return name;
    }
  }
  $ask() {
    {
      let answer = foldersLib.folders().$ask(this.host, FOLDERS);
      if (answer != null) {
        this.$listed(answer);
      }
    }
    {
      let answer = this.host.ask("servers.list", {}, SERVERS);
      if (answer != null) {
        this.$servers_listed(answer);
      }
    }
  }
  $listed(answer) {
    let list = foldersLib.read(answer);
    if (list != null) {
      this.folders = places(list);
      this.$redraw();
    }
  }
  $servers_listed(answer) {
    try {
      let value12;
      let list;
      if (
        ((value12 = answer), h.has(value12, "ok") && Array.isArray(value12.ok)) &&
        ((list = value12.ok), true)
      ) {
        this.names = h.dictionary(
          h.filter_map(h.iter(list), (s) => {
            try {
              return [h.requireValue(h.as_str(s?.["id"])), h.requireValue(h.as_str(s?.["name"]))];
            } catch (error) {
              return h.propagate(error);
            }
          }),
        );
        this.$redraw();
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $apply() {
    let choices13;
    if (this.host.boolean("show_icons")) {
      choices13 = this.$choices();
    } else {
      choices13 = Object.create(null);
    }

    let wanted = h.collect(
      h.map(
        h.filter(h.iter(choices13), (arg15) => {
          let c = arg15[1];
          return !h.is_empty(c);
        }),
        (arg14) => {
          let id = arg14[0];
          return h.clone(id);
        },
      ),
    );
    for (const item16 of h.items(h.take(this.marked, (next) => (this.marked = next)))) {
      let id = item16;
      if (!h.contains(wanted, id)) {
        railLib.clear("Folder", id).$done();
      }
    }
    for (const item17 of h.items(wanted)) {
      let id = item17;
      choices13[id].$mark(id).$send();
    }
    this.marked = wanted;
  }
  $page() {
    let choices = this.$choices();
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Changes are on this computer only. The picture shows on the closed folder; the colour is the folder's own on this computer.",
        ),
      ]),
    ];
    rows = h.extended(rows, formLib.sections(SECTIONS));
    let changed = h.collect(
      h.filter(h.iter(choices), (arg18) => {
        let c = arg18[1];
        return !h.is_empty(c);
      }),
    );
    let caption19;
    if (h.is_empty(changed)) {
      caption19 = "Changed Folders";
    } else {
      caption19 = `Changed Folders · ${h.len(changed)}`;
    }

    rows = h.append(rows, uiLib.row([uiLib.caption(caption19)]));
    if (h.is_empty(changed)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.empty_state(
            "folder",
            "No folder changed yet",
            "Pick one below, or right-click a folder and choose Change folder icon.",
          ),
        ]),
      );
    }

    for (const item20 of h.items(changed)) {
      let id = item20[0];
      let choice = item20[1];
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.list_row(choice.$icon() ?? "", this.$name_of(id), choice.$summary(), false, [
            uiLib.ghost(`open.${id}`, "Edit"),
            uiLib.ghost(`remove.${id}`, "Remove"),
          ]),
        ]),
      );
    }
    if (!h.is_empty(this.folders)) {
      let options = h.collect(
        h.map(h.iter(this.folders), (p) => [
          this.$label_of(p),
          h.and_then(h.get(choices, p.id), (v) => v.$icon()) ?? "",
        ]),
      );
      let value = h.map(this.$place(this.picked), (p) => this.$label_of(p)) ?? "";
      rows = h.append(rows, uiLib.row([uiLib.caption("Edit a folder")]));
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.picker_with_icons("pick", "Folder", options, value),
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
            "Every changed folder goes back to how Yapfast draws it.",
            uiLib.small(uiLib.danger("reset_all", "Reset")),
          ),
        ]),
      );
    }

    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $dialog() {
    let value21 = this.editing;
    if (!(value21 != null)) {
      return;
    }
    let id = value21[0];
    let choice = value21[1];
    let icon = uiLib.group("Folder Icon", [
      uiLib.row([uiLib.input("icon", "https://cdn.discordapp.com/...", choice.icon)]),
      uiLib.row([
        uiLib.muted(
          "A picture on Discord's CDN (cdn.discordapp.com or media.discordapp.net). Yapfast loads no other address on the rail.",
        ),
      ]),
    ]);
    let tint = uiLib.group("Folder Colour", [
      uiLib.row([uiLib.color("colour", choice.colour)]),
      uiLib.row([
        uiLib.muted(
          "The folder's colour on this computer: its background while closed, its icon and strip while open.",
        ),
      ]),
    ]);
    let rows = [
      uiLib.row([uiLib.title("Change folder icon")]),
      uiLib.row([uiLib.muted(this.$name_of(id))]),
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
  $open(id) {
    if (h.is_empty(id)) {
      return;
    }

    this.confirming = false;
    let choice = h.clone(h.get(this.$choices(), id)) ?? new Choice();
    this.editing = [id, choice];
    if (this.$place(id) == null) {
      this.$ask();
    }

    this.$dialog();
  }
  $remove(id) {
    let choices = this.$choices();
    let had = h.remove(choices, id) != null;
    if (had) {
      this.$save(choices);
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
    this.$ask();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item22 of h.items(answers.replies)) {
      let tag = item22[0];
      let answer = item22[1];
      {
        const value23 = h.as_str(tag);
        if (value23 === FOLDERS) {
          this.$listed(answer);
        } else if (value23 === SERVERS) {
          this.$servers_listed(answer);
        } else {
        }
      }
    }
    if (answers.touched()) {
      this.$apply();
      this.$page();
    }
  }
  $event(_ctx, event) {
    {
      let value24;
      let list;
      if (
        h.equal(h.to_string(event.kind), "folders_change") &&
        ((value24 = foldersLib.changed(event.payload)), value24 != null) &&
        ((list = value24), true)
      ) {
        this.folders = places(list);
        this.$redraw();
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    const value25 = input;
    if (value25?.kind === "menu") {
      let action = value25.action;
      let target = value25.target;
      {
        let value26 = h.map(foldersLib.folder_of_target(target), h.to_owned);
        if (!(value26 != null)) {
          return;
        }
        let id = value26;
        {
          const value27 = h.as_str(action);
          if (value27 === "edit") {
            this.$open(id);
          } else if (value27 === "reset") {
            if (this.$remove(id)) {
              this.$redraw();
              uiLib.toast(`Reset the icon of ${this.$name_of(id)}`);
            }
          } else {
          }
        }
      }
    } else if (
      value25?.kind === "widget" &&
      (() => {
        let slot = value25.slot;
        let id = value25.id;
        let value = value25.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value25.slot;
      let id = value25.id;
      let value = value25.value;

      if (h.equal(id, "#opened")) {
        this.page_open = true;
        this.$ask();
        this.$page();
      } else {
        if (h.equal(id, "pick")) {
          this.picked =
            h.map(
              h.find(h.iter(this.folders), (p) => h.equal(this.$label_of(p), value)),
              (p) => h.clone(p.id),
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
                  uiLib.row([uiLib.text("Are you sure you want to reset every folder icon?")]),
                  uiLib.dialog_buttons(["cancel", "Cancel"], ["reset_all_yes", "Reset"], "danger"),
                ]),
              );
            } else {
              let folder = h.strip_prefix(id, "open.");
              if (folder != null) {
                this.$open(folder);
              } else {
                let folder = h.strip_prefix(id, "remove.");
                if (folder != null) {
                  this.$remove(folder);
                  this.$page();
                }
              }
            }
          }
        }
      }
    } else if (
      value25?.kind === "widget" &&
      (() => {
        let slot = value25.slot;
        let id = value25.id;
        return h.equal(slot, "dialog") && this.confirming;
      })()
    ) {
      let slot = value25.slot;
      let id = value25.id;

      this.confirming = false;
      uiLib.clear_slot("dialog");
      if (h.equal(id, "reset_all_yes")) {
        this.$save(Object.create(null));
        this.$apply();
        this.$page();
        uiLib.toast("Reset every folder icon");
      }
    } else if (
      value25?.kind === "widget" &&
      (() => {
        let slot = value25.slot;
        let id = value25.id;
        let value = value25.value;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value25.slot;
      let id = value25.id;
      let value = value25.value;
      {
        let value30 = this.editing;
        if (!(value30 != null)) {
          return;
        }
        let folder = value30[0];
        let choice = value30[1];
        {
          const value31 = h.as_str(id);
          if (value31 === "icon") {
            choice.icon = value;
          } else if (value31 === "colour") {
            let colour = uiLib.hex_colour(value);
            if (colour != null) {
              choice.colour = colour;
            } else {
              if (h.is_empty(value.trim())) {
                choice.colour = h.clear(choice.colour);
              }
            }
          } else if (value31 === "save" || value31 === "reset") {
            let folder33 = h.clone(folder);
            let choice34 = h.clone(choice);
            let choices = this.$choices();
            let saved = h.equal(id, "save") && !h.is_empty(choice34);
            let dropped =
              h.equal(id, "save") && !h.is_empty(choice34.icon.trim()) && choice34.$icon() == null;
            if (saved) {
              h.insert(choices, h.clone(folder33), choice34);
            } else {
              h.remove(choices, folder33);
            }

            this.$save(choices);
            this.editing = undefined;
            uiLib.clear_slot("dialog");
            this.$apply();
            this.$page();
            let name = this.$name_of(folder33);
            uiLib.toast(
              (() => {
                if (dropped) {
                  return `Saved ${name}, but the icon is not a Discord CDN picture, so the rail does not show it`;
                } else {
                  if (saved) {
                    return `Saved the icon of ${name}`;
                  } else {
                    return `Reset the icon of ${name}`;
                  }
                }
              })(),
            );
          } else {
          }
        }
      }
    } else if (
      value25?.kind === "dismissed" &&
      (() => {
        let slot = value25.slot;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value25.slot;

      this.editing = undefined;
      this.confirming = false;
    } else {
    }
  }
}
const plugin = new CustomFolderIcons();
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
