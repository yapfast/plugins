# Submit a plugin or theme

1. Publish your source and installable files together in a public Git repository. Keep the pinned commit available so people can install that version.
2. Add `plugins/<id>.json` using [Yapfast's listing format](https://github.com/yapfast/yapfast/blob/0fc4bb9b820b8535209b5080f188b742ea46e2e4/docs/plugins/marketplace.md#what-a-listing-promises). Pin the full commit and the SHA-256 of the Wasm module or theme file.
3. If you include an icon, save it as `icons/<id>.webp` at 128 × 128 pixels and at most 24 KiB.
4. Run `python3 scripts/index.py` from the repository root and include the updated index in your pull request. Explain each permission and network host your plugin needs.

For updates, change the existing listing and describe what changed. CI checks the files against the pinned commit. A maintainer reads the source and reviews the permissions before merging each new listing or update.

## Remove a listing

Remove the entry and its icon. Add the id to [delisted.json](delisted.json) with a short reason. Set `security` to `true` when users should stop running that version. Regenerate the index before submitting the change.

```json
{"id": "org.example.plugin", "reason": "The author retired this plugin.", "security": false}
```
