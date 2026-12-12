#!/usr/bin/env python3
"""Build the Rust workspace and compare each published module byte for byte."""

import argparse
import hashlib
import os
from pathlib import Path
import shutil
import subprocess
import tempfile

ROOT = Path(__file__).resolve().parents[1]
TARGET = "wasm32-unknown-unknown"


def build(output):
    paths = {
        ROOT: "/ports",
        Path(os.environ.get("CARGO_HOME", Path.home() / ".cargo")): "/cargo",
        Path(os.environ.get("RUSTUP_HOME", Path.home() / ".rustup")): "/rustup",
        Path.home(): "/home",
    }
    env = os.environ.copy()
    env["CARGO_ENCODED_RUSTFLAGS"] = "\x1f".join(
        f"--remap-path-prefix={src}={dest}" for src, dest in paths.items()
    )
    subprocess.run(
        ["cargo", "build", "--locked", "--release", "--target", TARGET,
         "--target-dir", output, "--workspace", "--exclude", "ports-harness"],
        cwd=ROOT, env=env, check=True,
    )


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--write", action="store_true", help="replace stale modules after building")
    args = parser.parse_args()
    packages = sorted((ROOT / "packages").iterdir())
    if not packages:
        raise SystemExit("No Rust packages found")
    failed = []
    with tempfile.TemporaryDirectory() as clean:
        output = ROOT / "target" if args.write else Path(clean)
        build(output)
        for folder in [*packages, ROOT / "kit/demo"]:
            name = folder.name if folder.parent.name == "packages" else "kit-demo"
            module = output / TARGET / "release" / (name.replace("-", "_") + ".wasm")
            shipped = folder / "plugin.wasm"
            if not (folder / "src/lib.rs").is_file() or not module.is_file():
                raise SystemExit(f"{name}: missing Rust source or build output")
            built = module.read_bytes()
            if shipped.is_file() and shipped.read_bytes() == built:
                continue
            if args.write:
                shutil.copyfile(module, shipped)
            else:
                failed.append(f"{name}: expected SHA-256 {hashlib.sha256(built).hexdigest()}")
    if failed:
        raise SystemExit("\n".join(failed) + "\nRun python3 scripts/wasm.py --write and refresh the pins.")
    print(f"{len(packages)} plugin modules and the test fixture match the Rust build.")


if __name__ == "__main__":
    main()
