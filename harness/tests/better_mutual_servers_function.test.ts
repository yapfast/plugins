import { Builder, asString, denied, includes, must, ok, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
// Better Mutual Servers, function test with the real host's strictness:
// `people.get` finds a BARE id only, `people.profile` takes the bare guild.
function makeFake() {
  return new Builder("better-mutual-servers")
    .answer("people.get", (payload) => {
      return payload?.person === real.ALICE
        ? ok({ id: real.ALICE, name: "alice", display_name: "Alice" })
        : denied("no such person");
    })
    .answer("app.locale", () => ok({ locale: "en-GB", utc_offset_minutes: 0 }))
    .answer("servers.list", () => ok([{ id: real.GUILD, name: "Rustaceans", muted: false }]))
    .answer("servers.details", () => ok({ roles: [], emojis: [], stickers: [] }))
    .answer("people.profile", (payload) =>
      (() => {
        const matchValue = asString(payload?.server);
        if (matchValue == null) {
          return ok({
            id: real.ALICE,
            name: "Alice",
            username: "alice",
            created_ms: 0,
            mutual_servers: [{ id: real.GUILD, nick: "countess" }],
          });
        } else if (matchValue != null && matchValue === real.GUILD) {
          return ok({
            id: real.ALICE,
            name: "Alice",
            username: "alice",
            created_ms: 0,
            joined_ms: 1_709_424_000_000,
            role_names: ["Admin"],
          });
        } else if (matchValue != null) {
          return denied("not a bare guild");
        }
      })(),
    );
}

test("the_menu_target_in_either_shape_names_the_person_and_asks_with_the_bare_guild", async () => {
  for (const target of [real.ALICE, real.person_id(real.ALICE)]) {
    const fake = await makeFake().start();
    await fake.menu("mutual", target);
    const shown = words(fake.slots.dialog);
    assert(includes(shown, "Mutual Servers with Alice"), `${target}: ${shown}`);
    assert(
      includes(shown, "Rustaceans") && includes(shown, "Joined 3 Mar 2024") && includes(shown, "Admin"),
      `${shown}`,
    );
    assert(!includes(shown, "discord:") && !includes(shown, "Server 1300"), `${shown}`);
    for (const call of fake.called_with("people.profile")) {
      assert(!includes(must(asString(call.person)), "discord:"), `${call}`);
    }
    assert.deepEqual(fake.called_with("people.profile")[1]?.server, real.GUILD);
    fake.assert_clean();
  }
});
