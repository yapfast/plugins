import { Builder, asString, includes, indexOf, must, ok, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
// Implicit Relationships in the helper: the rail button reads Discord's
// affinities and lists the people who aren't friends, closest first.
test("the_closest_non_friends_are_listed", async () => {
  const fake = await new Builder("implicit-relationships")
    .answer("people.get", (payload) =>
      (() => {
        const matchValue = asString(payload?.person);
        if (matchValue === "22") {
          return ok({ id: "22", name: "noa", display_name: "Noa" });
        } else {
          return ok(null);
        }
      })(),
    )
    .start();
  await fake.menu("open", "");
  const asked = await fake.finish(
    "relationships.affinities",
    ok({
      users: [
        { person: "11", affinity: 0.9, is_friend: true, communication_probability: 0.9 },
        { person: "22", affinity: 0.5, communication_probability: 0.6 },
        { person: "33", affinity: 0.4, communication_probability: 0.2 },
      ],
    }),
  );
  assert.deepEqual(asked, { of: "users", detailed: true });
  const shown = words(fake.slots.dialog);
  assert(
    includes(shown, "Noa") &&
      includes(stringify(fake.slots.dialog), '"description":"noa"') &&
      includes(shown, "Unknown user") &&
      !includes(shown, "11"),
    `${shown}`,
  );
  assert(must(indexOf(shown, "Noa")) < must(indexOf(shown, "Unknown user")));
  // Every row has a picture: Discord's default avatar when none is known.
  assert(includes(stringify(fake.slots.dialog), "embed/avatars/0.png"), `${fake.slots.dialog}`);
  fake.keep_drawings("implicit-relationships");
  await fake.click("dialog", "copy.0", "discord:1:2");
  assert.deepEqual(fake.last("clipboard.write"), { text: "22" });
  await fake.click("dialog", "profile.1", "discord:1:2");
  assert.deepEqual(fake.last("ui.open_profile"), { person: "33" });
  fake.assert_clean();
});
