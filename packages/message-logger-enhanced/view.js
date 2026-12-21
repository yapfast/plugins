import * as h from "../../kit/helpers";
import * as modelLib from "./model";
import * as queryLib from "./query";
import * as timeLib from "./time";
import * as uiLib from "../../kit/ui";
export const TABS = ["Deleted", "Edited", "Ghost Pinged"];
export function nodes(value) {
  const value1 = value;
  if (h.object(value1)) {
    let map = value1;
    {
      let own = Number(h.contains_key(map, "kind") || h.contains_key(map, "cells"));
      return own + h.sum(h.map(h.values(map), nodes));
    }
  } else if (Array.isArray(value1)) {
    let items = value1;
    return h.sum(h.map(h.iter(items), nodes));
  } else {
    return 0;
  }
}
export const BUDGET = 232;
export function matching(log, tab, filter, newest, names) {
  let found = h.collect(
    h.filter(
      h.iter(log),
      (rec) => h.equal(rec.status, tab) && (h.is_empty(filter.trim()) || queryLib.passes(filter, rec, names)),
    ),
  );
  h.sort_by(found, (a, b) => h.cmp(a.at, b.at) || (() => h.cmp(a.id, b.id))());
  if (newest) {
    found.reverse();
  }

  return found;
}
export function entry(rec, index, view, selected, kept_files) {
  let rows = [];
  let avatar2;
  if (h.is_empty(rec.avatar)) {
    avatar2 = view.avatar(rec.author);
  } else {
    avatar2 = h.clone(rec.avatar);
  }

  let when = timeLib.local_text(rec.at, view.offset_minutes);
  rows = h.append(
    rows,
    uiLib.row([uiLib.list_choice(`row.${index}`, avatar2, rec.name, when, true, selected)]),
  );
  if (h.equal(view.tab, "Edited")) {
    for (const item3 of h.items(rec.edits)) {
      let edit = item3;
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.muted(
            `${(() => {
              if (h.is_empty(edit.body)) {
                return "(no text)";
              } else {
                return modelLib.plain_words(edit.body);
              }
            })()} (${timeLib.local_text(edit.at, view.offset_minutes)})`,
          ),
        ]),
      );
    }
  }

  rows = h.append(
    rows,
    uiLib.row([
      (() => {
        if (h.is_empty(rec.body)) {
          return uiLib.muted("(no text)");
        } else {
          return uiLib.text(modelLib.plain_words(rec.body));
        }
      })(),
    ]),
  );
  if (!h.equal(view.tab, "Edited") && !h.is_empty(rec.edits)) {
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.muted(
          `Edited ${h.len(rec.edits)} time${(() => {
            if (h.equal(h.len(rec.edits), 1)) {
              return "";
            } else {
              return "s";
            }
          })()} before it went`,
        ),
      ]),
    );
  }

  if (view.where_from) {
    let place = view.place(rec);
    if (!h.is_empty(place)) {
      rows = h.append(
        rows,
        uiLib.row([
          (() => {
            if (h.equal(rec.status, "Edited")) {
              return uiLib.muted(place);
            } else {
              return uiLib.toned(uiLib.text(place), "danger");
            }
          })(),
        ]),
      );
    }
  }

  if (!h.is_empty(rec.files)) {
    if (selected && kept_files) {
      for (const item4 of h.items(h.enumerate(h.iter(rec.files)))) {
        let n = item4[0];
        let file = item4[1];
        let sub5;
        if (file.kept != null) {
          sub5 = "Saved";
        } else {
          sub5 = "Not saved";
        }

        let save6;
        if (file.kept != null) {
          save6 = [uiLib.ghost(`save.${index}.${n}`, "Save")];
        } else {
          save6 = [];
        }

        rows = h.append(rows, uiLib.row([uiLib.list_row("", file.name, sub5, false, save6)]));
      }
    } else {
      let names = h.collect(h.map(h.iter(rec.files), (file) => h.as_str(file.name)));
      rows = h.append(rows, uiLib.row([uiLib.icon_muted("file", names.join(", "))]));
    }
  }

  if (selected) {
    rows = h.append(
      rows,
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
export function draw(log, view) {
  let found = matching(log, view.tab, view.filter, view.newest, view.names);
  let visible_all_tabs = h
    .filter(
      h.iter(log),
      (rec) => h.is_empty(view.filter.trim()) || queryLib.passes(view.filter, rec, view.names),
    )
    .count();
  let tab_words = modelLib.Status.prototype.$tab.call(view.tab);
  let rows = [
    uiLib.row([uiLib.segmented("tab", TABS, tab_words)]),
    uiLib.row([uiLib.input("filter", "Filter Messages", view.filter)]),
  ];
  let ids = [];
  let budget = BUDGET;
  if (h.is_empty(log)) {
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.empty_state("inbox", "Empty eh", "Deleted and edited messages show up here as they happen."),
      ]),
    );
    if (h.is_empty(view.filter.trim())) {
      rows = h.append(rows, uiLib.row([uiLib.secondary("import", "Import logs")]));
    }
  } else {
    if (h.is_empty(found)) {
      let others = h.collect(h.filter(h.iter(TABS), (tab) => !h.equal(tab, tab_words)));
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.empty_state(
            "search",
            `No results in ${tab_words}.`,
            `Maybe try ${others[0]} or ${others[1]}`,
          ),
        ]),
      );
    }
  }

  let start = Math.min(view.offset, h.len(found));
  let drawn = 0;
  for (const item7 of h.items(h.skip(h.iter(found), start).take(Math.max(view.page, 1)))) {
    let rec = item7;
    let index = h.len(ids);
    let selected = h.equal(view.selected, h.as_str(rec.id));
    let part = entry(rec, index, view, selected, true);
    let cost = h.sum(h.map(h.iter(part), nodes));
    if (cost > budget) {
      break;
    }

    budget -= cost;
    rows = h.extended(rows, part);
    ids = h.append(ids, h.clone(rec.id));
    drawn += 1;
  }
  let end = start + drawn;
  if (start > 0 || end < h.len(found)) {
    let pager = [uiLib.muted(`Showing ${start + 1}–${end} of ${h.len(found)}`)];
    if (start > 0) {
      pager = h.append(pager, uiLib.at_end(uiLib.small(uiLib.secondary("previous", "Previous"))));
    }

    if (end < h.len(found)) {
      pager = h.append(pager, uiLib.at_end(uiLib.small(uiLib.secondary("more", "Load more"))));
    }

    rows = h.append(rows, uiLib.row(pager));
  }

  rows = h.append(
    rows,
    uiLib.row([
      uiLib.small(
        uiLib.secondary(
          "sort",
          (() => {
            if (view.newest) {
              return "Sort Oldest First";
            } else {
              return "Sort Newest First";
            }
          })(),
        ),
      ),
      uiLib.at_end(
        uiLib.enabled(uiLib.small(uiLib.danger("clear.visible", "Clear visible logs")), !h.is_empty(ids)),
      ),
      uiLib.at_end(uiLib.small(uiLib.danger("clear.all", "Clear all logs"))),
    ]),
  );
  return Object.assign(new Drawn(), {
    tree: uiLib.tree(rows),
    ids: ids,
    matching: h.len(found),
    visible_all_tabs: visible_all_tabs,
  });
}
export function history(rec_versions, now) {
  let versions = h.clone(rec_versions);
  {
    let now9 = now;
    if (now9 != null) {
      versions = h.append(versions, now9);
    }
  }
  let last = h.len(versions);
  let first = h.saturating_sub(last, 8);
  let panes = h.collect(
    h.map(h.skip(h.enumerate(h.iter(versions)), first), (arg10) => {
      let index = arg10[0];
      let body = arg10[1];
      let label11;
      if (h.equal(index + 1, last) && now != null) {
        label11 = "Current";
      } else {
        label11 = `Version ${index + 1}`;
      }

      return { label: label11, rows: [uiLib.row([uiLib.text(modelLib.plain_words(body))])] };
    }),
  );
  let rows = [uiLib.row([uiLib.title("Message edit history")])];
  if (h.len(panes) < 2) {
    rows = h.append(rows, uiLib.row([uiLib.muted("No earlier versions of this message were logged.")]));
    rows = h.extended(
      rows,
      h.map(h.iter(versions), (body) => uiLib.row([uiLib.text(modelLib.plain_words(body))])),
    );
  } else {
    rows = h.append(rows, uiLib.row([{ kind: "tabs", id: "versions", tabs: panes }]));
  }

  return uiLib.tree(rows);
}
export function confirm(body) {
  return uiLib.tree([
    uiLib.row([uiLib.title("Clear logs")]),
    uiLib.row([uiLib.text(body)]),
    uiLib.dialog_buttons(["clear.cancel", "Cancel"], ["clear.confirm", "Clear"], "danger"),
  ]);
}
export function message_id(rec) {
  return modelLib.bare_id(rec.id);
}
export class View {
  tab = new modelLib.Status();
  filter = "";
  newest = false;
  offset = 0;
  page = 0;
  selected = undefined;
  where_from = false;
  offset_minutes = 0;
  names = undefined;
  place = undefined;
  avatar = undefined;
}
export class Drawn {
  tree = undefined;
  ids = [];
  matching = 0;
  visible_all_tabs = 0;
}
