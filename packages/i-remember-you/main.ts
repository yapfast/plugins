import { register, type Answer, type Batch, type Command, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, getStored, integerSetting, post, putStored, removeStored } from "../../kit/host";
import { is_dm, room_parts } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const SHOWN = 30;
export const GROUPED = 150;

/** `YYYY-MM-DD` from Unix milliseconds. */
export function day(ms: number) {
  const days = Math.trunc(Math.trunc(ms / 86_400_000));
  const z = days + 719_468;
  const era = h.div_euclid(z, 146_097);
  const doe = h.rem_euclid(z, 146_097);
  const yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  const year = yoe + era * 400;
  const doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  const mp = Math.trunc((5 * doy + 2) / 153);
  const date = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  return `${h.format(year + Number(month <= 2), "04")}-${h.format(month, "02")}-${h.format(date, "02")}`;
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

export class Place {
  name = "";
  dm = false;
  last = 0;
  count = 0;
}

export class Remember {
  host = new Host();
  people: Record<string, Person> = Object.create(null);
  places: Record<string, Place> = Object.create(null);
  loaded = false;
  dirty = false;
  search = "";

  /** Forget everything was clicked once and waits for the second click. */
  confirming = false;

  /** Server names by id, from `servers.list`, for the groups' headings. */
  servers: Record<string, string> = Object.create(null);

  load() {
    if (!this.loaded) {
      this.people = getStored(this.host, "people") ?? Object.create(null);
      this.places = getStored(this.host, "places") ?? Object.create(null);
      this.loaded = true;
    }
  }

  save() {
    if (this.dirty) {
      putStored(this.host, "people", this.people);
      putStored(this.host, "places", this.places);
      this.dirty = false;
    }
    this.page();
  }

  see(
    room: string,
    at: number,
    who: [string, string, string, boolean, string] | undefined,
    roomName: string,
  ) {
    this.load();
    const dm = is_dm(room);
    if (this.host.boolean("dms_only") && !dm) return;
    if (who != null) {
      const id = who[0];
      const name = who[1];
      const display = who[2];
      const bot = who[3];
      const avatar = who[4];
      if (!bot || this.host.boolean("bots")) {
        const person = h.entry(this.people, id).orInsertWith(() => new Person());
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
    if (this.host.boolean("places") && room.length !== 0) {
      const place = h.entry(this.places, room).orInsertWith(() => new Place());
      if (roomName.length !== 0) {
        place.name = roomName;
      }
      place.dm = dm;
      place.last = at;
      place.count += 1;
    }
    const most = Math.trunc(Math.max(integerSetting(this.host, "most"), 100));
    while (h.len(this.people) > most) {
      const oldest = h.map(
        h.min_by_key(h.iter(this.people), (item) => {
          const p = item[1];
          return p.last;
        }),
        (item) => {
          const id = item[0];
          return h.clone(id);
        },
      );
      if (oldest != null) {
        h.remove(this.people, oldest);
      } else break;
    }
    if (!this.dirty) {
      this.dirty = true;
      h.timers_after(20_000, "save");
    }
  }

  matching() {
    const search = this.search.trim().toLowerCase();
    const found = h.collect(
      h.filter(h.iter(this.people), (item) => {
        const [id, p] = item;
        return (
          search.length === 0 ||
          h.contains(id, search) ||
          h.contains(p.name.toLowerCase(), search) ||
          h.contains(p.display.toLowerCase(), search)
        );
      }),
    );
    h.sort_by(found, (a, b) => h.cmp(b[1].last, a[1].last));
    return found;
  }

  personRow(id: string, p: Person) {
    const row = uiLib.list_row(p.avatar, p.name, id, true, [
      uiLib.small(uiLib.icon_button(`profile.${id}`, "user", "View profile")),
    ]);
    row.id = `copy-user.${id}`;
    const username = p.display.length === 0 ? p.name : p.display;
    return uiLib.tip(row, `${username}, updated at ${day(p.last)}`);
  }

  /** The server (or `dm`) a person was last seen in. */
  groupOf(p: Person) {
    const roomPartsResult = room_parts(p.room);
    if (roomPartsResult != null && roomPartsResult[0] !== "@me") {
      const server = roomPartsResult[0];
      return server;
    } else {
      return "dm";
    }
  }

  /** Every group, the biggest first: its name ("Direct Messages", or the server's with its ID), then its people two to a row, newest first, up to `room` people in all. */
  grouped(people: [string, Person][], room: number) {
    const groups = Object.create(null);
    for (const item of h.items(people)) {
      const [id, p] = item;
      h.append(h.entry(groups, this.groupOf(p)).orDefault(), [id, p]);
    }
    const nextGroups = h.collect(h.iter(groups));
    h.sort_by(nextGroups, (a, b) => h.cmp(h.len(b[1]), h.len(a[1])));
    let tree = [];
    for (const item of h.items(nextGroups)) {
      const [group, nextPeople] = item;
      if (room === 0) {
        tree.push(
          uiLib.row([uiLib.muted("More are kept than this shows: search for them, or export them all.")]),
        );
        break;
      }
      h.sort_by(nextPeople, (a, b) => h.cmp(b[1].last, a[1].last));
      if (group === "dm") {
        tree.push(uiLib.row([uiLib.heading("Direct Messages")]));
      } else {
        const name = h.otherwise(h.clone(h.get(this.servers, group)), () => `Server ${group}`);
        tree.push(uiLib.row([uiLib.heading(name), uiLib.link(`copy-server.${group}`, `(${group})`)]));
      }
      const cells = h.collect(
        h.map(h.iter(nextPeople).take(room), (nextItem) => {
          const [id, p] = nextItem;
          return this.personRow(id, p);
        }),
      );
      room -= cells.length;
      tree.push(uiLib.row([uiLib.grid(2, cells)]));
    }
    return tree;
  }

  page() {
    let tree = [
      uiLib.row([
        uiLib.text(
          "Provides a list of users who wrote in the conversations you opened or received, grouped by the server they were last seen in",
        ),
      ]),
      uiLib.row([uiLib.input("search", "Filter by tag, username", this.search)]),
    ];
    if (this.search.trim().length !== 0) {
      const found = this.matching();
      const cells = h.collect(
        h.map(h.iter(found).take(SHOWN), (item) => {
          const [id, p] = item;
          return this.personRow(id, p);
        }),
      );
      if (cells.length !== 0) {
        tree.push(uiLib.row([uiLib.grid(2, cells)]));
      }
      if (found.length > SHOWN) {
        tree.push(uiLib.row([uiLib.muted(`${found.length - SHOWN} more: type more to narrow it down.`)]));
      }
    }
    const people = h.collect(h.iter(this.people));
    if (people.length === 0) {
      tree.push(uiLib.row([uiLib.text("It's empty right now")]));
    }
    tree = h.extended(tree, this.grouped(people, GROUPED));
    let data = [
      uiLib.row([
        uiLib.setting(
          "Export",
          "Saves everyone and every conversation to a JSON file.",
          uiLib.small(uiLib.secondary("export", "Export to a file")),
        ),
      ]),
    ];
    if (this.confirming) {
      data = h.append(
        data,
        uiLib.row([
          uiLib.setting_with("Forget everyone and every conversation?", "This can't be undone.", [
            uiLib.small(uiLib.secondary("keep", "Keep them")),
            uiLib.small(uiLib.danger("forget", "Forget everything")),
          ]),
        ]),
      );
    } else {
      data = h.append(
        data,
        uiLib.row([
          uiLib.setting(
            "Forget everything",
            "Clears every person and conversation kept here.",
            uiLib.small(uiLib.secondary("forget", "Forget")),
          ),
        ]),
      );
    }
    tree = h.extended(tree, uiLib.group("Your data", data));
    tree.push(uiLib.row([uiLib.settings_form([])]));
    uiLib.set_slot("settings.page", uiLib.tree(tree));
  }

  /** `servers.list`'s answer: the groups' names. */
  serversAnswered(answer: Answer) {
    if (!(h.has(answer, "ok") && Array.isArray(answer.ok))) return false;
    const servers = answer.ok;
    for (const server of h.items(servers)) {
      const entry = [h.as_str(server?.id), h.as_str(server?.name)] as const;
      if (entry[0] != null && entry[1] != null) {
        const [id, name] = entry;
        h.insert(this.servers, id, name);
      }
    }
    return true;
  }

  export() {
    const people = h.collect(
      h.map(h.iter(this.people), (item) => {
        const [id, p] = item;
        return {
          id,
          name: p.name,
          display_name: p.display,
          bot: p.bot,
          first_seen: p.first,
          last_seen: p.last,
          messages_seen: p.count,
          last_conversation: p.room,
        };
      }),
    );
    const places = h.collect(
      h.map(h.iter(this.places), (item) => {
        const [id, p] = item;
        return {
          id,
          name: p.name,
          dm: p.dm,
          last_seen: p.last,
          messages_seen: p.count,
        };
      }),
    );
    const text =
      h.json_to_string_pretty({
        people,
        conversations: places,
      }) ?? "";
    post("files.save", {
      name: "i-remember-you.json",
      text,
    });
  }

  /** Copies an ID with the original's toast, or says why it couldn't. */
  copy(id: string, said: string) {
    const askResult = this.host.ask(
      "clipboard.write",
      {
        text: id,
      },
      "copy",
    );
    if (askResult != null && h.has(askResult, "denied")) {
      const reason = h.reason(askResult);
      uiLib.toast(`Couldn't copy: ${reason}`);
    } else if (askResult != null && h.has(askResult, "error")) {
      const message = h.reason(askResult);
      uiLib.toast(`Couldn't copy: ${message}`);
    } else {
      uiLib.toast(said);
    }
  }

  forget() {
    this.people = h.clear(this.people);
    this.places = h.clear(this.places);
    removeStored(this.host, "people");
    removeStored(this.host, "places");
    this.dirty = false;
    this.confirming = false;
    this.page();
  }

  activate() {
    this.host.load(manifest);
    this.load();
    const answer = this.host.ask("servers.list", {}, "servers");
    if (answer != null) {
      this.serversAnswered(answer);
    }
    this.page();
  }

  deactivate() {
    this.save();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      if (tag === "servers" && this.serversAnswered(answer)) {
        this.page();
      }
      let entry;
      let why;
      if (
        tag === "copy" &&
        ((entry = answer), h.has(entry, "denied") || h.has(entry, "error")) &&
        ((why = h.reason(entry)), true)
      ) {
        uiLib.toast(`Couldn't copy: ${why}`);
      }
    }
  }

  handleTimer(tag: string) {
    if (tag === "save") {
      this.save();
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "message_create") {
      const messageResult = h.message(event);
      if (messageResult == null) return;
      const message = messageResult;
      const who: [string, string, string, boolean, string] | undefined = !message.author.own
        ? [
            h.clone(message.author.id),
            h.clone(message.author.name),
            h.clone(message.author.display_name) ?? "",
            message.author.bot,
            h.filter(h.clone(message.author.avatar), (avatar) => h.starts_with(avatar, "https://")) ?? "",
          ]
        : undefined;
      this.see(message.room, event.at, who, "");
    } else if (event?.kind === "room_selected") {
      const entry = [event.room, event.payload] as const;
      if (entry[0] != null && entry[1] != null) {
        const [room, view] = entry;
        if (room_parts(room) != null) {
          this.load();
          if (this.host.boolean("places") && (!this.host.boolean("dms_only") || is_dm(room))) {
            const place = h.entry(this.places, room).orInsertWith(() => new Place());
            place.name = h.get(view, "name");
            place.dm = is_dm(room);
            place.last = event.at;
            this.dirty = true;
            h.timers_after(20_000, "save");
          }
        }
      }
    }
  }

  handleInput(input: Input) {
    this.load();
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const value = input.value;
      if (id === "search" && slot === "settings.page") {
        this.search = value;
        this.page();
      } else if (id === "export") {
        this.export();
      } else if (id.startsWith("profile.")) {
        uiLib.open_profile(h.trim_start_matches(id, "profile."), undefined);
      } else if (id.startsWith("copy-user.")) {
        this.copy(h.trim_start_matches(id, "copy-user."), "User ID copied to clipboard");
      } else if (id.startsWith("copy-server.")) {
        this.copy(h.trim_start_matches(id, "copy-server."), "Server ID copied to clipboard");
      } else if (id === "forget" && !this.confirming) {
        this.confirming = true;
        this.page();
      } else if (id === "forget") {
        this.forget();
      } else if (id === "keep") {
        this.confirming = false;
        this.page();
      }
    }
  }

  handleCommand(command: Command) {
    this.load();
    if (command.name === "remember-forget") {
      this.forget();
      return {
        notice: {
          text: "Forgot everyone and every conversation",
        },
      };
    }
    this.search = h.as_str(command.options.search) ?? "";
    this.page();
    const found = this.matching();
    let rows = [uiLib.row([uiLib.title("I Remember You")])];
    if (found.length === 0) {
      rows = h.append(rows, uiLib.row([uiLib.text("It's empty right now")]));
    } else {
      rows = h.extended(rows, this.grouped(found, 15));
    }
    uiLib.dialog(uiLib.tree(rows));
    return "none";
  }
}

const plugin = new Remember();
register({
  activate() {
    plugin.activate();
  },

  deactivate() {
    plugin.deactivate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  command(command) {
    return plugin.handleCommand(command);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
