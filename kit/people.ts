import { person_id } from "./text";
import type { Answer } from "@yapfast/sdk";
import { getStored, putStored, type Host } from "./host";
import { value } from "./replies";
import { addChoice, byName, icon, isRecord, listHeader, modeRows, removeAt } from "./choices";
import * as ui from "./ui";
export const EXCEPT = "Everyone except these";
export const ONLY = "Only these";
export const OPTIONS = 64;
export const SEEN = 500;
export class Labels {
  mode = "Who it counts";
  except = EXCEPT;
  only = ONLY;
  list = "People";
  add = "Add a person";
  search = "Search for a person";
  empty_except = "Nobody yet, so it counts everyone.";
  empty_only = "Nobody yet. It counts nobody until you add someone.";
  nobody =
    "Your friends, the people in the open conversation and the people who write while it runs show up here.";

  static defaults() {
    return new Labels();
  }
}

export class Person {
  id = "";
  name = "";
  avatar = "";
  username = "";
  toJSON() {
    return {
      id: this.id,
      name: this.name,
      avatar: this.avatar || undefined,
      username: this.username || undefined,
    };
  }
}
export class People {
  allow = false;
  people: Person[] = [];
  listed(person: string) {
    return this.people.some((p) => p.id === person);
  }
  covers(person: string) {
    return this.listed(person) === this.allow;
  }
}
type Candidate = { person: Person; source: "Me" | "Friend" | "Member" | "Seen"; label: string };

function readPerson(data: unknown) {
  if (!isRecord(data) || typeof data.id !== "string" || !data.id) return;
  const name = typeof data.name === "string" ? data.name : data.id;
  const display = typeof data.display_name === "string" ? data.display_name : undefined;
  return Object.assign(new Person(), {
    id: person_id(data.id),
    name: display ?? name,
    avatar: icon(data.avatar),
    username:
      typeof data.username === "string"
        ? data.username
        : display && typeof data.name === "string"
          ? data.name
          : "",
  });
}

export class Picker {
  labels = Labels.defaults();
  fixed?: boolean;
  people = new People();
  known: Candidate[] = [];
  choosing = "";
  finding = "";
  loaded = false;
  redraw = false;
  constructor(public name = "people") {}
  static defaults() {
    return new Picker();
  }
  static named(name: string) {
    return new Picker(name);
  }
  withLabels(labels: Labels) {
    this.labels = labels;
    return this;
  }
  withFixed(allow: boolean) {
    this.fixed = allow;
    this.people.allow = allow;
    return this;
  }
  onlyAtFirst() {
    this.people.allow = true;
    return this;
  }
  withName() {
    return this.name;
  }
  covers(person: string) {
    return this.people.covers(person);
  }
  listed(person: string) {
    return this.people.listed(person);
  }
  load(host: Host) {
    if (this.loaded) return;
    this.loaded = true;
    const saved = getStored(host, this.name);
    if (isRecord(saved)) {
      if (typeof saved.allow === "boolean") this.people.allow = saved.allow;
      if (Array.isArray(saved.people)) this.people.people = saved.people;
    }
    if (this.fixed != null) this.people.allow = this.fixed;
  }

  refresh(host: Host) {
    for (const [method, source] of [
      ["account.me", "me"],
      ["people.friends", "friends"],
      ["people.members", "members"],
    ]) {
      const tag = this.name + "." + source;
      const reply = host.ask(method, {}, tag);
      if (reply) this.handleResults(tag, reply);
    }
  }
  handleResults(tag: string, reply: Answer) {
    if (!tag.startsWith(this.name + ".")) return false;
    const kind = tag.slice(this.name.length + 1);
    const result = value(reply);
    if (kind === "me" && isRecord(result)) {
      const me = readPerson(result);
      if (me) this.offer(me, "Me");
    } else if ((kind === "friends" || kind === "members") && Array.isArray(result)) {
      // Merge the entire response before sorting and disambiguating labels.
      const byId = new Map(this.known.map((c) => [c.person.id, c]));
      for (const item of result) {
        const person = readPerson(item);
        if (person) this.offer(person, kind === "friends" ? "Friend" : "Member", byId);
      }
    } else return false;
    this.sort();
    return true;
  }

  seen(id: string, name: string, avatar: string) {
    const key = person_id(id);
    const known = this.known.find((c) => c.person.id === key)?.person;
    const picture = icon(avatar);
    if (known && known.name === name && (!picture || known.avatar === picture)) return false;
    const fresh = !known;
    if (fresh && this.known.length >= SEEN) {
      const first = this.known.findIndex((c) => c.source === "Seen");
      // Seen entries sort together at the end of the list.
      if (first >= 0 && this.known.length - first >= SEEN) this.known.splice(first, 1);
    }
    this.offer(Object.assign(new Person(), { id: key, name, avatar: picture }), "Seen");
    this.sort();
    return fresh;
  }

