import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, integerSetting, post } from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import * as inviteLib from "../../kit/invite";
import { Request } from "../../kit/request";
import * as uiLib from "../../kit/ui";

export const MESSAGE_CARDS = 10;
export const BUDGET = 60;
export const RETRY_MS = 60_000;
export const KEPT = 600;
export const INVALID_WORDS = "invalid or has expired";

/** The invite codes in a message's text: each once, in order, as a link that ends at a space or at the brackets and quotes Markdown puts round it. */
export function messageCodes(content: string) {
  let codes: string[] = [];
  if (!h.contains(content, "discord")) return codes;
  const ends = (c: string) => h.is_whitespace(c) || h.contains("<>()[]\"'`|*,!", c);
  for (const word of h.items(h.split(content, ends))) {
    const code = linkCode(word);
    if (code != null) {
      if (!h.contains(codes, code)) {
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
  try {
    const rest = h.requireValue(
      h.otherwise(h.strip_prefix(link, "https://"), () => h.strip_prefix(link, "http://")),
    );
    const nextRest = h.strip_prefix(rest, "www.") ?? rest;
    const requireValueResult = h.requireValue(h.split_once(nextRest, "/"));
    const [host, path] = requireValueResult;
    let nextPath;
    if (h.eq_ignore_ascii_case(host, "discord.gg")) {
      nextPath = path;
    } else if (INVITE_HOSTS.some((known) => h.eq_ignore_ascii_case(host, known))) {
      nextPath = h.requireValue(h.strip_prefix(path, "invite/"));
    } else {
      return;
    }
    const code = h.requireValue(h.split(nextPath, ["?", "#"]).next());
    const nextCode = h.otherwise(h.strip_suffix(code, "/"), () => h.strip_suffix(code, ".")) ?? code;
    return valid(nextCode) ? nextCode : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}

/** Discord's invite codes and vanity codes: letters, digits and `-`, 1 to 64. */
export function valid(code: string) {
  return (
    code.length !== 0 &&
    code.length <= 64 &&
    h.all(h.bytes(code), (byte) => h.is_ascii_alphanumeric(byte) || byte === "-".charCodeAt(0))
  );
}

/** Words with the counts, as the card's second line: `1,234 Online · 56,789 Members`. */
export function countsLine(invite: any, online: boolean, members: boolean) {
  let parts = [];
  {
    let entry;
    let count;
    if (online && ((entry = invite.online), entry != null) && ((count = entry), true)) {
      parts.push(`${grouped(count)} Online`);
    }
  }
  {
    let entry;
    let count;
    if (members && ((entry = invite.members), entry != null) && ((count = entry), true)) {
      parts.push(`${grouped(count)} ${count === 1 ? "Member" : "Members"}`);
    }
  }
  return parts.join(" \u{b7} ");
}

/** A number with its thousands separated by commas, as Discord writes counts. */
export function grouped(count: number) {
  const digits = h.to_string(count);
  let out = "";
  for (const item of h.items(h.enumerate(h.chars(digits)))) {
    const [index, digit] = item;
    if (index > 0 && (digits.length - index) % 3 === 0) {
      out += ",";
    }
    out += digit;
  }
  return out;
}

/** How many rows and cells a part of a tree takes. */
export function nodes(value: Json): number {
  if (h.object(value)) {
    const map = value;
    return (
      Number(h.contains_key(map, "kind") || h.contains_key(map, "cells")) +
      h.sum(
        h.map(
          h.filter_map(h.iter(["cells", "rows"]), (key) => h.get(map, key)),
          nodes,
        ),
      )
    );
  } else if (Array.isArray(value)) {
    const values = value;
    return h.sum(h.map(h.iter(values), nodes));
  } else {
    return 0;
  }
}

/** One card, as Yapfast draws an embed: the line saying why it's there, the server's icon, name and counts, and the buttons at the row's end. */
export function card(code: string, state: any, own: boolean, sender: string, look: Look, copied: boolean) {
  const header = (sent: string, got: string) => uiLib.muted(own ? sent : got);
  let cells = [];
  if (state === "Looking") {
    if (look.header) {
      cells.push(uiLib.muted("Resolving invite"));
    }
    cells.push(uiLib.spinner("Looking up the invite\u{2026}"));
  } else if (state === "Invalid") {
    if (look.header) {
      cells.push(header("You sent an invite, but", "You received an invite, but"));
    }
    cells.push(uiLib.toned(uiLib.heading("Invalid Invite"), "danger"));
    cells.push(uiLib.muted(invalidDetail(own, sender)));
  } else if (state?.variant === "Server") {
    const invite = state.data;
    if (look.header) {
      cells.push(header("You sent an invite to join a server", "You've been invited to join a server"));
    }
    let buttons = [];
    if (look.copy) {
      buttons.push(
        uiLib.icon_button(`copy.${code}`, copied ? "check" : "copy", copied ? "Copied" : "Copy link"),
      );
    }
    const label = invite.member ? "Joined" : "Join";
    let join = uiLib.button_kind(`join.${code}`, label, invite.member ? "secondary" : "primary");
    if (invite.member) {
      join = uiLib.tip(join, "Open the server");
    }
    buttons.push(join);
    const row = uiLib.list_row(
      invite.icon ?? "",
      invite.name,
      countsLine(invite, look.online, look.members),
      false,
      buttons,
    );
    row.width = 50;
    cells.push(row);
  }
  return uiLib.embed("", cells);
}

/** The invalid card's detail line: who to ask for a new invite. */
export function invalidDetail(own: boolean, sender: string) {
  if (own) return "Try sending a new invite";
  if (sender.length === 0) return "Ask the sender for a new invite";
  return `Ask ${sender} for a new invite`;
}

/** The drawing for a message's invites, or none while none has anything to show. */
export function drawing(cards: Json[]) {
  let rows = [];
  let used = 0;
  for (const nextCard of cards) {
    const cost = nodes(nextCard);
    if (used + cost > BUDGET) break;
    used += cost;
    rows = h.append(rows, nextCard);
  }
  return !h.is_empty(rows) ? uiLib.tree(rows) : undefined;
}

export class Look {
  header = false;
  online = false;
  members = false;
  copy = false;
}

export class InviteCards {
  host = new Host();
  cards: Record<string, any> = Object.create(null);

  /** Oldest first, for the memory cap. */
  order: string[] = [];

  /** Invites that couldn't be looked up (Discord out of reach): drawn as nothing, and asked again after [`RETRY_MS`]. */
  failed: string[] = [];

  /** The code whose Copy link was just pressed. */
  copied: string | undefined = undefined;

  withLook() {
    return Object.assign(new Look(), {
      header: this.host.boolean("show_header"),
      online: this.host.boolean("show_online"),
      members: this.host.boolean("show_members"),
      copy: this.host.boolean("copy_button"),
    });
  }

  remember(code: string, nextCard: any) {
    if (h.insert(this.cards, code, nextCard) == null) {
      this.order.push(code);
      if (this.order.length > KEPT) {
        const oldest = h.remove(this.order, 0);
        h.remove(this.cards, oldest);
      }
    }
  }

  forget(code: string) {
    h.remove(this.cards, code);
    h.retain(this.order, (kept) => kept !== code);
  }

  /** A lookup's answer: the card, Discord's invalid one, or nothing kept when Discord was out of reach. */
  lookedUp(code: string, answer: Answer) {
    if (
      h.has(answer, "error") &&
      (() => {
        const message = h.reason(answer);
        return h.contains(message, INVALID_WORDS);
      })()
    ) {
      this.remember(code, "Invalid");
    } else {
      const invite = inviteLib.answer(answer);
      if (invite != null) {
        this.remember(code, {
          variant: "Server",
          data: invite,
        });
      } else {
        this.forget(code);
        if (this.failed.length === 0) {
          post("timers.after", {
            interval_ms: RETRY_MS,
            tag: "retry",
          });
        }
        if (!this.failed.some((failed) => failed === code)) {
          this.failed.push(code);
        }
      }
    }
    redecorate();
  }

  page() {
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Cards", [form(["max_cards", "invalid_card", "own_messages"])]);
    rows = h.extended(
      rows,
      uiLib.group("What a card shows", [form(["show_header", "show_online", "show_members", "copy_button"])]),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  ask(code: string) {
    this.remember(code, "Looking");
    const answer = inviteLib.lookup(code).ask(this.host, `invite:${code}`);
    if (answer != null) {
      this.lookedUp(code, answer);
    }
  }

  decorate(request: DecorateRequest) {
    const text = request.body_raw.length === 0 ? request.body : request.body_raw;
    if (text.length === 0 || (request.own && !this.host.boolean("own_messages"))) return;
    const max = Math.trunc(h.clamp(integerSetting(this.host, "max_cards"), 1, Math.trunc(MESSAGE_CARDS)));
    const codes = messageCodes(text);
    h.truncate(codes, max);
    const entry = [this.withLook(), this.host.boolean("invalid_card")] as const;
    const [look, invalid] = entry;
    let cards = [];
    for (const code of codes) {
      if (h.contains(this.failed, code)) continue;
      if (!h.contains_key(this.cards, code)) {
        this.ask(code);
      }
      const state = h.get(this.cards, code);
      if (!(state != null && state === "Invalid" && !invalid) && state != null) {
        const copied = h.equal(this.copied, h.as_str(code));
        cards.push(card(code, state, request.own, request.author_name, look, copied));
      }
    }
    return h.and_then(drawing(cards), (tree) => Decoration.card(tree).intoAnswer());
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.page();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.page();
      redecorate();
    }
    for (const item of answers.replies) {
      const [tag, answer] = item;
      const code = h.strip_prefix(tag, "invite:");
      if (code != null) {
        this.lookedUp(code, answer);
      }
    }
  }

  handleEvent(event: Event) {
    const kind = event.kind;
    if (kind !== "server_join" && kind !== "server_remove") return;
    const server = h.as_str(h.get(event.payload, "server")) ?? "";
    let changed = false;
    for (const nextCard of h.items(h.values_mut(this.cards))) {
      if (nextCard?.variant === "Server") {
        const invite = nextCard.data;
        if (h.equal(invite.server, server)) {
          invite.member = kind === "server_join";
          changed = true;
        }
      }
    }
    if (changed) {
      redecorate();
    }
  }

  handleTimer(tag: string) {
    if (tag === "uncopy" && h.take(this.copied, (v) => (this.copied = undefined)) != null) {
      redecorate();
    }
    if (tag === "retry" && this.failed.length !== 0) {
      this.failed = h.clear(this.failed);
      redecorate();
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget" && input.slot === "message") {
      const id = input.id;
      const code = h.strip_prefix(id, "join.");
      if (code != null) {
        inviteLib.open(code).done();
      } else {
        const code = h.strip_prefix(id, "copy.");
        if (code != null) {
          if (
            Request.create("clipboard.write", {
              text: `https://discord.gg/${code}`,
            }).done()
          ) {
            this.copied = code;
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
  }
}

const plugin = new InviteCards();
register({
  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
  },

  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
