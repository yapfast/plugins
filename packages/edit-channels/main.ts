import { register, type Batch } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, getStored, putStored } from "../../kit/host";
import { DecorateRequest, Decoration, TextSwap, redecorate } from "../../kit/index";
import { MemberBadge, own_colour } from "../../kit/look";
import { Request } from "../../kit/request";
import * as rowsLib from "../../kit/rows";
import * as uiLib from "../../kit/ui";

export const SECTIONS = [
  ["Look", ["change_channel_icon", "add_original_tooltip"]],
  ["Change channels in", ["channel_list", "mentions"]],
];

/** The marks the edits ask for: a rename, the colour on the name (and a category's heading) and as a mark after the name, and the original name as a tooltip. */
export function plan(edits: Record<string, Edit>, items: Item[], opts: Opts) {
  if (!opts.list) return [];
  let marks = [];
  for (const nextItem of h.items(items)) {
    const edit = h.filter(h.get(edits, nextItem.id), (edit) => !h.is_empty(edit));
    const inherited = h.and_then(
      h.filter(
        h.and_then(nextItem.parent, (parent) => h.get(edits, parent)),
        (category) => category.inherit,
      ),
      (v) => v.withColour(),
    );
    const colour = h.and_then(edit, (v) => v.withColour()) ?? inherited;
    const name = h.and_then(edit, (item) => item.withName());
    if (name == null && (colour == null || (nextItem.category && !opts.name_colour))) continue;
    let mark = rowsLib.RowMark.room(nextItem.id);
    if (name != null) {
      mark = mark.withName(name);
      if (opts.tooltip && !h.equal(name, nextItem.name) && !h.is_empty(nextItem.name)) {
        mark = mark.withTooltip(`Originally ${nextItem.name}`);
      }
    }
    const entry = [opts.name_colour, colour] as const;
    if (entry[0] === true && entry[1] != null) {
      const nextColour = entry[1];
      mark = mark.withColour(nextColour);
    }
    const nextEntry = [opts.colour, colour, nextItem.category] as const;
    if (nextEntry[0] === true && nextEntry[1] != null && nextEntry[2] === false) {
      const nextColour = nextEntry[1];
      mark = mark.badge(
        MemberBadge.create("", "normal").withIcon("hash").withColour(nextColour).withLook("Plain"),
      );
    }
    marks = h.append(marks, mark);
  }
  return marks;
}

/** The `<#id>` mentions of a message's text, each with the channel number. */
export function mentionIds(text: string) {
  let found = [];
  let rest = text;
  let entry;
  let at;
  while (((entry = h.find(rest, "<#")), entry != null) && ((at = entry), true)) {
    rest = rest.slice(at + 2);
    const end = h.find(rest, ">");
    if (end != null) {
      const id = rest.slice(0, end);
      if (id.length !== 0 && /^[0-9]*$/.test(id) && !h.contains(found, id)) {
        found.push(id);
      }
      rest = rest.slice(end);
    }
  }
  return found;
}

/** A name as plain words in markdown: its own marks do not format the sentence. */
export function plain(name: string) {
  let out = "";
  for (const c of h.items(h.chars(name))) {
    if (h.contains("\\*_~`|>[]()#", c)) {
      out += "\\";
    }
    out += c;
  }
  return out;
}

/** `<#id>` shown as the channel's new name, for each mentioned channel that has one. */
export function swaps(bodyRaw: string, names: Record<string, string>) {
  try {
    return h.collect(
      h
        .filter_map(h.iter(mentionIds(bodyRaw)), (id) => {
          try {
            return TextSwap.create(`<#${id}>`, `#${plain(h.requireValue(h.get(names, id)))}`);
          } catch (error) {
            return h.propagate(error);
          }
        })
        .take(TextSwap.MAX),
    );
  } catch (error) {
    return h.propagate(error);
  }
}

export function channelNumber(room: string) {
  return h.rsplit(room, ":").next() ?? room;
}

/** A widget id takes no `@`: a room id as its last part, and which kind of row it was. */
export function widgetId(item: string) {
  return h.replace(item, "@", "_");
}

export class Edit {
  name = "";
  colour = "";

  /** On a category: its colour is the colour of its channels that have none of their own. */
  inherit = false;

