import { Builder, asString, denied, includes, isEmpty, must, ok, size, stringify, test, words } from "../src/helpers";
import assert from "node:assert/strict";
import { inspect } from "node:util";
// Better Role Context in the helper: a role's menu finds the role's server,
// copies its colour, opens its icon and shows its details.
function details(server) {
  return (() => {
    const matchValue = server;
    if (matchValue === "1001") {
      return {
        permissions: "268435456",
        roles: [
          { id: "3001", name: "Members", position: 1, permissions: "0", mentionable: false, managed: false },
          {
            id: "3002",
            name: "Moderator",
            colour: 0x3498db,
            icon: "https://cdn.discordapp.com/role-icons/3002/abc.png?size=64",
            position: 5,
            permissions: "1099511627782",
            mentionable: true,
            managed: false,
          },
        ],
        emojis: [],
        stickers: [],
      };
    } else {
      return {
        permissions: "1024",
        roles: [
          {
            id: "3009",
            name: "Elsewhere",
            colour: 0x00ff00,
            position: 2,
            permissions: "0",
            mentionable: false,
            managed: true,
          },
        ],
        emojis: [],
        stickers: [],
      };
    }
  })();
}

async function makeFake() {
  return await new Builder("better-role-context")
    .answer("rooms.selected", () =>
      ok({ id: "discord:1001:2001", name: "general", network: "discord", server: "1001" }),
    )
    .answer("servers.details", (payload) => ok(details(asString(payload?.server) ?? "")))
    .answer("servers.list", () =>
      ok([
        { id: "1001", name: "Cats", muted: false },
        { id: "1002", name: "Dogs", muted: false },
      ]),
    )
    .answer("people.members", () =>
      ok([
        { id: "100", name: "Ada", roles: ["3002", "3001"] },
        { id: "101", name: "Bob", roles: ["3001"] },
      ]),
    )
    .start();
}

test("a_role_menu_copies_opens_and_explains", async () => {
  const fake = await makeFake();
  await fake.menu("copy-colour", "1001:3002");
  assert.deepEqual(fake.last("servers.details").server, "1001");
  assert(isEmpty(fake.called_with("servers.list")), `the subject names the server: no hunt`);
  assert.deepEqual(fake.last("clipboard.write").text, "#3498db");
  assert(includes(must(fake.toasts.at(-1)), "#3498db"));
  await fake.menu("details", "1001:3002");
  let shown = words(fake.slots.dialog);
  for (const expected of ["Moderator", "#3498db", "Mentionable", "Kick Members", "Ban Members", "Timeout Members"]) {
    assert(includes(shown, expected), `${expected} in ${shown}`);
  }
  const dialog = stringify(fake.slots.dialog);
  assert(
    includes(dialog, '"src":"https://cdn.discordapp.com/role-icons/3002/abc.png?size=64"'),
    `the icon is drawn: ${dialog}`,
  );
  // The roles were read once, and are trusted for a minute.
  assert.deepEqual(size(fake.called_with("servers.details")), 1);
  await fake.click("dialog", "copy-mention", "discord:1001:2001");
  assert.deepEqual(fake.last("clipboard.write").text, "<@&3002>");
  fake.keep_drawings("better-role-context");
  // View role icon: the icon at 128 px, as the original's image modal,
  // with Open in browser under it.
  await fake.click("dialog", "view-icon", "discord:1001:2001");
  assert(includes(stringify(fake.slots.dialog), "abc.png?size=128"), `${fake.slots.dialog}`);
  await fake.click("dialog", "open-icon", "discord:1001:2001");
  assert.deepEqual(fake.last("open.url").url, "https://cdn.discordapp.com/role-icons/3002/abc.png");
  // View role members: who in the open member list has it, a click
  // opening their profile.
  await fake.menu("members", "1001:3002");
  shown = words(fake.slots.dialog);
  assert(
    includes(shown, "Moderator: 1") && includes(shown, "Ada") && !includes(shown, "Bob"),
    `the member list: ${shown}`,
  );
  await fake.click("dialog", "open.100", "discord:1001:2001");
  assert.deepEqual(fake.last("ui.open_profile").person, "100");
  await fake.menu("copy-colour", "1001:3001");
  assert(includes(must(fake.toasts.at(-1)), "Members has no colour"));
  fake.assert_clean();
});

