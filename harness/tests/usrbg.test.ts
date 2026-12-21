import { Builder, isEmpty, ok, size, test } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// USRBG in the helper: a person is checked with a HEAD, and once known their
// banner is answered.
test("a_banner_is_looked_up_then_answered", async () => {
  const fake = await new Builder("usrbg").start();
  const id = "457729810345623558";
  assert.deepEqual(await fake.identity(id, null, "x"), null);
  const asked = await fake.finish("http.fetch", ok({ status: 200, headers: [], url: "", bytes: 0 }));
  assert.deepEqual(asked.method, "HEAD");
  assert.deepEqual(asked.url, `https://usrbg.is-hardly.online/usrbg/v2/${id}`);
  fake.clear();
  assert.deepEqual(await fake.identity(id, null, "x"), { banner: `https://usrbg.is-hardly.online/usrbg/v2/${id}` });
  assert(isEmpty(fake.methods()), `an identity asks nothing once known, the time included: ${inspect(fake.methods())}`);
  fake.keep_drawings("usrbg");
  const other = "123456789012345678";
  await fake.identity(other, null, "y");
  await fake.finish("http.fetch", ok({ status: 404, headers: [], url: "", bytes: 0 }));
  assert.deepEqual(await fake.identity(other, null, "y"), null);
  assert.deepEqual(size(fake.waiting("http.fetch")), 0, `a 404 is remembered too`);
  fake.assert_clean();
});

test("a_found_banner_refreshes_the_card", async () => {
  const fake = await new Builder("usrbg").start();
  await fake.identity("457729810345623558", null, "x");
  await fake.finish("http.fetch", ok({ status: 200, headers: [], url: "", bytes: 0 }));
  assert.deepEqual(size(fake.called_with("identity.refresh")), 1);
});
