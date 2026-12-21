import { call, type Cell, type Row, type Line, type Tree, type Variant, type Tone } from "@yapfast/sdk";
import { clamp } from "./helpers";
import { post } from "./host";
import { own_colour } from "./look";
import { colour as parseColour } from "./text";
export function tree(rows: Row[]) {
  return { rows: [...rows] };
}
export function row(cells: Cell[]): Row {
  return { cells: [...cells] };
}
export function cell(kind: Cell["kind"], text: string): Cell {
  return { kind, text: clip(text, 4000) };
}
export function text(text: string) {
  return cell("text", text);
}
export function muted(text: string) {
  return cell("muted", text);
}
export function heading(text: string) {
  return cell("heading", text);
}
export function code(text: string) {
  return cell("code", text);
}
export function badge(text: string, tone: string): Cell {
  return { kind: "badge", text: clip(text, 64), tone: cell_tone(tone) };
}
export function button(id: string, text: string): Cell {
  return { kind: "button", id, text: clip(text, 64) };
}
export function icon_button(id: string, icon: string, text: string): Cell {
  return { kind: "button", id, icon, text: clip(text, 64), tooltip: clip(text, 256) };
}

export function link(id: string, text: string): Cell {
  return { kind: "link", id, text: clip(text, 64) };
}
export function image(src: string, alt: string): Cell {
  return { kind: "image", src, text: clip(alt, 200) };
}
export function toggle(id: string, text: string, checked: boolean): Cell {
  return { kind: "toggle", id, text: clip(text, 64), checked };
}
export function input(id: string, placeholder: string, value: string): Cell {
  return { kind: "input", id, text: clip(placeholder, 64), value };
}
export function textarea(id: string, label: string, value: string): Cell {
  return { kind: "textarea", id, text: clip(label, 64), value };
}
export function dropdown(id: string, label: string, options: string[], value: string): Cell {
  return { kind: "dropdown", id, text: clip(label, 64), options, value };
}
export function progress(text: string, value: number, min: number, max: number, tone: Tone): Cell {
  return {
    kind: "progress",
    text: clip(text, 200),
    value: number_text(value),
    min,
    max,
    tone,
  };
}
export function slider(id: string, text: string, value: number, min: number, max: number): Cell {
  return { kind: "slider", id, text: clip(text, 64), value: number_text(value), min, max };
}
export function number(
  id: string,
  text: string,
  value: number,
  min: number,
  max: number,
  step: number,
): Cell {
  return {
    kind: "number",
    id,
    text: clip(text, 64),
    value: number_text(value),
    min,
    max,
    step,
  };
}
export function spinner(text: string): Cell {
  return { kind: "spinner", text: clip(text, 200) };
}
export function settings_form(keys: readonly string[]): Cell {
  return { kind: "settings_form", options: [...keys] };
}
export function color(id: string, value: string): Cell {
  return { kind: "color", id, value: hex_colour(value) ?? "" };
}
export function color_setting(label: string, description: string, id: string, value: string) {
  return setting(label, description, color(id, value));
}
export function hex_colour(text: unknown) {
  if (typeof text !== "string") return;
  const colour = parseColour(text);
  return colour == null ? undefined : "#" + colour.toString(16).padStart(6, "0");
}
export function enabled(cell: Cell, enabled: boolean) {
  cell.enabled = enabled;
  return cell;
}
export function number_text(value: number) {
  return String(value);
}
export function list(items: string[], ordered: boolean): Cell {
  return { kind: "list", items: [...items], ordered };
}
export function table(header: string[], rows: string[][]): Cell {
  return { kind: "table", header, table: rows };
}
export function grid(columns: number, cells: Iterable<Cell>): Cell {
  return { kind: "grid", columns: clamp(columns, 1, 8), cells: [...cells] };
}

export function divider(): Cell {
  return { kind: "divider" };
}
export function spacer(): Cell {
  return { kind: "spacer" };
}
export function tip(cell: Cell, tooltip: string | undefined) {
  if (tooltip === undefined) return cell;
  cell.tooltip = clip(tooltip, 256);
  return cell;
}
export function swatch(colour: string, text: string): Cell {
  return { kind: "swatch", colour: own_colour(colour) ?? "", text: clip(text, 200) };
}

