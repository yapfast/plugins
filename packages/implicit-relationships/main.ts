import { register, type Answer, type Batch, type Json, type Reply } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, integerSetting, post } from "../../kit/host";
import * as uiLib from "../../kit/ui";

/** The key a sort reads, and the probability's label. */
export function sortKey(sort: string) {
  if (sort === "dm") return "dm_probability";
  if (sort === "vc") return "vc_probability";
  if (sort === "server") return "server_message_probability";
  return "communication_probability";
}

/** The people to show, sorted, each `(person, score)`. */
export function ranked(users: Json[], sort: string, friends: boolean, most: number) {
  try {
    const key = sortKey(sort);
    const out = h.collect(
      h.filter_map(
        h.filter(h.iter(users), (user) => friends || h.get(user, "is_friend") !== true),
        (user) => {
          try {
            const person = h.requireValue(h.as_str(h.get(user, "person")));
            const score =
              h.otherwise(h.as_f64(h.get(user, key)), () => h.as_f64(h.get(user, "affinity"))) ?? 0.0;
            return [person, score];
          } catch (error) {
            return h.propagate(error);
          }
        },
      ),
    );
    h.sort_by(out, (a, b) => h.partial_cmp(b[1], a[1]) ?? "Equal");
    h.truncate(out, most);
    return out;
  } catch (error) {
    return h.propagate(error);
  }
}

/** Discord's default avatar for an ID, as its clients draw a person without one. */
export function defaultAvatar(person: string) {
  const id = h.parse(person) ?? 0;
  return `https://cdn.discordapp.com/embed/avatars/${Math.floor(id / 4194304) % 6}.png`;
}

/** A person from `people.get`'s answer. */
export function known(person: string, found: Json) {
  const name =
    h.filter(h.as_str(h.get(found, "display_name")), (name) => !h.is_empty(name)) ??
    h.as_str(h.get(found, "name")) ??
    "Unknown user";
  const avatar = h.map_or_else(
    h.filter(h.as_str(h.get(found, "avatar")), (avatar) => h.starts_with(avatar, "https://")),
    () => defaultAvatar(person),
    h.to_owned,
  );
  return Object.assign(new Person(), {
    id: person,
    name,
    username:
      h.filter(
        h.as_str(h.get(found, "username")) ?? h.as_str(h.get(found, "name")),
        (username) => !h.equal(username, name),
      ) ?? "",
    avatar,
  });
}

export class Person {
  id = "";
  name = "";
  username = "";
  avatar = "";
}

export class Implicit {
  host = new Host();

  /** Everyone on the list, in its order. */
  people: Person[] = [];

  /** What the search field holds. */
  search = "";

  /** The ids of the rows drawn, by their place. */
  shown: string[] = [];

  open() {
    this.search = h.clear(this.search);
    uiLib.dialog(uiLib.tree([uiLib.row([uiLib.spinner("Asking Discord")])]));
    const answer = this.host.ask(
      "relationships.affinities",
      {
        of: "users",
        detailed: true,
      },
      "affinities",
    );
    if (answer != null) {
      this.show(answer);
    }
  }

  /** A person as Yapfast knows them; anyone it doesn't (yet) as an unknown user with Discord's default avatar for their ID, filled in when `people.get` answers later. */
  withPerson(person: string) {
    const askResult = this.host.ask(
      "people.get",
      {
        person,
      },
      `name:${person}`,
    );
    if (askResult != null && h.has(askResult, "ok") && askResult.ok != null) {
      const found = askResult.ok;
      return known(person, found);
    } else {
      return Object.assign(new Person(), {
        id: person,
        name: "Unknown user",
        avatar: defaultAvatar(person),
      });
    }
  }

