import type { Json } from "@yapfast/sdk";
import * as h from "../../kit/helpers";
import { Status, bareId, plainWords } from "./model";
import { passes } from "./query";
import { localText } from "./time";
import * as uiLib from "../../kit/ui";

export const TABS = ["Deleted", "Edited", "Ghost Pinged"];

/** Rows and cells a tree's part counts for, as Yapfast caps them. */
export function nodes(value: Json): number {
  if (h.object(value)) {
    const map = value;
    const own = Number(h.contains_key(map, "kind") || h.contains_key(map, "cells"));
    return own + h.sum(h.map(h.values(map), nodes));
  } else if (Array.isArray(value)) {
    return h.sum(h.map(h.iter(value), nodes));
  } else {
    return 0;
  }
}
export const BUDGET = 232;

/** The records of `tab` that pass the filter, in the order shown. */
export function matching(log: any[], tab: any, filter: string, newest: boolean, names: any) {
  const found = log.filter(
    (rec) => h.equal(rec.status, tab) && (filter.trim().length === 0 || passes(filter, rec, names)),
  );
  h.sort_by(found, (a, b) => h.cmp(a.at, b.at) || h.cmp(a.id, b.id));
  if (newest) {
    found.reverse();
  }
  return found;
}

export function entry(rec: any, index: number, view: View, selected: boolean, keptFiles: boolean) {
  let rows = [];
  const avatar = h.is_empty(rec.avatar) ? view.avatar(rec.author) : h.clone(rec.avatar);
  const when = localText(rec.at, view.offset_minutes);
  rows.push(uiLib.row([uiLib.list_choice(`row.${index}`, avatar, rec.name, when, true, selected)]));
  if (view.tab === "Edited") {
    for (const edit of h.items(rec.edits)) {
      rows.push(
        uiLib.row([
          uiLib.muted(
            `${h.is_empty(edit.body) ? "(no text)" : plainWords(edit.body)} (${localText(edit.at, view.offset_minutes)})`,
          ),
        ]),
      );
    }
  }
  rows.push(uiLib.row([h.is_empty(rec.body) ? uiLib.muted("(no text)") : uiLib.text(plainWords(rec.body))]));
  if (view.tab !== "Edited" && !h.is_empty(rec.edits)) {
    rows.push(
      uiLib.row([
        uiLib.muted(`Edited ${h.len(rec.edits)} time${h.len(rec.edits) === 1 ? "" : "s"} before it went`),
      ]),
    );
  }
  if (view.where_from) {
    const place = view.place(rec);
    if (!h.is_empty(place)) {
      rows.push(
        uiLib.row([rec.status === "Edited" ? uiLib.muted(place) : uiLib.toned(uiLib.text(place), "danger")]),
      );
    }
  }
  if (!h.is_empty(rec.files)) {
    if (selected && keptFiles) {
      for (const item of h.items(h.enumerate(h.iter(rec.files)))) {
        const [n, file] = item;
        const sub = file.kept != null ? "Saved" : "Not saved";
        const save = file.kept != null ? [uiLib.ghost(`save.${index}.${n}`, "Save")] : [];
        rows.push(uiLib.row([uiLib.list_row("", file.name, sub, false, save)]));
      }
    } else {
      const names = h.collect(h.map(h.iter(rec.files), (file) => h.as_str(file.name)));
      rows.push(uiLib.row([uiLib.icon_muted("file", names.join(", "))]));
    }
  }
  if (selected) {
    rows.push(
      uiLib.row([
        uiLib.small(uiLib.secondary(`act.jump.${index}`, "Jump to message")),
        uiLib.small(uiLib.secondary(`act.profile.${index}`, "Open user profile")),
        uiLib.dropdown(
          `act.copy.${index}`,
          "",
          ["Copy", "Content", "User ID", "Message ID", "Channel ID", "Server ID"],
          "Copy",
        ),
        uiLib.small(uiLib.danger(`act.delete.${index}`, "Delete log")),
      ]),
    );
  }
  return rows;
}

