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
import * as h from "../../kit/helpers";
import { Host, appNowMs } from "../../kit/host";
import * as uiLib from "../../kit/ui";

/** `YYYY-MM-DD HH:MM:SS` in UTC for Unix milliseconds. */
export function stamp(ms: number) {
  const secs = Math.trunc(ms / 1000);
  const entry = [Math.trunc(secs / 86_400), secs % 86_400] as const;
  const [days, rest] = entry;
  const z = Math.trunc(days) + 719_468;
  const era = h.div_euclid(z, 146_097);
  const doe = h.rem_euclid(z, 146_097);
  const yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  const doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  const mp = Math.trunc((5 * doy + 2) / 153);
  const day = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  const year = yoe + era * 400 + Number(month <= 2);
  return `${h.format(year, "04")}-${h.format(month, "02")}-${h.format(day, "02")} ${h.format(Math.trunc(rest / 3600), "02")}:${h.format(Math.trunc((rest % 3600) / 60), "02")}:${h.format(rest % 60, "02")}`;
}

export function author(message: MessageView) {
  return message.author.display_name ?? message.author.name;
}

/** Discord's own id for a message row (`d:<snowflake>`), without the prefix. */
export function messageId(id: string) {
  return h.discord_message_id(id);
}

/** The author's Discord id. */
export function authorId(message: MessageView) {
  return h.discord_person_id(message.author.id);
}

