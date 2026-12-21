import { expect, test } from "bun:test";
import { existsSync, readdirSync, lstatSync, mkdtempSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import excluded from "../tools/excluded.json";
import { base64_decode, base64_encode, from_utf8, bytesArray } from "../kit/helpers";

test("the registry has one API 2 entry point per package and no legacy binaries", async () => {
  const names = readdirSync("packages");
  const ids = new Set<string>();
  for (const name of names) {
    const dir = "packages/" + name + "/";
    const meta = await Bun.file(dir + "yapfast-plugin.json").json();
    expect(meta.api).toBe(2);
    expect(meta.script).toBe("plugin.js");
    expect(ids.has(meta.id)).toBeFalse();
    ids.add(meta.id);
    expect(existsSync(dir + "plugin.wasm")).toBeFalse();
    for (const path of [meta.script, meta.icon, ...Object.values(meta.assets ?? {})].filter(Boolean)) {
      expect(path).not.toMatch(/(^\/|\\|(^|\/)\.\.(\/|$))/);
      expect(lstatSync(dir + path).isFile()).toBeTrue();
    }
    for (const field of meta.settings ?? []) {
      if (field.secret) expect(field.default ?? "").toBe("");
    }
    if (Object.hasOwn(excluded, name)) expect(existsSync("plugins/" + meta.id + ".json")).toBeFalse();
  }
  for (const name of Object.keys(excluded)) expect(names).toContain(name);
});

test("byte transport handles Unicode, binary data and malformed input", () => {
  const text = "Привет 🐈\n";
  expect(from_utf8(base64_decode(base64_encode(text)))).toBe(text);
  const bytes = Uint8Array.from({ length: 1025 }, (_, i) => i);
  expect(base64_decode(base64_encode(bytes))).toEqual(bytes);
  expect(base64_encode([0, 255])).toBe("AP8=");
  expect(base64_decode("AP8")).toEqual(Uint8Array.of(0, 255));
  for (const bad of ["!bad", "YW Jj", "AAAA=", "Z"]) expect(base64_decode(bad)).toBeUndefined();
  expect(bytesArray(text)).toEqual([...new TextEncoder().encode(text)]);
});

test("the bundle keeps full imports separate from settings and drops unused exports", async () => {
  const root = mkdtempSync(join(tmpdir(), "yapfast-bundle-"));
  try {
    const dir = join(root, "packages/example");
    mkdirSync(dir, { recursive: true });
    const settings = [
      { key: "size", type: "integer", min: 4, label: "Size" },
      { key: "color", type: "select", options: ["blue", "red"] },
      { key: "on", type: "bool", default: false },
    ];
    const meta = { api: 2, script: "plugin.js", name: "Example", settings };
    await Bun.write(join(dir, "yapfast-plugin.json"), JSON.stringify(meta));
    await Bun.write(join(dir, "main.js"), `
      import full from "./yapfast-plugin.json";
      import compact from "./yapfast-plugin.json?settings" with { type: "json" };
      export function testOnly() { return "unused test code"; }
      yapfast.register({ full, compact });
    `);
    const result = Bun.spawnSync([process.execPath, join(import.meta.dir, "../scripts/build.ts"), "example"], {
      cwd: root,
    });
    if (!result.success) throw Error(result.stderr.toString());
    const script = await Bun.file(join(dir, "plugin.js")).text();
    expect(script).not.toContain("unused test code");
    let registered;
    new Function("yapfast", script)({ register(value: unknown) { registered = value; } });
    expect(registered).toEqual({
      full: meta,
      compact: { settings: [
        { key: "size", type: "integer", min: 4 },
        { key: "color", type: "select", options: ["blue"] },
        { key: "on", type: "bool", default: false },
      ] },
    });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
