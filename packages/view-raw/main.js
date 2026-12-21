import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const CELL_BYTES = 3900;
export const MAX_CELLS = 24;
export const SENSITIVE = [
  "email",
  "phone",
  "storeCountry",
  "store_country",
  "personalConnectionId",
  "personal_connection_id",
];
export const LOGGER = [
  "editHistory",
  "edit_history",
  "deleted",
  "firstEditTimestamp",
  "first_edit_timestamp",
];
export function strip(value, keys) {
  let object = h.as_object_mut(value);
  if (object != null) {
    for (const item2 of h.items(keys)) {
      let key = item2;
      h.remove(object, key);
    }
  }
}
export function canonical(data) {
  const value3 = data;
  if (Array.isArray(value3)) {
    let items = value3;
    h.for_each(h.iter(items), canonical);
  } else if (h.object(value3)) {
    let object = value3;

    {
      let value4;
      let room;
      if (
        ((value4 = h.map(
          h.filter(h.and_then(h.get(object, "room"), h.as_str), (room) => h.starts_with(room, "discord:")),
          h.to_owned,
        )),
        value4 != null) &&
        ((room = value4), true)
      ) {
        h.remove(object, "room");
        {
          let value5;
          let server;
          let channel;
          if (
            ((value5 = textLib.room_parts(room)), value5 != null) &&
            ((server = value5[0]), true) &&
            ((channel = value5[1]), true)
          ) {
            h.insert(object, "channel_id", channel);
            if (!h.equal(server, "@me")) {
              h.insert(object, "guild_id", server);
            }
          }
        }
      }
    }
    for (const item6 of h.items(h.iter(object))) {
      let key = item6[0];
      let value = item6[1];
      {
        const value7 = [h.as_str(key), h.map(h.as_str(value), bare_id)];
        if (
          (value7[0] === "id" || value7[0] === "reply_to" || value7[0] === "message") &&
          value7[1] != null
        ) {
          let id = value7[1];
          object[key] = id;
        } else {
          canonical(value);
        }
      }
    }
  } else {
  }
}
export function bare_id(id) {
  {
    let value8;
    let channel;
    if (
      ((value8 = h.filter(textLib.room_parts(id), (arg9) => h.starts_with(id, "discord:"))),
      value8 != null) &&
      ((channel = value8[1]), true)
    ) {
      return channel;
    }
  }
  return h.otherwise(h.strip_prefix(id, "discord:"), () => h.strip_prefix(id, "d:")) ?? id;
}
export function chunks(text) {
  let out = [];
  let current = "";
  let cut = false;
  for (const item10 of h.items(h.split(text, "\n"))) {
    let line = item10;
    let rest = line;
    while (true) {
      let room = h.saturating_sub(CELL_BYTES, h.len(current) + 1);
      if (h.len(rest) <= room) {
        if (!h.is_empty(current)) {
          current = h.append(current, "\n");
        }

        current += rest;
        break;
      }

      if (!h.is_empty(current) && h.len(rest) <= CELL_BYTES) {
        out = h.append(
          out,
          h.take(current, (next) => (current = next)),
        );
        continue;
      }

      let room11;
      if (h.is_empty(current)) {
        room11 = CELL_BYTES;
      } else {
        room11 = room;
      }

      let end = Math.min(room11, h.len(rest));
      while (end > 0 && !h.is_char_boundary(rest, end)) {
        end -= 1;
      }

      if (h.equal(end, 0)) {
        out = h.append(
          out,
          h.take(current, (next) => (current = next)),
        );
        continue;
      }

      if (!h.is_empty(current)) {
        current = h.append(current, "\n");
      }

      current += rest.slice(0, end);
      out = h.append(
        out,
        h.take(current, (next) => (current = next)),
      );
      rest = rest.slice(end, undefined);
    }

    if (h.len(out) >= MAX_CELLS) {
      cut = true;
      break;
    }
  }
  if (!h.is_empty(current) && h.len(out) < MAX_CELLS) {
    out = h.append(out, current);
  } else {
    if (!h.is_empty(current)) {
      cut = true;
    }
  }

  if (cut) {
    h.truncate(out, MAX_CELLS);
    out = h.append(out, "… cut short here: Copy has all of it");
  }

  return out;
}
export class ViewRaw {
  host = new hostLib.Host();
  room = "";
  open = 0;
  kind = "";
  data = undefined;
  content = undefined;
  shown = false;
  role = "";
  $open_room() {
    return h.clone(this.room);
  }
  $json() {
    return (
      JSON.stringify(
        this.data,
        (_, v) => (h.object(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => h.cmp(a, b))) : v),
        2,
      ) ?? ""
    );
  }
  $page() {
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Message toolbar", [form(["hover_button", "click_method"])]);
    rows = h.extended(
      rows,
      uiLib.group("Menu rows", [
        form(["message_menu", "user_menu", "profile_menu", "channel_menu", "server_menu", "role_menu"]),
      ]),
    );
    rows = h.extended(rows, uiLib.group("Data", [form(["strip_sensitive_data"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $draw_button() {
    if (this.host.boolean("hover_button")) {
      let value12 = (() => {
        if (h.equal(this.host.string("click_method"), "copy")) {
          return ["copy", "Copy raw content"];
        } else {
          return ["code", "View raw"];
        }
      })();
      let icon = value12[0];
      let label = value12[1];
      uiLib.set_slot(
        "message.actions",
        uiLib.tree([uiLib.row([uiLib.tip(uiLib.icon_button("raw", icon, label), label)])]),
      );
    } else {
      uiLib.clear_slot("message.actions");
    }
  }
  $show() {
    this.shown = true;
    canonical(this.data);
    let json = this.$json();
    let rows = [uiLib.row([uiLib.title(`Raw ${this.kind} Data`)])];
    {
      let value13;
      let content;
      if (
        ((value13 = h.filter(this.content, (c) => !h.is_empty(c))), value13 != null) &&
        ((content = value13), true)
      ) {
        rows = h.append(rows, uiLib.row([uiLib.caption("Message Content")]));
        rows = h.extended(
          rows,
          h.map(h.iter(chunks(content)), (c) => uiLib.row([uiLib.code(c)])),
        );
        rows = h.append(rows, uiLib.row([uiLib.caption("Message Data")]));
      }
    }
    rows = h.extended(
      rows,
      h.map(h.iter(chunks(json)), (c) => uiLib.row([uiLib.code(c)])),
    );
    let buttons = [uiLib.secondary("copy_data", `Copy ${this.kind} Data`)];
    if (h.is_some_and(this.content, (c) => !h.is_empty(c))) {
      buttons = h.append(buttons, uiLib.secondary("copy_content", "Copy raw content"));
    }

    rows = h.append(rows, uiLib.end_buttons(buttons));
    uiLib.dialog(uiLib.tree(rows));
  }
  $fail(what) {
    uiLib.toast(`Couldn't read the raw data of ${what}`);
  }
  $reset(kind) {
    this.open += 1;
    this.kind = kind;
    this.data = null;
    this.content = undefined;
    this.shown = false;
    this.role = h.clear(this.role);
  }
  $ask(method, payload, part) {
    let tag = `${this.open}:${part}`;
    {
      let answer = this.host.ask(method, payload, tag);
      if (answer != null) {
        this.$reply(tag, answer);
      }
    }
  }
  $message(target, copy) {
    this.$reset("Message");
    let room = this.$open_room();
    this.$ask(
      "messages.get",
      { room: room, message: target },
      (() => {
        if (copy) {
          return "copy";
        } else {
          return "message";
        }
      })(),
    );
  }
  $start(action, target) {
    let strip_server = (room) =>
      h.filter(
        h.map(textLib.room_parts(room), (arg15) => {
          let server = arg15[0];
          return server;
        }),
        (s) => !h.equal(s, "@me"),
      );
    {
      const value16 = action;
      if (value16 === "message") {
        this.$message(target, false);
      } else if (value16 === "message_copy") {
        this.$message(target, true);
      } else if (value16 === "user") {
        this.$reset("User");
        this.$ask("people.get", { person: target }, "user");
      } else if (value16 === "profile") {
        this.$reset("Profile");
        let payload = { person: target };
        let room = this.$open_room();
        {
          let server = strip_server(room);
          if (server != null) {
            payload["server"] = server;
          }
        }
        this.$ask("people.profile", payload, "profile");
      } else if (value16 === "channel") {
        this.$reset("Channel");
        this.$ask("rooms.get", { room: target }, "channel");
      } else if (value16 === "server") {
        this.$reset("Server");
        let id = textLib.discord_id(target) ?? target;
        this.$ask("servers.list", {}, `server:${id}`);
        this.$ask("servers.details", { server: id }, "details");
      } else if (value16 === "role") {
        this.$reset("Role");
        let value18 = textLib.role_target(target);
        let server = value18[0];
        let role = value18[1];
        this.role = textLib.discord_id(role) ?? role;
        {
          const value19 = server;
          if (value19 != null) {
            let server20 = value19;
            {
              let server21 = textLib.discord_id(server20) ?? server20;
              this.$ask("servers.details", { server: server21 }, "role");
            }
          } else if (value19 == null) {
            uiLib.toast("Open the role from a server to view its raw data");
          }
        }
      } else {
      }
    }
  }
  $reply(tag, answer) {
    let value22 = h.split_once(tag, ":");
    if (!(value22 != null)) {
      return;
    }
    let generation = value22[0];
    let part = value22[1];
    if (!h.equal(h.ok(h.parse(generation)), this.open)) {
      return;
    }

    let value23 = answer;
    if (!h.has(value23, "ok")) {
      if (!this.shown) {
        this.$fail(`that ${this.kind.toLowerCase()}`);
      }

      return;
    }
    let value = value23.ok;
    if (value == null) {
      if (!this.shown) {
        this.$fail(`that ${this.kind.toLowerCase()}`);
      }

      return;
    }

    let strip_private = this.host.boolean("strip_sensitive_data");
    {
      const value24 = part;
      if (value24 === "message" || value24 === "copy") {
        strip(value, LOGGER);
        {
          let value25;
          let author;
          if (
            strip_private &&
            ((value25 = h.get_mut(value, "author")), value25 != null) &&
            ((author = value25), true)
          ) {
            strip(author, SENSITIVE);
          }
        }
        let raw =
          h.filter(h.as_str(value?.["body_raw"]), (b) => !h.is_empty(b)) ?? h.as_str(value?.["body"]) ?? "";
        if (h.equal(part, "copy")) {
          if (h.is_empty(raw)) {
            uiLib.toast("Can't copy empty message.");
          } else {
            hostLib.post("clipboard.write", { text: raw });
            uiLib.toast_icon("Content copied to clipboard!", "check");
          }

          return;
        }

        this.content = raw;
        this.data = value;
      } else if (value24 === "user" || value24 === "profile") {
        if (strip_private) {
          strip(value, SENSITIVE);
        }

        this.data = value;
      } else if (value24 === "channel") {
        this.data = value;
      } else if (value24 === "details") {
        if (!h.is_object(this.data)) {
          this.data = {};
        }

        {
          let value26;
          let into;
          let from;
          if (
            ((value26 = [h.as_object_mut(this.data), h.as_object(value)]),
            value26[0] != null && value26[1] != null) &&
            ((into = value26[0]), true) &&
            ((from = value26[1]), true)
          ) {
            for (const item27 of h.items(from)) {
              let key = item27[0];
              let item = item27[1];
              h.insert(into, h.clone(key), h.clone(item));
            }
          }
        }
      } else if (value24 === "role") {
        let value28 = h.and_then(h.as_array(value?.["roles"]), (all) =>
          h.find(h.iter(all), (r) => h.equal(h.as_str(r?.["id"]), h.as_str(this.role))),
        );
        if (!(value28 != null)) {
          this.$fail("that role");
          return;
        }
        let found = value28;
        this.data = h.clone(found);
      } else {
        let other = value24;
        {
          let value29 = h.strip_prefix(other, "server:");
          if (!(value29 != null)) {
            return;
          }
          let id = value29;
          let value30 = h.and_then(h.as_array(value), (all) =>
            h.find(h.iter(all), (s) => h.equal(h.as_str(s?.["id"]), id)),
          );
          if (!(value30 != null)) {
            if (!this.shown) {
              this.$fail("that server");
            }

            return;
          }
          let found = value30;
          let merged = h.clone(found);
          {
            let value31;
            let into;
            let old;
            if (
              ((value31 = [h.as_object_mut(merged), h.as_object(this.data)]),
              value31[0] != null && value31[1] != null) &&
              ((into = value31[0]), true) &&
              ((old = value31[1]), true)
            ) {
              for (const item32 of h.items(old)) {
                let key = item32[0];
                let item = item32[1];
                h.insert(into, h.clone(key), h.clone(item));
              }
            }
          }
          this.data = merged;
        }
      }
    }
    this.$show();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$draw_button();
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.$draw_button();
      this.$page();
    }

    for (const item33 of h.items(answers.replies)) {
      let tag = item33[0];
      let answer = item33[1];
      this.$reply(tag, answer);
    }
  }
  $event(_ctx, event) {
    {
      let value34;
      if (((value34 = event), value34?.kind === "room_selected")) {
        this.room = event.room ?? "";
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    const value35 = input;
    if (value35?.kind === "menu") {
      let action = value35.action;
      let target = value35.target;
      this.$start(action, target);
    } else if (
      value35?.kind === "widget" &&
      (() => {
        let slot = value35.slot;
        let id = value35.id;
        let subject = value35.subject;
        return h.equal(slot, "message.actions") && h.equal(id, "raw");
      })()
    ) {
      let slot = value35.slot;
      let id = value35.id;
      let subject = value35.subject;
      {
        let copy = h.equal(this.host.string("click_method"), "copy");
        this.$message(subject, copy);
      }
    } else if (
      value35?.kind === "widget" &&
      (() => {
        let slot = value35.slot;
        let id = value35.id;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value35.slot;
      let id = value35.id;

      if (h.equal(id, "#opened")) {
        this.$page();
      }
    } else if (
      value35?.kind === "widget" &&
      (() => {
        let slot = value35.slot;
        let id = value35.id;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value35.slot;
      let id = value35.id;
      {
        const value36 = h.as_str(id);
        if (value36 === "copy_data" && (() => !(this.data == null))()) {
          hostLib.post("clipboard.write", { text: this.$json() });
          uiLib.toast_icon(`${this.kind} data copied to clipboard!`, "check");
        } else if (value36 === "copy_content") {
          let value37;
          let content;
          if (((value37 = this.content), value37 != null) && ((content = value37), true)) {
            hostLib.post("clipboard.write", { text: content });
            uiLib.toast_icon("Content copied to clipboard!", "check");
          }
        } else {
        }
      }
    } else {
    }
  }
}
const plugin = new ViewRaw();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