  withName() {
    const name = this.name.trim();
    return name.length !== 0 ? uiLib.clip(name, rowsLib.RowMark.NAME_CHARS) : undefined;
  }

  withColour() {
    return own_colour(this.colour);
  }

  /** Whether it changes anything. */
  isEmpty() {
    return this.withName() == null && this.withColour() == null && !this.inherit;
  }

  /** What the edit changes, for its row on the page. */
  summary() {
    let parts = [];
    const name = this.withName();
    if (name != null) {
      parts.push(`Name ${uiLib.clip(name, 32)}`);
    }
    const colour = this.withColour();
    if (colour != null) {
      parts.push(colour);
    }
    if (this.inherit) {
      parts.push("colours its channels");
    }
    return parts.join(" \u{b7} ");
  }
}

export class Item {
  id = "";
  name = "";
  category = false;

  /** For a channel: the category it is listed under. */
  parent: string | undefined = undefined;

  /** Where it is, for the page's picker ("Lantern", "Direct messages"). */
  place = "";
}

export class Opts {
  list = false;

  /** The # mark in the colour after the name (the original's Change Color of Channel Icon). */
  colour = false;

  /** The name itself in the colour, and a category's heading (ui.mark_row colour, host-r20). */
  name_colour = false;
  tooltip = false;
}

export class Edits {
  host = new Host();
  items: Item[] = [];

  /** Whom the open window edits, and what it holds so far. */
  editing: [string, Edit] | undefined = undefined;
  confirming = false;
  marked: string[] = [];
  picked = "";
  page_open = false;

  edits() {
    return h.records(getStored(this.host, "edits"), Edit);
  }

  save(edits: Record<string, Edit>) {
    putStored(this.host, "edits", edits);
  }

  item(id: string) {
    return this.items.find((item) => item.id === id);
  }

  nameOf(id: string) {
    return h.otherwise(
      h.filter(
        h.map(this.item(id), (item) => h.clone(item.name)),
        (name) => !h.is_empty(name),
      ),
      () => "The channel",
    );
  }

  opts() {
    return Object.assign(new Opts(), {
      list: this.host.boolean("channel_list"),
      colour: this.host.boolean("change_channel_icon"),
      name_colour: this.host.boolean("change_channel_name"),
      tooltip: this.host.boolean("add_original_tooltip"),
    });
  }

