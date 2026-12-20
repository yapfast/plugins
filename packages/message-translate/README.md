# Message Translate

> **Early development:** this ported plugin is very early, wasnt fully quality checked, and its looks and settings will be overhauled.

Choose Translate this message from a message’s menu to see the translation below it. The selected service (Google Translate or DeepL) receives the message text. Automatic translation is off by default. Direct messages and group chats require a separate opt-in for automatic translation.

**Port of** [MessageTranslate](https://github.com/Equicord/Equicord/tree/main/src/equicordplugins/messageTranslate) (Equicord, by creations, GPL-3.0-or-later); [AutoTranslate](https://betterdiscord.app/plugin/AutoTranslate) (BetterDiscord, by Snues, see the original); [DeepTranslate](https://betterdiscord.app/plugin/DeepTranslate) (BetterDiscord, by kaan, see the original). Re-implemented from the original's behaviour; no code of it is used.

## Settings

| Setting | |
| --- | --- |
| Automatically translate messages as they appear | Switch, off by default. Send eligible messages to the selected service as they appear, including earlier messages you scroll back to. |
| Do not translate your own messages | Switch, on by default |
| Do not translate bot messages | Switch, off by default |
| Include direct messages and group chats | Switch, off by default. Allow automatic translation to send private messages to the selected service. This requires automatic translation to be on. |
| Skip messages that are not worth translating | Switch, on by default. Links alone, emoji, single letters, slang like lol and tbh, repeated letters and the like. |
| Longest message translated | integer, default 1500. Characters. Longer messages are left as they are. DeepL's keyless service takes 1500. |
| Most requests a minute | integer, default 20. Messages wait their turn once this many were sent in the last minute. |
| Service | Google Translate / DeepL (no key) / DeepL API (key) (default: Google Translate). DeepL (no key) works like the DeepL app and needs no key. DeepL API (key) needs a key. |
| DeepL API key | string. From deepl.com/your-account. A key ending in :fx is the free API's. |
| Minimum confidence to show a translation (percent) | slider, default 80. Google Translate says how sure it is of the language it detected; a translation it is less sure of is left out. |
| Language to translate into | string, default en |
| Languages listed below | Are not translated / Are the only ones translated (default: Are not translated). Skip: messages in these languages are left alone. Only: just messages in these languages are translated. |
| Say which language it was translated from | Switch, on by default. A small line under the translation. |
| Under the message | The translation / Translation, original (default: The translation). Translation, original shows the translation first, then the original. |

## Permissions

- `network`: connects to the sites it lists, and can have Discord open links to them as you
- `messages.read`: reads your messages
- `servers.read`: reads server details
- `people.read`: reads people's profiles
- `storage`: keeps its own data
- hosts: `translate.googleapis.com`, `oneshot-free.www.deepl.com`, `api-free.deepl.com`, `api.deepl.com`

## What differs from the original

- needs-host-API: decoration.replace_text. Equicord swaps the message's own words for the translation. Yapfast cannot change a message's words, so the translation is drawn under the message, the original stays where it is, and its three "show original" choices become two: the translation, or the translation and then the original.
- The translation line is Yapfast's translate icon and a muted line, with a small "translated from French" line under it (the Show indicator setting). It is not Discord's italic "(translated)" tag.
- With automatic translation enabled, scrolling back through history also translates eligible messages as they appear.
- Automatic translation starts off. To include direct messages and group chats, enable automatic translation and then enable private chats separately.
- Added, as BetterDiscord's AutoTranslate and DeepTranslate do: a language filter that can skip or only translate its list; skipping messages not worth translating (links, emoji, slang, repeated letters); links, mentions and code kept out of the request; a pause of a minute when the service says to slow down; a gap between requests to the keyless DeepL service; a limit of requests a minute; and picking people (and, from a channel's menu, places) whose messages are or are not translated.
- Equicord's three typed id lists (servers, channels, users) are pickers: servers and channels by name and icon, people by name and avatar, each as an everywhere-except or only-these list. They are also on the menus of a channel and a person.
- The languages to skip are a list you add to from a searchable dropdown, not typed codes. The language to translate into is a searchable dropdown; Yapfast shows 64 languages at once, so search to narrow them.
- The confidence slider is in percent (80, not 0.8), and only Google Translate reports a confidence.
- Added: a Translate this message row on a message's menu, which translates that one message whatever the filters say, and a row that removes a translation (that message is not translated again by itself).
- Translations are kept in memory only (the last 1000), never written to disk, so they are asked for again after Yapfast restarts.
- Not carried over from BetterDiscord's DeepTranslate: translating the messages you send into a chosen language and its translate-to language menu. The Translate plugin translates a message from its menu and your draft before you send it.

## Notes

- Translating a message sends its text to your chosen service (Google Translate by default). Turning automatic translation off drops pending automatic translations. Requests already sent cannot be recalled.
- The keyless DeepL choice talks to DeepL as its phone app does, which DeepL may limit or stop at any time. A DeepL API key is the dependable way.
- Each translation uses one request. Automatic requests are limited to 20 per minute by default.
- Using it together with the Translate plugin can double-translate a message (that one adds its own line under a message you translate from its menu).

## Build

Run `bun run build message-translate` from the [repository root](../../README.md#verify-a-checkout) with Bun 1.4.3. The [source](main.js) builds to `plugin.js` for Yapfast API 2.
