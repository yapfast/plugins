import { getStored, type Host } from "./host";
import type { Row } from "@yapfast/sdk";
import * as ui from "./ui";

// An empty list, a fixed list and an editable list have different captions.
type Labels = { mode: string; only: string; except: string; empty_only: string; empty_except: string };
export interface PickerOptions<L> {
  name?: string;
  labels?: Partial<L>;
  fixed?: boolean;
  initialAllow?: boolean;
}

export abstract class ListPicker<L extends Labels> {
  readonly name: string;
  readonly labels: L;
  readonly fixed?: boolean;
  private loaded = false;
  redraw = false;

  constructor(defaultName: string, labels: L, options: PickerOptions<L>) {
    this.name = options.name ?? defaultName;
    this.labels = Object.assign(labels, options.labels);
    this.fixed = options.fixed;
  }

  protected loadList(
    host: Host,
    state: { allow: boolean },
    restore: (saved: Record<string, unknown>) => void,
  ) {
    if (this.loaded) return;
    this.loaded = true;
    const saved = getStored(host, this.name);
    if (isRecord(saved)) {
      if (typeof saved.allow === "boolean") state.allow = saved.allow;
      restore(saved);
    }
    if (this.fixed != null) state.allow = this.fixed;
  }

  takeRedraw() {
    const pending = this.redraw;
    this.redraw = false;
    return pending;
  }
}

export function modeRows(
  name: string,
  labels: Labels,
  allow: boolean,
  fixed: boolean | undefined,
  what: string,
): Row[] {
  if (fixed != null) return [];
  const choices = [labels.except, labels.only];
  return [
    ui.row([
      ui.setting(
        labels.mode,
        what,
        ui.segmented(name + ".mode", choices, allow ? labels.only : labels.except),
      ),
    ]),
  ];
}
export function listHeader(
  title: string,
  count: number,
  labels: Labels,
  allow: boolean,
  description?: string,
) {
  const rows = [ui.row([ui.caption(count ? `${title} · ${count}` : title)])];
  if (description) rows.push(ui.row([ui.muted(description)]));
  if (!count) rows.push(ui.row([ui.muted(allow ? labels.empty_only : labels.empty_except)]));
  return rows;
}

export function addChoice(
  rows: Row[],
  label: string,
  name: string,
  options: string[][],
  selection: string,
  more: number,
  suffix = "",
) {
  const chosen = options.find(([text]) => text === selection) ?? options[0];
  rows.push(
    ui.row([
      ui.settingWith(label, "", [
        ui.pickerWithIcons(name + ".pick" + suffix, "", options, chosen[0]),
        ui.small(ui.secondary(name + ".add" + suffix, "Add")),
      ]),
    ]),
  );
  if (more > 0) rows.push(ui.row([ui.muted(`${more} more: search to find them.`)]));
}

export function removeAt(list: unknown[], index: string) {
  if (!/^\d+$/.test(index) || Number(index) >= list.length) return false;
  list.splice(Number(index), 1);
  return true;
}
export function byName(a: { name: string }, b: { name: string }) {
  const left = a.name.toLowerCase(),
    right = b.name.toLowerCase();
  return left < right ? -1 : left > right ? 1 : 0;
}
export function icon(value: unknown) {
  return typeof value === "string" && value.startsWith("https://") ? value : "";
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
