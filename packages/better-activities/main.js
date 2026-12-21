import * as indexLib from "../../kit/index";
import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as lookLib from "../../kit/look";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const FRESH_MS = 3000;
export function read_line(line) {
  try {
    let prefixes = [
      ["Listening to ", "listening"],
      ["Playing ", "playing"],
      ["Streaming ", "streaming"],
      ["Watching ", "watching"],
      ["Competing in ", "competing"],
    ];
    let value2 = h.requireValue(
      h.find_map(h.iter(prefixes), (arg1) => {
        try {
          let prefix = arg1[0];
          let kind = arg1[1];
          return [h.requireValue(h.strip_prefix(line, prefix)), kind];
        } catch (error) {
          return h.propagate(error);
        }
      }),
    );
    let rest = value2[0];
    let kind = value2[1];
    let name = rest.trim();
    return !h.is_empty(name) ? (() => [Kind.of(kind, name), name])() : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export function badge(activities, special_first, names) {
  try {
    let sorted = h.collect(h.iter(activities));
    if (special_first) {
      h.sort_by_key(sorted, (arg3) => {
        let kind = arg3[0];
        return !Kind.prototype.$special.call(kind);
      });
    }

    let first = h.requireValue(h.first(sorted));
    let marks = [];
    for (const item4 of h.items(sorted)) {
      let kind = item4[0];
      if (!h.contains(marks, Kind.prototype.$mark.call(kind))) {
        marks = h.append(marks, Kind.prototype.$mark.call(kind));
      }
    }
    let text5;
    if (names && h.equal(h.len(marks), 1)) {
      text5 = `${first[0].$mark()} ${first[1]}`;
    } else {
      text5 = h.concat(marks);
    }

    return uiLib.clip(text5, 16);
  } catch (error) {
    return h.propagate(error);
  }
}
export function badge_parts(activities, special_first, names) {
  try {
    let sorted = h.collect(h.iter(activities));
    if (special_first) {
      h.sort_by_key(sorted, (arg6) => {
        let kind = arg6[0];
        return !Kind.prototype.$special.call(kind);
      });
    }

    let first = h.requireValue(h.first(sorted));
    let kinds = [];
    for (const item7 of h.items(sorted)) {
      let kind = item7[0];
      if (
        !h.any(h.iter(kinds), (seen) =>
          h.equal(Kind.prototype.$mark.call(seen), Kind.prototype.$mark.call(kind)),
        )
      ) {
        kinds = h.append(kinds, kind);
      }
    }
    let text8;
    if (h.len(kinds) > 1) {
      text8 = `+${h.len(kinds) - 1}`;
    } else {
      if (names) {
        text8 = uiLib.clip(first[1], 16);
      } else {
        text8 = "";
      }
    }

    return [Kind.prototype.$icon.call(first[0]), text8];
  } catch (error) {
    return h.propagate(error);
  }
}
export class Person {
  toJSON() {
    const result = { ...this };
    if (h.is_empty(this.avatar)) delete result.avatar;
    return result;
  }
  id = "";
  name = "";
  avatar = "";
}
export class Activities {
  host = new hostLib.Host();
  started = false;
  lines = Object.create(null);
  names = Object.create(null);
  avatars = Object.create(null);
  fresh = false;
  unsupported = false;
  seen = [];
  ignored_people = [];
  ignored_activities = [];
  friends = [];
  pick_person = "";
  pick_activity = "";
  $start() {
    if (this.started) {
      return;
    }

    this.started = true;
    this.host.load(manifest);
    this.host.read_all();
    this.ignored_people = hostLib.get(this.host, "ignored_people") ?? [];
    this.ignored_activities = hostLib.get(this.host, "ignored_activities") ?? [];
    this.$draw_page();
  }
  $read_members() {
    if (this.unsupported || this.fresh) {
      return;
    }

    this.fresh = true;
    h.timers_after(FRESH_MS, "stale");
    {
      const value9 = this.host.ask("people.members", {}, "members");
      if (value9 != null && h.has(value9, "ok") && Array.isArray(value9.ok)) {
        let members = value9.ok;

        this.lines = h.clear(this.lines);
        for (const item10 of h.items(members)) {
          let member = item10;
          let value11 = h.as_str(member?.["id"]);
          if (!(value11 != null)) {
            continue;
          }
          let id = value11;
          let id12 = textLib.discord_id(id) ?? id;
          {
            let value13;
            let name;
            if (
              ((value13 = h.as_str(member?.["display_name"]) ?? h.as_str(member?.["name"])),
              value13 != null) &&
              ((name = value13), true)
            ) {
              h.insert(this.names, h.clone(id12), name);
            }
          }
          {
            let value14;
            let avatar;
            if (
              ((value14 = h.filter(h.as_str(member?.["avatar"]), (avatar) => !h.is_empty(avatar))),
              value14 != null) &&
              ((avatar = value14), true)
            ) {
              h.insert(this.avatars, h.clone(id12), avatar);
            }
          }
          {
            let line = h.as_str(member?.["activity"]);
            if (line != null) {
              {
                let value16;
                let name;
                if (
                  ((value16 = read_line(line)), value16 != null) &&
                  ((name = value16[1]), true) &&
                  h.len(this.seen) < 64
                ) {
                  h.insert(this.seen, name);
                }
              }
              h.insert(this.lines, id12, line);
            }
          }
        }
      } else if (value9 != null && value9 === "unsupported") {
        this.unsupported = true;
      } else {
      }
    }
  }
  $ignored(person) {
    return h.any(h.iter(this.ignored_people), (ignored) =>
      h.equal(textLib.discord_id(ignored.id) ?? ignored.id, person),
    );
  }
  $wanted(kind, name) {
    return (
      this.host.boolean(Kind.prototype.$setting.call(kind)) &&
      !h.any(h.iter(this.ignored_activities), (ignored) => h.eq_ignore_ascii_case(ignored, name))
    );
  }
  $reply(tag, answer) {
    try {
      let value17;
      let friends;
      if (
        h.equal(tag, "friends") &&
        ((value17 = answer), h.has(value17, "ok") && Array.isArray(value17.ok)) &&
        ((friends = value17.ok), true)
      ) {
        this.friends = h.collect(
          h.filter_map(h.iter(friends), (friend) => {
            try {
              return Object.assign(new Person(), {
                id: h.requireValue(h.as_str(friend?.["id"])),
                name: h.requireValue(h.as_str(friend?.["name"])),
                avatar: h.as_str(friend?.["avatar"]) ?? "",
              });
            } catch (error) {
              return h.propagate(error);
            }
          }),
        );
        this.$draw_page();
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $draw_page() {
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Member list", [form(["member_list", "names", "special_first", "bots"])]);
    rows = h.extended(
      rows,
      uiLib.group("Which activities get an icon", [
        form(["playing", "spotify", "listening", "streaming", "watching", "competing", "hang"]),
      ]),
    );
    let people = h.collect(
      h.map(h.enumerate(h.iter(this.ignored_people)), (arg18) => {
        let index = arg18[0];
        let person = arg18[1];
        return uiLib.row([
          uiLib.list_row(person.avatar, person.name, "", true, [
            uiLib.ghost(`remove.people.${index}`, "Remove"),
          ]),
        ]);
      }),
    );
    if (h.is_empty(people)) {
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
      rows = h.extended(rows, uiLib.group(`People left out · ${h.len(people)}`, people));
    }

    let candidates = this.$person_candidates();
    if (h.is_empty(candidates)) {
      rows = h.append(
        rows,
        uiLib.row([uiLib.muted("Your friends and the open member list appear here to pick from.")]),
      );
    } else {
      let options = h.collect(
        h.map(h.iter(candidates), (person) => [h.clone(person.name), h.clone(person.avatar)]),
      );
      let chosen19;
      if (h.any(h.iter(candidates), (person) => h.equal(person.name, this.pick_person))) {
        chosen19 = h.as_str(this.pick_person);
      } else {
        chosen19 = h.as_str(options[0][0]);
      }

      rows = h.append(
        rows,
        uiLib.row([
          uiLib.setting_with("Leave someone out", "", [
            uiLib.picker_with_icons("pick.people", "", options, chosen19),
            uiLib.small(uiLib.secondary("add.people", "Add")),
          ]),
        ]),
      );
    }

    let activities = h.collect(
      h.map(h.enumerate(h.iter(this.ignored_activities)), (arg20) => {
        let index = arg20[0];
        let name = arg20[1];
        return uiLib.row([
          uiLib.list_row("", name, "", false, [uiLib.ghost(`remove.activities.${index}`, "Remove")]),
        ]);
      }),
    );
    if (h.is_empty(activities)) {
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
      rows = h.extended(rows, uiLib.group(`Activities left out · ${h.len(activities)}`, activities));
    }

    let seen = h.collect(
      h.map(
        h.filter(h.iter(this.seen), (name) => !h.contains(this.ignored_activities, name)),
        h.as_str,
      ),
    );
    if (h.is_empty(seen)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.muted("Activities appear here to pick from once someone in the member list is doing one."),
        ]),
      );
    } else {
      let chosen21;
      if (h.contains(seen, h.as_str(this.pick_activity))) {
        chosen21 = h.as_str(this.pick_activity);
      } else {
        chosen21 = seen[0];
      }

      rows = h.append(
        rows,
        uiLib.row([
          uiLib.setting_with("Leave an activity out", "", [
            uiLib.dropdown("pick.activities", "", seen, chosen21),
            uiLib.small(uiLib.secondary("add.activities", "Add")),
          ]),
        ]),
      );
    }

    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $person_candidates() {
    let all = h.clone(this.friends);
    for (const item22 of h.items(this.names)) {
      let id = item22[0];
      let name = item22[1];
      if (!h.any(h.iter(all), (person) => h.equal(textLib.discord_id(person.id) ?? person.id, id))) {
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
    h.retain(all, (person) => !this.$ignored(textLib.discord_id(person.id) ?? person.id));
    h.sort_by_key(all, (person) => person.name.toLowerCase());
    h.truncate(all, 64);
    return all;
  }
  $save_lists() {
    hostLib.put(this.host, "ignored_people", this.ignored_people);
    hostLib.put(this.host, "ignored_activities", this.ignored_activities);
    this.$draw_page();
  }
  $page_input(id, value) {
    const value23 = id;
    if (value23 === "#opened") {
      this.$read_members();
      {
        let answer = this.host.ask("people.friends", {}, "friends");
        if (answer != null) {
          this.$reply("friends", answer);
        }
      }
      this.$draw_page();
    } else if (value23 === "pick.people") {
      this.pick_person = value;
    } else if (value23 === "pick.activities") {
      this.pick_activity = value;
    } else if (value23 === "add.people") {
      let candidates = this.$person_candidates();
      {
        let value25;
        let person;
        if (
          ((value25 =
            h.find(h.iter(candidates), (person) => h.equal(person.name, this.pick_person)) ??
            h.first(candidates)),
          value25 != null) &&
          ((person = value25), true)
        ) {
          this.ignored_people = h.append(this.ignored_people, h.clone(person));
          this.$save_lists();
        }
      }
    } else if (value23 === "add.activities") {
      let seen = h.collect(
        h.clone(h.filter(h.iter(this.seen), (name) => !h.contains(this.ignored_activities, name))),
      );
      {
        let value26;
        let name;
        if (
          ((value26 = h.find(h.iter(seen), (name) => h.equal(name, this.pick_activity)) ?? h.first(seen)),
          value26 != null) &&
          ((name = value26), true)
        ) {
          this.ignored_activities = h.append(this.ignored_activities, h.clone(name));
          this.$save_lists();
        }
      }
    } else {
      let other = value23;

      let value27;
      let index;
      if (
        ((value27 = h.and_then(h.strip_prefix(other, "remove.people."), (index) => h.ok(h.parse(index)))),
        value27 != null) &&
        ((index = value27), true)
      ) {
        if (index < h.len(this.ignored_people)) {
          h.remove(this.ignored_people, index);
          this.$save_lists();
        }
      } else {
        let value28;
        let index;
        if (
          ((value28 = h.and_then(h.strip_prefix(other, "remove.activities."), (index) =>
            h.ok(h.parse(index)),
          )),
          value28 != null) &&
          ((index = value28), true) &&
          index < h.len(this.ignored_activities)
        ) {
          h.remove(this.ignored_activities, index);
          this.$save_lists();
        }
      }
    }
  }
  $member(request) {
    try {
      this.$start();
      if (!this.host.boolean("member_list") || (request.bot && this.host.boolean("bots"))) {
        return undefined;
      }

      let person = textLib.discord_id(request.member) ?? request.member;
      if (this.$ignored(person)) {
        return undefined;
      }

      this.$read_members();
      let value29 = h.requireValue(read_line(h.requireValue(h.get(this.lines, person))));
      let kind = value29[0];
      let name = value29[1];
      if (!this.$wanted(kind, name)) {
        return undefined;
      }

      let value30 = h.requireValue(
        badge_parts([[kind, name]], this.host.boolean("special_first"), this.host.boolean("names")),
      );
      let icon = value30[0];
      let text = value30[1];
      return lookLib.MemberBadge.new_(text, "success").$icon(icon).$look("Plain").$into_answer();
    } catch (error) {
      return h.propagate(error);
    }
  }
  $activate(_ctx, _activation) {
    this.$start();
    return undefined;
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "stale")) {
      this.fresh = false;
    }

    return undefined;
  }
  $answered(ctx) {
    this.$start();
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.$draw_page();
    }

    for (const item31 of h.items(answers.replies)) {
      let tag = item31[0];
      let answer = item31[1];
      this.$reply(tag, answer);
    }
  }
  $input(_ctx, input) {
    this.$start();
    {
      const value32 = input;
      if (
        value32?.kind === "menu" &&
        (() => {
          let action = value32.action;
          let target = value32.target;
          return h.equal(action, "hide");
        })()
      ) {
        let action = value32.action;
        let target = value32.target;
        {
          let id = textLib.discord_id(target) ?? target;
          {
            let value33;
            let index;
            if (
              ((value33 = h.position(h.iter(this.ignored_people), (person) =>
                h.equal(textLib.discord_id(person.id) ?? person.id, id),
              )),
              value33 != null) &&
              ((index = value33), true)
            ) {
              h.remove(this.ignored_people, index);
              uiLib.toast("Their activity icons show again once the member list redraws");
            } else {
              this.$read_members();
              let name = h.otherwise(h.clone(h.get(this.names, id)), () => "Someone");
              uiLib.toast(`Hid ${name}'s activity icons, once the member list redraws`);
              let avatar = h.clone(h.get(this.avatars, id)) ?? "";
              this.ignored_people = h.append(
                this.ignored_people,
                Object.assign(new Person(), { id: h.clone(target), name: name, avatar: avatar }),
              );
            }
          }
          this.$save_lists();
        }
      } else if (
        value32?.kind === "widget" &&
        (() => {
          let slot = value32.slot;
          let id = value32.id;
          let value = value32.value;
          return h.equal(slot, "settings.page");
        })()
      ) {
        let slot = value32.slot;
        let id = value32.id;
        let value = value32.value;
        this.$page_input(id, value);
      } else {
      }
    }
  }
}
export class Kind {
  static of(kind, name) {
    const value34 = kind;
    if (value34 === "listening" && (() => h.equal(name, "Spotify"))()) {
      return "Spotify";
    } else if (value34 === "listening") {
      return "Listening";
    } else if (value34 === "streaming") {
      return "Streaming";
    } else if (value34 === "watching") {
      return "Watching";
    } else if (value34 === "competing") {
      return "Competing";
    } else if (value34 === "hang") {
      return "Hang";
    } else {
      return "Playing";
    }
  }
  $mark() {
    const value35 = this;
    if (value35 === "Playing") {
      return "🎮";
    } else if (value35 === "Spotify") {
      return "🎵";
    } else if (value35 === "Listening") {
      return "🎧";
    } else if (value35 === "Streaming") {
      return "📡";
    } else if (value35 === "Watching") {
      return "📺";
    } else if (value35 === "Competing") {
      return "🏆";
    } else if (value35 === "Hang") {
      return "💬";
    }
  }
  $icon() {
    const value36 = this;
    if (value36 === "Playing") {
      return "gamepad";
    } else if (value36 === "Spotify") {
      return "music";
    } else if (value36 === "Listening") {
      return "headphones";
    } else if (value36 === "Streaming") {
      return "globe";
    } else if (value36 === "Watching") {
      return "eye";
    } else if (value36 === "Competing") {
      return "crown";
    } else if (value36 === "Hang") {
      return "message";
    }
  }
  $setting() {
    const value37 = this;
    if (value37 === "Playing") {
      return "playing";
    } else if (value37 === "Spotify") {
      return "spotify";
    } else if (value37 === "Listening") {
      return "listening";
    } else if (value37 === "Streaming") {
      return "streaming";
    } else if (value37 === "Watching") {
      return "watching";
    } else if (value37 === "Competing") {
      return "competing";
    } else if (value37 === "Hang") {
      return "hang";
    }
  }
  $special() {
    return (() => {
      const value38 = this;
      if (value38 === "Spotify" || value38 === "Streaming") {
        return true;
      } else {
        return false;
      }
    })();
  }
}
const plugin = new Activities();
register({
  member_decorate(request) {
    return plugin.$member(h.hydrate(new indexLib.MemberRequest(), request));
  },
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
  },
});
