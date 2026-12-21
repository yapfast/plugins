import { Builder, includes, isEmpty, ok, pending, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Copy Status URLs in the helper: the person's row reads their profile and
// the member list and copies the links of what they're doing.
const ADA = "343383572805058560";
function profile() {
  return ok({
    id: ADA,
    name: "Ada",
    username: "ada",
    created_ms: 1,
    bio: "site: https://ada.dev",
    connections: [{ kind: "github", name: "ada", verified: true, url: "https://github.com/ada" }],
    activities: [{ kind: "streaming", name: "Twitch", details: "building things", url: "https://www.twitch.tv/ada" }],
  });
}

test("one_link_is_copied_and_several_are_listed", async () => {
  const fake = await new Builder("copy-status-urls")
    .answer("people.profile", () => pending("profile"))
    .answer("people.members", () => ok([{ id: ADA, name: "Ada", roles: [], activity: "come watch!" }]))
    .start();
  await fake.menu("copy", ADA);
  assert.deepEqual(fake.waiting("people.profile"), [{ person: ADA }]);
  await fake.finish("people.profile", profile());
  assert.deepEqual(fake.last("clipboard.write"), { text: "https://www.twitch.tv/ada" });
  assert(
    fake.toasts.some((t) => t === "Copied URL"),
    `${inspect(fake.toasts)}`,
  );
  // Their status' link, connections and bio too: a list.
  await fake.change({ connections: true, bio: true });
  fake.clear();
  await fake.menu("copy", ADA);
  await fake.finish("people.profile", profile());
  assert(isEmpty(fake.called_with("clipboard.write")));
  const shown = words(fake.slots.dialog);
  assert(
    includes(shown, "https://www.twitch.tv/ada") &&
      includes(shown, "https://github.com/ada") &&
      includes(shown, "https://ada.dev"),
    `${shown}`,
  );
  fake.keep_drawings("copy-status-urls");
  await fake.click("dialog", "copy.1", "");
  assert.deepEqual(fake.last("clipboard.write"), { text: "https://github.com/ada" });
  await fake.click("dialog", "copy.all", "");
  assert.deepEqual(fake.last("clipboard.write"), {
    text: "https://www.twitch.tv/ada\nhttps://github.com/ada\nhttps://ada.dev",
  });
  fake.assert_clean();
});

test("a_custom_status_link_counts_and_none_is_said", async () => {
  const fake = await new Builder("copy-status-urls")
    .answer("people.profile", () => pending("profile"))
    .answer("people.members", () =>
      ok([{ id: ADA, name: "Ada", roles: [], activity: "new video: https://youtu.be/abc!" }]),
    )
    .start();
  await fake.menu("copy", ADA);
  await fake.finish("people.profile", ok({ id: ADA, name: "Ada", username: "ada", created_ms: 1 }));
  assert.deepEqual(fake.last("clipboard.write"), { text: "https://youtu.be/abc" });
  await fake.menu("copy", "999999999999999999");
  await fake.finish("people.profile", ok({ id: "999999999999999999", name: "Bo", username: "bo", created_ms: 1 }));
  assert(fake.toasts.some((t) => includes(t, "Bo has no links")));
  fake.assert_clean();
});

test("the_settings_page_has_groups", async () => {
  const fake = await new Builder("copy-status-urls").start();
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  const page = stringify(fake.slots["settings.page"]);
  for (const words of ["What to copy", "Copying", "connections", "settings_form"]) {
    assert(includes(page, words), `${words}: ${page}`);
  }
  fake.keep_drawings("copy-status-urls-page");
});
