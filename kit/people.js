import * as hostLib from "./host";
import * as h from "./helpers";
import * as uiLib from "./ui";
export const EXCEPT = "Everyone except these";
export const ONLY = "Only these";
export const OPTIONS = 64;
export const SEEN = 500;
export class Person {
  toJSON() {
    const result = { ...this };
    if (h.is_empty(this.avatar)) delete result.avatar;
    if (h.is_empty(this.username)) delete result.username;
    return result;
  }
  id = "";
  name = "";
  avatar = "";
  username = "";
}
export class People {
  allow = false;
  people = [];
  $listed(person) {
    return h.any(h.iter(this.people), (listed) => h.equal(listed.id, person));
  }
  $covers(person) {
    return h.equal(this.$listed(person), this.allow);
  }
}
export class Labels {
  mode = "";
  except = "";
  only = "";
  list = "";
  add = "";
  search = "";
  empty_except = "";
  empty_only = "";
  nobody = "";
  static default_() {
    return Object.assign(new Labels(), {
      mode: "Who it counts",
      except: EXCEPT,
      only: ONLY,
      list: "People",
      add: "Add a person",
      search: "Search for a person",
      empty_except: "Nobody yet, so it counts everyone.",
      empty_only: "Nobody yet. It counts nobody until you add someone.",
      nobody:
        "Your friends, the people in the open conversation and the people who write while it runs show up here.",
    });
  }
}
export class Candidate {
  person = new Person();
  source = "Me";
  label = "";
}
export class Picker {
  name = "";
  labels = Labels.default_();
  fixed = undefined;
  default_allow = false;
  people = new People();
  known = [];
  choosing = "";
  finding = "";
  loaded = false;
  redraw = false;
  static default_() {
    return Picker.named("people");
  }
  static named(name) {
    return Object.assign(new Picker(), {
      name: name,
      labels: Labels.default_(),
      fixed: undefined,
      default_allow: false,
      people: new People(),
      known: [],
      choosing: "",
      finding: "",
      loaded: false,
      redraw: false,
    });
  }
  $labels(labels) {
    this.labels = labels;
    return this;
  }
  $fixed(allow) {
    this.fixed = allow;
    this.default_allow = allow;
    this.people.allow = allow;
    return this;
  }
  $only_at_first() {
    this.default_allow = true;
    this.people.allow = true;
    return this;
  }
  $name() {
    return this.name;
  }
  $covers(person) {
    return this.people.$covers(person);
  }
  $listed(person) {
    return this.people.$listed(person);
  }
  $load(host) {
    if (this.loaded) {
      return;
    }

    this.loaded = true;
    this.people = Object.assign(
      new People(),
      { allow: this.default_allow, people: [] },
      hostLib.get(host, this.name),
    );
    {
      let allow = this.fixed;
      if (allow != null) {
        this.people.allow = allow;
      }
    }
  }
  $tag(what) {
    return `${this.name}.${what}`;
  }
  $refresh(host) {
    for (const item2 of h.items([
      ["account.me", "me"],
      ["people.friends", "friends"],
      ["people.members", "members"],
    ])) {
      let call = item2[0];
      let what = item2[1];
      {
        let answer = host.ask(call, {}, this.$tag(what));
        if (answer != null) {
          this.$take(what, answer);
        }
      }
    }
  }
  $answered(tag, answer) {
    let value4 = h.and_then(h.strip_prefix(tag, h.as_str(this.name)), (rest) => h.strip_prefix(rest, "."));
    if (!(value4 != null)) {
      return false;
    }
    let what = value4;
    return (
      (() => {
        const value5 = what;
        if (value5 === "me" || value5 === "friends" || value5 === "members") {
          return true;
        } else {
          return false;
        }
      })() && this.$take(what, answer)
    );
  }
  $seen(id, name, avatar) {
    let id6 = h.discord_person_id(id);
    let fresh = !h.any(h.iter(this.known), (known) => h.equal(known.person.id, id6));
    if (fresh && h.filter(h.iter(this.known), (known) => h.equal(known.source, "Seen")).count() >= SEEN) {
      let value7;
      let at;
      if (
        ((value7 = h.position(h.iter(this.known), (known) => h.equal(known.source, "Seen"))),
        value7 != null) &&
        ((at = value7), true)
      ) {
        h.remove(this.known, at);
      }
    }

    this.$offer(Object.assign(new Person(), { id: id6, name: name, avatar: avatar, username: "" }), "Seen");
    return fresh;
  }
  $take(what, answer) {
    let value8 = answer;
    if (!h.has(value8, "ok")) {
      return false;
    }
    let value = value8.ok;
    let value10 = (() => {
      const value9 = [what, value];
      if (value9[0] === "me" && h.object(value9[1])) {
        return ["Me", [h.clone(value)]];
      } else if (value9[0] === "friends" && Array.isArray(value9[1])) {
        let all = value9[1];
        return ["Friend", h.clone(all)];
      } else if (value9[0] === "members" && Array.isArray(value9[1])) {
        let all = value9[1];
        return ["Member", h.clone(all)];
      } else {
        return false;
      }
    })();
    let source = value10[0];
    let list = value10[1];
    for (const item11 of h.items(list)) {
      let person = item11;
      let value12 = h.filter(h.as_str(person?.["id"]), (id) => !h.is_empty(id));
      if (!(value12 != null)) {
        continue;
      }
      let id = value12;
      let name = h.as_str(person?.["display_name"]) ?? h.as_str(person?.["name"]) ?? id;
      this.$offer(
        Object.assign(new Person(), {
          id: id,
          name: name,
          avatar: h.as_str(person?.["avatar"]) ?? "",
          username:
            h.as_str(person?.["username"]) ??
            h.and(h.as_str(person?.["display_name"]), h.as_str(person?.["name"])) ??
            "",
        }),
        source,
      );
    }
    return true;
  }
  $offer(person, source) {
    if (h.is_empty(person.id)) {
      return;
    }

    person.id = h.discord_person_id(person.id);
    if (!h.starts_with(person.avatar, "https://")) {
      person.avatar = h.clear(person.avatar);
    }

    if (h.is_empty(person.name.trim())) {
      person.name = `User ${person.id}`;
    }

    if (h.equal(person.username, person.name)) {
      person.username = h.clear(person.username);
    }

    {
      const value13 = h.find(h.iter(this.known), (known) => h.equal(known.person.id, person.id));
      if (value13 != null) {
        let known = value13;

        if (source < known.source) {
          known.source = source;
          known.person.name = person.name;
        }

        if (!h.is_empty(person.avatar)) {
          known.person.avatar = person.avatar;
        }

        if (!h.is_empty(person.username)) {
          known.person.username = person.username;
        }
      } else if (value13 == null) {
        this.known = h.append(
          this.known,
          Object.assign(new Candidate(), { label: h.clone(person.name), person: person, source: source }),
        );
      }
    }
    this.$sort();
  }
  $sort() {
    h.sort_by(
      this.known,
      (a, b) =>
        h.cmp(a.source, b.source) ||
        (() => h.cmp(a.person.name.toLowerCase(), b.person.name.toLowerCase()))(),
    );
    let count = Object.create(null);
    for (const item14 of h.items(this.known)) {
      let known = item14;
      h.increment(count, h.clone(known.person.name), 1);
    }
    let used = Object.create(null);
    for (const item15 of h.items(this.known)) {
      let known = item15;
      let name = known.person.name;
      known.label = (() => {
        if (count[name] < 2) {
          return h.clone(name);
        } else {
          if (!h.is_empty(known.person.username)) {
            return `${name} (@${known.person.username})`;
          } else {
            let n = h.entry(used, h.clone(name)).$or_default();
            n += 1;
            return `${name} (${n})`;
          }
        }
      })();
    }
  }
  $offered() {
    let find = this.finding.trim().toLowerCase();
    let matching = h.collect(
      h.filter(
        h.filter(h.iter(this.known), (known) => !this.people.$listed(known.person.id)),
        (known) =>
          h.is_empty(find) ||
          h.contains(known.person.name.toLowerCase(), find) ||
          h.contains(known.person.username.toLowerCase(), find),
      ),
    );
    let more = h.saturating_sub(h.len(matching), OPTIONS);
    return [h.collect(h.iter(matching).take(OPTIONS)), more];
  }
  $take_redraw() {
    return h.take(this.redraw, (next) => (this.redraw = next));
  }
  $rows(what) {
    let labels = this.labels;
    let name = this.name;
    let rows = [];
    if (this.fixed == null) {
      let mode16;
      if (this.people.allow) {
        mode16 = labels.only;
      } else {
        mode16 = labels.except;
      }

      rows = h.append(
        rows,
        uiLib.row([
          uiLib.setting(
            labels.mode,
            what,
            uiLib.segmented(`${name}.mode`, [h.as_str(labels.except), h.as_str(labels.only)], mode16),
          ),
        ]),
      );
    }

    let listed = this.people.people;
    let caption17;
    if (h.is_empty(listed)) {
      caption17 = h.clone(labels.list);
    } else {
      caption17 = `${labels.list} · ${h.len(listed)}`;
    }

    rows = h.append(rows, uiLib.row([uiLib.caption(caption17)]));
    if (this.fixed != null && !h.is_empty(what)) {
      rows = h.append(rows, uiLib.row([uiLib.muted(what)]));
    }

    if (h.is_empty(listed)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.muted(
            (() => {
              if (this.people.allow) {
                return labels.empty_only;
              } else {
                return labels.empty_except;
              }
            })(),
          ),
        ]),
      );
    }

    for (const item18 of h.items(h.enumerate(h.iter(listed)))) {
      let index = item18[0];
      let person = item18[1];
      let known = h.map(
        h.find(h.iter(this.known), (known) => h.equal(known.person.id, person.id)),
        (known) => known.person,
      );
      let avatar =
        h.filter(
          h.map(known, (known19) => h.as_str(known19.avatar)),
          (avatar) => !h.is_empty(avatar),
        ) ?? person.avatar;
      let username20;
      if (h.is_empty(person.username)) {
        username20 = h.map(known, (known21) => h.as_str(known21.username)) ?? "";
      } else {
        username20 = person.username;
      }

      let sub22;
      if (h.is_empty(username20)) {
        sub22 = "";
      } else {
        sub22 = `@${username20}`;
      }

      let shown =
        h.filter(h.as_str(person.name), (name25) => !h.is_empty(name25.trim())) ??
        h.filter(
          h.map(known, (known24) => h.as_str(known24.name)),
          (name23) => !h.is_empty(name23.trim()),
        );
      let shown26 = h.map_or_else(shown, () => `User ${person.id}`, h.to_owned);
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.list_row(avatar, shown26, sub22, true, [uiLib.ghost(`${name}.remove.${index}`, "Remove")]),
        ]),
      );
    }
    let value27 = this.$offered();
    let free = value27[0];
    let more = value27[1];
    if (h.len(this.known) > 12) {
      rows = h.append(rows, uiLib.row([uiLib.input(`${name}.find`, labels.search, this.finding)]));
    }

    if (h.is_empty(free)) {
      let line28;
      if (!h.is_empty(this.finding.trim())) {
        line28 = "Nobody matches the search.";
      } else {
        if (h.is_empty(this.known)) {
          line28 = labels.nobody;
        } else {
          line28 = "Nobody more to add.";
        }
      }

      rows = h.append(rows, uiLib.row([uiLib.muted(line28)]));
    } else {
      let options = h.collect(h.map(h.iter(free), (c) => [h.clone(c.label), h.clone(c.person.avatar)]));
      let chosen = h.clone((h.find(h.iter(free), (c) => h.equal(c.label, this.choosing)) ?? free[0]).label);
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.setting_with(labels.add, "", [
            uiLib.picker_with_icons(`${name}.pick`, "", options, chosen),
            uiLib.small(uiLib.secondary(`${name}.add`, "Add")),
          ]),
        ]),
      );
      if (more > 0) {
        rows = h.append(rows, uiLib.row([uiLib.muted(`${more} more: search to find them.`)]));
      }
    }

    return rows;
  }
  $input(host, id, value) {
    const value29 = this.$edit(id, value);
    if (value29 === "Changed") {
      hostLib.put(host, this.name, this.people);
      return true;
    } else if (value29 === "Redraw") {
      this.redraw = true;
      return false;
    } else if (value29 === "None") {
      return false;
    }
  }
  $edit(id, value) {
    let value30 = h.and_then(h.strip_prefix(id, h.as_str(this.name)), (rest) => h.strip_prefix(rest, "."));
    if (!(value30 != null)) {
      return "None";
    }
    let rest = value30;
    {
      const value31 = rest;
      if (value31 === "mode" && (() => this.fixed == null)()) {
        let allow = h.equal(value, this.labels.only);
        if (h.equal(allow, this.people.allow)) {
          return "None";
        }

        this.people.allow = allow;
      } else if (value31 === "pick") {
        this.choosing = value;
        return "None";
      } else if (value31 === "find") {
        this.finding = value;
        return "Redraw";
      } else if (value31 === "add") {
        let value32 = this.$offered();
        let free = value32[0];
        let value33 = h.map(
          h.find(h.iter(free), (c) => h.equal(c.label, this.choosing)) ?? h.first(free),
          (c) => h.clone(c.person),
        );
        if (!(value33 != null)) {
          return "None";
        }
        let pick = value33;
        this.people.people = h.append(this.people.people, pick);
        this.choosing = h.clear(this.choosing);
      } else {
        let value34 = h.and_then(h.strip_prefix(rest, "remove."), (index) => h.ok(h.parse(index)));
        if (!(value34 != null)) {
          return "None";
        }
        let index = value34;
        if (index >= h.len(this.people.people)) {
          return "None";
        }

        h.remove(this.people.people, index);
      }
    }
    return "Changed";
  }
  $add_from_menu(host, id, name) {
    if (h.is_empty(id) || this.people.$listed(id)) {
      return false;
    }

    let person = this.$person_for(id, name);
    {
      let value35;
      let found;
      if (
        h.is_empty(person.name) &&
        ((value35 = host.ask("people.get", { person: id }, this.$tag("person"))),
        value35 != null && h.has(value35, "ok")) &&
        ((found = value35.ok), true) &&
        h.is_object(found)
      ) {
        person.name = h.as_str(found?.["display_name"]) ?? h.as_str(found?.["name"]) ?? "";
        if (h.is_empty(person.avatar)) {
          person.avatar = h.filter(h.as_str(found?.["avatar"]), (a) => h.starts_with(a, "https://")) ?? "";
        }
      }
    }
    this.$list(person);
    hostLib.put(host, this.name, this.people);
    return true;
  }
  $remove(host, id) {
    let before = h.len(this.people.people);
    h.retain(this.people.people, (person) => !h.equal(person.id, id));
    if (h.equal(h.len(this.people.people), before)) {
      return false;
    }

    hostLib.put(host, this.name, this.people);
    return true;
  }
  $person_for(id, name) {
    let known = h.map(
      h.find(h.iter(this.known), (known) => h.equal(known.person.id, id)),
      (known) => h.clone(known.person),
    );
    let person = h.otherwise(known, () => Object.assign(new Person(), { id: id }));
    if (!h.is_empty(name.trim())) {
      person.name = name.trim();
    }

    return person;
  }
  $list(person) {
    if (h.is_empty(person.name)) {
      person.name = `User ${person.id}`;
    }

    this.people.people = h.append(this.people.people, person);
  }
}
