import {
  Builder,
  asArray,
  asString,
  includes,
  indexOf,
  isEmpty,
  must,
  ok,
  size,
  stringify,
  test,
  words,
  type Fake,
} from "../src/helpers";
import assert from "node:assert/strict";
import * as real from "../src/real";
import { inspect } from "node:util";
// Permissions Viewer in the helper: View permissions on a member's, a
// channel's, a server's and a role's menu opens one window (a drop-down of
// what to look at, a search, each permission allowed or denied with the role
// that gives it), and a member's profile can list their permissions.
const GUILD = real.GUILD;
const ROOM_NAME = "general";
const ADA = real.ALICE;
const BOB = real.BOB;
const ADMIN_ROLE = "1300000000000000050";
const MODS = "1300000000000000040";
const HELPERS = "1300000000000000030";
// Permission bits as Discord numbers them.
const KICK = 1 << 1;
const BAN = 1 << 2;
const ADMIN = 1 << 3;
const MANAGE_ROLES = 1 << 28;
const VIEW = 1 << 10;
const SEND = 1 << 11;
const EMBED = 1 << 14;
const SPEAK = 1 << 21;
function details() {
  return {
    owner: BOB,
    permissions: stringify(VIEW | SEND | KICK),
    roles: [
      {
        id: ADMIN_ROLE,
        name: "Admins",
        colour: 0xe74c3c,
        position: 20,
        permissions: stringify(ADMIN),
        mentionable: false,
        managed: false,
      },
      {
        id: MODS,
        name: "Mods",
        colour: 0x2ecc71,
        icon: "https://cdn.discordapp.com/role-icons/40/m.webp",
        position: 10,
        permissions: stringify(KICK | BAN | MANAGE_ROLES),
        mentionable: false,
        managed: false,
      },
      {
        id: HELPERS,
        name: "Helpers",
        position: 1,
        permissions: stringify(EMBED),
        mentionable: false,
        managed: false,
      },
      {
        id: GUILD,
        name: "@everyone",
        position: 0,
        permissions: stringify(VIEW | SEND),
        mentionable: false,
        managed: false,
      },
    ],
    emojis: [],
    stickers: [],
  };
}

function builder() {
  const room = real.room(GUILD, real.CHANNEL);
  const view = real.room_view(room, ROOM_NAME);
  return new Builder("permissions-viewer")
    .answer("rooms.selected", () => ok(view))
    .answer("rooms.get", () => ok(view))
    .answer("servers.list", () =>
      ok([
        {
          id: GUILD,
          name: "Den",
          icon: "https://cdn.discordapp.com/icons/1/a.webp",
          muted: false,
          permissions: "0",
        },
      ]),
    )
    .server_details(details())
    .answer("people.member", ({ person }) => {
      if (person === ADA)
        return ok({
          id: ADA,
          name: "Ada",
          avatar: "https://cdn.discordapp.com/avatars/1/a.webp",
          roles: [MODS, HELPERS],
        });
      if (person === BOB) return ok({ id: BOB, name: "Bob", roles: [] });
      return ok(null);
    })
    .answer("people.profile", () => ok({ id: "3", name: "Cy", role_names: ["Helpers"], mutual_servers: [] }))
    .answer("people.get", ({ person }) =>
      ok({ id: person, name: "Dee", avatar: "https://cdn.discordapp.com/avatars/2/d.webp" }),
    );
}

async function makeFake() {
  return await builder().room_overwrites([], "0", false).start();
}

// How the window marks a permission: `check`, `close`, or none for a neutral row.
function mark(fake: Fake, title) {
  let found: string | null = null;
  function rows(value) {
    if (!value || typeof value !== "object") return;
    if (value.cells?.[1]?.text === title) found = asString(value.cells[0]?.icon);
    Object.values(value).forEach(rows);
  }
  rows(fake.slots.dialog);
  return found;
}

function dialog(fake: Fake) {
  return words(fake.slots.dialog);
}

test("starts_with_no_settings", async () => {
  const fake = await new Builder("permissions-viewer").start();
  assert(Object.hasOwn(fake.slots, "settings.page"));
  assert(!Object.hasOwn(fake.slots, "dialog"));
  fake.assert_clean();
});

