import { Builder, asString, includes, must, test } from "../src/helpers";
import assert from "node:assert/strict";
// Custom Commands in the helper: tags from settings and from /tag-add are
// sent, filled, listed, kept private, and expanded inline.
test("tags_send_fill_and_list", async () => {
  const fake = await new Builder("custom-commands")
    .setting("tags", [{ name: "hi", text: "Hello {{who=everyone}}!", private: false }])
    .setting("inline", ";;")
    .start();
  await fake.event("room_selected", "discord:1:2", null, true, {});
  assert.deepEqual(await fake.command("tag", { name: "hi", args: "who=Ada" }), "none");
  assert.deepEqual(fake.last("messages.send"), { room: "discord:1:2", body: "Hello Ada!" });
  const privateResult = await fake.command("tag", { name: "hi", private: true });
  assert.deepEqual(privateResult.notice?.text, "Hello everyone!");
  await fake.command("tag-add", { name: "brb", text: "be right back" });
  assert(Array.isArray(fake.storage.made?.brb));
  assert(includes(must(asString((await fake.command("tags", {}))?.notice?.text)), "`brb`"));
  assert.deepEqual((await fake.send("discord:1:2", "ok ;;brb"))?.changed?.draft?.body, "ok be right back");
  assert(typeof (await fake.command("tag", { name: "nope" }))?.failed?.message === "string");
  await fake.command("tag-delete", { name: "brb" });
  assert.deepEqual(await fake.send("discord:1:2", "ok ;;brb"), "unchanged");
  fake.assert_clean();
});
