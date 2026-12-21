import { Builder, asString, http_text, isEmpty, must, test } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Decor in the helper: a person is looked up through Decor's API, and their
// decoration answered from then on.
test("a_decoration_is_looked_up_then_answered", async () => {
  const id = "886685857560539176";
  const fake = await new Builder("decor").setting("animate", false).start();
  assert.deepEqual(await fake.identity(id, null, "x"), null);
  const asked = await fake.finish("http.fetch", http_text(200, `{\"${id}\":\"a_cafe\"}`));
  assert(must(asString(asked.url)).startsWith("https://decor.fieryflames.dev/api/users?ids="));
  fake.clear();
  assert.deepEqual(await fake.identity(id, null, "x"), { decoration: "https://ugc.decor.fieryflames.dev/cafe.png" });
  assert(isEmpty(fake.methods()), `an identity asks nothing once known, the time included: ${inspect(fake.methods())}`);
  fake.keep_drawings("decor");
  fake.assert_clean();
});
