import { register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_bool as asBoolean,
  as_str as asString,
  as_u64 as asUnsigned,
  clone,
  contains_key as containsKey,
  filter as filterValue,
  get as getField,
  has as hasField,
  insert,
  integer,
  message as eventMessage,
  parse as parseInteger,
  retain,
  sort_by_key as sortByKey,
  strip_prefix as stripPrefix,
  swap,
  timers_after as timersAfter,
} from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, getStored, putStored } from "../../kit/host";
import { BadgeLook, MemberBadge } from "../../kit/look";
import { Request } from "../../kit/request";
import { RowMark, RowPress, clear } from "../../kit/rows";
import * as ui from "../../kit/ui";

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
  return room.split(":").at(-1) ?? room;
}

/** The room a widget id's channel number names. */
export function roomOf(nextShort: string) {
  return `discord:@me:${nextShort}`;
}

export function nextCategoryId(categories: Category[]) {
  const last = categories.reduce(
    (max, { id }) => (id.startsWith("c") ? Math.max(max, parseInteger(id.slice(1)) ?? 0) : max),
    0,
  );
  return `c${last + 1}`;
}

export function categoryOf(categories: Category[], room: string) {
  return foundIndex(categories.findIndex((c) => c.dms.some((d) => d === room)));
}

/** Pins `room` into `category`, to the end or the start of its order, taking it out of any other. */
export function pin(categories: Category[], room: string, category: string, top: boolean) {
  if (!categories.some((c) => c.id === category)) return false;
  unpin(categories, room);
  const match = categories.find((c) => c.id === category);
  if (match == null) return false;
  const target = match;
  if (top) {
    target.dms.unshift(room);
  } else {
    target.dms.push(room);
  }
  target.collapsed = false;
  return true;
}

export function unpin(categories: Category[], room: string) {
  let had = false;
  for (const category of categories) {
    const before = category.dms.length;
    retain(category.dms, (d) => d !== room);
    had = category.dms.length !== before || had;
  }
  return had;
}

/** Moves a pinned DM one place up (-1) or down (1) within its category's own order. */
export function moveDm(categories: Category[], room: string, step: number) {
  const match = categories.find((c) => c.dms.some((d) => d === room));
  if (match == null) return false;
  const category = match;
  const at = Math.max(
    0,
    category.dms.findIndex((d) => d === room),
  );
  const to = Math.trunc(at) + Number(step);
  if (to < 0 || Math.trunc(to) >= category.dms.length) return false;
  swap(category.dms, at, Math.trunc(to));
  return true;
}

export function moveCategory(categories: Category[], id: string, step: number) {
  const positionValue = foundIndex(categories.findIndex((c) => c.id === id));
  if (positionValue == null) return false;
  const at = positionValue;
  const to = Math.trunc(at) + Number(step);
  if (to < 0 || Math.trunc(to) >= categories.length) return false;
  swap(categories, at, Math.trunc(to));
  return true;
}

