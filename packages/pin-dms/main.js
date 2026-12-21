import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as lookLib from "../../kit/look";
import * as requestLib from "../../kit/request";
import * as rowsLib from "../../kit/rows";
import * as uiLib from "../../kit/ui";
export const SECTIONS = [
  ["Order", ["pin_order", "new_pin_position"]],
  [
    "On a pinned DM",
    [
      "headings",
      "show_category",
      "badge_look",
      "channel_amount",
      "unread_amount",
      "unpin_button",
      "fold_button",
    ],
  ],
  [
    "The other DMs",
    ["can_collapse_dm_section", "dm_section_collapsed", "group_category", "group_category_name"],
  ],
  ["Loading", ["fetch_recent"]],
];
export const BAND = 1000;
export const FIRST = 25;
export const BATCH = 5;
export const GAP_MS = 3_000;
export const DEFAULT_COLOUR = "#99aab5";
export const AUTO_GROUPS = "auto:groups";
export function is_dm(room) {
  return h.starts_with(room, "discord:@me:");
}
export function short(room) {
  return h.rsplit(room, ":").next() ?? room;
}
export function room_of(short1) {
  return `discord:@me:${short1}`;
}
export function next_id(categories) {
  try {
    let top =
      h.max(
        h.filter_map(h.iter(categories), (c) => {
          try {
            return h.ok(h.parse(h.requireValue(h.strip_prefix(c.id, "c"))));
          } catch (error) {
            return h.propagate(error);
          }
        }),
      ) ?? 0;
    return `c${top + 1}`;
  } catch (error) {
    return h.propagate(error);
  }
}
export function category_of(categories, room) {
  return h.position(h.iter(categories), (c) => h.any(h.iter(c.dms), (d) => h.equal(d, room)));
}
export function pin(categories, room, category, top) {
  if (!h.any(h.iter(categories), (c) => h.equal(c.id, category))) {
    return false;
  }

  unpin(categories, room);
  let value2 = h.find(h.iter(categories), (c) => h.equal(c.id, category));
  if (!(value2 != null)) {
    return false;
  }
  let target = value2;
  if (top) {
    h.insert(target.dms, 0, room);
  } else {
    target.dms = h.append(target.dms, room);
  }

  target.collapsed = false;
  return true;
}
export function unpin(categories, room) {
  let had = false;
  for (const item3 of h.items(h.iter(categories))) {
    let category = item3;
    let before = h.len(category.dms);
    h.retain(category.dms, (d) => !h.equal(d, room));
    had |= !h.equal(h.len(category.dms), before);
  }
  return had;
}
export function move_dm(categories, room, step) {
  let value4 = h.find(h.iter(categories), (c) => h.any(h.iter(c.dms), (d) => h.equal(d, room)));
  if (!(value4 != null)) {
    return false;
  }
  let category = value4;
  let at = h.position(h.iter(category.dms), (d) => h.equal(d, room)) ?? 0;
  let to = h.integer(at) + Number(step);
  if (to < 0 || h.integer(to) >= h.len(category.dms)) {
    return false;
  }

  h.swap(category.dms, at, h.integer(to));
  return true;
}
export function move_category(categories, id, step) {
  let value5 = h.position(h.iter(categories), (c) => h.equal(c.id, id));
  if (!(value5 != null)) {
    return false;
  }
  let at = value5;
  let to = h.integer(at) + Number(step);
  if (to < 0 || h.integer(to) >= h.len(categories)) {
    return false;
  }

  h.swap(categories, at, h.integer(to));
  return true;
}
export function listed(category, last, by_last) {
  let dms = h.clone(category.dms);
  if (by_last) {
    h.sort_by_key(dms, (room) => -(h.get(last, room) ?? 0));
  }

  return dms;
}
export function plain_count(n, word) {
  if (h.equal(n, 1)) {
    return `1 ${word}`;
  } else {
    return `${n} ${word}s`;
  }
}
export function plan(categories, dms, last, auto_folded, opts) {
  let by_id = h.dictionary(h.map(h.iter(dms), (dm) => [h.as_str(dm.id), dm]));
  let all = h.clone(categories);
  let pinned = h.unique(h.flat_map(h.iter(categories), (c) => h.map(h.iter(c.dms), h.as_str)));
  {
    let name = opts.groups;
    if (name != null) {
      let rooms = h.collect(
        h.map(
          h.filter(h.iter(dms), (dm) => dm.group && !h.contains(pinned, h.as_str(dm.id))),
          (dm) => h.clone(dm.id),
        ),
      );
      if (!h.is_empty(rooms)) {
        all = h.append(
          all,
          Object.assign(new Category(), {
            id: AUTO_GROUPS,
            name: h.clone(name),
            colour: "",
            collapsed: auto_folded,
            dms: rooms,
          }),
        );
      }
    }
  }
  let marks = [];
  let in_a_category = [];
  for (const item7 of h.items(h.enumerate(h.iter(all)))) {
    let index = item7[0];
    let category = item7[1];
    let automatic = h.equal(category.id, AUTO_GROUPS);
    let shown = h.collect(
      h.filter(h.iter(listed(category, last, opts.last_message && !automatic)), (room) =>
        h.contains_key(by_id, h.as_str(room)),
      ),
    );
    let colour8;
    if (h.is_empty(category.colour)) {
      colour8 = DEFAULT_COLOUR;
    } else {
      colour8 = category.colour;
    }

    let mentions = h.sum(
      h.map(
        h.filter_map(h.iter(shown), (room) => h.get(by_id, h.as_str(room))),
        (dm) => dm.mentions,
      ),
    );
    for (const item9 of h.items(h.enumerate(h.iter(shown)))) {
      let place = item9[0];
      let room = item9[1];
      h.insert(in_a_category, h.clone(room));
      let first = h.equal(place, 0);
      let mark = rowsLib.RowMark.room(room)
        .$order(h.integer(index) * BAND + h.integer(place))
        .$hidden(category.collapsed && !first);
      if (opts.headings) {
        mark = mark.$section(category.name).$section_colour(colour8);
      }

      if (opts.show_category || (first && !opts.headings)) {
        mark = mark.$badge(
          lookLib.MemberBadge.new_(category.name, "normal").$colour(colour8).$look(opts.look),
        );
      }

      if (first) {
        if (category.collapsed) {
          mark = mark.$badge(
            lookLib.MemberBadge.new_(`+${h.len(shown) - 1}`, "muted")
              .$look("Plain")
              .$icon("pin"),
          );
        } else {
          if (opts.amount) {
            mark = mark.$badge(
              lookLib.MemberBadge.new_(h.to_string(h.len(shown)), "muted")
                .$look("Plain")
                .$icon("pin"),
            );
          }
        }

        if (opts.unread && mentions > 0) {
          mark = mark.$badge(lookLib.MemberBadge.new_(h.to_string(mentions), "danger").$icon("at"));
        }

        if (opts.fold_button) {
          let value10 = (() => {
            if (category.collapsed) {
              return ["chevron-right", "Open the category"];
            } else {
              return ["chevron-left", "Fold the category"];
            }
          })();
          let icon = value10[0];
          let label = value10[1];
          mark = mark.$button("fold", icon, label);
        }
      }

      if (opts.unpin_button && !automatic) {
        mark = mark.$button("unpin", "pin-off", "Unpin DM");
      }

      let own11;
      if (automatic) {
        own11 = "Not pinned";
      } else {
        own11 = `${place + 1} of ${h.len(shown)}`;
      }

      mark = mark.$tooltip(`${category.name} · ${plain_count(h.len(shown), "DM")}\n${own11}`);
      marks = h.append(marks, mark);
    }
  }
  if (opts.fold_rest) {
    for (const item12 of h.items(dms)) {
      let dm = item12;
      if (!h.contains(in_a_category, dm.id)) {
        marks = h.append(marks, rowsLib.RowMark.room(dm.id).$hidden(true));
      }
    }
  }

  return marks;
}
export class Category {
  id = "";
  name = "";
  colour = "";
  collapsed = false;
  dms = [];
}
export class Dm {
  id = "";
  name = "";
  group = false;
  mentions = 0;
}
export class Opts {
  last_message = false;
  show_category = false;
  amount = false;
  unread = false;
  unpin_button = false;
  fold_button = false;
  look = new lookLib.BadgeLook();
  fold_rest = false;
  groups = undefined;
  headings = false;
  static default_() {
    return Object.assign(new Opts(), {
      last_message: true,
      show_category: true,
      amount: true,
      unread: true,
      unpin_button: true,
      fold_button: true,
      look: "Tint",
      fold_rest: false,
      groups: undefined,
      headings: true,
    });
  }
}
export class Pins {
  host = new hostLib.Host();
  dms = [];
  last = Object.create(null);
  queue = [];
  marked = [];
  dialog = "None";
  started = false;
  page_open = false;
  static default_() {
    return Object.assign(new Pins(), {
      host: new hostLib.Host(),
      dms: [],
      last: Object.create(null),
      queue: [],
      marked: [],
      dialog: "None",
      started: false,
      page_open: false,
    });
  }
  $categories() {
    return hostLib.get(this.host, "categories") ?? [];
  }
  $save(categories) {
    hostLib.put(this.host, "categories", h.clone(categories));
  }
  $auto_folded() {
    return hostLib.get(this.host, "auto_folded") ?? false;
  }
  $opts() {
    let name = this.host.string("group_category_name");
    return Object.assign(new Opts(), {
      last_message: !h.equal(this.host.string("pin_order"), "custom"),
      show_category: this.host.boolean("show_category"),
      amount: this.host.boolean("channel_amount"),
      unread: this.host.boolean("unread_amount"),
      unpin_button: this.host.boolean("unpin_button"),
      fold_button: this.host.boolean("fold_button"),
      look: lookLib.BadgeLook.parse(this.host.string("badge_look")) ?? "Tint",
      fold_rest: this.host.boolean("can_collapse_dm_section") && this.host.boolean("dm_section_collapsed"),
      groups: this.host.boolean("group_category")
        ? (() => {
            if (h.is_empty(name.trim())) {
              return "Groups";
            } else {
              return name;
            }
          })()
        : undefined,
      headings: this.host.boolean("headings"),
    });
  }
  $name_of(room) {
    return h.otherwise(
      h.filter(
        h.map(
          h.find(h.iter(this.dms), (dm) => h.equal(dm.id, room)),
          (dm) => h.clone(dm.name),
        ),
        (name) => !h.is_empty(name),
      ),
      () => "This DM",
    );
  }
  $list_dms() {
    try {
      let value13;
      let list;
      if (
        ((value13 = requestLib.Request.new_("rooms.list", {}).$call()),
        h.has(value13, "ok") && Array.isArray(value13.ok)) &&
        ((list = value13.ok), true)
      ) {
        this.dms = h.collect(
          h.filter_map(
            h.filter(h.iter(list), (room) => h.as_bool(room?.["dm"]) ?? false),
            (room) => {
              try {
                return Object.assign(new Dm(), {
                  id: h.requireValue(h.as_str(room?.["id"])),
                  name: h.as_str(room?.["name"]) ?? "",
                  group: h.as_bool(room?.["group"]) ?? false,
                  mentions: h.as_u64(room?.["mentions"]) ?? 0,
                });
              } catch (error) {
                return h.propagate(error);
              }
            },
          ),
        );
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $apply() {
    this.$list_dms();
    let marks = plan(this.$categories(), this.dms, this.last, this.$auto_folded(), this.$opts());
    let now = [];
    for (const item14 of h.items(marks)) {
      let mark = item14;
      if (mark.$send()) {
        let value15;
        let room;
        if (
          ((value15 = h.as_str(mark.$request().payload?.["room"])), value15 != null) &&
          ((room = value15), true)
        ) {
          now = h.append(now, room);
        }
      }
    }
    for (const item16 of h.items(h.take(this.marked, (next) => (this.marked = next)))) {
      let room = item16;
      if (!h.contains(now, room)) {
        rowsLib.clear(room).$done();
      }
    }
    this.marked = now;
  }
  $next_batch() {
    let take = Math.min(BATCH, h.len(this.queue));
    for (const item17 of h.items(h.collect(h.drain(this.queue, h.range(0, take))))) {
      let room = item17;
      {
        let answer = this.host.ask("messages.history", { room: room, limit: 1 }, `h:${room}`);
        if (answer != null) {
          this.$keep(room, answer);
        }
      }
    }
    if (!h.is_empty(this.queue)) {
      h.timers_after(GAP_MS, "batch");
    }
  }
  $keep(room, answer) {
    let value19;
    let list;
    let value20;
    let at;
    if (
      ((value19 = answer), h.has(value19, "ok") && Array.isArray(value19.ok)) &&
      ((list = value19.ok), true) &&
      ((value20 = h.and_then(h.last(list), (message) => h.as_u64(message?.["at"]))), value20 != null) &&
      ((at = value20), true)
    ) {
      const known = this.last[room] ?? 0;
      this.last[room] = Math.max(known, at);
    }
  }
  $redraw() {
    if (this.page_open) {
      this.$page();
    }

    {
      let value21;
      let room;
      if (((value21 = this.dialog), value21?.variant === "Pin") && ((room = value21.data), true)) {
        this.$pin_dialog(room);
      }
    }
  }
  $close() {
    this.dialog = "None";
    uiLib.clear_slot("dialog");
  }
  $pin_dialog(room) {
    let categories = this.$categories();
    let name = this.$name_of(room);
    let rows = [uiLib.row([uiLib.title("Pin DM")]), uiLib.row([uiLib.muted(name)])];
    let current = category_of(categories, room);
    let custom = h.equal(this.host.string("pin_order"), "custom");
    {
      const value22 = current;
      if (value22 != null) {
        let at = value22;
        {
          let category = categories[at];
          rows = h.append(rows, uiLib.row([uiLib.icon_text("pin", `Pinned in ${category.name}`)]));
          if (custom) {
            let place = h.position(h.iter(category.dms), (d) => h.equal(d, room)) ?? 0;
            rows = h.append(
              rows,
              uiLib.row([
                uiLib.enabled(uiLib.secondary("up", "Move up"), place > 0),
                uiLib.enabled(uiLib.secondary("down", "Move down"), place + 1 < h.len(category.dms)),
              ]),
            );
          }

          let others = h.collect(h.filter(h.iter(categories), (c) => !h.equal(c.id, category.id)));
          if (!h.is_empty(others)) {
            rows = h.append(rows, uiLib.row([uiLib.caption("Move to")]));
            for (const item23 of h.items(others)) {
              let other = item23;
              rows = h.append(
                rows,
                uiLib.row([
                  uiLib.list_row("", other.name, plain_count(h.len(other.dms), "DM"), false, [
                    uiLib.small(uiLib.secondary(`pin.${other.id}`, "Move here")),
                  ]),
                ]),
              );
            }
          }

          rows = h.append(rows, uiLib.row([uiLib.danger("unpin", "Unpin DM")]));
        }
      } else if (value22 == null) {
        rows = h.append(rows, uiLib.row([uiLib.caption("Pin to")]));
        for (const item24 of h.items(categories)) {
          let category = item24;
          rows = h.append(
            rows,
            uiLib.row([
              uiLib.list_row("", category.name, plain_count(h.len(category.dms), "DM"), false, [
                uiLib.small(uiLib.secondary(`pin.${category.id}`, "Pin here")),
              ]),
            ]),
          );
        }
        rows = h.append(rows, uiLib.row([uiLib.primary("new", "Add category")]));
      }
    }
    if (this.host.boolean("can_collapse_dm_section")) {
      let folded = this.host.boolean("dm_section_collapsed");
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.secondary(
            "rest",
            (() => {
              if (folded) {
                return "Show the other DMs";
              } else {
                return "Fold the other DMs away";
              }
            })(),
          ),
        ]),
      );
    }

    rows = h.append(rows, uiLib.end_buttons([uiLib.ghost("close", "Done")]));
    uiLib.dialog(uiLib.tree(rows));
  }
  $form_dialog() {
    let value25 = this.dialog;
    if (!(value25?.variant === "Form")) {
      return;
    }
    let room = value25.room;
    let edit = value25.edit;
    let name = value25.name;
    let colour = value25.colour;
    let title26;
    if (edit != null) {
      title26 = "Edit Category";
    } else {
      title26 = "New Category";
    }

    let rows = [uiLib.row([uiLib.title(title26)])];
    {
      let room28 = room;
      if (room28 != null) {
        rows = h.append(rows, uiLib.row([uiLib.muted(`Pins ${this.$name_of(room28)}`)]));
      }
    }
    rows = h.extended(rows, uiLib.group("Name", [uiLib.row([uiLib.input("name", "Category name", name)])]));
    rows = h.extended(rows, uiLib.group("Colour", [uiLib.row([uiLib.color("colour", colour)])]));
    let label29;
    if (edit != null) {
      label29 = "Save";
    } else {
      label29 = "Create";
    }

    rows = h.append(rows, uiLib.dialog_buttons(["cancel", "Cancel"], ["save", label29], "primary"));
    uiLib.dialog(uiLib.tree(rows));
  }
  $open_form(room, edit) {
    let categories = this.$categories();
    let value31 = (() => {
      const value30 = h.and_then(edit, (id) => h.find(h.iter(categories), (c) => h.equal(c.id, id)));
      if (value30 != null) {
        let category = value30;
        return [
          h.clone(category.name),
          (() => {
            if (h.is_empty(category.colour)) {
              return DEFAULT_COLOUR;
            } else {
              return h.clone(category.colour);
            }
          })(),
        ];
      } else if (value30 == null) {
        return [`Pin Category ${h.len(categories) + 1}`, DEFAULT_COLOUR];
      }
    })();
    let name = value31[0];
    let colour = value31[1];
    this.dialog = { variant: "Form", ...{ room: room, edit: edit, name: name, colour: colour } };
    this.$form_dialog();
  }
  $page() {
    let categories = this.$categories();
    let custom = h.equal(this.host.string("pin_order"), "custom");
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Right-click a DM and choose Pin DM, or start a category here. Each category is a heading on the DM home, with its DMs under it.",
        ),
      ]),
    ];
    rows = h.extended(rows, formLib.sections(SECTIONS));
    let caption32;
    if (h.is_empty(categories)) {
      caption32 = "Categories";
    } else {
      caption32 = `Categories · ${h.len(categories)}`;
    }

    rows = h.append(rows, uiLib.row([uiLib.caption(caption32)]));
    if (h.is_empty(categories)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.empty_state(
            "pin",
            "Nothing pinned yet",
            "Right-click a DM and choose Pin DM, or start a category below.",
          ),
        ]),
      );
    }

    for (const item33 of h.items(h.enumerate(h.iter(categories)))) {
      let at = item33[0];
      let category = item33[1];
      let sub = `${(() => {
        if (h.is_empty(category.colour)) {
          return DEFAULT_COLOUR;
        } else {
          return category.colour;
        }
      })()} · ${plain_count(h.len(category.dms), "DM")}`;
      let id = category.id;
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.list_row("", category.name, sub, false, [
            uiLib.small(uiLib.ghost(`edit.${id}`, "Edit")),
            uiLib.small(uiLib.enabled(uiLib.ghost(`cup.${id}`, "Up"), at > 0)),
            uiLib.small(uiLib.enabled(uiLib.ghost(`cdown.${id}`, "Down"), at + 1 < h.len(categories))),
            uiLib.small(
              uiLib.ghost(
                `fold.${id}`,
                (() => {
                  if (category.collapsed) {
                    return "Open";
                  } else {
                    return "Fold";
                  }
                })(),
              ),
            ),
            uiLib.small(uiLib.danger(`delete.${id}`, "Delete")),
          ]),
        ]),
      );
      for (const item34 of h.items(h.enumerate(h.iter(listed(category, this.last, !custom))))) {
        let place = item34[0];
        let room = item34[1];
        let actions = [];
        if (custom) {
          let stored = h.position(h.iter(category.dms), (d) => h.equal(d, room)) ?? 0;
          actions = h.append(
            actions,
            uiLib.small(uiLib.enabled(uiLib.ghost(`dup.${short(room)}`, "Up"), stored > 0)),
          );
          actions = h.append(
            actions,
            uiLib.small(
              uiLib.enabled(uiLib.ghost(`ddown.${short(room)}`, "Down"), stored + 1 < h.len(category.dms)),
            ),
          );
        }

        actions = h.append(actions, uiLib.small(uiLib.ghost(`unpin.${short(room)}`, "Unpin")));
        rows = h.append(
          rows,
          uiLib.row([
            uiLib.list_row("", this.$name_of(room), `${place + 1} of ${h.len(category.dms)}`, true, actions),
          ]),
        );
      }
    }
    rows = h.append(rows, uiLib.row([uiLib.primary("newcat", "New category")]));
    if (!h.is_empty(categories)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.setting(
            "Unpin all",
            "Every pinned DM goes back to the DM list; the categories go too.",
            uiLib.small(uiLib.danger("unpin_all", "Unpin all")),
          ),
        ]),
      );
    }

    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $pinned(room, category) {
    let categories = this.$categories();
    let top = h.equal(this.host.string("new_pin_position"), "top");
    if (pin(categories, room, category, top)) {
      let name =
        h.map(
          h.find(h.iter(categories), (c) => h.equal(c.id, category)),
          (c) => h.clone(c.name),
        ) ?? "";
      this.$save(categories);
      uiLib.toast(`Pinned ${this.$name_of(room)} in ${name}`);
    }

    this.$apply();
  }
  $unpinned(room) {
    let categories = this.$categories();
    let had = unpin(categories, room);
    if (had) {
      this.$save(categories);
      this.$apply();
    }

    return had;
  }
  $fold(id) {
    let categories = this.$categories();
    if (h.equal(id, AUTO_GROUPS)) {
      let now = !this.$auto_folded();
      hostLib.put(this.host, "auto_folded", now);
    } else {
      let value35;
      let category;
      if (
        ((value35 = h.find(h.iter(categories), (c) => h.equal(c.id, id))), value35 != null) &&
        ((category = value35), true)
      ) {
        category.collapsed = !category.collapsed;
        this.$save(categories);
      }
    }

    this.$apply();
  }
  $category_id_of(room) {
    let categories = this.$categories();
    {
      let at = category_of(categories, room);
      if (at != null) {
        return h.clone(categories[at].id);
      }
    }
    let opts = this.$opts();
    let pinned = h.unique(h.flat_map(h.iter(categories), (c) => h.map(h.iter(c.dms), h.as_str)));
    return opts.groups != null &&
      h.any(h.iter(this.dms), (dm) => h.equal(dm.id, room) && dm.group && !h.contains(pinned, room))
      ? (() => AUTO_GROUPS)()
      : undefined;
  }
  $pin_widget(room, id) {
    const value37 = id;
    if (value37 === "close") {
      this.$close();
    } else if (value37 === "new") {
      this.$open_form(room, undefined);
    } else if (value37 === "unpin") {
      if (this.$unpinned(room)) {
        uiLib.toast(`Unpinned ${this.$name_of(room)}`);
      }

      this.$close();
    } else if (value37 === "up" || value37 === "down") {
      let categories = this.$categories();
      if (
        move_dm(
          categories,
          room,
          (() => {
            if (h.equal(id, "up")) {
              return -1;
            } else {
              return 1;
            }
          })(),
        )
      ) {
        this.$save(categories);
        this.$apply();
      }

      this.$redraw();
    } else if (value37 === "rest") {
      let now = !this.host.boolean("dm_section_collapsed");
      this.host.set("dm_section_collapsed", now);
      this.$apply();
      this.$redraw();
    } else {
      let other = value37;

      let category = h.strip_prefix(other, "pin.");
      if (category != null) {
        this.$pinned(room, category);
        this.$redraw();
      }
    }
  }
  $form_widget(id, value) {
    let value39 = this.dialog;
    if (!(value39?.variant === "Form")) {
      return;
    }
    let room = value39.room;
    let edit = value39.edit;
    let name = value39.name;
    let colour = value39.colour;
    {
      const value40 = id;
      if (value40 === "name") {
        value39.name = value;
      } else if (value40 === "colour") {
        let whole = uiLib.hex_colour(value);
        if (whole != null) {
          value39.colour = whole;
        }
      } else if (value40 === "cancel") {
        this.$close();
      } else if (value40 === "save") {
        let value42 = [h.clone(room), h.clone(edit), name.trim(), h.clone(colour)];
        let room43 = value42[0];
        let edit44 = value42[1];
        let name45 = value42[2];
        let colour46 = value42[3];
        if (h.is_empty(name45)) {
          uiLib.toast("A category needs a name");
          return;
        }

        let categories = this.$categories();
        let target47;
        {
          const value48 = edit44;
          if (value48 != null) {
            let id49 = value48;

            {
              let value50;
              let category;
              if (
                ((value50 = h.find(h.iter(categories), (c) => h.equal(c.id, id49))), value50 != null) &&
                ((category = value50), true)
              ) {
                category.name = name45;
                category.colour = colour46;
              }
            }
            target47 = id49;
          } else if (value48 == null) {
            let id51 = next_id(categories);
            categories = h.append(
              categories,
              Object.assign(new Category(), {
                id: h.clone(id51),
                name: name45,
                colour: colour46,
                collapsed: false,
                dms: [],
              }),
            );
            target47 = id51;
          }
        }
        this.$save(categories);
        let pinned_room = room43;
        this.$close();
        {
          let room53 = pinned_room;
          if (room53 != null) {
            this.$pinned(room53, target47);
          } else {
            this.$apply();
          }
        }
        this.$redraw();
      } else {
      }
    }
  }
  $page_widget(id) {
    {
      const value54 = id;
      if (value54 === "#opened") {
        this.page_open = true;
        this.$list_dms();
      } else if (value54 === "newcat") {
        return this.$open_form(undefined, undefined);
      } else if (value54 === "unpin_all") {
        this.dialog = "UnpinAll";
        uiLib.dialog(
          uiLib.tree([
            uiLib.row([uiLib.title("Unpin all")]),
            uiLib.row([uiLib.text("Are you sure you want to unpin all pinned DMs?")]),
            uiLib.dialog_buttons(["cancel", "Cancel"], ["unpin_all_yes", "Unpin all"], "danger"),
          ]),
        );
        return;
      } else {
        let categories = this.$categories();
        let changed55;
        {
          let category = h.strip_prefix(id, "edit.");
          if (category != null) {
            return this.$open_form(undefined, category);
          } else {
            let category = h.strip_prefix(id, "cup.");
            if (category != null) {
              changed55 = move_category(categories, category, -1);
            } else {
              let category = h.strip_prefix(id, "cdown.");
              if (category != null) {
                changed55 = move_category(categories, category, 1);
              } else {
                let category = h.strip_prefix(id, "fold.");
                if (category != null) {
                  return this.$fold_and_page(category);
                } else {
                  let category = h.strip_prefix(id, "delete.");
                  if (category != null) {
                    let before = h.len(categories);
                    h.retain(categories, (c) => !h.equal(c.id, category));
                    changed55 = !h.equal(h.len(categories), before);
                  } else {
                    let room = h.strip_prefix(id, "dup.");
                    if (room != null) {
                      changed55 = move_dm(categories, room_of(room), -1);
                    } else {
                      let room = h.strip_prefix(id, "ddown.");
                      if (room != null) {
                        changed55 = move_dm(categories, room_of(room), 1);
                      } else {
                        let room = h.strip_prefix(id, "unpin.");
                        if (room != null) {
                          changed55 = unpin(categories, room_of(room));
                        } else {
                          changed55 = false;
                        }
                      }
                    }
                  }
                }
              }
            }
          }
        }
        if (changed55) {
          this.$save(categories);
          this.$apply();
        }
      }
    }
    this.$page();
  }
  $fold_and_page(id) {
    this.$fold(id);
    this.$page();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    if (!this.started) {
      this.started = true;
      this.$list_dms();
      if (this.host.boolean("fetch_recent")) {
        let listed64 = h.collect(h.map(h.iter(this.dms), (dm) => h.clone(dm.id)));
        let pinned = h.collect(
          h.filter(
            h.flat_map(h.iter(this.$categories()), (c) => h.clone(c.dms)),
            (room) => h.contains(listed64, room),
          ),
        );
        this.queue = h.collect(h.iter(pinned).take(FIRST));
        this.$next_batch();
      }
    }

    this.$apply();
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let changed = answers.touched();
    for (const item65 of h.items(answers.replies)) {
      let tag = item65[0];
      let answer = item65[1];
      {
        let room = h.strip_prefix(tag, "h:");
        if (room != null) {
          this.$keep(room, answer);
          changed = true;
        }
      }
    }
    if (changed) {
      this.$apply();
      this.$page();
    }
  }
  $event(_ctx, event) {
    let value67 = h.map(
      h.filter(event.room, (room) => is_dm(room)),
      h.to_owned,
    );
    if (!(value67 != null)) {
      return undefined;
    }
    let room = value67;
    {
      let value68;
      let message;
      if (((value68 = h.message(event)), value68 != null) && ((message = value68), true)) {
        let view = message ?? null;
        {
          let value69;
          let at;
          if (((value69 = h.as_u64(view?.["at"])), value69 != null) && ((at = value69), true)) {
            const known = this.last[room] ?? 0;
            this.last[room] = Math.max(known, at);
          }
        }
      }
    }
    this.$apply();
    return undefined;
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "batch")) {
      this.$next_batch();
      this.$apply();
    }

    return undefined;
  }
  $input(_ctx, input) {
    {
      let press = rowsLib.RowPress.of(input);
      if (press != null) {
        {
          const value71 = h.as_str(press.button);
          if (value71 === "unpin") {
            if (this.$unpinned(press.room)) {
              uiLib.toast(`Unpinned ${this.$name_of(press.room)}`);
            }
          } else if (value71 === "fold") {
            let id = this.$category_id_of(press.room);
            if (id != null) {
              this.$fold(id);
            }
          } else {
          }
        }
        this.$redraw();
        return;
      }
    }
    {
      const value73 = input;
      if (
        value73?.kind === "menu" &&
        (() => {
          let action = value73.action;
          let target = value73.target;
          return h.equal(action, "pin");
        })()
      ) {
        let action = value73.action;
        let target = value73.target;

        this.$list_dms();
        this.dialog = { variant: "Pin", data: h.clone(target) };
        this.$pin_dialog(target);
      } else if (
        value73?.kind === "widget" &&
        (() => {
          let slot = value73.slot;
          let id = value73.id;
          return h.equal(slot, "settings.page");
        })()
      ) {
        let slot = value73.slot;
        let id = value73.id;
        this.$page_widget(id);
      } else if (
        value73?.kind === "widget" &&
        (() => {
          let slot = value73.slot;
          let id = value73.id;
          let value = value73.value;
          return h.equal(slot, "dialog");
        })()
      ) {
        let slot = value73.slot;
        let id = value73.id;
        let value = value73.value;
        {
          const value74 = this.dialog;
          if (value74?.variant === "Pin") {
            let room = value74.data;
            {
              let room75 = h.clone(room);
              this.$pin_widget(room75, id);
            }
          } else if (value74?.variant === "Form") {
            this.$form_widget(id, value);
          } else if (value74 === "UnpinAll") {
            if (h.equal(id, "unpin_all_yes")) {
              this.$save([]);
              this.$apply();
              uiLib.toast("Unpinned every DM");
            }

            this.$close();
            this.$redraw();
          } else if (value74 === "None") {
          }
        }
      } else if (
        value73?.kind === "dismissed" &&
        (() => {
          let slot = value73.slot;
          return h.equal(slot, "dialog");
        })()
      ) {
        let slot = value73.slot;
        this.dialog = "None";
      } else {
      }
    }
  }
}
const plugin = Pins.default_();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
