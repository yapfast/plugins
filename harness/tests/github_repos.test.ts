import {
  Builder,
  asString,
  base64,
  includes,
  indexOf,
  isEmpty,
  must,
  ok,
  range,
  size,
  stringify,
  test,
  words,
} from "../src/helpers";
import assert from "node:assert/strict";
// GitHub Repos in the helper: the profile's GitHub connection leads to its
// repositories, its organisations' as tabs, kept for the next look.
const ADA = "discord:175928847299117063";
function github(status, body, left) {
  const text = stringify(body);
  return ok({
    status: status,
    headers: [
      ["content-type", "application/json"],
      ["x-ratelimit-remaining", left],
      ["x-ratelimit-limit", "60"],
      ["x-ratelimit-reset", "1767229200"],
    ],
    url: "https://api.github.com/",
    bytes: size(text),
    body_base64: base64(Buffer.from(text)),
  });
}

async function start() {
  return await new Builder("github-repos")
    .answer("people.get", () => ok({ id: ADA, name: "Ada" }))
    .answer("app.locale", () => ok({ locale: "en-GB", utc_offset_minutes: 0 }))
    .answer("people.profile", () => {
      return ok({
        id: "175928847299117063",
        name: "Ada",
        username: "ada",
        created_ms: 0,
        connections: [
          { kind: "steam", name: "x", verified: true },
          { kind: "github", name: "ada-l", verified: true, url: "https://github.com/ada-l" },
        ],
      });
    })
    .start();
}

test("a_profile_shows_its_github_repositories", async () => {
  const fake = await start();
  assert(fake.slots["profile.section"] == null, `nothing for everyone`);
  const page = stringify(fake.slots["settings.page"]);
  assert(includes(page, "settings_form") && includes(page, "org_sort"), `${page}`);
  // A card has the original's GitHub Repositories card; the full profile loads them at once.
  await fake.profile_open(ADA, "1");
  assert(includes(words(must(fake.person_slot("profile.section", ADA))), "GitHub Repositories"));
  assert(isEmpty(fake.called_with("http.fetch")) && isEmpty(fake.called_with("people.profile")));
  await fake.profile_open_full(ADA, "1");
  assert.deepEqual(fake.last("people.profile").person, ADA);
  assert.deepEqual(fake.last("people.profile").person, ADA);
  const asked = fake.waiting("http.fetch").map((request) => must(asString(request.url)));
  assert.deepEqual(asked, [
    "https://api.github.com/users/ada-l",
    "https://api.github.com/users/ada-l/repos?per_page=100&type=owner&sort=pushed",
    "https://api.github.com/users/ada-l/orgs",
  ]);
  assert(includes(words(must(fake.person_slot("profile.section", ADA))), "Loading repositories"));
  await fake.finish(
    "http.fetch",
    github(200, { login: "ada-l", public_repos: 3, avatar_url: "https://avatars.githubusercontent.com/u/1?v=4" }, "57"),
  );
  await fake.finish(
    "http.fetch",
    github(
      200,
      [
        {
          name: "engine",
          html_url: "https://github.com/ada-l/engine",
          description: "Difference engine",
          stargazers_count: 12,
          language: "Rust",
          fork: false,
        },
        {
          name: "notes",
          html_url: "https://github.com/ada-l/notes",
          stargazers_count: 40,
          language: null,
          fork: true,
        },
      ],
      "56",
    ),
  );
  await fake.finish("http.fetch", github(200, [{ login: "analytical" }], "55"));
  const org = fake.waiting("http.fetch");
  assert.deepEqual(org[0]?.url, "https://api.github.com/orgs/analytical/repos?per_page=100&type=public");
  await fake.finish(
    "http.fetch",
    github(
      200,
      [{ name: "mill", html_url: "https://github.com/analytical/mill", stargazers_count: 1, language: "C" }],
      "54",
    ),
  );
  const section = structuredClone(must(fake.person_slot("profile.section", ADA)));
  const shown = words(section);
  // Most stars first, the fork marked, the organisation a tab of its own.
  assert(must(indexOf(shown, "notes")) < must(indexOf(shown, "engine")), `${shown}`);
  assert(includes(shown, "⭐ 40") && includes(shown, "fork") && includes(stringify(section), "Difference engine"));
  assert(includes(stringify(section), '"label":"analytical 1"'), `${section}`);
  // A repository is pressed to open it.
  await fake.click("profile.section", "repo.0", ADA);
  assert.deepEqual(fake.last("open.url"), { url: "https://github.com/ada-l/notes" });
  // 54 of 60 left is no news on someone's profile: the words are Refresh's tooltip.
  assert(!includes(shown, "unsigned lookups"), `${shown}`);
  assert(includes(stringify(section), "54 of GitHub's 60 unsigned lookups"), `${section}`);
  fake.keep_drawings("github-repos");
  // Kept: the dialog from her menu asks GitHub nothing.
  assert(Object.hasOwn(fake.storage, "gh:ada-l"));
  fake.clear();
  await fake.menu("repos", ADA);
  assert(isEmpty(fake.called_with("http.fetch")));
  assert(includes(words(fake.slots.dialog), "engine"));
  // Refresh asks again; a used-up limit says when it starts again.
  await fake.click("dialog", "refresh", ADA);
  for (const _ of range(0, 3)) {
    await fake.finish("http.fetch", github(403, { message: "API rate limit exceeded" }, "0"));
  }
  assert(includes(words(fake.slots.dialog), "limit of 60 unsigned lookups an hour is used up"));
  fake.assert_clean();
});

test("no_github_linked", async () => {
  const fake = await new Builder("github-repos")
    .answer("people.get", () => ok({ id: ADA, name: "Ada" }))
    .answer("people.profile", () => ok({ id: "1", name: "Ada", username: "ada", created_ms: 0, connections: [] }))
    .setting("orgs", false)
    .start();
  await fake.menu("repos", ADA);
  assert(includes(words(fake.slots.dialog), "hasn't linked a GitHub account"));
  assert(isEmpty(fake.called_with("http.fetch")));
  fake.assert_clean();
});

test("a_profile_without_github_gets_nothing_and_the_modes_differ", async () => {
  const fake = await new Builder("github-repos")
    .answer("people.get", () => ok({ id: ADA, name: "Ada" }))
    .answer("people.profile", () => ok({ id: "1", name: "Ada", username: "ada", created_ms: 0, connections: [] }))
    .setting("when", "always")
    .start();
  await fake.profile_open("5", "1");
  assert(fake.person_slot("profile.section", "5") == null);
  assert(isEmpty(fake.called_with("http.fetch")));
  // Pressed by hand, the same says why.
  await fake.change({ when: "button" });
  assert(includes(words(fake.slots["profile.section"]), "GitHub Repositories"));
  // Pressed, the card opens the dialog, which says why.
  await fake.click("profile.section", "show", "5");
  assert(includes(words(fake.slots.dialog), "hasn't linked a GitHub account"));
  fake.assert_clean();
});

test("a malformed list shows an error on the profile", async () => {
  const fake = await start();
  await fake.profile_open_full(ADA, "1");
  for (const data of [{}, [null], []]) await fake.finish("http.fetch", github(200, data, "50"));
  assert.match(words(fake.person_slot("profile.section", ADA)), /invalid repository list/);
});
