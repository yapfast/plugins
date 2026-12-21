import { type InviteView, post, register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  all,
  and_then as andThen,
  as_str as asString,
  bytes,
  contains,
  get as getField,
  hydrate,
  insert,
  is_ascii_alphanumeric as isAsciiAlphanumeric,
  is_empty as isEmpty,
  is_whitespace as isWhitespace,
  items,
  remove,
  retain,
  split as splitText,
  strip_prefix as stripPrefix,
  truncate,
  values_mut as valuesMut,
} from "../../kit/helpers";
import { Host, integerSetting } from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import { answer as inviteAnswer, lookup, open } from "../../kit/invite";
import { Request } from "../../kit/request";
import * as ui from "../../kit/ui";
export const MESSAGE_CARDS = 10;
export const BUDGET = 60;
export const RETRY_MS = 60_000;
export const KEPT = 600;
export const INVALID_WORDS = "invalid or has expired";

/** The invite codes in a message's text: each once, in order, as a link that ends at a space or at the brackets and quotes Markdown puts round it. */
export function messageCodes(content: string) {
  const codes: string[] = [];
  if (!content.includes("discord")) return codes;
  const ends = (c: string) => isWhitespace(c) || "<>()[]\"'`|*,!".includes(c);
  for (const word of items(splitText(content, ends))) {
    const code = linkCode(word);
    if (code != null) {
      if (!contains(codes, code)) {
        codes.push(code);
      }
    }
    if (codes.length >= MESSAGE_CARDS) break;
  }
  return codes;
}
export const INVITE_HOSTS = [
  "discord.com",
  "discordapp.com",
  "canary.discord.com",
  "ptb.discord.com",
  "canary.discordapp.com",
];

