# Submit a plugin or theme

## QuickJS plugins

Use a full Git clone with Bun 1.4.3 and Git. Run `bun install --frozen-lockfile --ignore-scripts` from the root. The [SDK guide](vendor/sdk/README.md) documents the typed helpers and low-level API.

Use named imports for individual helpers and a namespace for groups of related operations such as `ui.row` and `ui.button`. Use array methods, loops and early returns for ordinary control flow. Keep the keys in SDK messages, settings and saved records stable. When the shape of stored data changes, test the upgrade from an existing installation.

1. Write TypeScript in `packages/<name>/main.ts`. Put plugin-specific helpers in adjacent `.ts` files. Format with `bunx prettier@3.6.2 --write --print-width 110 "packages/<name>/*.ts"`. Edit the sources and regenerate `plugin.js` with Bun. [Signature](packages/signature/main.ts) uses `definePlugin` and registers typed handlers. For an example using `register`, see [Voice Rejoin](packages/voice-rejoin/main.ts). Keep state at module scope and pass functions directly as handlers. Only the API 2 host and synchronous JavaScript are available at runtime. Use the [shared kit](kit/README.md) for common behavior.
2. Provide `yapfast-plugin.json` with `"api": 2` and `"script": "plugin.js"`. Keep the manifest authoritative for activation, settings, limits, assets and permissions. Include `port.json` with category, credits and optionally changes, a license, README and 128 × 128 WebP icon named `icon.webp` (24 KiB maximum). Keep secrets in secret settings. Never include a real credential in examples, defaults, fixtures or logs.
3. Build one package with `bun run build <name>`. Run `bun run build` after shared edits, review the entire diff and bump versions for changed packages. Run the [verification commands](README.md#verify-a-checkout) with the production worker. Add behavior tests under `harness/tests/` and run an individual suite with `bun test ./harness/tests/channel_tabs.test.ts`, substituting its name.
4. Commit sources, lockfile, manifests, assets and rebuilt bundles together. Run `bun run index`. It pins changed package trees to that commit and keeps reachable pins for unchanged trees. Commit the generated listings, icons, catalog and index separately.
5. Check the registry and run installer verification after the package commit. Explain each permission, network host and behavior change in your submission.

**Merge with a merge commit.** Squashing or rebasing can remove the commits named in the listings. If you rewrite the branch, regenerate and commit the pins before merging.

## Themes

Publish the theme in a public Git repository. Add `plugins/<id>.json` using [Yapfast’s listing format](https://github.com/yapfast/yapfast/blob/main/docs/plugins/marketplace.md#what-a-listing-promises) with `"kind": "theme"` and `"api": 2`, the full commit and the SHA-256 of `theme.json`. If you include an icon, save it as `icons/<id>.webp` with the dimensions and size above. Run `bun run index` and commit the index with your listing.

## Review

Explain each permission and network host and describe your test results. CI checks the Bun builds and registry, then uses Yapfast’s verifier on changed listings in pull requests. A maintainer reads the source and reviews permissions before merging.

## Remove a listing

Remove the listing and its icon. Remove the package too or add its folder name and a reason to [the exclusion list](tools/excluded.json). Add the id to [delisted.json](delisted.json) with a short reason. Set `security` to `true` when users should stop running that version. Commit package changes before regenerating the index.

```json
{"id": "org.example.plugin", "reason": "The author retired this plugin.", "security": false}
```
