import { Builder, ok, test } from "../src/helpers";
import assert from "node:assert/strict";

test("opens_the_selected_page_once_even_when_the_account_becomes_ready_later", async () => {
  const fake = await new Builder("start-up-page")
    .setting("startup_page", "friends")
    .answer("ui.open_page", () => ok(true))
    .start();
  assert.deepEqual(fake.called_with("ui.open_page"), [{ page: "friends" }]);
  await fake.event("account_ready", null, null, false, {});
  assert.equal(fake.called_with("ui.open_page").length, 1);
  fake.assert_clean();
});
