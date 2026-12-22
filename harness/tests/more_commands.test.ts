import { Builder, asObject, asString, http_text, includes, isEmpty, must, test } from "../src/helpers";
import assert from "node:assert/strict";
// More Commands in the helper: answers are sent, or shown, by command.
test("text_commands_send_their_answer", async () => {
  const fake = await new Builder("more-commands").start();
  assert.deepEqual(await fake.command("choose", { choices: "tea, coffee" }), "none");
  const body = must(asString(fake.last("messages.send").body));
  assert(body === "I choose: tea" || body === "I choose: coffee", `${body}`);
  await fake.command("transform", { text: "Hello", how: "reverse", repeat: 2 });
  assert.deepEqual(fake.last("messages.send").body, "olleH olleH");
  await fake.command("wordcount", { text: "one two  three" });
  assert.deepEqual(fake.last("messages.send").body, "3 words, 11 letters");
  await fake.command("rolldice", { sides: 6, count: 3 });
  assert(must(asString(fake.last("messages.send").body)).startsWith("🎲 Rolled 3d6: "));
  await fake.command("randomnumber", { min: 7, max: 7 });
  assert.deepEqual(fake.last("messages.send").body, "🔢 7");
  assert.deepEqual(fake.last("messages.send").room, "discord:1:2");
  fake.assert_clean();
});

test("answers_can_stay_private_and_one_option_is_refused", async () => {
  const fake = await new Builder("more-commands")
    .setting("send", false)
    .setting("ball", [{ answer: "Yes." }])
    .start();
  assert.deepEqual((await fake.command("ask", { question: "ready?" }))?.notice?.text, "🎱 ready?\nYes.");
  assert(isEmpty(fake.called_with("messages.send")));
  assert(asObject((await fake.command("choose", { choices: "only one" }))?.failed) != null);
  assert(must(asString((await fake.command("gettime", { hours: 2 }))?.notice?.text)).endsWith("UTC+2"));
});

test("an_animal_picture_link_is_sent_when_the_service_answers", async () => {
  const fake = await new Builder("more-commands").start();
  await fake.command("randomanimal", { animal: "dog" });
  assert(must(asString(fake.last("http.fetch").url)).startsWith("https://api.thedogapi.com/"));
  await fake.finish("http.fetch", http_text(200, '[{"url":"https://cdn.example/dog.jpg"}]'));
  assert.deepEqual(fake.last("messages.send").body, "https://cdn.example/dog.jpg");
  fake.assert_clean();
});

test("the_originals_other_commands", async () => {
  const fake = await new Builder("more-commands").setting("send", false).start();
  assert.deepEqual((await fake.command("ping", {}))?.notice?.text, "Pong!");
  assert.deepEqual((await fake.command("mock", { message: "stop it" }))?.notice?.text, "sToP iT");
  assert.deepEqual((await fake.command("morse", { text: "sos" }))?.notice?.text, "... --- ...");
  assert.deepEqual((await fake.command("face", { face: "smug", message: "well" }))?.notice?.text, "well ಠ_ಠ");
  assert(
    includes(
      must(asString((await fake.command("slap", { victim: "Bob" }))?.notice?.text)),
      "Bob around a bit with a large trout",
    ),
  );
  assert.deepEqual((await fake.command("freaky", {}))?.notice?.text, "𝓯𝓻𝓮𝓪𝓴𝔂");
  assert(asObject((await fake.command("morse", { text: "!!!" }))?.failed) != null);
  assert.deepEqual(await fake.send("discord:1:2", "really"), "unchanged", `uwu for every message is off`);
  fake.assert_clean();
  fake.keep_drawings("more-commands");
  const uwu = await new Builder("more-commands").setting("uwu_every", true).start();
  const changed = await uwu.send("discord:1:2", "hello there");
  assert(must(asString(changed?.changed?.draft?.body)).startsWith("hewwo thewe "), `${changed}`);
  assert.deepEqual(await uwu.send("discord:1:2", "```rust\nlet r = 1;\n```"), "unchanged");
});
