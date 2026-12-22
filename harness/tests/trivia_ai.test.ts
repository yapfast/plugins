import {
  Builder,
  asString,
  denied,
  http_text,
  includes,
  isEmpty,
  must,
  ok,
  size,
  stringify,
  test,
  words,
} from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Trivia AI in the helper: the menu row asks the service and hands back the answer.
function message(id, body, own) {
  return {
    id: id,
    room: "discord:1:2",
    body: body,
    at: 1,
    author: { id: "7", name: "ada", display_name: "Ada", own: own },
  };
}

test("a_message_is_answered", async () => {
  const fake = await new Builder("trivia-ai")
    .setting("api_key", "sk-test")
    .setting("context", 1)
    .answer("messages.get", () => ok(message("9", "What is the capital of France?", false)))
    .answer("messages.history", () => ok([message("8", "quiz time", false)]))
    .answer("account.me", () => ok({ id: "1", name: "bo" }))
    .start();
  await fake.event("room_selected", "discord:1:2", null, true, {});
  await fake.menu("answer", "d:9");
  const waiting = fake.waiting("http.fetch");
  assert.deepEqual(size(waiting), 1);
  assert.deepEqual(waiting[0]?.url, "https://openrouter.ai/api/v1/chat/completions");
  const body = must(JSON.parse(String(unbase64(must(asString(waiting[0]?.body_base64))))));
  assert.deepEqual(body.messages?.[1]?.content, "Ada: quiz time");
  assert.deepEqual(body.messages?.[2]?.content, "Ada: What is the capital of France?");
  assert(includes(must(asString(body.messages?.[0]?.content)), "Current user: bo"));
  assert(includes(stringify(waiting[0]?.headers), "Bearer sk-test"));
  await fake.finish("http.fetch", http_text(200, '{"choices":[{"message":{"content":"Paris"}}]}'));
  assert.deepEqual(fake.last("composer.set_draft"), { room: "discord:1:2", body: "Paris" });
  fake.assert_clean();
});

test("the_hover_bar_button_answers_too", async () => {
  const fake = await new Builder("trivia-ai")
    .setting("api_key", "sk-test")
    .answer("messages.get", () => ok(message("9", "What is the capital of France?", false)))
    .answer("account.me", () => ok({ id: "1", name: "bo" }))
    .start();
  const button = fake.slots["message.actions"]?.rows?.[0]?.cells?.[0];
  assert.deepEqual([structuredClone(button.id), structuredClone(button.tooltip)], ["answer", "Answer with AI"]);
  await fake.event("room_selected", "discord:1:2", null, true, {});
  await fake.click("message.actions", "answer", "d:9");
  assert.deepEqual(size(fake.waiting("http.fetch")), 1);
  fake.assert_clean();
});

test("a_missing_key_and_a_failure_say_so", async () => {
  const fake = await new Builder("trivia-ai").start();
  await fake.event("room_selected", "discord:1:2", null, true, {});
  await fake.menu("answer", "d:9");
  assert(fake.toasts.some((t) => includes(t, "API settings are incomplete")));
  assert(isEmpty(fake.called_with("http.fetch")));
});

test("a_late_answer_yapfast_refuses_is_shown_instead", async () => {
  const fake = await new Builder("trivia-ai")
    .setting("api_key", "sk-test")
    .answer("messages.get", () =>
      ok(message("9", "Which planet is known as the Red Planet, and why does it look that colour from Earth?", false)),
    )
    .answer("account.me", () => ok({ id: "1", name: "bo" }))
    .answer("composer.set_draft", () => denied("no recent click"))
    .start();
  await fake.event("room_selected", "discord:1:2", null, true, {});
  await fake.menu("answer", "d:9");
  await fake.finish(
    "http.fetch",
    http_text(
      200,
      '{"choices":[{"message":{"content":"Mars. Its surface is covered in iron oxide dust, rust, which scatters red light, so it looks orange-red to us."}}]}',
    ),
  );
  const dialog = words(fake.slots.dialog);
  assert(includes(dialog, "Mars"), `${dialog}`);
  fake.keep_drawings("trivia-ai");
});

test("a_service_error_is_said", async () => {
  const fake = await new Builder("trivia-ai")
    .setting("api_key", "sk-test")
    .answer("messages.get", () => ok(message("9", "2+2?", false)))
    .start();
  await fake.event("room_selected", "discord:1:2", null, true, {});
  await fake.menu("answer", "d:9");
  await fake.finish("http.fetch", http_text(401, '{"error":"bad key"}'));
  assert(
    fake.toasts.some((t) => includes(t, "401")),
    `${inspect(fake.toasts)}`,
  );
  assert(isEmpty(fake.called_with("composer.set_draft")));
});

function unbase64(text) {
  return Buffer.from(text, "base64");
}

test("the_page_has_the_prompt_as_a_text_area", async () => {
  const fake = await new Builder("trivia-ai").start();
  await fake.input({ kind: "widget", slot: "settings.page", id: "#opened", value: "", subject: "" });
  const page = stringify(fake.slots["settings.page"]);
  assert(
    includes(page, '"textarea"') &&
      includes(page, '"id":"system_prompt"') &&
      includes(page, "Current user: {current_user}"),
    `${page}`,
  );
  assert(includes(page, '"Model"') && includes(page, '"Messages"') && includes(page, "self_assistant"), `${page}`);
  assert(!includes(page, '"system","max_tokens"'), `the prompt isn't drawn twice`);
  await fake.set_widget("settings.page", "system_prompt", "Be brief.\nAnswer in French.", "");
  assert.deepEqual(fake.last("storage.set").value, "Be brief.\nAnswer in French.", `a prompt of several lines is kept`);
  fake.keep_drawings("trivia-ai-page");
  fake.assert_clean();
});

test("a completion without choices leaves the draft alone", async () => {
  const fake = await new Builder("trivia-ai")
    .setting("api_key", "sk-test")
    .answer("messages.get", () => ok(message("9", "2+2?", false)))
    .start();
  await fake.event("room_selected", "discord:1:2", null, true, {});
  await fake.menu("answer", "d:9");
  await fake.finish("http.fetch", http_text(200, "[]"));
  assert.equal(fake.toasts.at(-1), "No response from AI model");
  assert(isEmpty(fake.called_with("composer.set_draft")));
});
