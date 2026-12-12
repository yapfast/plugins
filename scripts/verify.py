"""Run Yapfast's installer checks against the PR's Git objects, including fork commits."""

from concurrent.futures import ThreadPoolExecutor
import json
from pathlib import Path
import subprocess
import sys
import tempfile


def verify(path):
    listing = json.loads(path.read_bytes())
    if listing.get("kind") == "plugin":
        # The registry check already validated the public URL and commit.
        # Avoid downloading this entire repository once per changed listing.
        local = Path.cwd().as_uri()
        listing["source"] = listing["source"].replace(listing["repo"], local)
        listing["repo"] = local
        path = entries / path.name
        path.write_text(json.dumps(listing))
    subprocess.run([verifier, "verify-entry", path], check=True, timeout=60)


verifier = sys.argv[1]
paths = [Path(line.rstrip("\n")) for line in sys.stdin]
with tempfile.TemporaryDirectory() as tmp:
    entries = Path(tmp) / "plugins"
    entries.mkdir()
    (entries.parent / "icons").symlink_to(Path("icons").resolve(), target_is_directory=True)
    with ThreadPoolExecutor(3) as pool:
        list(pool.map(verify, paths))
print(f"Verified {len(paths)} listings")
