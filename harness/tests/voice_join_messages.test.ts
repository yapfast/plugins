import { Builder, includes, isEmpty, must, ok, size, test, words } from "../src/helpers";
import assert from "node:assert/strict";
// Voice Join Messages in the helper: each look at the sidebar's voice
// channels is compared with the last, and a friend joining says so in a
// toast that opens the channel; the page's pickers fill its lists.
function lounge(people) {
  return {
    id: "discord:1:9",
    name: "Lounge",
    network: "discord",
    server: "1",
    dm: false,
    voice: people.map(([id, name, own]) => ({
      id: id,
      name: name,
      own: own,
      muted: false,
      deafened: false,
      speaking: false,
      streaming: false,
      video: false,
    })),
  };
}

function fake_with(rooms) {
  const seen = rooms;
  return new Builder("voice-join-messages")
    .answer("rooms.list", () => ok(structuredClone(seen.value)))
    .answer("people.friends", () =>
      ok([
        { id: "11", name: "Ada", username: "ada", avatar: "" },
        { id: "13", name: "Cy", username: "cy", avatar: "" },
      ]),
    )
    .answer("people.blocked", () => ok([]))
    .answer("servers.list", () => ok([{ id: "1", name: "Book Club", muted: false, muted_channels: [] }]));
}

test("a_friend_joining_is_told", async () => {
  const rooms = { value: [lounge([["12", "Bo", false]])] };
  const fake = await fake_with(rooms).setting("leave", true).start();
  assert(isEmpty(fake.toasts), `who is in voice already isn't news`);
  assert.deepEqual(fake.last("timers.every").interval_ms, 5000);
  rooms.value = [
    lounge([
      ["12", "Bo", false],
      ["11", "Ada", false],
      ["14", "Stranger", false],
    ]),
  ];
  await fake.tick("look");
  assert.deepEqual(fake.toasts, ["Ada joined Lounge with Bo and Stranger"], `only the friend`);
  const toast = fake.last("ui.toast");
  assert.deepEqual(toast.room, "discord:1:9", `a click opens the channel`);
  rooms.value = [
    lounge([
      ["12", "Bo", false],
      ["10", "Me", true],
    ]),
  ];
  await fake.tick("look");
  assert.deepEqual(size(fake.toasts), 1, `Ada left the channel you're in, which you see yourself`);
  rooms.value = [lounge([["12", "Bo", false]])];
  await fake.tick("look");
  rooms.value = [
    lounge([
      ["12", "Bo", false],
      ["13", "Cy", false],
    ]),
  ];
  await fake.tick("look");
  assert.deepEqual(must(fake.toasts.at(-1)), "Cy joined Lounge with Bo");
  fake.assert_clean();
});

test("lists_and_places_filter", async () => {
  const rooms = { value: [] as ReturnType<typeof lounge>[] };
  const fake = await fake_with(rooms)
    .setting("who", "everyone")
    .setting("members", false)
    .setting("notify", true)
    .setting("sound", true)
    .start();
  await fake.click("settings.page", "#opened", "");
  const page = words(fake.slots["settings.page"]);
  assert(includes(page, "Allowed friends") && includes(page, "Book Club"), `${page}`);
  for (const caption of ["Whose joins and where", "Messages", "How you're told"]) {
    assert(includes(page, caption), `${caption}: ${page}`);
  }
  await fake.set_widget("settings.page", "pick.never", "Cy", "");
  await fake.click("settings.page", "add.never", "");
  assert.deepEqual(fake.storage.never, [{ id: "13", name: "Cy" }]);
  rooms.value = [
    lounge([
      ["13", "Cy", false],
      ["14", "Stranger", false],
    ]),
  ];
  await fake.tick("look");
  assert.deepEqual(fake.toasts, ["Stranger joined Lounge"], `everyone, except who is never told`);
  assert.deepEqual(fake.last("notify.send").room, "discord:1:9");
  assert.deepEqual(fake.last("audio.play").asset, "join");
  // Its page with a friend left out, and the toast, for the screenshots.
  fake.keep_drawings("voice-join-messages");
  await fake.set_widget("settings.page", "pick.servers", "Book Club", "");
  await fake.click("settings.page", "add.servers", "");
  rooms.value = [
    lounge([
      ["13", "Cy", false],
      ["14", "Stranger", false],
      ["15", "Dee", false],
    ]),
  ];
  await fake.tick("look");
  assert.deepEqual(size(fake.toasts), 1, `a server left out says nothing`);
  await fake.click("settings.page", "remove.servers.0", "");
  assert.deepEqual(fake.storage.servers, []);
  fake.assert_clean();
});
