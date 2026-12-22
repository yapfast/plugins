# Yapfast plugins

This is the registry for the [Yapfast](https://github.com/yapfast/yapfast) marketplace. Browse it in **Settings → Plugins → Marketplace**.

Each listing points to a specific Git commit. Yapfast checks the download against the SHA-256 hash in the listing before installation.

[Submit a plugin or theme](CONTRIBUTING.md) or browse the [published index](index.json).

## QuickJS plugins

The registry has 216 listed plugins and two [unlisted packages](NOT-LISTED.md). Each plugin ships a self-contained `plugin.js` and an API 2 manifest. Yapfast runs the script in its QuickJS worker. Bun runs only on the author's machine or in CI.

To read a plugin, open its `main.ts` in [packages/](packages/). [Voice Rejoin](packages/voice-rejoin/main.ts) shows how a small plugin handles events. The [kit guide](kit/README.md) covers shared code for settings, pending replies, pickers and dates. Bun generates each `plugin.js` from these TypeScript sources.

### Updating from an API 1 nightly

Update Yapfast before browsing this API 2 catalog. Older nightlies can still run installed API 1 plugins, but cannot refresh the marketplace from this index, including themes. After updating, the app keeps those plugins inactive until you install replacements. Updating a matching plugin preserves its settings and local storage. Keep your current installs until the updates arrive. Yapfast handles masked link warnings and copying message links directly, so Always Trust and Normalize Message Links no longer have marketplace listings.

## Verify a checkout

Use a full Git clone and **Bun 1.4.3**. The [SDK snapshot](vendor/README.md) is in this repository.

```sh
bun install --frozen-lockfile --ignore-scripts
bun run check
bun test ./tests/
bun run index --check
```

The build check type-checks TypeScript and compares every bundle byte for byte, including unlisted packages and the demo. The registry check verifies the package trees, script hashes, setting labels, icons, permissions and delistings. Review the code and permissions before trusting a package.

The [behavior tests](harness/) use the same QuickJS worker as Yapfast. Set `YAPFAST_PLUGINS` to the absolute path of the API 2 `yapfast-plugins` executable or put it on `PATH`. Use the matching [worker revision](vendor/README.md). Early API 2 development builds lack the UTF-8 helpers. On Linux x86-64, a trusted [Check registry run](https://github.com/yapfast/plugins/actions/workflows/registry.yml) also provides the worker as an artifact. Unzip it and run `chmod +x yapfast-plugins`.

Bun simulates the parent app. It sends messages to the worker and answers host calls with test data, without a Discord account. The catalog checks and tests need no Rust or Python installation.

```sh
bun run activate
bun run behavior
bun run verify
```

The activation check covers every listed package and the demo. The installer check reads the committed files from local Git objects. Keep the two [excluded packages](tools/excluded.json) out of the marketplace.

## Plugin ports

Xoey ([6gah](https://github.com/6gah)) ported plugins from Vencord, Equicord and BetterDiscord. The [original catalog](https://github.com/6gah/yapfast-plugins-catalog) and [public source snapshot](https://github.com/6gah/yapfast-plugin-ports/tree/0d2af6fa533e8210231b73d718b09799e2943dc6) are part of this repository’s Git history.

Each package includes its manifest, credits and license. The [ports catalog](catalog.json) records the package versions and credits. [Unlisted ports](NOT-LISTED.md) explains why some packages have no marketplace listing.
