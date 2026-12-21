import {
  register,
  type Answer,
  type Batch,
  type Cell,
  type Command,
  type Json,
  type Reply,
  type Row,
} from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import * as friendsLib from "../../kit/friends";
import { Host, appNowMs } from "../../kit/host";
import { refusal } from "../../kit/request";
import * as uiLib from "../../kit/ui";

export const SECTIONS = [
  ["Links", ["copy_new", "link_form", "confirm_revoke"]],
  ["List", ["show_uses", "time_style", "clock"]],
];
export const REFRESH_GAP = 10;

export function daysFromCivil(y: number, m: number, d: number) {
  const y1 = m <= 2 ? y - 1 : y;
  const era = h.div_euclid(y1, 400);
  const yoe = y1 - era * 400;
  const doy = Math.trunc((153 * (m > 2 ? m - 3 : m + 9) + 2) / 5) + d - 1;
  const doe = yoe * 365 + Math.trunc(yoe / 4) - Math.trunc(yoe / 100) + doy;
  return era * 146_097 + doe - 719_468;
}

export function civilFromDays(z: number) {
  const z2 = z + 719_468;
  const era = h.div_euclid(z2, 146_097);
  const doe = z2 - era * 146_097;
  const yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  const doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  const mp = Math.trunc((5 * doy + 2) / 153);
  const d = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  const m3 = mp < 10 ? mp + 3 : mp - 9;
  return [yoe + era * 400 + Number(m3 <= 2), m3, d];
}

/** Discord's ISO 8601 time (`2026-11-20T10:00:00.123000+00:00`, `...Z`) as Unix milliseconds. */
export function parseIso(text: string) {
  try {
    const nextText = text.trim();
    const requireValueResult = h.requireValue(h.split_once(nextText, ["T", " "]));
    const [date, rest] = requireValueResult;
    const d = h.split(date, "-");
    const entry = [
      h.requireValue(h.ok(h.parse(h.requireValue(d.next())))),
      h.requireValue(h.ok(h.parse(h.requireValue(d.next())))),
      h.requireValue(h.ok(h.parse(h.requireValue(d.next())))),
    ] as const;
    const y = entry[0];
    const m = entry[1];
    const day = entry[2];
    const result = (() => {
      const at = h.otherwise(h.find(rest, ["Z", "z", "+"]), () => h.rfind(rest, "-"));
      if (at != null) {
        return [rest.slice(0, at), rest.slice(at)];
      } else return [rest, "Z"];
    })();
    const [clock, zone] = result;
    const t = h.split(clock, ":");
    const h9 = h.requireValue(h.ok(h.parse(h.requireValue(t.next()))));
    const min = h.requireValue(h.ok(h.parse(t.next() ?? "0")));
    const secText = t.next() ?? "0";
    const nextEntry = h.split_once(secText, ".") ?? [secText, ""];
    const [whole, frac] = nextEntry;
    const sec = h.requireValue(h.ok(h.parse(whole)));
    const millis = h.requireValue(h.ok(h.parse(`${h.format(frac, "0<3")}`.slice(0, 3))));
    let zoneMinutes;
    const firstResult = h.first(h.as_bytes(zone));
    if (
      (firstResult != null && firstResult === "+".charCodeAt(0)) ||
      (firstResult != null && firstResult === "-".charCodeAt(0))
    ) {
      const sign = h.starts_with(zone, "-") ? -1 : 1;
      const body = h.replace(zone.slice(1), ":", "");
      if (h.len(body) < 4) return;
      const value14 = [
        h.requireValue(h.ok(h.parse(body.slice(0, 2)))),
        h.requireValue(h.ok(h.parse(body.slice(2, 4)))),
      ];
      const [zh, zm] = value14;
      zoneMinutes = sign * (zh * 60 + zm);
    } else {
      zoneMinutes = 0;
    }
    const seconds = daysFromCivil(y, m, day) * 86_400 + h9 * 3600 + (min - zoneMinutes) * 60 + sec;
    return h.ok(Number(seconds * 1000 + millis));
  } catch (error) {
    return h.propagate(error);
  }
}
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** `at` as the local date and time: `Nov 20, 2026, 10:00:00` (24-hour) or `Nov 20, 2026, 10:00:00 AM`. */
export function exact(at: number, offsetMinutes: number, twelve: boolean) {
  const seconds = Math.trunc(Math.trunc(at / 1000)) + offsetMinutes * 60;
  const civilFromDaysResult = civilFromDays(h.div_euclid(seconds, 86_400));
  const y = civilFromDaysResult[0];
  const m = civilFromDaysResult[1];
  const d = civilFromDaysResult[2];
  const day = h.rem_euclid(seconds, 86_400);
  const entry = [Math.trunc(day / 3600), Math.trunc((day % 3600) / 60), day % 60] as const;
  const h17 = entry[0];
  const min = entry[1];
  const s = entry[2];
  const date = `${MONTHS[Math.trunc(m - 1)]} ${d}, ${y}`;
  if (twelve) {
    const result = (() => {
      if (h17 === 0) return [12, "AM"];
      if (h17 >= 1 && h17 <= 11) return [h17, "AM"];
      if (h17 === 12) return [12, "PM"];
      return [h17 - 12, "PM"];
    })();
    const [h12, ampm] = result;
    return `${date}, ${h12}:${h.format(min, "02")}:${h.format(s, "02")} ${ampm}`;
  } else {
    return `${date}, ${h.format(h17, "02")}:${h.format(min, "02")}:${h.format(s, "02")}`;
  }
}

