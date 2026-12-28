# Unlisted ports

**Normalize Message Links** is retired. Right-click a Discord message and choose **Copy Message Link** to get a `discord.com` link. You can uninstall the old plugin. It had no settings.

[Always Trust](packages/always-trust/) is retired. Use **Settings → Privacy & Safety → Links** in Yapfast to manage masked link warnings and trusted domains. You can uninstall the plugin. Its settings do not carry over.

[Spotify Crack](packages/spotify-crack/) requires `spotify.overrides`, which Yapfast does not support. The [exclusion list](tools/excluded.json) keeps it out of the index when refreshing the catalog.

## Upstream notes

These notes describe the [original ports catalog](https://github.com/6gah/yapfast-plugins-catalog/blob/7966d4b31b6381c329f791aa2f9a0aedf19528b4/NOT-LISTED.md) at the time of import.

## needs more than yapfast has

every plugin here was checked against yapfast's plugin system at 269bc8f30. none of the ports needs anything newer, so nothing is out for that reason yet. a plugin that needs an api that is not in the app at the time stays out until it is.

not built, because the api is missing: show all voice, collapse panels, shortcut screenshare screen.

## not built on purpose

silent typing, vc panel settings, no blocked messages, user notes, channels preview, mic loopback tester, direct file download and frequent quick switcher: yapfast does these itself now.

betterinvites: not ported. it does what the invite cards plugin does (my pull request #342 to yapfast), which is in.

## never

anything that reads or sends the account token, or rewrites network traffic.

Fake Nitro is listed. It sends emoji and stickers you can't use as ordinary links or files. Yapfast leaves this to the plugin and has no such bypass of its own.
