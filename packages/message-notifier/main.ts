import {
  register,
  type Answer,
  type Batch,
  type Event,
  type Json,
  type MessageView,
  post,
} from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_str as asString,
  get as getField,
  has as hasField,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { Host, appNowMs, getStored, removeStored } from "../../kit/host";
import { Labels as PeopleLabels, Picker as PeoplePicker } from "../../kit/people";
import { migrate } from "../../kit/settings";
import { ToastStack } from "../../kit/toast-stack";
import { is_dm } from "../../kit/text";
import * as ui from "../../kit/ui";

export const KEEP_MS = 5500;

/** The ids in a comma separated setting. */
export function ids(text: string) {
  return [
    ...new Set(
      text
        .split(",")
        .map((id) => id.trim())
        .filter((id) => (id?.length ?? 0) > 0),
    ),
  ];
}

const host = new Host();
const stack = new ToastStack();
let open = "";
const waiting: MessageView[] = [];

/** The original's Users: picked by name with their avatars. */
const users = PeoplePicker.named("watched")
  .withFixed(true)
  .withLabels(
    Object.assign(PeopleLabels.defaults(), {
      list: "Users",
      empty_only: "Nobody yet. Add someone here or from their menu's Toast me when they message.",
    }),
  );

/** The settings page: Users, then the port's own switch. */
function page() {
  const rows = users.rows("The people whose messages you get a toast for.");
  rows.push(ui.row([ui.settings_form(["also_system"])]));
  ui.set_slot("settings.page", ui.tree(rows));
}

/** The typed Users of older versions, and the people picked from menus, moved into the list once. */
function migrateUsers() {
  migrate(host, "users", "watched", (old: Json) => {
    if (typeof old !== "string") return;
    return {
      allow: true,
      people: ids(old).map((id) => ({
        id,
        name: "",
      })),
    };
  });
  users.load(host);
  const picked = getStored(host, "picked");
  if (Array.isArray(picked)) {
    for (const id of picked) users.addFromMenu(host, id, "");
    removeStored(host, "picked");
  }
}

function show(message: MessageView) {
  const who = message.author.display_name ?? message.author.name;
  const channel = stack.roomName(message.room);
  const server = stack.serverOf(message.room)?.[0];
  const place = is_dm(message.room)
    ? channel || "their dms"
    : channel
      ? (server ? server + " › #" : "#") + channel
      : (server ?? "a channel");
  const title = `${who} sent a message`;
  const line = `Click to jump to ${place}`;
  if (host.boolean("also_system")) {
    post("notify.send", {
      text: `${title}\n${line}`,
      room: message.room,
    });
  }
  const shown = {
    avatar: message.author.avatar,
    title,
    line: line,
  };
  const now = appNowMs();
  stack.push(now, shown, message.room, message.id, 3);
  stack.draw(now, KEEP_MS);
}

function arrived(message: MessageView) {
  const name = message.author.display_name ?? message.author.name;
  users.seen(message.author.id, name, message.author.avatar ?? "");
  if (message.author.own || !users.listed(message.author.id)) return;
  if (message.room === open) return;
  resolvePlace(message);
}

/** Shows `message` once the names of its server and channel are known, asking for them first. */
function resolvePlace(message: MessageView) {
  if (!is_dm(message.room) && !stack.serversAnswered) {
    waiting.push(message);
    if (!stack.serversAsked) {
      stack.serversAsked = true;
      const answer = host.ask("servers.list", {}, "servers");
      if (answer != null) {
        handleReply("servers", answer);
      }
    }
    return;
  }
  if (is_dm(message.room) || stack.roomName(message.room) != null) {
    show(message);
    return;
  }
  const room = message.room;
  waiting.push(message);
  {
    const answer = host.ask(
      "rooms.get",
      {
        room,
      },
      `room:${room}`,
    );
    if (answer != null) {
      handleReply(`room:${room}`, answer);
    }
  }
}

function handleReply(tag: string, answer: Answer) {
  if (tag === "servers") {
    if (hasField(answer, "ok")) {
      const value = answer.ok;
      stack.rememberServers(value);
    }
    stack.serversAnswered = true;
    for (const message of waiting.splice(0)) {
      resolvePlace(message);
    }
    return;
  }
  const roomId = stripPrefix(tag, "room:");
  if (roomId == null) return;
  const room = roomId;
  if (hasField(answer, "ok")) {
    const value = answer.ok;
    const name = asString(getField(value, "name"));
    if (name != null) {
      stack.rememberRoom(room, name);
    }
  }
  for (const message of waiting.splice(0)) {
    if (message.room === room) show(message);
    else waiting.push(message);
  }
}

function pick(person: string) {
  let said;
  if (users.remove(host, person)) {
    said = "No toasts for that person any more";
  } else {
    users.addFromMenu(host, person, "");
    said = "You'll get a toast when they message";
  }
  ui.toast(said);
  page();
}

function handleResults(ctx: Batch) {
  let redraw = false;
  for (const [tag, answer] of host.absorb(ctx).replies) {
    if (users.handleResults(tag, answer)) {
      redraw = true;
    } else {
      handleReply(tag, answer);
    }
  }
  if (redraw) {
    page();
  }
}

function handleEvent(event: Event) {
  if (event.kind === "room_selected") {
    open = event.room ?? "";
  } else if (event.kind === "message_create") {
    const message = "author" in event.payload ? event.payload : undefined;
    if (message != null) {
      arrived(message);
    }
  }
}

function handleInput(input: Input) {
  if (input.kind === "menu" && input.action === "watch") {
    const target = input.target;
    pick(target);
  } else if (input.kind === "widget" && input.slot === "settings.page") {
    const id = input.id;
    const value = input.value;
    if (id === "#opened") {
      users.refresh(host);
      page();
    } else if (users.handleInput(host, id, value) || users.takeRedraw()) {
      page();
    }
  } else if (input.kind === "widget") {
    const id = input.id;
    stack.open(id);
  } else if (input.kind === "dismissed") {
    stack.clear();
  }
}

register({
  activate() {
    host.load(manifest);
    migrateUsers();
    page();
  },
  input(input: Input) {
    handleInput(input);
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
