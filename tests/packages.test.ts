import { expect, test } from "bun:test";
import { existsSync, readdirSync, lstatSync } from "node:fs";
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
  expect(base64_decode("!bad")).toBeUndefined();
  expect(bytesArray(text)).toEqual([...new TextEncoder().encode(text)]);
});
