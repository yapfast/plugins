// Mirror the parent checks that the worker cannot perform on its own.
import assert from "node:assert/strict";

const strings = (xs: any) => Array.isArray(xs) && xs.every((x) => typeof x === "string");
const uint = (x: any, max = Number.MAX_SAFE_INTEGER) => Number.isInteger(x) && x >= 0 && x <= max;
const length = (s: string) => Array.from(s ?? "").length;
function fields(value: any, allowed: string[]) {
  assert(value && typeof value === "object" && !Array.isArray(value), "expected an object");
  for (const key of Object.keys(value)) assert(allowed.includes(key), "unknown field " + key);
}

const kinds =
  "text heading muted code badge icon image button link toggle select input slider progress divider spacer dropdown number textarea color spinner list table tabs section grid tile settings_form segmented setting item empty caption title swatch".split(
    " ",
  );
const interactive = "button link toggle select dropdown input textarea number color slider tabs section".split(" ");
function rows(list: any) {
  assert(Array.isArray(list));
  for (const row of list) {
    fields(row, ["framed", "indent", "center", "colour", "cells"]);
    if ("colour" in row) assert.equal(typeof row.colour, "string");
    if ("framed" in row) assert.equal(typeof row.framed, "boolean");
    if ("indent" in row) assert(uint(row.indent, 255));
    if ("cells" in row) cells(row.cells);
  }
}
function cells(list: any) {
  assert(Array.isArray(list));
  for (const cell of list) {
    assert(cell && typeof cell === "object" && !Array.isArray(cell));
    if (interactive.includes(cell.kind))
      assert(typeof cell.id === "string" && /^[\w.:@-]{1,64}$/.test(cell.id), "invalid interactive id");
    for (const [key, value] of Object.entries<any>(cell)) {
      if ("id text value src tooltip icon hover_src description colour".split(" ").includes(key))
        assert.equal(typeof value, "string", key);
      else if ("checked enabled ordered collapsed pixelated selected end small round fill".split(" ").includes(key))
        assert.equal(typeof value, "boolean", key);
      else
        switch (key) {
          case "kind":
            assert(kinds.includes(value), "unknown cell " + value);
            break;
          case "tone":
            assert(
              [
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
              ].includes(value),
            );
            break;
          case "variant":
            assert(["primary", "secondary", "danger", "ghost", "link", "success"].includes(value));
            break;
          case "columns":
            assert(uint(value, 255));
            break;
          case "width":
          case "height":
            if (value === null) break;
          case "min":
          case "max":
          case "step":
            assert.equal(typeof value, "number");
            break;
          case "options":
          case "items":
          case "header":
          case "icons":
            assert(strings(value));
            break;
          case "table":
            assert(Array.isArray(value) && value.every(strings));
            break;
          case "crop":
          case "hover_crop":
            assert(
              value === null || (Array.isArray(value) && value.length === 4 && value.every((n) => uint(n, 0xffffffff))),
            );
            break;
          case "rows":
            rows(value);
            break;
          case "cells":
            cells(value);
            break;
          case "tabs":
            assert(Array.isArray(value));
            for (const pane of value) {
              fields(pane, ["label", "rows"]);
              assert.equal(typeof pane.label, "string");
              if ("rows" in pane) rows(pane.rows);
            }
            break;
          default:
            assert.fail("unknown cell field " + key);
        }
    }
  }
}
export function tree_fits(tree: any) {
  if (Array.isArray(tree)) return rows(tree);
  fields(tree, ["rows"]);
  if ("rows" in tree) rows(tree.rows);
}
export function options_fit(method: string, p: any) {
  const choice = (k: string, ...options: string[]) => assert(p[k] == null || options.includes(p[k]), "invalid " + k);
  const within = (k: string, low: number, high: number) =>
    assert(typeof p[k] !== "number" || (p[k] >= low && p[k] <= high), "invalid " + k);
  if (method === "ui.picker_options") {
    choice("gif_pick", "send", "insert");
    choice("sticker_pick", "send", "insert");
    choice("suggest", "all", "unicode", "here");
    choice("gif_tab", "trending", "favourites");
    assert((p.hide_servers?.length ?? 0) <= 512);
  } else if (method === "ui.media_options") {
    within("zoom_speed", 0.1, 5);
    within("max_zoom", 1, 50);
    within("voice_speed", 0.5, 2);
  } else for (const v of Object.values(p)) if (typeof v === "string") assert(length(v) <= 64 && !v.includes("\n"));
  const kept = Object.entries(p).filter(
    ([, v]) => v != null && (typeof v !== "string" || v.trim()) && (!Array.isArray(v) || v.length),
  );
  return kept.length ? Object.fromEntries(kept) : null;
}
export function suggestions_fit({ items = [] }: any) {
  assert(items.length <= 512);
  for (const i of items) {
    assert(/^[\w+-]{2,32}$/.test((i.name ?? "").trim().replace(/^:+|:+$/g, "")));
    assert(typeof i.insert === "string" && length(i.insert) > 0 && length(i.insert) <= 2000);
    assert(length(i.detail?.trim()) <= 64);
  }
  return items;
}
export function unfurl_fits({ urls }: any) {
  assert(strings(urls) && urls.length > 0 && urls.length <= 10);
  for (const url of urls) assert(/^https?:\/\//.test(url) && Buffer.byteLength(url) <= 2048);
}
export function toast_fits(p: any) {
  fields(p, "text title from avatar person icon room message id key timeout_ms sticky".split(" "));
  for (const [key, v] of Object.entries(p))
    assert(key === "timeout_ms" ? uint(v) : typeof v === (key === "sticky" ? "boolean" : "string"), key);
  assert(p.text?.trim() || p.title?.trim() || p.person?.trim());
}
function tooltip(text = "") {
  assert(length(text) <= 200 && text.replace(/\n$/, "").split("\n").length <= 4);
}
export function place(p: any, manifest: any, modify: boolean) {
  const id = p.id?.trim() ?? "";
  assert(["server", "folder", "home", "rail_item", "friend"].includes(p.place));
  assert(p.place === "home" ? !id : id && Buffer.byteLength(id) <= 512);
  if (p.place === "rail_item") assert(manifest.rail_items?.some((i: any) => i.action === id));
  assert((p.badges?.length ?? 0) <= 3);
  tooltip(p.tooltip?.trim());
  assert(length(p.name?.trim()) <= 100);
  const icon = p.icon?.trim();
  if (icon) assert(icon.startsWith("https://") || !/[/:.]/.test(icon));
  const changed = p.hidden || p.name?.trim() || icon || p.unread != null || p.colour != null || p.order != null;
  assert(!changed || modify, "changing the list requires ui.modify");
  return changed || p.badges?.length || p.tooltip?.trim();
}
export function row_fits(p: any) {
  assert(p.room?.trim());
  assert((p.badges?.length ?? 0) <= 3 && (p.buttons?.length ?? 0) <= 3);
  for (const b of p.buttons ?? []) assert(b.id?.trim());
  tooltip(p.tooltip);
}
export function moderation_fits(p: any) {
  assert(
    "timeout end_timeout kick ban unban add_role remove_role mute unmute deafen undeafen move disconnect"
      .split(" ")
      .includes(p.action),
  );
  assert(p.server?.trim() && p.person?.trim());
  if (p.action === "timeout") assert(uint(p.minutes, 40320) && p.minutes > 0);
  if (p.action === "ban") assert(p.delete_seconds == null || uint(p.delete_seconds, 604800));
  if (["add_role", "remove_role"].includes(p.action)) assert(p.role);
  if (p.action === "move") assert(p.channel);
}
export function arrange_fits({ entries }: any) {
  assert(Array.isArray(entries));
  const seen = new Set();
  for (const entry of entries) {
    for (const server of entry.servers ?? []) {
      const bare = server.replace(/^discord:/, "");
      assert(!seen.has(bare), "duplicate server " + bare);
      seen.add(bare);
    }
    const name = entry.folder?.name ?? "";
    assert(length(name) <= 100 && !name.includes("\n"));
  }
}
export function notification_fits(p: any) {
  assert(p.text?.trim() && (p.buttons?.length ?? 0) <= 3);
  for (const b of p.buttons ?? []) assert(b.id && b.label && length(b.label) <= 32);
}