/** How long until `at`, in words. */
export function until(at: number, now: number) {
  if (at <= now) return "Expired";
  const secs = Math.trunc((at - now) / 1000);
  const plural = (n: number, unit: string) => {
    if (n === 1) return `Expires in 1 ${unit}`;
    return `Expires in ${n} ${unit}s`;
  };
  if (secs >= 0 && secs <= 59) return "Expires in under a minute";
  if (secs >= 60 && secs <= 3599) return plural(Math.trunc(secs / 60), "minute");
  if (secs >= 3600 && secs <= 86_399) return plural(Math.trunc(secs / 3600), "hour");
  return plural(Math.trunc(secs / 86_400), "day");
}

/** A code Discord could have made: letters, digits, `-` and `_`. */
export function cleanCode(code: string) {
  return (
    code.length !== 0 &&
    code.length <= 64 &&
    h.all(h.chars(code), (c) => h.is_ascii_alphanumeric(c) || c === "-" || c === "_")
  );
}

export function readInvite(value: Json) {
  try {
    const code = h.requireValue(h.filter(h.as_str(h.get(value, "code")), (code) => cleanCode(code)));
    return Object.assign(new Invite(), {
      code,
      expires: h.and_then(h.as_str(h.get(value, "expires_at")), parseIso),
      uses: h.as_u64(h.get(value, "uses")) ?? 0,
      max_uses: h.as_u64(h.get(value, "max_uses")) ?? 0,
    });
  } catch (error) {
    return h.propagate(error);
  }
}

export function readInvites(value: Json) {
  return h.map(h.as_array(value), (list) => h.collect(h.filter_map(h.iter(list), readInvite))) ?? [];
}

/** The code as the setting writes it. */
export function link(form: string, code: string) {
  if (form === "code") return code;
  if (form === "short") return `discord.gg/${code}`;
  return `https://discord.gg/${code}`;
}

export class Invite {
  code = "";

  /** Unix milliseconds; `undefined` for one that never expires. */
  expires: number | undefined = undefined;
  uses = 0;
  max_uses = 0;
}

export class FriendInvites {
  host = new Host();
  list: Invite[] = [];

  /** The first answer of `friends.invites` came. */
  loaded = false;
  waiting = false;
  failed: string | undefined = undefined;
  fetched_at = 0;

  /** Made in this session, marked NEW. */
  fresh: string[] = [];
  offset = 0;
  dialog_open = false;
  confirming = false;

  show(invite: Invite, now: number) {
    const formOf = this.host.string("link_form");
    let head = [uiLib.glyph("link", "accent"), uiLib.heading(link(formOf, invite.code))];
    if (h.contains(this.fresh, invite.code)) {
      head.push(uiLib.solid_badge("NEW", "success"));
    }
    const copy = uiLib.small(uiLib.secondary(`copy.${invite.code}`, "Copy"));
    copy.icon = "copy";
    head.push(uiLib.at_end(copy));
    let rows = [uiLib.row(head)];
    let line: Cell[] = [];
    const expires = invite.expires;
    if (expires != null) {
      const relative = until(expires, now);
      const full = exact(expires, this.offset, this.host.string("clock") === "12h");
      const result = (() => {
        const asStrResult = this.host.string("time_style");
        if (asStrResult === "exact")
          return [expires <= now ? `Expired ${full}` : `Expires ${full}`, undefined];
        if (asStrResult === "relative") return [relative, undefined];
        return [relative, full];
      })();
      const [shown, tip] = result;
      const cell = uiLib.muted(shown);
      line.push(
        (() => {
          if (tip != null) {
            return uiLib.tip(cell, tip);
          } else return cell;
        })(),
      );
    } else {
      line.push(uiLib.muted("Never expires"));
    }
    if (this.host.boolean("show_uses")) {
      const used = invite.max_uses === 0 ? `Used ${invite.uses}` : `Used ${invite.uses}/${invite.max_uses}`;
      line.push(uiLib.muted(`· ${used}`));
    }
    const row = uiLib.row(line);
    row.indent = 1;
    rows.push(row);
    return rows;
  }

