import { register, type Answer, type Batch } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import { MemberRequest } from "../../kit/index";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, getStored, putStored } from "../../kit/host";
import { MemberBadge } from "../../kit/look";
import { discord_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const FRESH_MS = 3000;

/** The member list's line, `Playing Factorio` or `Listening to Spotify`, as what it is and its name; a custom status is no activity. */
export function readLine(line: string) {
  try {
    const prefixes = [
      ["Listening to ", "listening"],
      ["Playing ", "playing"],
      ["Streaming ", "streaming"],
      ["Watching ", "watching"],
      ["Competing in ", "competing"],
    ];
    const requireValueResult = h.requireValue(
      h.find_map(h.iter(prefixes), (item) => {
        try {
          const [prefix, kind] = item;
          return [h.requireValue(h.strip_prefix(line, prefix)), kind];
        } catch (error) {
          return h.propagate(error);
        }
      }),
    );
    const [rest, kind] = requireValueResult;
    const name = rest.trim();
    return !h.is_empty(name) ? [Kind.of(kind, name), name] : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}

/** The badge: each activity's mark, the special ones first if asked, and the first one's name too when asked, within 16 characters. */
export function badge(activities: [string, string][], specialFirst: boolean, names: boolean) {
  try {
    const sorted = [...activities];
    if (specialFirst) {
      h.sort_by_key(sorted, (item) => {
        const kind = item[0];
        return !Kind.special(kind);
      });
    }
    const first = h.requireValue(h.first(sorted));
    let marks = [];
    for (const item of h.items(sorted)) {
      const kind = item[0];
      if (!h.contains(marks, Kind.mark(kind))) {
        marks.push(Kind.mark(kind));
      }
    }
    const text = names && marks.length === 1 ? `${first[0].mark()} ${first[1]}` : h.concat(marks);
    return uiLib.clip(text, 16);
  } catch (error) {
    return h.propagate(error);
  }
}

/** The member list's mark as Yapfast draws it: the first activity's icon, with its name when asked (one kind only, within 16 characters) or `+N` for the other kinds. */
export function badgeParts(activities: [string, string][], specialFirst: boolean, names: boolean) {
  try {
    const sorted = [...activities];
    if (specialFirst) {
      h.sort_by_key(sorted, (item) => {
        const kind = item[0];
        return !Kind.special(kind);
      });
    }
    const first = h.requireValue(h.first(sorted));
    const kinds: string[] = [];
    for (const item of h.items(sorted)) {
      const kind = item[0];
      if (!kinds.some((seen) => h.equal(Kind.mark(seen), Kind.mark(kind)))) {
        kinds.push(kind);
      }
    }
    let text;
    if (kinds.length > 1) {
      text = `+${kinds.length - 1}`;
    } else if (names) {
      text = uiLib.clip(first[1], 16);
    } else {
      text = "";
    }
    return [Kind.withIcon(first[0]), text];
  } catch (error) {
    return h.propagate(error);
  }
}

export class Person {
  toJSON() {
    const result: Partial<this> = {
      ...this,
    };
    if (this.avatar.length === 0) delete result.avatar;
    return result;
  }
  id = "";
  name = "";

  /** Their avatar's address, for the pickers' pictures; empty for none. */
  avatar = "";
}

export class Activities {
  host = new Host();
  started = false;

  /** The member list's lines by person. */
  lines: Record<string, string> = Object.create(null);
  names: Record<string, string> = Object.create(null);
  avatars: Record<string, string> = Object.create(null);

  /** Read within the last FRESH_MS: the timer read_members starts says when it isn't, so a member badge never asks the app for the time. */
  fresh = false;
  unsupported = false;

  /** Activity names seen, for the ignore picker. */
  seen: string[] = [];
  ignored_people: Person[] = [];
  ignored_activities: string[] = [];
  friends: Person[] = [];
  pick_person = "";
  pick_activity = "";

  start() {
    if (this.started) return;
    this.started = true;
    this.host.load(manifest);
    this.host.read_all();
    this.ignored_people = getStored(this.host, "ignored_people") ?? [];
    this.ignored_activities = getStored(this.host, "ignored_activities") ?? [];
    this.drawPage();
  }

  readMembers() {
    if (this.unsupported || this.fresh) return;
    this.fresh = true;
    h.timers_after(FRESH_MS, "stale");
    const askResult = this.host.ask("people.members", {}, "members");
    if (askResult != null && h.has(askResult, "ok") && Array.isArray(askResult.ok)) {
      const members = askResult.ok;
      this.lines = h.clear(this.lines);
      for (const member of h.items(members)) {
        const asStrResult = h.as_str(member?.id);
        if (asStrResult == null) continue;
        const id = asStrResult;
        const nextId = discord_id(id) ?? id;
        const entry = h.as_str(member?.display_name) ?? h.as_str(member?.name);
        if (entry != null) {
          const name = entry;
          h.insert(this.names, h.clone(nextId), name);
        }
        const filterResult = h.filter(h.as_str(member?.avatar), (avatar) => !h.is_empty(avatar));
        if (filterResult != null) {
          const avatar = filterResult;
          h.insert(this.avatars, h.clone(nextId), avatar);
        }
        const line = h.as_str(member?.activity);
        if (line != null) {
          const readLineResult = readLine(line);
          if (readLineResult != null) {
            const name = readLineResult[1];
            if (this.seen.length < 64) {
              h.insert(this.seen, name);
            }
          }
          h.insert(this.lines, nextId, line);
        }
      }
    } else if (askResult != null && askResult === "unsupported") {
      this.unsupported = true;
    }
  }

  ignored(person: string) {
    return this.ignored_people.some((ignored) => h.equal(discord_id(ignored.id) ?? ignored.id, person));
  }

  wanted(kind: string, name: string) {
    return (
      this.host.boolean(Kind.setting(kind) ?? "") &&
      !this.ignored_activities.some((ignored) => h.eq_ignore_ascii_case(ignored, name))
    );
  }

  handleReply(tag: string, answer: Answer) {
    try {
      let friends;
      if (
        tag === "friends" &&
        h.has(answer, "ok") &&
        Array.isArray(answer.ok) &&
        ((friends = answer.ok), true)
      ) {
        this.friends = h.collect(
          h.filter_map(h.iter(friends), (friend) => {
            try {
              return Object.assign(new Person(), {
                id: h.requireValue(h.as_str(h.get(friend, "id"))),
                name: h.requireValue(h.as_str(h.get(friend, "name"))),
                avatar: h.as_str(h.get(friend, "avatar")) ?? "",
              });
            } catch (error) {
              return h.propagate(error);
            }
          }),
        );
        this.drawPage();
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** The plugin's page: its settings in two cards (the member list, which activities get a mark), then who and what is left out, as list rows with Remove, each with a picker to add to it. */
  drawPage() {
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Member list", [form(["member_list", "names", "special_first", "bots"])]);
    rows = h.extended(
      rows,
      uiLib.group("Which activities get an icon", [
        form(["playing", "spotify", "listening", "streaming", "watching", "competing", "hang"]),
      ]),
    );
    const people = h.collect(
      h.map(h.enumerate(h.iter(this.ignored_people)), (item) => {
        const [index, person] = item;
        return uiLib.row([
          uiLib.list_row(person.avatar, person.name, "", true, [
            uiLib.ghost(`remove.people.${index}`, "Remove"),
          ]),
        ]);
      }),
    );
    if (people.length === 0) {
      rows = h.extended(
        rows,
        uiLib.group("People left out", [
          uiLib.row([
            uiLib.empty_state(
              "users",
              "Nobody is left out",
              "Everyone's activities show. Pick someone below, or right-click them: Hide their activity icons.",
            ),
          ]),
        ]),
      );
    } else {
      rows = h.extended(rows, uiLib.group(`People left out · ${people.length}`, people));
    }
    const candidates = this.personCandidates();
    if (h.is_empty(candidates)) {
      rows = h.append(
        rows,
        uiLib.row([uiLib.muted("Your friends and the open member list appear here to pick from.")]),
      );
    } else {
      const options = h.collect(
        h.map(h.iter(candidates), (person) => [h.clone(person.name), h.clone(person.avatar)]),
      );
      const chosen = h.any(h.iter(candidates), (person) => h.equal(person.name, this.pick_person))
        ? this.pick_person
        : h.as_str(options[0][0]);
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.setting_with("Leave someone out", "", [
            uiLib.picker_with_icons("pick.people", "", options, chosen),
            uiLib.small(uiLib.secondary("add.people", "Add")),
          ]),
        ]),
      );
    }
    const activities = h.collect(
      h.map(h.enumerate(h.iter(this.ignored_activities)), (item) => {
        const [index, name] = item;
        return uiLib.row([
          uiLib.list_row("", name, "", false, [uiLib.ghost(`remove.activities.${index}`, "Remove")]),
        ]);
      }),
    );
    if (activities.length === 0) {
      rows = h.extended(
        rows,
        uiLib.group("Activities left out", [
          uiLib.row([
            uiLib.empty_state(
              "inbox",
              "No activities are left out",
              "Every activity shows. Pick one below to hide it everywhere.",
            ),
          ]),
        ]),
      );
    } else {
      rows = h.extended(rows, uiLib.group(`Activities left out · ${activities.length}`, activities));
    }
    const seen = h.collect(
      h.map(
        h.filter(h.iter(this.seen), (name) => !h.contains(this.ignored_activities, name)),
        h.as_str,
      ),
    );
    if (seen.length === 0) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.muted("Activities appear here to pick from once someone in the member list is doing one."),
        ]),
      );
    } else {
      const chosen = h.contains(seen, this.pick_activity) ? this.pick_activity : seen[0];
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.setting_with("Leave an activity out", "", [
            uiLib.dropdown("pick.activities", "", seen, chosen),
            uiLib.small(uiLib.secondary("add.activities", "Add")),
          ]),
        ]),
      );
    }
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  personCandidates() {
    let all = h.clone(this.friends);
    for (const item of h.items(this.names)) {
      const [id, name] = item;
      if (!h.any(h.iter(all), (person) => h.equal(discord_id(person.id) ?? person.id, id))) {
        all = h.append(
          all,
          Object.assign(new Person(), {
            id: `discord:${id}`,
            name: h.clone(name),
            avatar: h.clone(h.get(this.avatars, id)) ?? "",
          }),
        );
      }
    }
    h.retain(all, (person) => !this.ignored(discord_id(person.id) ?? person.id));
    h.sort_by_key(all, (person) => person.name.toLowerCase());
    h.truncate(all, 64);
    return all;
  }

  saveLists() {
    putStored(this.host, "ignored_people", this.ignored_people);
    putStored(this.host, "ignored_activities", this.ignored_activities);
    this.drawPage();
  }

  pageInput(id: string, value: string) {
    if (id === "#opened") {
      this.readMembers();
      const answer = this.host.ask("people.friends", {}, "friends");
      if (answer != null) {
        this.handleReply("friends", answer);
      }
      this.drawPage();
    } else if (id === "pick.people") {
      this.pick_person = value;
    } else if (id === "pick.activities") {
      this.pick_activity = value;
    } else if (id === "add.people") {
      const candidates = this.personCandidates();
      const entry =
        h.find(h.iter(candidates), (person) => h.equal(person.name, this.pick_person)) ?? h.first(candidates);
      if (entry != null) {
        const person = entry;
        this.ignored_people = h.append(this.ignored_people, h.clone(person));
        this.saveLists();
      }
    } else if (id === "add.activities") {
      const seen = h.collect(
        h.clone(h.filter(h.iter(this.seen), (name) => !h.contains(this.ignored_activities, name))),
      );
      const entry = seen.find((name) => h.equal(name, this.pick_activity)) ?? h.first(seen);
      if (entry != null) {
        const name = entry;
        this.ignored_activities = h.append(this.ignored_activities, h.clone(name));
        this.saveLists();
      }
    } else {
      const andThenResult = h.and_then(h.strip_prefix(id, "remove.people."), (index) => h.ok(h.parse(index)));
      if (andThenResult != null) {
        const index = andThenResult;
        if (index < this.ignored_people.length) {
          h.remove(this.ignored_people, index);
          this.saveLists();
        }
      } else {
        const nextAndThenResult = h.and_then(h.strip_prefix(id, "remove.activities."), (index) =>
          h.ok(h.parse(index)),
        );
        if (nextAndThenResult != null) {
          const index = nextAndThenResult;
          if (index < this.ignored_activities.length) {
            h.remove(this.ignored_activities, index);
            this.saveLists();
          }
        }
      }
    }
  }

  member(request: MemberRequest) {
    try {
      this.start();
      if (!this.host.boolean("member_list") || (request.bot && this.host.boolean("bots"))) return;
      const person = discord_id(request.member) ?? request.member;
      if (this.ignored(person)) return;
      this.readMembers();
      const requireValueResult = h.requireValue(readLine(h.requireValue(h.get(this.lines, person))));
      const [kind, name] = requireValueResult;
      if (!this.wanted(kind, name)) return;
      const nextRequireValueResult = h.requireValue(
        badgeParts([[kind, name]], this.host.boolean("special_first"), this.host.boolean("names")),
      );
      const [icon, text] = nextRequireValueResult;
      return MemberBadge.create(text, "success").withIcon(icon).withLook("Plain").intoAnswer();
    } catch (error) {
      return h.propagate(error);
    }
  }

  activate() {
    this.start();
  }

  handleTimer(tag: string) {
    if (tag === "stale") {
      this.fresh = false;
    }
  }

  handleResults(ctx: Batch) {
    this.start();
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.drawPage();
    }
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleInput(input: Input) {
    this.start();
    if (input.kind === "menu" && input.action === "hide") {
      const target = input.target;
      const id = discord_id(target) ?? target;
      const index = h.position(h.iter(this.ignored_people), (person) =>
        h.equal(discord_id(person.id) ?? person.id, id),
      );
      if (index != null) {
        h.remove(this.ignored_people, index);
        uiLib.toast("Their activity icons show again once the member list redraws");
      } else {
        this.readMembers();
        const name = h.otherwise(h.clone(h.get(this.names, id)), () => "Someone");
        uiLib.toast(`Hid ${name}'s activity icons, once the member list redraws`);
        const avatar = h.clone(h.get(this.avatars, id)) ?? "";
        this.ignored_people = h.append(
          this.ignored_people,
          Object.assign(new Person(), {
            id: target,
            name,
            avatar,
          }),
        );
      }
      this.saveLists();
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      this.pageInput(id, value);
    }
  }
}

