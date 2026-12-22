import { Builder, asString, http_text, isEmpty, must, size, test } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Decor with the real identity request: `person` is a BARE snowflake, the lookup URL carries
// a JSON array of that bare id, and the answer is a picture URL on Decor's CDN.
function decoded(url) {
  // Percent-decode the `ids` value.
  const raw = must(url.split("ids=")[1]);
  const out: any[] = [];
  const bytes = Buffer.from(raw);
  let i = 0;
  while (i < size(bytes)) {
    if (bytes[i] === "%".charCodeAt(0)) {
      out.push(must(Number.parseInt(raw.slice(i + 1, i + 3), 16)));
      i += 3;
    } else {
      out.push(bytes[i]);
      i += 1;
    }
  }
  return must(Buffer.from(out).toString());
}

test("the_bare_id_is_looked_up_as_a_json_array_and_the_picture_is_a_cdn_url", async () => {
  const fake = await new Builder("decor").start();
  assert((await fake.identity(real.ALICE, real.GUILD, "Alice")) == null);
  const asked = await fake.finish("http.fetch", http_text(200, `{\"${real.ALICE}\":\"a_cafe123\"}`));
  const url = must(asString(asked.url));
  assert.deepEqual(decoded(url), `[\"${real.ALICE}\"]`, `${url}`);
  assert(url.startsWith("https://decor.fieryflames.dev/api/users?ids="));
  // Animated by default; `animate` off drops the a_ prefix.
  assert.deepEqual(await fake.identity(real.ALICE, null, "Alice"), {
    decoration: "https://ugc.decor.fieryflames.dev/a_cafe123.png",
  });
  await fake.change({ animate: false });
  assert.deepEqual(await fake.identity(real.ALICE, null, "Alice"), {
    decoration: "https://ugc.decor.fieryflames.dev/cafe123.png",
  });
  // A person Decor has nobody for: nothing drawn, and not asked again within the hours.
  assert((await fake.identity(real.BOB, null, "Bob")) == null);
  await fake.finish("http.fetch", http_text(200, "{}"));
  fake.clear();
  assert((await fake.identity(real.BOB, null, "Bob")) == null);
  assert(isEmpty(fake.called_with("http.fetch")));
});

// A prefixed id (never sent for identity, but a timeline author is) must not become part of the
// URL as `discord:<id>`.
test("no_yapfast_id_shape_reaches_the_url", async () => {
  const fake = await new Builder("decor").start();
  await fake.identity(real.person_id(real.ALICE), null, "Alice");
  const url = must(asString(fake.last("http.fetch").url));
  assert.deepEqual(decoded(url), `[\"${real.ALICE}\"]`);
});
