import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export function sort_key(sort) {
  const value1 = sort;
  if (value1 === "dm") {
    return "dm_probability";
  } else if (value1 === "vc") {
    return "vc_probability";
  } else if (value1 === "server") {
    return "server_message_probability";
  } else {
    return "communication_probability";
  }
}
export function ranked(users, sort, friends, most) {
  try {
    let key = sort_key(sort);
    let out = h.collect(
      h.filter_map(
        h.filter(h.iter(users), (user) => friends || !h.equal(user?.["is_friend"], true)),
        (user) => {
          try {
            let person = h.requireValue(h.as_str(user?.["person"]));
            let score = h.otherwise(h.as_f64(user[key]), () => h.as_f64(user?.["affinity"])) ?? 0.0;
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
export function default_avatar(person) {
  let id = h.parse(person) ?? 0;
  return `https://cdn.discordapp.com/embed/avatars/${Math.floor(id / 4194304) % 6}.png`;
}
export function known(person, found) {
  let name =
    h.filter(h.as_str(found?.["display_name"]), (name) => !h.is_empty(name)) ??
    h.as_str(found?.["name"]) ??
    "Unknown user";
  let avatar = h.map_or_else(
    h.filter(h.as_str(found?.["avatar"]), (avatar) => h.starts_with(avatar, "https://")),
    () => default_avatar(person),
    h.to_owned,
  );
  return Object.assign(new Person(), {
    id: person,
    name: name,
    username:
      h.filter(
        h.as_str(found?.["username"]) ?? h.as_str(found?.["name"]),
        (username) => !h.equal(username, name),
      ) ?? "",
    avatar: avatar,
  });
}
export class Person {
  id = "";
  name = "";
  username = "";
  avatar = "";
}
export class Implicit {
  host = new hostLib.Host();
  people = [];
  search = "";
  shown = [];
  $open() {
    this.search = h.clear(this.search);
    uiLib.dialog(uiLib.tree([uiLib.row([uiLib.spinner("Asking Discord")])]));
    {
      let answer = this.host.ask("relationships.affinities", { of: "users", detailed: true }, "affinities");
      if (answer != null) {
        this.$show(answer);
      }
    }
  }
  $person(person) {
    const value3 = this.host.ask("people.get", { person: person }, `name:${person}`);
    if (
      value3 != null &&
      h.has(value3, "ok") &&
      (() => {
        let found = value3.ok;
        return !(found == null);
      })()
    ) {
      let found = value3.ok;
      return known(person, found);
    } else {
      return Object.assign(new Person(), {
        id: person,
        name: "Unknown user",
        avatar: default_avatar(person),
      });
    }
  }
  $show(answer) {
    let users4;
    {
      const value5 = answer;
      if (h.has(value5, "ok")) {
        let value = value5.ok;
        users4 = h.clone(h.as_array(value?.["users"])) ?? [];
      } else if (h.has(value5, "error") || h.has(value5, "denied")) {
        let message = value5.error?.message ?? value5.denied?.reason;

        uiLib.dialog(uiLib.tree([uiLib.row([uiLib.empty_state("users", "Couldn't ask Discord", message)])]));
        return;
      } else {
        return;
      }
    }
    let ranked6 = ranked(
      users4,
      this.host.string("sort"),
      this.host.boolean("friends"),
      h.integer(h.clamp(hostLib.integer(this.host, "most"), 5, 100)),
    );
    this.people = h.collect(
      h.map(h.iter(ranked6), (arg7) => {
        let person = arg7[0];
        return this.$person(person);
      }),
    );
    if (!this.host.boolean("sort_by_affinity")) {
      h.sort_by_key(this.people, (person) => person.name.toLowerCase());
    }

    this.$draw();
  }
  $draw() {
    let find = this.search.trim().toLowerCase();
    let matching = h.collect(
      h.clone(
        h.filter(
          h.iter(this.people),
          (person) =>
            h.is_empty(find) ||
            h.contains(person.name.toLowerCase(), find) ||
            h.contains(person.username.toLowerCase(), find),
        ),
      ),
    );
    let rows = [
      uiLib.row([uiLib.title("Implicit Relationships")]),
      uiLib.row([uiLib.input("search", "Search", this.search)]),
    ];
    if (h.is_empty(this.people)) {
      rows = h.append(
        rows,
        uiLib.row([uiLib.empty_state("users", "No one's around to play with Wumpus.", "")]),
      );
    } else {
      if (h.is_empty(matching)) {
        rows = h.append(
          rows,
          uiLib.row([
            uiLib.empty_state("search", "Wumpus looked, but couldn't find anyone with that name.", ""),
          ]),
        );
      } else {
        rows = h.append(rows, uiLib.row([uiLib.caption(`Implicit: ${h.len(matching)}`)]));
      }
    }

    this.shown = h.clear(this.shown);
    for (const item8 of h.items(h.enumerate(h.iter(matching)))) {
      let index = item8[0];
      let person = item8[1];
      if (index > 0) {
        rows = h.append(rows, uiLib.row([uiLib.divider()]));
      }

      this.shown = h.append(this.shown, h.clone(person.id));
      let item = uiLib.list_row(person.avatar, person.name, person.username, true, [
        uiLib.icon_button(`profile.${index}`, "user", "Profile"),
        uiLib.icon_button(`copy.${index}`, "copy", "Copy user ID"),
      ]);
      item["width"] = 32;
      rows = h.append(rows, uiLib.row([item]));
    }
    uiLib.dialog(uiLib.tree(rows));
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item9 of h.items(answers.replies)) {
      let tag = item9[0];
      let answer = item9[1];
      if (h.equal(tag, "affinities")) {
        this.$show(answer);
      } else {
        let value10;
        let person;
        let value11;
        let found;
        let value12;
        let place;
        if (
          ((value10 = h.strip_prefix(tag, "name:")), value10 != null) &&
          ((person = value10), true) &&
          ((value11 = answer), h.has(value11, "ok")) &&
          ((found = value11.ok), true) &&
          !(found == null) &&
          ((value12 = h.position(h.iter(this.people), (listed) => h.equal(listed.id, person))),
          value12 != null) &&
          ((place = value12), true)
        ) {
          this.people[place] = known(person, found);
          this.$draw();
        }
      }
    }
  }
  $command(_ctx, _command) {
    this.$open();
    return "none";
  }
  $input(_ctx, input) {
    const value13 = input;
    if (
      value13?.kind === "menu" &&
      (() => {
        let action = value13.action;
        return h.equal(action, "open");
      })()
    ) {
      let action = value13.action;
      this.$open();
    } else if (
      value13?.kind === "widget" &&
      (() => {
        let slot = value13.slot;
        let id = value13.id;
        let value = value13.value;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value13.slot;
      let id = value13.id;
      let value = value13.value;

      if (h.equal(id, "search")) {
        this.search = value;
        this.$draw();
        return;
      }

      {
        let value14;
        let person;
        if (
          ((value14 = h.and_then(
            h.and_then(h.strip_prefix(id, "profile."), (index) => h.ok(h.parse(index))),
            (index) => h.get(this.shown, index),
          )),
          value14 != null) &&
          ((person = value14), true)
        ) {
          {
            let value15;
            let reason;
            if (
              ((value15 = uiLib.open_profile(person, undefined)), h.has(value15, "denied")) &&
              ((reason = value15.error?.message ?? value15.denied?.reason), true)
            ) {
              uiLib.toast(`Couldn't open the profile: ${reason}`);
            }
          }
          return;
        }
      }
      {
        let value16;
        let person;
        if (
          ((value16 = h.and_then(
            h.and_then(h.strip_prefix(id, "copy."), (index) => h.ok(h.parse(index))),
            (index) => h.get(this.shown, index),
          )),
          value16 != null) &&
          ((person = value16), true)
        ) {
          hostLib.post("clipboard.write", { text: person });
          uiLib.toast("Copied the user ID");
        }
      }
    } else {
    }
  }
}
const plugin = new Implicit();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  command(command) {
    return plugin.$command({}, command);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
