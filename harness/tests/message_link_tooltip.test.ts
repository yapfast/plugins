import { Builder, asString, denied, includes, isEmpty, must, ok, pending, size, stringify, test } from "../src/helpers";
import assert from "node:assert/strict";
// Message Link Tooltip in the helper: a link to a held message gets a line
// over it saying what the message says; one from elsewhere says Loading…,
// is fetched, and redraws when it lands.
const G = "111111111111111111";
const C = "222222222222222222";
const M = "333333333333333333";
function room() {
  return `discord:${G}:${C}`;
}

test("a_linked_message_shows_on_hover", async () => {
  const fake = await new Builder("message-link-tooltip")
    .answer("rooms.list", () => ok([{ id: `discord:${G}:${C}`, name: "general", server: G, network: "discord" }]))
    .answer("servers.list", () => ok([{ id: G, name: "Fox Den", muted: false }]))
    .answer("messages.history", () =>
      ok([
        {
          id: `d:${M}`,
          room: `discord:${G}:${C}`,
          body: "the plan\nis ready",
          at: 1_767_225_600_000,
          author: { id: "5", name: "cy", display_name: "Cy" },
          attachments: [{ id: "a", name: "plan.pdf", bytes: 10, media: "discord://a" }],
        },
      ]),
    )
    .start();
  await fake.event("room_selected", room(), null, true, {});
  const url = `https://discord.com/channels/${G}/${C}/${M}`;
  let decoration = await fake.decorate(room(), "d:900", "6", `look: ${url}.`, false);
  assert.deepEqual(
    decoration?.tooltips,
    [{ link: url, text: "[#general] Cy: the plan is ready 📎 plan.pdf" }],
    `${decoration}`,
  );
  assert(isEmpty(fake.called_with("messages.get")), `a held message isn't fetched again`);
  fake.keep_drawings("message-link-tooltip");
  await fake.change({ author: false, attachments: false, time: true, channel: false });
  decoration = await fake.decorate(room(), "d:900", "6", url, false);
  const text = must(asString(decoration?.tooltips?.[0]?.text));
  assert(
    text.endsWith("] the plan is ready") && (text.startsWith("[1 Jan 2026, ") || text.startsWith("[31 Dec 2025, ")),
    `${text}`,
  );
  // On link off: no tooltips at all.
  await fake.change({ on_link: false });
  assert((await fake.decorate(room(), "d:901", "6", url, false)) == null);
  const page = stringify(fake.slots["settings.page"]);
  assert(
    includes(page, '"Tooltips"') && includes(page, '"What a tooltip shows"') && includes(page, "on_link"),
    `${page}`,
  );
  fake.assert_clean();
});

test("a_message_from_elsewhere_loads_then_redraws", async () => {
  const fake = await new Builder("message-link-tooltip")
    .answer("rooms.list", () => ok([]))
    .answer("servers.list", () => ok([{ id: "777777777777777777", name: "Elsewhere", muted: false }]))
    .answer("messages.get", () => pending("later"))
    .start();
  const url = "https://discord.com/channels/777777777777777777/888888888888888888/999999999999999999";
  // The row says Loading… at once; the message is asked for from a timer,
  // never inside the 16 ms a decoration has.
  const first = await fake.decorate("discord:1:2", "d:5", "6", url, false);
  assert.deepEqual(first.tooltips?.[0]?.text, "Loading the linked message…");
  assert(isEmpty(fake.called_with("messages.get")), `nothing asked inside the decoration`);
  assert.deepEqual(fake.last("timers.after"), { interval_ms: 50, tag: "fetch" });
  await fake.decorate("discord:1:2", "d:5", "6", url, false);
  await fake.tick("fetch");
  assert.deepEqual(fake.last("messages.get"), {
    room: "discord:777777777777777777:888888888888888888",
    message: "999999999999999999",
  });
  assert.deepEqual(size(fake.called_with("messages.get")), 1, `asked once`);
  const before = size(fake.called_with("ui.redecorate"));
  await fake.finish(
    "messages.get",
    ok({
      id: "d:999999999999999999",
      room: "discord:777777777777777777:888888888888888888",
      body: "from another server",
      at: 0,
      author: { id: "7", name: "dee" },
    }),
  );
  assert.deepEqual(size(fake.called_with("ui.redecorate")), before + 1);
  const again = await fake.decorate("discord:1:2", "d:5", "6", url, false);
  assert.deepEqual(again.tooltips?.[0]?.text, "[Elsewhere] dee: from another server");
  // One it can't read says so, once.
  const gone = "https://discord.com/channels/@me/123456789012345678/123456789012345679";
  await fake.decorate("discord:1:2", "d:6", "6", gone, false);
  await fake.tick("fetch");
  await fake.finish("messages.get", denied("no access"));
  const refused = await fake.decorate("discord:1:2", "d:6", "6", gone, false);
  assert(must(asString(refused.tooltips?.[0]?.text)).startsWith("Yapfast can't read this message"));
  assert.deepEqual(size(fake.called_with("messages.get")), 2);
  fake.assert_clean();
});
