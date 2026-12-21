import { Builder, includes, isEmpty, ok, pending, test, words } from "../src/helpers";
import assert from "node:assert/strict";
// Copy Profile Colors in the helper: the person's row reads their profile
// (answered later, as Discord answers it) and copies its theme colours.
const ROOM = "discord:111111111111111111:222222222222222222";
const ADA = "343383572805058560";
test("the_colours_are_copied", async () => {
  const fake = await new Builder("copy-profile-colors").answer("people.profile", () => pending("profile")).start();
  await fake.event("room_selected", ROOM, null, true, { id: ROOM, name: "general", network: "discord" });
  await fake.menu("main", ADA);
  assert.deepEqual(fake.waiting("people.profile"), [{ person: ADA }]);
  await fake.finish(
    "people.profile",
    ok({ id: ADA, name: "Ada", username: "ada", created_ms: 1, theme_colours: [1052945, 6631526] }),
  );
  assert.deepEqual(fake.last("clipboard.write"), { text: "Primary-color #101111, Secondary-Color #653066" });
  assert(fake.toasts.some((t) => t === "Profile colors copied to clipboard!"));
  // The server profile's, in the open server.
  await fake.change({ format: "css", upper: true });
  await fake.menu("server", ADA);
  assert.deepEqual(fake.waiting("people.profile"), [{ person: ADA, server: "111111111111111111" }]);
  await fake.finish(
    "people.profile",
    ok({ id: ADA, name: "Ada", username: "ada", created_ms: 1, theme_colours: [16711680, 255] }),
  );
  assert.deepEqual(fake.last("clipboard.write"), { text: "linear-gradient(#FF0000, #0000FF)" });
  // No theme: the banner colour, or nothing when that's off.
  await fake.menu("main", ADA);
  await fake.finish("people.profile", ok({ id: ADA, name: "Ada", username: "ada", created_ms: 1, accent: 5793266 }));
  assert.deepEqual(fake.last("clipboard.write"), { text: "#5865F2" });
  await fake.change({ accent: false });
  fake.clear();
  await fake.menu("main", ADA);
  await fake.finish("people.profile", ok({ id: ADA, name: "Ada", username: "ada", created_ms: 1, accent: 5793266 }));
  assert(isEmpty(fake.called_with("clipboard.write")));
  assert(fake.toasts.some((t) => t.startsWith("No profile colors found!")));
  fake.assert_clean();
});

test("every_form_to_pick_from", async () => {
  const fake = await new Builder("copy-profile-colors")
    .answer("people.profile", () => pending("profile"))
    .setting("format", "pick")
    .start();
  await fake.menu("main", ADA);
  await fake.finish(
    "people.profile",
    ok({ id: ADA, name: "Ada", username: "ada", created_ms: 1, theme_colours: [1052945, 6631526] }),
  );
  const shown = words(fake.slots.dialog);
  assert(
    includes(shown, "#101111") &&
      includes(shown, "rgb(101, 48, 102)") &&
      includes(shown, "hsl(") &&
      includes(shown, "Primary-color"),
    `${shown}`,
  );
  fake.keep_drawings("copy-profile-colors");
  await fake.click("dialog", "copy.1", "");
  assert.deepEqual(fake.last("clipboard.write"), { text: "rgb(16, 17, 17)" });
  fake.assert_clean();
});
