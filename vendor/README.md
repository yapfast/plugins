# Yapfast SDK snapshot

This directory vendors the unpublished API 2 SDK from the QuickJS development checkout of [Yapfast](https://github.com/yapfast/yapfast). The development changes on base `a55b3e606c3c0ffeec359a34f2f63c34bd4f26d3` were uncommitted at import, so the upstream base commit alone cannot reproduce this snapshot. Git pins the actual bytes here. The package is licensed under [GPL-3.0-or-later](sdk/LICENSE).

The snapshot contains the entry points, generated types, runtime, CLI, testing helper and guide. The local package metadata has its development scripts, overrides and development dependencies removed. The root lockfile resolves @yapfast/sdk from this tree.

To sync from a reviewed Yapfast checkout, copy its sdk/src and sdk/cli trees, index.ts, global.d.ts, testing.ts, README.md, LICENSE and package.json into vendor/sdk. Remove any obsolete files and the development-only metadata above. Review changes to generated host methods and types, refresh the install with Bun 1.4.3, rebuild all bundles and run the complete verification sequence in the [root guide](../README.md). Commit the SDK, lockfile and affected sources and scripts together before refreshing catalog pins.

CI needs a full published Yapfast commit containing the matching worker in the repository variable YAPFAST_API2_REV. Confirm the SDK and worker still agree before updating that pin.
