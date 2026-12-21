# Shared plugin code

The API 2 worker loads one script per plugin. Bun includes the imported parts of this kit and @yapfast/sdk in each bundle. Keep module state local to the plugin and use the SDK host for network requests, settings, storage, timers and UI.

- [Host](host.ts) reads the manifest defaults, receives live setting changes, correlates pending calls with their tags and keeps a local view of storage. Process the results of a batch before handling its timers and events. Treat a refusal or unsupported method as a possible answer.
- [Requests](request.js) and [UI](ui.js) build API payloads. [Decorations](index.js) and [row marks](rows.js) implement the message and sidebar contracts.
- [Helpers](helpers.js) contains collection, byte, string and result operations shared by the JavaScript ports. Many files started as mechanical translations of the original Rust sources. A method prefixed with a dollar sign can coexist with a serialized field of the same name. Restore stored records into the expected shape before using their methods.
- [Demo](demo/main.js) exercises shared widgets in the production worker. The [harness](../harness/tests/kit_demo.test.ts) checks the page and migration of old settings.

Make a full build and review affected packages after kit changes. Preserve storage keys and wire values, including fields omitted when empty. Use the typed SDK directly for new code when possible.
