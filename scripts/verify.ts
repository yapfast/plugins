// Resolve plugin pins against this clone, including commits from a fork.
import { mkdtempSync, mkdirSync, rmSync, readdirSync, copyFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, basename } from "node:path";
import { pathToFileURL } from "node:url";
const binary = process.env.YAPFAST_PLUGINS || Bun.which("yapfast-plugins");
if (!binary) throw Error("Set YAPFAST_PLUGINS to the API 2 yapfast-plugins executable");
const paths = Bun.argv.slice(2);
if (!paths.length)
  paths.push(
    ...readdirSync("plugins")
      .filter((name) => name.endsWith(".json"))
      .sort()
      .map((name) => "plugins/" + name),
  );
const local = pathToFileURL(process.cwd()).href;
const tmp = mkdtempSync(join(tmpdir(), "yapfast-verify-"));
try {
  mkdirSync(join(tmp, "plugins"));
  mkdirSync(join(tmp, "icons"));
  let next = 0;
  async function verify() {
    while (next < paths.length) {
      let path = paths[next++].replaceAll("\\", "/");
      if (!/^plugins\/[a-z0-9.-]+\.json$/.test(path)) throw Error("Invalid listing path " + path);
      const listing = await Bun.file(path).json();
      if (listing.kind === "plugin") {
        listing.source = listing.source.replace(listing.repo, local);
        listing.repo = local;
        if (listing.icon) {
          const expected = "icons/" + basename(path, ".json") + ".webp";
          if (listing.icon !== expected) throw Error("Invalid icon for " + path);
          copyFileSync(expected, join(tmp, expected));
        }
        path = join(tmp, path);
        await Bun.write(path, JSON.stringify(listing));
      }
      const proc = Bun.spawn([binary!, "verify-entry", path], { timeout: 60000, stdout: "inherit", stderr: "inherit" });
      if ((await proc.exited) !== 0) throw Error("Verification failed for " + basename(path));
    }
  }
  const results = await Promise.allSettled(Array.from({ length: 3 }, verify));
  for (const result of results) if (result.status === "rejected") throw result.reason;
  console.log("Verified " + paths.length + " listings");
} finally {
  rmSync(tmp, { recursive: true, force: true });
}
