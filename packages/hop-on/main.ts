import { post, register, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  Pattern,
  as_array as asArray,
  as_str as asString,
  has as hasField,
  is_ok_and as isOkAnd,
  map as mapValue,
  message as getMessage,
  split as splitText,
  split_once as splitOnce,
  trim_start_matches as trimStartMatches,
} from "../../kit/helpers";
import { Host } from "../../kit/host";
import { person_id as personId } from "../../kit/text";
import * as ui from "../../kit/ui";

/** Whether `body` matches the pattern, ignoring case; a pattern that doesn't compile matches nothing. */
export function matches(pattern: string, body: string) {
  if (pattern.trim().length === 0) return false;
  return isOkAnd(
    new Pattern(pattern).caseInsensitive(true).build(),
    (re: { isMatch(text: string): boolean }) => re.isMatch(body),
  );
}

export function readable(raw: string) {
  return raw.replace(/<([^<>\s]{1,79})>/g, (markup, inner: string) => {
    if (inner.startsWith("@&")) return "@role";
    if (inner.startsWith("@")) return "@user";
    if (inner.startsWith("#")) return "#channel";
    if (inner.startsWith("t:")) return "a date";
    const name = /^a?:([^:]+)/.exec(inner)?.[1];
    return name ? ":" + name + ":" : markup;
  });
}

export function opens(url: string) {
  const nextUrl = url.trim();
  if (nextUrl.toLowerCase().includes("fortnite")) return "Fortnite";
  const parts = splitOnce(nextUrl, ":");
  if (parts == null) return "a link";
  const [scheme, rest] = parts;
  const mode = scheme.toLowerCase();
  if (mode === "com.epicgames.launcher") return "the Epic Games Launcher";
  if (mode === "steam") return "Steam";
  if (mode === "roblox") return "Roblox";
  if (mode === "spotify") return "Spotify";
  if (mode === "discord") return "Discord";
  if (mode === "minecraft") return "Minecraft";
  if (mode === "battlenet") return "Battle.net";
  if (mode === "origin2") return "the EA app";
  if (mode === "uplay") return "Ubisoft Connect";
  return (splitText(trimStartMatches(rest, "/"), ["/", "?", "#"]).next() || undefined) ?? "a link";
}

const host = new Host();
let room = "";
/** The people blocked on Discord, by their bare id: the original skips them. */
let blocked: string[] = [];
/** Reads who is blocked (`people.blocked`), as Quick Reply does. */
function refresh() {
  const reply = host.ask("people.blocked", {}, "blocked");
  if (reply != null && hasField(reply, "ok")) {
    const list = reply.ok;
    keep(list);
  }
}

function keep(list: unknown) {
  blocked = [
    ...new Set(
      (asArray(list) ?? [])
        .map((one) => mapValue(asString(one?.id), (id) => personId(id)))
        .filter((value) => value != null),
    ),
  ];
}
/** The open conversation: the last one selected (a plugin that starts with one open hears of it first, with `start: true`). */

function handleResults(ctx: Batch) {
  for (const [tag, answer] of host.absorb(ctx).replies) {
    if (tag === "blocked" && answer !== "unsupported" && "ok" in answer) keep(answer.ok);
  }
}

function handleEvent(event: Event) {
  if (event?.kind === "room_selected") {
    room = event.room ?? "";
  } else if (event?.kind === "message_create") {
    if (event.room !== room || (event.own && !host.boolean("own"))) return;
    const message = getMessage(event);
    if (message == null) return;
    if (matches(host.string("regex"), message.body)) {
      refresh();
      if (!message.author.own && blocked.includes(personId(message.author.id))) return;
      const who = message.author.display_name ?? message.author.name;
      const url = host.string("url");
      ui.set_slot(
        "toast",
        ui.tree([
          ui.row([
            ui.list_row(
              "",
              ui.clip(`${who}: ${readable(message.body.trim())}`, 80),
              `Opens ${opens(url)}`,
              false,
              [ui.small(ui.primary("hop", "Open"))],
            ),
          ]),
        ]),
      );
    }
  }
}

register({
  activate() {
    host.load(manifest);
    refresh();
  },
  input(input: Input) {
    if (input.kind === "widget") {
      const id = input.id;
      if (id === "hop") {
        const url = host.string("url");
        if (url.trim().length !== 0) {
          post("open.url", {
            url: url.trim(),
          });
        }
        ui.clear_slot("toast");
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
