# Yapfast SDK snapshot

This directory contains the [API 2 SDK from Yapfast at 6894a8e9b](https://github.com/yapfast/yapfast/tree/6894a8e9b0b1ca8894b77d52bf3ff87658b5bf00/sdk). The package is licensed under [GPL-3.0-or-later](sdk/LICENSE).

The snapshot contains the entry points, generated types, runtime, CLI, testing helper and guide. The local package metadata has its development scripts, overrides and development dependencies removed. The root lockfile resolves @yapfast/sdk from this tree.

To sync from a reviewed Yapfast checkout, copy its sdk/src and sdk/cli trees, index.ts, global.d.ts, testing.ts, README.md, LICENSE and package.json into vendor/sdk. Remove any obsolete files and the development-only metadata above. Review changes to generated host methods and types, refresh the install with Bun 1.4.3, rebuild all bundles and run the complete verification sequence in the [root guide](../README.md). Commit the SDK, lockfile and affected sources and scripts together before refreshing catalog pins.

CI builds the worker at the same commit by default. When syncing the SDK, update the commit in [the registry workflow](../.github/workflows/registry.yml) and this guide together. To test another worker, set the repository variable `YAPFAST_API2_REV` to its full commit SHA.
