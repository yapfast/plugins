import { Builder, asString, http_text, includes, must, ok, size, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
// Translate in the helper: a message's menu row reads it, asks Google, and
// shows the translation in a dialog and under the message; the draft button
// rewrites the draft.
test("a_message_is_translated", async () => {
  const fake = await new Builder("translate")
    .setting("show", "both")
    .answer("messages.get", () =>
      ok({ id: "7", room: "discord:1:2", body: "bonjour le monde", at: 0, author: { id: "1", name: "zoe" } }),
    )
    .start();
  await fake.event("room_selected", "discord:1:2", null, true, {});
  await fake.menu("translate", "e:7");
  assert.deepEqual(fake.last("messages.get"), { room: "discord:1:2", message: "7" });
  const asked = await fake.finish(
    "http.fetch",
    http_text(200, '{"sentences":[{"trans":"hello world","orig":"bonjour le monde"}],"src":"fr"}'),
  );
  assert(includes(must(asString(asked.url)), "tl=en") && includes(must(asString(asked.url)), "q=bonjour%20le%20monde"));
  const shown = words(fake.slots.dialog);
  assert(includes(shown, "hello world") && includes(shown, "bonjour le monde"), `${shown}`);
  const decoration = await fake.decorate("discord:1:2", "7", "1", "bonjour le monde", false);
  assert.deepEqual(decoration?.annotation?.text, "hello world (translated from French)");
  fake.keep_drawings("translate");
  fake.assert_clean();
});

test("the_draft_and_deepl", async () => {
  const fake = await new Builder("translate")
    .setting("service", "deepl")
    .setting("deepl_key", "abc:fx")
    .answer("composer.get_draft", () => ok("good morning"))
    .start();
  await fake.click("composer", "draft", "discord:1:2");
  const asked = await fake.finish(
    "http.fetch",
    http_text(200, '{"translations":[{"detected_source_language":"EN","text":"buenos días"}]}'),
  );
  assert.deepEqual(asked.url, "https://api-free.deepl.com/v2/translate");
  assert(includes(stringify(asked.headers), "DeepL-Auth-Key abc:fx"));
  assert.deepEqual(fake.last("composer.set_draft"), { room: "discord:1:2", body: "buenos días" });
});

test("a_translation_redraws_its_row_at_once", async () => {
  const fake = await new Builder("translate")
    .answer("messages.get", () =>
      ok({ id: "d:7", room: "discord:1:2", body: "hallo", at: 0, author: { id: "1", name: "zoe" } }),
    )
    .start();
  await fake.menu("translate", "d:7");
  await fake.finish("http.fetch", http_text(200, '{"sentences":[{"trans":"hello"}],"src":"de"}'));
  assert.deepEqual(size(fake.called_with("ui.redecorate")), 1);
});

test("prefixes_exceptions_the_original_and_the_backup", async () => {
  const fake = await new Builder("translate")
    .setting("send_original", true)
    .setting("backup", "deepl_pro")
    .setting("deepl_key", "pro-key")
    .answer("composer.get_draft", () => ok("$de good !morning"))
    .start();
  // The hover bar has its own Translate button, as BD Translator's quick button.
  assert(includes(words(fake.slots["message.actions"]), "Translate"));
  await fake.click("composer", "draft", "discord:1:2");
  // $de picks German and comes off; !morning is kept out of the request.
  let asked = await fake.finish("http.fetch", http_text(500, "down"));
  const url = must(asString(asked.url));
  assert(includes(url, "tl=de") && includes(url, "q=good%20%7B%7B0%7D%7D"), `${url}`);
  // Google failed: DeepL Pro is asked once, at api.deepl.com.
  asked = await fake.finish(
    "http.fetch",
    http_text(200, '{"translations":[{"detected_source_language":"EN","text":"gut {{0}}"}]}'),
  );
  assert.deepEqual(asked.url, "https://api.deepl.com/v2/translate");
  assert.deepEqual(fake.last("composer.set_draft").body, "gut morning\n\n> *good !morning*");
  fake.assert_clean();
});

test("the_hover_button_translates_its_message", async () => {
  const fake = await new Builder("translate")
    .setting("from", "fr")
    .setting("to", "de")
    .answer("messages.get", () =>
      ok({ id: "d:7", room: "discord:1:2", body: "bonjour", at: 0, author: { id: "1", name: "zoe" } }),
    )
    .start();
  await fake.event("room_selected", "discord:1:2", null, true, {});
  await fake.click("message.actions", "translate", "d:7");
  const asked = await fake.finish("http.fetch", http_text(200, '{"sentences":[{"trans":"hallo"}],"src":"fr"}'));
  assert(includes(must(asString(asked.url)), "sl=fr&tl=de"));
  await fake.change({ hover_button: false });
  assert(!Object.hasOwn(fake.slots, "message.actions"));
});

test("the_settings_page_is_in_sections", async () => {
  const fake = await new Builder("translate").start();
  let page = stringify(fake.slots["settings.page"]);
  assert(
    includes(page, "settings_form") && includes(page, '"Your messages"') && includes(page, '"Languages"'),
    `${page}`,
  );
  assert(includes(page, '"lang.to"') && includes(page, "Detect language"), `${page}`);
  fake.keep_drawings("translate-settings");
  // The search narrows the dropdowns; picking a name stores its code.
  await fake.set_widget("settings.page", "lang.find", "span", "");
  page = stringify(fake.slots["settings.page"]);
  assert(includes(page, "Spanish") && !includes(page, "Afrikaans"), `${page}`);
  await fake.set_widget("settings.page", "lang.to", "Spanish", "");
  assert.deepEqual(fake.last("settings.set"), { key: "to", value: "es" });
  fake.assert_clean();
});

test("an empty success response falls back to the backup", async () => {
  const fake = await new Builder("translate")
    .setting("backup", "deepl_pro")
    .setting("deepl_key", "key")
    .answer("composer.get_draft", () => ok("good morning"))
    .start();
  await fake.click("composer", "draft", "discord:1:2");
  await fake.finish("http.fetch", http_text(200, "{}"));
  assert.equal(fake.waiting("http.fetch")[0]?.url, "https://api.deepl.com/v2/translate");
});