/** A category's DMs in the order they are listed: by the last message, newest first (a DM nothing is known of keeps its place after those that are known), or by hand. */
export function listed(category: Category, last: Record<string, number>, byLast: boolean) {
  const dms = category.dms.slice();
  if (byLast) {
    sortByKey(dms, (room) => -(getField(last, room) ?? 0));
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
  const byId = Object.fromEntries(dms.map((dm) => [dm.id, dm]));
  const all = clone(categories);
  const pinned = [...new Set(categories.flatMap((c) => c.dms.map(asString)))];
  {
    const name = opts.groups;
    if (name != null) {
      const rooms = dms.filter((dm) => dm.group && !pinned.includes(dm.id)).map((dm) => dm.id);
      if (rooms.length !== 0) {
        all.push(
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
  const marks = [];
  const inACategory: string[] = [];
  for (const [index, category] of all.entries()) {
    const automatic = category.id === AUTO_GROUPS;
    const shown = listed(category, last, opts.last_message && !automatic).filter((room) =>
      containsKey(byId, asString(room)),
    );
    const colour = !category.colour?.length ? DEFAULT_COLOUR : category.colour;
    const mentions = shown
      .map((room) => getField(byId, asString(room)))
      .filter((value) => value != null)
      .map((dm) => dm.mentions)
      .reduce((sum, n) => sum + n, 0);
    for (const [place, room] of shown.entries()) {
      insert(inACategory, room);
      const first = place === 0;
      let mark = RowMark.room(room)
        .withOrder(integer(index) * BAND + integer(place))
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
            MemberBadge.create(String(shown.length), "muted").withLook("Plain").withIcon("pin"),
          );
        }
        if (opts.unread && mentions > 0) {
          mark = mark.badge(MemberBadge.create(String(mentions), "danger").withIcon("at"));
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
      marks.push(mark);
    }
  }
  if (opts.fold_rest) {
    for (const dm of dms) {
      if (!inACategory.includes(dm.id)) {
        marks.push(RowMark.room(dm.id).withHidden(true));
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
const host = new Host();
let currentDms: Dm[] = [];
const currentLast: Record<string, number> = Object.create(null);
let queue: string[] = [];
let marked: string[] = [];
let currentDialog:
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
let started = false;
let pageOpen = false;

function loadCategories(): Category[] {
  return getStored(host, "categories") ?? [];
}

function save(categories: Category[]) {
  putStored(host, "categories", clone(categories));
}

function autoFoldedState() {
  return getStored(host, "auto_folded") ?? false;
}

function readOptions() {
  const name = host.string("group_category_name");
  return Object.assign(new Opts(), {
    last_message: host.string("pin_order") !== "custom",
    show_category: host.boolean("show_category"),
    amount: host.boolean("channel_amount"),
    unread: host.boolean("unread_amount"),
    unpin_button: host.boolean("unpin_button"),
    fold_button: host.boolean("fold_button"),
    look: BadgeLook.parse(host.string("badge_look")) ?? "Tint",
    fold_rest: host.boolean("can_collapse_dm_section") && host.boolean("dm_section_collapsed"),
    groups: host.boolean("group_category") ? (name.trim().length === 0 ? "Groups" : name) : undefined,
    headings: host.boolean("headings"),
  });
}

function nameOf(room: string) {
  return (currentDms.find((dm) => dm.id === room)?.name || undefined) ?? "This DM";
}

function listDms() {
  const reply = Request.create("rooms.list", {}).call();
  if (hasField(reply, "ok") && Array.isArray(reply.ok)) {
    const list = reply.ok;
    currentDms = list
      .filter((room) => asBoolean(getField(room, "dm")) ?? false)
      .map((room) => {
        const identifier = asString(getField(room, "id"));
        if (identifier == null) return;
        return Object.assign(new Dm(), {
          id: identifier,
          name: asString(getField(room, "name")) ?? "",
          group: asBoolean(getField(room, "group")) ?? false,
          mentions: asUnsigned(getField(room, "mentions")) ?? 0,
        });
      })
      .filter((value) => value != null);
  }
}

/** Marks every DM the plan names, and takes the marks back from the ones it no longer does. */
function apply() {
  listDms();
  const marks = plan(loadCategories(), currentDms, currentLast, autoFoldedState(), readOptions());
  const now = [];
  for (const mark of marks) {
    if (mark.send()) {
      const room = asString(mark.request().payload?.room);
      if (room != null) {
        now.push(room);
      }
    }
  }
  for (const room of marked.splice(0)) {
    if (!now.includes(room)) {
      clear(room).done();
    }
  }
  marked = now;
}

function nextBatch() {
  const take = Math.min(BATCH, queue.length);
  for (const room of queue.splice(0, take)) {
    const answer = host.ask(
      "messages.history",
      {
        room,
        limit: 1,
      },
      `h:${room}`,
    );
    if (answer != null) {
      keep(room, answer);
    }
  }
  if (queue.length !== 0) {
    timersAfter(GAP_MS, "batch");
  }
}

function keep(room: string, answer: Answer) {
  if (!hasField(answer, "ok") || !Array.isArray(answer.ok)) return;
  const at = asUnsigned(getField(answer.ok.at(-1), "at"));
  if (at != null) currentLast[room] = Math.max(currentLast[room] ?? 0, at);
}
function redraw() {
  if (pageOpen) {
    page();
  }
  const dialog = currentDialog;
  if (typeof dialog !== "string" && dialog?.variant === "Pin") {
    const room = dialog.data;
    pinDialog(room);
  }
}

function close() {
  currentDialog = "None";
  ui.clear_slot("dialog");
}

function pinDialog(room: string) {
  const categories = loadCategories();
  const name = nameOf(room);
  const rows = [ui.row([ui.title("Pin DM")]), ui.row([ui.muted(name)])];
  const current = categoryOf(categories, room);
  const custom = host.string("pin_order") === "custom";
  if (current != null) {
    const category = categories[current];
    rows.push(ui.row([ui.icon_text("pin", `Pinned in ${category.name}`)]));
    if (custom) {
      const place = Math.max(
        0,
        category.dms.findIndex((d) => d === room),
      );
      rows.push(
        ui.row([
          ui.enabled(ui.secondary("up", "Move up"), place > 0),
          ui.enabled(ui.secondary("down", "Move down"), place + 1 < category.dms.length),
        ]),
      );
    }
    const others = categories.filter((c) => c.id !== category.id);
    if (others.length !== 0) {
      rows.push(ui.row([ui.caption("Move to")]));
      for (const other of others) {
        rows.push(
          ui.row([
            ui.list_row("", other.name, plainCount(other.dms.length, "DM"), false, [
              ui.small(ui.secondary(`pin.${other.id}`, "Move here")),
            ]),
          ]),
        );
      }
    }
    rows.push(ui.row([ui.danger("unpin", "Unpin DM")]));
  } else {
    rows.push(ui.row([ui.caption("Pin to")]));
    for (const category of categories) {
      rows.push(
        ui.row([
          ui.list_row("", category.name, plainCount(category.dms.length, "DM"), false, [
            ui.small(ui.secondary(`pin.${category.id}`, "Pin here")),
          ]),
        ]),
      );
    }
    rows.push(ui.row([ui.primary("new", "Add category")]));
  }
  if (host.boolean("can_collapse_dm_section")) {
    const folded = host.boolean("dm_section_collapsed");
    rows.push(ui.row([ui.secondary("rest", folded ? "Show the other DMs" : "Fold the other DMs away")]));
  }
  rows.push(ui.end_buttons([ui.ghost("close", "Done")]));
  ui.dialog(ui.tree(rows));
}

function formDialog() {
  const dialog = currentDialog;
  if (typeof dialog === "string" || dialog?.variant !== "Form") return;
  const room = dialog.room;
  const edit = dialog.edit;
  const name = dialog.name;
  const colour = dialog.colour;
  const title = edit != null ? "Edit Category" : "New Category";
  const rows = [ui.row([ui.title(title)])];
  if (room != null) {
    rows.push(ui.row([ui.muted(`Pins ${nameOf(room)}`)]));
  }
  rows.push(...ui.group("Name", [ui.row([ui.input("name", "Category name", name)])]));
  rows.push(...ui.group("Colour", [ui.row([ui.color("colour", colour)])]));
  const label = edit != null ? "Save" : "Create";
  rows.push(ui.dialog_buttons(["cancel", "Cancel"], ["save", label], "primary"));
  ui.dialog(ui.tree(rows));
}

function openForm(room: string | undefined, edit: string | undefined) {
  const categories = loadCategories();
  const category = edit == null ? undefined : categories.find((c) => c.id === edit);
  const name = category?.name ?? `Pin Category ${categories.length + 1}`;
  const colour = category?.colour || DEFAULT_COLOUR;
  currentDialog = {
    variant: "Form",
    room,
    edit,
    name,
    colour,
  };
  formDialog();
}

/** The plugin's page: its settings, then each category with its DMs and what can be done to them. */
function page() {
  const categories = loadCategories();
  const custom = host.string("pin_order") === "custom";
  const rows = [
    ui.row([
      ui.muted(
        "Right-click a DM and choose Pin DM, or start a category here. Each category is a heading on the DM home, with its DMs under it.",
      ),
    ]),
  ];
  rows.push(...formSections(SECTIONS));
  const caption = !categories?.length ? "Categories" : `Categories · ${categories.length}`;
  rows.push(ui.row([ui.caption(caption)]));
  if (!categories?.length) {
    rows.push(
      ui.row([
        ui.empty_state(
          "pin",
          "Nothing pinned yet",
          "Right-click a DM and choose Pin DM, or start a category below.",
        ),
      ]),
    );
  }
  for (const [at, category] of categories.entries()) {
    const sub = `${!category.colour?.length ? DEFAULT_COLOUR : category.colour} · ${plainCount(category.dms.length, "DM")}`;
    const id = category.id;
    rows.push(
      ui.row([
        ui.list_row("", category.name, sub, false, [
          ui.small(ui.ghost(`edit.${id}`, "Edit")),
          ui.small(ui.enabled(ui.ghost(`cup.${id}`, "Up"), at > 0)),
          ui.small(ui.enabled(ui.ghost(`cdown.${id}`, "Down"), at + 1 < categories.length)),
          ui.small(ui.ghost(`fold.${id}`, category.collapsed ? "Open" : "Fold")),
          ui.small(ui.danger(`delete.${id}`, "Delete")),
        ]),
      ]),
    );
    for (const [place, room] of listed(category, currentLast, !custom).entries()) {
      const actions = [];
      if (custom) {
        const stored = Math.max(
          0,
          category.dms.findIndex((d) => d === room),
        );
        actions.push(ui.small(ui.enabled(ui.ghost(`dup.${short(room)}`, "Up"), stored > 0)));
        actions.push(
          ui.small(ui.enabled(ui.ghost(`ddown.${short(room)}`, "Down"), stored + 1 < category.dms.length)),
        );
      }
      actions.push(ui.small(ui.ghost(`unpin.${short(room)}`, "Unpin")));
      rows.push(
        ui.row([ui.list_row("", nameOf(room), `${place + 1} of ${category.dms.length}`, true, actions)]),
      );
    }
  }
  rows.push(ui.row([ui.primary("newcat", "New category")]));
  if (!!categories?.length) {
    rows.push(
      ui.row([
        ui.setting(
          "Unpin all",
          "Every pinned DM goes back to the DM list; the categories go too.",
          ui.small(ui.danger("unpin_all", "Unpin all")),
        ),
      ]),
    );
  }
  ui.set_slot("settings.page", ui.tree(rows));
}

function isPinned(room: string, category: string) {
  const categories = loadCategories();
  const top = host.string("new_pin_position") === "top";
  if (pin(categories, room, category, top)) {
    const name = categories.find((c) => c.id === category)?.name ?? "";
    save(categories);
    ui.toast(`Pinned ${nameOf(room)} in ${name}`);
  }
  apply();
}

function unpinned(room: string) {
  const categories = loadCategories();
  const had = unpin(categories, room);
  if (had) {
    save(categories);
    apply();
  }
  return had;
}

function fold(id: string) {
  const categories = loadCategories();
  if (id === AUTO_GROUPS) {
    const now = !autoFoldedState();
    putStored(host, "auto_folded", now);
  } else {
    const category = categories.find((c) => c.id === id);
    if (category != null) {
      category.collapsed = !category.collapsed;
      save(categories);
    }
  }
  apply();
}

/** The category a room's row belongs to now, for the fold button on its first row. */
function categoryIdOf(room: string) {
  const categories = loadCategories();
  const at = categoryOf(categories, room);
  if (at != null) return categories[at].id;
  const opts = readOptions();
  const pinned = [...new Set(categories.flatMap((c) => c.dms.map(asString)))];
  return opts.groups != null && currentDms.some((dm) => dm.id === room && dm.group && !pinned.includes(room))
    ? AUTO_GROUPS
    : undefined;
}

function pinWidget(room: string, id: string) {
  if (id === "close") {
    close();
  } else if (id === "new") {
    openForm(room, undefined);
  } else if (id === "unpin") {
    if (unpinned(room)) {
      ui.toast(`Unpinned ${nameOf(room)}`);
    }
    close();
  } else if (id === "up" || id === "down") {
    const categories = loadCategories();
    if (moveDm(categories, room, id === "up" ? -1 : 1)) {
      save(categories);
      apply();
    }
    redraw();
  } else if (id === "rest") {
    const now = !host.boolean("dm_section_collapsed");
    host.set("dm_section_collapsed", now);
    apply();
    redraw();
  } else {
    const category = stripPrefix(id, "pin.");
    if (category != null) {
      isPinned(room, category);
      redraw();
    }
  }
}

function formWidget(id: string, value: string) {
  const dialog = currentDialog;
  if (typeof dialog === "string" || dialog?.variant !== "Form") return;
  const room = dialog.room;
  const edit = dialog.edit;
  const name = dialog.name;
  const colour = dialog.colour;
  if (id === "name") {
    dialog.name = value;
  } else if (id === "colour") {
    const whole = ui.hex_colour(value);
    if (whole != null) {
      dialog.colour = whole;
    }
  } else if (id === "cancel") {
    close();
  } else if (id === "save") {
    const entry = [room, edit, name.trim(), colour] as const;
    const nextRoom = entry[0];
    const nextEdit = entry[1];
    const nextName = entry[2];
    const nextColour = entry[3];
    if (nextName.length === 0) {
      ui.toast("A category needs a name");
      return;
    }
    const categories = loadCategories();
    let target;
    if (nextEdit != null) {
      const category = categories.find((c) => c.id === nextEdit);
      if (category != null) {
        category.name = nextName;
        category.colour = nextColour;
      }
      target = nextEdit;
    } else {
      const nextId = nextCategoryId(categories);
      categories.push(
        Object.assign(new Category(), {
          id: nextId,
          name: nextName,
          colour: nextColour,
          collapsed: false,
          dms: [],
        }),
      );
      target = nextId;
    }
    save(categories);
    close();
    if (nextRoom != null) {
      isPinned(nextRoom, target);
    } else {
      apply();
    }
    redraw();
  }
}

function pageWidget(id: string) {
  if (id === "#opened") {
    pageOpen = true;
    listDms();
  } else if (id === "newcat") {
    return openForm(undefined, undefined);
  } else if (id === "unpin_all") {
    currentDialog = "UnpinAll";
    ui.dialog(
      ui.tree([
        ui.row([ui.title("Unpin all")]),
        ui.row([ui.text("Are you sure you want to unpin all pinned DMs?")]),
        ui.dialog_buttons(["cancel", "Cancel"], ["unpin_all_yes", "Unpin all"], "danger"),
      ]),
    );
    return;
  } else {
    const categories = loadCategories();
    let changed;
    const category = stripPrefix(id, "edit.");
    if (category != null) return openForm(undefined, category);
    {
      const category = stripPrefix(id, "cup.");
      if (category != null) {
        changed = moveCategory(categories, category, -1);
      } else {
        const category = stripPrefix(id, "cdown.");
        if (category != null) {
          changed = moveCategory(categories, category, 1);
        } else {
          const category = stripPrefix(id, "fold.");
          if (category != null) return foldAndPage(category);
          {
            const category = stripPrefix(id, "delete.");
            if (category != null) {
              const before = categories.length;
              retain(categories, (c) => c.id !== category);
              changed = categories.length !== before;
            } else {
              const room = stripPrefix(id, "dup.");
              if (room != null) {
                changed = moveDm(categories, roomOf(room), -1);
              } else {
                const room = stripPrefix(id, "ddown.");
                if (room != null) {
                  changed = moveDm(categories, roomOf(room), 1);
                } else {
                  const room = stripPrefix(id, "unpin.");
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
      save(categories);
      apply();
    }
  }
  page();
}

function foldAndPage(id: string) {
  fold(id);
  page();
}

function activate(): undefined {
  host.load(manifest);
  host.read_all();
  if (!started) {
    started = true;
    listDms();
    if (host.boolean("fetch_recent")) {
      const nextListed = currentDms.map((dm) => dm.id);
      const pinned = loadCategories()
        .flatMap((c) => c.dms)
        .filter((room) => nextListed.includes(room));
      queue = pinned.slice(0, FIRST);
      nextBatch();
    }
  }
  apply();
  page();
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  let changed = answers.touched();
  for (const [tag, answer] of answers.replies) {
    const room = stripPrefix(tag, "h:");
    if (room != null) {
      keep(room, answer);
      changed = true;
    }
  }
  if (changed) {
    apply();
    page();
  }
}

function handleEvent(event: Event) {
  const match = filterValue(event.room, (room) => isDm(room));
  if (match == null) return;
  const room = match;
  const message = eventMessage(event);
  if (message != null) {
    const view = message ?? null;
    const at = asUnsigned(view?.at);
    if (at != null) {
      const known = currentLast[room] ?? 0;
      currentLast[room] = Math.max(known, at);
    }
  }
  apply();
}

function handleTimer(tag: string) {
  if (tag === "batch") {
    nextBatch();
    apply();
  }
}

function handleInput(input: Input): undefined {
  const press = RowPress.of(input);
  if (press != null) {
    const button = asString(press.button);
    if (button === "unpin") {
      if (unpinned(press.room)) {
        ui.toast(`Unpinned ${nameOf(press.room)}`);
      }
    } else if (button === "fold") {
      const id = categoryIdOf(press.room);
      if (id != null) {
        fold(id);
      }
    }
    redraw();
    return;
  }
  if (input.kind === "menu" && input.action === "pin") {
    const target = input.target;
    listDms();
    currentDialog = {
      variant: "Pin",
      data: target,
    };
    pinDialog(target);
  } else if (input.kind === "widget" && input.slot === "settings.page") {
    const id = input.id;
    pageWidget(id);
  } else if (input.kind === "widget" && input.slot === "dialog") {
    const id = input.id;
    const value = input.value;
    const dialog = currentDialog;
    if (typeof dialog !== "string" && dialog?.variant === "Pin") {
      const room = dialog.data;
      pinWidget(room, id);
    } else if (typeof dialog !== "string" && dialog?.variant === "Form") {
      formWidget(id, value);
    } else if (dialog === "UnpinAll") {
      if (id === "unpin_all_yes") {
        save([]);
        apply();
        ui.toast("Unpinned every DM");
      }
      close();
      redraw();
    }
  } else if (input.kind === "dismissed" && input.slot === "dialog") {
    currentDialog = "None";
  }
}

register({
  activate,
  input: handleInput,
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});

function foundIndex(index: number) {
  return index < 0 ? undefined : index;
}