export function button_kind(id: string, text: string, kind: Variant): Cell {
  return { kind: "button", id, text: clip(text, 64), variant: kind };
}
export function primary(id: string, text: string) {
  return button_kind(id, text, "primary");
}
export function secondary(id: string, text: string) {
  return button_kind(id, text, "secondary");
}
export function danger(id: string, text: string) {
  return button_kind(id, text, "danger");
}
export function ghost(id: string, text: string) {
  return button_kind(id, text, "ghost");
}
export function link_button(id: string, text: string) {
  return button_kind(id, text, "link");
}
export function small(cell: Cell) {
  cell.small = true;
  return cell;
}
export function at_end(cell: Cell) {
  cell.end = true;
  return cell;
}
export function caption(text: string) {
  return cell("caption", text);
}
export function tabs(id: string, pages: [string, Row[]][]): Cell {
  return { kind: "tabs", id, tabs: pages.map(([label, rows]) => ({ label, rows })) };
}
export function title(text: string) {
  return cell("title", text);
}
export function setting(label: string, description: string, control: Cell) {
  return setting_with(label, description, [control]);
}
export function setting_with(label: string, description: string, controls: Cell[]): Cell {
  return {
    kind: "setting",
    text: clip(label, 200),
    description: clip(description, 600),
    cells: [...controls],
  };
}
export function switch_(id: string, label: string, description: string, on: boolean): Cell {
  return { kind: "toggle", id, text: clip(label, 200), description: clip(description, 600), checked: on };
}
export function picker_with_icons(id: string, label: string, options: string[][], value: string): Cell {
  const names = options.map(([name]) => name);
  const icons = options.map(([, icon]) => icon);
  return { kind: "dropdown", id, text: clip(label, 64), options: names, icons, value };
}
export function segmented(id: string, options: string[], value: string): Cell {
  return { kind: "segmented", id, options, value };
}
export function list_row(picture: string, name: string, sub: string, round: boolean, actions: Cell[]): Cell {
  const item: Cell = {
    kind: "item",
    src: picture,
    text: clip(name, 200),
    description: clip(sub, 400),
    cells: [...actions],
  };
  if (round) {
    item.round = true;
  }

  return item;
}
export function list_choice(
  id: string,
  picture: string,
  name: string,
  sub: string,
  round: boolean,
  selected: boolean,
) {
  const item = list_row(picture, name, sub, round, []);
  item.id = id;
  item.selected = selected;
  return item;
}
export function empty_state(icon: string, title: string, description: string): Cell {
  return { kind: "empty", icon, text: clip(title, 200), description: clip(description, 600) };
}
export function group(caption_text: string, rows: Row[]) {
  return [row([caption(caption_text)]), ...rows];
}
export function card(cells: Cell[]) {
  return { framed: true, cells: [grid(1, cells)] };
}
export function dialog_buttons(cancel: string[] | undefined | null, confirm: string[], kind: Variant) {
  const cells: Cell[] = [];
  if (cancel) cells.push(at_end(ghost(cancel[0], cancel[1])));
  cells.push(at_end(button_kind(confirm[0], confirm[1], kind)));
  return row(cells);
}
export function end_buttons(buttons: Cell[]) {
  return row(buttons.map(at_end));
}
export const ICONS = [
  "previous",
  "play",
  "shuffle",
  "repeat",
  "repeat-one",
  "pause",
  "next",
  "stop",
  "volume",
  "volume-off",
  "music",
  "star",
  "bell",
  "pin",
  "link",
  "download",
  "refresh",
  "search",
  "settings",
  "inbox",
  "users",
  "user",
  "message",
  "image",
  "clock",
  "eye",
  "eye-off",
  "shield",
  "file",
  "sticker",
  "gif",
  "trash",
  "copy",
  "pencil",
  "plus",
  "check",
  "close",
  "mic",
  "hash",
  "palette",
  "history",
  "ban",
  "at",
  "calendar",
  "globe",
  "smile",
  "forward",
  "bell-off",
  "pin-off",
  "folder",
  "headphones",
  "mic-off",
  "crown",
  "gamepad",
  "lock",
  "reply",
  "translate",
  "bold",
  "italic",
  "strikethrough",
  "code",
  "pencil-off",
  "text-case",
  "bot",
  "sparkles",
  "chevron-left",
  "chevron-right",
  "id",
  "external",
  "chain",
];
export function is_icon(name: string) {
  return ICONS.includes(name);
}
export function with_icon(cell: Cell, icon: string) {
  if (is_icon(icon)) {
    cell.icon = icon;
  }

  return cell;
}
export function glyph(icon: string, tone: string) {
  return with_icon({ kind: "icon", text: "", tone: cell_tone(tone) }, icon);
}

export function icon_text(icon: string, words: string) {
  return with_icon(text(words), icon);
}
export function icon_muted(icon: string, words: string) {
  return with_icon(muted(words), icon);
}
export function toned(cell: Cell, tone: string) {
  cell.tone = cell_tone(tone);
  return cell;
}
const CELL_TONES = [
  "normal",
  "muted",
  "accent",
  "success",
  "warning",
  "danger",
  "link",
  "status_online",
  "status_idle",
  "status_dnd",
];
export function cell_tone(tone: string) {
  if (CELL_TONES.includes(tone)) {
    return tone as Tone;
  } else {
    return "normal";
  }
}
export function solid_badge(words: string, tone: string) {
  return button_face(badge(words, tone), "primary");
}
export function plain_badge(words: string, tone: string) {
  return button_face(badge(words, tone), "ghost");
}
export function icon_badge(icon: string, tooltip: string, tone: string) {
  const cell = with_icon({ kind: "badge", text: "", tone: cell_tone(tone) }, icon);
  if (!tooltip.trim()) {
    return cell;
  } else {
    return tip(cell, tooltip);
  }
}
export function button_face(cell: Cell, variant: Variant) {
  cell.variant = variant;
  return cell;
}

