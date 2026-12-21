import { civilFromDays, twoDigits } from "../../kit/calendar";
import {
  register,
  type Answer,
  type Batch,
  type Command,
  type Event,
  type Fields,
  type MessageView,
} from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  asString,
  discordMessageId,
  discordPersonId as personId,
  getField,
  logWarn,
  answerReason,
} from "../../kit/helpers";
import { Host, appNowMs } from "../../kit/host";
import * as ui from "../../kit/ui";

/** `YYYY-MM-DD HH:MM:SS` in UTC for Unix milliseconds. */
export function stamp(ms: number) {
  const secs = Math.trunc(ms / 1000);
  const [days, rest] = [Math.trunc(secs / 86_400), secs % 86_400];
  const [year, month, day] = civilFromDays(days);
  return `${String(year).padStart(4, "0")}-${twoDigits(month)}-${twoDigits(day)} ${twoDigits(Math.trunc(rest / 3600))}:${twoDigits(Math.trunc((rest % 3600) / 60))}:${twoDigits(rest % 60)}`;
}
export function author(message: MessageView) {
  return message.author.display_name ?? message.author.name;
}

/** Discord's own id for a message row (`d:<snowflake>`), without the prefix. */
export function messageId(id: string) {
  return discordMessageId(id);
}

/** The author's Discord id. */
export function authorId(message: MessageView) {
  return personId(message.author.id);
}

/** The messages as the file's text, oldest first. */
export function render(messages: MessageView[], format: string, ids: boolean, attachments: boolean) {
  if (format === "json") {
    const items = messages.map((m) => {
      const item: Fields = {
        time: stamp(m.at),
        author: author(m),
        content: m.body,
      };
      if (ids) {
        const messageIdResult = messageId(m.id);
        if (messageIdResult != null) {
          const id = messageIdResult;
          item.id = id;
        }
        item.author_id = authorId(m);
      }
      if (attachments && m.attachments?.length) {
        item.attachments = m.attachments.map((file) => file.name);
      }
      if (m.edited) {
        item.edited = true;
      }
      return item;
    });
    return JSON.stringify(items, null, 2) ?? "";
  }
  let out = "";
  for (const m of messages) {
    const who = author(m);
    const id = messageId(m.id);
    const tag = ids ? ` [${authorId(m)}${id != null ? " / " + id : ""}]` : "";
    if (format === "markdown") {
      out += `**${who}** · ${stamp(m.at)}${tag}\n\n${m.body}\n`;
    } else {
      out += `[${stamp(m.at)}] ${who}${tag}: ${m.body}\n`;
    }
    if (attachments) {
      for (const a of m.attachments ?? []) {
        out += format === "markdown" ? `\n- attachment: ${a.name}\n` : `    attachment: ${a.name}\n`;
      }
    }
    if (format === "markdown") {
      out += "\n---\n\n";
    }
  }
  return out;
}
export function extension(format: string) {
  if (format === "markdown") return "md";
  if (format === "json") return "json";
  return "txt";
}

/** Usernames from `people.friends` or `people.blocked`. */
export function usernames(answer: Answer) {
  if (!(answer !== "unsupported" && "ok" in answer && Array.isArray(answer.ok))) return [];
  const people = answer.ok;
  return people.map((person) => asString(getField(person, "name"))).filter((value) => value != null);
}

