import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, integerSetting, post } from "../../kit/host";
import * as uiLib from "../../kit/ui";

export function people(call: Json) {
  try {
    return h.collect(
      h.filter_map(h.iter(h.as_array(h.get(call, "people"))), (person) => {
        try {
          return Object.assign(new Person(), {
            id: h.requireValue(h.as_str(person?.id)),
            name: h.as_str(person?.name) ?? "",
            own: h.as_bool(person?.own) ?? false,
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

/** How a person is named: `both`, `global` or `username`. */
export function shownName(person: Person, known: Known | undefined, style: string) {
  const name =
    person.name.trim().length === 0
      ? h.otherwise(
          h.map(known, (nextKnown) => nextKnown.name),
          () => "Someone",
        )
      : person.name.trim();
  const username = h.map(
    h.filter(
      h.and_then(known, (nextKnown) => h.clone(nextKnown.username)),
      (u) => !h.is_empty(u),
    ),
    (u) => `@${u}`,
  );
  const entry = [style, username] as const;
  if (entry[0] === "username" && entry[1] != null) {
    const nextUsername = entry[1];
    return nextUsername;
  } else if (
    entry[0] === "both" &&
    entry[1] != null &&
    !h.eq_ignore_ascii_case(String(entry[1]).slice(1), name)
  ) {
    const nextUsername = entry[1];
    return `${name} / ${nextUsername}`;
  } else {
    return name;
  }
}

export function dmFor(rooms: Json[], names: string[]) {
  const wanted = h.collect(
    h.filter(
      h.map(h.iter(names), (n) => n.trim().toLowerCase()),
      (n) => n.length !== 0,
    ),
  );
  if (wanted.length === 0) return;
  return h.and_then(
    h.find(
      h.filter(h.iter(rooms), (room) => h.get(room, "dm") === true),
      (room) =>
        h.is_some_and(h.as_str(h.get(room, "name")), (name) => h.contains(wanted, name.trim().toLowerCase())),
    ),
    (room) => h.as_str(room?.id),
  );
}

export class Person {
  id = "";
  name = "";
  own = false;
}

export class Known {
  name = "";
  username: string | undefined = undefined;

  /** Their avatar's CDN address, when Discord gave one. */
  avatar = "";
}

export class Buttons {
  host = new Host();
  call: Person[] = [];
  room: string | undefined = undefined;
  friends: Record<string, Known> = Object.create(null);
  dialog = false;

  /** Who a Message click is for, while the sidebar's list is read. */
  wanted: string | undefined = undefined;

  style() {
    return this.host.string("names");
  }

  visible() {
    const hideSelf = this.host.string("self") === "hide";
    return this.call.filter((person) => !(hideSelf && person.own));
  }

  /** One person's row, as the original's buttons sit on a voice user's row: their avatar and name, and a small chat button whose tooltip names them as the names setting says. */
  row(person: Person, index: number) {
    const known = h.get(this.friends, person.id);
    const name = shownName(person, known, this.style());
    const shown = shownName(person, known, "global");
    const avatar = h.map(known, (nextKnown) => h.as_str(nextKnown.avatar)) ?? "";
    let actions = [];
    if (!person.own && this.host.boolean("show_chat_button")) {
      const chat = uiLib.icon_button(`dm.${index}`, "message", `Open DMs with ${name}`);
      chat.variant = "secondary";
      actions.push(uiLib.small(chat));
    }
    const item = uiLib.list_row(avatar, shown, "", true, actions);
    item.width = 20;
    item.small = true;
    return uiLib.row([item]);
  }

  draw() {
    const inCall = this.room != null;
    const shown = this.visible();
    if (inCall && this.host.boolean("list") && shown.length !== 0) {
      const most = Math.trunc(h.clamp(integerSetting(this.host, "most"), 1, 14));
      let rows = h.collect(
        h.map(h.iter(shown).take(most), (person) => {
          const index = h.position(h.iter(this.call), (p) => p.id === person.id) ?? 0;
          return this.row(person, index);
        }),
      );
      if (shown.length > most) {
        rows = h.append(
          rows,
          uiLib.row([uiLib.small(uiLib.link_button("more", `${shown.length - most} more…`))]),
        );
      }
      uiLib.set_slot("account.panel", uiLib.tree(rows));
    } else {
      uiLib.clear_slot("account.panel");
    }
    const button = uiLib.tree([uiLib.row([uiLib.icon_button("people", "users", "People in this call")])]);
    const asStrResult = this.host.string("button");
    if (asStrResult === "panel") {
      uiLib.set_slot("voice.panel", button);
      uiLib.clear_slot("call.actions");
    } else if (asStrResult === "call") {
      uiLib.set_slot("call.actions", button);
      uiLib.clear_slot("voice.panel");
    } else {
      uiLib.clear_slot("voice.panel");
      uiLib.clear_slot("call.actions");
    }
    if (this.dialog) {
      this.drawDialog();
    }
  }

  drawDialog() {
    let rows = [uiLib.row([uiLib.title("In the call")])];
    if (this.room == null) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.empty_state("users", "You're not in a call", "Join a voice channel to see who's in it."),
        ]),
      );
    } else {
      const count = this.call.length;
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.muted(
            `${count} ${count === 1 ? "person" : "people"}. To mute or deafen someone, right-click them in the call.`,
          ),
        ]),
      );
    }
    for (const person of h.items(h.iter(this.visible()).take(40))) {
      const index = h.position(h.iter(this.call), (p) => p.id === person.id) ?? 0;
      rows = h.append(rows, this.row(person, index));
    }
    uiLib.dialog(uiLib.tree(rows));
  }

  /** The settings page: the original's settings under Buttons, then the port's own in two groups. */
  drawPage() {
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Buttons", [form(["show_chat_button", "self", "names"])]);
    rows = h.extended(rows, uiLib.group("Over your account", [form(["list", "most"])]));
    rows = h.extended(rows, uiLib.group("People dialog", [form(["button", "close"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  takeCall(call: Json) {
    this.room = h.as_str(h.get(call, "room"));
    this.call = people(call);
    if (this.room == null) {
      this.call = h.clear(this.call);
    }
  }

  readFriends() {
    const answer = this.host.ask("people.friends", {}, "friends");
    if (answer != null) {
      this.handleReply("friends", answer);
    }
  }

  withMessage(index: number) {
    const cloneResult = h.clone(h.get(this.call, index));
    if (cloneResult == null) return;
    const person = cloneResult;
    this.wanted = person.id;
    const answer = this.host.ask(
      "rooms.list",
      {
        limit: 200,
      },
      "rooms",
    );
    if (answer != null) {
      this.handleReply("rooms", answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    const entry = [tag, answer] as const;
    if (entry[0] === "call" && h.has(entry[1], "ok")) {
      const call = entry[1].ok;
      this.takeCall(call);
      this.draw();
    } else if (entry[0] === "friends" && h.has(entry[1], "ok") && Array.isArray(entry[1].ok)) {
      const friends = entry[1].ok;
      for (const friend of h.items(friends)) {
        const asStrResult = h.as_str(friend?.id);
        if (asStrResult != null) {
          const id = asStrResult;
          h.insert(
            this.friends,
            id,
            Object.assign(Object.create(null), {
              name: h.as_str(friend?.name) ?? "",
              username: h.as_str(friend?.username),
              avatar: h.filter(h.as_str(friend?.avatar), (a) => h.starts_with(a, "https://")) ?? "",
            }),
          );
        }
      }
      this.draw();
    } else if (entry[0] === "rooms" && h.has(entry[1], "ok") && Array.isArray(entry[1].ok)) {
      const rooms = entry[1].ok;
      const takeResult = h.take(this.wanted, (v) => (this.wanted = undefined));
      if (takeResult == null) return;
      const id = takeResult;
      const cloneResult = h.clone(this.call.find((p) => p.id === id));
      if (cloneResult == null) return;
      const person = cloneResult;
      let names = [h.clone(person.name)];
      const known = h.get(this.friends, id);
      if (known != null) {
        names = h.append(names, h.clone(known.name));
        names = h.extended(names, h.clone(known.username));
      }
      const shown = shownName(person, h.get(this.friends, id), "global");
      const dmForResult = dmFor(rooms, names);
      if (dmForResult != null) {
        const room = dmForResult;
        post("discord.open_room", {
          room,
        });
        if (this.dialog && this.host.boolean("close")) {
          this.dialog = false;
          uiLib.clear_slot("dialog");
        }
      } else {
        uiLib.toast(
          `Couldn't open a DM with ${shown}: there isn't one yet, so right-click them and pick Message`,
        );
      }
    } else if (entry[0] === "rooms" && (h.has(entry[1], "denied") || h.has(entry[1], "error"))) {
      const reason = h.reason(entry[1]);
      this.wanted = undefined;
      uiLib.toast(`Couldn't read your DMs: ${reason}`);
    }
  }

  widget(id: string) {
    if (id === "people" || id === "more") {
      this.dialog = true;
      this.drawDialog();
    } else {
      const index = h.and_then(h.strip_prefix(id, "dm."), (n) => h.ok(h.parse(n)));
      if (index != null) {
        this.withMessage(index);
      }
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.readFriends();
    const answer = this.host.ask("voice.state", {}, "call");
    if (answer != null) {
      this.handleReply("call", answer);
    }
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    const touched = answers.touched();
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
    if (touched) {
      this.draw();
    }
  }

  handleEvent(event: Event) {
    if (event.kind === "voice_state") {
      const joined = this.room == null;
      this.takeCall(event.payload);
      if (joined && this.room != null) {
        this.readFriends();
      }
      this.draw();
    }
  }

  handleInput(input: Input) {
    if (
      input.kind === "widget" &&
      (() => {
        const slot = input.slot;
        return (
          slot === "account.panel" || slot === "voice.panel" || slot === "call.actions" || slot === "dialog"
        );
      })()
    ) {
      const id = input.id;
      this.widget(id);
    } else if (input.kind === "widget" && input.slot === "settings.page" && input.id === "#opened") {
      this.drawPage();
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      this.dialog = false;
    }
  }
}

const plugin = new Buttons();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
