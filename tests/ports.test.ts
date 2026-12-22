import { civilFromDays, daysFromCivil, parseDiscordTime, timeoutEnd } from "../kit/calendar";
import { ensureOwn } from "../kit/collections";
import { getField, setField, removeField } from "../kit/helpers";
import { expect, test } from "bun:test";
import { encode } from "fast-png";
import { migrate, marker } from "../kit/settings";
import { Host, getStored } from "../kit/host";
import { xxh64 } from "../packages/irc-colors/hash";
import { rgba } from "../packages/petpet/png";
import { unicodeIn } from "../packages/whitelisted-emojis/emoji";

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

test("preserve the colour hash and the complete Unicode emoji sequence", () => {
  expect(xxh64([])).toBe(0xef46db3751d8e999n);
  expect(xxh64(new TextEncoder().encode("!hello!").subarray(1, 6))).toBe(0x26c7827d889f6da3n);
  expect(unicodeIn("ok 👍🏽 and 🇫🇮 and 🐈‍⬛")).toEqual(["👍🏽", "🇫🇮", "🐈‍⬛"]);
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
    const item = getStored(host, "item") as { name: string };
    item.name = "local";
    expect(getStored(host, "item")).toEqual({ name: "saved" });
    expect(calls).toEqual([]);
  } finally {
    if (previous) Object.defineProperty(globalThis, "yapfast", previous);
    else Reflect.deleteProperty(globalThis, "yapfast");
  }
});

test("duplicate role and channel names have distinct selectable labels", async () => {
  const prior = Object.getOwnPropertyDescriptor(globalThis, "yapfast");
  try {
    Object.assign(globalThis, { yapfast: { register() {} } });
    const { labels } = await import("../packages/in-role/main");
    const { Role } = await import("../packages/in-role/roles");
    const { uniqueLabels, Named } = await import("../packages/url-highlighter/main");
    const team = (id: string) => Object.assign(new Role(), { id, name: "Team" });
    expect(
      labels([
        [team("1"), 1],
        [team("2"), 1],
      ]),
    ).toEqual(["Team · 1", "Team (2) · 1"]);
    const rooms: [string, InstanceType<typeof Named>][] = ["1", "2", "3"].map((id) => [
      "#general",
      Object.assign(new Named(), { id, name: "general" }),
    ]);
    uniqueLabels(rooms);
    expect(rooms.map((row) => row[0])).toEqual(["#general", "#general (2)", "#general (3)"]);
  } finally {
    if (prior) Object.defineProperty(globalThis, "yapfast", prior);
    else Reflect.deleteProperty(globalThis, "yapfast");
  }
});

test("migration retries a pending read and keeps a value saved in the meantime", () => {
  const prior = Object.getOwnPropertyDescriptor(globalThis, "yapfast");
  const values = new Map<string, unknown>([["legacy", "old"]]);
  try {
    Object.defineProperty(globalThis, "yapfast", {
      configurable: true,
      value: {
        call(method: string, { key }: { key: string }) {
          if (method !== "storage.get") throw new Error(method);
          if (key === "current" && !values.has(key)) return { pending: { tag: "1" } };
          return { ok: values.get(key) ?? null };
        },
        post(method: string, { key, value }: { key: string; value: unknown }) {
          if (method !== "storage.set") throw new Error(method);
          values.set(key, value);
        },
      },
    });
    const attempt = () => migrate(new Host(), "legacy", "current", (value) => value);
    expect(attempt()).toBe("Later");
    expect(values.has(marker("legacy", "current"))).toBeFalse();
    values.set("current", "new");
    expect(attempt()).toBe("Kept");
    expect(values.get("current")).toBe("new");
    expect(attempt()).toBe("Nothing");
  } finally {
    if (prior) Object.defineProperty(globalThis, "yapfast", prior);
    else Reflect.deleteProperty(globalThis, "yapfast");
  }
});

test("calendar dates preserve early years, leap days and the viewer's midnight", () => {
  expect(civilFromDays(-1)).toEqual([1969, 12, 31]);
  expect(civilFromDays(daysFromCivil(42, 1, 1))).toEqual([42, 1, 1]);
  expect(civilFromDays(daysFromCivil(2000, 3, 1) - 1)).toEqual([2000, 2, 29]);
  expect(civilFromDays(daysFromCivil(1900, 3, 1) - 1)).toEqual([1900, 2, 28]);
  expect(parseDiscordTime("1970-01-01T01:00:00.123400+01:00")).toBe(123);
  const now = Date.UTC(2024, 1, 28, 22, 45);
  expect(timeoutEnd(now + 30 * 60_000, now, 60)).toBe("29 Feb 00:15");
  expect(timeoutEnd(now + 30 * 60_000, now, 0)).toBe("23:15");
});

test("stored keys never read or replace inherited properties", () => {
  const data: Record<string, string[]> = JSON.parse("{}");
  expect(getField(data, "constructor")).toBeUndefined();
  ensureOwn(data, "__proto__", (): string[] => []).push("saved");
  expect(Object.getPrototypeOf(data)).toBe(Object.prototype);
  expect(setField(data, "__proto__", ["new"])).toEqual(["saved"]);
  expect(removeField(data, "__proto__")).toEqual(["new"]);
  expect(Object.hasOwn(data, "__proto__")).toBeFalse();
});
