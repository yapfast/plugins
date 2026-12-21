import {
  register,
  type Answer,
  type Cell,
  type Command,
  type Json,
  type Reply,
  type Row,
} from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_array as asArray,
  as_i64 as asInteger,
  as_str as asString,
  as_u64 as asUnsigned,
  filter as filterValue,
  get as getField,
  has as hasField,
  is_ascii_alphanumeric as isAsciiAlphanumeric,
  map as mapValue,
  retain,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { invites, create_invite as createInvite, revoke_invites as revokeInvites } from "../../kit/friends";
import { Host, appNowMs } from "../../kit/host";
import { refusal } from "../../kit/request";
import * as ui from "../../kit/ui";
export const SECTIONS = [
  ["Links", ["copy_new", "link_form", "confirm_revoke"]],
  ["List", ["show_uses", "time_style", "clock"]],
];
export const REFRESH_GAP = 10;

export function daysFromCivil(y: number, m: number, d: number) {
  const y1 = m <= 2 ? y - 1 : y;
  const era = Math.floor(y1 / 400);
  const yoe = y1 - era * 400;
  const doy = Math.trunc((153 * (m > 2 ? m - 3 : m + 9) + 2) / 5) + d - 1;
  const doe = yoe * 365 + Math.trunc(yoe / 4) - Math.trunc(yoe / 100) + doy;
  return era * 146_097 + doe - 719_468;
}

export function civilFromDays(z: number) {
  const z2 = z + 719_468;
  const era = Math.floor(z2 / 146_097);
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
  const match =
    /^(\d+)-(\d+)-(\d+)[T ](\d+)(?::(\d+)(?::(\d+)(?:\.(\d*))?)?)?(?:[Zz]|([+-])(\d{2}):?(\d{2}))?$/.exec(
      text.trim(),
    );
  if (!match) return;
  const [
    ,
    year,
    month,
    day,
    hour,
    minute = "0",
    second = "0",
    fraction = "",
    sign,
    zoneHours = "0",
    zoneMinutes = "0",
  ] = match;
  const offset = (sign === "-" ? -1 : 1) * (Number(zoneHours) * 60 + Number(zoneMinutes));
  const days = daysFromCivil(Number(year), Number(month), Number(day));
  const seconds = days * 86400 + Number(hour) * 3600 + (Number(minute) - offset) * 60 + Number(second);
  return seconds * 1000 + Number(fraction.padEnd(3, "0").slice(0, 3));
}
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** `at` as the local date and time: `Nov 20, 2026, 10:00:00` (24-hour) or `Nov 20, 2026, 10:00:00 AM`. */
export function exact(at: number, offsetMinutes: number, twelve: boolean) {
  const seconds = Math.trunc(at / 1000) + offsetMinutes * 60;
  const [year, month, day] = civilFromDays(Math.floor(seconds / 86400));
  const time = ((seconds % 86400) + 86400) % 86400;
  const hours = Math.floor(time / 3600);
  const pad = (n: number) => String(n).padStart(2, "0");
  const hour = twelve ? hours % 12 || 12 : pad(hours);
  const suffix = twelve ? (hours < 12 ? " AM" : " PM") : "";
  return `${MONTHS[month - 1]} ${day}, ${year}, ${hour}:${pad(Math.floor((time % 3600) / 60))}:${pad(time % 60)}${suffix}`;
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
    Array.from(code).every((c) => isAsciiAlphanumeric(c) || c === "-" || c === "_")
  );
}

export function readInvite(value: Json) {
  const code = filterValue(asString(getField(value, "code")), (code) => cleanCode(code));
  if (code == null) return;
  return {
    code,
    expires: andThen(asString(getField(value, "expires_at")), parseIso),
    uses: asUnsigned(getField(value, "uses")) ?? 0,
    max_uses: asUnsigned(getField(value, "max_uses")) ?? 0,
  };
}

export function readInvites(value: Json) {
  return mapValue(asArray(value), (list) => list.map(readInvite).filter((value) => value != null)) ?? [];
}

/** The code as the setting writes it. */
export function link(form: string, code: string) {
  if (form === "code") return code;
  if (form === "short") return `discord.gg/${code}`;
  return `https://discord.gg/${code}`;
}

export type Invite = {
  code: string;
  /** Unix milliseconds; `undefined` for one that never expires. */
  expires: number | undefined;
  uses: number;
  max_uses: number;
};

const host = new Host();
let currentList: Invite[] = [];
/** The first answer of `friends.invites` came. */
let loaded = false;
let waiting = false;
let failed: string | undefined;
let fetchedAt = 0;
/** Made in this session, marked NEW. */
let fresh: string[] = [];
let offset = 0;
let dialogOpen = false;
let confirming = false;