  /** The sidebar's channels, its categories and its DMs. */
  list() {
    try {
      const callResult = Request.create("rooms.list", {}).call();
      if (!(h.has(callResult, "ok") && Array.isArray(callResult.ok))) return;
      const list = callResult.ok;
      let servers;
      const nextCallResult = Request.create("servers.list", {}).call();
      if (h.has(nextCallResult, "ok") && Array.isArray(nextCallResult.ok)) {
        const nextList = nextCallResult.ok;
        servers = h.collect(
          h.filter_map(h.iter(nextList), (s) => {
            try {
              return [h.requireValue(h.as_str(h.get(s, "id"))), h.requireValue(h.as_str(h.get(s, "name")))];
            } catch (error) {
              return h.propagate(error);
            }
          }),
        );
      } else {
        servers = Object.create(null);
      }
      let items = [];
      const seen: string[] = [];
      for (const room of h.items(list)) {
        const entry = [h.as_str(room?.id), h.as_str(room?.name)] as const;
        if (!(entry[0] != null && entry[1] != null)) continue;
        const [id, name] = entry;
        const direct = h.as_bool(room?.dm) ?? false;
        items = h.append(
          items,
          Object.assign(new Item(), {
            id,
            name,
            category: false,
            parent: h.as_str(room?.category_id),
            place: direct
              ? "Direct messages"
              : h.otherwise(
                  h.clone(h.and_then(h.as_str(room?.server), (nextId) => h.get(servers, nextId))),
                  () => "A server",
                ),
          }),
        );
        const nextEntry = [h.as_str(room?.category_id), h.as_str(room?.category_name)] as const;
        if (nextEntry[0] != null && nextEntry[1] != null) {
          const [category, label] = nextEntry;
          if (h.insert(seen, category)) {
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

  /** Puts the marks on the list; takes back the ones no longer wanted. */
  apply() {
    const edits = this.edits();
    const marks = plan(edits, this.items, this.opts());
    const now: string[] = [];
    for (const mark of h.items(marks)) {
      if (mark.send()) {
        const id = h.as_str(mark.request().payload?.room);
        if (id != null) {
          h.insert(now, id);
        }
      }
    }
    for (const item of h.items(h.take(this.marked, (next) => (this.marked = next)))) {
      const id = item;
      if (!h.contains(now, id)) {
        rowsLib.clear(id).done();
      }
    }
    this.marked = now;
    redecorate();
  }

  labelOf(item: Item) {
    const same =
      h
        .filter(h.iter(this.items), (other) => other.name === item.name && other.category === item.category)
        .count() > 1;
    const kind = item.category ? "Category" : "";
    const entry = [same, kind.length === 0] as const;
    if (entry[0] === true) return `${item.name} · ${item.place}`;
    if (entry[0] === false && entry[1] === true) return item.name;
    if (entry[0] === false && entry[1] === false) return `${item.name} · ${kind}`;
  }

  page() {
    const edits = this.edits();
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Changes are on this computer only. The new name shows in the sidebar and where the channel is mentioned.",
        ),
      ]),
    ];
    rows = h.extended(rows, formSections(SECTIONS));
    const changed = h.collect(
      h.filter(h.iter(edits), (item) => {
        const edit = item[1];
        return !h.is_empty(edit);
      }),
    );
    const caption = changed.length === 0 ? "Changed Channels" : `Changed Channels · ${changed.length}`;
    rows = h.append(rows, uiLib.row([uiLib.caption(caption)]));
    if (changed.length === 0) {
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
    for (const nextItem of h.items(changed)) {
      const [id, edit] = nextItem;
      const name = h.otherwise(
        h.map(this.item(id), (item) => this.labelOf(item)),
        () => `Channel ${channelNumber(id)}`,
      );
      const wid = widgetId(id);
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.list_row("", name, edit.summary(), false, [
            uiLib.small(uiLib.ghost(`open.${wid}`, "Edit")),
            uiLib.small(uiLib.ghost(`remove.${wid}`, "Remove")),
          ]),
        ]),
      );
    }
    if (this.items.length !== 0) {
      const options = this.items.map((item) => [this.labelOf(item), ""]);
      const value = h.map(this.item(this.picked), (item) => this.labelOf(item)) ?? "";
      rows = h.append(rows, uiLib.row([uiLib.caption("Edit a channel")]));
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.picker_with_icons("pick", "Channel, category or DM", options, value),
          uiLib.primary("edit_picked", "Edit"),
        ]),
      );
    }
    if (changed.length !== 0) {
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

  /** The window: the name over the header, a name field, a colour and, on a category, whether it colours its channels. */
  dialog() {
    const editing = this.editing;
    if (editing == null) return;
    const [id, edit] = editing;
    const original = this.nameOf(id);
    const category = h.is_some_and(this.item(id), (item) => item.category) || this.categoryTarget(id);
    let rows = [
      uiLib.row([uiLib.title(category ? "Local category settings" : "Local channel settings")]),
      uiLib.row([uiLib.muted(original)]),
    ];
    rows = h.extended(
      rows,
      uiLib.group(category ? "Category Name" : "Channel Name", [
        uiLib.row([uiLib.input("name", uiLib.clip(original, 64), edit.name)]),
      ]),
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

  /** A menu's category target is a `discord:<server>:<id>` the list may not hold yet. */
  categoryTarget(id: string) {
    return this.items.some((item) => item.category && item.id === id);
  }

  open(id: string, category: boolean) {
    if (id.length === 0) return;
    this.confirming = false;
    if (this.item(id) == null) {
      this.list();
    }
    if (this.item(id) == null) {
      const callResult = Request.create("rooms.get", {
        room: id,
      }).call();
      if (h.has(callResult, "ok")) {
        const room = callResult.ok;
        const name = h.as_str(h.get(room, "name")) ?? "";
        this.items = h.append(
          this.items,
          Object.assign(new Item(), {
            id,
            name,
            category: category || (h.as_bool(h.get(room, "category")) ?? false),
            parent: h.as_str(h.get(room, "category_id")),
            place: "",
          }),
        );
      }
    }
    const edit = h.clone(h.get(this.edits(), id)) ?? new Edit();
    this.editing = [id, edit];
    this.dialog();
  }

  remove(id: string) {
    const edits = this.edits();
    const had = h.remove(edits, id) != null;
    if (had) {
      this.save(edits);
      this.apply();
    }
    return had;
  }

  redraw() {
    if (this.page_open) {
      this.page();
    }
  }

  idOfWidget(wid: string) {
    return h.find(
      h.chain(
        h.map(h.iter(this.items), (item) => item.id),
        h.into_keys(this.edits()),
      ),
      (id) => h.equal(widgetId(id), wid),
    );
  }

  decorate(request: DecorateRequest) {
    if (!this.host.boolean("mentions") || !h.contains(request.body_raw, "<#")) return;
    const names = h.dictionary(
      h.map(
        h.filter(h.iter(this.edits()), (item) => {
          const edit = item[1];
          return edit.withName() != null;
        }),
        (item) => {
          const [id, edit] = item;
          return [channelNumber(id), edit.withName() ?? ""];
        },
      ),
    );
    const replace = swaps(request.body_raw, names);
    return Object.assign(new Decoration(), {
      replace,
    }).intoAnswer();
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.list();
    this.apply();
    this.page();
  }

  handleResults(ctx: Batch) {
    if (this.host.absorb(ctx).touched()) {
      this.apply();
      this.page();
    }
  }

  handleEvent() {
    this.list();
    this.apply();
  }

  handleInput(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      const category = this.categoryTarget(target);
      if (action === "edit") {
        this.open(target, category);
      } else if (action === "reset") {
        if (this.remove(target)) {
          this.redraw();
          uiLib.toast(`Reset ${this.nameOf(target)}`);
        } else {
          uiLib.toast("Nothing to reset here");
        }
      }
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        this.page_open = true;
        this.list();
        this.page();
      } else if (id === "pick") {
        this.picked =
          h.map(
            this.items.find((item) => h.equal(this.labelOf(item), value)),
            (item) => h.clone(item.id),
          ) ?? "";
      } else if (id === "edit_picked") {
        const picked = this.picked;
        const category = h.is_some_and(this.item(picked), (item) => item.category);
        this.open(picked, category);
      } else if (id === "reset_all") {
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
        const wid = h.strip_prefix(id, "open.");
        if (wid != null) {
          const room = this.idOfWidget(wid);
          if (room != null) {
            const category = h.is_some_and(this.item(room), (item) => item.category);
            this.open(room, category);
          }
        } else {
          const wid = h.strip_prefix(id, "remove.");
          if (wid != null) {
            const room = this.idOfWidget(wid);
            if (room != null) {
              this.remove(room);
            }
            this.page();
          }
        }
      }
    } else if (input.kind === "widget" && input.slot === "dialog" && this.confirming) {
      const id = input.id;
      this.confirming = false;
      uiLib.clear_slot("dialog");
      if (id === "reset_all_yes") {
        this.save(Object.create(null));
        this.apply();
        this.page();
        uiLib.toast("Reset every changed channel");
      }
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const value = input.value;
      const editing = this.editing;
      if (editing == null) return;
      const [room, edit] = editing;
      if (id === "name") {
        edit.name = value;
      } else if (id === "colour") {
        const colour = uiLib.hex_colour(value);
        if (colour != null) {
          edit.colour = colour;
        } else if (value.trim().length === 0) {
          edit.colour = h.clear(edit.colour);
        }
      } else if (id === "inherit") {
        edit.inherit = !edit.inherit;
        this.dialog();
      } else if (id === "save" || id === "reset") {
        const entry = [room, h.clone(edit)] as const;
        const [nextRoom, nextEdit] = entry;
        const edits = this.edits();
        const saved = id === "save" && !h.is_empty(nextEdit);
        if (saved) {
          h.insert(edits, h.clone(nextRoom), nextEdit);
        } else {
          h.remove(edits, nextRoom);
        }
        this.save(edits);
        this.editing = undefined;
        uiLib.clear_slot("dialog");
        this.apply();
        this.page();
        const name = this.nameOf(nextRoom);
        uiLib.toast(saved ? `Saved ${name}'s Local channel settings` : `Reset ${name}`);
      }
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      this.editing = undefined;
      this.confirming = false;
    }
  }
}

const plugin = new Edits();
register({
  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
  },

  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const _event of batch.events) plugin.handleEvent();
  },
});