  toolbar(lead: Json | undefined) {
    const refresh = uiLib.small(uiLib.secondary("refresh", "Refresh"));
    refresh.icon = "refresh";
    const create = uiLib.small(uiLib.primary("create", "Create"));
    create.icon = "plus";
    const revoke = uiLib.small(uiLib.danger("revoke", "Revoke all"));
    revoke.icon = "trash";
    const nextRevoke = uiLib.enabled(revoke, this.list.length !== 0);
    let cells: Cell[] = [];
    cells = h.extended(cells, lead);
    cells = h.extended(cells, [uiLib.at_end(refresh), uiLib.at_end(nextRevoke), uiLib.at_end(create)]);
    return uiLib.row(cells);
  }

  rows(lead: Json | undefined) {
    let rows = [this.toolbar(lead)];
    const why = this.failed;
    if (why != null) {
      rows.push(uiLib.row([uiLib.muted(why)]));
    }
    if (!this.loaded && this.failed == null) {
      rows.push(uiLib.row([uiLib.spinner("Loading your friend codes")]));
    } else if (this.list.length === 0 && this.failed == null) {
      rows.push(uiLib.row([uiLib.muted("You don't have any friend codes yet.")]));
    }
    const now = appNowMs();
    for (const invite of this.list) {
      rows = h.extended(rows, this.show(invite, now));
    }
    return rows;
  }

  /** The list for the Add Friend page's `friends.add` section. Nothing is asked of Discord when the page shows, so until the list was read it says to press Refresh. */
  friendsAdd() {
    const title = uiLib.title("Friend Codes");
    let rows: Row[] = [];
    if (this.loaded || this.failed != null || this.waiting) {
      rows = h.extended(rows, this.rows(title));
    } else {
      rows = h.extended(rows, [
        this.toolbar(title),
        uiLib.row([uiLib.muted("Press Refresh to read your friend codes.")]),
      ]);
    }
    return uiLib.tree(rows);
  }