/** The window. */
export function draw(log: any[], view: View) {
  const found = matching(log, view.tab, view.filter, view.newest, view.names);
  const visibleAllTabs = h
    .filter(h.iter(log), (rec) => view.filter.trim().length === 0 || passes(view.filter, rec, view.names))
    .count();
  const tabWords = Status.tab(view.tab);
  let rows = [
    uiLib.row([uiLib.segmented("tab", TABS, tabWords)]),
    uiLib.row([uiLib.input("filter", "Filter Messages", view.filter)]),
  ];
  let ids = [];
  let budget = BUDGET;
  if (log.length === 0) {
    rows.push(
      uiLib.row([
        uiLib.empty_state("inbox", "Empty eh", "Deleted and edited messages show up here as they happen."),
      ]),
    );
    if (view.filter.trim().length === 0) {
      rows.push(uiLib.row([uiLib.secondary("import", "Import logs")]));
    }
  } else if (found.length === 0) {
    const others = TABS.filter((tab) => tab !== tabWords);
    rows.push(
      uiLib.row([
        uiLib.empty_state("search", `No results in ${tabWords}.`, `Maybe try ${others[0]} or ${others[1]}`),
      ]),
    );
  }
  const start = Math.min(view.offset, found.length);
  let drawn = 0;
  for (const item of h.items(h.skip(h.iter(found), start).take(Math.max(view.page, 1)))) {
    const rec = item;
    const index = ids.length;
    const selected = h.equal(view.selected, h.as_str(rec.id));
    const part = entry(rec, index, view, selected, true);
    const cost = h.sum(h.map(h.iter(part), nodes));
    if (cost > budget) break;
    budget -= cost;
    rows = h.extended(rows, part);
    ids.push(h.clone(rec.id));
    drawn += 1;
  }
  const end = start + drawn;
  if (start > 0 || end < found.length) {
    let pager = [uiLib.muted(`Showing ${start + 1}–${end} of ${found.length}`)];
    if (start > 0) {
      pager.push(uiLib.at_end(uiLib.small(uiLib.secondary("previous", "Previous"))));
    }
    if (end < found.length) {
      pager.push(uiLib.at_end(uiLib.small(uiLib.secondary("more", "Load more"))));
    }
    rows.push(uiLib.row(pager));
  }
  rows.push(
    uiLib.row([
      uiLib.small(uiLib.secondary("sort", view.newest ? "Sort Oldest First" : "Sort Newest First")),
      uiLib.at_end(
        uiLib.enabled(uiLib.small(uiLib.danger("clear.visible", "Clear visible logs")), ids.length !== 0),
      ),
      uiLib.at_end(uiLib.small(uiLib.danger("clear.all", "Clear all logs"))),
    ]),
  );
  return Object.assign(new Drawn(), {
    tree: uiLib.tree(rows),
    ids,
    matching: found.length,
    visible_all_tabs: visibleAllTabs,
  });
}

/** A message's edit history, as Vencord's Message edit history window: a tab for each version, oldest first, the message as it is now last. */
export function history(recVersions: string[], now: string | undefined) {
  let versions = h.clone(recVersions);
  if (now != null) {
    versions = h.append(versions, now);
  }
  const last = h.len(versions);
  const first = h.saturating_sub(last, 8);
  const panes = h.collect(
    h.map(h.skip(h.enumerate(h.iter(versions)), first), (item) => {
      const [index, body] = item;
      const label = h.equal(index + 1, last) && now != null ? "Current" : `Version ${index + 1}`;
      return {
        label,
        rows: [uiLib.row([uiLib.text(plainWords(body))])],
      };
    }),
  );
  let rows = [uiLib.row([uiLib.title("Message edit history")])];
  if (panes.length < 2) {
    rows.push(uiLib.row([uiLib.muted("No earlier versions of this message were logged.")]));
    rows = h.extended(
      rows,
      h.map(h.iter(versions), (body) => uiLib.row([uiLib.text(plainWords(body))])),
    );
  } else {
    rows.push(
      uiLib.row([
        {
          kind: "tabs",
          id: "versions",
          tabs: panes,
        },
      ]),
    );
  }
  return uiLib.tree(rows);
}

/** The Clear logs alert, before anything is cleared. */
export function confirm(body: string) {
  return uiLib.tree([
    uiLib.row([uiLib.title("Clear logs")]),
    uiLib.row([uiLib.text(body)]),
    uiLib.dialog_buttons(["clear.cancel", "Cancel"], ["clear.confirm", "Clear"], "danger"),
  ]);
}

/** A record's message id as Discord writes it, for the copy actions. */
export function messageId(rec: any) {
  return bareId(rec.id);
}

export class View {
  tab = "Deleted";
  filter = "";
  newest = false;

  /** How many matching messages are passed over, and drawn from there. */
  offset = 0;
  page = 0;

  /** The message whose actions are open. */
  selected: string | undefined = undefined;
  where_from = false;
  offset_minutes = 0;
  names: any = undefined;

  /** Where a message was, as "From #general in The Hangout". */
  place: any = undefined;

  /** Whether a person's avatar is known (the log's own is used first). */
  avatar: any = undefined;
}

export class Drawn {
  tree: Json | undefined = undefined;

  /** The ids of the messages drawn, in order: `row.<n>` is `ids[n]`. */
  ids: string[] = [];

  /** How many messages the filter matches in this tab, and in all tabs. */
  matching = 0;
  visible_all_tabs = 0;
}
