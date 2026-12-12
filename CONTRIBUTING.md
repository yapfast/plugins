# Submit a plugin or theme

## Rust plugins

Use a full Git clone, Python 3.11 or newer and rustup. The workspace pins the Rust compiler and Wasm target.

1. Add your crate under `packages/<name>/`. Match the crate name to the folder and use `src/lib.rs` with the `cdylib` crate type. Include `yapfast-plugin.json`, `port.json` with the category and credits, a license, a README and a 128 × 128 WebP icon named `icon.webp` (24 KiB maximum). See [Clear URLs](packages/clear-urls/) for the layout.
2. Update the workspace lockfile if dependencies changed. Run `python3 scripts/wasm.py --write` to rebuild. Check the diff for changes to other modules, especially when editing the shared kit or PDK.
3. Commit the source, lockfile and rebuilt modules together. For an update, you can include a short `changes` field in `port.json`.
4. Run `python3 scripts/index.py`. It pins changed packages to the current commit and keeps existing pins for unchanged packages. Commit the generated listings, icons, catalog and index in a second commit.
5. Run `python3 scripts/index.py --check` and `python3 scripts/wasm.py`. Both commands should pass on a clean checkout.

**Merge with a merge commit.** Squashing or rebasing can remove the commits named in the listings. If you rewrite the branch, regenerate and commit the pins before merging.

To run a behavior test, set `YAPFAST_PLUGINS` to the absolute path of Yapfast’s `yapfast-plugins` helper and run `cargo test --locked --profile fast -p ports-harness --test channel_tabs`, substituting your test name.

## Themes

Publish the theme in a public Git repository. Add `plugins/<id>.json` using [Yapfast’s listing format](https://github.com/yapfast/yapfast/blob/0fc4bb9b820b8535209b5080f188b742ea46e2e4/docs/plugins/marketplace.md#what-a-listing-promises) with `"kind": "theme"`, the full commit and the SHA-256 of `theme.json`. If you include an icon, save it as `icons/<id>.webp` with the dimensions and size above. Run `python3 scripts/index.py` and commit the index with your listing.

## Review

Explain each permission and network host and describe your test results. CI checks the Rust builds and registry, then uses Yapfast’s verifier on changed listings in pull requests. A maintainer reads the source and reviews permissions before merging.

## Remove a listing

Remove the listing and its icon. Remove the package too or add its folder name and a reason to [the exclusion list](tools/excluded.json). Add the id to [delisted.json](delisted.json) with a short reason. Set `security` to `true` when users should stop running that version. Commit package changes before regenerating the index.

```json
{"id": "org.example.plugin", "reason": "The author retired this plugin.", "security": false}
```
