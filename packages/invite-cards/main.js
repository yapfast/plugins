import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as inviteLib from "../../kit/invite";
import * as requestLib from "../../kit/request";
import * as uiLib from "../../kit/ui";
export const MESSAGE_CARDS = 10;
export const BUDGET = 60;
export const RETRY_MS = 60_000;
export const KEPT = 600;
export const INVALID_WORDS = "invalid or has expired";
export function message_codes(content) {
  let codes = [];
  if (!h.contains(content, "discord")) {
    return codes;
  }

  let ends = (c) => h.is_whitespace(c) || h.contains("<>()[]\"'`|*,!", c);
  for (const item1 of h.items(h.split(content, ends))) {
    let word = item1;
    {
      let value2;
      let code;
      if (
        ((value2 = link_code(word)), value2 != null) &&
        ((code = value2), true) &&
        !h.contains(codes, code)
      ) {
        codes = h.append(codes, code);
      }
    }
    if (h.len(codes) >= MESSAGE_CARDS) {
      break;
    }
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
export function link_code(link) {
  try {
    let rest = h.requireValue(
      h.otherwise(h.strip_prefix(link, "https://"), () => h.strip_prefix(link, "http://")),
    );
    let rest3 = h.strip_prefix(rest, "www.") ?? rest;
    let value4 = h.requireValue(h.split_once(rest3, "/"));
    let host = value4[0];
    let path = value4[1];
    let path5;
    if (h.eq_ignore_ascii_case(host, "discord.gg")) {
      path5 = path;
    } else {
      if (h.any(h.iter(INVITE_HOSTS), (known) => h.eq_ignore_ascii_case(host, known))) {
        path5 = h.requireValue(h.strip_prefix(path, "invite/"));
      } else {
        return undefined;
      }
    }

    let code = h.requireValue(h.split(path5, ["?", "#"]).next());
    let code6 = h.otherwise(h.strip_suffix(code, "/"), () => h.strip_suffix(code, ".")) ?? code;
    return valid(code6) ? (() => code6)() : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export function valid(code) {
  return (
    !h.is_empty(code) &&
    h.len(code) <= 64 &&
    h.all(h.bytes(code), (byte) => h.is_ascii_alphanumeric(byte) || h.equal(byte, "-".charCodeAt(0)))
  );
}
export function counts_line(invite, online, members) {
  let parts = [];
  {
    let value7;
    let count;
    if (online && ((value7 = invite.online), value7 != null) && ((count = value7), true)) {
      parts = h.append(parts, `${grouped(count)} Online`);
    }
  }
  {
    let value8;
    let count;
    if (members && ((value8 = invite.members), value8 != null) && ((count = value8), true)) {
      parts = h.append(
        parts,
        `${grouped(count)} ${(() => {
          if (h.equal(count, 1)) {
            return "Member";
          } else {
            return "Members";
          }
        })()}`,
      );
    }
  }
  return parts.join(" \u{b7} ");
}
export function grouped(count) {
  let digits = h.to_string(count);
  let out = "";
  for (const item9 of h.items(h.enumerate(h.chars(digits)))) {
    let index = item9[0];
    let digit = item9[1];
    if (index > 0 && h.equal((h.len(digits) - index) % 3, 0)) {
      out = h.append(out, ",");
    }

    out = h.append(out, digit);
  }
  return out;
}
export function nodes(value) {
  const value10 = value;
  if (h.object(value10)) {
    let map = value10;

    return (
      Number(h.contains_key(map, "kind") || h.contains_key(map, "cells")) +
      h.sum(
        h.map(
          h.filter_map(h.iter(["cells", "rows"]), (key) => h.get(map, key)),
          nodes,
        ),
      )
    );
  } else if (Array.isArray(value10)) {
    let values = value10;
    return h.sum(h.map(h.iter(values), nodes));
  } else {
    return 0;
  }
}
export function card(code, state, own, sender, look, copied) {
  let header = (sent, got) =>
    uiLib.muted(
      (() => {
        if (own) {
          return sent;
        } else {
          return got;
        }
      })(),
    );
  let cells = [];
  {
    const value11 = state;
    if (value11 === "Looking") {
      if (look.header) {
        cells = h.append(cells, uiLib.muted("Resolving invite"));
      }

      cells = h.append(cells, uiLib.spinner("Looking up the invite\u{2026}"));
    } else if (value11 === "Invalid") {
      if (look.header) {
        cells = h.append(cells, header("You sent an invite, but", "You received an invite, but"));
      }

      cells = h.append(cells, uiLib.toned(uiLib.heading("Invalid Invite"), "danger"));
      cells = h.append(cells, uiLib.muted(invalid_detail(own, sender)));
    } else if (value11?.variant === "Server") {
      let invite = value11.data;
      {
        if (look.header) {
          cells = h.append(
            cells,
            header("You sent an invite to join a server", "You've been invited to join a server"),
          );
        }

        let buttons = [];
        if (look.copy) {
          buttons = h.append(
            buttons,
            uiLib.icon_button(
              `copy.${code}`,
              (() => {
                if (copied) {
                  return "check";
                } else {
                  return "copy";
                }
              })(),
              (() => {
                if (copied) {
                  return "Copied";
                } else {
                  return "Copy link";
                }
              })(),
            ),
          );
        }

        let label12;
        if (invite.member) {
          label12 = "Joined";
        } else {
          label12 = "Join";
        }

        let join = uiLib.button_kind(
          `join.${code}`,
          label12,
          (() => {
            if (invite.member) {
              return "secondary";
            } else {
              return "primary";
            }
          })(),
        );
        if (invite.member) {
          join = uiLib.tip(join, "Open the server");
        }

        buttons = h.append(buttons, join);
        let row = uiLib.list_row(
          invite.icon ?? "",
          invite.name,
          counts_line(invite, look.online, look.members),
          false,
          buttons,
        );
        row["width"] = 50;
        cells = h.append(cells, row);
      }
    }
  }
  return uiLib.embed("", cells);
}
export function invalid_detail(own, sender) {
  if (own) {
    return "Try sending a new invite";
  } else {
    if (h.is_empty(sender)) {
      return "Ask the sender for a new invite";
    } else {
      return `Ask ${sender} for a new invite`;
    }
  }
}
export function drawing(cards) {
  let rows = [];
  let used = 0;
  for (const item13 of h.items(cards)) {
    let card14 = item13;
    let cost = nodes(card14);
    if (used + cost > BUDGET) {
      break;
    }

    used += cost;
    rows = h.append(rows, card14);
  }
  return !h.is_empty(rows) ? (() => uiLib.tree(rows))() : undefined;
}
export class Look {
  header = false;
  online = false;
  members = false;
  copy = false;
}
export class InviteCards {
  host = new hostLib.Host();
  cards = Object.create(null);
  order = [];
  failed = [];
  copied = undefined;
  $look() {
    return Object.assign(new Look(), {
      header: this.host.boolean("show_header"),
      online: this.host.boolean("show_online"),
      members: this.host.boolean("show_members"),
      copy: this.host.boolean("copy_button"),
    });
  }
  $remember(code, card15) {
    if (h.insert(this.cards, code, card15) == null) {
      this.order = h.append(this.order, code);
      if (h.len(this.order) > KEPT) {
        let oldest = h.remove(this.order, 0);
        h.remove(this.cards, oldest);
      }
    }
  }
  $forget(code) {
    h.remove(this.cards, code);
    h.retain(this.order, (kept) => !h.equal(kept, code));
  }
  $looked_up(code, answer) {
    {
      const value16 = answer;
      if (
        h.has(value16, "error") &&
        (() => {
          let message = value16.error?.message ?? value16.denied?.reason;
          return h.contains(message, INVALID_WORDS);
        })()
      ) {
        let message = value16.error?.message ?? value16.denied?.reason;
        this.$remember(code, "Invalid");
      } else {
        const value17 = inviteLib.answer(answer);
        if (value17 != null) {
          let invite = value17;
          this.$remember(code, { variant: "Server", data: invite });
        } else if (value17 == null) {
          this.$forget(code);
          if (h.is_empty(this.failed)) {
            hostLib.post("timers.after", { interval_ms: RETRY_MS, tag: "retry" });
          }

          if (!h.any(h.iter(this.failed), (failed) => h.equal(failed, code))) {
            this.failed = h.append(this.failed, code);
          }
        }
      }
    }
    indexLib.redecorate();
  }
  $page() {
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Cards", [form(["max_cards", "invalid_card", "own_messages"])]);
    rows = h.extended(
      rows,
      uiLib.group("What a card shows", [form(["show_header", "show_online", "show_members", "copy_button"])]),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $ask(code) {
    this.$remember(code, "Looking");
    {
      let answer = inviteLib.lookup(code).$ask(this.host, `invite:${code}`);
      if (answer != null) {
        this.$looked_up(code, answer);
      }
    }
  }
  $decorate(request) {
    let text19;
    if (h.is_empty(request.body_raw)) {
      text19 = request.body;
    } else {
      text19 = request.body_raw;
    }

    if (h.is_empty(text19) || (request.own && !this.host.boolean("own_messages"))) {
      return undefined;
    }

    let max = h.integer(h.clamp(hostLib.integer(this.host, "max_cards"), 1, h.integer(MESSAGE_CARDS)));
    let codes = message_codes(text19);
    h.truncate(codes, max);
    let value20 = [this.$look(), this.host.boolean("invalid_card")];
    let look = value20[0];
    let invalid = value20[1];
    let cards = [];
    for (const item21 of h.items(codes)) {
      let code = item21;
      if (h.contains(this.failed, code)) {
        continue;
      }

      if (!h.contains_key(this.cards, code)) {
        this.$ask(code);
      }

      {
        const value22 = h.get(this.cards, code);
        if (value22 != null && value22 === "Invalid" && (() => !invalid)()) {
        } else if (value22 != null) {
          let state = value22;
          {
            let copied = h.equal(this.copied, h.as_str(code));
            cards = h.append(cards, card(code, state, request.own, request.author_name, look, copied));
          }
        } else if (value22 == null) {
        }
      }
    }
    return h.and_then(drawing(cards), (tree) => indexLib.Decoration.card(tree).$into_answer());
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.$page();
      indexLib.redecorate();
    }

    for (const item23 of h.items(answers.replies)) {
      let tag = item23[0];
      let answer = item23[1];
      {
        let code = h.strip_prefix(tag, "invite:");
        if (code != null) {
          this.$looked_up(code, answer);
        }
      }
    }
  }
  $event(_ctx, event) {
    let kind = h.to_string(event.kind);
    if (!h.equal(kind, "server_join") && !h.equal(kind, "server_remove")) {
      return undefined;
    }

    let server = h.as_str(event.payload?.["server"]) ?? "";
    let changed = false;
    for (const item25 of h.items(h.values_mut(this.cards))) {
      let card26 = item25;
      {
        let value27;
        let invite;
        if (
          ((value27 = card26), value27?.variant === "Server") &&
          ((invite = value27.data), true) &&
          h.equal(invite.server, server)
        ) {
          invite.member = h.equal(kind, "server_join");
          changed = true;
        }
      }
    }
    if (changed) {
      indexLib.redecorate();
    }

    return undefined;
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "uncopy") && h.take(this.copied, (v) => (this.copied = undefined)) != null) {
      indexLib.redecorate();
    }

    if (h.equal(tag, "retry") && !h.is_empty(this.failed)) {
      this.failed = h.clear(this.failed);
      indexLib.redecorate();
    }

    return undefined;
  }
  $input(_ctx, input) {
    const value28 = input;
    if (
      value28?.kind === "widget" &&
      (() => {
        let slot = value28.slot;
        let id = value28.id;
        return h.equal(slot, "message");
      })()
    ) {
      let slot = value28.slot;
      let id = value28.id;

      let code = h.strip_prefix(id, "join.");
      if (code != null) {
        inviteLib.open(code).$done();
      } else {
        let code = h.strip_prefix(id, "copy.");
        if (code != null) {
          if (requestLib.Request.new_("clipboard.write", { text: `https://discord.gg/${code}` }).$done()) {
            this.copied = code;
            hostLib.post("timers.after", { interval_ms: 2000, tag: "uncopy" });
            indexLib.redecorate();
          }
        }
      }
    } else if (
      value28?.kind === "widget" &&
      (() => {
        let slot = value28.slot;
        let id = value28.id;
        let value = value28.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value28.slot;
      let id = value28.id;
      let value = value28.value;

      [id, value];
    } else {
    }
  }
}
const plugin = new InviteCards();
register({
  decorate(request) {
    return plugin.$decorate(h.hydrate(new indexLib.DecorateRequest(), request));
  },
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