  page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Friend codes are links that let anyone who opens one send you a friend request. They expire, and Revoke all ends every one.",
        ),
      ]),
    ];
    rows = h.extended(rows, this.rows(uiLib.caption(`Friend codes · ${this.list.length}`)));
    rows = h.extended(rows, formSections(SECTIONS));
    return uiLib.tree(rows);
  }

  listDialog() {
    const title = this.loaded ? `Friend codes · ${this.list.length}` : "Friend codes";
    let rows = [uiLib.row([uiLib.title(title)])];
    rows = h.extended(rows, this.rows(undefined));
    uiLib.dialog(uiLib.tree(rows));
  }

  confirmDialog() {
    uiLib.dialog(
      uiLib.tree([
        uiLib.row([uiLib.title("Revoke all friend codes?")]),
        uiLib.row([uiLib.muted(`Every one of your ${this.list.length} friend codes stops working.`)]),
        uiLib.dialog_buttons(["keep", "Cancel"], ["revoke_yes", "Revoke all"], "danger"),
      ]),
    );
  }

  draw() {
    uiLib.set_slot("settings.page", this.page());
    uiLib.set_slot("friends.add", this.friendsAdd());
    if (this.confirming) {
      this.confirmDialog();
    } else if (this.dialog_open) {
      this.listDialog();
    }
  }

  withLook(force: boolean) {
    if (this.waiting) return;
    const now = appNowMs();
    if (force && this.fetched_at !== 0 && h.saturating_sub(now, this.fetched_at) < REFRESH_GAP * 1000) return;
    this.waiting = true;
    const answer = friendsLib.invites().ask(this.host, "list");
    if (answer != null) {
      this.handleReply("list", answer);
    }
  }

  create() {
    const answer = friendsLib.create_invite().ask(this.host, "create");
    if (answer != null) {
      this.handleReply("create", answer);
    }
  }

  revoke() {
    const answer = friendsLib.revoke_invites().ask(this.host, "revoke");
    if (answer != null) {
      this.handleReply("revoke", answer);
    }
  }

  copy(code: string, tag: string) {
    const text = link(this.host.string("link_form"), code);
    const answer = this.host.ask(
      "clipboard.write",
      {
        text,
      },
      tag,
    );
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    if (tag === "locale") {
      if (h.has(answer, "ok")) {
        const value = answer.ok;
        this.offset = h.as_i64(h.get(value, "utc_offset_minutes")) ?? 0;
      }
    } else if (tag === "list") {
      this.waiting = false;
      if (h.has(answer, "ok")) {
        const value = answer.ok;
        this.failed = undefined;
        this.loaded = true;
        this.fetched_at = appNowMs();
        this.list = readInvites(value);
        h.retain(this.fresh, (code) => this.list.some((invite) => invite.code === code));
      } else {
        this.failed = h.has(answer, "denied")
          ? "Yapfast hasn't been allowed to read your friend codes."
          : "Couldn't read your friend codes; try Refresh in a moment.";
      }
      this.draw();
    } else if (tag === "create") {
      if (h.has(answer, "ok")) {
        const value = answer.ok;
        const readInviteResult = readInvite(value);
        if (readInviteResult == null) {
          uiLib.toast_icon("Discord made no friend code.", "close");
          return;
        }
        const invite = readInviteResult;
        const words = link(this.host.string("link_form"), invite.code);
        h.retain(this.list, (have) => have.code !== invite.code);
        this.fresh.push(h.clone(invite.code));
        this.list.push(h.clone(invite));
        this.failed = undefined;
        this.loaded = true;
        uiLib.toast_full(`Friend code made: ${words}`, "link", undefined, "");
        if (this.host.boolean("copy_new")) {
          this.copy(invite.code, "copied_new");
        }
        this.draw();
      } else {
        uiLib.toast_icon(`Couldn't make a friend code: ${refusal(answer) ?? ""}`, "close");
      }
    } else if (tag === "revoke") {
      if (h.has(answer, "ok")) {
        this.list = h.clear(this.list);
        this.fresh = h.clear(this.fresh);
        this.failed = undefined;
        this.loaded = true;
        uiLib.toast_icon("All friend invites have been revoked.", "check");
        this.draw();
      } else {
        uiLib.toast_icon(`Couldn't revoke the friend codes: ${refusal(answer) ?? ""}`, "close");
      }
    } else if (tag === "copy") {
      if (!!h.has(answer, "ok")) {
        uiLib.toast_icon("Friend code copied", "copy");
      } else {
        uiLib.toast_icon("Couldn't copy: press Copy again.", "close");
      }
    }
  }

  closeConfirm() {
    this.confirming = false;
    if (this.dialog_open) {
      this.listDialog();
    } else {
      uiLib.clear_slot("dialog");
    }
  }

  activate() {
    this.host.load(manifest);
    const answer = this.host.ask("app.locale", {}, "locale");
    if (answer != null) {
      this.handleReply("locale", answer);
    }
    uiLib.set_slot("settings.page", this.page());
    uiLib.set_slot("friends.add", this.friendsAdd());
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    const touched = answers.touched();
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
    if (touched) {
      this.draw();
    }
  }

  handleInput(input: Input) {
    if (input.kind === "dismissed" && input.slot === "dialog") {
      if (this.confirming) {
        this.confirming = false;
        if (this.dialog_open) {
          this.listDialog();
        }
      } else {
        this.dialog_open = false;
      }
    } else if (
      input.kind === "widget" &&
      (input.slot === "settings.page" || input.slot === "friends.add") &&
      input.id === "#opened"
    ) {
      this.withLook(false);
      this.draw();
    } else if (input.kind === "widget") {
      const id = input.id;
      if (id === "refresh") {
        this.withLook(true);
        this.draw();
      } else if (id === "create") {
        this.create();
      } else if (id === "revoke") {
        if (this.list.length === 0) return;
        if (this.host.boolean("confirm_revoke")) {
          this.confirming = true;
          this.confirmDialog();
        } else {
          this.revoke();
        }
      } else if (id === "revoke_yes") {
        this.revoke();
        this.closeConfirm();
      } else if (id === "keep") {
        this.closeConfirm();
      } else {
        const filterResult = h.filter(h.strip_prefix(id, "copy."), (code) => cleanCode(code));
        if (filterResult != null) {
          const code = filterResult;
          this.copy(code, "copy");
        }
      }
    }
  }

  handleCommand(command: Command): Reply {
    const asStrResult = command.name;
    if (asStrResult === "create-friend-invite") {
      this.create();
    } else if (asStrResult === "view-friend-invites") {
      this.dialog_open = true;
      this.listDialog();
      this.withLook(false);
    } else if (asStrResult === "revoke-friend-invites") {
      if (this.host.boolean("confirm_revoke") && !(this.loaded && this.list.length === 0)) {
        this.confirming = true;
        this.confirmDialog();
      } else {
        this.revoke();
      }
    }
    return "none";
  }
}

const plugin = new FriendInvites();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  command(command) {
    return plugin.handleCommand(command);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
