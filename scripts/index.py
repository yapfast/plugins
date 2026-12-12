"""Build the marketplace index from the reviewed entries and removals."""

import json
import re
from pathlib import Path

label = r"[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?"


def check_id(name):
    if len(name) > 128 or not re.fullmatch(rf"{label}(?:\.{label})+", name):
        raise SystemExit(f"Invalid plugin id {name}")


plugins = []
for path in sorted(Path("plugins").glob("*.json")):
    check_id(path.stem)
    if path.is_symlink():
        raise SystemExit(f"{path} cannot be a symlink")
    entry = json.loads(path.read_text(encoding="utf-8"))
    if entry["id"] != path.stem:
        raise SystemExit(f"{path} must be named after its id")
    if entry.get("icon"):
        icon = Path("icons") / f"{path.stem}.webp"
        if entry["icon"] != icon.as_posix() or not icon.is_file() or icon.is_symlink():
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

index = {"api": 1, "plugins": plugins, "delisted": delisted}
Path("index.json").write_text(json.dumps(index, indent=2) + "\n", encoding="utf-8")
