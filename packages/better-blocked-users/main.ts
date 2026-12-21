import { register, type Answer, type Batch, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as friendsLib from "../../kit/friends";
import { Host, getStored, numericSetting, putStored } from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import { Request, refusal } from "../../kit/request";
import * as uiLib from "../../kit/ui";

export const REGROUP_MS = 1000;

export function bare(id: string) {
  return h.rsplit(id, ":").next() ?? id;
}

/** "and 1 more blocked message" / "and 3 more blocked messages". */
export function moreLine(n: number) {
  if (n === 1) return "and 1 more blocked message";
  return `and ${n} more blocked messages`;
}

/** The original's `getFilteredUsers`: the whole ID, or the words anywhere in a name or username (any case). */
export function matches(person: Blocked, search: string, fields: Fields) {
  const nextSearch = search.trim().toLowerCase();
  if (nextSearch.length === 0) return true;
  return (
    (fields.ids && h.discord_person_id(person.id) === h.discord_person_id(nextSearch)) ||
    (fields.names && h.contains(person.name.toLowerCase(), nextSearch)) ||
    (fields.usernames && h.contains(person.username.toLowerCase(), nextSearch))
  );
}

export function read(list: Json[]) {
  try {
    return h.collect(
      h.filter_map(h.iter(list), (p) => {
        try {
          return Object.assign(new Blocked(), {
            id: h.requireValue(h.as_str(h.get(p, "id"))),
            name: h.as_str(h.get(p, "name")) ?? "",
            username: h.as_str(h.get(p, "username")) ?? "",
            avatar: h.filter(h.as_str(h.get(p, "avatar")), (a) => h.starts_with(a, "https://")) ?? "",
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

export function copyLabel(what: string) {
  if (what === "id") return "user ID";
  if (what === "name") return "display name";
  return "username";
}

export class Blocked {
  id = "";
  name = "";
  username = "";
  avatar = "";
}

export class BetterBlockedUsers {
  host = new Host();
  people: Blocked[] = [];
  loaded = false;
  search = "";
  shown = 0;

  /** The list's last answer is being waited for. */
  asking = false;

  /** A hidden blocked row -> the first row of its run (by bare message id), and each run's hidden count. */
  runs: Record<string, string> = Object.create(null);
  counts: Record<string, number> = Object.create(null);

  /** A run grew since the last redraw. */
  regroup = false;

  isBlocked(person: string) {
    const nextPerson = h.discord_person_id(person);
    return nextPerson.length !== 0 && this.people.some((p) => h.discord_person_id(p.id) === nextPerson);
  }

  decorate(request: DecorateRequest) {
    if (!this.host.boolean("group_messages") || request.own || !this.isBlocked(request.author)) return;
    const message = bare(request.message);
    if (request.previous_author.length !== 0 && this.isBlocked(request.previous_author)) {
      const previous = bare(request.previous_message);
      const head = h.clone(h.get(this.runs, previous)) ?? previous;
      if (h.insert(this.runs, message, h.clone(head)) == null) {
        h.increment(this.counts, head, 1);
        if (!this.regroup) {
          this.regroup = true;
          h.timers_after(REGROUP_MS, "regroup");
        }
      }
      return Object.assign(new Decoration(), {
        hide: true,
      }).intoAnswer();
    }
    h.insert(this.runs, h.clone(message), h.clone(message));
    const entry = h.get(this.counts, message) ?? 0;
    if (entry === 0) return;
    const n = entry;
    return Decoration.annotation(moreLine(n), "muted").intoAnswer();
  }

  fields() {
    return Object.assign(new Fields(), {
      names: this.host.boolean("search_names"),
      usernames: this.host.boolean("search_usernames"),
      ids: this.host.boolean("search_ids"),
    });
  }

  ask() {
    this.asking = true;
    const answer = this.host.ask("people.blocked", {}, "blocked");
    if (answer != null) {
      this.handleReply("blocked", answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    const person = h.strip_prefix(tag, "unblock:");
    if (person != null) return this.unblocked(person, answer);
    if (tag === "blocked") {
      this.asking = false;
      if (h.has(answer, "ok") && Array.isArray(answer.ok)) {
        const list = answer.ok;
        this.people = read(list);
        this.loaded = true;
        if (this.host.boolean("group_messages")) {
          this.runs = h.clear(this.runs);
          this.counts = h.clear(this.counts);
          redecorate();
        }
      }
      this.page();
    }
  }

  visible() {
    const found = this.people.filter((p) => matches(p, this.search, this.fields()));
    const asStrResult = this.host.string("sort");
    if (asStrResult === "name") {
      h.sort_by_key(found, (p) => p.name.toLowerCase());
    } else if (asStrResult === "username") {
      h.sort_by_key(found, (p) => p.username.toLowerCase());
    }
    return found;
  }

  row(p: Blocked) {
    let actions = [];
    if (this.host.boolean("show_profile_button")) {
      actions.push(uiLib.small(uiLib.secondary(`profile:${p.id}`, "Show profile")));
    }
    if (this.host.boolean("show_copy_button")) {
      actions.push(
        uiLib.small(
          uiLib.tip(
            uiLib.icon_button(`copy:${p.id}`, "copy", "Copy"),
            `Copy ${copyLabel(this.host.string("copy_what"))}`,
          ),
        ),
      );
    }
    if (this.host.boolean("show_unblock_button")) {
      actions.push(uiLib.small(uiLib.ghost(`unblock:${p.id}`, "Unblock")));
    }
    const name = p.name.length === 0 ? p.username : p.name;
    let sub = p.username;
    if (this.host.boolean("show_ids")) {
      const id = h.discord_person_id(p.id);
      sub = h.is_empty(sub) ? id : `${sub} · ${id}`;
    }
    return uiLib.list_row(p.avatar, name, sub, true, actions);
  }

  page() {
    let rows = [uiLib.row([uiLib.caption("Blocked users")])];
    const found = this.visible();
    const total = this.people.length;
    let summary;
    if (!this.loaded) {
      summary = "Loading...";
    } else if (this.search.trim().length === 0) {
      summary = `${total} blocked`;
    } else {
      summary = `${found.length} of ${total} blocked`;
    }
    rows.push(uiLib.row([uiLib.muted(summary)]));
    rows.push(uiLib.row([uiLib.input("search", "Search users...", this.search)]));
    if (this.loaded && found.length === 0) {
      rows.push(
        total === 0
          ? uiLib.row([uiLib.empty_state("ban", "No one is blocked", "People you block show up here.")])
          : uiLib.row([uiLib.empty_state("search", "No one found", "Nobody blocked matches that search.")]),
      );
    }
    const most = Math.max(this.shown, 1);
    for (const p of h.items(h.iter(found).take(most))) {
      rows.push(uiLib.row([this.row(p)]));
    }
    if (found.length > most) {
      rows.push(uiLib.row([uiLib.small(uiLib.ghost("more", `See ${found.length - most} more`))]));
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

  withPerson(id: string) {
    return this.people.find((p) => p.id === id);
  }

  act(id: string, value: string) {
    if (id === "search") {
      this.search = value;
      this.shown = this.pageSize();
      if (this.host.boolean("remember_search")) {
        putStored(this.host, "last_search", this.search);
      }
      return this.page();
    }
    if (id === "more") {
      this.shown += this.pageSize();
      return this.page();
    }
    const person = h.strip_prefix(id, "profile:");
    if (person != null) {
      Request.create("ui.open_profile", {
        person,
      }).post();
    } else {
      const person = h.strip_prefix(id, "copy:");
      if (person != null) {
        const cloneResult = h.clone(this.withPerson(person));
        if (cloneResult == null) return;
        const p = cloneResult;
        let text;
        const asStrResult = this.host.string("copy_what");
        if (asStrResult === "id") {
          text = h.discord_person_id(p.id);
        } else if (asStrResult === "name") {
          text = h.clone(p.name);
        } else {
          text = h.clone(p.username);
        }
        const why = refusal(
          Request.create("clipboard.write", {
            text,
          }).call(),
        );
        if (why == null) {
          uiLib.toast_icon(`Copied ${uiLib.clip(text, 60)}`, "copy");
        } else {
          uiLib.toast_icon(`Couldn't copy: ${why}`, "close");
        }
      } else {
        const person = h.strip_prefix(id, "unblock:");
        if (person != null) {
          const answer = friendsLib.remove(person).ask(this.host, `unblock:${person}`);
          if (answer != null) {
            this.unblocked(person, answer);
          }
        }
      }
    }
  }

  unblocked(person: string, answer: Answer) {
    const name = h.map(this.withPerson(person), (p) => h.clone(p.name)) ?? "";
    const why = refusal(answer);
    if (why == null) {
      uiLib.toast_icon(`Unblocked ${name}`, "check");
      h.retain(this.people, (p) => p.id !== person);
      this.page();
      this.ask();
    } else {
      uiLib.toast_icon(`Couldn't unblock ${name}: ${why}`, "close");
    }
  }

  pageSize() {
    return Math.trunc(Math.max(numericSetting(this.host, "page_size"), 1.0));
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.shown = this.pageSize();
    if (this.host.boolean("remember_search")) {
      this.search = getStored(this.host, "last_search") ?? "";
    }
    this.page();
    this.ask();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    const touched = answers.touched();
    for (const item of answers.replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
    if (touched) {
      this.shown = this.pageSize();
      this.page();
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const value = input.value;
      if (slot === "settings.page") {
        if (id === "#opened") {
          this.ask();
        } else {
          this.act(id, value);
        }
      }
    }
  }

  handleTimer(tag: string) {
    if (tag === "regroup" && this.regroup) {
      this.regroup = false;
      redecorate();
    }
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
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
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
