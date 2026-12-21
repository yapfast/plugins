import { Builder, asNumber, asString, includes, isEmpty, must, ok, stringify, test } from "../src/helpers";
import assert from "node:assert/strict";
// IRC Colors in the helper: everyone gets a stable colour, a seed or a
// setting changes it, and a person with a role colour can be left alone.
test("colours_are_stable_and_follow_the_settings", async () => {
  const fake = await new Builder("irc-colors")
    .answer("people.member", (payload) =>
      (() => {
        const matchValue = asString(payload?.person);
        if (matchValue === "222222222222222222") {
          return ok({ id: "222222222222222222", name: "bo", roles: ["1"], colour: 0xff0000 });
        } else {
          return ok({ id: "x", name: "x", roles: [] });
        }
      })(),
    )
    .start();
  const page = stringify(fake.slots["settings.page"]);
  assert(includes(page, '"Colors"') && includes(page, '"Who gets one"') && includes(page, "only_dms"), `${page}`);
  const a = await fake.identity("111111111111111111", "s1", "ada");
  const again = await fake.identity("111111111111111111", "s1", "ada");
  assert.deepEqual(a, again);
  assert(must(asNumber(a.name_colour)) > 0);
  const b = await fake.identity("222222222222222222", "s1", "bo");
  assert.notDeepEqual(a, b);
  await fake.change({ seed: "shuffle" });
  assert.notDeepEqual(await fake.identity("111111111111111111", "s1", "ada"), a);
  assert(!isEmpty(fake.called_with("identity.refresh")), `a changed setting asks again`);
  await fake.change({ only_uncoloured: true });
  assert((await fake.identity("222222222222222222", "s1", "bo")) == null, `a role colour stays`);
  assert(!((await fake.identity("111111111111111111", "s1", "ada")) == null));
  await fake.change({ only_dms: true });
  assert((await fake.identity("111111111111111111", "s1", "ada")) == null);
  assert(!((await fake.identity("111111111111111111", null, "ada")) == null));
  fake.keep_drawings("irc-colors");
  fake.assert_clean();
});
