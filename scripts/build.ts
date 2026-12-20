import { bundle } from "../vendor/sdk/cli/build";
import { readdirSync, existsSync } from "node:fs";

if (Bun.version !== "1.4.3") throw Error("Use Bun 1.4.3 (stable) for reproducible bundles");
const check = Bun.argv.includes("--check");
const names = Bun.argv.slice(2).filter((n) => n !== "--check");
for (const name of names) if (!/^[a-z0-9][a-z0-9-]*$/.test(name)) throw Error("Invalid package name " + name);
const folders = names.length
  ? names.map((n) => "packages/" + n)
  : [
      ...readdirSync("packages")
        .sort()
        .map((n) => "packages/" + n),
      "kit/demo",
    ];
for (const dir of folders) {
  try {
    const meta = await Bun.file(dir + "/yapfast-plugin.json").json();
    if (meta.api !== 2 || meta.script !== "plugin.js" || "wasm" in meta || "wasi" in meta)
      throw Error("Expected API 2 and plugin.js");
    if (existsSync(dir + "/main.js") === existsSync(dir + "/main.ts"))
      throw Error("Expected one main.ts or main.js");
    const source = dir + (existsSync(dir + "/main.ts") ? "/main.ts" : "/main.js");
    const files: Record<string, string> = {};
    if (dir === "packages/petpet") {
      const frames = await Promise.all(
        Array.from({ length: 10 }, async (_, i) =>
          Buffer.from(await Bun.file(dir + "/frames/pet" + i + ".gif").bytes()).toString("base64"),
        ),
      );
      files[process.cwd() + "/" + dir + "/frames.js"] = "export default " + JSON.stringify(frames);
    }
    let script = await bundle(source, files);
    // Bun labels virtual modules with the key used to resolve them.
    // Normalize just that comment, without touching plugin literals.
    for (const path of Object.keys(files)) {
      const label = "// " + path;
      script = Buffer.from(
        Buffer.from(script)
          .toString("utf8")
          .replace(label, "// " + dir + "/frames.js"),
      );
    }
    // Installed plugins only receive their script and declared assets.
    const notices = Bun.file(dir + "/THIRD-PARTY-NOTICES.md");
    if (await notices.exists()) {
      const comments = (await notices.text())
        .split(/\r?\n/)
        .map((line) => (line ? "// " + line : "//"))
        .join("\n");
      script = Buffer.concat([script, Buffer.from("\n" + comments + "\n")]);
    }
    if (!script.length || script.length > 8 * 1024 * 1024) throw Error("Invalid bundle size");
    const path = dir + "/plugin.js";
    if (check) {
      if (!Buffer.from(script).equals(await Bun.file(path).bytes())) throw Error("Stale script");
    } else await Bun.write(path, script);
  } catch (e) {
    console.error(dir, String(e));
    process.exitCode = 1;
  }
}
console.log(folders.length, "packages processed");