/** The messages as the file's text, oldest first. */
export function render(messages: any[], format: string, ids: boolean, attachments: boolean) {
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
      if (attachments && !h.is_empty(m.attachments)) {
        item.attachments = h.collect(h.map(h.iter(m.attachments), (a) => a.name));
      }
      if (m.edited) {
        item.edited = true;
      }
      return item;
    });
    return h.json_to_string_pretty(items) ?? "";
  }
  let out = "";
  for (const item of messages) {
    const m = item;
    const who = author(m);
    let tag;
    const entry = [ids, messageId(m.id)] as const;
    if (entry[0] === false) {
      tag = "";
    } else if (entry[0] === true && entry[1] != null) {
      const id = entry[1];
      tag = ` [${authorId(m)} / ${id}]`;
    } else if (entry[0] === true && entry[1] == null) {
      tag = ` [${authorId(m)}]`;
    }
    if (format === "markdown") {
      out += `**${who}** · ${stamp(m.at)}${tag}\n\n${m.body}\n`;
    } else {
      out += `[${stamp(m.at)}] ${who}${tag}: ${m.body}\n`;
    }
    if (attachments) {
      for (const nextItem of h.items(m.attachments)) {
        const a = nextItem;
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
  if (!(h.has(answer, "ok") && Array.isArray(answer.ok))) return [];
  const people = answer.ok;
  return h.collect(h.filter_map(h.iter(people), (person) => h.as_str(h.get(person, "name"))));
}

/** The original's contact list, as JSON. */
export function contactsJson(friends: string[], blocked: string[]) {
  return (
    h.json_to_string_pretty({
      friendsAdded: friends,
      blockedUsers: blocked,
      incomingFriendRequests: [],
      outgoingFriendRequests: [],
    }) ?? ""
  );
}

export class Export {
  host = new Host();
  room = "";

  /** The message the menu was opened on, as the menu named it. */
  target = "";

  /** The file being saved, and how many messages it holds, for the toast. */
  saving: any[] = [];

  /** Export Contacts: the friends and the blocked, as they come. */
  contacts: any[] = [];

  /** The settings page: the manifest's rows, then Export Contacts' button while it is on. */
  page() {
    let rows = [uiLib.row([uiLib.settings_form([])])];
    if (this.host.boolean("export_contacts")) {
      rows.push(
        uiLib.row([
          uiLib.setting(
            "Contacts",
            "Your friends and the people you blocked, as a JSON file.",
            uiLib.primary("contacts", "Export"),
          ),
        ]),
      );
    }
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  exportContacts() {
    this.contacts = [undefined, undefined];
    for (const item of [
      ["people.friends", "contacts.friends"],
      ["people.blocked", "contacts.blocked"],
    ]) {
      const [method, tag] = item;
      const answer = this.host.ask(method, {}, tag);
      if (answer != null) {
        this.handleReply(tag, answer);
      }
    }
  }

  contactsReady() {
    const contacts = this.contacts;
    if (!(contacts[0] != null && contacts[1] != null)) return;
    const [friends, blocked] = contacts;
    if (h.is_empty(friends) && h.is_empty(blocked)) {
      this.contacts = [undefined, undefined];
      return uiLib.toast("Couldn't export contacts: Yapfast hasn't loaded your friends list");
    }
    const text = contactsJson(friends, blocked);
    this.contacts = [undefined, undefined];
    const answer = this.host.ask(
      "files.save",
      {
        name: "contacts.json",
        text,
      },
      "contacts.saved",
    );
    if (answer != null) {
      this.handleReply("contacts.saved", answer);
    }
  }

  save(messages: any[], name: string) {
    if (messages.length === 0) {
      uiLib.toast("Failed to export message");
      return;
    }
    const format = this.host.string("format");
    const text = render(messages, format, this.host.boolean("ids"), this.host.boolean("attachments"));
    const file = `${name}.${extension(format)}`;
    this.saving = [file, messages.length];
    const answer = this.host.ask(
      "files.save",
      {
        name: file,
        text,
      },
      "saved",
    );
    if (answer != null) {
      this.handleReply("saved", answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    const entry = [tag, answer] as const;
    if (entry[0] !== "selected")
      if (entry[0] === "contacts.friends") {
        const nextAnswer = entry[1];
        this.contacts[0] = usernames(nextAnswer);
        this.contactsReady();
      } else if (entry[0] === "contacts.blocked") {
        const nextAnswer = entry[1];
        this.contacts[1] = usernames(nextAnswer);
        this.contactsReady();
      } else if (entry[0] === "contacts.saved" && h.has(entry[1], "ok")) {
        const value = entry[1].ok;
        if (h.as_bool(h.get(value, "saved")) ?? true) {
          uiLib.toast("Contacts exported successfully as contacts.json");
        }
      } else if (entry[0] === "contacts.saved" && (h.has(entry[1], "error") || h.has(entry[1], "denied"))) {
        const why = h.reason(entry[1]);
        uiLib.toast(`Couldn't export contacts: ${why}`);
      } else if (entry[0] === "saved" && h.has(entry[1], "ok")) {
        const value = entry[1].ok;
        const saved = h.as_bool(h.get(value, "saved")) ?? true;
        if (saved) {
          const saving = this.saving;
          const [file, count] = saving;
          const what = count === 1 ? "Message" : "Messages";
          uiLib.toast(`${what} exported successfully as ${file}`);
        }
      } else if (entry[0] === "saved" && (h.has(entry[1], "error") || h.has(entry[1], "denied"))) {
        uiLib.toast("Failed to export message");
      } else if (entry[0] === "get" && h.has(entry[1], "ok")) {
        const message = entry[1].ok;
        if (!h.failed(message)) {
          const now = appNowMs();
          const day = stamp(now > 0 ? now : h.get(message, "at"));
          const id = h.otherwise(messageId(this.target), () => messageId(h.get(message, "id"))) ?? "export";
          const name = `message-${id}-${day.slice(0, 10)}`;
          this.save([message], name);
        }
      } else if (entry[0] === "history" && h.has(entry[1], "ok")) {
        const value = entry[1].ok;
        const list = h.clone(h.get(value, "messages")) ?? value;
        const messages = list ?? [];
        h.sort_by_key(messages, (m) => m.at);
        this.save(messages, "messages");
      } else {
        const [nextTag, other] = entry;
        h.log_warn(`${nextTag}: ${h.format(other, "?")}`);
      }
  }

  activate() {
    this.host.load(manifest);
    this.page();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    const touched = answers.touched();
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
    if (touched) {
      this.page();
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      if (slot === "settings.page") {
        if (id === "contacts") {
          this.exportContacts();
        } else if (id === "#opened") {
          this.page();
        }
        return;
      }
    }
    if (input.kind !== "menu") return;
    const action = input.action;
    const target = input.target;
    if (action !== "export") return;
    if (this.room.length === 0) return;
    this.target = target;
    const room = this.room;
    const answer = this.host.ask(
      "messages.get",
      {
        room,
        message: target,
      },
      "get",
    );
    if (answer != null) {
      this.handleReply("get", answer);
    }
  }

  handleCommand(command: Command) {
    const room = h.otherwise(h.clone(command.room), () => this.room);
    if (h.is_empty(room))
      return {
        failed: {
          message: "Open a conversation first.",
        },
      };
    const count = h.clamp(command.options.count ?? 100, 1, 500);
    const answer = this.host.ask(
      "messages.history",
      {
        room,
        limit: count,
      },
      "history",
    );
    if (answer != null) {
      this.handleReply("history", answer);
    }
    return "none";
  }
}

const plugin = new Export();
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
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