test("a_servers_menu_lists_each_role_with_what_it_allows", async () => {
  const fake = await makeFake();
  await fake.menu("server", real.menu_server(GUILD));
  assert.deepEqual(fake.last("servers.details").server, GUILD);
  let shown = dialog(fake);
  assert(includes(shown, "Den permissions"), `${shown}`);
  // The first thing to look at is the account's own permissions, then the roles.
  assert(includes(shown, "You") && includes(shown, "Your account"), `${shown}`);
  assert(includes(shown, "View Channels") && includes(shown, "Kick, Approve, and Reject Members"), `${shown}`);
  assert.deepEqual(mark(fake, "Kick, Approve, and Reject Members"), "check");
  assert.deepEqual(mark(fake, "Ban Members"), "close", `the account may not ban`);
  const tree = stringify(fake.slots.dialog);
  assert(
    includes(tree, '"kind":"dropdown"') && includes(tree, '"Mods"') && includes(tree, "role-icons/40"),
    `roles, with their icons: ${tree}`,
  );
  // Pick the Mods role: Kick, Ban and Manage Roles, nothing denied (a role lists what it gives).
  await fake.set_widget("dialog", "pick", "Mods", GUILD);
  shown = dialog(fake);
  assert(includes(shown, "Role") && includes(shown, "Ban Members") && includes(shown, "Manage Roles"), `${shown}`);
  assert.deepEqual(mark(fake, "Ban Members"), "check");
  assert.deepEqual(mark(fake, "View Channels"), null, `a role lists only what it gives`);
  assert(!includes(shown, "Speak"), `${shown}`);
  // Neutral permissions are listed on request, in the muted ink.
  await fake.set_widget("dialog", "neutral", "true", GUILD);
  assert.deepEqual(
    fake.last("settings.set"),
    { key: "show_neutral", value: true },
    `the toggle is the plugin's setting`,
  );
  assert(includes(dialog(fake), "View Channels"));
  // A search over the permissions.
  await fake.set_widget("dialog", "pfind", "ban", GUILD);
  shown = dialog(fake);
  assert(includes(shown, "Ban Members") && !includes(shown, "Manage Roles"), `${shown}`);
  // Copy ID, as the original's list menu.
  await fake.click("dialog", "copy", GUILD);
  assert.deepEqual(fake.last("clipboard.write").text, MODS);
  fake.keep_drawings("permissions-viewer-server");
  fake.assert_clean();
});

test("the_roles_are_read_once_a_minute_and_the_dropdown_is_searchable", async () => {
  const fake = await makeFake();
  await fake.menu("server", real.menu_server(GUILD));
  await fake.menu("server", real.menu_server(GUILD));
  assert.deepEqual(size(fake.called_with("servers.details")), 1, `the second window trusts the first reading`);
  await fake.set_widget("dialog", "find", "help", GUILD);
  const tree = stringify(fake.slots.dialog);
  assert(includes(tree, "Helpers") && !includes(tree, '"Mods"'), `${tree}`);
  await fake.set_widget("dialog", "find", "zzz", GUILD);
  assert(includes(dialog(fake), "Nothing matches"));
});

test("a_roles_menu_opens_its_server_on_that_role", async () => {
  const fake = await makeFake();
  await fake.menu("role", real.menu_role(GUILD, MODS));
  const shown = dialog(fake);
  assert(includes(shown, "Ban Members") && includes(shown, "Manage Roles"), `Mods is the role shown: ${shown}`);
  assert(!includes(shown, "View Channels"), `${shown}`);
});

test("a_members_menu_gives_the_combined_permissions_and_who_grants_each", async () => {
  const fake = await makeFake();
  await fake.menu("user", real.menu_person(ADA));
  assert.deepEqual(fake.last("people.member"), { server: GUILD, person: ADA });
  const shown = dialog(fake);
  assert(includes(shown, "Ada permissions") && includes(shown, "Effective permissions"), `${shown}`);
  assert(
    includes(shown, "Ban Members") && includes(shown, "Embed Links") && includes(shown, "Mods"),
    `granted by the role that has it: ${shown}`,
  );
  // Everything their roles don't give is denied: Speak shows as a close mark.
  const tree = stringify(fake.slots.dialog);
  assert(includes(tree, '"icon":"close"') && includes(tree, "Granted by Mods"), `${tree}`);
  // @everyone's View Channels is theirs, credited to @everyone.
  assert(includes(tree, "Granted by @everyone"), `${tree}`);
  // The drop-down: effective, in the open channel, then their roles (no Admins), @everyone last.
  for (const expected of ["Effective permissions", "In #general", "Mods", "Helpers", "@everyone"]) {
    assert(includes(tree, expected), `${expected} in ${tree}`);
  }
  assert(!includes(tree, "Admins"), `${tree}`);
  assert.deepEqual(size(fake.called_with("rooms.overwrites")), 1, `one read for the open channel`);
  fake.keep_drawings("permissions-viewer-member");
  fake.assert_clean();
});

