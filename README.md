# Yapfast plugins

This is the registry for the [Yapfast](https://github.com/yapfast/yapfast) marketplace. Browse it in **Settings → Plugins → Marketplace**.

Each listing points to a specific Git commit. Yapfast checks the download against the SHA-256 hash in the listing before installation.

[Submit a plugin or theme](CONTRIBUTING.md) or browse the [published index](index.json).

## Check a build

With Python 3.11 or newer, Git and rustup installed, run these commands from a full clone.

```sh
python3 scripts/index.py --check
python3 scripts/wasm.py
```

The first command checks each listing against the package at its pinned commit, including the module hash, permissions and icon. The second builds the Rust workspace in a clean directory with the [pinned toolchain](rust-toolchain.toml) and [locked dependencies](Cargo.lock). It compares every shipped module byte for byte, including unlisted packages and the test fixture.

A matching build tells you which source produced the module. Maintainers still need to review the code and permissions.

## Plugin ports

Xoey ([6gah](https://github.com/6gah)) ported plugins from Vencord, Equicord and BetterDiscord. The [original catalog](https://github.com/6gah/yapfast-plugins-catalog) and [public source snapshot](https://github.com/6gah/yapfast-plugin-ports/tree/0d2af6fa533e8210231b73d718b09799e2943dc6) are part of this repository’s Git history.

Each [package](packages/) contains its Rust crate, module, manifest, credits and license. The plugins share the [PDK](pdk/) and [kit](kit/). The [ports catalog](catalog.json) records the package versions and credits. [Unlisted ports](NOT-LISTED.md) explains why some packages have no marketplace listing.
