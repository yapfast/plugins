import * as h from "./helpers";
import * as uiLib from "./ui";
export function formSections(sections1) {
  let rows = [];
  for (const item2 of h.items(sections1)) {
    let title = item2[0];
    let keys = item2[1];
    if (h.is_empty(keys)) {
      continue;
    }

    if (!h.is_empty(title.trim())) {
      rows = h.append(rows, uiLib.row([uiLib.caption(title)]));
    }

    rows = h.append(rows, uiLib.row([uiLib.settings_form(keys)]));
  }
  return rows;
}
export function page(intro, parts) {
  let rows = [];
  {
    let value3;
    let intro5;
    if (
      ((value3 = h.filter(h.map(intro, h.trim), (intro4) => !h.is_empty(intro4))), value3 != null) &&
      ((intro5 = value3), true)
    ) {
      rows = h.append(rows, uiLib.row([uiLib.muted(intro5)]));
    }
  }
  rows = h.extended(rows, formSections(parts));
  return uiLib.tree(rows);
}
export function showForm(intro, parts) {
  uiLib.set_slot("settings.page", page(intro, parts));
}
export function missing(manifest, parts) {
  let manifest6 = h.json(manifest) ?? null;
  return h.collect(
    h.map(
      h.filter(
        h.filter_map(h.iter(h.as_array(manifest6?.["settings"])), (setting) => h.as_str(setting?.["key"])),
        (key) =>
          !h.any(h.iter(parts), (arg7) => {
            let keys = arg7[1];
            return h.contains(keys, key);
          }),
      ),
      h.to_owned,
    ),
  );
}
