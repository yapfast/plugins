import { register, type Answer, type Batch, type Person } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, getStored, putStored } from "../../kit/host";
import { refresh_identity } from "../../kit/index";
import { Identity } from "../../kit/look";
import * as peopleLib from "../../kit/people";
import { discord_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const DEFAULT_TEMPLATE = "{custom, friend, nick} [{display}] (@{user})";

/** The ready-made formats, as templates (`format`'s options). */
export function preset(format: string) {
  return (() => {
    if (format === "everything") return DEFAULT_TEMPLATE;
    if (format === "user_nick") return "{user} ({custom, friend, nick, display})";
    if (format === "nick_user") return "{custom, friend, nick, display} ({user})";
    if (format === "user") return "{user}";
    if (format === "nick") return "{custom, friend, nick, display}";
    if (format === "nick_at_user") return "{custom, friend, nick, display} (@{user})";
  })();
}

export function symbols(text: string) {
  const count = h.chars(text).count();
  return (
    h.contains(h.range(1, 3 + 1), count) &&
    h.all(h.chars(text), (c) => !h.is_alphanumeric(c) && !h.is_whitespace(c) && !h.is_control(c))
  );
}

/** Parses a template. The same rules as Equicord's: at most four parts split at spaces (not inside braces), each with up to five names in braces and up to three symbols before and after. */
export function parseTemplate(template: string) {
  try {
    let tokens = [];
    let [current, depth] = ["", 0];
    for (const c of h.items(h.chars(template.trim()))) {
      if (c === "{") {
        depth += 1;
      } else if (c === "}") {
        depth -= 1;
      }
      if (h.is_whitespace(c) && depth <= 0) {
        if (current.length !== 0) {
          tokens.push(h.take(current, (next) => (current = next)));
        }
      } else {
        current += c;
      }
    }
    if (current.length !== 0) {
      tokens.push(current);
    }
    if (tokens.length === 0) return h.error("The template is empty.");
    if (tokens.length > 4) return h.error("A template has at most four parts.");
    let items = [];
    for (const token of h.items(tokens)) {
      const entry = [h.find(token, "{"), h.rfind(token, "}")] as const;
      if (!(entry[0] != null && entry[1] != null))
        return h.error(`\"${token}\" has no name in braces, such as {user}.`);
      const [open, close] = entry;
      if (close < open) return h.error(`\"${token}\" has its braces the wrong way round.`);
      const nextEntry = [token.slice(0, open), token.slice(open + 1, close), token.slice(close + 1)] as const;
      const prefix = nextEntry[0];
      const inner = nextEntry[1];
      const suffix = nextEntry[2];
      if (h.contains(inner, "{") || h.contains(inner, "}"))
        return h.error(`\"${token}\" has braces inside braces.`);
      for (const nextItem of h.items([
        ["before", prefix],
        ["after", suffix],
      ])) {
        const [what, around] = nextItem;
        if (!h.is_empty(around) && !symbols(around))
          return h.error(`\"${token}\": only one to three symbols may stand ${what} a name.`);
      }
      let kinds = [];
      for (const nextItem of h.items(
        h.filter(h.map(h.split(inner, ","), h.trim), (word) => !h.is_empty(word)),
      )) {
        const word = nextItem;
        kinds.push(
          h.requireValue(
            h.ok_or_else(
              Kind.parse(word),
              () => `\"${word}\" isn't a name: use custom, friend, nick, display or user.`,
            ),
          ),
        );
      }
      if (kinds.length === 0) return h.error(`\"${token}\" has no name in its braces.`);
      if (kinds.length > 5) return h.error(`\"${token}\" has more than five names to fall back on.`);
      items = h.append(
        items,
        Object.assign(new Item(), {
          prefix,
          suffix,
          kinds,
        }),
      );
    }
    return items;
  } catch (error) {
    return h.propagate(error);
  }
}

/** The name for these parts and names: the first part's name as it is, the rest after the separator with their symbols, as the original draws them. `undefined` when no part has a name. */
export function compose(items: Item[], names: Names, make: Make) {
  try {
    const outs = h.collect(
      h.filter_map(h.iter(items), (item) =>
        h.find_map(h.iter(item.kinds), (kind) =>
          h.map(names.get(kind), (name) =>
            Object.assign(new Out(), {
              kind,
              name,
              prefix: item.prefix,
              suffix: item.suffix,
            }),
          ),
        ),
      ),
    );
    if (outs.length === 0) return;
    if (make.remove_duplicates) {
      const different: string[] = [];
      for (const item of h.items(h.flatten(h.iter(outs)))) {
        const out = item;
        h.insert(different, out.name.toLowerCase());
      }
      const prioritiseUser = different.length > 1;
      for (const later of h.items(h.rev(h.range(1, outs.length)))) {
        for (const earlier of h.items(h.rev(h.range(0, later)))) {
          const entry = [outs[earlier], outs[later]] as const;
          if (!(entry[0] != null && entry[1] != null)) continue;
          const [a, b] = entry;
          if (!h.equal(a.name.toLowerCase(), b.name.toLowerCase())) continue;
          if (b.kind === "User" && prioritiseUser) {
            outs[earlier] = undefined;
          } else {
            outs[later] = undefined;
          }
        }
      }
    }
    const left = h.flatten(h.iter(outs));
    let text = h.requireValue(left.next()).name;
    for (const item of h.items(left)) {
      const out = item;
      text += make.separator;
      text += out.prefix;
      text += out.name;
      text += out.suffix;
    }
    return text;
  } catch (error) {
    return h.propagate(error);
  }
}

/** A name cut to its first letter, as streamer mode cuts it. */
export function cut(name: string) {
  return h.map(h.chars(name).next(), (first) => `${first}...`) ?? "";
}

/** What `streamer` cuts: `usernames` the username and any name that is the username, `all` every name. */
export function hide(names: Names, how: string) {
  if (how === "off") return;
  const user = h.map(h.clone(names.user), (user) => user.toLowerCase());
  const cutting = (key: "user" | "custom" | "friend" | "display" | "nick", isUser: boolean) => {
    const name = names[key];
    if (name != null) {
      if (how === "all" || isUser || h.equal(user, name.toLowerCase())) {
        names[key] = cut(name);
      }
    }
  };

  cutting("custom", false);

  cutting("friend", false);

  cutting("nick", false);

  cutting("display", false);

  cutting("user", true);
}

export function separator(host: Host) {
  const asStrResult = host.string("separator");
  if (asStrResult === "none") return "";
  if (asStrResult === "dot") return " \u{b7} ";
  if (asStrResult === "dash") return " - ";
  if (asStrResult === "bar") return " | ";
  if (asStrResult === "slash") return " / ";
  if (asStrResult === "comma") return ", ";
  if (asStrResult === "custom") return host.string("separator_text");
  return " ";
}

/** The template the settings name. */
export function templateOf(host: Host) {
  const format = host.string("format");
  const template = preset(format);
  if (template != null) {
    return template;
  } else return host.string("template");
}

/** Normal ids: a person is `discord:<id>` or the bare id, whichever Yapfast says, so both compare equal. */
export function norm(id: string) {
  return discord_id(id) ?? id;
}
export const MOST = 2000;
export const MEMBERS_EVERY = 25;
export const NICKNAME = 32;

export class Item {
  prefix = "";
  suffix = "";
  kinds: string[] = [];
}

export class Names {
  custom: string | undefined = undefined;
  friend: string | undefined = undefined;
  nick: string | undefined = undefined;
  display: string | undefined = undefined;
  user: string | undefined = undefined;

  get(kind: string) {
    return h.filter(
      h.map(
        (() => {
          if (kind === "Custom") return this.custom;
          if (kind === "Friend") return this.friend;
          if (kind === "Nick") return this.nick;
          if (kind === "Display") return this.display;
          if (kind === "User") return this.user;
        })(),
        h.trim,
      ),
      (name) => !h.is_empty(name),
    );
  }
}

export class Make {
  remove_duplicates = false;
  separator = "";

  static defaults() {
    return Object.assign(new Make(), {
      remove_duplicates: true,
      separator: " ",
    });
  }
}

export class Out {
  kind = "Custom";
  name = "";
  prefix = "";
  suffix = "";
}

export class Known {
  username: string | undefined = undefined;
  friend: string | undefined = undefined;
}

export class Smyn {
  host = new Host();

  /** Custom nicknames by person, kept in storage `names`. */
  names: Record<string, string> = Object.create(null);

  /** People with a custom nickname, by name and picture. */
  named = peopleLib.Picker.defaults();
  known: Record<string, Known> = Object.create(null);

  /** People whose username isn't known yet, by id as Yapfast says it. */
  wanted: Record<string, string> = Object.create(null);

  /** People `people.get` was asked about. */
  tried: string[] = [];
  profiles: Record<string, any> = Object.create(null);
  profiling: [string, string][] = [];

  /** Identity questions answered, and the count when the member list was last asked for. */
  asked = 0;
  members_at: number | undefined = undefined;
  members_out = false;

  /** Whom the open dialog gives a nickname, and what it holds so far. */
  editing: [string, string] | undefined = undefined;

  /** That person's name and picture, as `people.get` answered. */
  who: [string, string] | undefined = undefined;

  static defaults() {
    return Object.assign(new Smyn(), {
      host: new Host(),
      names: Object.create(null),
      named: peopleLib.Picker.named("named")
        .withLabels(
          Object.assign(peopleLib.Labels.defaults(), {
            list: "Custom nicknames",
            add: "Give someone a nickname",
            empty_except: "Nobody yet. Pick someone below, or choose Set SMYN nickname in a person's menu.",
          }),
        )
        .withFixed(false),
      known: Object.create(null),
      wanted: Object.create(null),
      tried: [],
      profiles: Object.create(null),
      profiling: [],
      asked: 0,
      members_at: undefined,
      members_out: false,
      editing: undefined,
      who: undefined,
    });
  }

  withPlaces() {
    return h.collect(
      h.map(
        h.filter(
          h.iter([
            ["messages", "Message"],
            ["mentions", "Mention"],
            ["member_list", "MemberList"],
            ["voice", "Voice"],
            ["typing", "Typing"],
            ["profiles", "Profile"],
          ]),
          (item) => {
            const key = item[0];
            return this.host.boolean(key);
          },
        ),
        (item) => item[1],
      ),
    );
  }

  skipped(person: string) {
    const id = norm(person);
    const settingResult = this.host.setting("skip_people");
    if (settingResult != null && Array.isArray(settingResult)) {
      const list = settingResult;
      return h.any(h.filter_map(h.iter(list), h.as_str), (skipped) => h.equal(norm(skipped), id));
    } else if (settingResult != null && typeof settingResult === "string") {
      const one = settingResult;
      return one.length !== 0 && h.equal(norm(one), id);
    } else {
      return false;
    }
  }

  make() {
    return Object.assign(new Make(), {
      remove_duplicates: this.host.boolean("remove_duplicates"),
      separator: separator(this.host),
    });
  }

  /** Needs a username that the question didn't carry: asks for it, at a price of one member-list read per 25 questions and one `people.get` per person (both in this app's memory, no network). */
  want(person: string) {
    const id = norm(person);
    if (h.contains_key(this.wanted, id)) return;
    if (h.len(this.wanted) > MOST) {
      this.wanted = h.clear(this.wanted);
    }
    h.insert(this.wanted, id, person);
    this.askMembers();
  }

  askMembers() {
    if (this.members_out || h.is_some_and(this.members_at, (at) => this.asked < at + MEMBERS_EVERY)) return;
    this.members_at = this.asked;
    const answer = this.host.ask("people.members", {}, "members");
    if (answer != null) {
      this.membersAnswered(answer);
    } else {
      this.members_out = true;
    }
  }

  /** The open conversation's members: for each, the username (`display_name` there), which the question lacks for an author. */
  membersAnswered(answer: Answer) {
    this.members_out = false;
    if (!(h.has(answer, "ok") && Array.isArray(answer.ok))) return;
    const list = answer.ok;
    if (h.len(this.known) > MOST) {
      this.known = h.clear(this.known);
    }
    let learnt = false;
    for (const member of h.items(list)) {
      const asStrResult = h.as_str(member?.id);
      if (asStrResult == null) continue;
      const id = asStrResult;
      const nextId = norm(id);
      const filterResult = h.filter(h.as_str(member?.display_name), (user) => !h.is_empty(user));
      if (filterResult != null) {
        const user = filterResult;
        h.entry(this.known, h.clone(nextId)).orInsertWith(() => new Known()).username = user;
      }
      learnt = h.remove(this.wanted, nextId) != null || learnt;
    }
    const left = h.collect(
      h.map(h.iter(this.wanted), (item) => {
        const [id, person] = item;
        return [id, person];
      }),
    );
    for (const item of h.items(left)) {
      const [id, person] = item;
      if (h.insert(this.tried, h.clone(id))) {
        const nextAnswer = this.host.ask(
          "people.get",
          {
            person,
          },
          `get ${person}`,
        );
        if (nextAnswer != null) {
          this.getAnswered(person, nextAnswer);
        }
      }
    }
    if (learnt) {
      refresh_identity(undefined);
    }
  }

  /** `people.get` for someone outside the member list: the account's own answer has the username in `display_name`; a friend's has the nickname. */
  getAnswered(person: string, answer: Answer) {
    if (!h.has(answer, "ok")) return;
    const found = answer.ok;
    const filterResult = h.filter(h.as_str(h.get(found, "display_name")), (shown) => !h.is_empty(shown));
    if (filterResult == null) return;
    const shown = filterResult;
    const id = norm(person);
    const known = h.entry(this.known, h.clone(id)).orInsertWith(() => new Known());
    if (h.as_bool(h.get(found, "own")) ?? false) {
      known.username = shown;
    } else {
      known.friend = shown;
    }
    h.remove(this.wanted, id);
    refresh_identity(person);
  }

  profileWanted(person: string, server: string) {
    const key = [norm(person), norm(server)];
    if (h.contains_key(this.profiles, key) || !h.insert(this.profiling, key)) return;
    const answer = this.host.ask(
      "people.profile",
      {
        person,
        server,
      },
      `profile ${server} ${person}`,
    );
    if (answer != null) {
      this.profileAnswered(person, server, answer);
    }
  }

  profileAnswered(person: string, server: string, answer: Answer) {
    const key = [norm(person), norm(server)];
    h.remove(this.profiling, key);
    if (!h.has(answer, "ok")) return;
    const profile = answer.ok;
    if (!h.is_object(profile)) return;
    const name = h.filter(h.as_str(h.get(profile, "name")), (name) => !h.is_empty(name));
    const nick = h.filter(
      h.and_then(
        h.find(h.iter(h.as_array(h.get(profile, "mutual_servers"))), (entry) =>
          h.is_some_and(h.as_str(entry?.id), (id) => h.equal(norm(id), norm(server))),
        ),
        (entry) => h.as_str(entry?.nick),
      ),
      (nick) => !h.is_empty(nick),
    );
    if (h.len(this.profiles) > MOST) {
      this.profiles = h.clear(this.profiles);
    }
    h.insert(this.profiles, key, [name, nick]);
    refresh_identity(person);
  }

  /** The names of one question. */
  namesOf(request: Person) {
    const id = norm(request.person);
    const inGuild = request.server != null;
    const shown = h.filter(request.name.trim(), (name) => name.length !== 0);
    let user = h.otherwise(
      h.filter(h.clone(request.username), (user) => !h.is_empty(user)),
      () => h.and_then(h.get(this.known, id), (known) => h.clone(known.username)),
    );
    if (user == null) {
      this.want(request.person);
      user = h.and_then(h.get(this.known, id), (known) => h.clone(known.username));
    }
    const entry = [h.clone(shown), inGuild ? shown : undefined] as const;
    let [display, nick] = entry;
    {
      let nextEntry;
      let server;
      if (
        this.host.boolean("split_names") &&
        ((nextEntry = h.as_str(request.server)), nextEntry != null) &&
        ((server = nextEntry), true)
      ) {
        if (!h.contains_key(this.profiles, [h.clone(id), norm(server)])) {
          this.profileWanted(request.person, server);
        }
        const cloneResult = h.clone(h.get(this.profiles, [h.clone(id), norm(server)]));
        if (cloneResult != null) {
          const [name, serverNick] = cloneResult;
          display = name ?? display;
          nick = serverNick;
        }
      }
    }
    const friend = h.filter(
      h.and_then(h.get(this.known, id), (known) => h.clone(known.friend)),
      (item) => !(inGuild && this.host.boolean("friend_only_dms")),
    );
    const custom = h.filter(
      h.clone(h.get(this.names, id)),
      (item) => !(inGuild && this.host.boolean("custom_only_dms")),
    );
    return Object.assign(new Names(), {
      custom,
      friend,
      nick,
      display,
      user,
    });
  }

  identity(request: Person) {
    try {
      this.asked += 1;
      this.named.seen(norm(request.person), request.name.trim(), "");
      if ((request.own && !this.host.boolean("own")) || this.skipped(request.person)) return;
      const places = this.withPlaces();
      if (places.length === 0) return;
      const items = h.requireValue(
        h.ok(
          h.otherwise(parseTemplate(templateOf(this.host)), (item: unknown) =>
            parseTemplate(DEFAULT_TEMPLATE),
          ),
        ),
      );
      const names = this.namesOf(request);
      hide(names, this.host.string("streamer"));
      const name = h.requireValue(compose(items, names, this.make()));
      if (h.equal(name, request.name)) return;
      return new Identity().withName(uiLib.clip(name, 64)).withPlaces(places).intoAnswer();
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** The sample the page previews the format on. */
  preview() {
    const template = templateOf(this.host);
    const sample = Object.assign(new Names(), {
      custom: undefined,
      friend: undefined,
      nick: "Ada",
      display: "Ada Lovelace",
      user: "ada_l",
    });
    let rows = [uiLib.row([uiLib.caption("Preview")])];
    const items = parseTemplate(template);
    if (!h.failed(items)) {
      const shown = compose(items, sample, this.make()) ?? "";
      rows = h.append(rows, uiLib.row([uiLib.text(shown)]));
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.muted(
            "For someone with the nickname Ada, the display name Ada Lovelace, and the username ada_l.",
          ),
        ]),
      );
    } else if (h.failed(items)) {
      const why = items.failure;
      rows = h.append(
        rows,
        uiLib.row([uiLib.toned(uiLib.icon_text("bell", `${why} The default template is used.`), "warning")]),
      );
    }
    return rows;
  }

  drawPage() {
    let rows = formSections([
      ["Format", ["format", "template", "separator", "separator_text", "remove_duplicates", "split_names"]],
    ]);
    rows = h.extended(rows, this.preview());
    rows = h.extended(
      rows,
      formSections([
        ["Where it shows", ["messages", "mentions", "member_list", "voice", "typing", "profiles"]],
        ["Whose names", ["own", "friend_only_dms", "custom_only_dms", "skip_people"]],
        ["Streamer mode", ["streamer"]],
      ]),
    );
    const listed = this.named.people.people;
    const caption = listed.length === 0 ? "Custom nicknames" : `Custom nicknames · ${listed.length}`;
    rows = h.append(rows, uiLib.row([uiLib.caption(caption)]));
    if (listed.length === 0) {
      rows = h.append(rows, uiLib.row([uiLib.muted(this.named.labels.empty_except)]));
    }
    for (const item of h.items(h.enumerate(h.iter(listed)))) {
      const [index, person] = item;
      const nickname = h.clone(h.get(this.names, norm(person.id))) ?? "";
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.list_row(person.avatar, person.name, nickname, true, [
            uiLib.ghost(`open.${index}`, "Edit"),
            uiLib.ghost(`named.remove.${index}`, "Remove"),
          ]),
        ]),
      );
    }
    const skip = 1 + Math.max(listed.length, 1);
    rows = h.extended(rows, h.skip(h.iter(this.named.rows("")), skip));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  /** Keeps the list of named people and the nicknames the same people. */
  settle() {
    this.names = getStored(this.host, "names") ?? Object.create(null);
    const names = this.names;
    h.retain(this.named.people.people, (person) => h.contains_key(names, norm(person.id)));
    for (const item of h.items(h.keys(this.names))) {
      const id = item;
      if (!this.named.listed(id)) {
        this.named.people.people = h.append(
          this.named.people.people,
          Object.assign(new peopleLib.Person(), {
            id: h.clone(id),
            name: `User ${id}`,
          }),
        );
      }
    }
    const list = h.clone(this.named.people);
    putStored(this.host, "named", list);
  }

  /** The nickname window for `person`. */
  open(person: string) {
    const current = h.clone(h.get(this.names, norm(person))) ?? "";
    this.who = undefined;
    const answer = this.host.ask(
      "people.get",
      {
        person,
      },
      "who",
    );
    if (answer != null) {
      this.whoAnswered(answer);
    }
    this.editing = [person, current];
    this.drawDialog();
  }

  whoAnswered(answer: Answer) {
    if (!h.has(answer, "ok")) return;
    const found = answer.ok;
    const name =
      h.filter(h.as_str(h.get(found, "name")), (name) => !h.is_empty(name)) ??
      h.as_str(h.get(found, "display_name")) ??
      "";
    if (h.is_empty(name)) return;
    const avatar =
      h.filter(h.as_str(h.get(found, "avatar")), (avatar) => h.starts_with(avatar, "https://")) ?? "";
    this.who = [name, avatar];
  }

  /** The original's window: its title, what the nickname is for, the field with their name in it, Reset and Save. */
  drawDialog() {
    const editing = this.editing;
    if (editing == null) return;
    const [person, value] = editing;
    const placeholder = h.otherwise(
      h.map(this.who, (item) => {
        const name = item[0];
        return name;
      }),
      () => `User ${norm(person)}`,
    );
    let rows = [uiLib.row([uiLib.title("SMYN Nickname")])];
    rows = h.append(
      rows,
      uiLib.row([uiLib.muted("A nickname only you see. Show it with {custom} in the template.")]),
    );
    rows = h.extended(
      rows,
      uiLib.group("SMYN Nickname", [uiLib.row([uiLib.input("name", uiLib.clip(placeholder, 64), value)])]),
    );
    rows = h.append(
      rows,
      uiLib.end_buttons([uiLib.danger("reset", "Reset SMYN nickname"), uiLib.primary("save", "Save")]),
    );
    uiLib.dialog(uiLib.tree(rows));
  }

  /** Saved or reset: stores, lists or unlists the person, and asks again. */
  finish(save: boolean) {
    const takeResult = h.take(this.editing, (v) => (this.editing = undefined));
    if (takeResult == null) return;
    const [person, value] = takeResult;
    const id = norm(person);
    const joinTextResult = h.joinText(h.chars(value.trim()).take(NICKNAME));
    const saved = save && joinTextResult.length !== 0;
    if (saved) {
      h.insert(this.names, h.clone(id), joinTextResult);
    } else {
      h.remove(this.names, id);
    }
    putStored(this.host, "names", this.names);
    const who = h.take(this.who, (v) => (this.who = undefined));
    if (saved) {
      const entry = h.clone(who) ?? "";
      const [name, avatar] = entry;
      const findResult = this.named.people.people.find((listed) => h.equal(norm(listed.id), id));
      if (findResult != null) {
        const listed = findResult;
        if (!h.is_empty(name)) {
          listed.name = name;
        }
        if (!h.is_empty(avatar)) {
          listed.avatar = avatar;
        }
      } else {
        this.named.people.people = h.append(
          this.named.people.people,
          Object.assign(new peopleLib.Person(), {
            id: h.clone(id),
            name: h.is_empty(name) ? `User ${id}` : name,
            avatar,
          }),
        );
      }
      const list = h.clone(this.named.people);
      putStored(this.host, "named", list);
    } else {
      this.named.remove(this.host, id);
    }
    uiLib.clear_slot("dialog");
    refresh_identity(person);
    this.drawPage();
    const name = h.otherwise(
      h.map(who, (item) => item[0]),
      () => "them",
    );
    if (saved) {
      uiLib.toast_icon(`Saved your nickname for ${name}`, "check");
    } else {
      uiLib.toast_icon(`Reset your nickname for ${name}`, "id");
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.named.load(this.host);
    this.settle();
    this.drawPage();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      refresh_identity(undefined);
      this.drawPage();
    }
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      if (this.named.handleResults(tag, answer)) {
        this.drawPage();
      } else if (tag === "members") {
        this.membersAnswered(answer);
      } else if (tag === "who") {
        this.whoAnswered(answer);
        if (this.editing != null) {
          this.drawDialog();
        }
      } else {
        const person = h.strip_prefix(tag, "get ");
        if (person != null) {
          this.getAnswered(person, answer);
        } else {
          const rest = h.strip_prefix(tag, "profile ");
          let entry;
          let server;
          let person;
          if (rest != null) {
            if (
              ((entry = h.split_once(rest, " ")), entry != null) &&
              ((server = entry[0]), true) &&
              ((person = entry[1]), true)
            ) {
              this.profileAnswered(person, server, answer);
            }
          }
        }
      }
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu" && input.action === "nickname") {
      const target = input.target;
      this.open(target);
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        this.named.refresh(this.host);
        this.drawPage();
      } else {
        const andThenResult = h.and_then(h.strip_prefix(id, "open."), (index) => h.ok(h.parse(index)));
        if (andThenResult != null) {
          const index = andThenResult;
          const mapResult = h.map(h.get(this.named.people.people, index), (person) => h.clone(person.id));
          if (mapResult != null) {
            const person = mapResult;
            this.open(person);
          }
        } else {
          const before = this.named.people.people.map((person) => h.clone(person.id));
          if (this.named.handleInput(this.host, id, value)) {
            const now = this.named.people.people.map((person) => h.clone(person.id));
            const added = h.clone(now.find((nextId) => !h.contains(before, nextId)));
            if (added != null) {
              this.named.remove(this.host, added);
              this.open(added);
            } else {
              const keep = h.unique(h.map(h.iter(now), (nextId) => norm(nextId)));
              const nextBefore = h.len(this.names);
              h.retain(this.names, (person, item) => h.contains(keep, person));
              if (!h.equal(h.len(this.names), nextBefore)) {
                putStored(this.host, "names", this.names);
                refresh_identity(undefined);
              }
              this.drawPage();
            }
          } else if (this.named.takeRedraw()) {
            this.drawPage();
          }
        }
      }
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const value = input.value;
      if (id === "name") {
        const editing = this.editing;
        if (editing != null) {
          if (this.editing) this.editing[1] = value;
        }
      } else if (id === "save") {
        this.finish(true);
      } else if (id === "reset") {
        this.finish(false);
      }
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      this.editing = undefined;
    }
  }
}

export class Kind {
  static parse(word: string) {
    return (() => {
      const asStrResult = word.trim().toLowerCase();
      if (asStrResult === "custom") return "Custom";
      if (asStrResult === "friend") return "Friend";
      if (asStrResult === "nick") return "Nick";
      if (asStrResult === "display") return "Display";
      if (asStrResult === "user") return "User";
    })();
  }
}

const plugin = Smyn.defaults();
register({
  identity(request) {
    return plugin.identity(request);
  },

  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
