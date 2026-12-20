# Yapfast plugins

This is the registry for the [Yapfast](https://github.com/yapfast/yapfast) marketplace. Browse it in **Settings → Plugins → Marketplace**.

Each listing points to a specific Git commit. Yapfast checks the download against the SHA-256 hash in the listing before installation.

[Submit a plugin or theme](CONTRIBUTING.md) or browse the [published index](index.json).

## QuickJS plugins

The registry has 217 listed plugins and two [unlisted packages](NOT-LISTED.md). Each plugin ships a self-contained `plugin.js` and an API 2 manifest. Yapfast runs the script in its QuickJS worker. Bun runs only on the author's machine or in CI.

## Verify a checkout

Use a full Git clone, Python 3.11 or newer and **Bun 1.4.3**. The [SDK snapshot](vendor/README.md) is in this repository.

```sh
bun install --frozen-lockfile --ignore-scripts
bun run check
bun test tests
python3 scripts/index.py --check
```

The build check type-checks TypeScript and compares every bundle byte for byte, including unlisted packages and the demo. The registry check verifies the package trees, script hashes, setting labels, icons, permissions and delistings. Review the code and permissions before trusting a package.

For behavior tests, install rustup and set `YAPFAST_PLUGINS` to the absolute path of an API 2 production helper built from Yapfast. The [Rust harness](harness/) runs the real worker with a simulated parent. It supplies test messages, API answers and local storage without signing into an account.

```sh
bun run activate
cargo test --locked --profile fast --no-fail-fast
ls plugins/*.json | python3 scripts/verify.py "$YAPFAST_PLUGINS"
```

The activation check covers every listed package and the demo. The installer check reads the committed files from local Git objects. Keep the two [excluded packages](tools/excluded.json) out of the marketplace.

## Plugin ports

Xoey ([6gah](https://github.com/6gah)) ported plugins from Vencord, Equicord and BetterDiscord. The [original catalog](https://github.com/6gah/yapfast-plugins-catalog) and [public source snapshot](https://github.com/6gah/yapfast-plugin-ports/tree/0d2af6fa533e8210231b73d718b09799e2943dc6) are part of this repository’s Git history.

Each [package](packages/) contains its JavaScript or TypeScript source, bundle, manifest, credits and license. The plugins share the [SDK](vendor/sdk/) and [kit](kit/). The [ports catalog](catalog.json) records the package versions and credits. [Unlisted ports](NOT-LISTED.md) explains why some packages have no marketplace listing.
