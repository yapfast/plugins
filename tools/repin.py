#!/usr/bin/env python3
"""Rebuilds this catalog from the ports repo, and pins it.

    tools/repin.py sync --ports PATH --sha SHA [--only a,b]
    tools/repin.py pin [--rev REV] [--repo URL] [--all] [--changes NAME=TEXT ...]

sync copies each port's built package out of the ports repo at one commit into
packages/<name>/: the manifest, the module, icon.webp, the pictures and sounds the
manifest names, port.json, the port's README, its yplug scenarios and any licence
file that sits with its assets. It reads the commit with `git archive`, so what
lands here is what that commit holds, not what happens to be checked out. The
manifest's homepage and source are pointed at this repository, since the ports
repo is private. Commit the result.

pin writes what Yapfast's marketplace reads (docs/plugins/marketplace.md in the
yapfast repo): plugins/<id>.json, icons/<id>.webp and index.json, plus
catalog.json, the same entries in one file with the credits. Every entry pins one
commit of this repository (REV, HEAD by default) and the sha256 of the module at
that commit, so run it after the commit that holds the packages. The commit
that holds the entries changes no package file, so the pin still holds. It
refuses to run while packages/ has uncommitted changes, because then the pin
would name files the commit doesn't hold.

An entry's rev moves only when its package did. pin keeps the rev an entry already
has while packages/<name> holds the same files at that commit as now, and pins a
package whose files changed (or that is new) to the newest commit that touched its
folder, so a plugin whose module didn't change doesn't look updatable to people who
have it installed. --all pins every entry to REV, the old behaviour.

An entry whose rev moved also gets the optional `changes` line the update review
shows (one line, at most 200 characters): the subjects of the commits that touched
its package since the rev it had, in lowercase, without the "Name 1.2.3:" lead.
--changes NAME=TEXT (NAME is the package folder) writes that line by hand instead.
An entry whose rev stayed keeps the line it had; a package nobody changed has none.

tools/held.json holds plugins back: {"<plugin id>": "<rev>"}. A held plugin is listed as
the package at that rev holds it (its version, module and files), not as packages/
holds it now, and its rev stays there until the line is taken out of held.json. It is
how an update waits for the Yapfast build that can run it.

--repo is where the entries say the packages are (default: this catalog's github
address). A local clone's file:// address works for trying the catalog in an app
before it is pushed.
"""

import argparse
import hashlib
import json
import pathlib
import re
import shutil
import subprocess
import sys
import tarfile
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent.parent
PACKAGES = ROOT / "packages"
REPO = "https://github.com/6gah/yapfast-plugins-catalog"
LICENCE_FILE = re.compile(r"^(licen[cs]e|notice|copying)", re.I)
# What a package never carries: the plugin's source and build files stay in the
# ports repo (see SOURCE-OFFER.md).
SKIP_DIRS = {"src", "tests", "target", "harness", ".port-kit", "tools"}


def git(*args, cwd=ROOT):
    return subprocess.run(
        ["git", "-C", str(cwd), *args], check=True, capture_output=True, text=True
    ).stdout


def excluded():
    return json.loads((ROOT / "tools/excluded.json").read_text())


def verified():
    return set(json.loads((ROOT / "tools/verified.json").read_text()))


def wanted_files(folder, manifest):
    """The files of one port that go in its package."""
    # icon.webp is the marketplace icon: the registry copies it to icons/<id>.webp.
    names = {"yapfast-plugin.json", "port.json", "README.md", "icon.webp"}
    names.add(manifest.get("wasm", "plugin.wasm"))
    if manifest.get("icon"):
        names.add(manifest["icon"])
    for path in manifest.get("assets", {}).values():
        names.add(path if isinstance(path, str) else path.get("path", ""))
    out = set()
    for name in names:
        if name and (folder / name).is_file():
            out.add(name)
        elif name:
            sys.exit(f"{folder.name}: the manifest names {name}, which isn't there")
    for path in folder.rglob("*"):
        rel = path.relative_to(folder)
        if rel.parts[0] in SKIP_DIRS or not path.is_file():
            continue
        if LICENCE_FILE.match(path.name) or (len(rel.parts) == 1 and re.match(r"^yplug.*\.yml$", path.name)):
            out.add(str(rel))
    return sorted(out)


