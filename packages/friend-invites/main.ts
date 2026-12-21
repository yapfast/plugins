import { parseDiscordTime, localDateTime } from "../../kit/calendar";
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
  asArray,
  asInteger,
  asString,
  asUnsigned,
  getField,
  hasField,
  isAsciiAlphanumeric,
  filterInPlace,
  stripPrefix,
} from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { invites, createInvite, revokeInvites } from "../../kit/friends";
import { Host, appNowMs } from "../../kit/host";
import { refusal } from "../../kit/request";
import * as ui from "../../kit/ui";
export const SECTIONS = [
  ["Links", ["copy_new", "link_form", "confirm_revoke"]],
  ["List", ["show_uses", "time_style", "clock"]],
];
export const REFRESH_GAP = 10;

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
  const matchedCode = asString(getField(value, "code"));
  const code = matchedCode != null && cleanCode(matchedCode) ? matchedCode : undefined;
  if (code == null) return;
  const expiresAt = asString(getField(value, "expires_at"));
  return {
    code,
    expires: expiresAt == null ? undefined : parseDiscordTime(expiresAt),
    uses: asUnsigned(getField(value, "uses")) ?? 0,
    max_uses: asUnsigned(getField(value, "max_uses")) ?? 0,
  };
}
export function readInvites(value: Json) {
  return (
    asArray(value)
      ?.map(readInvite)
      .filter((value) => value != null) ?? []
  );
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
    head.push(ui.solidBadge("NEW", "success"));
  }
  const copy = ui.small(ui.secondary(`copy.${invite.code}`, "Copy"));
  copy.icon = "copy";
  head.push(ui.atEnd(copy));
  const rows = [ui.row(head)];
  const line: Cell[] = [];
  const expires = invite.expires;
  if (expires != null) {
    const relative = until(expires, now);
    const full = localDateTime(expires, offset, host.string("clock") === "12h");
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
  cells.push(ui.atEnd(refresh), ui.atEnd(nextRevoke), ui.atEnd(create));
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
      ui.dialogButtons(["keep", "Cancel"], ["revoke_yes", "Revoke all"], "danger"),
    ]),
  );
}
function draw() {
  ui.setSlot("settings.page", page());
  ui.setSlot("friends.add", friendsAdd());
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
      filterInPlace(fresh, (code) => currentList.some((invite) => invite.code === code));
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
        ui.toastIcon("Discord made no friend code.", "close");
        return;
      }
      const words = link(host.string("link_form"), invite.code);
      filterInPlace(currentList, (have) => have.code !== invite.code);
      fresh.push(invite.code);
      currentList.push(invite);
      failed = undefined;
      loaded = true;
      ui.toastFull(`Friend code made: ${words}`, "link", undefined, "");
      if (host.boolean("copy_new")) {
        onCopy(invite.code, "copied_new");
      }
      draw();
    } else {
      ui.toastIcon(`Couldn't make a friend code: ${refusal(answer) ?? ""}`, "close");
    }
  } else if (tag === "revoke") {
    if (answer !== "unsupported" && "ok" in answer) {
      currentList = [];
      fresh = [];
      failed = undefined;
      loaded = true;
      ui.toastIcon("All friend invites have been revoked.", "check");
      draw();
    } else {
      ui.toastIcon(`Couldn't revoke the friend codes: ${refusal(answer) ?? ""}`, "close");
    }
  } else if (tag === "copy") {
    if (!!(answer !== "unsupported" && "ok" in answer)) {
      ui.toastIcon("Friend code copied", "copy");
    } else {
      ui.toastIcon("Couldn't copy: press Copy again.", "close");
    }
  }
}
function closeConfirm() {
  confirming = false;
  if (dialogOpen) {
    listDialog();
  } else {
    ui.clearSlot("dialog");
  }
}
register({
  activate() {
    host.load(manifest);
    const answer = host.ask("app.locale", {}, "locale");
    if (answer != null) {
      handleReply("locale", answer);
    }
    ui.setSlot("settings.page", page());
    ui.setSlot("friends.add", friendsAdd());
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
        const matchedCode2 = stripPrefix(id, "copy.");
        const candidate = matchedCode2 != null && cleanCode(matchedCode2) ? matchedCode2 : undefined;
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