export function fill(cell: Cell) {
  cell.fill = true;
  return cell;
}
export function embed(colour: string, cells: Cell[]) {
  return { ...card(cells), colour: own_colour(colour) };
}
export function embed_title(words: string) {
  return toned(heading(words), "link");
}
export function menu_button(id: string, label: string, icon: string) {
  return with_icon(button(id, label), icon);
}

export function toast_icon(words: string, icon: string) {
  toast_full(words, icon, undefined, "");
}
export function toast_full(words: string, icon: string, room: string | undefined, id: string) {
  post("ui.toast", toast_payload(words, icon, room, id));
}
export function toast_payload(words: string, icon: string, room: string | undefined, id: string) {
  const payload: Line = { text: clip(words, 400) };
  if (is_icon(icon)) payload.icon = icon;
  if (id) payload.id = id;
  if (room) payload.room = room;
  return payload;
}

// Walk only as far as the limit and keep whole Unicode code points.
export function clip(text: string, most: number) {
  if (text == null || text.length <= most) return text;
  let length = 0;
  let cut = 0;
  for (const character of text) {
    if (++length > most) return text.slice(0, cut) + "…";
    if (length < most) cut += character.length;
  }
  return text;
}
export function set_slot(slot: string, tree: Tree) {
  post("ui.set_slot", { slot, tree });
}

export function clear_slot(slot: string) {
  post("ui.clear_slot", { slot });
}
export function set_slot_for(slot: string, person: string, tree: Tree) {
  post("ui.set_slot", { slot, person, tree });
}
export function clear_slot_for(slot: string, person: string) {
  post("ui.clear_slot", { slot, person });
}
export function open_profile(person: string, server: string | undefined) {
  return call("ui.open_profile", { person, server: server || undefined });
}
export function open_role_settings(server: string, role: string) {
  return call("ui.open_role_settings", { server, role });
}
export function dialog(tree: Tree) {
  post("ui.open_dialog", { tree });
}
export function dialog_about(subject: string, tree: Tree) {
  post("ui.open_dialog", { tree, subject });
}
export function toast(text: string) {
  post("ui.toast", { text: clip(text, 400) });
}
export function toast_with(text: string, room: string | undefined, id: string) {
  post("ui.toast", { text: clip(text, 400), room: room ?? undefined, id });
}
export function notice(text: string) {
  post("ui.notice", { text: clip(text, 2000) });
}
export class Toast {
  text = "";
  title = "";
  from = "";
  avatar = "";
  person = "";
  icon = "";
  room = "";
  message = "";
  id = "";
  key = "";
  timeout_ms?: number;
  sticky = false;
  static LONGEST_MS = 60_000;
  static create(text: string) {
    return Object.assign(new Toast(), { text });
  }
  withTitle(title: string) {
    this.title = title;
    return this;
  }
  withFrom(from: string) {
    this.from = from;
    return this;
  }
  withAvatar(avatar: string) {
    this.avatar = avatar;
    return this;
  }
  withPerson(person: string) {
    this.person = person;
    return this;
  }
  withIcon(icon: string) {
    this.icon = icon;
    return this;
  }
  withRoom(room: string) {
    this.room = room;
    return this;
  }
  withMessage(message: string) {
    this.message = message;
    return this;
  }
  withId(id: string) {
    this.id = id;
    return this;
  }
  withKey(key: string) {
    this.key = key;
    return this;
  }
  timeoutMs(ms: number) {
    this.timeout_ms = Math.min(ms, Toast.LONGEST_MS);
    return this;
  }
  withSticky() {
    this.sticky = true;
    return this;
  }
  payload() {
    const payload: Line = { text: clip(this.text, 400) };
    const limits = { title: 120, from: 160, avatar: 2048, person: 64, room: 200, id: 200, key: 128 };
    for (const key of Object.keys(limits) as (keyof typeof limits)[]) {
      if (this[key].trim()) payload[key] = clip(this[key], limits[key]);
    }
    if (is_icon(this.icon)) payload.icon = this.icon;
    if (this.message && this.room) payload.message = this.message;
    if (this.timeout_ms != null) payload.timeout_ms = this.timeout_ms;
    if (this.sticky) payload.sticky = true;
    return payload;
  }
  show() {
    post("ui.toast", this.payload());
  }
}

export const pin_pane = (pane: string, pinned: boolean) => call("ui.pin_pane", { pane, pinned });
export const ColumnEntry = {
  folder: (id: string) => ({ kind: "folder", id }),
  server: (id: string) => ({ kind: "server", id }),
  divider: () => ({ kind: "divider" }),
};
