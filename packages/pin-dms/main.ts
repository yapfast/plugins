import { register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, getStored, putStored } from "../../kit/host";
import { BadgeLook, MemberBadge } from "../../kit/look";
import { Request } from "../../kit/request";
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

export function isDm(room: string) {
  return room.startsWith("discord:@me:");
}

/** A DM's room id as a widget id may carry it (an id takes no `@`): its channel number. */
export function short(room: string) {
  return h.rsplit(room, ":").next() ?? room;
}

/** The room a widget id's channel number names. */
export function roomOf(nextShort: string) {
  return `discord:@me:${nextShort}`;
}

export function next_id(categories: Category[]) {
  try {
    const top =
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

export function categoryOf(categories: Category[], room: string) {
  return h.position(h.iter(categories), (c) => c.dms.some((d) => d === room));
}

/** Pins `room` into `category`, to the end or the start of its order, taking it out of any other. */
export function pin(categories: Category[], room: string, category: string, top: boolean) {
  if (!categories.some((c) => c.id === category)) return false;

  unpin(categories, room);
  const findResult = categories.find((c) => c.id === category);
  if (findResult == null) return false;
  const target = findResult;
  if (top) {
    h.insert(target.dms, 0, room);
  } else {
    target.dms = h.append(target.dms, room);
  }
  target.collapsed = false;
  return true;
}

export function unpin(categories: Category[], room: string) {
  let had = false;
  for (const category of h.items(h.iter(categories))) {
    const before = h.len(category.dms);
    h.retain(category.dms, (d) => !h.equal(d, room));
    had = !h.equal(h.len(category.dms), before) || had;
  }
  return had;
}

/** Moves a pinned DM one place up (-1) or down (1) within its category's own order. */
export function moveDm(categories: Category[], room: string, step: number) {
  const findResult = categories.find((c) => c.dms.some((d) => d === room));
  if (findResult == null) return false;
  const category = findResult;
  const at = h.position(h.iter(category.dms), (d) => h.equal(d, room)) ?? 0;
  const to = Math.trunc(at) + Number(step);
  if (to < 0 || Math.trunc(to) >= h.len(category.dms)) return false;
  h.swap(category.dms, at, Math.trunc(to));
  return true;
}

export function moveCategory(categories: Category[], id: string, step: number) {
  const positionResult = h.position(h.iter(categories), (c) => c.id === id);
  if (positionResult == null) return false;
  const at = positionResult;
  const to = Math.trunc(at) + Number(step);
  if (to < 0 || Math.trunc(to) >= categories.length) return false;
  h.swap(categories, at, Math.trunc(to));
  return true;
}

/** A category's DMs in the order they are listed: by the last message, newest first (a DM nothing is known of keeps its place after those that are known), or by hand. */
export function listed(category: Category, last: Record<string, number>, byLast: boolean) {
  const dms = h.clone(category.dms);
  if (byLast) {
    h.sort_by_key(dms, (room) => -(h.get(last, room) ?? 0));
  }
  return dms;
}

export function plainCount(n: number, word: string) {
  if (n === 1) return `1 ${word}`;
  return `${n} ${word}s`;
}

/** Every mark the pinned DMs, the group category and a folded-away rest ask for. `dms` is what the sidebar lists; a pinned DM it doesn't list (a closed one) is left alone. */
export function plan(
  categories: Category[],
  dms: Dm[],
  last: Record<string, number>,
  autoFolded: boolean,
  opts: Opts,
) {
  const byId = h.dictionary(h.map(h.iter(dms), (dm) => [dm.id, dm]));
  let all = h.clone(categories);
  const pinned = h.unique(h.flat_map(h.iter(categories), (c) => h.map(h.iter(c.dms), h.as_str)));
  {
    const name = opts.groups;
    if (name != null) {
      const rooms = h.collect(
        h.map(
          h.filter(h.iter(dms), (dm) => dm.group && !h.contains(pinned, dm.id)),
          (dm) => dm.id,
        ),
      );
      if (rooms.length !== 0) {
        all = h.append(
          all,
          Object.assign(new Category(), {
            id: AUTO_GROUPS,
            name,
            colour: "",
            collapsed: autoFolded,
            dms: rooms,
          }),
        );
      }
    }
  }
  let marks = [];
  const inACategory: string[] = [];
  for (const item of h.items(h.enumerate(h.iter(all)))) {
    const [index, category] = item;
    const automatic = h.equal(category.id, AUTO_GROUPS);
    const shown = h.collect(
      h.filter(h.iter(listed(category, last, opts.last_message && !automatic)), (room) =>
        h.contains_key(byId, h.as_str(room)),
      ),
    );
    const colour = h.is_empty(category.colour) ? DEFAULT_COLOUR : category.colour;
    const mentions = h.sum(
      h.map(
        h.filter_map(h.iter(shown), (room) => h.get(byId, h.as_str(room))),
        (dm) => dm.mentions,
      ),
    );
    for (const nextItem of h.items(h.enumerate(h.iter(shown)))) {
      const [place, room] = nextItem;
      h.insert(inACategory, h.clone(room));
      const first = place === 0;
      let mark = rowsLib.RowMark.room(room)
        .withOrder(h.integer(index) * BAND + h.integer(place))
        .withHidden(category.collapsed && !first);
      if (opts.headings) {
        mark = mark.withSection(category.name).sectionColour(colour);
      }
      if (opts.show_category || (first && !opts.headings)) {
        mark = mark.badge(MemberBadge.create(category.name, "normal").withColour(colour).withLook(opts.look));
      }
      if (first) {
        if (category.collapsed) {
          mark = mark.badge(
            MemberBadge.create(`+${shown.length - 1}`, "muted")
              .withLook("Plain")
              .withIcon("pin"),
          );
        } else if (opts.amount) {
          mark = mark.badge(
            MemberBadge.create(h.to_string(shown.length), "muted").withLook("Plain").withIcon("pin"),
          );
        }
        if (opts.unread && mentions > 0) {
          mark = mark.badge(MemberBadge.create(h.to_string(mentions), "danger").withIcon("at"));
        }
        if (opts.fold_button) {
          const entry = category.collapsed
            ? ["chevron-right", "Open the category"]
            : ["chevron-left", "Fold the category"];
          const [icon, label] = entry;
          mark = mark.button("fold", icon, label);
        }
      }
      if (opts.unpin_button && !automatic) {
        mark = mark.button("unpin", "pin-off", "Unpin DM");
      }
      const own = automatic ? "Not pinned" : `${place + 1} of ${shown.length}`;
      mark = mark.withTooltip(`${category.name} · ${plainCount(shown.length, "DM")}\n${own}`);
      marks = h.append(marks, mark);
    }
  }
  if (opts.fold_rest) {
    for (const item of dms) {
      const dm = item;
      if (!h.contains(inACategory, dm.id)) {
        marks = h.append(marks, rowsLib.RowMark.room(dm.id).withHidden(true));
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

  /** Room ids, in the order they were pinned or moved to. */
  dms: string[] = [];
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
  look = new BadgeLook();
  fold_rest = false;
  groups: string | undefined = undefined;

  /** Each category as a section heading on the DM home (host-r20). */
  headings = false;

  static defaults() {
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
  host = new Host();
  dms: Dm[] = [];
  last: Record<string, number> = Object.create(null);
  queue: string[] = [];
  marked: string[] = [];
  dialog:
    | "None"
    | "UnpinAll"
    | {
        variant: "Pin";
        data: string;
      }
    | {
        variant: "Form";
        room?: string;
        edit?: string;
        name: string;
        colour: string;
      } = "None";
  started = false;
  page_open = false;

  static defaults() {
    return Object.assign(new Pins(), {
      host: new Host(),
      dms: [],
      last: Object.create(null),
      queue: [],
      marked: [],
      dialog: "None",
      started: false,
      page_open: false,
    });
  }

  categories() {
    return getStored(this.host, "categories") ?? [];
  }

  save(categories: Category[]) {
    putStored(this.host, "categories", h.clone(categories));
  }

  autoFolded() {
    return getStored(this.host, "auto_folded") ?? false;
  }

  opts() {
    const name = this.host.string("group_category_name");
    return Object.assign(new Opts(), {
      last_message: this.host.string("pin_order") !== "custom",
      show_category: this.host.boolean("show_category"),
      amount: this.host.boolean("channel_amount"),
      unread: this.host.boolean("unread_amount"),
      unpin_button: this.host.boolean("unpin_button"),
      fold_button: this.host.boolean("fold_button"),
      look: BadgeLook.parse(this.host.string("badge_look")) ?? "Tint",
      fold_rest: this.host.boolean("can_collapse_dm_section") && this.host.boolean("dm_section_collapsed"),
      groups: this.host.boolean("group_category") ? (name.trim().length === 0 ? "Groups" : name) : undefined,
      headings: this.host.boolean("headings"),
    });
  }

  nameOf(room: string) {
    return h.otherwise(
      h.filter(
        h.map(
          this.dms.find((dm) => dm.id === room),
          (dm) => h.clone(dm.name),
        ),
        (name) => !h.is_empty(name),
      ),
      () => "This DM",
    );
  }

  listDms() {
    try {
      const callResult = Request.create("rooms.list", {}).call();
      if (h.has(callResult, "ok") && Array.isArray(callResult.ok)) {
        const list = callResult.ok;
        this.dms = h.collect(
          h.filter_map(
            h.filter(h.iter(list), (room) => h.as_bool(h.get(room, "dm")) ?? false),
            (room) => {
              try {
                return Object.assign(new Dm(), {
                  id: h.requireValue(h.as_str(h.get(room, "id"))),
                  name: h.as_str(h.get(room, "name")) ?? "",
                  group: h.as_bool(h.get(room, "group")) ?? false,
                  mentions: h.as_u64(h.get(room, "mentions")) ?? 0,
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

  /** Marks every DM the plan names, and takes the marks back from the ones it no longer does. */
  apply() {
    this.listDms();
    const marks = plan(this.categories(), this.dms, this.last, this.autoFolded(), this.opts());
    let now = [];
    for (const mark of h.items(marks)) {
      if (mark.send()) {
        const asStrResult = h.as_str(mark.request().payload?.room);
        if (asStrResult != null) {
          const room = asStrResult;
          now = h.append(now, room);
        }
      }
    }
    for (const item of h.items(h.take(this.marked, (next) => (this.marked = next)))) {
      const room = item;
      if (!h.contains(now, room)) {
        rowsLib.clear(room).done();
      }
    }
    this.marked = now;
  }

  nextBatch() {
    const take = Math.min(BATCH, this.queue.length);
    for (const item of h.collect(h.drain(this.queue, h.range(0, take)))) {
      const room = item;
      const answer = this.host.ask(
        "messages.history",
        {
          room,
          limit: 1,
        },
        `h:${room}`,
      );
      if (answer != null) {
        this.keep(room, answer);
      }
    }
    if (this.queue.length !== 0) {
      h.timers_after(GAP_MS, "batch");
    }
  }

  keep(room: string, answer: Answer) {
    let entry;
    let at;
    if (h.has(answer, "ok") && Array.isArray(answer.ok)) {
      const list = answer.ok;
      if (
        ((entry = h.and_then(h.last(list), (message) => h.as_u64(message?.at))), entry != null) &&
        ((at = entry), true)
      ) {
        const known = this.last[room] ?? 0;
        this.last[room] = Math.max(known, at);
      }
    }
  }

  redraw() {
    if (this.page_open) {
      this.page();
    }
    const dialog = this.dialog;
    if (typeof dialog !== "string" && dialog?.variant === "Pin") {
      const room = dialog.data;
      this.pinDialog(room);
    }
  }

  close() {
    this.dialog = "None";
    uiLib.clear_slot("dialog");
  }

  pinDialog(room: string) {
    const categories = this.categories();
    const name = this.nameOf(room);
    let rows = [uiLib.row([uiLib.title("Pin DM")]), uiLib.row([uiLib.muted(name)])];
    const current = categoryOf(categories, room);
    const custom = this.host.string("pin_order") === "custom";
    if (current != null) {
      const category = categories[current];
      rows.push(uiLib.row([uiLib.icon_text("pin", `Pinned in ${category.name}`)]));
      if (custom) {
        const place = h.position(h.iter(category.dms), (d) => h.equal(d, room)) ?? 0;
        rows.push(
          uiLib.row([
            uiLib.enabled(uiLib.secondary("up", "Move up"), place > 0),
            uiLib.enabled(uiLib.secondary("down", "Move down"), place + 1 < h.len(category.dms)),
          ]),
        );
      }
      const others = h.collect(h.filter(h.iter(categories), (c) => !h.equal(c.id, category.id)));
      if (others.length !== 0) {
        rows.push(uiLib.row([uiLib.caption("Move to")]));
        for (const other of others) {
          rows.push(
            uiLib.row([
              uiLib.list_row("", other.name, plainCount(h.len(other.dms), "DM"), false, [
                uiLib.small(uiLib.secondary(`pin.${other.id}`, "Move here")),
              ]),
            ]),
          );
        }
      }
      rows.push(uiLib.row([uiLib.danger("unpin", "Unpin DM")]));
    } else {
      rows.push(uiLib.row([uiLib.caption("Pin to")]));
      for (const item of h.items(categories)) {
        const category = item;
        rows.push(
          uiLib.row([
            uiLib.list_row("", category.name, plainCount(h.len(category.dms), "DM"), false, [
              uiLib.small(uiLib.secondary(`pin.${category.id}`, "Pin here")),
            ]),
          ]),
        );
      }
      rows.push(uiLib.row([uiLib.primary("new", "Add category")]));
    }
    if (this.host.boolean("can_collapse_dm_section")) {
      const folded = this.host.boolean("dm_section_collapsed");
      rows.push(
        uiLib.row([uiLib.secondary("rest", folded ? "Show the other DMs" : "Fold the other DMs away")]),
      );
    }
    rows.push(uiLib.end_buttons([uiLib.ghost("close", "Done")]));
    uiLib.dialog(uiLib.tree(rows));
  }

  formDialog() {
    const dialog = this.dialog;
    if (typeof dialog === "string" || dialog?.variant !== "Form") return;
    const room = dialog.room;
    const edit = dialog.edit;
    const name = dialog.name;
    const colour = dialog.colour;
    const title = edit != null ? "Edit Category" : "New Category";
    let rows = [uiLib.row([uiLib.title(title)])];
    if (room != null) {
      rows.push(uiLib.row([uiLib.muted(`Pins ${this.nameOf(room)}`)]));
    }
    rows = h.extended(rows, uiLib.group("Name", [uiLib.row([uiLib.input("name", "Category name", name)])]));
    rows = h.extended(rows, uiLib.group("Colour", [uiLib.row([uiLib.color("colour", colour)])]));
    const label = edit != null ? "Save" : "Create";
    rows.push(uiLib.dialog_buttons(["cancel", "Cancel"], ["save", label], "primary"));
    uiLib.dialog(uiLib.tree(rows));
  }

  openForm(room: string | undefined, edit: string | undefined) {
    const categories = this.categories();
    const result = (() => {
      const category = h.and_then(edit, (id) => h.find(h.iter(categories), (c) => h.equal(c.id, id)));
      if (category != null) {
        return [
          h.clone(h.get(category, "name")),
          h.is_empty(h.get(category, "colour")) ? DEFAULT_COLOUR : h.clone(h.get(category, "colour")),
        ];
      } else return [`Pin Category ${h.len(categories) + 1}`, DEFAULT_COLOUR];
    })();
    const [name, colour] = result;
    this.dialog = {
      variant: "Form",
      room,
      edit,
      name,
      colour,
    };
    this.formDialog();
  }

  /** The plugin's page: its settings, then each category with its DMs and what can be done to them. */
  page() {
    const categories = this.categories();
    const custom = this.host.string("pin_order") === "custom";
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Right-click a DM and choose Pin DM, or start a category here. Each category is a heading on the DM home, with its DMs under it.",
        ),
      ]),
    ];
    rows = h.extended(rows, formSections(SECTIONS));
    const caption = h.is_empty(categories) ? "Categories" : `Categories · ${h.len(categories)}`;
    rows.push(uiLib.row([uiLib.caption(caption)]));
    if (h.is_empty(categories)) {
      rows.push(
        uiLib.row([
          uiLib.empty_state(
            "pin",
            "Nothing pinned yet",
            "Right-click a DM and choose Pin DM, or start a category below.",
          ),
        ]),
      );
    }
    for (const item of h.items(h.enumerate(h.iter(categories)))) {
      const [at, category] = item;
      const sub = `${h.is_empty(category.colour) ? DEFAULT_COLOUR : category.colour} · ${plainCount(h.len(category.dms), "DM")}`;
      const id = category.id;
      rows.push(
        uiLib.row([
          uiLib.list_row("", category.name, sub, false, [
            uiLib.small(uiLib.ghost(`edit.${id}`, "Edit")),
            uiLib.small(uiLib.enabled(uiLib.ghost(`cup.${id}`, "Up"), at > 0)),
            uiLib.small(uiLib.enabled(uiLib.ghost(`cdown.${id}`, "Down"), at + 1 < h.len(categories))),
            uiLib.small(uiLib.ghost(`fold.${id}`, category.collapsed ? "Open" : "Fold")),
            uiLib.small(uiLib.danger(`delete.${id}`, "Delete")),
          ]),
        ]),
      );
      for (const nextItem of h.items(h.enumerate(h.iter(listed(category, this.last, !custom))))) {
        const [place, room] = nextItem;
        let actions = [];
        if (custom) {
          const stored = h.position(h.iter(category.dms), (d) => h.equal(d, room)) ?? 0;
          actions.push(uiLib.small(uiLib.enabled(uiLib.ghost(`dup.${short(room)}`, "Up"), stored > 0)));
          actions.push(
            uiLib.small(
              uiLib.enabled(uiLib.ghost(`ddown.${short(room)}`, "Down"), stored + 1 < h.len(category.dms)),
            ),
          );
        }
        actions.push(uiLib.small(uiLib.ghost(`unpin.${short(room)}`, "Unpin")));
        rows.push(
          uiLib.row([
            uiLib.list_row("", this.nameOf(room), `${place + 1} of ${h.len(category.dms)}`, true, actions),
          ]),
        );
      }
    }
    rows.push(uiLib.row([uiLib.primary("newcat", "New category")]));
    if (!h.is_empty(categories)) {
      rows.push(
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

  pinned(room: string, category: string) {
    const categories = this.categories();
    const top = this.host.string("new_pin_position") === "top";
    if (pin(categories, room, category, top)) {
      const name =
        h.map(
          h.find(h.iter(categories), (c) => h.equal(c.id, category)),
          (c) => h.clone(c.name),
        ) ?? "";
      this.save(categories);
      uiLib.toast(`Pinned ${this.nameOf(room)} in ${name}`);
    }
    this.apply();
  }

  unpinned(room: string) {
    const categories = this.categories();
    const had = unpin(categories, room);
    if (had) {
      this.save(categories);
      this.apply();
    }
    return had;
  }

  fold(id: string) {
    const categories = this.categories();
    if (id === AUTO_GROUPS) {
      const now = !this.autoFolded();
      putStored(this.host, "auto_folded", now);
    } else {
      const category = h.find(h.iter(categories), (c) => h.equal(c.id, id));
      if (category != null) {
        category.collapsed = !category.collapsed;
        this.save(categories);
      }
    }
    this.apply();
  }

  /** The category a room's row belongs to now, for the fold button on its first row. */
  categoryIdOf(room: string) {
    const categories = this.categories();
    const at = categoryOf(categories, room);
    if (at != null) return h.clone(categories[at].id);
    const opts = this.opts();
    const pinned = h.unique(h.flat_map(h.iter(categories), (c) => h.map(h.iter(c.dms), h.as_str)));
    return opts.groups != null &&
      this.dms.some((dm) => dm.id === room && dm.group && !h.contains(pinned, room))
      ? AUTO_GROUPS
      : undefined;
  }

  pinWidget(room: string, id: string) {
    if (id === "close") {
      this.close();
    } else if (id === "new") {
      this.openForm(room, undefined);
    } else if (id === "unpin") {
      if (this.unpinned(room)) {
        uiLib.toast(`Unpinned ${this.nameOf(room)}`);
      }
      this.close();
    } else if (id === "up" || id === "down") {
      const categories = this.categories();
      if (moveDm(categories, room, id === "up" ? -1 : 1)) {
        this.save(categories);
        this.apply();
      }
      this.redraw();
    } else if (id === "rest") {
      const now = !this.host.boolean("dm_section_collapsed");
      this.host.set("dm_section_collapsed", now);
      this.apply();
      this.redraw();
    } else {
      const category = h.strip_prefix(id, "pin.");
      if (category != null) {
        this.pinned(room, category);
        this.redraw();
      }
    }
  }

  formWidget(id: string, value: string) {
    const dialog = this.dialog;
    if (typeof dialog === "string" || dialog?.variant !== "Form") return;
    const room = dialog.room;
    const edit = dialog.edit;
    const name = dialog.name;
    const colour = dialog.colour;
    if (id === "name") {
      dialog.name = value;
    } else if (id === "colour") {
      const whole = uiLib.hex_colour(value);
      if (whole != null) {
        dialog.colour = whole;
      }
    } else if (id === "cancel") {
      this.close();
    } else if (id === "save") {
      const entry = [h.clone(room), h.clone(edit), name.trim(), colour] as const;
      const nextRoom = entry[0];
      const nextEdit = entry[1];
      const nextName = entry[2];
      const nextColour = entry[3];
      if (nextName.length === 0) {
        uiLib.toast("A category needs a name");
        return;
      }
      let categories = this.categories();
      let target;
      if (nextEdit != null) {
        const category = h.find(h.iter(categories), (c) => h.equal(c.id, nextEdit));
        if (category != null) {
          category.name = nextName;
          category.colour = nextColour;
        }
        target = nextEdit;
      } else {
        const nextId = next_id(categories);
        categories = h.append(
          categories,
          Object.assign(new Category(), {
            id: h.clone(nextId),
            name: nextName,
            colour: nextColour,
            collapsed: false,
            dms: [],
          }),
        );
        target = nextId;
      }
      this.save(categories);
      this.close();
      if (nextRoom != null) {
        this.pinned(nextRoom, target);
      } else {
        this.apply();
      }
      this.redraw();
    }
  }

  pageWidget(id: string) {
    if (id === "#opened") {
      this.page_open = true;
      this.listDms();
    } else if (id === "newcat") {
      return this.openForm(undefined, undefined);
    } else if (id === "unpin_all") {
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
      const categories = this.categories();
      let changed;
      const category = h.strip_prefix(id, "edit.");
      if (category != null) return this.openForm(undefined, category);
      {
        const category = h.strip_prefix(id, "cup.");
        if (category != null) {
          changed = moveCategory(categories, category, -1);
        } else {
          const category = h.strip_prefix(id, "cdown.");
          if (category != null) {
            changed = moveCategory(categories, category, 1);
          } else {
            const category = h.strip_prefix(id, "fold.");
            if (category != null) return this.foldAndPage(category);
            {
              const category = h.strip_prefix(id, "delete.");
              if (category != null) {
                const before = h.len(categories);
                h.retain(categories, (c) => !h.equal(c.id, category));
                changed = !h.equal(h.len(categories), before);
              } else {
                const room = h.strip_prefix(id, "dup.");
                if (room != null) {
                  changed = moveDm(categories, roomOf(room), -1);
                } else {
                  const room = h.strip_prefix(id, "ddown.");
                  if (room != null) {
                    changed = moveDm(categories, roomOf(room), 1);
                  } else {
                    const room = h.strip_prefix(id, "unpin.");
                    if (room != null) {
                      changed = unpin(categories, roomOf(room));
                    } else {
                      changed = false;
                    }
                  }
                }
              }
            }
          }
        }
      }
      if (changed) {
        this.save(categories);
        this.apply();
      }
    }
    this.page();
  }

  foldAndPage(id: string) {
    this.fold(id);
    this.page();
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    if (!this.started) {
      this.started = true;
      this.listDms();
      if (this.host.boolean("fetch_recent")) {
        const nextListed = this.dms.map((dm) => dm.id);
        const pinned = h.collect(
          h.filter(
            h.flat_map(h.iter(this.categories()), (c) => h.clone(c.dms)),
            (room) => h.contains(nextListed, room),
          ),
        );
        this.queue = h.collect(h.iter(pinned).take(FIRST));
        this.nextBatch();
      }
    }
    this.apply();
    this.page();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    let changed = answers.touched();
    for (const item of answers.replies) {
      const [tag, answer] = item;
      const room = h.strip_prefix(tag, "h:");
      if (room != null) {
        this.keep(room, answer);
        changed = true;
      }
    }
    if (changed) {
      this.apply();
      this.page();
    }
  }

  handleEvent(event: Event) {
    const filterResult = h.filter(event.room, (room) => isDm(room));
    if (filterResult == null) return;
    const room = filterResult;
    const messageResult = h.message(event);
    if (messageResult != null) {
      const message = messageResult;
      const view = message ?? null;
      const asU64Result = h.as_u64(view?.at);
      if (asU64Result != null) {
        const at = asU64Result;
        const known = this.last[room] ?? 0;
        this.last[room] = Math.max(known, at);
      }
    }
    this.apply();
  }

  handleTimer(tag: string) {
    if (tag === "batch") {
      this.nextBatch();
      this.apply();
    }
  }

  handleInput(input: Input) {
    const press = rowsLib.RowPress.of(input);
    if (press != null) {
      const asStrResult = h.as_str(press.button);
      if (asStrResult === "unpin") {
        if (this.unpinned(press.room)) {
          uiLib.toast(`Unpinned ${this.nameOf(press.room)}`);
        }
      } else if (asStrResult === "fold") {
        const id = this.categoryIdOf(press.room);
        if (id != null) {
          this.fold(id);
        }
      }
      this.redraw();
      return;
    }
    if (input.kind === "menu" && input.action === "pin") {
      const target = input.target;
      this.listDms();
      this.dialog = {
        variant: "Pin",
        data: target,
      };
      this.pinDialog(target);
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      this.pageWidget(id);
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const value = input.value;
      const dialog = this.dialog;
      if (typeof dialog !== "string" && dialog?.variant === "Pin") {
        const room = dialog.data;
        this.pinWidget(room, id);
      } else if (typeof dialog !== "string" && dialog?.variant === "Form") {
        this.formWidget(id, value);
      } else if (dialog === "UnpinAll") {
        if (id === "unpin_all_yes") {
          this.save([]);
          this.apply();
          uiLib.toast("Unpinned every DM");
        }
        this.close();
        this.redraw();
      } else if (dialog === "None") {
      }
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      this.dialog = "None";
    }
  }
}

const plugin = Pins.defaults();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
