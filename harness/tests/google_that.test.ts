import { Builder, test } from "../src/helpers";
import assert from "node:assert/strict";
// Google That in the helper: the command sends a search link.
test("the_command_sends_a_link", async () => {
  const fake = await new Builder("google-that").start();
  assert.deepEqual(await fake.command("googlethat", { input: "yapfast plugins" }), "none");
  assert.deepEqual(fake.last("messages.send"), {
    room: "discord:1:2",
    body: "https://www.google.com/search?q=yapfast%20plugins",
  });
  fake.assert_clean();
});

test("settings_change_the_link", async () => {
  const fake = await new Builder("google-that")
    .setting("engine", "DuckDuckGo")
    .setting("hyperlink", true)
    .setting("embed", false)
    .start();
  await fake.command("googlethat", { input: "a b" });
  assert.deepEqual(fake.last("messages.send").body, "[a b](<https://duckduckgo.com/?q=a%20b>)");
});
