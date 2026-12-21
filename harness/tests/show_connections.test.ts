import {
  Builder,
  asArray,
  asObject,
  asString,
  base64,
  includes,
  isEmpty,
  mapValue,
  must,
  occurrences,
  ok,
  size,
  someValue,
  stringify,
  test,
  tree_fits,
  words,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
import fs from "node:fs";

import { inspect } from "node:util";
// Show Connections in the helper: a profile's linked accounts as their
// services' logos, read when the setting says, filtered, pressed to open or
// copy, with a GitHub account's organisations.
const ADA = "discord:175928847299117063";
function github_orgs(status, body) {
  const text = stringify(body);
  return ok({
    status: status,
    headers: [["content-type", "application/json"]],
    url: "https://api.github.com/",
    bytes: size(text),
    body_base64: base64(Buffer.from(text)),
  });
}

function profile() {
  return ok({
    id: "175928847299117063",
    name: "Ada",
    username: "ada",
    created_ms: 0,
    connections: [
      { kind: "steam", name: "ada_s", verified: true },
      { kind: "github", name: "ada-l", verified: false, url: "https://github.com/ada-l" },
      { kind: "twitter", name: "@ada", verified: false, url: "https://x.com/ada" },
      { kind: "domain", name: "ada.example", verified: true, url: "https://ada.example" },
      { kind: "mastodon", name: "ada@social.example", verified: false },
    ],
  });
}

async function makeFake(settings) {
  let builder = new Builder("show-connections")
    .answer("people.profile", () => profile())
    .answer("http.fetch", (request) => {
      assert(must(asString(request.url)).startsWith("https://api.github.com/users/ada-l/orgs"));
      return github_orgs(200, [{ login: "analytical" }, { login: "difference" }]);
    });
  for (const [key, value] of settings) {
    builder = builder.setting(key, value);
  }
  return await builder.start();
}

function drawn(fake: Fake) {
  const tree = structuredClone(must(fake.person_slot("profile.section", ADA), "a section for Ada"));
  tree_fits(tree);
  return tree;
}

function drawn_for(fake: Fake, person) {
  return structuredClone(
    fake.person_slot("profile.section", person) ?? (() => assert.fail(`a section for ${person}`))(),
  );
}

// The logo cells in order: pictures, and the chain glyph of a service with no picture.
function images(tree) {
  let found: any[] = [];
  function walk(value, found) {
    {
      const matchValue = value;
      if (asObject(matchValue) != null) {
        const map = matchValue;
        {
          const chain =
            someValue(map.kind, (kind) => kind === "button") && someValue(map.icon, (icon) => icon === "chain");
          if (chain || someValue(map.kind, (kind) => kind === "image")) {
            found.push(value);
          }
          Object.values(map).forEach((inner) => walk(inner, found));
        }
      } else if (Array.isArray(matchValue)) {
        const items = matchValue;
        items.forEach((item) => walk(item, found));
      } else {
        {
        }
      }
    }
  }
  walk(tree, found);
  return found;
}

test("starts_with_no_settings_and_draws_nothing_for_everyone", async () => {
  const fake = await makeFake([]);
  assert(fake.slots["profile.section"] == null);
  const page = stringify(fake.slots["settings.page"]);
  for (const key of ["section", "layout", "icon_size", "service_mode", "services", "show_github_orgs"]) {
    assert(includes(page, key), `${key}: ${page}`);
  }
  fake.assert_clean();
});

// The same, with `app.theme_mode` answering what `mode` holds.
async function themed(settings, mode) {
  let builder = new Builder("show-connections")
    .answer("people.profile", () => profile())
    .answer("app.theme_mode", () => ok({ version: "0.0.0", locale: "en-GB", theme_mode: asString(mode.value) }))
    .answer("http.fetch", () => github_orgs(200, []));
  for (const [key, value] of settings) {
    builder = builder.setting(key, value);
  }
  return await builder.start();
}

// The pressable chain glyph that stands for a service with no logo of its own.
function glyphs(tree) {
  const found: any[] = [];
  function walk(value, found) {
    {
      const matchValue = value;
      if (asObject(matchValue) != null) {
        const map = matchValue;
        {
          if (someValue(map.kind, (kind) => kind === "button") && someValue(map.icon, (icon) => icon === "chain")) {
            found.push(value);
          }
          Object.values(map).forEach((inner) => walk(inner, found));
        }
      } else if (Array.isArray(matchValue)) {
        const items = matchValue;
        items.forEach((item) => walk(item, found));
      } else {
        {
        }
      }
    }
  }
  walk(tree, found);
  return found;
}

test("the_defaults_read_a_card_at_once_and_leave_the_full_profile_to_yapfast", async () => {
  const manifest = must(
    JSON.parse(must(fs.readFileSync(import.meta.dir + "/../../packages/show-connections/yapfast-plugin.json", "utf8"))),
  );
  const initial = (key) =>
    structuredClone(must(must(asArray(manifest.settings)).find((setting) => setting.key === key)).default);
  assert(
    must(asArray(manifest.settings)).every((setting) => setting.key !== "show_modal"),
    `no full-profile setting: Yapfast lists connections there`,
  );
  assert.deepEqual(initial("load"), "always");
  assert.deepEqual(initial("show_popout"), true);
  assert.deepEqual(initial("show_sidebar"), true);
  const fake = await makeFake([["show_github_orgs", false]]);
  await fake.profile_open(ADA, "1");
  // A card reads with the profile it already has: no button, one read.
  assert.deepEqual(fake.last("people.profile"), { person: ADA, server: "1" });
  const shown = drawn(fake);
  assert(!includes(words(shown), "Show connections"));
  const logos = images(shown);
  // The harness's theme answer isn't a theme: dark logos. Steam, GitHub and X are pictures.
  assert.deepEqual(size(logos), 5);
  assert.deepEqual(logos[0]?.src, "asset:assets/services/steam-dark.png");
  assert.deepEqual(logos[1]?.src, "asset:assets/services/github-dark.png");
  assert.deepEqual(logos[2]?.src, "asset:assets/services/twitter-dark.png");
  // A website and a service with no logo of its own are Yapfast's chain glyph, still pressed.
  const chains = glyphs(shown);
  assert.deepEqual(size(chains), 2);
  assert.deepEqual(chains[0]?.tooltip, "Website: ada.example (verified) \u{b7} Click to open");
  assert.deepEqual(chains[1]?.id, "c.4");
  assert(!includes(stringify(shown), "link.png"));
  // Size from the setting, verified ones ringed, hover names service and account.
  assert.deepEqual(logos[0]?.width, 32);
  assert.deepEqual(logos[0]?.selected, true);
  assert(logos[1]?.selected == null);
  assert.deepEqual(logos[0]?.tooltip, "Steam: ada_s (verified) \u{b7} Click to copy");
  // Every logo is in one row, so the host wraps them to the card's own width (no rows of a guessed width).
  const logo_rows = mapValue(
    asArray(shown.rows),
    (rows) => rows.filter((row) => includes(stringify(row), "asset:assets/services")).length,
  );
  assert.deepEqual(logo_rows, 1, `${shown}`);
  assert.deepEqual(logos[1]?.tooltip, "GitHub: ada-l \u{b7} Click to open");
  assert(includes(words(shown), "Connections"));
  await fake.click("profile.section", "c.4", ADA);
  assert.deepEqual(fake.last("clipboard.write"), { text: "ada@social.example" });
  // The full profile already has Yapfast's own Connections: nothing here, no request, even asked to.
  fake.clear();
  await fake.profile_open_full("discord:9", null);
  assert(fake.person_slot("profile.section", "discord:9") == null);
  assert(isEmpty(fake.called_with("people.profile")));
  await fake.profile_open_full(ADA, "1");
  assert(
    fake.person_slot("profile.section", ADA) == null,
    `a card's section is taken away when the full profile opens`,
  );
  assert(isEmpty(fake.called_with("people.profile")));
  fake.assert_clean();
});

test("the_read_setting_waits_for_a_press", async () => {
  const fake = await makeFake([
    ["show_github_orgs", false],
    ["load", "button"],
  ]);
  await fake.profile_open(ADA, "1");
  // Only on the button: a card has a button and no request.
  assert(isEmpty(fake.called_with("people.profile")));
  assert(includes(words(drawn(fake)), "Show connections"));
  await fake.click("profile.section", "show", ADA);
  assert.deepEqual(fake.last("people.profile"), { person: ADA, server: "1" });
  assert.deepEqual(size(images(drawn(fake))), 5);
  // Beside a DM waits for the button too; the full profile has nothing of ours.
  fake.clear();
  await fake.event("profile_open", null, null, false, {
    person: "discord:9",
    server: null,
    large: false,
    beside_dm: true,
  });
  assert(isEmpty(fake.called_with("people.profile")));
  assert(includes(words(drawn_for(fake, "discord:9")), "Show connections"));
  await fake.profile_open_full("discord:11", null);
  assert(fake.person_slot("profile.section", "discord:11") == null);
  assert(isEmpty(fake.called_with("people.profile")));
  fake.assert_clean();
});

test("the_theme_picks_light_or_dark_logos_and_is_read_at_start_and_on_each_profile", async () => {
  const mode = { value: "light" };
  const fake = await themed([["show_github_orgs", false]], mode);
  assert.deepEqual(size(fake.called_with("app.theme_mode")), 1, `read at start`);
  await fake.profile_open(ADA, null);
  assert.deepEqual(size(fake.called_with("app.theme_mode")), 2, `and on a profile opened`);
  const logos = images(drawn(fake));
  assert.deepEqual(logos[0]?.src, "asset:assets/services/steam-light.png");
  assert.deepEqual(logos[2]?.src, "asset:assets/services/twitter-light.png");
  // The theme turns dark: the next profile opened draws the dark logos.
  mode.value = "dark";
  await fake.profile_open("discord:12", null);
  assert.deepEqual(images(drawn_for(fake, "discord:12"))[0]?.src, "asset:assets/services/steam-dark.png");
  assert.deepEqual(size(fake.called_with("app.theme_mode")), 3);
  // The list layout draws the same variant.
  await fake.change({ layout: "list" });
  assert(includes(stringify(drawn_for(fake, "discord:12")), "steam-dark.png"));
  fake.assert_clean();
});

test("every_logo_asset_exists_in_both_variants_and_the_manifest_names_them", async () => {
  const dir = import.meta.dir + "/../../packages/show-connections";
  const manifest = must(JSON.parse(must(fs.readFileSync(`${dir}/yapfast-plugin.json`, "utf8"))));
  const assets = must(asObject(manifest.assets));
  assert.deepEqual(size(assets), 44);
  assert(!Object.hasOwn(assets, "link"));
  for (const [name, path] of Object.entries<string>(assets)) {
    assert.equal(typeof path, "string");
    assert(path.endsWith(`${name}.png`) && (name.endsWith("-dark") || name.endsWith("-light")), `${name}: ${path}`);
    const bytes = fs.readFileSync(`${dir}/${path}`) ?? ((why) => assert.fail(`${path}: ${why}`))();
    assert.deepEqual(bytes.slice(0, 8), Buffer.from("\x89PNG\r\n\x1a\n", "latin1"), `${path}`);
    // Colour type 6: RGBA, so the ground is transparent.
    assert.deepEqual(bytes[25], 6, `${path} has an alpha channel`);
  }
  assert(!fs.existsSync(`${dir}/assets/services/link.png`));
});

test("every_setting_changes_the_drawing", async () => {
  const fake = await makeFake([
    ["load", "always"],
    ["show_github_orgs", false],
  ]);
  await fake.profile_open(ADA, null);
  assert.deepEqual(size(images(drawn(fake))), 5);
  // Size and spacing.
  await fake.change({ icon_size: 48, icon_spacing: "compact" });
  let tree = drawn(fake);
  assert.deepEqual(images(tree)[0]?.width, 48);
  assert(!includes(stringify(tree), "spacer"), `compact has no spacer`);
  await fake.change({ icon_size: 32, icon_spacing: "roomy" });
  const spaced = stringify(drawn(fake));
  assert(occurrences(spaced, "spacer").length >= 8, `${spaced}`);
  await fake.change({ icon_size: 32, icon_spacing: "cozy" });
  // Verified mark and service name on hover.
  await fake.change({ show_verified: false, tooltip_service: false });
  let logos = images(drawn(fake));
  assert(logos[0]?.selected == null);
  assert.deepEqual(logos[1]?.tooltip, "ada-l \u{b7} Click to open");
  await fake.change({ show_verified: true, tooltip_service: true });
  // Order.
  await fake.change({ order: "service" });
  logos = images(drawn(fake));
  assert.deepEqual(logos[0]?.text, "ada-l");
  await fake.change({ order: "name" });
  assert.deepEqual(images(drawn(fake))[0]?.text, "@ada");
  await fake.change({ order: "profile" });
  // At most N, the rest named on +N.
  await fake.change({ max_shown: 2 });
  tree = drawn(fake);
  assert.deepEqual(size(images(tree)), 2);
  assert(includes(words(tree), "+3 more"));
  assert(includes(stringify(tree), "Website: ada.example"));
  await fake.change({ max_shown: 0 });
  // The list layout: a row each, the service under the name, copy buttons.
  await fake.change({ layout: "list" });
  tree = drawn(fake);
  const said = stringify(tree);
  assert(includes(said, "ada_s") && includes(said, "Steam") && includes(said, "X (Twitter)"), `${said}`);
  assert(includes(stringify(tree), '"id":"link.1"') && !includes(stringify(tree), '"id":"link.4"'));
  assert(includes(stringify(tree), '"icon":"check"'));
  await fake.change({ layout: "icons" });
  fake.assert_clean();
});

test("the_service_choice_and_the_surfaces", async () => {
  const fake = await makeFake([
    ["load", "always"],
    ["show_github_orgs", false],
    ["service_mode", "only"],
    ["services", [{ service: "steam" }, { service: "other" }]],
  ]);
  await fake.profile_open(ADA, null);
  let kinds = images(drawn(fake)).map((logo) => must(asString(logo.text)));
  assert.deepEqual(kinds, ["ada_s"]);
  await fake.change({ service_mode: "hide" });
  kinds = images(drawn(fake)).map((logo) => must(asString(logo.text)));
  assert.deepEqual(kinds, ["ada-l", "@ada", "ada.example", "ada@social.example"]);
  await fake.change({ service_mode: "all" });
  assert.deepEqual(size(images(drawn(fake))), 5);
  // Surfaces: a card off, the DM sidebar on; the section off clears it.
  await fake.change({ show_popout: false });
  await fake.profile_open("discord:2", null);
  assert(fake.person_slot("profile.section", "discord:2") == null);
  await fake.event("profile_open", null, null, false, {
    person: "discord:3",
    server: null,
    large: false,
    beside_dm: true,
  });
  assert(fake.person_slot("profile.section", "discord:3") != null, `the DM sidebar is on`);
  await fake.change({ show_sidebar: false });
  await fake.profile_open_full("discord:4", null);
  assert(fake.person_slot("profile.section", "discord:4") == null);
  await fake.change({ show_popout: true, section: false });
  await fake.profile_open_full("discord:5", null);
  assert(fake.person_slot("profile.section", "discord:5") == null);
  fake.assert_clean();
});

test("pressing_a_logo_opens_or_copies", async () => {
  const fake = await makeFake([
    ["load", "always"],
    ["show_github_orgs", false],
  ]);
  await fake.profile_open(ADA, null);
  await fake.click("profile.section", "c.1", ADA);
  assert.deepEqual(fake.last("open.url"), { url: "https://github.com/ada-l" });
  // No address: its name is copied.
  await fake.click("profile.section", "c.0", ADA);
  assert.deepEqual(fake.last("clipboard.write"), { text: "ada_s" });
  assert(fake.toasts.some((toast) => includes(toast, "Copied")));
  // The click setting copies even an account with an address.
  await fake.change({ click: "copy" });
  await fake.click("profile.section", "c.2", ADA);
  assert.deepEqual(fake.last("clipboard.write"), { text: "@ada" });
  // The list layout's buttons copy the name or the link.
  await fake.change({ layout: "list" });
  await fake.click("profile.section", "link.1", ADA);
  assert.deepEqual(fake.last("clipboard.write"), { text: "https://github.com/ada-l" });
  await fake.click("profile.section", "copy.3", ADA);
  assert.deepEqual(fake.last("clipboard.write"), { text: "ada.example" });
  fake.assert_clean();
});

test("github_organisations_are_one_quiet_lookup_kept", async () => {
  const fake = await makeFake([["load", "always"]]);
  await fake.profile_open(ADA, null);
  const logos = images(drawn(fake));
  // Five accounts, two organisations (the GitHub logo, each named on hover).
  assert.deepEqual(size(logos), 7);
  assert.deepEqual(logos[5]?.tooltip, "GitHub organisation: analytical");
  assert.deepEqual(size(fake.called_with("http.fetch")), 1);
  await fake.click("profile.section", "c.6", ADA);
  assert.deepEqual(fake.last("open.url"), { url: "https://github.com/difference" });
  // Kept: a second look asks GitHub nothing.
  fake.clear();
  await fake.profile_open("discord:7", null);
  await fake.profile_open(ADA, null);
  assert(
    isEmpty(fake.called_with("http.fetch")) && size(fake.called_with("people.profile")) === 1,
    `only the new person was read`,
  );
  assert.deepEqual(size(images(drawn(fake))), 7);
  // Switched off, no organisations.
  await fake.change({ show_github_orgs: false });
  assert.deepEqual(size(images(drawn(fake))), 5);
  fake.assert_clean();
});

test("an_xbox_account_without_an_address_opens_its_page", async () => {
  const fake = await new Builder("show-connections")
    .answer("people.profile", () => {
      return ok({
        id: "1",
        name: "Bob",
        username: "bob",
        created_ms: 0,
        connections: [
          { kind: "xbox", name: "Bob Gamer", verified: false },
          { kind: "steam", name: "bob", verified: false },
        ],
      });
    })
    .start();
  await fake.profile_open(ADA, null);
  const tree = drawn(fake);
  assert.deepEqual(images(tree)[0]?.tooltip, "Xbox: Bob Gamer \u{b7} Click to open");
  await fake.click("profile.section", "c.0", ADA);
  assert.deepEqual(fake.last("open.url"), { url: "https://www.xbox.com/en-US/play/user/Bob%20Gamer" });
  // Steam has none: its name is copied.
  await fake.click("profile.section", "c.1", ADA);
  assert.deepEqual(fake.last("clipboard.write"), { text: "bob" });
  fake.assert_clean();
});

test("organisations_are_kept_in_one_storage_key", async () => {
  const fake = await makeFake([["load", "always"]]);
  await fake.profile_open(ADA, null);
  assert(Object.hasOwn(fake.storage, "orgs"), `one map key: ${inspect(Object.keys(fake.storage))}`);
  assert(!Object.keys(fake.storage).some((key) => key.startsWith("orgs:")));
  assert.deepEqual(fake.storage.orgs?.["ada-l"]?.orgs, ["analytical", "difference"]);
  fake.assert_clean();
});

test("failures_and_empty_profiles_are_quiet", async () => {
  // A GitHub failure leaves the accounts as they are.
  const failing = await new Builder("show-connections")
    .answer("people.profile", () => profile())
    .answer("http.fetch", () => github_orgs(403, { message: "rate limit" }))
    .setting("load", "always")
    .start();
  await failing.profile_open(ADA, null);
  assert.deepEqual(size(images(drawn(failing))), 5);
  failing.assert_clean();
  // No accounts: nothing drawn on its own, a line when asked by the button.
  const none = await new Builder("show-connections")
    .answer("people.profile", () => ok({ id: "1", name: "Bob", username: "bob", created_ms: 0, connections: [] }))
    .setting("load", "button")
    .start();
  await none.profile_open(ADA, null);
  await none.click("profile.section", "show", ADA);
  assert(includes(words(drawn(none)), "No linked accounts."));
  await none.change({ load: "always" });
  await none.profile_open("discord:8", null);
  assert(none.person_slot("profile.section", "discord:8") == null);
  none.assert_clean();
  // A profile that can't be read: quiet by itself, says why on the button.
  const broken = await new Builder("show-connections").answer("people.profile", () => "unsupported").start();
  await broken.profile_open(ADA, null);
  assert(broken.person_slot("profile.section", ADA) == null);
  assert(isEmpty(broken.toasts) && isEmpty(broken.notices));
  broken.assert_clean();
});

test("drawings_are_kept_for_the_review", async () => {
  const fake = await makeFake([["load", "always"]]);
  await fake.profile_open(ADA, null);
  fake.keep_drawings("show-connections");
});
