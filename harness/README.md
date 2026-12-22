# Test a plugin in QuickJS

Follow [Verify a checkout](../README.md#verify-a-checkout) to install the dependencies and choose a worker. Run these commands from the repository root.

```sh
bun run build channel-tabs
bun test ./harness/tests/channel_tabs.test.ts
bun run behavior
```

Bun runs the tests and plays the part of the parent app. Each `start()` launches a new `yapfast-plugins run` process with the package directory as its store. The worker loads the built `plugin.js`, checks its hash and runs it in QuickJS. Build again after editing the source.

```ts
import assert from "node:assert/strict";
import { Builder, ok, test } from "../src/helpers";

test("new tabs open at the top", async () => {
  const app = await new Builder("channel-tabs")
    .answer("rooms.selected", () => ok({ id: "discord:1:2", name: "general", server: "1", dm: false }))
    .start();
  assert.equal(app.slots.tabs.position, "top");
  app.assert_clean();
});
```

Use `setting` and `stored` before `start` for saved preferences and storage. Use `answer` to supply a response to a host call. The parent checks the required capability before calling your handler. Return `ok(value)` for an immediate result or `pending(tag)` and call `await app.finish(method, ok(value))` later.

Await every action. For work that continues after a reply, use `await app.wait_for("what should happen", app => ...)`. A call to `tick` fires a named timer. Tests close their workers even when an assertion fails. Set `PORTS_DEBUG=1` to print the first 320 characters of each incoming frame.

The simulated parent checks the requests it handles, including widget trees, moderation actions and uploads. The app repository tests the actual permission grants, OS sandbox and client. Run `bun run verify` here to check installation from pinned Git objects.
