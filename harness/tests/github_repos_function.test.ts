import { Builder, asString, base64, includes, isEmpty, must, ok, size, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
import { inspect } from "node:util";
// GitHub Repos, function pass: bare person ids from `profile_open` and the user menu reach
// `people.get`/`people.profile`, and only validated GitHub addresses are fetched or opened.
function github(status, body) {
  const text = stringify(body);
  return ok({
    status: status,
    headers: [["content-type", "application/json"]],
    url: "https://api.github.com/",
    bytes: size(text),
    body_base64: base64(Buffer.from(text)),
  });
}

async function start(login) {
  return await new Builder("github-repos")
    .answer("people.get", (payload) => {
      assert.deepEqual(payload?.person, real.ALICE, `people.get finds bare ids only`);
      return ok({ id: real.ALICE, name: "alice", display_name: "Alice" });
    })
    .answer("app.locale", () => ok({ locale: "en-GB", utc_offset_minutes: 0 }))
    .answer("people.profile", () => {
      const connections = (() => {
        const matchValue = login;
        if (matchValue != null) {
          const login = matchValue;
          return [{ kind: "GitHub", name: login, verified: true }];
        } else if (matchValue == null) {
          return [{ kind: "steam", name: "x", verified: true }];
        }
      })();
      return ok({ id: real.ALICE, name: "alice", username: "alice", created_ms: 0, connections: connections });
    })
    .start();
}

test("the_full_profile_fetches_the_linked_login_only", async () => {
  const fake = await start("ada-l");
  await fake.profile_open_full(real.ALICE, real.GUILD);
  assert.deepEqual(fake.last("people.profile").person, real.ALICE);
  const asked = fake.waiting("http.fetch").map((r) => must(asString(r.url)));
  assert.deepEqual(asked[0], "https://api.github.com/users/ada-l");
  assert(
    asked.every(
      (url) => url.startsWith("https://api.github.com/") && !includes(url, "discord") && !includes(url, real.ALICE),
    ),
    `${inspect(asked)}`,
  );
  await fake.finish("http.fetch", github(200, { login: "ada-l", public_repos: 1 }));
  await fake.finish(
    "http.fetch",
    github(200, [
      { name: "engine", html_url: "https://github.com/ada-l/engine", stargazers_count: 3, language: "Rust" },
    ]),
  );
  await fake.finish("http.fetch", github(200, []));
  const shown = words(must(fake.person_slot("profile.section", real.ALICE), "drawn for the bare profile id"));
  assert(includes(shown, "engine") && !includes(shown, "discord:"), `${shown}`);
  await fake.click("profile.section", "repo.0", real.ALICE);
  assert.deepEqual(fake.last("open.url"), { url: "https://github.com/ada-l/engine" });
});

test("the_user_menu_opens_a_dialog_for_the_bare_target", async () => {
  const fake = await start("ada-l");
  await fake.menu("repos", real.menu_person(real.ALICE));
  assert.deepEqual(fake.last("people.profile").person, real.ALICE);
  assert(Object.hasOwn(fake.slots, "dialog"));
  await fake.finish("http.fetch", github(200, { login: "ada-l", public_repos: 0 }));
  await fake.finish("http.fetch", github(200, []));
  await fake.finish("http.fetch", github(200, []));
  const dialog = words(fake.slots.dialog);
  assert(includes(dialog, "ada-l's GitHub Repositories") && !includes(dialog, real.ALICE), `${dialog}`);
  await fake.click("dialog", "github", real.ALICE);
  assert.deepEqual(fake.last("open.url"), { url: "https://github.com/ada-l?tab=repositories" });
});

test("no_connection_says_so_by_name_and_a_bad_login_is_never_fetched", async () => {
  const fake = await start(null);
  await fake.menu("repos", real.menu_person(real.ALICE));
  const dialog = words(fake.slots.dialog);
  assert(includes(dialog, "Alice hasn't linked a GitHub account"), `${dialog}`);
  assert(isEmpty(fake.called_with("http.fetch")));
  const bad = await start("../../evil?x=1");
  await bad.menu("repos", real.menu_person(real.ALICE));
  assert(isEmpty(bad.called_with("http.fetch")) && isEmpty(bad.waiting("http.fetch")));
});

test("section_and_when_settings", async () => {
  const fake = await start("ada-l");
  await fake.change({ section: false });
  await fake.profile_open_full(real.ALICE, real.GUILD);
  assert(isEmpty(fake.called_with("people.profile")), `section off: nothing asked`);
  await fake.change({ section: true, when: "always" });
  await fake.profile_open(real.ALICE, real.GUILD);
  assert.deepEqual(fake.last("people.profile").person, real.ALICE, `always looks up on a card too`);
});
