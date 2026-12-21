import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_array as asArray,
  as_str as asString,
  clone,
  eq_ignore_ascii_case as eqIgnoreAsciiCase,
  extended,
  filter as filterValue,
  get as getField,
  has as hasField,
  iter as sequence,
  map as mapValue,
  ok as success,
  otherwise,
  parse as parseInteger,
  position,
  reason as answerReason,
  starts_with as startsWith,
  take,
} from "../../kit/helpers";
import { Host, integerSetting, post } from "../../kit/host";
import * as uiLib from "../../kit/ui";
export function people(call: Json) {
  return (asArray(getField(call, "people")) ?? [])
    .map((person) => {
      const id = asString(person?.id);
      if (id == null) return;
      return Object.assign(new Person(), {
        id,
        name: asString(person?.name) ?? "",
        own: person?.own === true,
      });
    })
    .filter((item) => item != null);
}

/** How a person is named: `both`, `global` or `username`. */
export function shownName(person: Person, known: Known | undefined, style: string) {
  const name =
    person.name.trim().length === 0
      ? otherwise(
          mapValue(known, (nextKnown) => nextKnown.name),
          () => "Someone",
        )
      : person.name.trim();
  const username = mapValue(
    filterValue(
      andThen(known, (nextKnown) => nextKnown.username),
      (u) => u.length !== 0,
    ),
    (u) => `@${u}`,
  );
  const entry = [style, username] as const;
  if (entry[0] === "username" && entry[1] != null) {
    return entry[1];
  }
  if (entry[0] === "both" && entry[1] != null && !eqIgnoreAsciiCase(String(entry[1]).slice(1), name)) {
    const nextUsername = entry[1];
    return `${name} / ${nextUsername}`;
  }
  return name;
}
export function dmFor(rooms: Json[], names: string[]) {
  const wanted = names.map((n) => n.trim().toLowerCase()).filter((n) => n.length !== 0);
  if (wanted.length === 0) return;
  for (const room of rooms) {
    if (!room || typeof room !== "object" || Array.isArray(room)) continue;
    if (
      room.dm === true &&
      typeof room.name === "string" &&
      wanted.includes(room.name.trim().toLowerCase())
    ) {
      return typeof room.id === "string" ? room.id : undefined;
    }
  }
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
const host = new Host();
let currentCall: Person[] = [];
let currentRoom: string | undefined = undefined;
const knownFriends: Record<string, Known> = Object.create(null);
let dialog = false;
/** Who a Message click is for, while the sidebar's list is read. */
let currentWanted: string | undefined = undefined;
function getStyle() {
  return host.string("names");
}
function visible() {
  const hideSelf = host.string("self") === "hide";
  return currentCall.filter((person) => !(hideSelf && person.own));
}
/** One person's row, as the original's buttons sit on a voice user's row: their avatar and name, and a small chat button whose tooltip names them as the names setting says. */
function row(person: Person, index: number) {
  const known = getField(knownFriends, person.id);
  const name = shownName(person, known, getStyle());
  const shown = shownName(person, known, "global");
  const avatar = mapValue(known, (nextKnown) => asString(nextKnown.avatar)) ?? "";
  const actions = [];
  if (!person.own && host.boolean("show_chat_button")) {
    const chat = uiLib.icon_button(`dm.${index}`, "message", `Open DMs with ${name}`);
    chat.variant = "secondary";
    actions.push(uiLib.small(chat));
  }
  const item = uiLib.list_row(avatar, shown, "", true, actions);
  item.width = 20;
  item.small = true;
  return uiLib.row([item]);
}
function draw() {
  const inCall = currentRoom != null;
  const shown = visible();
  if (inCall && host.boolean("list") && shown.length !== 0) {
    const most = Math.trunc(Math.min(14, Math.max(1, integerSetting(host, "most"))));
    const rows = shown.slice(0, most).map((person) => {
      const index = position(sequence(currentCall), (p) => p.id === person.id) ?? 0;
      return row(person, index);
    });
    if (shown.length > most) {
      rows.push(uiLib.row([uiLib.small(uiLib.link_button("more", `${shown.length - most} more…`))]));
    }
    uiLib.set_slot("account.panel", uiLib.tree(rows));
  } else {
    uiLib.clear_slot("account.panel");
  }
  const button = uiLib.tree([uiLib.row([uiLib.icon_button("people", "users", "People in this call")])]);
  const textValue = host.string("button");
  if (textValue === "panel") {
    uiLib.set_slot("voice.panel", button);
    uiLib.clear_slot("call.actions");
  } else if (textValue === "call") {
    uiLib.set_slot("call.actions", button);
    uiLib.clear_slot("voice.panel");
  } else {
    uiLib.clear_slot("voice.panel");
    uiLib.clear_slot("call.actions");
  }
  if (dialog) {
    drawDialog();
  }
}
function drawDialog() {
  const rows = [uiLib.row([uiLib.title("In the call")])];
  if (currentRoom == null) {
    rows.push(
      uiLib.row([
        uiLib.empty_state("users", "You're not in a call", "Join a voice channel to see who's in it."),
      ]),
    );
  } else {
    const count = currentCall.length;
    rows.push(
      uiLib.row([
        uiLib.muted(
          `${count} ${count === 1 ? "person" : "people"}. To mute or deafen someone, right-click them in the call.`,
        ),
      ]),
    );
  }
  for (const person of visible().slice(0, 40)) {
    const index = position(sequence(currentCall), (p) => p.id === person.id) ?? 0;
    rows.push(row(person, index));
  }
  uiLib.dialog(uiLib.tree(rows));
}
/** The settings page: the original's settings under Buttons, then the port's own in two groups. */
function drawPage() {
  const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
  const rows = uiLib.group("Buttons", [form(["show_chat_button", "self", "names"])]);
  rows.push(...uiLib.group("Over your account", [form(["list", "most"])]));
  rows.push(...uiLib.group("People dialog", [form(["button", "close"])]));
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}
function takeCall(call: Json) {
  currentRoom = asString(getField(call, "room"));
  currentCall = people(call);
  if (currentRoom == null) {
    currentCall = [];
  }
}
function readFriends() {
  const answer = host.ask("people.friends", {}, "friends");
  if (answer != null) {
    handleReply("friends", answer);
  }
}
function withMessage(index: number) {
  const copy = clone(currentCall[index]);
  if (copy == null) return;
  currentWanted = copy.id;
  const answer = host.ask(
    "rooms.list",
    {
      limit: 200,
    },
    "rooms",
  );
  if (answer != null) {
    handleReply("rooms", answer);
  }
}
function handleReply(tag: string, answer: Answer) {
  const entry = [tag, answer] as const;
  if (entry[0] === "call" && hasField(entry[1], "ok")) {
    const call = entry[1].ok;
    takeCall(call);
    draw();
  } else if (entry[0] === "friends" && hasField(entry[1], "ok") && Array.isArray(entry[1].ok)) {
    const friends = entry[1].ok;
    for (const friend of friends) {
      if (!friend || typeof friend !== "object" || Array.isArray(friend)) continue;
      const id = asString(friend?.id);
      if (id != null) {
        knownFriends[id] = Object.assign(Object.create(null), {
          name: asString(friend?.name) ?? "",
          username: asString(friend?.username),
          avatar: filterValue(asString(friend?.avatar), (a) => startsWith(a, "https://")) ?? "",
        });
      }
    }
    draw();
  } else if (entry[0] === "rooms" && hasField(entry[1], "ok") && Array.isArray(entry[1].ok)) {
    const rooms = entry[1].ok;
    const pending = take(currentWanted, (v) => (currentWanted = undefined));
    if (pending == null) return;
    const cloneResult = clone(currentCall.find((p) => p.id === pending));
    if (cloneResult == null) return;
    let names = [clone(cloneResult.name)];
    const known = getField(knownFriends, pending);
    if (known != null) {
      names.push(clone(known.name));
      names = extended(names, clone(known.username));
    }
    const shown = shownName(cloneResult, getField(knownFriends, pending), "global");
    const room = dmFor(rooms, names);
    if (room != null) {
      post("discord.open_room", {
        room,
      });
      if (dialog && host.boolean("close")) {
        dialog = false;
        uiLib.clear_slot("dialog");
      }
    } else {
      uiLib.toast(
        `Couldn't open a DM with ${shown}: there isn't one yet, so right-click them and pick Message`,
      );
    }
  } else if (entry[0] === "rooms" && (hasField(entry[1], "denied") || hasField(entry[1], "error"))) {
    const reason = answerReason(entry[1]);
    currentWanted = undefined;
    uiLib.toast(`Couldn't read your DMs: ${reason}`);
  }
}
function widget(id: string) {
  if (id === "people" || id === "more") {
    dialog = true;
    drawDialog();
  } else {
    const index = andThen(id.startsWith("dm.") ? id.slice("dm.".length) : undefined, (n) =>
      success(parseInteger(n)),
    );
    if (index != null) {
      withMessage(index);
    }
  }
}
function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  const touched = answers.touched();
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
  if (touched) {
    draw();
  }
}
function handleEvent(event: Event) {
  if (event.kind === "voice_state") {
    const joined = currentRoom == null;
    takeCall(event.payload);
    if (joined && currentRoom != null) {
      readFriends();
    }
    draw();
  }
}
register({
  activate() {
    host.load(manifest);
    host.read_all();
    readFriends();
    const answer = host.ask("voice.state", {}, "call");
    if (answer != null) {
      handleReply("call", answer);
    }
  },
  input(input: Input) {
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
      widget(id);
    } else if (input.kind === "widget" && input.slot === "settings.page" && input.id === "#opened") {
      drawPage();
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      dialog = false;
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