function show(invite: Invite, now: number) {
  const formOf = host.string("link_form");
  const head = [ui.glyph("link", "accent"), ui.heading(link(formOf, invite.code))];
  if (fresh.includes(invite.code)) {
    head.push(ui.solid_badge("NEW", "success"));
  }
  const copy = ui.small(ui.secondary(`copy.${invite.code}`, "Copy"));
  copy.icon = "copy";
  head.push(ui.at_end(copy));
  const rows = [ui.row(head)];
  const line: Cell[] = [];
  const expires = invite.expires;
  if (expires != null) {
    const relative = until(expires, now);
    const full = exact(expires, offset, host.string("clock") === "12h");
    const style = host.string("time_style");
    const shown = style === "exact" ? (expires <= now ? "Expired " : "Expires ") + full : relative;
    const cell = ui.muted(shown);
    line.push(style === "exact" || style === "relative" ? cell : ui.tip(cell, full));
  } else {
    line.push(ui.muted("Never expires"));
  }
  if (host.boolean("show_uses")) {
    const used = invite.max_uses === 0 ? `Used ${invite.uses}` : `Used ${invite.uses}/${invite.max_uses}`;
    line.push(ui.muted(`· ${used}`));
  }
  const row = ui.row(line);
  row.indent = 1;
  rows.push(row);
  return rows;
}

function toolbar(lead: Cell | undefined) {
  const refresh = ui.small(ui.secondary("refresh", "Refresh"));
  refresh.icon = "refresh";
  const create = ui.small(ui.primary("create", "Create"));
  create.icon = "plus";
  const revoke = ui.small(ui.danger("revoke", "Revoke all"));
  revoke.icon = "trash";
  const nextRevoke = ui.enabled(revoke, currentList.length !== 0);
  const cells: Cell[] = [];
  if (lead) cells.push(lead);
  cells.push(ui.at_end(refresh), ui.at_end(nextRevoke), ui.at_end(create));
  return ui.row(cells);
}

function inviteRows(lead: Cell | undefined) {
  const rows = [toolbar(lead)];
  const why = failed;
  if (why != null) {
    rows.push(ui.row([ui.muted(why)]));
  }
  if (!loaded && failed == null) {
    rows.push(ui.row([ui.spinner("Loading your friend codes")]));
  } else if (currentList.length === 0 && failed == null) {
    rows.push(ui.row([ui.muted("You don't have any friend codes yet.")]));
  }
  const now = appNowMs();
  for (const invite of currentList) {
    rows.push(...show(invite, now));
  }
  return rows;
}
/** The list for the Add Friend page's `friends.add` section. Nothing is asked of Discord when the page shows, so until the list was read it says to press Refresh. */
function friendsAdd() {
  const title = ui.title("Friend Codes");
  const rows: Row[] = [];
  if (loaded || failed != null || waiting) {
    rows.push(...inviteRows(title));
  } else {
    rows.push(toolbar(title), ui.row([ui.muted("Press Refresh to read your friend codes.")]));
  }
  return ui.tree(rows);
}

function page() {
  const rows = [
    ui.row([
      ui.muted(
        "Friend codes are links that let anyone who opens one send you a friend request. They expire, and Revoke all ends every one.",
      ),
    ]),
  ];
  rows.push(...inviteRows(ui.caption(`Friend codes · ${currentList.length}`)));
  rows.push(...formSections(SECTIONS));
  return ui.tree(rows);
}

function listDialog() {
  const title = loaded ? `Friend codes · ${currentList.length}` : "Friend codes";
  const rows = [ui.row([ui.title(title)])];
  rows.push(...inviteRows(undefined));
  ui.dialog(ui.tree(rows));
}

function confirmDialog() {
  ui.dialog(
    ui.tree([
      ui.row([ui.title("Revoke all friend codes?")]),
      ui.row([ui.muted(`Every one of your ${currentList.length} friend codes stops working.`)]),
      ui.dialog_buttons(["keep", "Cancel"], ["revoke_yes", "Revoke all"], "danger"),
    ]),
  );
}

function draw() {
  ui.set_slot("settings.page", page());
  ui.set_slot("friends.add", friendsAdd());
  if (confirming) {
    confirmDialog();
  } else if (dialogOpen) {
    listDialog();
  }
}

function withLook(force: boolean) {
  if (waiting) return;
  const now = appNowMs();
  if (force && fetchedAt !== 0 && Math.max(0, now - fetchedAt) < REFRESH_GAP * 1000) return;
  waiting = true;
  const answer = invites().ask(host, "list");
  if (answer != null) {
    handleReply("list", answer);
  }
}

function onCreate() {
  const answer = createInvite().ask(host, "create");
  if (answer != null) {
    handleReply("create", answer);
  }
}

function onRevoke() {
  const answer = revokeInvites().ask(host, "revoke");
  if (answer != null) {
    handleReply("revoke", answer);
  }
}