def sync(args):
    ports = pathlib.Path(args.ports).resolve()
    sha = git("rev-parse", args.sha, cwd=ports).strip()
    skip = excluded()
    only = set(args.only.split(",")) if args.only else None
    licence = git("show", f"{sha}:LICENSE", cwd=ports)
    with tempfile.TemporaryDirectory() as tmp:
        archive = pathlib.Path(tmp) / "ports.tar"
        subprocess.run(
            ["git", "-C", str(ports), "archive", "--format=tar", "-o", str(archive), sha, "plugins"],
            check=True,
        )
        with tarfile.open(archive) as tar:
            tar.extractall(tmp, filter="data")
        done = 0
        for folder in sorted((pathlib.Path(tmp) / "plugins").iterdir()):
            slug = folder.name
            if slug in skip or (only and slug not in only):
                continue
            manifest_path = folder / "yapfast-plugin.json"
            if not manifest_path.is_file() or not (folder / "port.json").is_file():
                print(f"skip {slug}: no manifest or port.json", file=sys.stderr)
                continue
            manifest = json.loads(manifest_path.read_text())
            target = PACKAGES / slug
            if target.exists():
                shutil.rmtree(target)
            for rel in wanted_files(folder, manifest):
                dest = target / rel
                dest.parent.mkdir(parents=True, exist_ok=True)
                shutil.copy2(folder / rel, dest)
            fix_links(target / "yapfast-plugin.json", slug, args.repo)
            (target / "LICENSE").write_text(licence)
            (target / "SOURCE.txt").write_text(source_note(manifest, slug, args.repo))
            done += 1
    (ROOT / "PORTS-SHA").write_text(sha + "\n")
    print(f"{done} packages synced from the ports repo at {sha}")


def fix_links(path, slug, repo):
    """The ports repo is private: point the manifest's links at this repository."""
    text = path.read_text()
    here = f"{repo}/tree/main/packages/{slug}"
    text = re.sub(r'("homepage"\s*:\s*")[^"]*(")', lambda m: m.group(1) + here + m.group(2), text)
    text = re.sub(r'("source"\s*:\s*")[^"]*(")', lambda m: m.group(1) + here + m.group(2), text)
    json.loads(text)
    path.write_text(text)


def source_note(manifest, slug, repo):
    return (
        f"{manifest['name']} is released under {manifest['license']} (see LICENSE).\n"
        f"plugin.wasm is built from Rust source that is not in this folder.\n"
        f"i will give the complete source of this exact version to anyone who asks, and it\n"
        f"will be published with the ports repo. ask at {repo}/issues.\n"
        f"what it ports, and the original authors and licences, are in README.md and port.json.\n"
    )


def entry(folder, rev, repo, is_verified):
    manifest = json.loads((folder / "yapfast-plugin.json").read_text())
    port = json.loads((folder / "port.json").read_text())
    wasm = folder / manifest.get("wasm", "plugin.wasm")
    permissions = manifest.get("permissions", {})
    listed = {
        "kind": "plugin",
        "api": manifest["api"],
        "id": manifest["id"],
        "name": manifest["name"],
        "version": manifest["version"],
        "description": manifest["description"],
        "authors": manifest.get("authors", []),
        "repo": repo,
        "path": f"packages/{folder.name}",
        "rev": rev,
        "sha256": hashlib.sha256(wasm.read_bytes()).hexdigest(),
        "category": port["category"],
        "tags": port.get("tags", []),
        "ported_from": [
            {"mod": o["mod"], "name": o["name"], "url": o["url"]}
            for o in port.get("original", [])
            if o.get("mod") and o.get("name") and o.get("url")
        ],
        "source": f"{repo}#path=packages/{folder.name}",
        "license": manifest["license"],
        "icon": f"icons/{manifest['id']}.webp",
        "verified": is_verified,
        "permissions": {
            "capabilities": permissions.get("capabilities", []),
            "network": permissions.get("network", []),
        },
    }
    if port.get("import"):
        listed["import"] = port["import"]
    return listed, port


def package_rev(name, rev, old):
    """The commit one package is pinned to: the one it already has while its files
    haven't changed since, else the newest commit at or before `rev` that touched
    its folder (so the pin names a commit that holds exactly these files)."""
    folder = f"packages/{name}"
    if old:
        try:
            git("cat-file", "-e", f"{old}^{{commit}}")
            if not git("diff", "--name-only", old, rev, "--", folder).strip():
                return old
        except subprocess.CalledProcessError:
            pass
    newest = git("log", "-1", "--format=%H", rev, "--", folder).strip()
    return newest or rev


CHANGES_AT_MOST = 200
BULK_SUBJECT = re.compile(r"^(packages?:|pin\b|verified\.json)", re.I)


def changes_line(name, old, at):
    """One line on what a package changed between two pins, from the subjects of
    the commits that touched it: "Toast Notifications 1.0.1: friend server
    notifications start off" says "friend server notifications start off"."""
    if not old:
        return ""
    try:
        subjects = git("log", "--reverse", "--format=%s", f"{old}..{at}", "--", f"packages/{name}").splitlines()
    except subprocess.CalledProcessError:
        return ""
    parts = []
    for subject in subjects:
        if BULK_SUBJECT.match(subject):
            continue
        subject = re.sub(r"^[^:]*\d+\.\d+(\.\d+)?\s*:\s*", "", subject)
        subject = re.sub(r"\s*\((packages|ports[^)]*)\)\s*$", "", subject)
        subject = subject.replace(" \u2014 ", ", ").replace("\u2014", ", ").strip().rstrip(".").lower()
        if subject and subject not in parts:
            parts.append(subject)
    line = "; ".join(parts)
    if len(line) > CHANGES_AT_MOST:
        line = line[: CHANGES_AT_MOST - 1].rstrip() + "\u2026"
    return line


