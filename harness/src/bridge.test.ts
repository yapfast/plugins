import {
  options_fit,
  toast_fits,
  unfurl_fits,
  suggestions_fit,
  arrange_fits,
  moderation_fits,
  notification_fits,
  row_fits,
} from "./validate";
import { test } from "bun:test";
import assert from "node:assert/strict";
test("options_are_checked_and_kept_as_the_bridge_does", async () => {
  assert.deepEqual(options_fit("ui.picker_options", {}), null);
  assert.deepEqual(options_fit("ui.picker_options", { gif_pick: "insert", hide_servers: [] }), { gif_pick: "insert" });
  assert.throws(() => options_fit("ui.picker_options", { suggest: "some" }));
  assert.throws(() => options_fit("ui.media_options", { zoom_speed: 6.0 }));
  assert(options_fit("ui.media_options", { voice_speed: 1.5, viewer_zoom: true }) != null);
  assert.throws(() => options_fit("ui.time_options", { same_day: "HH:mm\nss" }));
  assert.deepEqual(options_fit("ui.time_options", { same_day: " " }), null);
});

test("toast_cards_are_checked", async () => {
  assert.doesNotThrow(() => toast_fits({ text: "hi" }));
  assert.doesNotThrow(() =>
    toast_fits({ text: "", title: "Ann", avatar: "https://a.test/a.png", timeout_ms: 5000, sticky: true, key: "k" }),
  );
  assert.doesNotThrow(() => toast_fits({ text: " ", person: "1" }));
  assert.throws(() => toast_fits({ text: " " }), `says nothing`);
  assert.throws(() => toast_fits({ text: "x", timeout_ms: "5" }));
  assert.throws(() => toast_fits({ text: "x", colour: "red" }));
});

test("suggestions_and_unfurls_are_checked", async () => {
  assert.doesNotThrow(() => suggestions_fit({ items: [{ name: "shrug", insert: "x" }] }));
  assert.throws(() => suggestions_fit({ items: [{ name: "a", insert: "x" }] }));
  assert.throws(() => suggestions_fit({ items: [{ name: "has space", insert: "x" }] }));
  assert.throws(() => suggestions_fit({ items: [{ name: "ok", insert: "" }] }));
  assert.doesNotThrow(() => unfurl_fits({ urls: ["https://a.test"] }));
  assert.throws(() => unfurl_fits({ urls: [] }));
  assert.throws(() => unfurl_fits({ urls: ["ftp://a"] }));
});

test("rows_are_checked", async () => {
  assert.doesNotThrow(() => row_fits({ room: "r", badges: [], tooltip: "a\nb" }));
  assert.throws(() => row_fits({ badges: [] }));
  assert.throws(() => row_fits({ room: "r", buttons: [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }] }));
  assert.throws(() => row_fits({ room: "r", buttons: [{ icon: "eye" }] }));
  assert.throws(() => row_fits({ room: "r", tooltip: "1\n2\n3\n4\n5" }));
  assert.throws(() => row_fits({ room: "r", badges: [1, 2, 3, 4] }));
});

test("moderation_is_checked", async () => {
  let base = (extra) => {
    return { server: "1", person: "2", ...extra };
  };
  assert.doesNotThrow(() => moderation_fits(base({ action: "kick" })));
  assert.doesNotThrow(() => moderation_fits(base({ action: "timeout", minutes: 10 })));
  assert.throws(() => moderation_fits(base({ action: "timeout", minutes: 0 })));
  assert.throws(() => moderation_fits(base({ action: "ban", delete_seconds: 700_000 })));
  assert.throws(() => moderation_fits(base({ action: "add_role" })));
  assert.throws(() => moderation_fits(base({ action: "move" })));
  assert.throws(() => moderation_fits(base({ action: "bonk" })));
  assert.throws(() => moderation_fits({ action: "kick", server: "1" }));
});

test("arrange_and_notifications_are_checked", async () => {
  assert.doesNotThrow(() =>
    arrange_fits({ entries: [{ servers: ["1"] }, { folder: { name: "F" }, servers: ["2", "3"] }] }),
  );
  assert.throws(() => arrange_fits({ entries: [{ servers: ["1"] }, { servers: ["discord:1"] }] }));
  assert.throws(() => arrange_fits({ entries: [{ folder: { name: "a\nb" }, servers: [] }] }));
  assert.throws(() => arrange_fits({}));
  assert.doesNotThrow(() => notification_fits({ text: "t", buttons: [{ id: "a", label: "A" }] }));
  assert.throws(() => notification_fits({ text: "t", buttons: [{ id: "a" }] }));
  assert.throws(() => notification_fits({ text: "" }));
  assert.throws(() => notification_fits({ text: "t", buttons: [{ id: "a", label: "x".repeat(33) }] }));
});