/** The code of one link: `discord.gg/x`, or `/invite/x` on discord.com and discordapp.com (also canary./ptb.), over http or https, with or without `www.`; a query or `#` is left off (the PR's `link_code`). */
export function linkCode(link: string) {
  const match = /^https?:\/\/(?:www\.)?([^/]+)\/([^?#]*)/.exec(link);
  if (!match) return;
  const host = match[1].toLowerCase();
  let path = match[2];
  if (host !== "discord.gg") {
    if (!INVITE_HOSTS.includes(host) || !path.startsWith("invite/")) return;
    path = path.slice(7);
  }
  const code = path.replace(/[/.]$/, "");
  if (valid(code)) return code;
}

/** Discord's invite codes and vanity codes: letters, digits and `-`, 1 to 64. */
export function valid(code: string) {
  return (
    code.length !== 0 &&
    code.length <= 64 &&
    all(bytes(code), (byte) => isAsciiAlphanumeric(byte) || byte === "-".charCodeAt(0))
  );
}

/** Words with the counts, as the card's second line: `1,234 Online · 56,789 Members`. */
type CardState = "Looking" | "Invalid" | { variant: "Server"; data: InviteView };

export function countsLine(invite: InviteView, online: boolean, members: boolean) {
  const parts = [];
  if (online && invite.online != null) parts.push(`${grouped(invite.online)} Online`);
  if (members && invite.members != null)
    parts.push(`${grouped(invite.members)} ${invite.members === 1 ? "Member" : "Members"}`);
  return parts.join(" \u{b7} ");
}

/** A number with its thousands separated by commas, as Discord writes counts. */
export function grouped(count: number) {
  return String(count).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** How many rows and cells a part of a tree takes. */
export function nodes(value: unknown): number {
  if (!value || typeof value !== "object") return 0;
  if (Array.isArray(value)) return value.reduce<number>((sum, child) => sum + nodes(child), 0);
  const own = Number("kind" in value || "cells" in value);
  return own + ("cells" in value ? nodes(value.cells) : 0) + ("rows" in value ? nodes(value.rows) : 0);
}

/** One card, as Yapfast draws an embed: the line saying why it's there, the server's icon, name and counts, and the buttons at the row's end. */
export function card(
  code: string,
  state: CardState,
  own: boolean,
  sender: string,
  look: Look,
  copied: boolean,
) {
  const header = (sent: string, got: string) => ui.muted(own ? sent : got);
  const cells = [];
  if (state === "Looking") {
    if (look.header) {
      cells.push(ui.muted("Resolving invite"));
    }
    cells.push(ui.spinner("Looking up the invite\u{2026}"));
  } else if (state === "Invalid") {
    if (look.header) {
      cells.push(header("You sent an invite, but", "You received an invite, but"));
    }
    cells.push(ui.toned(ui.heading("Invalid Invite"), "danger"));
    cells.push(ui.muted(invalidDetail(own, sender)));
  } else if (state?.variant === "Server") {
    const invite = state.data;
    if (look.header) {
      cells.push(header("You sent an invite to join a server", "You've been invited to join a server"));
    }
    const buttons = [];
    if (look.copy) {
      buttons.push(
        ui.icon_button(`copy.${code}`, copied ? "check" : "copy", copied ? "Copied" : "Copy link"),
      );
    }
    const label = invite.member ? "Joined" : "Join";
    let join = ui.button_kind(`join.${code}`, label, invite.member ? "secondary" : "primary");
    if (invite.member) {
      join = ui.tip(join, "Open the server");
    }
    buttons.push(join);
    const row = ui.list_row(
      invite.icon ?? "",
      invite.name,
      countsLine(invite, look.online, look.members),
      false,
      buttons,
    );
    row.width = 50;
    cells.push(row);
  }
  return ui.embed("", cells);
}

/** The invalid card's detail line: who to ask for a new invite. */
export function invalidDetail(own: boolean, sender: string) {
  if (own) return "Try sending a new invite";
  if (sender.length === 0) return "Ask the sender for a new invite";
  return `Ask ${sender} for a new invite`;
}

/** The drawing for a message's invites, or none while none has anything to show. */
export function drawing(cards: ReturnType<typeof card>[]) {
  const rows = [];
  let used = 0;
  for (const nextCard of cards) {
    const cost = nodes(nextCard);
    if (used + cost > BUDGET) break;
    used += cost;
    rows.push(nextCard);
  }
  return !isEmpty(rows) ? ui.tree(rows) : undefined;
}

export type Look = {
  header: boolean;
  online: boolean;
  members: boolean;
  copy: boolean;
};

const host = new Host();
const currentCards: Record<string, CardState> = Object.create(null);
/** Oldest first, for the memory cap. */
const order: string[] = [];
/** Invites that couldn't be looked up (Discord out of reach): drawn as nothing, and asked again after [`RETRY_MS`]. */
let currentFailed: string[] = [];
/** The code whose Copy link was just pressed. */
let currentCopied: string | undefined;

function withLook() {
  return {
    header: host.boolean("show_header"),
    online: host.boolean("show_online"),
    members: host.boolean("show_members"),
    copy: host.boolean("copy_button"),
  };
}

function remember(code: string, nextCard: CardState) {
  if (insert(currentCards, code, nextCard) == null) {
    order.push(code);
    if (order.length > KEPT) {
      const oldest = remove(order, 0);
      remove(currentCards, oldest);
    }
  }
}

function forget(code: string) {
  remove(currentCards, code);
  retain(order, (kept) => kept !== code);
}
/** A lookup's answer: the card, Discord's invalid one, or nothing kept when Discord was out of reach. */
function lookedUp(code: string, answer: Answer) {
  if (answer !== "unsupported" && "error" in answer && answer.error.message.includes(INVALID_WORDS)) {
    remember(code, "Invalid");
  } else {
    const invite = inviteAnswer(answer);
    if (invite != null) {
      remember(code, {
        variant: "Server",
        data: invite,
      });
    } else {
      forget(code);
      if (currentFailed.length === 0) {
        post("timers.after", {
          interval_ms: RETRY_MS,
          tag: "retry",
        });
      }
      if (!currentFailed.some((failed) => failed === code)) {
        currentFailed.push(code);
      }
    }
  }
  redecorate();
}

function page() {
  const form = (keys: string[]) => ui.row([ui.settings_form(keys)]);
  const rows = ui.group("Cards", [form(["max_cards", "invalid_card", "own_messages"])]);
  rows.push(
    ...ui.group("What a card shows", [form(["show_header", "show_online", "show_members", "copy_button"])]),
  );
  ui.set_slot("settings.page", ui.tree(rows));
}

function ask(code: string) {
  remember(code, "Looking");
  const answer = lookup(code).ask(host, `invite:${code}`);
  if (answer != null) {
    lookedUp(code, answer);
  }
}

function decorate(request: DecorateRequest) {
  const text = request.body_raw.length === 0 ? request.body : request.body_raw;
  if (text.length === 0 || (request.own && !host.boolean("own_messages"))) return;
  const max = Math.trunc(Math.min(Math.trunc(MESSAGE_CARDS), Math.max(1, integerSetting(host, "max_cards"))));
  const codes = messageCodes(text);
  truncate(codes, max);
  const [look, invalid] = [withLook(), host.boolean("invalid_card")];
  const cards = [];
  for (const code of codes) {
    if (currentFailed.includes(code)) continue;
    if (!Object.hasOwn(currentCards, code)) {
      ask(code);
    }
    const state = currentCards[code];
    if (state != null && (state !== "Invalid" || invalid)) {
      const copied = currentCopied === code;
      cards.push(card(code, state, request.own, request.author_name, look, copied));
    }
  }
  return andThen(drawing(cards), (tree) => Decoration.card(tree).intoAnswer());
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  if (answers.touched()) {
    page();
    redecorate();
  }
  for (const [tag, answer] of answers.replies) {
    const code = stripPrefix(tag, "invite:");
    if (code != null) {
      lookedUp(code, answer);
    }
  }
}

function handleEvent(event: Event) {
  const kind = event.kind;
  if (kind !== "server_join" && kind !== "server_remove") return;
  const server = asString(getField(event.payload, "server")) ?? "";
  let changed = false;
  for (const nextCard of items(valuesMut(currentCards))) {
    if (nextCard?.variant === "Server") {
      const invite = nextCard.data;
      if (invite.server === server) {
        invite.member = kind === "server_join";
        changed = true;
      }
    }
  }
  if (changed) {
    redecorate();
  }
}

function handleTimer(tag: string) {
  if (tag === "uncopy" && currentCopied != null) {
    currentCopied = undefined;
    redecorate();
  }
  if (tag === "retry" && currentFailed.length !== 0) {
    currentFailed = [];
    redecorate();
  }
}

register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    host.load(manifest);
    host.read_all();
    page();
  },
  input(input: Input) {
    if (input.kind === "widget" && input.slot === "message") {
      const id = input.id;
      const code = stripPrefix(id, "join.");
      if (code != null) {
        open(code).done();
      } else {
        const code = stripPrefix(id, "copy.");
        if (code != null) {
          if (
            Request.create("clipboard.write", {
              text: `https://discord.gg/${code}`,
            }).done()
          ) {
            currentCopied = code;
            post("timers.after", {
              interval_ms: 2000,
              tag: "uncopy",
            });
            redecorate();
          }
        }
      }
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      [id, value];
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
