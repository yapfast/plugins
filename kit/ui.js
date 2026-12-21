import * as h from "./helpers";
import { post } from "./host";
import { own_colour } from "./look";
import { colour as parseColour } from "./text";
export function tree(rows) {
  return { rows: [...rows] };
}
/** @returns {import("@yapfast/sdk").Row} */
export function row(cells) {
  return { cells: [...cells] };
}
/** @returns {import("@yapfast/sdk").Cell} */
export function cell(kind, text1) {
  return { kind: kind, text: clip(text1, 4000) };
}
export function text(text2) {
  return cell("text", text2);
}
export function muted(text3) {
  return cell("muted", text3);
}
export function heading(text4) {
  return cell("heading", text4);
}
export function code(text5) {
  return cell("code", text5);
}
/** @returns {import("@yapfast/sdk").Cell} */
export function badge(text6, tone) {
  return { kind: "badge", text: clip(text6, 64), tone: tone };
}
/** @returns {import("@yapfast/sdk").Cell} */
export function button(id, text7) {
  return { kind: "button", id: id, text: clip(text7, 64) };
}
/** @returns {import("@yapfast/sdk").Cell} */
export function icon_button(id, icon, text8) {
  return { kind: "button", id: id, icon: icon, text: clip(text8, 64), tooltip: clip(text8, 256) };
}
export function button_logo(id, text9, src) {
  let cell10 = button(id, text9);
  cell10["src"] = src;
  return cell10;
}
/** @returns {import("@yapfast/sdk").Cell} */
export function link(id, text11) {
  return { kind: "link", id: id, text: clip(text11, 64) };
}
/** @returns {import("@yapfast/sdk").Cell} */
export function image(src, alt) {
  return { kind: "image", src: src, text: clip(alt, 200) };
}
/** @returns {import("@yapfast/sdk").Cell} */
export function toggle(id, text12, checked) {
  return { kind: "toggle", id: id, text: clip(text12, 64), checked: checked };
}
/** @returns {import("@yapfast/sdk").Cell} */
export function input(id, placeholder, value) {
  return { kind: "input", id: id, text: clip(placeholder, 64), value: value };
}
/** @returns {import("@yapfast/sdk").Cell} */
export function textarea(id, label, value) {
  return { kind: "textarea", id: id, text: clip(label, 64), value: value };
}
/** @returns {import("@yapfast/sdk").Cell} */
export function dropdown(id, label, options, value) {
  return { kind: "dropdown", id: id, text: clip(label, 64), options: options, value: value };
}
/** @returns {import("@yapfast/sdk").Cell} */
export function progress(text13, value, min, max, tone) {
  return {
    kind: "progress",
    text: clip(text13, 200),
    value: number_text(value),
    min: min,
    max: max,
    tone: tone,
  };
}
/** @returns {import("@yapfast/sdk").Cell} */
export function slider(id, text14, value, min, max) {
  return { kind: "slider", id: id, text: clip(text14, 64), value: number_text(value), min: min, max: max };
}
/** @returns {import("@yapfast/sdk").Cell} */
export function number(id, text15, value, min, max, step) {
  return {
    kind: "number",
    id: id,
    text: clip(text15, 64),
    value: number_text(value),
    min: min,
    max: max,
    step: step,
  };
}
/** @returns {import("@yapfast/sdk").Cell} */
export function spinner(text16) {
  return { kind: "spinner", text: clip(text16, 200) };
}
/** @returns {import("@yapfast/sdk").Cell} */
export function settings_form(keys) {
  return { kind: "settings_form", options: keys };
}
/** @returns {import("@yapfast/sdk").Cell} */
export function color(id, value) {
  return { kind: "color", id: id, value: hex_colour(value) ?? "" };
}
export function color_setting(label, description, id, value) {
  return setting(label, description, color(id, value));
}
export function hex_colour(text17) {
  if (typeof text17 !== "string") return;
  try {
    let digits = h.requireValue(h.strip_prefix(text17.trim(), "#"));
    if (/[^0-9a-fA-F]/.test(digits)) {
      return undefined;
    }

    return h.map(parseColour(text17), (rgb) => `#${h.format(rgb, "06x")}`);
  } catch (error) {
    return h.propagate(error);
  }
}
export function enabled(cell18, enabled19) {
  cell18["enabled"] = enabled19;
  return cell18;
}
export function number_text(value) {
  if (h.equal(h.fract(value), 0.0) && Math.abs(value) < 9e15) {
    return `${h.integer(value)}`;
  } else {
    return h.to_string(value);
  }
}
/** @returns {import("@yapfast/sdk").Cell} */
export function list(items, ordered) {
  return { kind: "list", items: h.collect(h.iter(items)), ordered: ordered };
}
/** @returns {import("@yapfast/sdk").Cell} */
export function table(header, rows) {
  return { kind: "table", header: header, table: rows };
}
/** @returns {import("@yapfast/sdk").Cell} */
export function grid(columns, cells) {
  return { kind: "grid", columns: h.clamp(columns, 1, 8), cells: [...cells] };
}
/** @returns {import("@yapfast/sdk").Cell} */
export function section(id, text20, collapsed, rows) {
  return {
    kind: "section",
    id: id,
    text: clip(text20, 64),
    collapsed: collapsed,
    rows: [...rows],
  };
}
/** @returns {import("@yapfast/sdk").Cell} */
export function divider() {
  return { kind: "divider" };
}
/** @returns {import("@yapfast/sdk").Cell} */
export function spacer() {
  return { kind: "spacer" };
}
export function tip(cell21, tooltip) {
  cell21["tooltip"] = clip(tooltip, 256);
  return cell21;
}
/** @returns {import("@yapfast/sdk").Cell} */
export function swatch(colour, text22) {
  return { kind: "swatch", colour: own_colour(colour) ?? "", text: clip(text22, 200) };
}
export function coloured(cell23, colour) {
  {
    let code25 = own_colour(colour);
    if (code25 != null) {
      cell23["colour"] = code25;
    }
  }
  return cell23;
}
/** @returns {import("@yapfast/sdk").Cell} */
export function button_kind(id, text26, kind) {
  return { kind: "button", id: id, text: clip(text26, 64), variant: kind };
}
export function primary(id, text27) {
  return button_kind(id, text27, "primary");
}
export function secondary(id, text28) {
  return button_kind(id, text28, "secondary");
}
export function danger(id, text29) {
  return button_kind(id, text29, "danger");
}
export function ghost(id, text30) {
  return button_kind(id, text30, "ghost");
}
export function link_button(id, text31) {
  return button_kind(id, text31, "link");
}
export function small(cell32) {
  cell32["small"] = true;
  return cell32;
}
export function at_end(cell33) {
  cell33["end"] = true;
  return cell33;
}
export function caption(text34) {
  return cell("caption", text34);
}
export function title(text35) {
  return cell("title", text35);
}
export function setting(label, description, control) {
  return setting_with(label, description, [control]);
}
/** @returns {import("@yapfast/sdk").Cell} */
export function setting_with(label, description, controls) {
  return {
    kind: "setting",
    text: clip(label, 200),
    description: clip(description, 600),
    cells: h.collect(h.iter(controls)),
  };
}
/** @returns {import("@yapfast/sdk").Cell} */
export function switch_(id, label, description, on) {
  return { kind: "toggle", id: id, text: clip(label, 200), description: clip(description, 600), checked: on };
}
export function picker_with_icons(id, label, options, value) {
  let names = h.collect(
    h.map(h.iter(options), (arg36) => {
      let name = arg36[0];
      return h.as_str(name);
    }),
  );
  let icons = h.collect(
    h.map(h.iter(options), (arg37) => {
      let icon = arg37[1];
      return h.as_str(icon);
    }),
  );
  return { kind: "dropdown", id: id, text: clip(label, 64), options: names, icons: icons, value: value };
}
/** @returns {import("@yapfast/sdk").Cell} */
export function segmented(id, options, value) {
  return { kind: "segmented", id: id, options: options, value: value };
}
/** @returns {import("@yapfast/sdk").Cell} */
export function list_row(picture, name, sub, round, actions) {
  let row38 = {
    kind: "item",
    src: picture,
    text: clip(name, 200),
    description: clip(sub, 400),
    cells: [...actions],
  };
  if (round) {
    row38["round"] = true;
  }

  return row38;
}
export function list_choice(id, picture, name, sub, round, selected) {
  let row39 = list_row(picture, name, sub, round, []);
  row39["id"] = id;
  row39["selected"] = selected;
  return row39;
}
/** @returns {import("@yapfast/sdk").Cell} */
export function empty_state(icon, title40, description) {
  return { kind: "empty", icon: icon, text: clip(title40, 200), description: clip(description, 600) };
}
export function group(caption_text, rows) {
  let all = [row([caption(caption_text)])];
  all = h.extended(all, rows);
  return all;
}
export function card(cells) {
  return { framed: true, cells: [grid(1, cells)] };
}
export function dialog_buttons(cancel, confirm, kind) {
  let cells = [];
  {
    let value41;
    let id;
    let text42;
    if (((value41 = cancel), value41 != null) && ((id = value41[0]), true) && ((text42 = value41[1]), true)) {
      cells = h.append(cells, at_end(ghost(id, text42)));
    }
  }
  cells = h.append(cells, at_end(button_kind(confirm[0], confirm[1], kind)));
  return row(cells);
}
export function end_buttons(buttons) {
  return row(h.map(h.iter(buttons), at_end));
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
export function is_icon(name) {
  return h.contains(ICONS, name);
}
export function with_icon(cell43, icon) {
  if (is_icon(icon)) {
    cell43["icon"] = icon;
  }

  return cell43;
}
export function glyph(icon, tone) {
  return with_icon({ kind: "icon", text: "", tone: cell_tone(tone) }, icon);
}
export function glyph_sized(icon, tone, size) {
  let cell44 = glyph(icon, tone);
  cell44["width"] = h.clamp(size, 8, 64);
  return cell44;
}
export function icon_text(icon, words) {
  return with_icon(text(words), icon);
}
export function icon_muted(icon, words) {
  return with_icon(muted(words), icon);
}
export function toned(cell45, tone) {
  cell45["tone"] = cell_tone(tone);
  return cell45;
}
export const CELL_TONES = ["normal", "muted", "accent", "success", "warning", "danger", "link"];
export function cell_tone(tone) {
  if (h.contains(CELL_TONES, tone)) {
    return tone;
  } else {
    return "normal";
  }
}
export function solid_badge(words, tone) {
  return button_face(badge(words, tone), "primary");
}
export function plain_badge(words, tone) {
  return button_face(badge(words, tone), "ghost");
}
export function icon_badge(icon, tooltip, tone) {
  let cell46 = with_icon({ kind: "badge", text: "", tone: cell_tone(tone) }, icon);
  if (h.is_empty(tooltip.trim())) {
    return cell46;
  } else {
    return tip(cell46, tooltip);
  }
}
export function button_face(cell47, variant) {
  cell47["variant"] = variant;
  return cell47;
}
export function icon_tile(id, icon, label, width, selected) {
  let cell48 = with_icon({ kind: "tile", id: id, text: clip(label, 64), selected: selected }, icon);
  if (width > 0) {
    cell48["width"] = width;
  }

  return cell48;
}
export function fill(cell49) {
  cell49["fill"] = true;
  return cell49;
}
export function embed(colour, cells) {
  let row50 = card(cells);
  {
    let code52 = own_colour(colour);
    if (code52 != null) {
      row50["colour"] = code52;
    }
  }
  return row50;
}
export function embed_title(words) {
  return toned(heading(words), "link");
}
export function menu_button(id, label, icon) {
  return with_icon(button(id, label), icon);
}
export function menu_danger(id, label, icon) {
  return with_icon(danger(id, label), icon);
}
export function menu_toggle(id, label, checked) {
  return toggle(id, label, checked);
}
export function toast_icon(words, icon) {
  toast_full(words, icon, undefined, "");
}
export function toast_full(words, icon, room, id) {
  post("ui.toast", toast_payload(words, icon, room, id));
}
export function toast_payload(words, icon, room, id) {
  let payload = { text: clip(words, 400) };
  if (is_icon(icon)) {
    payload["icon"] = icon;
  }

  if (!h.is_empty(id)) {
    payload["id"] = id;
  }

  {
    let value53;
    let room55;
    if (
      ((value53 = h.filter(room, (room54) => !h.is_empty(room54))), value53 != null) &&
      ((room55 = value53), true)
    ) {
      payload["room"] = room55;
    }
  }
  return payload;
}
export function notice_icon(markdown, icon) {
  post("ui.notice", notice_payload(markdown, icon));
}
export function notice_payload(markdown, icon) {
  let payload = { text: clip(markdown, 2000) };
  if (is_icon(icon)) {
    payload["icon"] = icon;
  }

  return payload;
}
// Walk only as far as the limit and keep whole Unicode code points.
export function clip(text, most) {
  if (text == null || text.length <= most) return text;
  let length = 0;
  let cut = 0;
  for (const character of text) {
    if (++length > most) return text.slice(0, cut) + "…";
    if (length < most) cut += character.length;
  }
  return text;
}
export function set_slot(slot, tree57) {
  post("ui.set_slot", { slot: slot, tree: tree57 });
}
export function set_part(slot, part, tree58) {
  post("ui.set_slot", { slot: slot, part: part, tree: tree58 });
}
export function clear_slot(slot) {
  post("ui.clear_slot", { slot: slot });
}
export function set_slot_for(slot, person, tree59) {
  post("ui.set_slot", { slot: slot, person: person, tree: tree59 });
}
export function clear_slot_for(slot, person) {
  post("ui.clear_slot", { slot: slot, person: person });
}
export function open_profile(person, server) {
  let payload = { person: person };
  {
    let value60;
    let server62;
    if (
      ((value60 = h.filter(server, (server61) => !h.is_empty(server61))), value60 != null) &&
      ((server62 = value60), true)
    ) {
      payload["server"] = server62;
    }
  }
  return answer("ui.open_profile", payload);
}
export function open_role_settings(server, role) {
  return answer("ui.open_role_settings", { server: server, role: role });
}
export function dialog(tree63) {
  post("ui.open_dialog", { tree: tree63 });
}
export function dialog_about(subject, tree64) {
  post("ui.open_dialog", { tree: tree64, subject: subject });
}
export function toast(text65) {
  post("ui.toast", { text: clip(text65, 400) });
}
export function toast_with(text66, room, id) {
  let payload = { text: clip(text66, 400), id: id };
  {
    let room68 = room;
    if (room68 != null) {
      payload["room"] = room68;
    }
  }
  post("ui.toast", payload);
}
export function notice(text69) {
  post("ui.notice", { text: clip(text69, 2000) });
}
export function answer(method, payload) {
  const value70 = h.call_send(method, payload);
  if (!h.failed(value70)) {
    let answer71 = value70;
    return answer71;
  } else if (h.failed(value70)) {
    let error = value70.failure;
    return { variant: "Error", ...{ message: h.to_string(error) } };
  }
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
  timeout_ms = undefined;
  sticky = false;
  static LONGEST_MS = 60_000;
  static create(text72) {
    return Object.assign(new Toast(), { text: text72 });
  }
  withTitle(title73) {
    this.title = title73;
    return this;
  }
  withFrom(from) {
    this.from = from;
    return this;
  }
  withAvatar(avatar) {
    this.avatar = avatar;
    return this;
  }
  withPerson(person) {
    this.person = person;
    return this;
  }
  withIcon(icon) {
    this.icon = icon;
    return this;
  }
  withRoom(room) {
    this.room = room;
    return this;
  }
  withMessage(message) {
    this.message = message;
    return this;
  }
  withId(id) {
    this.id = id;
    return this;
  }
  withKey(key) {
    this.key = key;
    return this;
  }
  timeoutMs(ms) {
    this.timeout_ms = Math.min(ms, Toast.LONGEST_MS);
    return this;
  }
  withSticky() {
    this.sticky = true;
    return this;
  }
  payload() {
    let payload = { text: clip(this.text, 400) };
    for (const item74 of h.items([
      ["title", this.title, 120],
      ["from", this.from, 160],
      ["avatar", this.avatar, 2048],
      ["person", this.person, 64],
      ["room", this.room, 200],
      ["id", this.id, 200],
      ["key", this.key, 128],
    ])) {
      let name = item74[0];
      let value = item74[1];
      let most = item74[2];
      if (!h.is_empty(value.trim())) {
        payload[name] = clip(value, most);
      }
    }
    if (is_icon(this.icon)) {
      payload["icon"] = this.icon;
    }

    if (!h.is_empty(this.message) && !h.is_empty(this.room)) {
      payload["message"] = this.message;
    }

    {
      let ms = this.timeout_ms;
      if (ms != null) {
        payload["timeout_ms"] = ms;
      }
    }
    if (this.sticky) {
      payload["sticky"] = true;
    }

    return payload;
  }
  show() {
    post("ui.toast", this.payload());
  }
}
export class Value {
  withColour(colour) {
    return coloured(this, colour);
  }
}
export const link_options = (ask_masked) => h.call_send("ui.link_options", { ask_masked });
export const pin_pane = (pane, pinned) => h.call_send("ui.pin_pane", { pane, pinned });
export const ColumnEntry = {
  folder: (id) => ({ kind: "folder", id }),
  server: (id) => ({ kind: "server", id }),
  divider: () => ({ kind: "divider" }),
};
