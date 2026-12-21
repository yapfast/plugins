import { register, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, post } from "../../kit/host";
import { person_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

/** Whether `body` matches the pattern, ignoring case; a pattern that doesn't compile matches nothing. */
export function matches(pattern: string, body: string) {
  if (pattern.trim().length === 0) return false;
  return h.is_ok_and(
    new h.Pattern(pattern).caseInsensitive(true).build(),
    (re: { isMatch(text: string): boolean }) => re.isMatch(body),
  );
}

export function readable(raw: string) {
  let out = "";
  let rest = raw;
  let entry;
  let at;
  while (((entry = h.find(rest, "<")), entry != null) && ((at = entry), true)) {
    out += rest.slice(0, at);
    const tail = rest.slice(at);
    const findResult = h.find(tail, ">");
    if (findResult == null) break;
    const end = findResult;
    const inner = tail.slice(1, end);
    let word;
    if (inner.startsWith("@&")) {
      word = "@role";
    } else if (inner.startsWith("@")) {
      word = "@user";
    } else if (inner.startsWith("#")) {
      word = "#channel";
    } else {
      const emoji = h.otherwise(h.strip_prefix(inner, "a:"), () => h.strip_prefix(inner, ":"));
      if (emoji != null) {
        word = h.map(
          h.filter(h.split(emoji, ":").next(), (name) => !h.is_empty(name)),
          (name) => `:${name}:`,
        );
      } else if (inner.startsWith("t:")) {
        word = "a date";
      } else {
        word = undefined;
      }
    }
    const nextWord = word;
    if (nextWord != null && inner.length < 80 && !h.contains(inner, h.is_whitespace)) {
      out += nextWord;
      rest = tail.slice(end + 1);
    } else {
      out += "<";
      rest = tail.slice(1);
    }
  }
  out += rest;
  return out;
}

export function opens(url: string) {
  const nextUrl = url.trim();
  if (h.contains(nextUrl.toLowerCase(), "fortnite")) return "Fortnite";
  const splitOnceResult = h.split_once(nextUrl, ":");
  if (splitOnceResult == null) return "a link";
  const [scheme, rest] = splitOnceResult;
  const asStrResult = h.as_str(scheme.toLowerCase());
  if (asStrResult === "com.epicgames.launcher") return "the Epic Games Launcher";
  if (asStrResult === "steam") return "Steam";
  if (asStrResult === "roblox") return "Roblox";
  if (asStrResult === "spotify") return "Spotify";
  if (asStrResult === "discord") return "Discord";
  if (asStrResult === "minecraft") return "Minecraft";
  if (asStrResult === "battlenet") return "Battle.net";
  if (asStrResult === "origin2") return "the EA app";
  if (asStrResult === "uplay") return "Ubisoft Connect";
  return (
    h.filter(h.split(h.trim_start_matches(rest, "/"), ["/", "?", "#"]).next(), (host) => !h.is_empty(host)) ??
    "a link"
  );
}

export class HopOn {
  host = new Host();
  room = "";

  /** The people blocked on Discord, by their bare id: the original skips them. */
  blocked: string[] = [];

  /** Reads who is blocked (`people.blocked`), as Quick Reply does. */
  refresh() {
    const askResult = this.host.ask("people.blocked", {}, "blocked");
    if (askResult != null && h.has(askResult, "ok")) {
      const list = askResult.ok;
      this.keep(list);
    }
  }

  keep(list: any) {
    this.blocked = h.unique(
      h.filter_map(h.iter(h.as_array(list)), (one) => h.map(h.as_str(one?.id), (id) => person_id(id))),
    );
  }

  /** The open conversation: the last one selected (a plugin that starts with one open hears of it first, with `start: true`). */
  openRoom() {}
  activate() {
    this.host.load(manifest);
    this.refresh();
  }

  handleResults(ctx: Batch) {
    for (const item of this.host.absorb(ctx).replies) {
      const [tag, answer] = item;
      const entry = [tag === "blocked", answer] as const;
      if (entry[0] === true && h.has(entry[1], "ok")) {
        const list = entry[1].ok;
        this.keep(list);
      }
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
    } else if (event?.kind === "message_create") {
      this.openRoom();
      if (!h.equal(event.room, this.room) || (event.own && !this.host.boolean("own"))) return;
      const messageResult = h.message(event);
      if (messageResult == null) return;
      const message = messageResult;
      if (matches(this.host.string("regex"), message.body)) {
        this.refresh();
        if (!message.author.own && h.contains(this.blocked, person_id(message.author.id))) return;
        const who = h.clone(message.author.display_name) ?? h.clone(message.author.name);
        const url = this.host.string("url");
        uiLib.set_slot(
          "toast",
          uiLib.tree([
            uiLib.row([
              uiLib.list_row(
                "",
                uiLib.clip(`${who}: ${readable(message.body.trim())}`, 80),
                `Opens ${opens(url)}`,
                false,
                [uiLib.small(uiLib.primary("hop", "Open"))],
              ),
            ]),
          ]),
        );
      }
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const id = input.id;
      if (id === "hop") {
        const url = this.host.string("url");
        if (url.trim().length !== 0) {
          post("open.url", {
            url: url.trim(),
          });
        }
        uiLib.clear_slot("toast");
      }
    }
  }
}

const plugin = new HopOn();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
