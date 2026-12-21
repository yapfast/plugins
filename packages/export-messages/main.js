import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export function stamp(ms) {
  let secs = Math.trunc(ms / 1000);
  let value1 = [Math.trunc(secs / 86_400), secs % 86_400];
  let days = value1[0];
  let rest = value1[1];
  let z = h.integer(days) + 719_468;
  let era = h.div_euclid(z, 146_097);
  let doe = h.rem_euclid(z, 146_097);
  let yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  let doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  let mp = Math.trunc((5 * doy + 2) / 153);
  let day = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  let month2;
  if (mp < 10) {
    month2 = mp + 3;
  } else {
    month2 = mp - 9;
  }

  let year = yoe + era * 400 + Number(month2 <= 2);
  return `${h.format(year, "04")}-${h.format(month2, "02")}-${h.format(day, "02")} ${h.format(Math.trunc(rest / 3600), "02")}:${h.format(Math.trunc((rest % 3600) / 60), "02")}:${h.format(rest % 60, "02")}`;
}
export function author(message) {
  return message.author.display_name ?? message.author.name;
}
export function message_id(id) {
  return h.discord_message_id(id);
}
export function author_id(message) {
  return h.discord_person_id(message.author.id);
}
export function render(messages, format, ids, attachments) {
  if (h.equal(format, "json")) {
    let items = h.collect(
      h.map(h.iter(messages), (m) => {
        let item = { time: stamp(m.at), author: author(m), content: m.body };
        if (ids) {
          {
            let value3;
            let id;
            if (((value3 = message_id(m.id)), value3 != null) && ((id = value3), true)) {
              item["id"] = id;
            }
          }
          item["author_id"] = author_id(m);
        }

        if (attachments && !h.is_empty(m.attachments)) {
          item["attachments"] = h.collect(h.map(h.iter(m.attachments), (a) => a.name));
        }

        if (m.edited) {
          item["edited"] = true;
        }

        return item;
      }),
    );
    return h.json_to_string_pretty(items) ?? "";
  }

  let out = "";
  for (const item4 of h.items(messages)) {
    let m = item4;
    let who = author(m);
    let tag5;
    {
      const value6 = [ids, message_id(m.id)];
      if (value6[0] === false) {
        tag5 = "";
      } else if (value6[0] === true && value6[1] != null) {
        let id = value6[1];
        tag5 = ` [${author_id(m)} / ${id}]`;
      } else if (value6[0] === true && value6[1] == null) {
        tag5 = ` [${author_id(m)}]`;
      }
    }
    if (h.equal(format, "markdown")) {
      out += `**${who}** · ${stamp(m.at)}${tag5}\n\n${m.body}\n`;
    } else {
      out += `[${stamp(m.at)}] ${who}${tag5}: ${m.body}\n`;
    }

    if (attachments) {
      for (const item7 of h.items(m.attachments)) {
        let a = item7;
        out += (() => {
          if (h.equal(format, "markdown")) {
            return `\n- attachment: ${a.name}\n`;
          } else {
            return `    attachment: ${a.name}\n`;
          }
        })();
      }
    }

    if (h.equal(format, "markdown")) {
      out += "\n---\n\n";
    }
  }
  return out;
}
export function extension(format) {
  const value8 = format;
  if (value8 === "markdown") {
    return "md";
  } else if (value8 === "json") {
    return "json";
  } else {
    return "txt";
  }
}
export function usernames(answer) {
  let value9 = answer;
  if (!(h.has(value9, "ok") && Array.isArray(value9.ok))) {
    return [];
  }
  let people = value9.ok;
  return h.collect(h.filter_map(h.iter(people), (person) => h.map(h.as_str(person?.["name"]), h.to_owned)));
}
export function contacts_json(friends, blocked) {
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
  host = new hostLib.Host();
  room = "";
  target = "";
  saving = [];
  contacts = [];
  $page() {
    let rows = [uiLib.row([uiLib.settings_form([])])];
    if (this.host.boolean("export_contacts")) {
      rows = h.append(
        rows,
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
  $export_contacts() {
    this.contacts = [undefined, undefined];
    for (const item10 of h.items([
      ["people.friends", "contacts.friends"],
      ["people.blocked", "contacts.blocked"],
    ])) {
      let method = item10[0];
      let tag = item10[1];
      {
        let answer = this.host.ask(method, {}, tag);
        if (answer != null) {
          this.$reply(tag, answer);
        }
      }
    }
  }
  $contacts_ready() {
    let value12 = this.contacts;
    if (!(value12[0] != null && value12[1] != null)) {
      return;
    }
    let friends = value12[0];
    let blocked = value12[1];
    if (h.is_empty(friends) && h.is_empty(blocked)) {
      this.contacts = [undefined, undefined];
      return uiLib.toast("Couldn't export contacts: Yapfast hasn't loaded your friends list");
    }

    let text = contacts_json(friends, blocked);
    this.contacts = [undefined, undefined];
    {
      let answer = this.host.ask("files.save", { name: "contacts.json", text: text }, "contacts.saved");
      if (answer != null) {
        this.$reply("contacts.saved", answer);
      }
    }
  }
  $save(messages, name) {
    if (h.is_empty(messages)) {
      uiLib.toast("Failed to export message");
      return;
    }

    let format = this.host.string("format");
    let text = render(messages, format, this.host.boolean("ids"), this.host.boolean("attachments"));
    let file = `${name}.${extension(format)}`;
    this.saving = [h.clone(file), h.len(messages)];
    {
      let answer = this.host.ask("files.save", { name: file, text: text }, "saved");
      if (answer != null) {
        this.$reply("saved", answer);
      }
    }
  }
  $reply(tag, answer) {
    const value15 = [h.as_str(tag), answer];
    if (value15[0] === "selected") {
    } else if (value15[0] === "contacts.friends") {
      let answer16 = value15[1];

      this.contacts[0] = usernames(answer16);
      this.$contacts_ready();
    } else if (value15[0] === "contacts.blocked") {
      let answer17 = value15[1];

      this.contacts[1] = usernames(answer17);
      this.$contacts_ready();
    } else if (value15[0] === "contacts.saved" && h.has(value15[1], "ok")) {
      let value = value15[1].ok;

      if (h.as_bool(value?.["saved"]) ?? true) {
        uiLib.toast("Contacts exported successfully as contacts.json");
      }
    } else if (
      value15[0] === "contacts.saved" &&
      (h.has(value15[1], "error") || h.has(value15[1], "denied"))
    ) {
      let why = value15[1].error?.message ?? value15[1].denied?.reason;
      uiLib.toast(`Couldn't export contacts: ${why}`);
    } else if (value15[0] === "saved" && h.has(value15[1], "ok")) {
      let value = value15[1].ok;
      {
        let saved = h.as_bool(value?.["saved"]) ?? true;
        if (saved) {
          let value18 = this.saving;
          let file = value18[0];
          let count = value18[1];
          let what19;
          if (h.equal(count, 1)) {
            what19 = "Message";
          } else {
            what19 = "Messages";
          }

          uiLib.toast(`${what19} exported successfully as ${file}`);
        }
      }
    } else if (value15[0] === "saved" && (h.has(value15[1], "error") || h.has(value15[1], "denied"))) {
      uiLib.toast("Failed to export message");
    } else if (value15[0] === "get" && h.has(value15[1], "ok")) {
      let value = value15[1].ok;

      let value20;
      let message;
      if (((value20 = value), !h.failed(value20)) && ((message = value20), true)) {
        let now = hostLib.now_ms();
        let day = stamp(
          (() => {
            if (now > 0) {
              return now;
            } else {
              return message.at;
            }
          })(),
        );
        let id = h.otherwise(message_id(this.target), () => message_id(message.id)) ?? "export";
        let name = `message-${id}-${day.slice(0, 10)}`;
        this.$save([message], name);
      }
    } else if (value15[0] === "history" && h.has(value15[1], "ok")) {
      let value = value15[1].ok;
      {
        let list = h.clone(h.get(value, "messages")) ?? value;
        let messages = list ?? [];
        h.sort_by_key(messages, (m) => m.at);
        this.$save(messages, "messages");
      }
    } else {
      let tag21 = value15[0];
      let other = value15[1];
      h.log_warn(`${tag21}: ${h.format(other, "?")}`);
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let touched = answers.touched();
    for (const item22 of h.items(answers.replies)) {
      let tag = item22[0];
      let answer = item22[1];
      this.$reply(tag, answer);
    }
    if (touched) {
      this.$page();
    }
  }
  $event(_ctx, event) {
    {
      let value23;
      if (((value23 = event), value23?.kind === "room_selected")) {
        this.room = event.room ?? "";
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    {
      let value24;
      let slot;
      let id;
      if (
        ((value24 = input), value24?.kind === "widget") &&
        ((slot = value24.slot), true) &&
        ((id = value24.id), true) &&
        h.equal(slot, "settings.page")
      ) {
        {
          const value25 = h.as_str(id);
          if (value25 === "contacts") {
            this.$export_contacts();
          } else if (value25 === "#opened") {
            this.$page();
          } else {
          }
        }
        return;
      }
    }
    let value26 = input;
    if (!(value26?.kind === "menu")) {
      return;
    }
    let action = value26.action;
    let target = value26.target;
    if (!h.equal(action, "export")) {
      return;
    }

    if (h.is_empty(this.room)) {
      return;
    }

    this.target = h.clone(target);
    let room = h.clone(this.room);
    {
      let answer = this.host.ask("messages.get", { room: room, message: target }, "get");
      if (answer != null) {
        this.$reply("get", answer);
      }
    }
  }
  $command(_ctx, command) {
    let room = h.otherwise(h.clone(command.room), () => h.clone(this.room));
    if (h.is_empty(room)) {
      return { failed: { message: "Open a conversation first." } };
    }

    let count = h.clamp(command.options["count"] ?? 100, 1, 500);
    {
      let answer = this.host.ask("messages.history", { room: room, limit: count }, "history");
      if (answer != null) {
        this.$reply("history", answer);
      }
    }
    return "none";
  }
}
const plugin = new Export();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  command(command) {
    return plugin.$command({}, command);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