test("the_sort_setting_chooses_the_role_that_gets_the_credit", async () => {
  const fake = await makeFake();
  await fake.menu("user", real.menu_person(ADA));
  assert(
    includes(stringify(fake.slots.dialog), "Granted by Mods, @everyone") ||
      includes(stringify(fake.slots.dialog), "Granted by Mods"),
  );
  await fake.change({ permissions_sort_order: "lowest" });
  await fake.menu("user", real.menu_person(ADA));
  const tree = stringify(fake.slots.dialog);
  // View Channels: @everyone is the lowest role, so it comes first.
  assert(includes(tree, "Granted by @everyone"), `${tree}`);
});

test("the_open_channels_overwrites_are_worked_in_in_discords_order", async () => {
  const fake = await builder()
    .room_overwrites(
      [
        { id: GUILD, kind: "role", allow: "0", deny: stringify(SEND) },
        { id: HELPERS, kind: "role", allow: stringify(SPEAK), deny: "0" },
        { id: ADA, kind: "member", allow: stringify(SEND), deny: stringify(BAN) },
      ],
      "0",
      false,
    )
    .start();
  await fake.menu("user", real.menu_person(ADA));
  await fake.set_widget("dialog", "pick", "In #general", GUILD);
  const shown = dialog(fake);
  // Speak is allowed by Helpers' overwrite, Send is allowed again by their own, Ban is denied by it.
  assert(includes(shown, "Speak") && includes(shown, "Send Messages and Create Posts"), `${shown}`);
  const tree = stringify(fake.slots.dialog);
  assert(includes(tree, '"text":"Ban Members"'), `${tree}`);
  const ban = must(indexOf(tree, "Ban Members"));
  assert(tree.slice(Math.max(0, ban - 199), ban).includes('"icon":"close"'), `Ban Members is denied here: ${tree}`);
  // Off: no extra read and no extra view.
  await fake.change({ channel_effective: false });
  fake.clear();
  await fake.menu("user", real.menu_person(ADA));
  assert(isEmpty(fake.called_with("rooms.overwrites")));
  assert(!includes(stringify(fake.slots.dialog), "In #general"));
});

test("the_owner_has_every_permission_and_the_server_owner_view", async () => {
  const fake = await makeFake();
  await fake.menu("user", real.menu_person(BOB));
  const shown = dialog(fake);
  assert(
    includes(shown, "Bob permissions") && includes(shown, "Server owner") && includes(shown, "Administrator"),
    `${shown}`,
  );
  assert(includes(shown, "Ban Members") && includes(shown, "Speak"), `every permission: ${shown}`);
  assert(!includes(stringify(fake.slots.dialog), "In #general"), `no overwrite applies to the owner`);
});

test("a_member_the_list_hasnt_got_is_read_from_their_profile", async () => {
  const fake = await makeFake();
  await fake.menu("user", real.menu_person(real.ME));
  assert.deepEqual(fake.last("people.profile").server, GUILD);
  const shown = dialog(fake);
  assert(includes(shown, "Cy permissions") || includes(shown, "Embed Links"), `their roles by name: ${shown}`);
  assert(includes(shown, "Embed Links"), `${shown}`);
});

test("a_channels_menu_lists_its_overwrites_with_allow_and_deny", async () => {
  const room = real.room(GUILD, real.CHANNEL);
  const fake = await builder()
    .room_overwrites(
      [
        { id: GUILD, kind: "role", allow: "0", deny: stringify(SEND) },
        { id: HELPERS, kind: "role", allow: stringify(EMBED), deny: "0" },
        { id: MODS, kind: "role", allow: stringify(SEND), deny: stringify(SPEAK) },
        { id: "888", kind: "member", allow: stringify(EMBED), deny: "0" },
      ],
      String(VIEW | SEND),
      false,
    )
    .start();
  await fake.menu("channel", room);
  assert.deepEqual(fake.last("rooms.overwrites").room, room);
  assert.deepEqual(fake.last("people.get").person, "888");
  let tree = stringify(fake.slots.dialog);
  const shown = dialog(fake);
  assert(includes(shown, "#general permissions") && includes(shown, "You here"), `${shown}`);
  for (const expected of ["@everyone", "Mods", "Dee"]) {
    assert(includes(tree, expected), `${expected} in ${tree}`);
  }
  assert(must(indexOf(tree, '"Mods"')) < must(indexOf(tree, '"Helpers"')));
  // Roles by descending position, then @everyone and members.
  assert(
    must(indexOf(tree, '"Mods"')) < must(indexOf(tree, '"@everyone"')) &&
      must(indexOf(tree, '"@everyone"')) < must(indexOf(tree, "Dee")),
    `${tree}`,
  );
  // The @everyone overwrite denies Send Messages.
  await fake.set_widget("dialog", "pick", "@everyone", GUILD);
  tree = stringify(fake.slots.dialog);
  const send = must(indexOf(tree, "Send Messages and Create Posts"));
  assert(tree.slice(Math.max(0, send - 199), send).includes('"icon":"close"'), `${tree}`);
  // The member's allow.
  await fake.set_widget("dialog", "pick", "Dee", GUILD);
  assert(includes(dialog(fake), "Embed Links") && includes(dialog(fake), "Member"));
  fake.keep_drawings("permissions-viewer-channel");
  fake.assert_clean();
});