/** The original's contact list, as JSON. */
export function contactsJson(friends: string[], blocked: string[]) {
  return (
    JSON.stringify(
      {
        friendsAdded: friends,
        blockedUsers: blocked,
        incomingFriendRequests: [],
        outgoingFriendRequests: [],
      },
      null,
      2,
    ) ?? ""
  );
}
const host = new Host();
let currentRoom = "";
/** The message the menu was opened on, as the menu named it. */
let currentTarget = "";
/** The file being saved, and how many messages it holds, for the toast. */
let currentSaving: [string, number] = ["", 0];
/** Export Contacts: the friends and the blocked, as they come. */
let currentContacts: [string[]?, string[]?] = [];
/** The settings page: the manifest's rows, then Export Contacts' button while it is on. */
function page() {
  const rows = [ui.row([ui.settingsForm([])])];
  if (host.boolean("export_contacts")) {
    rows.push(
      ui.row([
        ui.setting(
          "Contacts",
          "Your friends and the people you blocked, as a JSON file.",
          ui.primary("contacts", "Export"),
        ),
      ]),
    );
  }
  ui.setSlot("settings.page", ui.tree(rows));
}
function exportContacts() {
  currentContacts = [undefined, undefined];
  for (const [method, tag] of [
    ["people.friends", "contacts.friends"],
    ["people.blocked", "contacts.blocked"],
  ]) {
    const answer = host.ask(method, {}, tag);
    if (answer != null) {
      handleReply(tag, answer);
    }
  }
}
function contactsReady() {
  const contacts = currentContacts;
  if (!(contacts[0] != null && contacts[1] != null)) return;
  const [friends, blocked] = contacts;
  if (friends.length === 0 && blocked.length === 0) {
    currentContacts = [undefined, undefined];
    return ui.toast("Couldn't export contacts: Yapfast hasn't loaded your friends list");
  }
  const text = contactsJson(friends, blocked);
  currentContacts = [undefined, undefined];
  const answer = host.ask(
    "files.save",
    {
      name: "contacts.json",
      text,
    },
    "contacts.saved",
  );
  if (answer != null) {
    handleReply("contacts.saved", answer);
  }
}
function save(messages: MessageView[], name: string) {
  if (messages.length === 0) {
    ui.toast("Failed to export message");
    return;
  }
  const format = host.string("format");
  const text = render(messages, format, host.boolean("ids"), host.boolean("attachments"));
  const file = `${name}.${extension(format)}`;
  currentSaving = [file, messages.length];
  const answer = host.ask(
    "files.save",
    {
      name: file,
      text,
    },
    "saved",
  );
  if (answer != null) {
    handleReply("saved", answer);
  }
}
function handleReply(tag: string, answer: Answer) {
  if (tag === "selected") return;
  if (tag === "contacts.friends" || tag === "contacts.blocked") {
    currentContacts[tag === "contacts.friends" ? 0 : 1] = usernames(answer);
    contactsReady();
    return;
  }
  if (answer === "unsupported" || !("ok" in answer)) {
    const why = answerReason(answer);
    if (tag === "contacts.saved" && why != null) ui.toast(`Couldn't export contacts: ${why}`);
    else if (tag === "saved" && why != null) ui.toast("Failed to export message");
    else logWarn(`${tag}: ${JSON.stringify(answer)}`);
    return;
  }
  const value = answer.ok;
  if (tag === "contacts.saved" || tag === "saved") {
    if (getField(value, "saved") === false) return;
    if (tag === "contacts.saved") ui.toast("Contacts exported successfully as contacts.json");
    else {
      const [file, count] = currentSaving;
      ui.toast(`${count === 1 ? "Message" : "Messages"} exported successfully as ${file}`);
    }
  } else if (tag === "get" && value && typeof value === "object" && !Array.isArray(value)) {
    const message = getField(answer, "ok");
    const now = appNowMs();
    const day = stamp(now > 0 ? now : message.at).slice(0, 10);
    const id = messageId(currentTarget) ?? messageId(message.id) ?? "export";
    save([message], `message-${id}-${day}`);
  } else if (tag === "history") {
    const list = getField(value, "messages") ?? value;
    const messages: MessageView[] = Array.isArray(list) ? list : [];
    messages.sort((a, b) => a.at - b.at);
    save(messages, "messages");
  }
}
function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  const touched = answers.touched();
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
  if (touched) {
    page();
  }
}
function handleEvent(event: Event) {
  if (event?.kind === "room_selected") {
    currentRoom = event.room ?? "";
  }
}
register({
  activate() {
    host.load(manifest);
    page();
  },
  input(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      if (slot === "settings.page") {
        if (id === "contacts") {
          exportContacts();
        } else if (id === "#opened") {
          page();
        }
        return;
      }
    }
    if (input.kind !== "menu") return;
    const action = input.action;
    const target = input.target;
    if (action !== "export") return;
    if (currentRoom.length === 0) return;
    currentTarget = target;
    const room = currentRoom;
    const answer = host.ask(
      "messages.get",
      {
        room,
        message: target,
      },
      "get",
    );
    if (answer != null) {
      handleReply("get", answer);
    }
  },
  command(command: Command) {
    const room = command.room ?? currentRoom;
    if (room.length === 0)
      return {
        failed: {
          message: "Open a conversation first.",
        },
      };
    const count = Math.min(500, Math.max(1, Number(command.options.count ?? 100)));
    const answer = host.ask(
      "messages.history",
      {
        room,
        limit: count,
      },
      "history",
    );
    if (answer != null) {
      handleReply("history", answer);
    }
    return "none";
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
