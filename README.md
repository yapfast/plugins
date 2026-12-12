# Yapfast plugins

This is the registry for the [Yapfast](https://github.com/yapfast/yapfast) marketplace. Browse it in **Settings → Plugins → Marketplace**.

Each listing points to a specific Git commit. Yapfast checks the download against the SHA-256 hash in the listing before installation.

[Submit a plugin or theme](CONTRIBUTING.md) or browse the [published index](index.json).

## Plugin ports

Xoey ([6gah](https://github.com/6gah)) ported plugins from Vencord,
Equicord and BetterDiscord. The [original catalog](https://github.com/6gah/yapfast-plugins-catalog)
is part of this repository's Git history. Each [package](packages/) includes
its original credits, license and source availability notice. The
[ports catalog](catalog.json) records the package versions and credits.
The upstream `verified` field describes checks by the port maintainer.

The package for Spotify Crack remains in the history and in `packages/`.
It requires `spotify.overrides`, which Yapfast does not support, so it
has no marketplace listing.
