import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as friendsLib from "../../kit/friends";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as requestLib from "../../kit/request";
import * as uiLib from "../../kit/ui";
export const REGROUP_MS = 1000;
export function bare(id) {
  return h.rsplit(id, ":").next() ?? id;
}
export function more_line(n) {
  if (h.equal(n, 1)) {
    return "and 1 more blocked message";
  } else {
    return `and ${n} more blocked messages`;
  }
}
export function matches(person, search, fields) {
  let search1 = search.trim().toLowerCase();
  if (h.is_empty(search1)) {
    return true;
  }

  return (
    (fields.ids && h.equal(h.discord_person_id(person.id), h.discord_person_id(search1))) ||
    (fields.names && h.contains(person.name.toLowerCase(), search1)) ||
    (fields.usernames && h.contains(person.username.toLowerCase(), search1))
  );
}
export function read(list) {
  try {
    return h.collect(
      h.filter_map(h.iter(list), (p) => {
        try {
          return Object.assign(new Blocked(), {
            id: h.requireValue(h.as_str(p?.["id"])),
            name: h.as_str(p?.["name"]) ?? "",
            username: h.as_str(p?.["username"]) ?? "",
            avatar: h.filter(h.as_str(p?.["avatar"]), (a) => h.starts_with(a, "https://")) ?? "",
          });
        } catch (error) {
          return h.propagate(error);
        }
      }),
    );
  } catch (error) {
    return h.propagate(error);
  }
}
export function copy_label(what) {
  const value2 = what;
  if (value2 === "id") {
    return "user ID";
  } else if (value2 === "name") {
    return "display name";
  } else {
    return "username";
  }
}
export class Blocked {
  id = "";
  name = "";
  username = "";
  avatar = "";
}
export class BetterBlockedUsers {
  host = new hostLib.Host();
  people = [];
  loaded = false;
  search = "";
  shown = 0;
  asking = false;
  runs = Object.create(null);
  counts = Object.create(null);
  regroup = false;
  $is_blocked(person) {
    let person3 = h.discord_person_id(person);
    return (
      !h.is_empty(person3) && h.any(h.iter(this.people), (p) => h.equal(h.discord_person_id(p.id), person3))
    );
  }
  $decorate(request) {
    if (!this.host.boolean("group_messages") || request.own || !this.$is_blocked(request.author)) {
      return undefined;
    }

    let message = bare(request.message);
    if (!h.is_empty(request.previous_author) && this.$is_blocked(request.previous_author)) {
      let previous = bare(request.previous_message);
      let head = h.clone(h.get(this.runs, previous)) ?? previous;
      if (h.insert(this.runs, message, h.clone(head)) == null) {
        h.increment(this.counts, head, 1);
        if (!this.regroup) {
          this.regroup = true;
          h.timers_after(REGROUP_MS, "regroup");
        }
      }

      return Object.assign(new indexLib.Decoration(), { hide: true }).$into_answer();
    }

    h.insert(this.runs, h.clone(message), h.clone(message));
    {
      const value4 = h.get(this.counts, message) ?? 0;
      if (value4 === 0) {
        return undefined;
      } else {
        let n = value4;
        return indexLib.Decoration.annotation(more_line(n), "muted").$into_answer();
      }
    }
  }
  $fields() {
    return Object.assign(new Fields(), {
      names: this.host.boolean("search_names"),
      usernames: this.host.boolean("search_usernames"),
      ids: this.host.boolean("search_ids"),
    });
  }
  $ask() {
    this.asking = true;
    {
      let answer = this.host.ask("people.blocked", {}, "blocked");
      if (answer != null) {
        this.$reply("blocked", answer);
      }
    }
  }
  $reply(tag, answer) {
    {
      let person = h.strip_prefix(tag, "unblock:");
      if (person != null) {
        return this.$unblocked(person, answer);
      }
    }
    if (h.equal(tag, "blocked")) {
      this.asking = false;
      {
        let value7;
        let list;
        if (
          ((value7 = answer), h.has(value7, "ok") && Array.isArray(value7.ok)) &&
          ((list = value7.ok), true)
        ) {
          this.people = read(list);
          this.loaded = true;
          if (this.host.boolean("group_messages")) {
            this.runs = h.clear(this.runs);
            this.counts = h.clear(this.counts);
            indexLib.redecorate();
          }
        }
      }
      this.$page();
    }
  }
  $visible() {
    let found = h.collect(h.filter(h.iter(this.people), (p) => matches(p, this.search, this.$fields())));
    {
      const value8 = h.as_str(this.host.string("sort"));
      if (value8 === "name") {
        h.sort_by_key(found, (p) => p.name.toLowerCase());
      } else if (value8 === "username") {
        h.sort_by_key(found, (p) => p.username.toLowerCase());
      } else {
      }
    }
    return found;
  }
  $row(p) {
    let actions = [];
    if (this.host.boolean("show_profile_button")) {
      actions = h.append(actions, uiLib.small(uiLib.secondary(`profile:${p.id}`, "Show profile")));
    }

    if (this.host.boolean("show_copy_button")) {
      actions = h.append(
        actions,
        uiLib.small(
          uiLib.tip(
            uiLib.icon_button(`copy:${p.id}`, "copy", "Copy"),
            `Copy ${copy_label(this.host.string("copy_what"))}`,
          ),
        ),
      );
    }

    if (this.host.boolean("show_unblock_button")) {
      actions = h.append(actions, uiLib.small(uiLib.ghost(`unblock:${p.id}`, "Unblock")));
    }

    let name9;
    if (h.is_empty(p.name)) {
      name9 = h.clone(p.username);
    } else {
      name9 = h.clone(p.name);
    }

    let sub = h.clone(p.username);
    if (this.host.boolean("show_ids")) {
      let id = h.discord_person_id(p.id);
      sub = (() => {
        if (h.is_empty(sub)) {
          return id;
        } else {
          return `${sub} · ${id}`;
        }
      })();
    }

    return uiLib.list_row(p.avatar, name9, sub, true, actions);
  }
  $page() {
    let rows = [uiLib.row([uiLib.caption("Blocked users")])];
    let found = this.$visible();
    let total = h.len(this.people);
    let summary10;
    if (!this.loaded) {
      summary10 = "Loading...";
    } else {
      if (h.is_empty(this.search.trim())) {
        summary10 = `${total} blocked`;
      } else {
        summary10 = `${h.len(found)} of ${total} blocked`;
      }
    }

    rows = h.append(rows, uiLib.row([uiLib.muted(summary10)]));
    rows = h.append(rows, uiLib.row([uiLib.input("search", "Search users...", this.search)]));
    if (this.loaded && h.is_empty(found)) {
      rows = h.append(
        rows,
        (() => {
          if (h.equal(total, 0)) {
            return uiLib.row([
              uiLib.empty_state("ban", "No one is blocked", "People you block show up here."),
            ]);
          } else {
            return uiLib.row([
              uiLib.empty_state("search", "No one found", "Nobody blocked matches that search."),
            ]);
          }
        })(),
      );
    }

    let most = Math.max(this.shown, 1);
    for (const item11 of h.items(h.iter(found).take(most))) {
      let p = item11;
      rows = h.append(rows, uiLib.row([this.$row(p)]));
    }
    if (h.len(found) > most) {
      rows = h.append(rows, uiLib.row([uiLib.small(uiLib.ghost("more", `See ${h.len(found) - most} more`))]));
    }

    rows = h.extended(
      rows,
      uiLib.group("Settings", [
        uiLib.row([
          uiLib.settings_form([
            "search_names",
            "search_usernames",
            "search_ids",
            "remember_search",
            "sort",
            "page_size",
            "show_profile_button",
            "show_copy_button",
            "copy_what",
            "show_unblock_button",
            "show_ids",
          ]),
        ]),
      ]),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $person(id) {
    return h.find(h.iter(this.people), (p) => h.equal(p.id, id));
  }
  $act(id, value) {
    if (h.equal(id, "search")) {
      this.search = value;
      this.shown = this.$page_size();
      if (this.host.boolean("remember_search")) {
        hostLib.put(this.host, "last_search", this.search);
      }

      return this.$page();
    }

    if (h.equal(id, "more")) {
      this.shown += this.$page_size();
      return this.$page();
    }

    {
      let person = h.strip_prefix(id, "profile:");
      if (person != null) {
        requestLib.Request.new_("ui.open_profile", { person: person }).$post();
      } else {
        let person = h.strip_prefix(id, "copy:");
        if (person != null) {
          let value14 = h.clone(this.$person(person));
          if (!(value14 != null)) {
            return;
          }
          let p = value14;
          let text15;
          {
            const value16 = h.as_str(this.host.string("copy_what"));
            if (value16 === "id") {
              text15 = h.discord_person_id(p.id);
            } else if (value16 === "name") {
              text15 = h.clone(p.name);
            } else {
              text15 = h.clone(p.username);
            }
          }
          {
            const value17 = requestLib.refusal(
              requestLib.Request.new_("clipboard.write", { text: text15 }).$call(),
            );
            if (value17 == null) {
              uiLib.toast_icon(`Copied ${uiLib.clip(text15, 60)}`, "copy");
            } else if (value17 != null) {
              let why = value17;
              uiLib.toast_icon(`Couldn't copy: ${why}`, "close");
            }
          }
        } else {
          let person = h.strip_prefix(id, "unblock:");
          if (person != null) {
            let answer = friendsLib.remove(person).$ask(this.host, `unblock:${person}`);
            if (answer != null) {
              this.$unblocked(person, answer);
            }
          }
        }
      }
    }
  }
  $unblocked(person, answer) {
    let name = h.map(this.$person(person), (p) => h.clone(p.name)) ?? "";
    {
      const value20 = requestLib.refusal(answer);
      if (value20 == null) {
        uiLib.toast_icon(`Unblocked ${name}`, "check");
        h.retain(this.people, (p) => !h.equal(p.id, person));
        this.$page();
        this.$ask();
      } else if (value20 != null) {
        let why = value20;
        uiLib.toast_icon(`Couldn't unblock ${name}: ${why}`, "close");
      }
    }
  }
  $page_size() {
    return h.integer(Math.max(hostLib.number(this.host, "page_size"), 1.0));
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.shown = this.$page_size();
    if (this.host.boolean("remember_search")) {
      this.search = hostLib.get(this.host, "last_search") ?? "";
    }

    this.$page();
    this.$ask();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let touched = answers.touched();
    for (const item21 of h.items(answers.replies)) {
      let tag = item21[0];
      let answer = item21[1];
      this.$reply(tag, answer);
    }
    if (touched) {
      this.shown = this.$page_size();
      this.$page();
    }
  }
  $input(_ctx, input) {
    let value22;
    let slot;
    let id;
    let value;
    if (
      ((value22 = input), value22?.kind === "widget") &&
      ((slot = value22.slot), true) &&
      ((id = value22.id), true) &&
      ((value = value22.value), true) &&
      h.equal(slot, "settings.page")
    ) {
      if (h.equal(id, "#opened")) {
        this.$ask();
      } else {
        this.$act(id, value);
      }
    }
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "regroup") && this.regroup) {
      this.regroup = false;
      indexLib.redecorate();
    }

    return undefined;
  }
}
export class Fields {
  names = false;
  usernames = false;
  ids = false;
}
const plugin = new BetterBlockedUsers();
register({
  decorate(request) {
    return plugin.$decorate(h.hydrate(new indexLib.DecorateRequest(), request));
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
