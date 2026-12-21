import type { Names } from "./query";
import type { Rec } from "./model";
import type { Json } from "@yapfast/sdk";
import { as_str as asString, cmp } from "../../kit/helpers";
import { Status, bareId, plainWords } from "./model";
import { passes } from "./query";
import { localText } from "./time";
import * as ui from "../../kit/ui";

export const TABS = ["Deleted", "Edited", "Ghost Pinged"];

/** Rows and cells a tree's part counts for, as Yapfast caps them. */
export function nodes(value: Json): number {
  if (!value || typeof value !== "object") return 0;
  const own = Number("kind" in value || "cells" in value);
  return Object.values(value).reduce<number>((count, child) => count + nodes(child), own);
}

export const BUDGET = 232;

/** The records of `tab` that pass the filter, in the order shown. */
export function matching(log: Rec[], tab: string, filter: string, newest: boolean, names: Names) {
  const found = log.filter(
    (rec) => rec.status === tab && (filter.trim().length === 0 || passes(filter, rec, names)),
  );
  found.sort((a, b) => cmp(a.at, b.at) || cmp(a.id, b.id));
  if (newest) {
    found.reverse();
  }
  return found;
}

export function entry(rec: Rec, index: number, view: View, selected: boolean, keptFiles: boolean) {
  const rows = [];
  const avatar = !rec.avatar?.length ? view.avatar(rec.author) : rec.avatar;
  const when = localText(rec.at, view.offset_minutes);
  rows.push(ui.row([ui.list_choice(`row.${index}`, avatar, rec.name, when, true, selected)]));
  if (view.tab === "Edited") {
    for (const edit of rec.edits) {
      rows.push(
        ui.row([
          ui.muted(
            `${!edit.body?.length ? "(no text)" : plainWords(edit.body)} (${localText(edit.at, view.offset_minutes)})`,
          ),
        ]),
      );
    }
  }
  rows.push(ui.row([!rec.body?.length ? ui.muted("(no text)") : ui.text(plainWords(rec.body))]));
  if (view.tab !== "Edited" && (rec.edits?.length ?? 0) > 0) {
    rows.push(
      ui.row([
        ui.muted(`Edited ${rec.edits.length} time${rec.edits.length === 1 ? "" : "s"} before it went`),
      ]),
    );
  }
  if (view.where_from) {
    const place = view.place(rec);
    if ((place?.length ?? 0) > 0) {
      rows.push(ui.row([rec.status === "Edited" ? ui.muted(place) : ui.toned(ui.text(place), "danger")]));
    }
  }
  if ((rec.files?.length ?? 0) > 0) {
    if (selected && keptFiles) {
      for (const [n, file] of rec.files.entries()) {
        const sub = file.kept != null ? "Saved" : "Not saved";
        const save = file.kept != null ? [ui.ghost(`save.${index}.${n}`, "Save")] : [];
        rows.push(ui.row([ui.list_row("", file.name, sub, false, save)]));
      }
    } else {
      const names = rec.files.map((file) => asString(file.name));
      rows.push(ui.row([ui.icon_muted("file", names.join(", "))]));
    }
  }
  if (selected) {
    rows.push(
      ui.row([
        ui.small(ui.secondary(`act.jump.${index}`, "Jump to message")),
        ui.small(ui.secondary(`act.profile.${index}`, "Open user profile")),
        ui.dropdown(
          `act.copy.${index}`,
          "",
          ["Copy", "Content", "User ID", "Message ID", "Channel ID", "Server ID"],
          "Copy",
        ),
        ui.small(ui.danger(`act.delete.${index}`, "Delete log")),
      ]),
    );
  }
  return rows;
}

