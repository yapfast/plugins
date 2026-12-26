// Pin only committed packages. Keep a reachable pin while its whole tree matches.
import { lstatSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import excluded from "../tools/excluded.json";

const {
  values: { check },
} = parseArgs({ args: Bun.argv.slice(2), options: { check: { type: "boolean" } } });
const repo = "https://github.com/yapfast/plugins";
const label = "[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?";
const idPattern = new RegExp(`^${label}(?:\\.${label})+$`);
// Yapfast shows a filter for every category it finds, so a new spelling would add one.
const categories = [
  "Activity",
  "Appearance",
  "Chat",
  "Fun",
  "Media",
  "Music",
  "Notifications",
  "Privacy",
  "Profile",
  "Safety",
  "Servers",
  "Social",
  "Sounds",
  "Utility",
  "Voice",
];

function checkId(id: string) {
  if (typeof id !== "string" || id.length > 128 || !idPattern.test(id)) throw Error("Invalid plugin id " + id);
}
function git(...args: string[]) {
  const result = Bun.spawnSync(["git", ...args]);
  if (!result.success) throw Error(result.stderr.toString() || "Git failed");
  return result.stdout.toString().trim();
}
const cache = new Map<string, Map<string, string>>();
function trees(rev: string) {
  if (!cache.has(rev)) {
    const map = new Map<string, string>();
    if (/^[0-9a-f]{40}$/.test(rev) && Bun.spawnSync(["git", "merge-base", "--is-ancestor", rev, "HEAD"]).success) {
      for (const line of git("ls-tree", "--format=%(objectname) %(path)", rev + ":packages").split("\n")) {
        map.set(line.slice(41), line.slice(0, 40));
      }
    }
    cache.set(rev, map);
  }
  return cache.get(rev)!;
}
function file(path: string) {
  const stat = lstatSync(path, { throwIfNoEntry: false });
  if (stat && !stat.isFile()) throw Error("Expected a regular file at " + path);
  return stat;
}
function json(path: string) {
  file(path);
  return JSON.parse(readFileSync(path, "utf8"));
}
// Keep the registry's ASCII JSON format, including UTF-16 surrogate pairs.
// Import maps list the named settings first, then their old numeric aliases.
// By default JSON.stringify moves numeric keys to the front.
function settingOrder(key: string, value: unknown) {
  if (key !== "map" || !value || typeof value !== "object" || Array.isArray(value)) return value;
  const keys = Object.keys(value);
  const aliases = keys.filter((k) => /^\d+$/.test(k));
  if (!aliases.length) return value;
  return new Proxy(value, { ownKeys: () => [...keys.filter((k) => !/^\d+$/.test(k)), ...aliases] });
}
function publish(path: string, value: unknown) {
  const data = Buffer.isBuffer(value)
    ? value
    : Buffer.from(
        JSON.stringify(value, settingOrder, 2).replace(
          /[\u007f-\uffff]/g,
          (c) => "\\u" + c.charCodeAt(0).toString(16).padStart(4, "0"),
        ) + "\n",
      );
  if (file(path) && readFileSync(path).equals(data)) return;
  if (check) throw Error(path + " is stale or missing. Run bun run index");
  writeFileSync(path, data);
}

function entry(path: string, manifest: any, rev: string) {
  const port = json(path + "/port.json");
  if (manifest.api !== 2 || manifest.script !== "plugin.js" || "wasm" in manifest || "wasi" in manifest)
    throw Error(path + " must use API 2 and plugin.js");
  const script = path + "/plugin.js";
  const size = file(script)?.size;
  if (!size || size > 8 * 1024 * 1024) throw Error("Invalid script at " + script);
  const { id, name, version, description, authors = [], license, settings = [], permissions = {} } = manifest;
  for (const field of ["name", "version", "description", "license"])
    if (!manifest[field]) throw Error(path + " lacks " + field);
  if (!categories.includes(port.category))
    throw Error(`${path} has the category ${port.category}. Use one of ${categories.join(", ")}`);
  const listed = {
    kind: "plugin",
    api: 2,
    id,
    name,
    version,
    description,
    authors,
    repo,
    path,
    rev,
    sha256: new Bun.CryptoHasher("sha256").update(readFileSync(script)).digest("hex"),
    category: port.category,
    tags: port.tags ?? [],
    ported_from: (port.original ?? [])
      .filter((o: any) => o.mod && o.name && o.url)
      .map(({ mod, name, url }: any) => ({ mod, name, url })),
    source: repo + "#path=" + path,
    license,
    setting_labels: settings
      .filter((s: any) => !s.hidden && s.type !== "heading" && s.type !== "widget")
      .map((s: any) => s.label),
    icon: "icons/" + id + ".webp",
    permissions: { capabilities: permissions.capabilities ?? [], network: permissions.network ?? [] },
    ...(port.changes?.length ? { changes: port.changes } : {}),
    ...(port.import && Object.keys(port.import).length ? { import: port.import } : {}),
  };
  publish("plugins/" + id + ".json", listed);
  file(path + "/icon.webp");
  publish(listed.icon, readFileSync(path + "/icon.webp"));
  return { ...listed, port };
}

for (const dir of ["plugins", "packages", "icons"])
  if (!lstatSync(dir).isDirectory()) throw Error("Expected a directory at " + dir);
if (git("status", "--porcelain", "--untracked-files=all", "--", "packages"))
  throw Error("Commit changes in packages/ before pinning them.");
const head = git("rev-parse", "HEAD");
const managed = new Set<string>();
const catalog: ReturnType<typeof entry>[] = [];
for (const folder of readdirSync("packages").sort()) {
  if (Object.hasOwn(excluded, folder)) continue;
  const path = "packages/" + folder;
  const tree = trees(head).get(folder);
  if (!tree || !lstatSync(path).isDirectory()) throw Error("Missing package tree " + path);
  const manifest = json(path + "/yapfast-plugin.json");
  const id = manifest.id;
  checkId(id);
  if (managed.has(id)) throw Error("Duplicate package id " + id);
  managed.add(id);
  const listing = "plugins/" + id + ".json";
  const old = file(listing) ? json(listing) : {};
  if (old.kind === "theme") throw Error(listing + " already lists a theme");
  const rev = trees(old.rev ?? "").get(folder) === tree ? old.rev : head;
  catalog.push(entry(path, manifest, rev));
}
publish("catalog.json", { version: 1, ports_sha: readFileSync("PORTS-SHA", "utf8").trim(), plugins: catalog });
const plugins: string[] = [];
for (const name of readdirSync("plugins")
  .filter((n) => n.endsWith(".json"))
  .sort()) {
  const id = name.slice(0, -5);
  checkId(id);
  const path = "plugins/" + name;
  const listing = json(path);
  if (!managed.has(id) && listing.kind !== "theme") throw Error(path + " has no corresponding plugin package");
  if (listing.api !== 2 || listing.id !== id) throw Error(path + " must use API 2 and be named after its id");
  const icon = "icons/" + id + ".webp";
  if (listing.icon && (listing.icon !== icon || !file(icon))) throw Error(path + " needs a regular file at " + icon);
  plugins.push(id);
}
const delisted = json("delisted.json");
if (!Array.isArray(delisted)) throw Error("delisted.json must be an array");
const seen = new Set(plugins);
for (const { id, security, reason } of delisted) {
  checkId(id);
  if (seen.has(id)) throw Error(id + " appears more than once in the registry");
  seen.add(id);
  if (typeof security !== "boolean" || typeof reason !== "string" || !reason.trim())
    throw Error("Provide a security flag and a reason for removing " + id);
}
publish("index.json", { api: 2, plugins, delisted });
console.log(`${catalog.length} plugin packages, ${plugins.length} listings, ${delisted.length} removals`);
