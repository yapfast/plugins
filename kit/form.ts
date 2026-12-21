import type { Row } from "@yapfast/sdk";
import * as ui from "./ui";

// Section literals can also come from a manifest or an inferred nested array.
type Sections = readonly (readonly (string | readonly string[])[])[];
export function formSections(sections: Sections) {
  const rows: Row[] = [];
  for (const [title, keys] of sections) {
    if (typeof keys === "string" || !keys?.length) continue;
    if (typeof title === "string" && title.trim()) rows.push(ui.row([ui.caption(title)]));
    rows.push(ui.row([ui.settingsForm(keys)]));
  }
  return rows;
}
export function page(intro: string | null | undefined, parts: Sections) {
  const rows = formSections(parts);
  if (intro?.trim()) rows.unshift(ui.row([ui.muted(intro.trim())]));
  return ui.tree(rows);
}
export function showForm(intro: string | null | undefined, parts: Sections) {
  ui.setSlot("settings.page", page(intro, parts));
}
