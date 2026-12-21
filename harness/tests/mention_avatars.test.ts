import {
  Builder,
  asArray,
  asString,
  denied,
  includes,
  isEmpty,
  message,
  must,
  ok,
  pending,
  person,
  size,
  stringify,
  test,
} from "../src/helpers";
import assert from "node:assert/strict";
// Mention Avatars in the helper: the ids of who a message mentions come from
// its `body_raw`, their avatars from `people.get`, and each goes beside its
// mention; people without a picture get nothing or Discord's default one.
const ADA = "111111111111111111";
const BO = "222222222222222222";
const ME = "333333333333333333";
const ROOM = "discord:444444444444444444:555555555555555555";
const ADA_PICTURE = "https://cdn.discordapp.com/avatars/111111111111111111/abc.png?size=128";
function makeFake() {
  return new Builder("mention-avatars")
    .answer("account.me", () =>
      ok(person(ME, "me", "https://cdn.discordapp.com/avatars/333333333333333333/mine.png?size=128")),
    )
    .answer("people.get", (payload) =>
      (() => {
        const matchValue = asString(payload?.person);
        if (matchValue === ADA) {
          return ok(person(ADA, "Ada", ADA_PICTURE));
        } else if (matchValue === BO) {
          return ok({ id: BO, name: "bo", display_name: "Bo Peep" });
        } else if (matchValue === ME) {
          return ok(person(ME, "me", "https://cdn.discordapp.com/avatars/333333333333333333/mine.png?size=128"));
        } else {
          return denied("nobody");
        }
      })(),
    );
}

function said(id, body, raw) {
  return message(ROOM, id, person(ADA, "Ada", ADA_PICTURE), body, raw);
}

test("avatars_sit_beside_mentions", async () => {
  const fake = await makeFake().start();
  const page = stringify(fake.slots["settings.page"]);
  assert(
    includes(page, '"The avatar"') && includes(page, '"Whose mentions"') && includes(page, "own_messages"),
    `${page}`,
  );
  assert(includes(page, '"segmented"') && includes(page, "Before the name"), `${page}`);
  const raw = `hey <@${ADA}> and <@${BO}>, ask <@!${ME}>`;
  await fake.event("message_create", ROOM, BO, false, said("d:1", "hey @Ada and @Bo Peep, ask @me", raw));
  // Someone whose picture is known already (the author, the account) isn't
  // asked about; anyone else is, once, by the id the raw text names.
  const asked = fake.called_with("people.get").map((payload) => must(asString(payload?.person)));
  assert.deepEqual(asked, [BO]);
  let decoration = await fake.decorate(ROOM, "d:1", "9", "hey @Ada and @Bo Peep, ask @me", false);
  let pictures = must(asArray(decoration?.pictures), "pictures");
  assert.deepEqual(size(pictures), 2, `Bo has no picture: ${decoration}`);
  assert.deepEqual(pictures[0], {
    src: "https://cdn.discordapp.com/avatars/111111111111111111/abc.png?size=32",
    mention: ADA,
    round: true,
    tooltip: "Ada",
  });
  assert.deepEqual(pictures[1]?.mention, ME);
  assert((await fake.decorate(ROOM, "d:2", "9", "no mentions", false)) == null);
  fake.keep_drawings("mention-avatars");
  // Discord's default avatar for someone Yapfast has no picture of, after the name.
  await fake.change({ fallback: "default", position: "after", own: false });
  decoration = await fake.decorate(ROOM, "d:1", "9", "hey @Ada and @Bo Peep, ask @me", false);
  pictures = must(asArray(decoration?.pictures), "pictures");
  assert.deepEqual(size(pictures), 2, `${decoration}`);
  assert.deepEqual(pictures[1]?.mention, BO);
  assert.deepEqual(pictures[1]?.tooltip, "Bo Peep");
  assert.deepEqual(pictures[1]?.after, true);
  assert(must(asString(pictures[1]?.src)).startsWith("https://cdn.discordapp.com/embed/avatars/"));
  assert.deepEqual(size(fake.called_with("people.get")), 1, `nobody is asked twice`);
  fake.assert_clean();
});

test("a_row_the_plugin_never_saw_is_read_from_its_discord_text_and_late_answers_redecorate", async () => {
  const fake = await new Builder("mention-avatars")
    .answer("account.me", () => ok(person(ME, "me", null)))
    .answer("people.get", () => pending("later"))
    .start();
  // A row from before the plugin ran: the request carries Discord's text.
  const request = {
    room: ROOM,
    message: "d:5",
    author: BO,
    author_name: "bo",
    body: "@Ada hi",
    body_raw: `<@${ADA}> hi`,
    own: false,
    pinned: false,
    stickers: [],
  };
  assert((await fake.decorate_request(structuredClone(request))) == null);
  assert(isEmpty(fake.called_with("messages.get")), `the row says what it mentions`);
  assert.deepEqual(fake.last("people.get"), { person: ADA });
  await fake.finish("people.get", ok(person(ADA, "Ada", ADA_PICTURE)));
  assert.deepEqual(size(fake.called_with("ui.redecorate")), 1);
  const again = await fake.decorate_request(request);
  assert.deepEqual(again.pictures?.[0]?.mention, ADA);
  fake.assert_clean();
});

test("bots_and_edits", async () => {
  const fake = await makeFake().setting("bots", false).start();
  const raw = `<@${ADA}>`;
  await fake.event("message_create", ROOM, BO, false, said("d:1", "@Ada", raw));
  assert(Array.isArray((await fake.decorate(ROOM, "d:1", BO, "@Ada", false))?.pictures));
  // An edit that mentions someone else is read again, and the row redrawn.
  fake.clear();
  await fake.event("message_update", ROOM, BO, false, said("d:1", "@Bo Peep", `<@${BO}>`));
  assert.deepEqual(size(fake.called_with("ui.redecorate")), 1);
  assert((await fake.decorate(ROOM, "d:1", BO, "@Bo Peep", false)) == null, `Bo has no picture`);
  fake.assert_clean();
});

test("the_page_writes_its_segmented_choices", async () => {
  const fake = await makeFake().start();
  await fake.set_widget("settings.page", "seg.position", "After the name", "");
  assert.deepEqual(fake.last("settings.set"), { key: "position", value: "after" });
  assert(includes(stringify(fake.slots["settings.page"]), '"value":"After the name"'));
});