/** The window. */
export function draw(log: Rec[], view: View) {
  const found = matching(log, view.tab, view.filter, view.newest, view.names);
  const visibleAllTabs = log.filter(
    (rec) => view.filter.trim().length === 0 || passes(view.filter, rec, view.names),
  ).length;
  const tabWords = Status.tab(view.tab) ?? TABS[0];
  const rows = [
    ui.row([ui.segmented("tab", TABS, tabWords)]),
    ui.row([ui.input("filter", "Filter Messages", view.filter)]),
  ];
  const ids = [];
  let budget = BUDGET;
  if (log.length === 0) {
    rows.push(
      ui.row([
        ui.empty_state("inbox", "Empty eh", "Deleted and edited messages show up here as they happen."),
      ]),
    );
    if (view.filter.trim().length === 0) {
      rows.push(ui.row([ui.secondary("import", "Import logs")]));
    }
  } else if (found.length === 0) {
    const others = TABS.filter((tab) => tab !== tabWords);
    rows.push(
      ui.row([
        ui.empty_state("search", `No results in ${tabWords}.`, `Maybe try ${others[0]} or ${others[1]}`),
      ]),
    );
  }
  const start = Math.min(view.offset, found.length);
  let drawn = 0;
  for (const rec of found.slice(start).slice(0, Math.max(view.page, 1))) {
    const index = ids.length;
    const selected = view.selected === asString(rec.id);
    const part = entry(rec, index, view, selected, true);
    const cost = part.map(nodes).reduce((total, value) => total + value, 0);
    if (cost > budget) break;
    budget -= cost;
    rows.push(...part);
    ids.push(rec.id);
    drawn += 1;
  }
  const end = start + drawn;
  if (start > 0 || end < found.length) {
    const pager = [ui.muted(`Showing ${start + 1}–${end} of ${found.length}`)];
    if (start > 0) {
      pager.push(ui.at_end(ui.small(ui.secondary("previous", "Previous"))));
    }
    if (end < found.length) {
      pager.push(ui.at_end(ui.small(ui.secondary("more", "Load more"))));
    }
    rows.push(ui.row(pager));
  }
  rows.push(
    ui.row([
      ui.small(ui.secondary("sort", view.newest ? "Sort Oldest First" : "Sort Newest First")),
      ui.at_end(ui.enabled(ui.small(ui.danger("clear.visible", "Clear visible logs")), ids.length !== 0)),
      ui.at_end(ui.small(ui.danger("clear.all", "Clear all logs"))),
    ]),
  );
  return {
    tree: ui.tree(rows),
    ids,
    matching: found.length,
    visible_all_tabs: visibleAllTabs,
  } satisfies Drawn;
}

/** A message's edit history, as Vencord's Message edit history window: a tab for each version, oldest first, the message as it is now last. */
export function history(recVersions: string[], now: string | undefined) {
  const versions = recVersions.slice();
  if (now != null) {
    versions.push(now);
  }
  const last = versions.length;
  const first = Math.max(0, last - 8);
  const panes = Array.from(versions.entries())
    .slice(first)
    .map(([index, body]) => {
      const label = index + 1 === last && now != null ? "Current" : `Version ${index + 1}`;
      return {
        label,
        rows: [ui.row([ui.text(plainWords(body))])],
      };
    });
  const rows = [ui.row([ui.title("Message edit history")])];
  if (panes.length < 2) {
    rows.push(ui.row([ui.muted("No earlier versions of this message were logged.")]));
    rows.push(...versions.map((body) => ui.row([ui.text(plainWords(body))])));
  } else {
    rows.push(
      ui.row([
        {
          kind: "tabs",
          id: "versions",
          tabs: panes,
        },
      ]),
    );
  }
  return ui.tree(rows);
}

/** The Clear logs alert, before anything is cleared. */
export function confirm(body: string) {
  return ui.tree([
    ui.row([ui.title("Clear logs")]),
    ui.row([ui.text(body)]),
    ui.dialog_buttons(["clear.cancel", "Cancel"], ["clear.confirm", "Clear"], "danger"),
  ]);
}

/** A record's message id as Discord writes it, for the copy actions. */
export function messageId(rec: Rec) {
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
  names!: Names;

  /** Where a message was, as "From #general in The Hangout". */
  place!: (rec: Rec) => string;

  /** Whether a person's avatar is known (the log's own is used first). */
  avatar!: (id: string) => string;
}

export interface Drawn {
  tree: Json | undefined;

  /** The ids of the messages drawn, in order: `row.<n>` is `ids[n]`. */
  ids: string[];

  /** How many messages the filter matches in this tab, and in all tabs. */
  matching: number;
  visible_all_tabs: number;
}
