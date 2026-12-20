import { readdirSync } from "node:fs";
import { resolve } from "node:path";
import { check } from "../vendor/sdk/cli/worker";
import excluded from "../tools/excluded.json";

const dirs = [
  ...readdirSync("packages")
    .filter((n) => !Object.hasOwn(excluded, n))
    .map((n) => "packages/" + n),
  "kit/demo",
];
let failed = 0;
for (const folder of dirs) {
  const dir = resolve(folder);
  const meta = await Bun.file(dir + "/yapfast-plugin.json").json();
  try {
    await check({ dir, meta, files: {} });
  } catch (error) {
    console.error(folder, String(error));
    failed++;
  }
}
console.log(dirs.length - failed, "of", dirs.length, "listed plugins and demo activated");
if (failed) process.exitCode = 1;