export class Kind {
  static of(kind: string, name: string) {
    if (kind === "listening" && name === "Spotify") return "Spotify";
    if (kind === "listening") return "Listening";
    if (kind === "streaming") return "Streaming";
    if (kind === "watching") return "Watching";
    if (kind === "competing") return "Competing";
    if (kind === "hang") return "Hang";
    return "Playing";
  }

  static mark(kind: string) {
    if (kind === "Playing") return "🎮";
    if (kind === "Spotify") return "🎵";
    if (kind === "Listening") return "🎧";
    if (kind === "Streaming") return "📡";
    if (kind === "Watching") return "📺";
    if (kind === "Competing") return "🏆";
    if (kind === "Hang") return "💬";
  }

  /** Yapfast's own icon for this kind, drawn bare in the member list as its native activity icon. */
  static withIcon(kind: string) {
    if (kind === "Playing") return "gamepad";
    if (kind === "Spotify") return "music";
    if (kind === "Listening") return "headphones";
    if (kind === "Streaming") return "globe";
    if (kind === "Watching") return "eye";
    if (kind === "Competing") return "crown";
    if (kind === "Hang") return "message";
  }

  /** The setting that turns this kind's icons on. */
  static setting(kind: string) {
    if (kind === "Playing") return "playing";
    if (kind === "Spotify") return "spotify";
    if (kind === "Listening") return "listening";
    if (kind === "Streaming") return "streaming";
    if (kind === "Watching") return "watching";
    if (kind === "Competing") return "competing";
    if (kind === "Hang") return "hang";
  }

  static special(kind: string) {
    return kind === "Spotify" || kind === "Streaming";
  }
}

const plugin = new Activities();
register({
  member_decorate(request) {
    return plugin.member(h.hydrate(new MemberRequest(), request));
  },

  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
  },
});