  show(answer: Answer) {
    let users;
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      users = h.clone(h.as_array(h.get(value, "users"))) ?? [];
    } else if (h.has(answer, "error") || h.has(answer, "denied")) {
      const message = h.reason(answer);
      uiLib.dialog(uiLib.tree([uiLib.row([uiLib.empty_state("users", "Couldn't ask Discord", message)])]));
      return;
    } else {
      return;
    }
    const nextRanked = ranked(
      users,
      this.host.string("sort"),
      this.host.boolean("friends"),
      Math.trunc(h.clamp(integerSetting(this.host, "most"), 5, 100)),
    );
    this.people = h.collect(
      h.map(h.iter(nextRanked), (item) => {
        const person = item[0];
        return this.withPerson(person);
      }),
    );
    if (!this.host.boolean("sort_by_affinity")) {
      h.sort_by_key(this.people, (person) => person.name.toLowerCase());
    }
    this.draw();
  }

  /** The list as the Friends tab's Implicit section draws it: the search, the count, then each person with their buttons at the row's end. */
  draw() {
    const find = this.search.trim().toLowerCase();
    const matching = h.collect(
      h.clone(
        h.filter(
          h.iter(this.people),
          (person) =>
            find.length === 0 ||
            h.contains(person.name.toLowerCase(), find) ||
            h.contains(person.username.toLowerCase(), find),
        ),
      ),
    );
    let rows = [
      uiLib.row([uiLib.title("Implicit Relationships")]),
      uiLib.row([uiLib.input("search", "Search", this.search)]),
    ];
    if (this.people.length === 0) {
      rows.push(uiLib.row([uiLib.empty_state("users", "No one's around to play with Wumpus.", "")]));
    } else if (matching.length === 0) {
      rows.push(
        uiLib.row([
          uiLib.empty_state("search", "Wumpus looked, but couldn't find anyone with that name.", ""),
        ]),
      );
    } else {
      rows.push(uiLib.row([uiLib.caption(`Implicit: ${matching.length}`)]));
    }
    this.shown = h.clear(this.shown);
    for (const nextItem of h.items(h.enumerate(h.iter(matching)))) {
      const [index, person] = nextItem;
      if (index > 0) {
        rows.push(uiLib.row([uiLib.divider()]));
      }
      this.shown.push(h.clone(person.id));
      const item = uiLib.list_row(person.avatar, person.name, person.username, true, [
        uiLib.icon_button(`profile.${index}`, "user", "Profile"),
        uiLib.icon_button(`copy.${index}`, "copy", "Copy user ID"),
      ]);
      item.width = 32;
      rows.push(uiLib.row([item]));
    }
    uiLib.dialog(uiLib.tree(rows));
  }

  activate() {
    this.host.load(manifest);
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (tag === "affinities") {
        this.show(answer);
      } else {
        const person = h.strip_prefix(tag, "name:");
        let entry;
        let found;
        let nextEntry;
        let place;
        if (person != null) {
          if (
            ((entry = answer), h.has(entry, "ok")) &&
            ((found = entry.ok), true) &&
            found != null &&
            ((nextEntry = h.position(h.iter(this.people), (listed) => listed.id === person)),
            nextEntry != null) &&
            ((place = nextEntry), true)
          ) {
            this.people[place] = known(person, found);
            this.draw();
          }
        }
      }
    }
  }

  handleCommand(): Reply {
    this.open();
    return "none";
  }

  handleInput(input: Input) {
    if (input.kind === "menu" && input.action === "open") {
      this.open();
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const value = input.value;
      if (id === "search") {
        this.search = value;
        this.draw();
        return;
      }
      const andThenResult = h.and_then(
        h.and_then(h.strip_prefix(id, "profile."), (index) => h.ok(h.parse(index))),
        (index) => h.get(this.shown, index),
      );
      if (andThenResult != null) {
        const person = andThenResult;
        const openProfileResult = uiLib.open_profile(person, undefined);
        if (h.has(openProfileResult, "denied")) {
          const reason = h.reason(openProfileResult);
          uiLib.toast(`Couldn't open the profile: ${reason}`);
        }
        return;
      }
      const nextAndThenResult = h.and_then(
        h.and_then(h.strip_prefix(id, "copy."), (index) => h.ok(h.parse(index))),
        (index) => h.get(this.shown, index),
      );
      if (nextAndThenResult != null) {
        const person = nextAndThenResult;
        post("clipboard.write", {
          text: person,
        });
        uiLib.toast("Copied the user ID");
      }
    }
  }
}

const plugin = new Implicit();
register({
  activate() {
    plugin.activate();
  },

  command(command) {
    return plugin.handleCommand();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