test("a_channel_with_nothing_overwritten_says_so", async () => {
  const room = real.room(GUILD, real.CHANNEL);
  const fake = await builder()
    .room_overwrites([{ id: GUILD, kind: "role", allow: "0", deny: "0" }], "0", false)
    .start();
  await fake.menu("channel", room);
  const matchedToast = fake.toasts.at(-1);
  assert(
    matchedToast != null && includes(matchedToast, "#general has no permission overrides"),
    `${inspect(fake.toasts)}`,
  );
  assert(!Object.hasOwn(fake.slots, "dialog"));
});

test("a_failed_read_says_why_quietly", async () => {
  const fake = await new Builder("permissions-viewer")
    .answer("servers.details", () => ({ error: { message: "not your server" } }))
    .start();
  await fake.menu("server", real.menu_server(GUILD));
  assert(includes(dialog(fake), "Couldn't read the permissions"), `${dialog(fake)}`);
  assert(includes(stringify(fake.slots.dialog), "not your server"), `${fake.slots.dialog}`);
  // A member's menu with no conversation open asks to open one.
  await fake.menu("user", real.menu_person(ADA));
  const matchedToast2 = fake.toasts.at(-1);
  assert(matchedToast2 != null && includes(matchedToast2, "Open a server"), `${inspect(fake.toasts)}`);
  fake.assert_clean();
});

test("a_profile_lists_the_members_permissions", async () => {
  const fake = await makeFake();
  await fake.profile_open_full(ADA, GUILD);
  const section = stringify(must(fake.person_slot("profile.section", ADA), "a section for them"));
  for (const expected of [
    "Permissions",
    "Ban Members",
    "Embed Links",
    "Granted by Mods",
    "Granted by Helpers",
    "Granted by @everyone",
    "Details",
  ]) {
    assert(includes(section, expected), `${expected} in ${section}`);
  }
  // Their role's own colour on the dot.
  assert(includes(section, "#2ecc71"), `${section}`);
  // Details opens the window on them.
  await fake.click("profile.section", "details", ADA);
  assert(includes(dialog(fake), "Ada permissions"));
  // One more read for the roles, none for the second profile.
  assert.deepEqual(size(fake.called_with("servers.details")), 1);
  fake.keep_drawings("permissions-viewer-profile");
  fake.assert_clean();
});

test("the_profile_settings_change_what_shows", async () => {
  const fake = await makeFake();
  await fake.change({ popout_which: "key" });
  await fake.profile_open(ADA, GUILD);
  let section = stringify(must(fake.person_slot("profile.section", ADA), "a section"));
  assert(
    includes(section, "Ban Members") && !includes(section, "Embed Links") && !includes(section, "View Channels"),
    `${section}`,
  );
  await fake.change({ popout_where: "full" });
  await fake.profile_open(BOB, GUILD);
  assert(fake.person_slot("profile.section", BOB) == null, `a card has none when only the full profile shows it`);
  await fake.profile_open_full(BOB, GUILD);
  section = stringify(must(fake.person_slot("profile.section", BOB), "the full profile has one"));
  assert(includes(section, "Server owner"), `${section}`);
  await fake.change({ popouts: false });
  await fake.profile_open_full(ADA, GUILD);
  assert(fake.person_slot("profile.section", ADA) == null);
  fake.assert_clean();
});

test("a_profile_outside_a_server_has_no_section", async () => {
  const fake = await makeFake();
  await fake.profile_open(ADA, null);
  assert(fake.person_slot("profile.section", ADA) == null);
  assert(isEmpty(fake.called_with("people.member")));
});

test("the_menu_rows_follow_the_menu_setting", async () => {
  const fake = await new Builder("permissions-viewer").start();
  const menus = must(asArray(fake.manifest.menus));
  for (const target of ["user", "user_profile", "channel", "server", "server_header", "role"]) {
    assert(
      menus.some((menu) => menu.target === target && menu.label === "View permissions" && menu.icon === "shield"),
      `${target}`,
    );
  }
  assert(menus.every((menu) => menu.when?.setting?.setting === "context_menus"));
});
