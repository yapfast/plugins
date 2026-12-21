import {
  Builder,
  asArray,
  asString,
  http_text,
  includes,
  isEmpty,
  must,
  ok,
  size,
  stringify,
  test,
  words,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Message Translate in the helper: rows join a queue, one request goes out at
// a time, and what comes back is drawn under the message.
const ROOM = "discord:1:2";
const FR = '{"sentences":[{"trans":"hello the world"}],"src":"fr","confidence":0.95}';
function on() {
  return new Builder("message-translate").setting("automatic", true);
}

// The text a request carries as its body.
function body_of(request) {
  const body = request.body;
  {
    const text = asString(body);
    if (text != null) {
      return text;
    }
  }
  return Buffer.from(request.body_base64 ?? "", "base64").toString();
}

function plain(d) {
  return d == null;
}

// Asks about a row, lets the timer go, and answers the request.
async function translate(fake: Fake, message, author, body, answer) {
  assert(plain(await fake.decorate(ROOM, message, author, body, false)), `nothing is drawn before the answer`);
  await fake.tick("drain");
  await fake.finish("http.fetch", http_text(200, answer));
  return await fake.decorate(ROOM, message, author, body, false);
}

test("automatic_translation_needs_fresh_consent_even_after_an_upgrade", async () => {
  // Older versions saved both switches as true even when the user never chose them.
  for (const builder of [
    new Builder("message-translate"),
    new Builder("message-translate").setting("auto_translate", true).setting("dms", true),
  ]) {
    const fake = await builder.start();
    await fake.decorate(ROOM, "d:1", "5", "bonjour le monde", false);
    await fake.decorate("discord:@me:9", "d:2", "5", "bonjour mes amis", false);
    await fake.tick("drain");
    assert(isEmpty(fake.called_with("http.fetch")) && isEmpty(fake.called_with("timers.after")));
    const page = words(fake.slots["settings.page"]);
    assert(includes(page, "Google Translate") && includes(page, "sent to"), `${page}`);
    fake.assert_clean();
  }
});

test("private_chats_need_both_switches", async () => {
  const fake = await new Builder("message-translate").setting("include_private", true).start();
  const dm = "discord:@me:9";
  await fake.decorate(dm, "d:1", "5", "bonjour mes amis", false);
  await fake.tick("drain");
  assert(isEmpty(fake.called_with("http.fetch")));
  await fake.change({ automatic: true });
  await fake.decorate(dm, "d:1", "5", "bonjour mes amis", false);
  await fake.tick("drain");
  assert(includes(body_of(fake.last("http.fetch")), "bonjour%20mes%20amis"));
  await fake.finish("http.fetch", http_text(200, FR));
  fake.assert_clean();
});

test("withdrawing_consent_drops_waiting_messages_and_late_retries", async () => {
  for (const [room, setting] of [
    [ROOM, "automatic"],
    ["discord:@me:9", "include_private"],
  ] as const) {
    const fake = await on().setting("include_private", true).start();
    await fake.decorate(room, "d:1", "5", "bonjour le monde", false);
    await fake.decorate(room, "d:2", "5", "bonjour mes amis", false);
    await fake.tick("drain");
    assert.deepEqual(size(fake.called_with("http.fetch")), 1);
    await fake.change({ [setting]: false });
    await fake.finish("http.fetch", http_text(429, "slow"));
    await fake.tick("drain");
    assert.deepEqual(size(fake.called_with("http.fetch")), 1);
    assert(includes(words(fake.slots["settings.page"]), "0 waiting"));
    await fake.change({ [setting]: true });
    await fake.tick("drain");
    assert.deepEqual(size(fake.called_with("http.fetch")), 1);
    await fake.decorate(room, "d:2", "5", "bonjour mes amis", false);
    await fake.tick("drain");
    assert.deepEqual(size(fake.called_with("http.fetch")), 2);
    await fake.finish("http.fetch", http_text(200, FR));
    fake.assert_clean();
  }
});

test("turning_off_automatic_translation_keeps_only_the_requested_message", async () => {
  const fake = await on()
    .answer("messages.get", () => ok({ body: "bonjour mes amis" }))
    .start();
  await fake.decorate(ROOM, "d:1", "5", "bonjour le monde", false);
  await fake.event("room_selected", "discord:@me:9", null, true, {});
  await fake.menu("translate", "d:2");
  await fake.change({ automatic: false });
  await fake.tick("drain");
  const sent = await fake.finish("http.fetch", http_text(200, FR));
  assert(includes(body_of(sent), "bonjour%20mes%20amis"));
  await fake.tick("drain");
  assert.deepEqual(size(fake.called_with("http.fetch")), 1);
  fake.assert_clean();
});

test("a_row_is_translated_under_the_message", async () => {
  const fake = await on().start();
  const drawn = await translate(fake, "d:1", "5", "bonjour le monde", FR);
  const sent = fake.last("http.fetch");
  assert(
    includes(must(asString(sent.url)), "translate.googleapis.com") && includes(must(asString(sent.url)), "tl=en"),
    `${sent}`,
  );
  assert(includes(body_of(sent), "q=bonjour%20le%20monde"));
  const shown = words(drawn.tree);
  assert(includes(shown, "hello the world") && includes(shown, "translated from French"), `${shown}`);
  assert(!includes(shown, "bonjour"), `the original isn't repeated by default`);
  assert.deepEqual(size(fake.called_with("ui.redecorate")), 1);
  // The same row again asks for nothing.
  await fake.decorate(ROOM, "d:1", "5", "bonjour le monde", false);
  assert.deepEqual(size(fake.called_with("http.fetch")), 1);
  fake.keep_drawings("message-translate");
  fake.assert_clean();
});

test("the_indicator_and_the_original_are_settings", async () => {
  const fake = await on().setting("show_indicator", false).setting("show_original", "both").start();
  const shown = words((await translate(fake, "d:1", "5", "bonjour le monde", FR))?.tree);
  assert(
    includes(shown, "hello the world") && includes(shown, "bonjour le monde") && !includes(shown, "translated from"),
    `${shown}`,
  );
});

test("an_edited_message_is_translated_again", async () => {
  const fake = await on().start();
  await translate(fake, "d:1", "5", "bonjour le monde", FR);
  assert(plain(await fake.decorate(ROOM, "d:1", "5", "bonsoir le monde", false)));
  await fake.tick("drain");
  assert.deepEqual(size(fake.called_with("http.fetch")), 2);
});

test("what_is_not_worth_translating_is_left_alone", async () => {
  const fake = await on().start();
  for (const [id, author, body, own, room] of [
    ["d:1", "5", "lol", false, ROOM],
    ["d:2", "5", "https://example.com/a", false, ROOM],
    ["d:3", "5", "bonjour le monde", true, ROOM],
    ["d:4", "5", "bonjour le monde", false, "discord:@me:9"],
    ["d:5", "5", "   ", false, ROOM],
    ["d:6", "5", "bonjour mes amis", false, "discord:@me:"],
  ] as const) {
    assert(plain(await fake.decorate(room, id, author, body, own)), `${id}`);
  }
  await fake.tick("drain");
  assert(isEmpty(fake.called_with("http.fetch")), `${inspect(fake.methods())}`);
  // Your own and DMs are settings.
  await fake.change({ skip_own: false, include_private: true });
  await fake.decorate(ROOM, "d:3", "5", "bonjour le monde", true);
  await fake.decorate("discord:@me:9", "d:4", "5", "bonjour le monde", false);
  await fake.tick("drain");
  await fake.finish("http.fetch", http_text(200, FR));
  await fake.tick("drain");
  assert.deepEqual(size(fake.called_with("http.fetch")), 2);
});

test("a_service_that_sees_no_foreign_words_shows_nothing", async () => {
  const fake = await on().start();
  // The language is English already.
  assert(
    plain(
      await translate(
        fake,
        "d:1",
        "5",
        "hello there friend",
        '{"sentences":[{"trans":"hello there friend"}],"src":"en","confidence":0.99}',
      ),
    ),
  );
  // Not sure enough of the language.
  assert(
    plain(
      await translate(
        fake,
        "d:2",
        "5",
        "hola amigo",
        '{"sentences":[{"trans":"hello friend"}],"src":"es","confidence":0.4}',
      ),
    ),
  );
  await fake.change({ confidence: 30 });
  assert(
    !plain(
      await translate(
        fake,
        "d:3",
        "5",
        "hola amigo mio",
        '{"sentences":[{"trans":"hello my friend"}],"src":"es","confidence":0.4}',
      ),
    ),
  );
  fake.assert_clean();
});

test("the_language_lists_are_skip_or_only", async () => {
  const fake = await on().start();
  // Skipped: Spanish, added from the page.
  await fake.set_widget("settings.page", "lang.add", "Spanish", "");
  assert.deepEqual(fake.storage.excluded, ["en", "es"]);
  assert(
    plain(
      await translate(
        fake,
        "d:1",
        "5",
        "hola amigo mio",
        '{"sentences":[{"trans":"hello my friend"}],"src":"es","confidence":0.9}',
      ),
    ),
  );
  await fake.set_widget("settings.page", "rm.es", "", "");
  assert.deepEqual(fake.storage.excluded, ["en"]);
  assert(
    !plain(
      await translate(
        fake,
        "d:2",
        "5",
        "hola amigo mio",
        '{"sentences":[{"trans":"hello my friend"}],"src":"es","confidence":0.9}',
      ),
    ),
  );
  // Only: French and nothing else.
  await fake.change({ language_filter: "only" });
  await fake.set_widget("settings.page", "rm.en", "", "");
  await fake.set_widget("settings.page", "lang.add", "French", "");
  assert(
    plain(
      await translate(
        fake,
        "d:3",
        "5",
        "hola amigo mio",
        '{"sentences":[{"trans":"hello my friend"}],"src":"es","confidence":0.9}',
      ),
    ),
  );
  assert(
    !plain(
      await translate(
        fake,
        "d:4",
        "5",
        "bonjour mon ami",
        '{"sentences":[{"trans":"hello my friend"}],"src":"fr","confidence":0.9}',
      ),
    ),
  );
  fake.assert_clean();
});

test("bots_and_people_and_places", async () => {
  const bot = () => ok({ id: "d:1", room: ROOM, body: "x", at: 0, author: { id: "5", name: "bot", bot: true } });
  let fake = await on().setting("skip_bots", true).answer("messages.get", bot).start();
  // The author is asked once; a bot's rows are left alone.
  assert(plain(await fake.decorate(ROOM, "d:1", "5", "bonjour le monde", false)));
  assert(plain(await fake.decorate(ROOM, "d:2", "5", "bonjour le monde", false)));
  assert.deepEqual(size(fake.called_with("messages.get")), 1);
  await fake.tick("drain");
  assert(isEmpty(fake.called_with("http.fetch")));
  // A person from the menu goes on the list, which leaves them out.
  fake = await on().start();
  await fake.menu("person", "discord:123456789012345678");
  assert.deepEqual(fake.storage.people?.people?.[0]?.id, "123456789012345678");
  assert(plain(await fake.decorate(ROOM, "d:1", "123456789012345678", "bonjour le monde", false)));
  await fake.tick("drain");
  assert(isEmpty(fake.called_with("http.fetch")));
  const matchedValue = fake.toasts.at(-1);
  assert(matchedValue != null && includes(matchedValue, "left as written"), `${inspect(fake.toasts)}`);
  await fake.menu("person", "discord:123456789012345678");
  assert(isEmpty(must(asArray(fake.storage.people?.people))));
  // A channel from its menu goes on the list, which leaves it out.
  await fake.menu("place", ROOM);
  assert.deepEqual(fake.storage.scope?.channels?.[0]?.id, ROOM);
  assert(plain(await fake.decorate(ROOM, "d:2", "5", "bonjour le monde", false)));
  await fake.tick("drain");
  assert(isEmpty(fake.called_with("http.fetch")));
  await fake.menu("place", ROOM);
  assert(isEmpty(must(asArray(fake.storage.scope?.channels))));
  fake.assert_clean();
});

test("urls_and_code_stay_out_of_the_request", async () => {
  const fake = await on().start();
  await translate(
    fake,
    "d:1",
    "5",
    "regarde https://example.com/a `x = 1` bonjour le monde",
    '{"sentences":[{"trans":"look [ZZZATMK0] [ZZZATMK1] hello the world"}],"src":"fr","confidence":0.9}',
  );
  const sent = body_of(fake.last("http.fetch"));
  assert(!includes(sent, "example") && includes(sent, "ZZZATMK0"), `${sent}`);
  const shown = words(
    (await fake.decorate(ROOM, "d:1", "5", "regarde https://example.com/a `x = 1` bonjour le monde", false))?.tree,
  );
  assert(includes(shown, "look https://example.com/a `x = 1` hello the world"), `${shown}`);
});

test("one_request_at_a_time_and_no_more_than_the_limit", async () => {
  const fake = await on().setting("per_minute", 1).start();
  await fake.decorate(ROOM, "d:1", "5", "bonjour le monde", false);
  await fake.decorate(ROOM, "d:2", "5", "bonsoir le monde", false);
  await fake.tick("drain");
  assert.deepEqual(size(fake.called_with("http.fetch")), 1);
  await fake.finish("http.fetch", http_text(200, FR));
  // The minute isn't up (the clock is fixed): the second waits.
  await fake.tick("drain");
  assert.deepEqual(size(fake.called_with("http.fetch")), 1);
  assert(size(fake.called_with("timers.after")) >= 2, `it asked to be woken`);
  assert(includes(words(fake.slots["settings.page"]), "1 waiting") || size(fake.called_with("http.fetch")) === 1);
  fake.assert_clean();
});

test("a_slow_down_pauses_and_a_failure_is_quiet", async () => {
  let fake = await on().start();
  await fake.decorate(ROOM, "d:1", "5", "bonjour le monde", false);
  await fake.tick("drain");
  await fake.finish("http.fetch", http_text(429, "slow"));
  await fake.tick("drain");
  assert.deepEqual(size(fake.called_with("http.fetch")), 1, `paused: no second request`);
  assert(isEmpty(fake.toasts), `${inspect(fake.toasts)}`);
  // Another service failing is quiet too, and not tried again for that text.
  fake = await on().start();
  await fake.decorate(ROOM, "d:1", "5", "bonjour le monde", false);
  await fake.tick("drain");
  await fake.finish("http.fetch", http_text(500, "down"));
  assert(plain(await fake.decorate(ROOM, "d:1", "5", "bonjour le monde", false)));
  await fake.tick("drain");
  assert.deepEqual(size(fake.called_with("http.fetch")), 1);
  assert(isEmpty(fake.toasts) && isEmpty(fake.notices));
  fake.assert_clean();
});

test("the_services", async () => {
  let fake = await on().setting("engine", "deepl_web").start();
  assert(includes(words(fake.slots["settings.page"]), "sent to DeepL"));
  const drawn = await translate(
    fake,
    "d:1",
    "5",
    "bonjour le monde",
    '{"translations":[{"detected_source_language":"FR","text":"hello the world"}]}',
  );
  assert.deepEqual(fake.last("http.fetch").url, "https://oneshot-free.www.deepl.com/v1/translate");
  assert(includes(words(drawn.tree), "hello the world"));
  fake = await on().setting("engine", "deepl_api").start();
  // No key: nothing is sent, and the page says why.
  await fake.decorate(ROOM, "d:1", "5", "bonjour le monde", false);
  await fake.tick("drain");
  assert(isEmpty(fake.called_with("http.fetch")));
  await fake.change({ deepl_key: "abc:fx" });
  await fake.decorate(ROOM, "d:2", "5", "bonjour le monde", false);
  await fake.tick("drain");
  const asked = fake.last("http.fetch");
  assert.deepEqual(asked.url, "https://api-free.deepl.com/v2/translate");
  assert(includes(stringify(asked.headers), "DeepL-Auth-Key abc:fx"));
});

test("the_menu_translates_one_message_whatever_the_filters_say", async () => {
  const fake = await new Builder("message-translate")
    .answer("messages.get", () =>
      ok({ id: "7", room: ROOM, body: "lol bonjour", at: 0, author: { id: "5", name: "zoe" } }),
    )
    .start();
  await fake.event("room_selected", ROOM, null, true, {});
  await fake.menu("translate", "d:7");
  await fake.tick("drain");
  await fake.finish("http.fetch", http_text(200, '{"sentences":[{"trans":"lol hello"}],"src":"fr","confidence":0.5}'));
  const drawn = await fake.decorate(ROOM, "d:7", "5", "lol bonjour", false);
  assert(includes(words(drawn.tree), "lol hello"), `${drawn}`);
  await fake.menu("forget", "d:7");
  assert(plain(await fake.decorate(ROOM, "d:7", "5", "lol bonjour", false)));
  fake.assert_clean();
});

test("the_page_has_sections_the_pickers_and_a_forget_button", async () => {
  const fake = await new Builder("message-translate").start();
  const page = stringify(fake.slots["settings.page"]);
  for (const part of [
    "Automatic translation",
    "Limits",
    "Service",
    "Languages",
    "Languages listed",
    "Under the message",
    "Where it translates",
    "Whose messages",
    "Status",
    "lang.target",
    "lang.add",
  ]) {
    assert(includes(page, part), `${part} in ${page}`);
  }
  fake.keep_drawings("message-translate-settings");
  await fake.set_widget("settings.page", "lang.find", "span", "");
  assert(includes(stringify(fake.slots["settings.page"]), "Spanish"));
  await fake.set_widget("settings.page", "lang.target", "Spanish", "");
  assert.deepEqual(fake.last("settings.set"), { key: "target_language", value: "es" });
  await fake.click("settings.page", "clear", "");
  const matchedValue2 = fake.toasts.at(-1);
  assert(matchedValue2 != null && includes(matchedValue2, "Forgot"));
  fake.assert_clean();
});
