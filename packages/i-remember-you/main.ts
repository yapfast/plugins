import { post, register, type Answer, type Batch, type Command, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  append,
  as_str as asString,
  cmp,
  entry as mapEntry,
  filter as filterValue,
  format,
  get as getField,
  has as hasField,
  insert,
  items,
  json_to_string_pretty as jsonToStringPretty,
  len as lengthOf,
  message as getMessage,
  reason as answerReason,
  rem_euclid as remEuclid,
  timers_after as timersAfter,
  trim_start_matches as trimStartMatches,
} from "../../kit/helpers";
import { Host, getStored, integerSetting, putStored, removeStored } from "../../kit/host";
import { is_dm as isDm, room_parts } from "../../kit/text";
import * as ui from "../../kit/ui";
export const SHOWN = 30;
export const GROUPED = 150;

/** `YYYY-MM-DD` from Unix milliseconds. */
export function day(ms: number) {
  const days = Math.trunc(ms / 86_400_000);
  const z = days + 719_468;
  const era = Math.floor(z / 146_097);
  const doe = remEuclid(z, 146_097);
  const yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  const year = yoe + era * 400;
  const doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  const mp = Math.trunc((5 * doy + 2) / 153);
  const date = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  return `${format(year + Number(month <= 2), "04")}-${format(month, "02")}-${format(date, "02")}`;
}

export class Person {
  toJSON() {
    const result: Partial<this> = {
      ...this,
    };
    if (this.avatar.length === 0) delete result.avatar;
    return result;
  }
  name = "";
  display = "";
  bot = false;
  first = 0;
  last = 0;
  count = 0;

  /** The last conversation they were seen in. */
  room = "";

  /** Their avatar's address, when Yapfast gave one. */
  avatar = "";
}

export type Place = {
  name: string;
  dm: boolean;
  last: number;
  count: number;
};

const host = new Host();
let currentPeople: Record<string, Person> = Object.create(null);
let currentPlaces: Record<string, Place> = Object.create(null);
let loaded = false;
let dirty = false;
let currentSearch = "";
/** Forget everything was clicked once and waits for the second click. */
let confirming = false;
/** Server names by id, from `servers.list`, for the groups' headings. */
const currentServers: Record<string, string> = Object.create(null);

function load() {
  if (!loaded) {
    currentPeople = getStored(host, "people") ?? Object.create(null);
    currentPlaces = getStored(host, "places") ?? Object.create(null);
    loaded = true;
  }
}

function save() {
  if (dirty) {
    putStored(host, "people", currentPeople);
    putStored(host, "places", currentPlaces);
    dirty = false;
  }
  page();
}

function see(
  room: string,
  at: number,
  who: [string, string, string, boolean, string] | undefined,
  roomName: string,
) {
  load();
  const dm = isDm(room);
  if (host.boolean("dms_only") && !dm) return;
  if (who != null) {
    const id = who[0];
    const name = who[1];
    const display = who[2];
    const bot = who[3];
    const avatar = who[4];
    if (!bot || host.boolean("bots")) {
      const person = (currentPeople[id] ??= new Person());
      if (person.first === 0) {
        person.first = at;
      }
      person.name = name;
      person.display = display;
      person.bot = bot;
      person.last = at;
      person.count += 1;
      person.room = room;
      if (avatar.length !== 0) {
        person.avatar = avatar;
      }
    }
  }
  if (host.boolean("places") && room.length !== 0) {
    const place = (currentPlaces[room] ??= {
      name: "",
      dm: false,
      last: 0,
      count: 0,
    });
    if (roomName.length !== 0) {
      place.name = roomName;
    }
    place.dm = dm;
    place.last = at;
    place.count += 1;
  }
  const most = Math.trunc(Math.max(integerSetting(host, "most"), 100));
  const ids = Object.keys(currentPeople);
  if (ids.length > most) {
    ids.sort((a, b) => currentPeople[a].last - currentPeople[b].last);
    for (const id of ids.slice(0, ids.length - most)) delete currentPeople[id];
  }
  if (!dirty) {
    dirty = true;
    timersAfter(20_000, "save");
  }
}

function matching() {
  const search = currentSearch.trim().toLowerCase();
  const found = Object.entries(currentPeople).filter(
    ([id, p]) =>
      search.length === 0 ||
      id.includes(search) ||
      p.name.toLowerCase().includes(search) ||
      p.display.toLowerCase().includes(search),
  );
  found.sort((a, b) => cmp(b[1].last, a[1].last));
  return found;
}

