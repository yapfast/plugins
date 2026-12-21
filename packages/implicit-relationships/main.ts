import { post, register, type Answer, type Json, type Reply } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_array as asArray,
  as_f64 as asNumber,
  as_str as asString,
  filter as filterValue,
  get as getField,
  has as hasField,
  map_or_else as mapOrElse,
  parse as parseInteger,
  partial_cmp as partialCmp,
  reason as answerReason,
  sort_by_key as sortByKey,
  strip_prefix as stripPrefix,
  to_owned as toOwned,
  truncate,
} from "../../kit/helpers";
import { Host, integerSetting } from "../../kit/host";
import * as ui from "../../kit/ui";

/** The key a sort reads, and the probability's label. */
export function sortKey(sort: string) {
  if (sort === "dm") return "dm_probability";
  if (sort === "vc") return "vc_probability";
  if (sort === "server") return "server_message_probability";
  return "communication_probability";
}

/** The people to show, sorted, each `(person, score)`. */
export function ranked(users: Json[], sort: string, friends: boolean, most: number) {
  const key = sortKey(sort);
  const out = users
    .filter((user) => friends || getField(user, "is_friend") !== true)
    .map((user) => {
      const person = asString(getField(user, "person"));
      if (person == null) return;
      const score = asNumber(getField(user, key)) ?? asNumber(getField(user, "affinity")) ?? 0.0;
      return [person, score] as const;
    })
    .filter((value) => value != null);
  out.sort((a, b) => partialCmp(b[1], a[1]) ?? "Equal");
  truncate(out, most);
  return out;
}

/** Discord's default avatar for an ID, as its clients draw a person without one. */
export function defaultAvatar(person: string) {
  const id = parseInteger(person) ?? 0;
  return `https://cdn.discordapp.com/embed/avatars/${Math.floor(id / 4194304) % 6}.png`;
}

/** A person from `people.get`'s answer. */
export function known(person: string, found: Json) {
  const name =
    (asString(getField(found, "display_name")) || undefined) ??
    asString(getField(found, "name")) ??
    "Unknown user";
  const avatar = mapOrElse(
    filterValue(asString(getField(found, "avatar")), (avatar) => avatar.startsWith("https://")),
    () => defaultAvatar(person),
    toOwned,
  );
  return {
    id: person,
    name,
    username:
      filterValue(
        asString(getField(found, "username")) ?? asString(getField(found, "name")),
        (username) => username !== name,
      ) ?? "",
    avatar,
  };
}

export type Person = {
  id: string;
  name: string;
  username: string;
  avatar: string;
};

const host = new Host();
/** Everyone on the list, in its order. */
let people: Person[] = [];
/** What the search field holds. */
let search = "";
/** The ids of the rows drawn, by their place. */
let shown: string[] = [];

function open() {
  search = "";
  ui.dialog(ui.tree([ui.row([ui.spinner("Asking Discord")])]));
  const answer = host.ask(
    "relationships.affinities",
    {
      of: "users",
      detailed: true,
    },
    "affinities",
  );
  if (answer != null) {
    show(answer);
  }
}
/** A person as Yapfast knows them; anyone it doesn't (yet) as an unknown user with Discord's default avatar for their ID, filled in when `people.get` answers later. */
function withPerson(person: string) {
  const reply = host.ask(
    "people.get",
    {
      person,
    },
    `name:${person}`,
  );
  if (reply != null && hasField(reply, "ok") && reply.ok != null) {
    const found = reply.ok;
    return known(person, found);
  } else {
    return {
      username: "",
      id: person,
      name: "Unknown user",
      avatar: defaultAvatar(person),
    };
  }
}

function show(answer: Answer) {
  let users;
  if (answer !== "unsupported" && "ok" in answer) {
    const value = answer.ok;
    users = asArray(getField(value, "users")) ?? [];
  } else if (hasField(answer, "error") || hasField(answer, "denied")) {
    const message = answerReason(answer);
    ui.dialog(ui.tree([ui.row([ui.empty_state("users", "Couldn't ask Discord", message)])]));
    return;
  } else {
    return;
  }
  const nextRanked = ranked(
    users,
    host.string("sort"),
    host.boolean("friends"),
    Math.trunc(Math.min(100, Math.max(5, integerSetting(host, "most")))),
  );
  people = nextRanked.map((item) => {
    const person = item[0];
    return withPerson(person);
  });
  if (!host.boolean("sort_by_affinity")) {
    sortByKey(people, (person) => person.name.toLowerCase());
  }
  draw();
}
/** The list as the Friends tab's Implicit section draws it: the search, the count, then each person with their buttons at the row's end. */
function draw() {
  const find = search.trim().toLowerCase();
  const matching = people.filter(
    (person) =>
      !find || person.name.toLowerCase().includes(find) || person.username.toLowerCase().includes(find),
  );
  const rows = [ui.row([ui.title("Implicit Relationships")]), ui.row([ui.input("search", "Search", search)])];
  if (people.length === 0) {
    rows.push(ui.row([ui.empty_state("users", "No one's around to play with Wumpus.", "")]));
  } else if (matching.length === 0) {
    rows.push(
      ui.row([ui.empty_state("search", "Wumpus looked, but couldn't find anyone with that name.", "")]),
    );
  } else {
    rows.push(ui.row([ui.caption(`Implicit: ${matching.length}`)]));
  }
  shown = [];
  for (const [index, person] of matching.entries()) {
    if (index > 0) {
      rows.push(ui.row([ui.divider()]));
    }
    shown.push(person.id);
    const item = ui.list_row(person.avatar, person.name, person.username, true, [
      ui.icon_button(`profile.${index}`, "user", "Profile"),
      ui.icon_button(`copy.${index}`, "copy", "Copy user ID"),
    ]);
    item.width = 32;
    rows.push(ui.row([item]));
  }
  ui.dialog(ui.tree(rows));
}

register({
  activate() {
    host.load(manifest);
  },
  command(): Reply {
    open();
    return "none";
  },
  input(input: Input) {
    if (input.kind === "menu" && input.action === "open") {
      open();
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const value = input.value;
      if (id === "search") {
        search = value;
        draw();
        return;
      }
      const match = andThen(parseInteger(stripPrefix(id, "profile.")), (index) => shown[index]);
      if (match != null) {
        const person = match;
        const openProfile = ui.open_profile(person, undefined);
        if (hasField(openProfile, "denied")) {
          const reason = answerReason(openProfile);
          ui.toast(`Couldn't open the profile: ${reason}`);
        }
        return;
      }
      const selection = andThen(parseInteger(stripPrefix(id, "copy.")), (index) => shown[index]);
      if (selection != null) {
        const person = selection;
        post("clipboard.write", {
          text: person,
        });
        ui.toast("Copied the user ID");
      }
    }
  },
  event(batch) {
    if (!batch.results.length) return;
    const answers = host.absorb(batch);
    for (const [tag, answer] of answers.replies) {
      if (tag === "affinities") {
        show(answer);
      } else {
        const person = stripPrefix(tag, "name:");
        if (person != null) {
          const entry = answer;
          if (hasField(entry, "ok")) {
            const found = entry.ok;
            if (found != null) {
              const place = people.findIndex((listed) => listed.id === person);
              if (place >= 0) {
                people[place] = known(person, found);
                draw();
              }
            }
          }
        }
      }
    }
  },
});
