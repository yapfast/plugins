import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as lookLib from "../../kit/look";
import * as requestLib from "../../kit/request";
import * as rowsLib from "../../kit/rows";
import * as uiLib from "../../kit/ui";
export const SECTIONS = [
  ["Look", ["change_channel_icon", "add_original_tooltip"]],
  ["Change channels in", ["channel_list", "mentions"]],
];
export function plan(edits, items, opts) {
  if (!opts.list) {
    return [];
  }

  let marks = [];
  for (const item1 of h.items(items)) {
    let item = item1;
    let edit = h.filter(h.get(edits, item.id), (edit) => !h.is_empty(edit));
    let inherited = h.and_then(
      h.filter(
        h.and_then(item.parent, (parent) => h.get(edits, parent)),
        (category) => category.inherit,
      ),
      (v) => v.$colour(),
    );
    let colour = h.and_then(edit, (v) => v.$colour()) ?? inherited;
    let name = h.and_then(edit, (item) => item.$name());
    if (name == null && (colour == null || (item.category && !opts.name_colour))) {
      continue;
    }

    let mark = rowsLib.RowMark.room(item.id);
    {
      let name3 = name;
      if (name3 != null) {
        mark = mark.$name(name3);
        if (opts.tooltip && !h.equal(name3, item.name) && !h.is_empty(item.name)) {
          mark = mark.$tooltip(`Originally ${item.name}`);
        }
      }
    }
    {
      let value4;
      let colour5;
      if (
        ((value4 = [opts.name_colour, colour]), value4[0] === true && value4[1] != null) &&
        ((colour5 = value4[1]), true)
      ) {
        mark = mark.$colour(colour5);
      }
    }
    {
      let value6;
      let colour7;
      if (
        ((value6 = [opts.colour, colour, item.category]),
        value6[0] === true && value6[1] != null && value6[2] === false) &&
        ((colour7 = value6[1]), true)
      ) {
        mark = mark.$badge(
          lookLib.MemberBadge.new_("", "normal").$icon("hash").$colour(colour7).$look("Plain"),
        );
      }
    }
    marks = h.append(marks, mark);
  }
  return marks;
}
export function mention_ids(text) {
  let found = [];
  let rest = text;
  {
    let value8;
    let at;
    while (((value8 = h.find(rest, "<#")), value8 != null) && ((at = value8), true)) {
      rest = rest.slice(at + 2, undefined);
      {
        let end = h.find(rest, ">");
        if (end != null) {
          let id = rest.slice(0, end);
          if (!h.is_empty(id) && /^[0-9]*$/.test(id) && !h.contains(found, id)) {
            found = h.append(found, id);
          }

          rest = rest.slice(end, undefined);
        }
      }
    }
  }
  return found;
}
export function plain(name) {
  let out = "";
  for (const item10 of h.items(h.chars(name))) {
    let c = item10;
    if (h.contains("\\*_~`|>[]()#", c)) {
      out = h.append(out, "\\");
    }

    out = h.append(out, c);
  }
  return out;
}
export function swaps(body_raw, names) {
  try {
    return h.collect(
      h
        .filter_map(h.iter(mention_ids(body_raw)), (id) => {
          try {
            return indexLib.TextSwap.new_(`<#${id}>`, `#${plain(h.requireValue(h.get(names, id)))}`);
          } catch (error) {
            return h.propagate(error);
          }
        })
        .take(indexLib.TextSwap.MAX),
    );
  } catch (error) {
    return h.propagate(error);
  }
}
export function channel_number(room) {
  return h.rsplit(room, ":").next() ?? room;
}
export function widget_id(item) {
  return h.replace(item, "@", "_");
}
export class Edit {
  name = "";
  colour = "";
  inherit = false;
  $name() {
    let name = this.name.trim();
    return !h.is_empty(name) ? (() => uiLib.clip(name, rowsLib.RowMark.NAME_CHARS))() : undefined;
  }
  $colour() {
    return lookLib.own_colour(this.colour);
  }
  $is_empty() {
    return this.$name() == null && this.$colour() == null && !this.inherit;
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
    {
      let value12;
      let colour;
      if (((value12 = this.$colour()), value12 != null) && ((colour = value12), true)) {
        parts = h.append(parts, colour);
      }
    }
    if (this.inherit) {
      parts = h.append(parts, "colours its channels");
    }

    return parts.join(" \u{b7} ");
  }
}
export class Item {
  id = "";
  name = "";
  category = false;
  parent = undefined;
  place = "";
}
export class Opts {
  list = false;
  colour = false;
  name_colour = false;
  tooltip = false;
}
export class Edits {
  host = new hostLib.Host();
  items = [];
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
  $item(id) {
    return h.find(h.iter(this.items), (item) => h.equal(item.id, id));
  }
  $name_of(id) {
    return h.otherwise(
      h.filter(
        h.map(this.$item(id), (item) => h.clone(item.name)),
        (name) => !h.is_empty(name),
      ),
      () => "The channel",
    );
  }
  $opts() {
    return Object.assign(new Opts(), {
      list: this.host.boolean("channel_list"),
      colour: this.host.boolean("change_channel_icon"),
      name_colour: this.host.boolean("change_channel_name"),
      tooltip: this.host.boolean("add_original_tooltip"),
    });
  }
  $list() {
    try {
      let value13 = requestLib.Request.new_("rooms.list", {}).$call();
      if (!(h.has(value13, "ok") && Array.isArray(value13.ok))) {
        return;
      }
      let list = value13.ok;
      let servers14;
      {
        const value15 = requestLib.Request.new_("servers.list", {}).$call();
        if (h.has(value15, "ok") && Array.isArray(value15.ok)) {
          let list16 = value15.ok;
          servers14 = h.collect(
            h.filter_map(h.iter(list16), (s) => {
              try {
                return [h.requireValue(h.as_str(s?.["id"])), h.requireValue(h.as_str(s?.["name"]))];
              } catch (error) {
                return h.propagate(error);
              }
            }),
          );
        } else {
          servers14 = Object.create(null);
        }
      }
      let items = [];
      let seen = [];
      for (const item17 of h.items(list)) {
        let room = item17;
        let value18 = [h.as_str(room?.["id"]), h.as_str(room?.["name"])];
        if (!(value18[0] != null && value18[1] != null)) {
          continue;
        }
        let id = value18[0];
        let name = value18[1];
        let direct = h.as_bool(room?.["dm"]) ?? false;
        items = h.append(
          items,
          Object.assign(new Item(), {
            id: id,
            name: name,
            category: false,
            parent: h.map(h.as_str(room?.["category_id"]), h.to_owned),
            place: (() => {
              if (direct) {
                return "Direct messages";
              } else {
                return h.otherwise(
                  h.clone(h.and_then(h.as_str(room?.["server"]), (id19) => h.get(servers14, id19))),
                  () => "A server",
                );
              }
            })(),
          }),
        );
        {
          let value20;
          let category;
          let label;
          if (
            ((value20 = [h.as_str(room?.["category_id"]), h.as_str(room?.["category_name"])]),
            value20[0] != null && value20[1] != null) &&
            ((category = value20[0]), true) &&
            ((label = value20[1]), true) &&
            h.insert(seen, category)
          ) {
            items = h.append(
              items,
              Object.assign(new Item(), {
                id: category,
                name: label,
                category: true,
                parent: undefined,
                place: "Category",
              }),
            );
          }
        }
      }
      this.items = items;
    } catch (error) {
      return h.propagate(error);
    }
  }
  $apply() {
    let edits = this.$edits();
    let marks = plan(edits, this.items, this.$opts());
    let now = [];
    for (const item21 of h.items(marks)) {
      let mark = item21;
      if (mark.$send()) {
        let id = h.as_str(mark.$request().payload?.["room"]);
        if (id != null) {
          h.insert(now, id);
        }
      }
    }
    for (const item23 of h.items(h.take(this.marked, (next) => (this.marked = next)))) {
      let id = item23;
      if (!h.contains(now, id)) {
        rowsLib.clear(id).$done();
      }
    }
    this.marked = now;
    indexLib.redecorate();
  }
  $label_of(item) {
    let same =
      h
        .filter(
          h.iter(this.items),
          (other) => h.equal(other.name, item.name) && h.equal(other.category, item.category),
        )
        .count() > 1;
    let kind24;
    if (item.category) {
      kind24 = "Category";
    } else {
      kind24 = "";
    }

    {
      const value25 = [same, h.is_empty(kind24)];
      if (value25[0] === true) {
        return `${item.name} · ${item.place}`;
      } else if (value25[0] === false && value25[1] === true) {
        return h.clone(item.name);
      } else if (value25[0] === false && value25[1] === false) {
        return `${item.name} · ${kind24}`;
      }
    }
  }
  $page() {
    let edits = this.$edits();
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Changes are on this computer only. The new name shows in the sidebar and where the channel is mentioned.",
        ),
      ]),
    ];
    rows = h.extended(rows, formLib.sections(SECTIONS));
    let changed = h.collect(
      h.filter(h.iter(edits), (arg26) => {
        let edit = arg26[1];
        return !h.is_empty(edit);
      }),
    );
    let caption27;
    if (h.is_empty(changed)) {
      caption27 = "Changed Channels";
    } else {
      caption27 = `Changed Channels · ${h.len(changed)}`;
    }

    rows = h.append(rows, uiLib.row([uiLib.caption(caption27)]));
    if (h.is_empty(changed)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.empty_state(
            "pencil",
            "No channel changed yet",
            "Pick one below, or right-click a channel and choose Local channel settings.",
          ),
        ]),
      );
    }

    for (const item28 of h.items(changed)) {
      let id = item28[0];
      let edit = item28[1];
      let name = h.otherwise(
        h.map(this.$item(id), (item) => this.$label_of(item)),
        () => `Channel ${channel_number(id)}`,
      );
      let wid = widget_id(id);
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.list_row("", name, edit.$summary(), false, [
            uiLib.small(uiLib.ghost(`open.${wid}`, "Edit")),
            uiLib.small(uiLib.ghost(`remove.${wid}`, "Remove")),
          ]),
        ]),
      );
    }
    if (!h.is_empty(this.items)) {
      let options = h.collect(h.map(h.iter(this.items), (item) => [this.$label_of(item), ""]));
      let value = h.map(this.$item(this.picked), (item) => this.$label_of(item)) ?? "";
      rows = h.append(rows, uiLib.row([uiLib.caption("Edit a channel")]));
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.picker_with_icons("pick", "Channel, category or DM", options, value),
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
            "Every changed channel goes back to how Discord shows it.",
            uiLib.small(uiLib.danger("reset_all", "Reset")),
          ),
        ]),
      );
    }

    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $dialog() {
    let value29 = this.editing;
    if (!(value29 != null)) {
      return;
    }
    let id = value29[0];
    let edit = value29[1];
    let original = this.$name_of(id);
    let category = h.is_some_and(this.$item(id), (item) => item.category) || this.$category_target(id);
    let rows = [
      uiLib.row([
        uiLib.title(
          (() => {
            if (category) {
              return "Local category settings";
            } else {
              return "Local channel settings";
            }
          })(),
        ),
      ]),
      uiLib.row([uiLib.muted(original)]),
    ];
    rows = h.extended(
      rows,
      uiLib.group(
        (() => {
          if (category) {
            return "Category Name";
          } else {
            return "Channel Name";
          }
        })(),
        [uiLib.row([uiLib.input("name", uiLib.clip(original, 64), edit.name)])],
      ),
    );
    rows = h.extended(
      rows,
      uiLib.group("Colour", [
        uiLib.row([uiLib.color("colour", edit.colour)]),
        uiLib.row([uiLib.muted("The name in this colour in the list, and a # mark after it.")]),
      ]),
    );
    if (category) {
      rows = h.append(
        rows,
        uiLib.row([uiLib.toggle("inherit", "Colour its channels the same", edit.inherit)]),
      );
      rows = h.append(rows, uiLib.row([uiLib.muted("A channel with no colour of its own takes this one.")]));
    }

    rows = h.append(rows, uiLib.end_buttons([uiLib.danger("reset", "Reset"), uiLib.primary("save", "Save")]));
    uiLib.dialog(uiLib.tree(rows));
  }
  $category_target(id) {
    return h.any(h.iter(this.items), (item) => item.category && h.equal(item.id, id));
  }
  $open(id, category) {
    if (h.is_empty(id)) {
      return;
    }

    this.confirming = false;
    if (this.$item(id) == null) {
      this.$list();
    }

    if (this.$item(id) == null) {
      let value30;
      let room;
      if (
        ((value30 = requestLib.Request.new_("rooms.get", { room: id }).$call()), h.has(value30, "ok")) &&
        ((room = value30.ok), true)
      ) {
        let name = h.as_str(room?.["name"]) ?? "";
        this.items = h.append(
          this.items,
          Object.assign(new Item(), {
            id: id,
            name: name,
            category: category || (h.as_bool(room?.["category"]) ?? false),
            parent: h.map(h.as_str(room?.["category_id"]), h.to_owned),
            place: "",
          }),
        );
      }
    }

    let edit = h.clone(h.get(this.$edits(), id)) ?? new Edit();
    this.editing = [id, edit];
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
  $id_of_widget(wid) {
    return h.find(
      h.chain(
        h.map(h.iter(this.items), (item) => h.clone(item.id)),
        h.into_keys(this.$edits()),
      ),
      (id) => h.equal(widget_id(id), wid),
    );
  }
  $decorate(request) {
    if (!this.host.boolean("mentions") || !h.contains(request.body_raw, "<#")) {
      return undefined;
    }

    let names = h.dictionary(
      h.map(
        h.filter(h.iter(this.$edits()), (arg32) => {
          let edit = arg32[1];
          return edit.$name() != null;
        }),
        (arg31) => {
          let id = arg31[0];
          let edit = arg31[1];
          return [channel_number(id), edit.$name() ?? ""];
        },
      ),
    );
    let replace = swaps(request.body_raw, names);
    return Object.assign(new indexLib.Decoration(), { replace: replace }).$into_answer();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$list();
    this.$apply();
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    if (this.host.absorb(ctx).touched()) {
      this.$apply();
      this.$page();
    }
  }
  $event(_ctx, _event) {
    this.$list();
    this.$apply();
    return undefined;
  }
  $input(_ctx, input) {
    const value33 = input;
    if (value33?.kind === "menu") {
      let action = value33.action;
      let target = value33.target;
      {
        let category = this.$category_target(target);
        {
          const value34 = h.as_str(action);
          if (value34 === "edit") {
            this.$open(target, category);
          } else if (value34 === "reset") {
            if (this.$remove(target)) {
              this.$redraw();
              uiLib.toast(`Reset ${this.$name_of(target)}`);
            } else {
              uiLib.toast("Nothing to reset here");
            }
          } else {
          }
        }
      }
    } else if (
      value33?.kind === "widget" &&
      (() => {
        let slot = value33.slot;
        let id = value33.id;
        let value = value33.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value33.slot;
      let id = value33.id;
      let value = value33.value;

      if (h.equal(id, "#opened")) {
        this.page_open = true;
        this.$list();
        this.$page();
      } else {
        if (h.equal(id, "pick")) {
          this.picked =
            h.map(
              h.find(h.iter(this.items), (item) => h.equal(this.$label_of(item), value)),
              (item) => h.clone(item.id),
            ) ?? "";
        } else {
          if (h.equal(id, "edit_picked")) {
            let picked = h.clone(this.picked);
            let category = h.is_some_and(this.$item(picked), (item) => item.category);
            this.$open(picked, category);
          } else {
            if (h.equal(id, "reset_all")) {
              this.editing = undefined;
              this.confirming = true;
              uiLib.dialog(
                uiLib.tree([
                  uiLib.row([uiLib.title("Reset all")]),
                  uiLib.row([uiLib.text("Are you sure you want to reset all Channels?")]),
                  uiLib.dialog_buttons(["cancel", "Cancel"], ["reset_all_yes", "Reset"], "danger"),
                ]),
              );
            } else {
              let wid = h.strip_prefix(id, "open.");
              if (wid != null) {
                let room = this.$id_of_widget(wid);
                if (room != null) {
                  let category = h.is_some_and(this.$item(room), (item) => item.category);
                  this.$open(room, category);
                }
              } else {
                let wid = h.strip_prefix(id, "remove.");
                if (wid != null) {
                  {
                    let room = this.$id_of_widget(wid);
                    if (room != null) {
                      this.$remove(room);
                    }
                  }
                  this.$page();
                }
              }
            }
          }
        }
      }
    } else if (
      value33?.kind === "widget" &&
      (() => {
        let slot = value33.slot;
        let id = value33.id;
        return h.equal(slot, "dialog") && this.confirming;
      })()
    ) {
      let slot = value33.slot;
      let id = value33.id;

      this.confirming = false;
      uiLib.clear_slot("dialog");
      if (h.equal(id, "reset_all_yes")) {
        this.$save(Object.create(null));
        this.$apply();
        this.$page();
        uiLib.toast("Reset every changed channel");
      }
    } else if (
      value33?.kind === "widget" &&
      (() => {
        let slot = value33.slot;
        let id = value33.id;
        let value = value33.value;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value33.slot;
      let id = value33.id;
      let value = value33.value;
      {
        let value39 = this.editing;
        if (!(value39 != null)) {
          return;
        }
        let room = value39[0];
        let edit = value39[1];
        {
          const value40 = h.as_str(id);
          if (value40 === "name") {
            edit.name = value;
          } else if (value40 === "colour") {
            let colour = uiLib.hex_colour(value);
            if (colour != null) {
              edit.colour = colour;
            } else {
              if (h.is_empty(value.trim())) {
                edit.colour = h.clear(edit.colour);
              }
            }
          } else if (value40 === "inherit") {
            edit.inherit = !edit.inherit;
            this.$dialog();
          } else if (value40 === "save" || value40 === "reset") {
            let value42 = [h.clone(room), h.clone(edit)];
            let room43 = value42[0];
            let edit44 = value42[1];
            let edits = this.$edits();
            let saved = h.equal(id, "save") && !h.is_empty(edit44);
            if (saved) {
              h.insert(edits, h.clone(room43), edit44);
            } else {
              h.remove(edits, room43);
            }

            this.$save(edits);
            this.editing = undefined;
            uiLib.clear_slot("dialog");
            this.$apply();
            this.$page();
            let name = this.$name_of(room43);
            uiLib.toast(
              (() => {
                if (saved) {
                  return `Saved ${name}'s Local channel settings`;
                } else {
                  return `Reset ${name}`;
                }
              })(),
            );
          } else {
          }
        }
      }
    } else if (
      value33?.kind === "dismissed" &&
      (() => {
        let slot = value33.slot;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value33.slot;

      this.editing = undefined;
      this.confirming = false;
    } else {
    }
  }
}
const plugin = new Edits();
register({
  decorate(request) {
    return plugin.$decorate(h.hydrate(new indexLib.DecorateRequest(), request));
  },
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