def held():
    path = ROOT / "tools/held.json"
    return json.loads(path.read_text()) if path.exists() else {}


def package_at(name, rev, into):
    """packages/<name> as the commit `rev` holds it, extracted under `into`."""
    archive = pathlib.Path(into) / f"{name}.tar"
    subprocess.run(
        ["git", "-C", str(ROOT), "archive", "--format=tar", "-o", str(archive), rev, f"packages/{name}"],
        check=True,
    )
    with tarfile.open(archive) as tar:
        tar.extractall(into, filter="data")
    return pathlib.Path(into) / "packages" / name


def pin(args):
    dirty = git("status", "--porcelain", "--", "packages").strip()
    if dirty:
        sys.exit("packages/ has uncommitted changes; commit them first so the pin names what the commit holds:\n" + dirty)
    rev = git("rev-parse", args.rev).strip()
    ok = verified()
    olds, said = {}, {}
    for old in (ROOT / "plugins").glob("*.json"):
        try:
            written = json.loads(old.read_text())
        except ValueError:
            continue
        olds[old.stem] = written.get("rev", "")
        said[old.stem] = written.get("changes", "")
    by_hand = {}
    for given in args.changes or []:
        name, _, text = given.partition("=")
        if not text.strip() or not (PACKAGES / name).is_dir():
            sys.exit(f"--changes wants PACKAGE=TEXT with a package that exists, not {given!r}")
        by_hand[name] = " ".join(text.split())[:CHANGES_AT_MOST]
    for stale in (ROOT / "plugins").glob("*.json"):
        stale.unlink()
    for stale in (ROOT / "icons").glob("*.webp"):
        stale.unlink()
    (ROOT / "plugins").mkdir(exist_ok=True)
    (ROOT / "icons").mkdir(exist_ok=True)
    catalog, ids = [], []
    moved = 0
    holds = held()
    hold_dir = pathlib.Path(tempfile.mkdtemp())
    for folder in sorted(PACKAGES.iterdir()):
        manifest_id = json.loads((folder / "yapfast-plugin.json").read_text())["id"]
        old = olds.get(manifest_id, "")
        at = rev if args.all else package_rev(folder.name, rev, old)
        if manifest_id in holds:
            at = holds[manifest_id]
            moved += at != old
            listed, port = entry(package_at(folder.name, at, hold_dir), at, args.repo, folder.name in ok)
            ids.append(listed["id"])
            (ROOT / "plugins" / f"{listed['id']}.json").write_text(json.dumps(listed, indent=2) + "\n")
            shutil.copy2(hold_dir / "packages" / folder.name / "icon.webp", ROOT / "icons" / f"{listed['id']}.webp")
            catalog.append({**listed, "port": port})
            print(f"held {manifest_id} at {at[:9]} ({listed['version']})")
            continue
        moved += at != old
        listed, port = entry(folder, at, args.repo, folder.name in ok)
        line = by_hand.get(folder.name) or (
            said.get(manifest_id, "") if at == old else changes_line(folder.name, old, at)
        )
        if line:
            listed["changes"] = line
        ids.append(listed["id"])
        (ROOT / "plugins" / f"{listed['id']}.json").write_text(json.dumps(listed, indent=2) + "\n")
        shutil.copy2(folder / "icon.webp", ROOT / "icons" / f"{listed['id']}.webp")
        catalog.append({**listed, "port": port})
    delisted = []
    index_path = ROOT / "index.json"
    if index_path.exists():
        delisted = [d for d in json.loads(index_path.read_text()).get("delisted", []) if d["id"] not in ids]
    index_path.write_text(json.dumps({"api": 1, "plugins": ids, "delisted": delisted}, indent=2) + "\n")
    sha = (ROOT / "PORTS-SHA").read_text().strip() if (ROOT / "PORTS-SHA").exists() else ""
    (ROOT / "catalog.json").write_text(
        json.dumps({"version": 1, "ports_sha": sha, "plugins": catalog}, indent=2) + "\n"
    )
    shutil.rmtree(hold_dir, ignore_errors=True)
    print(f"{len(catalog)} plugins pinned, {moved} with a new rev (head is {rev})")


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = parser.add_subparsers(dest="cmd", required=True)
    a = sub.add_parser("sync")
    a.add_argument("--ports", required=True)
    a.add_argument("--sha", required=True)
    a.add_argument("--only")
    a.add_argument("--repo", default=REPO)
    a.set_defaults(run=sync)
    b = sub.add_parser("pin")
    b.add_argument("--rev", default="HEAD")
    b.add_argument("--repo", default=REPO)
    b.add_argument("--changes", action="append", metavar="NAME=TEXT", help="the changes line of one package, by hand")
    b.add_argument("--all", action="store_true", help="pin every entry to REV")
    b.set_defaults(run=pin)
    args = parser.parse_args()
    args.run(args)


if __name__ == "__main__":
    main()