function personRow(id: string, p: Person) {
  const row = ui.list_row(p.avatar, p.name, id, true, [
    ui.small(ui.icon_button(`profile.${id}`, "user", "View profile")),
  ]);
  row.id = `copy-user.${id}`;
  const username = p.display.length === 0 ? p.name : p.display;
  return ui.tip(row, `${username}, updated at ${day(p.last)}`);
}
/** The server (or `dm`) a person was last seen in. */
function groupOf(p: Person) {
  const roomParts = room_parts(p.room);
  if (roomParts != null && roomParts[0] !== "@me") {
    const server = roomParts[0];
    return server;
  } else {
    return "dm";
  }
}
/** Every group, the biggest first: its name ("Direct Messages", or the server's with its ID), then its people two to a row, newest first, up to `room` people in all. */
function grouped(people: [string, Person][], room: number) {
  const groups: Record<string, [string, Person][]> = Object.create(null);
  for (const [id, p] of people) {
    append(mapEntry(groups, groupOf(p)).orDefault(), [id, p]);
  }
  const nextGroups = Object.entries(groups);
  nextGroups.sort((a, b) => cmp(lengthOf(b[1]), lengthOf(a[1])));
  const tree = [];
  for (const [group, nextPeople] of nextGroups) {
    if (room === 0) {
      tree.push(ui.row([ui.muted("More are kept than this shows: search for them, or export them all.")]));
      break;
    }
    nextPeople.sort((a, b) => cmp(b[1].last, a[1].last));
    if (group === "dm") {
      tree.push(ui.row([ui.heading("Direct Messages")]));
    } else {
      const name = currentServers[group] ?? `Server ${group}`;
      tree.push(ui.row([ui.heading(name), ui.link(`copy-server.${group}`, `(${group})`)]));
    }
    const cells = nextPeople.slice(0, room).map(([id, p]) => personRow(id, p));
    room -= cells.length;
    tree.push(ui.row([ui.grid(2, cells)]));
  }
  return tree;
}

function page() {
  const tree = [
    ui.row([
      ui.text(
        "Provides a list of users who wrote in the conversations you opened or received, grouped by the server they were last seen in",
      ),
    ]),
    ui.row([ui.input("search", "Filter by tag, username", currentSearch)]),
  ];
  if (currentSearch.trim().length !== 0) {
    const found = matching();
    const cells = found.slice(0, SHOWN).map(([id, p]) => personRow(id, p));
    if (cells.length !== 0) {
      tree.push(ui.row([ui.grid(2, cells)]));
    }
    if (found.length > SHOWN) {
      tree.push(ui.row([ui.muted(`${found.length - SHOWN} more: type more to narrow it down.`)]));
    }
  }
  const people = Object.entries(currentPeople);
  if (people.length === 0) {
    tree.push(ui.row([ui.text("It's empty right now")]));
  }
  tree.push(...grouped(people, GROUPED));
  const data = [
    ui.row([
      ui.setting(
        "Export",
        "Saves everyone and every conversation to a JSON file.",
        ui.small(ui.secondary("export", "Export to a file")),
      ),
    ]),
  ];
  if (confirming) {
    data.push(
      ui.row([
        ui.setting_with("Forget everyone and every conversation?", "This can't be undone.", [
          ui.small(ui.secondary("keep", "Keep them")),
          ui.small(ui.danger("forget", "Forget everything")),
        ]),
      ]),
    );
  } else {
    data.push(
      ui.row([
        ui.setting(
          "Forget everything",
          "Clears every person and conversation kept here.",
          ui.small(ui.secondary("forget", "Forget")),
        ),
      ]),
    );
  }
  tree.push(...ui.group("Your data", data));
  tree.push(ui.row([ui.settings_form([])]));
  ui.set_slot("settings.page", ui.tree(tree));
}
/** `servers.list`'s answer: the groups' names. */
function serversAnswered(answer: Answer) {
  if (!(answer !== "unsupported" && "ok" in answer && Array.isArray(answer.ok))) return false;
  const servers = answer.ok;
  for (const server of items(servers)) {
    const entry = [asString(server?.id), asString(server?.name)] as const;
    if (entry[0] != null && entry[1] != null) {
      const [id, name] = entry;
      insert(currentServers, id, name);
    }
  }
  return true;
}

