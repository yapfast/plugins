import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export function people(call) {
  try {
    return h.collect(
      h.filter_map(h.iter(h.as_array(call?.["people"])), (person) => {
        try {
          return Object.assign(new Person(), {
            id: h.requireValue(h.as_str(person?.["id"])),
            name: h.as_str(person?.["name"]) ?? "",
            own: h.as_bool(person?.["own"]) ?? false,
          });
        } catch (error) {
          return h.propagate(error);
        }
      }),
    );
  } catch (error) {
    return h.propagate(error);
  }
}
export function shown_name(person, known, style) {
  let name1;
  if (h.is_empty(person.name.trim())) {
    name1 = h.otherwise(
      h.map(known, (known2) => h.clone(known2.name)),
      () => "Someone",
    );
  } else {
    name1 = person.name.trim();
  }

  let username = h.map(
    h.filter(
      h.and_then(known, (known3) => h.clone(known3.username)),
      (u) => !h.is_empty(u),
    ),
    (u) => `@${u}`,
  );
  {
    const value4 = [style, username];
    if (value4[0] === "username" && value4[1] != null) {
      let username5 = value4[1];
      return username5;
    } else if (
      value4[0] === "both" &&
      value4[1] != null &&
      (() => {
        let username6 = value4[1];
        return !h.eq_ignore_ascii_case(username6.slice(1, undefined), name1);
      })()
    ) {
      let username6 = value4[1];
      return `${name1} / ${username6}`;
    } else {
      return name1;
    }
  }
}
export function dm_for(rooms, names) {
  let wanted = h.collect(
    h.filter(
      h.map(h.iter(names), (n) => n.trim().toLowerCase()),
      (n) => !h.is_empty(n),
    ),
  );
  if (h.is_empty(wanted)) {
    return undefined;
  }

  return h.and_then(
    h.find(
      h.filter(h.iter(rooms), (room) => h.equal(room?.["dm"], true)),
      (room) =>
        h.is_some_and(h.as_str(room?.["name"]), (name) => h.contains(wanted, name.trim().toLowerCase())),
    ),
    (room) => h.map(h.as_str(room?.["id"]), h.to_owned),
  );
}
export class Person {
  id = "";
  name = "";
  own = false;
}
export class Known {
  name = "";
  username = undefined;
  avatar = "";
}
export class Buttons {
  host = new hostLib.Host();
  call = [];
  room = undefined;
  friends = Object.create(null);
  dialog = false;
  wanted = undefined;
  $style() {
    return this.host.string("names");
  }
  $visible() {
    let hide_self = h.equal(this.host.string("self"), "hide");
    return h.collect(h.filter(h.iter(this.call), (person) => !(hide_self && person.own)));
  }
  $row(person, index) {
    let known = h.get(this.friends, person.id);
    let name = shown_name(person, known, this.$style());
    let shown = shown_name(person, known, "global");
    let avatar = h.map(known, (known7) => h.as_str(known7.avatar)) ?? "";
    let actions = [];
    if (!person.own && this.host.boolean("show_chat_button")) {
      let chat = uiLib.icon_button(`dm.${index}`, "message", `Open DMs with ${name}`);
      chat["variant"] = "secondary";
      actions = h.append(actions, uiLib.small(chat));
    }

    let item = uiLib.list_row(avatar, shown, "", true, actions);
    item["width"] = 20;
    item["small"] = true;
    return uiLib.row([item]);
  }
  $draw() {
    let in_call = this.room != null;
    let shown = this.$visible();
    if (in_call && this.host.boolean("list") && !h.is_empty(shown)) {
      let most = h.integer(h.clamp(hostLib.integer(this.host, "most"), 1, 14));
      let rows = h.collect(
        h.map(h.iter(shown).take(most), (person) => {
          let index = h.position(h.iter(this.call), (p) => h.equal(p.id, person.id)) ?? 0;
          return this.$row(person, index);
        }),
      );
      if (h.len(shown) > most) {
        rows = h.append(
          rows,
          uiLib.row([uiLib.small(uiLib.link_button("more", `${h.len(shown) - most} more…`))]),
        );
      }

      uiLib.set_slot("account.panel", uiLib.tree(rows));
    } else {
      uiLib.clear_slot("account.panel");
    }

    let button = uiLib.tree([uiLib.row([uiLib.icon_button("people", "users", "People in this call")])]);
    {
      const value8 = h.as_str(this.host.string("button"));
      if (value8 === "panel") {
        uiLib.set_slot("voice.panel", button);
        uiLib.clear_slot("call.actions");
      } else if (value8 === "call") {
        uiLib.set_slot("call.actions", button);
        uiLib.clear_slot("voice.panel");
      } else {
        uiLib.clear_slot("voice.panel");
        uiLib.clear_slot("call.actions");
      }
    }
    if (this.dialog) {
      this.$draw_dialog();
    }
  }
  $draw_dialog() {
    let rows = [uiLib.row([uiLib.title("In the call")])];
    if (this.room == null) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.empty_state("users", "You're not in a call", "Join a voice channel to see who's in it."),
        ]),
      );
    } else {
      let count = h.len(this.call);
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.muted(
            `${count} ${(() => {
              if (h.equal(count, 1)) {
                return "person";
              } else {
                return "people";
              }
            })()}. To mute or deafen someone, right-click them in the call.`,
          ),
        ]),
      );
    }

    for (const item9 of h.items(h.iter(this.$visible()).take(40))) {
      let person = item9;
      let index = h.position(h.iter(this.call), (p) => h.equal(p.id, person.id)) ?? 0;
      rows = h.append(rows, this.$row(person, index));
    }
    uiLib.dialog(uiLib.tree(rows));
  }
  $draw_page() {
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Buttons", [form(["show_chat_button", "self", "names"])]);
    rows = h.extended(rows, uiLib.group("Over your account", [form(["list", "most"])]));
    rows = h.extended(rows, uiLib.group("People dialog", [form(["button", "close"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $take_call(call) {
    this.room = h.map(h.as_str(call?.["room"]), h.to_owned);
    this.call = people(call);
    if (this.room == null) {
      this.call = h.clear(this.call);
    }
  }
  $read_friends() {
    let answer = this.host.ask("people.friends", {}, "friends");
    if (answer != null) {
      this.$reply("friends", answer);
    }
  }
  $message(index) {
    let value11 = h.clone(h.get(this.call, index));
    if (!(value11 != null)) {
      return;
    }
    let person = value11;
    this.wanted = person.id;
    {
      let answer = this.host.ask("rooms.list", { limit: 200 }, "rooms");
      if (answer != null) {
        this.$reply("rooms", answer);
      }
    }
  }
  $reply(tag, answer) {
    const value13 = [tag, answer];
    if (value13[0] === "call" && h.has(value13[1], "ok")) {
      let call = value13[1].ok;

      this.$take_call(call);
      this.$draw();
    } else if (value13[0] === "friends" && h.has(value13[1], "ok") && Array.isArray(value13[1].ok)) {
      let friends = value13[1].ok;

      for (const item14 of h.items(friends)) {
        let friend = item14;
        {
          let value15;
          let id;
          if (((value15 = h.as_str(friend?.["id"])), value15 != null) && ((id = value15), true)) {
            h.insert(
              this.friends,
              id,
              Object.assign(Object.create(null), {
                name: h.as_str(friend?.["name"]) ?? "",
                username: h.map(h.as_str(friend?.["username"]), h.to_owned),
                avatar: h.filter(h.as_str(friend?.["avatar"]), (a) => h.starts_with(a, "https://")) ?? "",
              }),
            );
          }
        }
      }
      this.$draw();
    } else if (value13[0] === "rooms" && h.has(value13[1], "ok") && Array.isArray(value13[1].ok)) {
      let rooms = value13[1].ok;
      {
        let value16 = h.take(this.wanted, (v) => (this.wanted = undefined));
        if (!(value16 != null)) {
          return;
        }
        let id = value16;
        let value17 = h.clone(h.find(h.iter(this.call), (p) => h.equal(p.id, id)));
        if (!(value17 != null)) {
          return;
        }
        let person = value17;
        let names = [h.clone(person.name)];
        {
          let known = h.get(this.friends, id);
          if (known != null) {
            names = h.append(names, h.clone(known.name));
            names = h.extended(names, h.clone(known.username));
          }
        }
        let shown = shown_name(person, h.get(this.friends, id), "global");
        {
          const value19 = dm_for(rooms, names);
          if (value19 != null) {
            let room = value19;

            hostLib.post("discord.open_room", { room: room });
            if (this.dialog && this.host.boolean("close")) {
              this.dialog = false;
              uiLib.clear_slot("dialog");
            }
          } else if (value19 == null) {
            uiLib.toast(
              `Couldn't open a DM with ${shown}: there isn't one yet, so right-click them and pick Message`,
            );
          }
        }
      }
    } else if (value13[0] === "rooms" && (h.has(value13[1], "denied") || h.has(value13[1], "error"))) {
      let reason = value13[1].error?.message ?? value13[1].denied?.reason;

      this.wanted = undefined;
      uiLib.toast(`Couldn't read your DMs: ${reason}`);
    } else {
    }
  }
  $widget(id) {
    const value20 = id;
    if (value20 === "people" || value20 === "more") {
      this.dialog = true;
      this.$draw_dialog();
    } else {
      let value21;
      let index;
      if (
        ((value21 = h.and_then(h.strip_prefix(id, "dm."), (n) => h.ok(h.parse(n)))), value21 != null) &&
        ((index = value21), true)
      ) {
        this.$message(index);
      }
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$read_friends();
    {
      let answer = this.host.ask("voice.state", {}, "call");
      if (answer != null) {
        this.$reply("call", answer);
      }
    }
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let touched = answers.touched();
    for (const item23 of h.items(answers.replies)) {
      let tag = item23[0];
      let answer = item23[1];
      this.$reply(tag, answer);
    }
    if (touched) {
      this.$draw();
    }
  }
  $event(_ctx, event) {
    if (h.equal(h.to_string(event.kind), "voice_state")) {
      let joined = this.room == null;
      this.$take_call(event.payload);
      if (joined && this.room != null) {
        this.$read_friends();
      }

      this.$draw();
    }

    return undefined;
  }
  $input(_ctx, input) {
    const value24 = input;
    if (
      value24?.kind === "widget" &&
      (() => {
        let slot = value24.slot;
        let id = value24.id;
        return (() => {
          const value25 = h.as_str(slot);
          if (
            value25 === "account.panel" ||
            value25 === "voice.panel" ||
            value25 === "call.actions" ||
            value25 === "dialog"
          ) {
            return true;
          } else {
            return false;
          }
        })();
      })()
    ) {
      let slot = value24.slot;
      let id = value24.id;

      this.$widget(id);
    } else if (
      value24?.kind === "widget" &&
      (() => {
        let slot = value24.slot;
        let id = value24.id;
        return h.equal(slot, "settings.page") && h.equal(id, "#opened");
      })()
    ) {
      let slot = value24.slot;
      let id = value24.id;
      this.$draw_page();
    } else if (
      value24?.kind === "dismissed" &&
      (() => {
        let slot = value24.slot;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value24.slot;
      this.dialog = false;
    } else {
    }
  }
}
const plugin = new Buttons();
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
