import { Builder, includes, isEmpty, ok, pending, size, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
// Pin Icon in the helper: a pinned row gets a pin on its author line (or a
// card), an unpinned one nothing, and the page picks where it works from the
// sidebar's servers and channels.
test("pinned_rows_get_a_pin_where_picked", async () => {
  const fake = await new Builder("pin-icon")
    .answer("rooms.list", () =>
      ok([
        { id: "discord:10:11", name: "general", network: "discord", server: "10" },
        { id: "discord:20:21", name: "memes", network: "discord", server: "20" },
      ]),
    )
    .answer("servers.list", () => pending("later"))
    .start();
  assert(!fake.has("messages.read"), `it never reads what messages say`);
  // servers.list answers later; its answer names the servers and redraws
  // the page without asking again.
  await fake.finish(
    "servers.list",
    ok([
      { id: "10", name: "Fox Den", muted: false },
      { id: "20", name: "Memes", muted: false },
    ]),
  );
  assert.deepEqual(size(fake.called_with("servers.list")), 1, `a late answer doesn't ask again`);
  let page = stringify(fake.slots["settings.page"]);
  assert(
    includes(page, "settings_form") && includes(page, "#general · Fox Den") && includes(page, '"Fox Den"'),
    `${page}`,
  );
  const pinned = await fake.decorate_row("discord:10:11", "d:1", "7", "", false, true, []);
  assert.deepEqual(
    pinned,
    { author: [{ text: "", icon: "pin", tone: "muted", tooltip: "Pinned message" }] },
    `quiet, as the original's grey pin`,
  );
  assert((await fake.decorate_row("discord:10:11", "d:2", "7", "", false, false, [])) == null, `unpinned`);
  // Only the servers listed now.
  await fake.set_widget("settings.page", "scope.mode", "Only in these", "");
  await fake.set_widget("settings.page", "scope.pick.servers", "Memes", "");
  await fake.click("settings.page", "scope.add.servers", "");
  assert.deepEqual(fake.storage.scope, { allow: true, servers: [{ id: "20", name: "Memes" }], channels: [] });
  assert(!isEmpty(fake.called_with("ui.redecorate")), `a changed scope asks again`);
  assert((await fake.decorate_row("discord:10:11", "d:3", "7", "", false, true, [])) == null, `Fox Den isn't listed`);
  assert((await fake.decorate_row("discord:20:21", "d:4", "7", "", false, true, []))?.author != null);
  // A card with words of your own; your own messages left alone.
  await fake.change({ icon: "custom", custom_icon: "PIN", place: "card", own: false });
  page = words(fake.slots["settings.page"]);
  assert(includes(page, "A card under each pinned message") && includes(page, "PIN"), `${page}`);
  const card = await fake.decorate_row("discord:20:21", "d:5", "7", "a pinned plan", false, true, []);
  assert.deepEqual(words(card?.tree), "PIN\nPinned message\n");
  assert((await fake.decorate_row("discord:20:21", "d:6", "me", "", true, true, [])) == null, `your own`);
  fake.keep_drawings("pin-icon");
  fake.assert_clean();
});
