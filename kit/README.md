# Shared plugin code

The API 2 worker loads one script per plugin. Bun includes the imported parts of this kit and @yapfast/sdk in each bundle. Keep module state local to the plugin and use the SDK host for network requests, settings, storage, timers and UI.

- [Voice Rejoin](../packages/voice-rejoin/main.ts) uses the SDK directly. Use [value](replies.ts) when only a successful answer matters. For calls that may finish later, pass the answer and a callback to `replies().receive`. Keep one tracker per plugin and pass each batch to its `event` handler. Use `settingsChanges()` for a subscription that stays active after the first result.
- [Host](host.ts) reads the manifest defaults, receives live setting changes, correlates pending calls with their tags and keeps a local view of storage. Process the results of a batch before handling its timers and events. Treat a refusal or unsupported method as a possible answer.
- [Requests](request.ts) and [UI](ui.ts) build API payloads. [Decorations](index.ts) and [row marks](rows.ts) implement the message and sidebar contracts.
- [Helpers](helpers.ts) validates fields from the host and handles text and binary data. [Collections](collections.ts) includes helpers for grouping and searching arrays. Keep serialized field names stable when changing local types. Restore stored records into the expected shape before using their methods.
- [The substitution helper](substitution.ts) compiles Unicode patterns for Text Replace and Sed Enhanced. [The random helper](random.ts) uses the built-in generator for UI choices and public names. It cannot generate secure passwords.
- [Permissions](permissions.ts) applies Discord channel overwrites in the same order for Mod View Lite and Permissions Viewer. [Picker controls](choices.ts) provide the shared rows for people, roles and places. Create a [toast stack](toast-stack.ts) per plugin to track its own notifications and timers.
- [Demo](demo/main.ts) exercises shared widgets in the production worker. The [harness](../harness/tests/kit_demo.test.ts) checks the page and migration of old settings.

Prefer named imports for distinct symbols such as `MediaOptions` and `Host`. Keep a namespace when it makes related calls easier to follow, as in `uiLib.row([uiLib.title(name)])`. Mark type-only imports with `type`.

[Image Zoom](../packages/image-zoom/main.ts) uses `watchSettings` to apply the initial settings and respond to later changes. For plugins that also handle actions or pending replies, register the handlers directly. [Input](input.ts) describes the fields available for each kind of action.

## Optional operations

Bun can omit unused module exports, but it keeps every method of a class that a plugin instantiates. Add optional operations as named exports. Prefer array methods, loops and optional chaining for ordinary collections. Use `getField`, `setField` and `ensureOwn` for dynamic keys on dictionaries restored from JSON. These treat inherited names such as `constructor` as ordinary keys.

For plugins that use the Host cache, use `getStored(host, key)`, `putStored(host, key, value)` and `removeStored(host, key)` for storage. Each host allocates its cache on first use. Reads return a copy so a plugin can edit a value without changing the saved copy. The `numericSetting`, `integerSetting` and `settingRows` setting readers also take the host first.

## People, roles and places

[People](people.ts), [roles](roles.ts) and [places](scope.ts) share picker options. The name identifies the storage key and widget actions. Give each picker in a plugin a distinct, stable name.

```ts
import { Picker as PeoplePicker } from "../../kit/people";

const ignored = new PeoplePicker({
  name: "ignored",
  fixed: false,
  labels: { list: "Ignored users" },
});
```

Set `fixed` to `false` for an exclusion list or `true` for an inclusion list. Omit it to let the user switch modes. Set `initialAllow: true` to start with an editable inclusion list. A saved choice takes precedence over that initial mode. See the [demo](demo/main.ts) for loading, refreshing and drawing pickers.

## Dates and times

[Calendar](calendar.ts) converts Unix day numbers to calendar dates and parses Discord timestamps. Use the UTC offset supplied by the host for display. Pass that offset in minutes to `localDateTime` or `timeoutEnd`. This keeps displays independent of the worker machine’s time zone.

## Text and binary data

Use `encodeUtf8` and `decodeUtf8` from the [SDK](../vendor/sdk/README.md#text-and-bytes) for text in plugin callbacks. The kit's `utf8Bytes` returns a `Uint8Array`. Use `subarray` for a read-only range. Use `decodeText` when malformed text should fail and `decodeLossy` for previews. Test these calls in the worker. They require a worker with the local UTF-8 functions.

Use `urlEncode` from [text.ts](text.ts) for URL components. It escapes punctuation in path segments and query values, including the parentheses used in Markdown links. Use `utf8Bytes(text).toHex()` for lowercase hexadecimal keys and `Uint8Array.fromHex` to read them. The [CRC-32 helper](crc32.ts) accepts byte arrays and typed views. For a PNG chunk, `crc32(data, crc32(kind))` checks both parts without concatenating them.

For a fixed file signature, export a constant from [markers.ts](markers.ts). Bun evaluates [fixedBytes](../scripts/fixed-bytes.ts) during the build and keeps only the arrays a bundle uses. Treat them as read-only and copy before modifying one.

## Bundling a port

The build imports the entry for registration and minifies the result. Source tests can import exported helpers without keeping unused exports in the installed script. Keep registration at the top level and use explicit strings for names that cross the API.

For a port that only uses the manifest with `Host.load`, import the settings subset.

```ts
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
```

The build includes setting keys, types, defaults and any first option or minimum needed for fallback values. Use a normal `./yapfast-plugin.json` import for labels, descriptions or other metadata. The installer and settings UI always read the complete manifest. Review the readable entry and kit sources, then run `bun run check` to reproduce the installed script. Keep required dependency notices in `THIRD-PARTY-NOTICES.md` beside the entry so the build appends them after minification.

Make a full build and review affected packages after kit changes. Preserve storage keys and wire values, including fields omitted when empty. Use the typed SDK directly for new code when possible.