  private offer(person: Person, source: Candidate["source"], byId?: Map<string, Candidate>) {
    if (!person.id) return;
    if (!person.name.trim()) person.name = "User " + person.id;
    if (person.username === person.name) person.username = "";
    const known = byId ? byId.get(person.id) : this.known.find((c) => c.person.id === person.id);
    if (!known) {
      const entry = { person, source, label: person.name };
      this.known.push(entry);
      byId?.set(person.id, entry);
      return;
    }
    if (source < known.source) known.source = source;
    known.person.name = person.name;
    if (person.avatar) known.person.avatar = person.avatar;
    if (person.username) known.person.username = person.username;
  }

  private sort() {
    this.known.sort((a, b) =>
      a.source === b.source ? byName(a.person, b.person) : a.source < b.source ? -1 : 1,
    );
    const counts = new Map<string, number>();
    const used = new Map<string, number>();
    for (const {
      person: { name },
    } of this.known)
      counts.set(name, (counts.get(name) ?? 0) + 1);
    for (const entry of this.known) {
      const { name, username } = entry.person;
      if (counts.get(name) === 1) entry.label = name;
      else if (username) entry.label = `${name} (@${username})`;
      else {
        const index = (used.get(name) ?? 0) + 1;
        used.set(name, index);
        entry.label = `${name} (${index})`;
      }
    }
  }

  private offered() {
    const search = this.finding.trim().toLowerCase();
    const taken = new Set(this.people.people.map((person) => person.id));
    const matches = this.known.filter(
      ({ person }) =>
        !taken.has(person.id) &&
        (!search ||
          person.name.toLowerCase().includes(search) ||
          person.username.toLowerCase().includes(search)),
    );
    return [matches.slice(0, OPTIONS), Math.max(0, matches.length - OPTIONS)] as const;
  }
  takeRedraw() {
    const pending = this.redraw;
    this.redraw = false;
    return pending;
  }
  rows(what: string) {
    const {
      name,
      labels,
      people: { allow, people },
    } = this;
    const rows = modeRows(name, labels, allow, this.fixed, what);
    rows.push(
      ...listHeader(labels.list, people.length, labels, allow, this.fixed != null ? what : undefined),
    );
    for (const [index, person] of people.entries()) {
      const known = this.known.find((c) => c.person.id === person.id)?.person;
      const username = person.username || known?.username;
      const title = person.name?.trim() ? person.name : known?.name || "User " + person.id;
      rows.push(
        ui.row([
          ui.list_row(known?.avatar || person.avatar, title, username ? "@" + username : "", true, [
            ui.ghost(`${name}.remove.${index}`, "Remove"),
          ]),
        ]),
      );
    }
    const [free, more] = this.offered();
    if (this.known.length > 12) rows.push(ui.row([ui.input(name + ".find", labels.search, this.finding)]));
    if (free.length)
      addChoice(
        rows,
        labels.add,
        name,
        free.map((c) => [c.label, c.person.avatar]),
        this.choosing,
        more,
      );
    else
      rows.push(
        ui.row([
          ui.muted(
            this.finding.trim()
              ? "Nobody matches the search."
              : this.known.length
                ? "Nobody more to add."
                : labels.nobody,
          ),
        ]),
      );
    return rows;
  }

  handleInput(host: Host, id: string, value: string) {
    if (!id.startsWith(this.name + ".")) return false;
    const action = id.slice(this.name.length + 1);
    if (action === "mode" && this.fixed == null) {
      const allow = value === this.labels.only;
      if (allow === this.people.allow) return false;
      this.people.allow = allow;
    } else if (action === "pick") {
      this.choosing = value;
      return false;
    } else if (action === "find") {
      this.finding = value;
      this.redraw = true;
      return false;
    } else if (action === "add") {
      const [free] = this.offered();
      const entry = free.find((c) => c.label === this.choosing) ?? free[0];
      if (!entry) return false;
      this.people.people.push(Object.assign(new Person(), entry.person));
      this.choosing = "";
    } else if (!action.startsWith("remove.") || !removeAt(this.people.people, action.slice(7))) return false;
    putStored(host, this.name, this.people);
    return true;
  }

  addFromMenu(host: Host, id: string, name: string) {
    if (!id || this.listed(id)) return false;
    const known = this.known.find((c) => c.person.id === id);
    const person = Object.assign(new Person(), known?.person, { id });
    if (name.trim()) person.name = name.trim();
    if (!person.name) {
      const reply = host.ask("people.get", { person: id }, this.name + ".person");
      const found = reply && value(reply);
      if (isRecord(found)) {
        if (typeof found.display_name === "string") person.name = found.display_name;
        else if (typeof found.name === "string") person.name = found.name;
        person.avatar ||= icon(found.avatar);
      }
    }
    person.name ||= "User " + id;
    this.people.people.push(person);
    putStored(host, this.name, this.people);
    return true;
  }
  remove(host: Host, id: string) {
    const kept = this.people.people.filter((person) => person.id !== id);
    if (kept.length === this.people.people.length) return false;
    this.people.people = kept;
    putStored(host, this.name, this.people);
    return true;
  }
}