function onCopy(code: string, tag: string) {
  const text = link(host.string("link_form"), code);
  const answer = host.ask(
    "clipboard.write",
    {
      text,
    },
    tag,
  );
  if (answer != null) {
    handleReply(tag, answer);
  }
}

function handleReply(tag: string, answer: Answer) {
  if (tag === "locale") {
    if (answer !== "unsupported" && "ok" in answer) {
      const value = answer.ok;
      offset = asInteger(getField(value, "utc_offset_minutes")) ?? 0;
    }
  } else if (tag === "list") {
    waiting = false;
    if (answer !== "unsupported" && "ok" in answer) {
      const value = answer.ok;
      failed = undefined;
      loaded = true;
      fetchedAt = appNowMs();
      currentList = readInvites(value);
      retain(fresh, (code) => currentList.some((invite) => invite.code === code));
    } else {
      failed = hasField(answer, "denied")
        ? "Yapfast hasn't been allowed to read your friend codes."
        : "Couldn't read your friend codes; try Refresh in a moment.";
    }
    draw();
  } else if (tag === "create") {
    if (answer !== "unsupported" && "ok" in answer) {
      const value = answer.ok;
      const invite = readInvite(value);
      if (invite == null) {
        ui.toast_icon("Discord made no friend code.", "close");
        return;
      }
      const words = link(host.string("link_form"), invite.code);
      retain(currentList, (have) => have.code !== invite.code);
      fresh.push(invite.code);
      currentList.push(invite);
      failed = undefined;
      loaded = true;
      ui.toast_full(`Friend code made: ${words}`, "link", undefined, "");
      if (host.boolean("copy_new")) {
        onCopy(invite.code, "copied_new");
      }
      draw();
    } else {
      ui.toast_icon(`Couldn't make a friend code: ${refusal(answer) ?? ""}`, "close");
    }
  } else if (tag === "revoke") {
    if (answer !== "unsupported" && "ok" in answer) {
      currentList = [];
      fresh = [];
      failed = undefined;
      loaded = true;
      ui.toast_icon("All friend invites have been revoked.", "check");
      draw();
    } else {
      ui.toast_icon(`Couldn't revoke the friend codes: ${refusal(answer) ?? ""}`, "close");
    }
  } else if (tag === "copy") {
    if (!!(answer !== "unsupported" && "ok" in answer)) {
      ui.toast_icon("Friend code copied", "copy");
    } else {
      ui.toast_icon("Couldn't copy: press Copy again.", "close");
    }
  }
}

function closeConfirm() {
  confirming = false;
  if (dialogOpen) {
    listDialog();
  } else {
    ui.clear_slot("dialog");
  }
}

register({
  activate() {
    host.load(manifest);
    const answer = host.ask("app.locale", {}, "locale");
    if (answer != null) {
      handleReply("locale", answer);
    }
    ui.set_slot("settings.page", page());
    ui.set_slot("friends.add", friendsAdd());
  },
  input(input: Input) {
    if (input.kind === "dismissed" && input.slot === "dialog") {
      if (confirming) {
        confirming = false;
        if (dialogOpen) {
          listDialog();
        }
      } else {
        dialogOpen = false;
      }
    } else if (
      input.kind === "widget" &&
      (input.slot === "settings.page" || input.slot === "friends.add") &&
      input.id === "#opened"
    ) {
      withLook(false);
      draw();
    } else if (input.kind === "widget") {
      const id = input.id;
      if (id === "refresh") {
        withLook(true);
        draw();
      } else if (id === "create") {
        onCreate();
      } else if (id === "revoke") {
        if (currentList.length === 0) return;
        if (host.boolean("confirm_revoke")) {
          confirming = true;
          confirmDialog();
        } else {
          onRevoke();
        }
      } else if (id === "revoke_yes") {
        onRevoke();
        closeConfirm();
      } else if (id === "keep") {
        closeConfirm();
      } else {
        const candidate = filterValue(stripPrefix(id, "copy."), (code) => cleanCode(code));
        if (candidate != null) {
          const code = candidate;
          onCopy(code, "copy");
        }
      }
    }
  },
  command(command: Command): Reply {
    const mode = command.name;
    if (mode === "create-friend-invite") {
      onCreate();
    } else if (mode === "view-friend-invites") {
      dialogOpen = true;
      listDialog();
      withLook(false);
    } else if (mode === "revoke-friend-invites") {
      if (host.boolean("confirm_revoke") && !(loaded && currentList.length === 0)) {
        confirming = true;
        confirmDialog();
      } else {
        onRevoke();
      }
    }
    return "none";
  },
  event(batch) {
    if (!batch.results.length) return;
    const answers = host.absorb(batch);
    const touched = answers.touched();
    for (const [tag, answer] of answers.replies) {
      handleReply(tag, answer);
    }
    if (touched) {
      draw();
    }
  },
});
