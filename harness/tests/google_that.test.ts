import { Builder, test } from "../src/helpers";
import assert from "node:assert/strict";
// Google That in the helper: the command sends a search link.
test("the_command_sends_a_link", async () => {
  const fake = await new Builder("google-that").start();
  assert.deepEqual(await fake.command("googlethat", { input: "café 🙂 !'()*~&+/" }), "none");
  assert.deepEqual(fake.last("messages.send"), {
    room: "discord:1:2",
    body: "https://www.google.com/search?q=caf%C3%A9%20%F0%9F%99%82%20%21%27%28%29%2A~%26%2B%2F",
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
