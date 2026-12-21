import { asString, folder, includes, must, root, test } from "../src/helpers";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
// This archived package requests a capability the production host does not provide.
test("the_host_rejects_the_unsupported_capability", async () => {
  const output = Bun.spawnSync([
    must(process.env.YAPFAST_PLUGINS ?? Bun.which("yapfast-plugins")),
    "check-manifest",
    path.join(folder("spotify-crack"), "yapfast-plugin.json"),
  ]);
  assert(!output.success);
  assert(includes(Buffer.from(output.stderr).toString(), "spotify.overrides"));
});

test("the_archived_package_stays_out_of_the_registry", async () => {
  const excluded = must(JSON.parse(String(must(fs.readFileSync(path.join(root(), "tools/excluded.json"))))));
  assert(includes(must(asString(excluded["spotify-crack"])), "spotify.overrides"));
  assert(!fs.existsSync(path.join(root(), "plugins/io.github.yapfast-ports.spotify-crack.json")));
});
