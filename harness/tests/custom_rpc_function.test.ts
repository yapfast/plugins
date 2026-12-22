import {
  Builder,
  asArray,
  asNumber,
  asObject,
  asString,
  includes,
  isEmpty,
  ok,
  size as sizeOf,
  test,
} from "../src/helpers";
import assert from "node:assert/strict";
// Custom RPC: what reaches `activity.set` must be something the real host accepts, or the
// person's activity silently never shows ("Couldn't show your activity"). The rules below
// are the host's `ActivitySet::problems` (yapfast-plugin-api/src/account.rs).
function host_problem(set) {
  const known = [
    "kind",
    "name",
    "details",
    "state",
    "start_ms",
    "end_ms",
    "application_id",
    "large_image",
    "large_text",
    "small_image",
    "small_text",
    "buttons",
    "url",
    "party",
  ];
  for (const key of Object.keys(asObject(set))) {
    if (!includes(known, asString(key))) {
      return `unknown field ${key}`;
    }
  }
  const kind = asString(set.kind) ?? "playing";
  const url = asString(set.url);
  const streams = (u) =>
    ["https://twitch.tv/", "https://www.twitch.tv/", "https://youtube.com/", "https://www.youtube.com/"].some((s) =>
      u.startsWith(s),
    );
  if (kind === "streaming" && !url) return "streaming needs url";
  if (kind === "streaming" && !streams(url)) return "streaming url must be Twitch or YouTube";
  if (url != null && kind !== "streaming") return "url is for streaming";
  {
    const party = set.party;
    if (party != null) {
      const size = asArray(party.size) ?? [];
      const [now, most] = [asNumber(size[0]), asNumber(size[1])];
      if (now == null || most == null || now > most || most === 0) {
        return "party size";
      }
    }
  }
  const matchedValue = asString(set.name);
  if (matchedValue == null || isEmpty(matchedValue.trim()) || Array.from(matchedValue).length > 128) {
    return "name";
  }
  {
    const id = asString(set.application_id);
    if (id != null && !(sizeOf(id) <= 20 && !isEmpty(id) && /^[0-9]+$/.test(id))) {
      return "application_id is a number";
    }
  }
  if ((set.large_image != null || set.small_image != null) && set.application_id == null) {
    return "pictures need an application_id";
  }
  for (const image of [set.large_image, set.small_image]) {
    {
      if (asString(image) != null && (sizeOf(image) > 2048 || image.startsWith("http://"))) {
        return "picture must be https or an asset key";
      }
    }
  }
  {
    const buttons = asArray(set.buttons);
    if (buttons != null) {
      if (sizeOf(buttons) > 2) {
        return "two buttons at most";
      }
      for (const b of buttons) {
        const matchedValue2 = asString(b.label);
        if (
          matchedValue2 == null ||
          isEmpty(matchedValue2.trim()) ||
          !(asString(b.url) ?? "").startsWith("https://")
        ) {
          return "a button opens an https address";
        }
      }
    }
  }
  {
    const [s, e] = [asNumber(set.start_ms), asNumber(set.end_ms)];
    if (s != null && e != null && e < s) {
      return "end before start";
    }
  }
  return null;
}

async function sent(settings) {
  let builder = new Builder("custom-rpc").setting("name", "Roblox Studio");
  for (const [key, value] of settings) {
    builder = builder.setting(key, value);
  }
  const fake = await builder.start();
  return await fake.finish("activity.set", ok(true));
}

test("the_plain_activity_is_accepted_by_the_host", async () => {
  const set = await sent([
    ["details", "Building"],
    ["state", "Pets"],
    ["timer", "custom"],
    ["start", 1_700_000_000],
    ["end", 1_700_003_600],
    ["button1", "Play"],
    ["url1", "https://roblox.com"],
  ]);
  assert.deepEqual(host_problem(set), null, `${set}`);
  assert.deepEqual(set.start_ms, 1_700_000_000_000);
});

test("pictures_without_an_application_id_do_not_sink_the_whole_activity", async () => {
  let set = await sent([
    ["large_image", "https://i.imgur.com/x.png"],
    ["small_image", "mykey"],
  ]);
  assert.deepEqual(
    host_problem(set),
    null,
    `host refuses pictures with no application id; the rest must still show: ${set}`,
  );
  set = await sent([
    ["app_id", "1100000000000000009"],
    ["large_image", "https://i.imgur.com/x.png"],
  ]);
  assert.deepEqual(host_problem(set), null, `${set}`);
  assert.deepEqual(set.large_image, "https://i.imgur.com/x.png");
  assert.deepEqual(set.application_id, "1100000000000000009");
});

test("http_pictures_and_http_buttons_do_not_sink_the_activity", async () => {
  const set = await sent([
    ["app_id", "1100000000000000009"],
    ["large_image", "http://insecure.example/x.png"],
    ["button1", "Site"],
    ["url1", "http://insecure.example"],
  ]);
  assert.deepEqual(host_problem(set), null, `${set}`);
});

test("a_streaming_activity_needs_a_twitch_or_youtube_address_else_it_is_playing", async () => {
  let set = await sent([
    ["kind", "streaming"],
    ["stream_url", "https://twitch.tv/someone"],
  ]);
  assert.deepEqual([host_problem(set), asString(set.kind)], [null, "streaming"]);
  set = await sent([
    ["kind", "streaming"],
    ["stream_url", "https://example.com/live"],
  ]);
  assert.deepEqual(host_problem(set), null, `${set}`);
  set = await sent([
    ["kind", "streaming"],
    ["stream_url", "https://m.twitch.tv/someone"],
  ]);
  assert.deepEqual(host_problem(set), null, `${set}`);
});

test("a_bad_application_id_or_a_backwards_time_is_dropped_not_sent", async () => {
  let set = await sent([["app_id", "not-a-number"]]);
  assert.deepEqual(host_problem(set), null, `${set}`);
  set = await sent([
    ["timer", "custom"],
    ["start", 2000],
    ["end", 1000],
  ]);
  assert.deepEqual(host_problem(set), null, `${set}`);
});

test("the_switch_and_the_command_clear_and_set", async () => {
  const fake = await new Builder("custom-rpc").setting("name", "Clock").start();
  await fake.finish("activity.set", ok(true));
  await fake.change({ on: false });
  assert.deepEqual(sizeOf(fake.waiting("activity.clear")), 1);
  await fake.change({ on: true });
  assert.deepEqual(sizeOf(fake.waiting("activity.set")), 1);
});
