"""Generate the marketplace from committed packages, or check it without writing."""

import argparse
from functools import cache
import hashlib
import json
from pathlib import Path
import re
import subprocess

REPO = "https://github.com/yapfast/plugins"
label = r"[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?"


def check_id(name):
    if len(name) > 128 or not re.fullmatch(rf"{label}(?:\.{label})+", name):
        raise SystemExit(f"Invalid plugin id {name}")


def git(*args):
    return subprocess.check_output(["git", *args], text=True).strip()


@cache
def trees(rev):
    """Reuse a pin only if it is reachable and the entire package still matches."""
    if not re.fullmatch("[0-9a-f]{40}", rev):
        return {}
    if subprocess.run(["git", "merge-base", "--is-ancestor", rev, "HEAD"],
                      stderr=subprocess.DEVNULL).returncode:
        return {}
    lines = git("ls-tree", "--format=%(objectname) %(path)", rev + ":packages")
    return {name: oid for oid, name in (line.split(" ", 1) for line in lines.splitlines())}


def entry(folder, manifest, rev):
    port = json.loads((folder / "port.json").read_text())
    if manifest.get("api") != 2 or manifest.get("script") != "plugin.js" or "wasm" in manifest:
        raise SystemExit(f"{folder} must use API 2 and plugin.js")
    script = folder / "plugin.js"
    if script.is_symlink() or not script.is_file() or not 0 < script.stat().st_size <= 8 * 1024 * 1024:
        raise SystemExit(f"Invalid script at {script}")
    permissions = manifest.get("permissions", {})
    listed = {
        "kind": "plugin",
        "api": manifest["api"],
        "id": manifest["id"],
        "name": manifest["name"],
        "version": manifest["version"],
        "description": manifest["description"],
        "authors": manifest.get("authors", []),
        "repo": REPO,
        "path": f"packages/{folder.name}",
        "rev": rev,
        "sha256": hashlib.sha256(script.read_bytes()).hexdigest(),
        "category": port["category"],
        "tags": port.get("tags", []),
        "ported_from": [
            {"mod": o["mod"], "name": o["name"], "url": o["url"]}
            for o in port.get("original", [])
            if o.get("mod") and o.get("name") and o.get("url")
        ],
        "source": f"{REPO}#path=packages/{folder.name}",
        "license": manifest["license"],
        # Show the form before downloading a package. Never publish defaults.
        "setting_labels": [
            setting["label"] for setting in manifest.get("settings", [])
            if not setting.get("hidden") and setting["type"] not in ("heading", "widget")
        ],
        "icon": f"icons/{manifest['id']}.webp",
        "permissions": {
            "capabilities": permissions.get("capabilities", []),
            "network": permissions.get("network", []),
        },
    }
    if port.get("changes"):
        listed["changes"] = port["changes"]
    if port.get("import"):
        listed["import"] = port["import"]
    return listed, port


def publish(path, data):
    if path.is_symlink():
        raise SystemExit(f"{path} cannot be a symlink")
    if not isinstance(data, bytes):
        data = (json.dumps(data, indent=2) + "\n").encode()
    if path.is_file() and path.read_bytes() == data:
        return
    if args.check:
        raise SystemExit(f"{path} is stale or missing. Run python3 scripts/index.py")
    path.write_bytes(data)


parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("--check", action="store_true")
args = parser.parse_args()
if git("status", "--porcelain", "--", "packages"):
    raise SystemExit("Commit changes in packages/ before pinning them.")

head = git("rev-parse", "HEAD")
excluded = json.loads(Path("tools/excluded.json").read_bytes())
managed = set()
catalog = []
for folder in sorted(Path("packages").iterdir()):
    if folder.name in excluded:
        continue
    manifest = json.loads((folder / "yapfast-plugin.json").read_bytes())
    name = manifest["id"]
    check_id(name)
    if name in managed:
        raise SystemExit(f"Duplicate package id {name}")
    managed.add(name)
    path = Path("plugins") / f"{name}.json"
    old = json.loads(path.read_bytes()) if path.exists() else {}
    if old.get("kind") == "theme":
        raise SystemExit(f"{path} already lists a theme")
    rev = old.get("rev", "")
    if trees(rev).get(folder.name) != trees(head)[folder.name]:
        rev = head
    listed, port = entry(folder, manifest, rev)
    publish(path, listed)
    publish(Path(listed["icon"]), (folder / "icon.webp").read_bytes())
    catalog.append({**listed, "port": port})

publish(Path("catalog.json"), {
    "version": 1,
    "ports_sha": Path("PORTS-SHA").read_text().strip(),
    "plugins": catalog,
})

plugins = []
for path in sorted(Path("plugins").glob("*.json")):
    check_id(path.stem)
    if path.is_symlink():
        raise SystemExit(f"{path} cannot be a symlink")
    listing = json.loads(path.read_text(encoding="utf-8"))
    if path.stem not in managed and listing.get("kind") != "theme":
        raise SystemExit(f"{path} has no corresponding plugin package")
    if listing.get("api") != 2:
        raise SystemExit(f"{path} must use API 2")
    if listing["id"] != path.stem:
        raise SystemExit(f"{path} must be named after its id")
    if listing.get("icon"):
        icon = Path("icons") / f"{path.stem}.webp"
        if listing["icon"] != icon.as_posix() or not icon.is_file() or icon.is_symlink():
            raise SystemExit(f"{path} needs a regular file at {icon}")
    plugins.append(path.stem)

delisted = json.loads(Path("delisted.json").read_text(encoding="utf-8"))
if not isinstance(delisted, list):
    raise SystemExit("delisted.json must be an array")

seen = set(plugins)
for removal in delisted:
    name = removal["id"]
    check_id(name)
    if name in seen:
        raise SystemExit(f"{name} appears more than once in the registry")
    seen.add(name)
    if not isinstance(removal["security"], bool) or not removal["reason"].strip():
        raise SystemExit(f"Provide a security flag and a reason for removing {name}")

index = {"api": 2, "plugins": plugins, "delisted": delisted}
publish(Path("index.json"), index)
print(f"{len(catalog)} plugin packages, {len(plugins)} listings, {len(delisted)} removals")