function exportData() {
  const people = Object.entries(currentPeople).map(([id, p]) => ({
    id,
    name: p.name,
    display_name: p.display,
    bot: p.bot,
    first_seen: p.first,
    last_seen: p.last,
    messages_seen: p.count,
    last_conversation: p.room,
  }));
  const places = Object.entries(currentPlaces).map(([id, p]) => ({
    id,
    name: p.name,
    dm: p.dm,
    last_seen: p.last,
    messages_seen: p.count,
  }));
  const text =
    jsonToStringPretty({
      people,
      conversations: places,
    }) ?? "";
  post("files.save", {
    name: "i-remember-you.json",
    text,
  });
}
/** Copies an ID with the original's toast, or says why it couldn't. */
function copy(id: string, said: string) {
  const reply = host.ask(
    "clipboard.write",
    {
      text: id,
    },
    "copy",
  );
  if (reply != null && hasField(reply, "denied")) {
    const reason = answerReason(reply);
    ui.toast(`Couldn't copy: ${reason}`);
  } else if (reply != null && hasField(reply, "error")) {
    const message = answerReason(reply);
    ui.toast(`Couldn't copy: ${message}`);
  } else {
    ui.toast(said);
  }
}

function forget() {
  currentPeople = Object.create(null);
  currentPlaces = Object.create(null);
  removeStored(host, "people");
  removeStored(host, "places");
  dirty = false;
  confirming = false;
  page();
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  for (const [tag, answer] of answers.replies) {
    if (tag === "servers" && serversAnswered(answer)) {
      page();
    }
    if (tag === "copy") {
      const entry = answer;
      if (hasField(entry, "denied") || hasField(entry, "error")) {
        const why = answerReason(entry);
        ui.toast(`Couldn't copy: ${why}`);
      }
    }
  }
}

function handleTimer(tag: string) {
  if (tag === "save") {
    save();
  }
}

function handleEvent(event: Event) {
  if (event?.kind === "message_create") {
    const message = getMessage(event);
    if (message == null) return;
    const who: [string, string, string, boolean, string] | undefined = !message.author.own
      ? [
          message.author.id,
          message.author.name,
          message.author.display_name ?? "",
          message.author.bot,
          filterValue(message.author.avatar, (avatar) => avatar.startsWith("https://")) ?? "",
        ]
      : undefined;
    see(message.room, event.at, who, "");
  } else if (event?.kind === "room_selected") {
    const entry = [event.room, event.payload] as const;
    if (entry[0] != null && entry[1] != null) {
      const [room, view] = entry;
      if (room_parts(room) != null) {
        load();
        if (host.boolean("places") && (!host.boolean("dms_only") || isDm(room))) {
          const place = (currentPlaces[room] ??= {
            name: "",
            dm: false,
            last: 0,
            count: 0,
          });
          place.name = getField(view, "name");
          place.dm = isDm(room);
          place.last = event.at;
          dirty = true;
          timersAfter(20_000, "save");
        }
      }
    }
  }
}

register({
  activate() {
    host.load(manifest);
    load();
    const answer = host.ask("servers.list", {}, "servers");
    if (answer != null) {
      serversAnswered(answer);
    }
    page();
  },
  deactivate() {
    save();
  },
  input(input: Input) {
    load();
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const value = input.value;
      if (id === "search" && slot === "settings.page") {
        currentSearch = value;
        page();
      } else if (id === "export") {
        exportData();
      } else if (id.startsWith("profile.")) {
        ui.open_profile(trimStartMatches(id, "profile."), undefined);
      } else if (id.startsWith("copy-user.")) {
        copy(trimStartMatches(id, "copy-user."), "User ID copied to clipboard");
      } else if (id.startsWith("copy-server.")) {
        copy(trimStartMatches(id, "copy-server."), "Server ID copied to clipboard");
      } else if (id === "forget" && !confirming) {
        confirming = true;
        page();
      } else if (id === "forget") {
        forget();
      } else if (id === "keep") {
        confirming = false;
        page();
      }
    }
  },
  command(command: Command) {
    load();
    if (command.name === "remember-forget") {
      forget();
      return {
        notice: {
          text: "Forgot everyone and every conversation",
        },
      };
    }
    currentSearch = asString(command.options.search) ?? "";
    page();
    const found = matching();
    const rows = [ui.row([ui.title("I Remember You")])];
    if (found.length === 0) {
      rows.push(ui.row([ui.text("It's empty right now")]));
    } else {
      rows.push(...grouped(found, 15));
    }
    ui.dialog(ui.tree(rows));
    return "none";
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
