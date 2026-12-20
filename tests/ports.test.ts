import { expect, test } from "bun:test";
import { encode } from "fast-png";
import { Host } from "../kit/host";
import { bytesArray, failed, from_utf8, from_utf8_lossy } from "../kit/helpers";
import { xxh64 } from "../packages/irc-colors/hash";
import { rgba } from "../packages/petpet/png";
import { unicode_in } from "../packages/whitelisted-emojis/emoji";

test("the incremental PNG reader preserves every channel across chunk and row boundaries", () => {
  const width = 409,
    height = 312;
  const data = Uint8Array.from({ length: width * height * 4 }, (_, i) => (i * 31) ^ (i >> 3) ^ (i >> 10));
  const png = encode({ width, height, channels: 4, data });
  const decoder = rgba(png);
  let step = decoder.next();
  expect(step.done).toBeFalse();
  while (!step.done) step = decoder.next();
  expect(step.value).toEqual({ width, height, data });
  expect(() => [...rgba(png.slice(0, -12))]).toThrow();
});

test("strict and preview decoding handle invalid UTF-8 separately", () => {
  for (const data of [[0x80], [0xed, 0xa0, 0x80], [0xff], [0xe2, 0x82], [0xc0, 0xaf]]) {
    expect(failed(from_utf8(data))).toBeTrue();
    expect(from_utf8_lossy(data)).toBe(new TextDecoder().decode(Uint8Array.from(data)));
  }
});

test("preserve the colour hash and the complete Unicode emoji sequence", () => {
  expect(xxh64([])).toBe(0xef46db3751d8e999n);
  expect(xxh64(bytesArray("hello"))).toBe(0x26c7827d889f6da3n);
  expect(unicode_in("ok 👍🏽 and 🇫🇮 and 🐈‍⬛")).toEqual(["👍🏽", "🇫🇮", "🐈‍⬛"]);
});

test("settings changes and pending calls are independent, and storage reads are snapshots", () => {
  const calls: unknown[] = [];
  const previous = Object.getOwnPropertyDescriptor(globalThis, "yapfast");
  Object.defineProperty(globalThis, "yapfast", {
    configurable: true,
    value: {
      call(method: string) {
        switch (method) {
          case "settings.on_change":
            return { pending: { tag: "11" } };
          case "settings.get":
            return { ok: null };
          case "storage.get":
            return { ok: { name: "saved" } };
          default:
            return { pending: { tag: "12" } };
        }
      },
      post(method: string, body: unknown) {
        calls.push([method, body]);
      },
    },
  });
  try {
    const host = new Host();
    host.load({ settings: [{ key: "secret", type: "string", default: "" }] });
    expect(host.string("secret")).toBe("");
    expect(host.ask("people.get", { person: "1" }, "person")).toBeUndefined();
    const reply = host.absorb({
      events: [],
      results: [
        { call: 11, answer: { ok: { changed: { secret: "test-only" } } } },
        { call: 12, answer: { denied: { reason: "unavailable" } } },
      ],
    });
    expect(reply.settings).toEqual(["secret"]);
    expect(reply.replies).toEqual([["person", { denied: { reason: "unavailable" } }]]);
    expect(host.string("secret")).toBe("test-only");
    const item = host.get("item") as { name: string };
    item.name = "local";
    expect(host.get("item")).toEqual({ name: "saved" });
    expect(calls).toEqual([]);
  } finally {
    if (previous) Object.defineProperty(globalThis, "yapfast", previous);
    else Reflect.deleteProperty(globalThis, "yapfast");
  }
});

test("duplicate role and channel names have distinct selectable labels", async () => {
  const prior = globalThis.yapfast;
  try {
    Object.assign(globalThis, { yapfast: { register() {} } });
    const { labels } = await import("../packages/in-role/main.js");
    const { unique_labels } = await import("../packages/url-highlighter/main.js");
    expect(labels([[{ name: "Team" }, 1], [{ name: "Team" }, 1]])).toEqual(["Team · 1", "Team (2) · 1"]);
    const rooms = [["#general", "1"], ["#general", "2"], ["#general", "3"]];
    unique_labels(rooms);
    expect(rooms.map(row => row[0])).toEqual(["#general", "#general (2)", "#general (3)"]);
  } finally {
    Object.assign(globalThis, { yapfast: prior });
  }
});