test("a_role_of_another_server_is_found", async () => {
  const fake = await makeFake();
  await fake.change({ colour_format: "rgb", icon_format: "webp", icon_size: "256" });
  await fake.menu("copy-colour", "3009");
  assert.deepEqual(fake.last("clipboard.write").text, "rgb(0, 255, 0)");
  const asked = fake.called_with("servers.details").map((payload) => structuredClone(payload?.server));
  assert.deepEqual(asked, ["1001", "1002"]);
  await fake.menu("details", "3009");
  const shown = words(fake.slots.dialog);
  assert(includes(shown, "Managed") && includes(shown, "In Dogs"), `${shown}`);
  await fake.menu("members", "3009");
  assert(includes(words(fake.slots.dialog), "Open one of this server's channels"), `${words(fake.slots.dialog)}`);
  await fake.menu("view-icon", "nothing-like-it");
  assert(includes(must(fake.toasts.at(-1)), "isn't in any server"));
  fake.assert_clean();
});

test("a_copy_too_late_for_the_click_offers_the_dialog", async () => {
  // Finding the role's server took past the click's few seconds, so the
  // clipboard is refused: the details dialog, whose buttons copy, opens.
  const fake = await new Builder("better-role-context")
    .answer("rooms.selected", () =>
      ok({ id: "discord:1001:2001", name: "general", network: "discord", server: "1001" }),
    )
    .answer("servers.details", (payload) => ok(details(asString(payload?.server) ?? "")))
    .answer("clipboard.write", () => denied("`clipboard.write` needs a recent click"))
    .start();
  await fake.menu("copy-id", "3002");
  assert(!isEmpty(fake.called_with("clipboard.write")));
  const shown = words(fake.slots.dialog);
  assert(includes(shown, "Moderator") && includes(shown, "Copy ID"), `${shown}`);
  assert(
    fake.toasts.every((toast) => !includes(toast, "Copied")),
    `${inspect(fake.toasts)}`,
  );
  fake.assert_clean();
});

test("a_role_names_its_server_and_edit_opens_its_settings", async () => {
  const fake = await makeFake();
  // The menu says 1002 though 1001 is open: only 1002 is read, no hunt.
  await fake.menu("copy-colour", "1002:3009");
  assert.deepEqual(
    fake.called_with("servers.details").map((p) => structuredClone(p.server)),
    ["1002"],
  );
  assert(isEmpty(fake.called_with("servers.list")));
  assert.deepEqual(fake.last("clipboard.write").text, "#00ff00");
  // A role that isn't in the server it names isn't hunted for elsewhere.
  await fake.menu("copy-colour", "1002:3002");
  assert.deepEqual(size(fake.called_with("servers.details")), 1, `1002's roles are kept`);
  assert(includes(must(fake.toasts.at(-1)), "isn't in its server"), `${inspect(fake.toasts)}`);
  // Edit role: straight to the settings, no reading first.
  fake.clear();
  await fake.menu("edit", "1001:3002");
  assert.deepEqual(fake.last("ui.open_role_settings"), { server: "1001", role: "3002" });
  assert(isEmpty(fake.called_with("servers.details")));
  // Once the server's permissions are known, an account without Manage
  // Roles (1002's permissions: 1024) is told, and the dialog has no Edit.
  await fake.menu("details", "1002:3009");
  assert(!includes(words(fake.slots.dialog), "Edit role"));
  fake.clear();
  await fake.menu("edit", "1002:3009");
  assert(isEmpty(fake.called_with("ui.open_role_settings")));
  assert(includes(must(fake.toasts.at(-1)), "Manage Roles"), `${inspect(fake.toasts)}`);
  // Where it may, the dialog's button opens the settings too.
  await fake.menu("details", "1001:3002");
  assert(includes(words(fake.slots.dialog), "Edit role"));
  await fake.click("dialog", "edit", "discord:1001:2001");
  assert.deepEqual(fake.last("ui.open_role_settings"), { server: "1001", role: "3002" });
  // Outside a server there is nothing to open.
  await fake.menu("edit", "3002");
  assert(includes(must(fake.toasts.at(-1)), "from a server's profile"), `${inspect(fake.toasts)}`);
  fake.assert_clean();
});
