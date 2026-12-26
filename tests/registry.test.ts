import { test, expect } from "bun:test";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

function registry(
  run: (root: string, git: (...args: string[]) => string, index: (...args: string[]) => string) => void,
) {
  const root = mkdtempSync(join(tmpdir(), "yapfast-registry-"));
  try {
    const exec = (cmd: string[]) => {
      const result = Bun.spawnSync(cmd, { cwd: root });
      if (!result.success) throw Error(result.stderr.toString());
      return result.stdout.toString().trim();
    };
    const git = (...args: string[]) =>
      exec([
        "git",
        "-c",
        "user.name=Test",
        "-c",
        "user.email=test@example.invalid",
        "-c",
        "commit.gpgsign=false",
        ...args,
      ]);
    const index = (...args: string[]) =>
      exec([process.execPath, join(import.meta.dir, "../scripts/index.ts"), ...args]);
    git("init", "--quiet");
    for (const path of ["plugins", "icons", "packages/example"]) mkdirSync(join(root, path), { recursive: true });
    for (const [path, data] of Object.entries({
      "PORTS-SHA": "test",
      "delisted.json": "[]",
      "packages/example/icon.webp": "icon",
      "packages/example/plugin.js": "register({})",
      "packages/example/port.json": '{"category":"Chat","import":{"map":{"Mode.On":true,"1":true}}}',
      "packages/example/yapfast-plugin.json": JSON.stringify({
        api: 2,
        id: "test.example",
        script: "plugin.js",
        name: "Example",
        description: "A test",
        version: "1.0.0",
        license: "MIT",
        permissions: { capabilities: ["storage"] },
        settings: [
          { label: "Public", type: "bool" },
          { label: "Secret", type: "string", hidden: true },
        ],
      }),
    }))
      writeFileSync(join(root, path), data);
    git("add", ".");
    git("commit", "-qm", "fixture");
    run(root, git, index);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test("pins only committed package changes and preserves reachable pins", () => {
  registry((root, git, index) => {
    const path = join(root, "plugins/test.example.json");
    const read = () => JSON.parse(readFileSync(path, "utf8"));
    index();
    const first = git("rev-parse", "HEAD");
    expect(read()).toMatchObject({
      rev: first,
      permissions: { capabilities: ["storage"], network: [] },
      setting_labels: ["Public"],
    });
    expect(readFileSync(path, "utf8")).toMatch(/"Mode.On": true,\s+"1": true/);
    git("add", ".");
    git("commit", "-qm", "index");
    index("--check");
    expect(read().rev).toBe(first);
    writeFileSync(join(root, "packages/example/plugin.js"), "register({activate(){}})");
    expect(() => index()).toThrow("Commit changes");
    git("commit", "-qam", "package");
    expect(() => index("--check")).toThrow("stale");
    expect(read().rev).toBe(first);
    const hash = read().sha256;
    index();
    expect(read().rev).toBe(git("rev-parse", "HEAD"));
    expect(read().sha256).not.toBe(hash);
    index("--check");
  });
});

test("rejects orphan listings and ids that are both listed and delisted", () => {
  registry((root, git, index) => {
    index();
    writeFileSync(join(root, "plugins/test.extra.json"), '{"id":"test.extra","api":2,"kind":"plugin"}');
    expect(() => index("--check")).toThrow("no corresponding plugin package");
    rmSync(join(root, "plugins/test.extra.json"));
    writeFileSync(join(root, "delisted.json"), '[{"id":"test.example","security":false,"reason":"retired"}]');
    expect(() => index("--check")).toThrow("more than once");
  });
});

test("refuses a category that isn't on the list", () => {
  registry((root, git, index) => {
    writeFileSync(join(root, "packages/example/port.json"), '{"category":"Profiles"}');
    git("commit", "-qam", "category");
    expect(() => index()).toThrow("has the category Profiles");
  });
});
