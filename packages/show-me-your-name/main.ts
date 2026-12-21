import { register, type Answer, type Batch, type Person } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  contains,
  range,
  is_alphanumeric as isAlphanumeric,
  is_whitespace as isWhitespace,
  is_control as isControl,
  take,
  error as failure,
  find as findItem,
  rfind,
  is_empty as isEmpty,
  requireValue,
  ok_or_else as okOrElse,
  propagate,
  map as mapValue,
  chars,
  as_str as asString,
  equal,
  contains_key as hasKey,
  len as lengthOf,
  clear,
  insert,
  filter as filterValue,
  entry as mapEntry,
  remove,
  get as getField,
  as_bool as asBoolean,
  is_object as isObject,
  and_then as andThen,
  as_array as asArray,
  is_some_and as matchesValue,
  otherwise,
  clone,
  ok as success,
  failed,
  retain,
  joinText,
  strip_prefix as stripPrefix,
  split_once as splitOnce,
  parse as parseInteger,
} from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, getStored, putStored } from "../../kit/host";
import { refresh_identity as refreshIdentity } from "../../kit/index";
import { Identity } from "../../kit/look";
import { Picker, Labels, Person as peoplePerson } from "../../kit/people";
import { discord_id as discordId } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const DEFAULT_TEMPLATE = "{custom, friend, nick} [{display}] (@{user})";

/** The ready-made formats, as templates (`format`'s options). */
export function preset(format: string) {
  if (format === "everything") return DEFAULT_TEMPLATE;
  if (format === "user_nick") return "{user} ({custom, friend, nick, display})";
  if (format === "nick_user") return "{custom, friend, nick, display} ({user})";
  if (format === "user") return "{user}";
  if (format === "nick") return "{custom, friend, nick, display}";
  if (format === "nick_at_user") return "{custom, friend, nick, display} (@{user})";
}

export function symbols(text: string) {
  const count = Array.from(text).length;
  return (
    contains(range(1, 3 + 1), count) &&
    Array.from(text).every((c) => !isAlphanumeric(c) && !isWhitespace(c) && !isControl(c))
  );
}

/** Parses a template. The same rules as Equicord's: at most four parts split at spaces (not inside braces), each with up to five names in braces and up to three symbols before and after. */
export function parseTemplate(template: string) {
  try {
    const tokens = [];
    let [current, depth] = ["", 0];
    for (const c of Array.from(template.trim())) {
      if (c === "{") {
        depth += 1;
      } else if (c === "}") {
        depth -= 1;
      }
      if (isWhitespace(c) && depth <= 0) {
        if (current.length !== 0) {
          tokens.push(take(current, (next) => (current = next)));
        }
      } else {
        current += c;
      }
    }
    if (current.length !== 0) {
      tokens.push(current);
    }
    if (tokens.length === 0) return failure("The template is empty.");
    if (tokens.length > 4) return failure("A template has at most four parts.");
    const items = [];
    for (const token of tokens) {
      const entry = [findItem(token, "{"), rfind(token, "}")] as const;
      if (!(entry[0] != null && entry[1] != null))
        return failure(`\"${token}\" has no name in braces, such as {user}.`);
      const [open, close] = entry;
      if (close < open) return failure(`\"${token}\" has its braces the wrong way round.`);
      const [prefix, inner, suffix] = [
        token.slice(0, open),
        token.slice(open + 1, close),
        token.slice(close + 1),
      ] as const;
      if (contains(inner, "{") || contains(inner, "}"))
        return failure(`\"${token}\" has braces inside braces.`);
      for (const [what, around] of [
        ["before", prefix],
        ["after", suffix],
      ]) {
        if (!isEmpty(around) && !symbols(around))
          return failure(`\"${token}\": only one to three symbols may stand ${what} a name.`);
      }
      const kinds = [];
      for (const word of String(inner)
        .split(",")
        .map((word) => word.trim())
        .filter(Boolean)) {
        kinds.push(
          requireValue(
            okOrElse(
              Kind.parse(word),
              () => `\"${word}\" isn't a name: use custom, friend, nick, display or user.`,
            ),
          ),
        );
      }
      if (kinds.length === 0) return failure(`\"${token}\" has no name in its braces.`);
      if (kinds.length > 5) return failure(`\"${token}\" has more than five names to fall back on.`);
      items.push(
        Object.assign(new Item(), {
          prefix,
          suffix,
          kinds,
        }),
      );
    }
    return items;
  } catch (error) {
    return propagate(error);
  }
}

/** The name for these parts and names: the first part's name as it is, the rest after the separator with their symbols, as the original draws them. `undefined` when no part has a name. */
export function compose(items: Item[], names: Names, make: Make) {
  const parts: Out[] = [];
  for (const { kinds, prefix, suffix } of items) {
    for (const kind of kinds) {
      const name = names.get(kind);
      if (!name) continue;
      parts.push({
        kind,
        name,
        prefix,
        suffix,
      });
      break;
    }
  }
  if (!parts.length) return;
  let visible = parts;
  if (make.remove_duplicates) {
    const keys = parts.map((part) => part.name.toLowerCase());
    const preferUsername = new Set(keys).size > 1;
    const chosen = new Map<string, number>();
    parts.forEach(({ kind }, i) => {
      if (!chosen.has(keys[i]) || (preferUsername && kind === "User")) chosen.set(keys[i], i);
    });
    visible = parts.filter((_, i) => chosen.get(keys[i]) === i);
  }
  return visible
    .map(({ name, prefix, suffix }, index) => (index === 0 ? name : prefix + name + suffix))
    .join(make.separator);
}

/** A name cut to its first letter, as streamer mode cuts it. */
export function cut(name: string) {
  return mapValue(chars(name).next(), (first) => `${first}...`) ?? "";
}

/** What `streamer` cuts: `usernames` the username and any name that is the username, `all` every name. */
export function hide(names: Names, how: string) {
  if (how === "off") return;
  const user = mapValue(names.user, (user) => user.toLowerCase());
  const cutting = (key: "user" | "custom" | "friend" | "display" | "nick", isUser: boolean) => {
    const name = names[key];
    if (name != null) {
      if (how === "all" || isUser || user === name.toLowerCase()) {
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
  const selectedSeparator = host.string("separator");
  if (selectedSeparator === "none") return "";
  if (selectedSeparator === "dot") return " \u{b7} ";
  if (selectedSeparator === "dash") return " - ";
  if (selectedSeparator === "bar") return " | ";
  if (selectedSeparator === "slash") return " / ";
  if (selectedSeparator === "comma") return ", ";
  if (selectedSeparator === "custom") return host.string("separator_text");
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
  return discordId(id) ?? id;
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
    const names: Record<string, string | undefined> = {
      Custom: this.custom,
      Friend: this.friend,
      Nick: this.nick,
      Display: this.display,
      User: this.user,
    };
    return names[kind]?.trim() || undefined;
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

type Out = {
  kind: string;
  name: string;
  prefix: string;
  suffix: string;
};

export class Known {
  username: string | undefined = undefined;
  friend: string | undefined = undefined;
}
const currentHost = new Host();

/** Custom nicknames by person, kept in storage `names`. */
let currentNames: Record<string, string> = Object.create(null);

/** People with a custom nickname, by name and picture. */
const named = Picker.named("named")
  .withLabels(
    Object.assign(Labels.defaults(), {
      list: "Custom nicknames",
      add: "Give someone a nickname",
      empty_except: "Nobody yet. Pick someone below, or choose Set SMYN nickname in a person's menu.",
    }),
  )
  .withFixed(false);
let currentKnown: Record<string, Known> = Object.create(null);

/** People whose username isn't known yet, by id as Yapfast says it. */
let wanted: Record<string, string> = Object.create(null);

/** People `people.get` was asked about. */
const tried: string[] = [];
let profiles: Record<string, any> = Object.create(null);
const profiling: [string, string][] = [];

/** Identity questions answered, and the count when the member list was last asked for. */
let asked = 0;
let membersAt: number | undefined;
let membersOut = false;

/** Whom the open dialog gives a nickname, and what it holds so far. */
let currentEditing: [string, string] | undefined;

/** That person's name and picture, as `people.get` answered. */
let currentWho: [string, string] | undefined;

function withPlaces() {
  return [
    ["messages", "Message"],
    ["mentions", "Mention"],
    ["member_list", "MemberList"],
    ["voice", "Voice"],
    ["typing", "Typing"],
    ["profiles", "Profile"],
  ]
    .filter((item) => {
      const key = item[0];
      return currentHost.boolean(key);
    })
    .map((item) => item[1]);
}

function getSkipped(person: string) {
  const id = norm(person);
  const list = currentHost.setting("skip_people");
  if (list != null && Array.isArray(list)) {
    return list
      .map(asString)
      .filter((value) => value != null)
      .some((skipped) => equal(norm(skipped), id));
  } else if (list != null && typeof list === "string") {
    const one = list;
    return one.length !== 0 && equal(norm(one), id);
  } else {
    return false;
  }
}

function getMake() {
  return Object.assign(new Make(), {
    remove_duplicates: currentHost.boolean("remove_duplicates"),
    separator: separator(currentHost),
  });
}

/** Needs a username that the question didn't carry: asks for it, at a price of one member-list read per 25 questions and one `people.get` per person (both in this app's memory, no network). */
function want(person: string) {
  const id = norm(person);
  if (hasKey(wanted, id)) return;
  if (lengthOf(wanted) > MOST) {
    wanted = clear(wanted);
  }
  insert(wanted, id, person);
  askMembers();
}

function askMembers() {
  if (membersOut || (membersAt != null && asked < membersAt + MEMBERS_EVERY)) return;
  membersAt = asked;
  const answer = currentHost.ask("people.members", {}, "members");
  if (answer != null) {
    membersAnswered(answer);
  } else {
    membersOut = true;
  }
}

/** The open conversation's members: for each, the username (`display_name` there), which the question lacks for an author. */
function membersAnswered(answer: Answer) {
  membersOut = false;
  if (!(answer !== "unsupported" && "ok" in answer && Array.isArray(answer.ok))) return;
  const list = answer.ok;
  if (lengthOf(currentKnown) > MOST) {
    currentKnown = clear(currentKnown);
  }
  let learnt = false;
  for (const member of list) {
    if (!member || typeof member !== "object" || Array.isArray(member)) continue;
    const choice = asString(member?.id);
    if (choice == null) continue;
    const id = choice;
    const nextId = norm(id);
    const user = filterValue(asString(member?.display_name), (user) => !isEmpty(user));
    if (user != null) {
      mapEntry(currentKnown, nextId).orInsertWith(() => new Known()).username = user;
    }
    learnt = remove(wanted, nextId) != null || learnt;
  }
  const left = Object.entries(wanted);
  for (const [id, person] of left) {
    if (insert(tried, id)) {
      const nextAnswer = currentHost.ask(
        "people.get",
        {
          person,
        },
        `get ${person}`,
      );
      if (nextAnswer != null) {
        getAnswered(person, nextAnswer);
      }
    }
  }
  if (learnt) {
    refreshIdentity(undefined);
  }
}

/** `people.get` for someone outside the member list: the account's own answer has the username in `display_name`; a friend's has the nickname. */
function getAnswered(person: string, answer: Answer) {
  if (!(answer !== "unsupported" && "ok" in answer)) return;
  const found = answer.ok;
  const match = filterValue(asString(getField(found, "display_name")), (shown) => !isEmpty(shown));
  if (match == null) return;
  const shown = match;
  const id = norm(person);
  const known = mapEntry(currentKnown, id).orInsertWith(() => new Known());
  if (asBoolean(getField(found, "own")) ?? false) {
    known.username = shown;
  } else {
    known.friend = shown;
  }
  remove(wanted, id);
  refreshIdentity(person);
}

function profileWanted(person: string, server: string) {
  const key = [norm(person), norm(server)];
  if (hasKey(profiles, key) || !insert(profiling, key)) return;
  const answer = currentHost.ask(
    "people.profile",
    {
      person,
      server,
    },
    `profile ${server} ${person}`,
  );
  if (answer != null) {
    profileAnswered(person, server, answer);
  }
}

function profileAnswered(person: string, server: string, answer: Answer) {
  const key = [norm(person), norm(server)];
  remove(profiling, key);
  if (!(answer !== "unsupported" && "ok" in answer)) return;
  const profile = answer.ok;
  if (!isObject(profile)) return;
  const name = filterValue(asString(getField(profile, "name")), (name) => !isEmpty(name));
  const nick = filterValue(
    andThen(
      (asArray(getField(profile, "mutual_servers")) ?? []).find((entry) =>
        matchesValue(asString(entry?.id), (id) => equal(norm(id), norm(server))),
      ),
      (entry) => asString(entry?.nick),
    ),
    (nick) => !isEmpty(nick),
  );
  if (lengthOf(profiles) > MOST) {
    profiles = clear(profiles);
  }
  insert(profiles, key, [name, nick]);
  refreshIdentity(person);
}

/** The names of one question. */
function namesOf(request: Person) {
  const id = norm(request.person);
  const inGuild = request.server != null;
  const shown = filterValue(request.name.trim(), (name) => name.length !== 0);
  let user = otherwise(
    filterValue(request.username, (user) => !isEmpty(user)),
    () => getField(currentKnown, id)?.username,
  );
  if (user == null) {
    want(request.person);
    user = getField(currentKnown, id)?.username;
  }
  let [display, nick] = [shown, inGuild ? shown : undefined] as const;
  {
    const server = currentHost.boolean("split_names") ? asString(request.server) : undefined;
    if (server != null) {
      if (!hasKey(profiles, [id, norm(server)])) {
        profileWanted(request.person, server);
      }
      const saved = clone(getField(profiles, [id, norm(server)]));
      if (saved != null) {
        const [name, serverNick] = saved;
        display = name ?? display;
        nick = serverNick;
      }
    }
  }
  const friend = filterValue(
    getField(currentKnown, id)?.friend,
    (item) => !(inGuild && currentHost.boolean("friend_only_dms")),
  );
  const custom = filterValue(
    clone(getField(currentNames, id)),
    (item) => !(inGuild && currentHost.boolean("custom_only_dms")),
  );
  return Object.assign(new Names(), {
    custom,
    friend,
    nick,
    display,
    user,
  });
}

function identity(request: Person) {
  try {
    asked += 1;
    named.seen(norm(request.person), request.name.trim(), "");
    if ((request.own && !currentHost.boolean("own")) || getSkipped(request.person)) return;
    const places = withPlaces();
    if (places.length === 0) return;
    const items = requireValue(
      success(
        otherwise(parseTemplate(templateOf(currentHost)), (item: unknown) => parseTemplate(DEFAULT_TEMPLATE)),
      ),
    );
    const names = namesOf(request);
    hide(names, currentHost.string("streamer"));
    const name = requireValue(compose(items, names, getMake()));
    if (name === request.name) return;
    return new Identity().withName(uiLib.clip(name, 64)).withPlaces(places).intoAnswer();
  } catch (error) {
    return propagate(error);
  }
}

/** The sample the page previews the format on. */
function preview() {
  const template = templateOf(currentHost);
  const sample = Object.assign(new Names(), {
    custom: undefined,
    friend: undefined,
    nick: "Ada",
    display: "Ada Lovelace",
    user: "ada_l",
  });
  const rows = [uiLib.row([uiLib.caption("Preview")])];
  const items = parseTemplate(template);
  if (!failed(items)) {
    const shown = compose(items, sample, getMake()) ?? "";
    rows.push(uiLib.row([uiLib.text(shown)]));
    rows.push(
      uiLib.row([
        uiLib.muted(
          "For someone with the nickname Ada, the display name Ada Lovelace, and the username ada_l.",
        ),
      ]),
    );
  } else if (failed(items)) {
    const why = items.failure;
    rows.push(
      uiLib.row([uiLib.toned(uiLib.icon_text("bell", `${why} The default template is used.`), "warning")]),
    );
  }
  return rows;
}

function drawPage() {
  const rows = formSections([
    ["Format", ["format", "template", "separator", "separator_text", "remove_duplicates", "split_names"]],
  ]);
  rows.push(...preview());
  rows.push(
    ...formSections([
      ["Where it shows", ["messages", "mentions", "member_list", "voice", "typing", "profiles"]],
      ["Whose names", ["own", "friend_only_dms", "custom_only_dms", "skip_people"]],
      ["Streamer mode", ["streamer"]],
    ]),
  );
  const listed = named.people.people;
  const caption = listed.length === 0 ? "Custom nicknames" : `Custom nicknames · ${listed.length}`;
  rows.push(uiLib.row([uiLib.caption(caption)]));
  if (listed.length === 0) {
    rows.push(uiLib.row([uiLib.muted(named.labels.empty_except)]));
  }
  for (const [index, person] of listed.entries()) {
    const nickname = clone(getField(currentNames, norm(person.id))) ?? "";
    rows.push(
      uiLib.row([
        uiLib.list_row(person.avatar, person.name, nickname, true, [
          uiLib.ghost(`open.${index}`, "Edit"),
          uiLib.ghost(`named.remove.${index}`, "Remove"),
        ]),
      ]),
    );
  }
  const skip = 1 + Math.max(listed.length, 1);
  rows.push(...named.rows("").slice(skip));
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}

/** Keeps the list of named people and the nicknames the same people. */
function settle() {
  currentNames = getStored(currentHost, "names") ?? Object.create(null);
  const names = currentNames;
  retain(named.people.people, (person) => hasKey(names, norm(person.id)));
  for (const id of Object.keys(currentNames)) {
    if (!named.listed(id)) {
      named.people.people.push(
        Object.assign(new peoplePerson(), {
          id: id,
          name: `User ${id}`,
        }),
      );
    }
  }
  const list = clone(named.people);
  putStored(currentHost, "named", list);
}

/** The nickname window for `person`. */
function getOpen(person: string) {
  const current = clone(getField(currentNames, norm(person))) ?? "";
  currentWho = undefined;
  const answer = currentHost.ask(
    "people.get",
    {
      person,
    },
    "who",
  );
  if (answer != null) {
    whoAnswered(answer);
  }
  currentEditing = [person, current];
  drawDialog();
}

function whoAnswered(answer: Answer) {
  if (!(answer !== "unsupported" && "ok" in answer)) return;
  const found = answer.ok;
  const name =
    filterValue(asString(getField(found, "name")), (name) => !isEmpty(name)) ??
    asString(getField(found, "display_name")) ??
    "";
  if (isEmpty(name)) return;
  const avatar =
    filterValue(asString(getField(found, "avatar")), (avatar) => avatar.startsWith("https://")) ?? "";
  currentWho = [name, avatar];
}

/** The original's window: its title, what the nickname is for, the field with their name in it, Reset and Save. */
function drawDialog() {
  const editing = currentEditing;
  if (editing == null) return;
  const [person, value] = editing;
  const placeholder =
    mapValue(currentWho, (item) => {
      const name = item[0];
      return name;
    }) ?? `User ${norm(person)}`;
  const rows = [uiLib.row([uiLib.title("SMYN Nickname")])];
  rows.push(uiLib.row([uiLib.muted("A nickname only you see. Show it with {custom} in the template.")]));
  rows.push(
    ...uiLib.group("SMYN Nickname", [uiLib.row([uiLib.input("name", uiLib.clip(placeholder, 64), value)])]),
  );
  rows.push(uiLib.end_buttons([uiLib.danger("reset", "Reset SMYN nickname"), uiLib.primary("save", "Save")]));
  uiLib.dialog(uiLib.tree(rows));
}

/** Saved or reset: stores, lists or unlists the person, and asks again. */
function finish(save: boolean) {
  const previous = currentEditing;
  currentEditing = undefined;
  if (previous == null) return;
  const [person, value] = previous;
  const id = norm(person);
  const text = joinText(chars(value.trim()).take(NICKNAME));
  const saved = save && text.length !== 0;
  if (saved) {
    insert(currentNames, id, text);
  } else {
    remove(currentNames, id);
  }
  putStored(currentHost, "names", currentNames);
  const who = currentWho;
  currentWho = undefined;
  if (saved) {
    const [name, avatar] = clone(who) ?? "";
    const listed = named.people.people.find((listed) => equal(norm(listed.id), id));
    if (listed != null) {
      if (!isEmpty(name)) {
        listed.name = name;
      }
      if (!isEmpty(avatar)) {
        listed.avatar = avatar;
      }
    } else {
      named.people.people.push(
        Object.assign(new peoplePerson(), {
          id: id,
          name: isEmpty(name) ? `User ${id}` : name,
          avatar,
        }),
      );
    }
    const list = clone(named.people);
    putStored(currentHost, "named", list);
  } else {
    named.remove(currentHost, id);
  }
  uiLib.clear_slot("dialog");
  refreshIdentity(person);
  drawPage();
  const name = who?.[0] ?? "them";
  if (saved) {
    uiLib.toast_icon(`Saved your nickname for ${name}`, "check");
  } else {
    uiLib.toast_icon(`Reset your nickname for ${name}`, "id");
  }
}

function handleResults(ctx: Batch) {
  const answers = currentHost.absorb(ctx);
  if (answers.touched()) {
    refreshIdentity(undefined);
    drawPage();
  }
  for (const [tag, answer] of answers.replies) {
    if (named.handleResults(tag, answer)) {
      drawPage();
    } else if (tag === "members") {
      membersAnswered(answer);
    } else if (tag === "who") {
      whoAnswered(answer);
      if (currentEditing != null) {
        drawDialog();
      }
    } else {
      const person = stripPrefix(tag, "get ");
      if (person != null) {
        getAnswered(person, answer);
      } else {
        const rest = stripPrefix(tag, "profile ");
        const parts = rest == null ? undefined : splitOnce(rest, " ");
        if (parts) {
          const [server, person] = parts;
          profileAnswered(person, server, answer);
        }
      }
    }
  }
}

export class Kind {
  static parse(word: string) {
    const choice = word.trim().toLowerCase();
    if (choice === "custom") return "Custom";
    if (choice === "friend") return "Friend";
    if (choice === "nick") return "Nick";
    if (choice === "display") return "Display";
    if (choice === "user") return "User";
  }
}

register({
  identity,
  activate() {
    currentHost.load(manifest);
    currentHost.read_all();
    named.load(currentHost);
    settle();
    drawPage();
  },
  input(input: Input) {
    if (input.kind === "menu" && input.action === "nickname") {
      const target = input.target;
      getOpen(target);
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        named.refresh(currentHost);
        drawPage();
      } else {
        const index = andThen(stripPrefix(id, "open."), (index) => success(parseInteger(index)));
        if (index != null) {
          const person = named.people.people[index]?.id;
          if (person != null) {
            getOpen(person);
          }
        } else {
          const before = named.people.people.map((person) => person.id);
          if (named.handleInput(currentHost, id, value)) {
            const now = named.people.people.map((person) => person.id);
            const added = clone(now.find((nextId) => !contains(before, nextId)));
            if (added != null) {
              named.remove(currentHost, added);
              getOpen(added);
            } else {
              const keep = new Set(now.map((nextId: string) => norm(nextId)));
              const nextBefore = lengthOf(currentNames);
              retain(currentNames, (person, item) => keep.has(person));
              if (!equal(lengthOf(currentNames), nextBefore)) {
                putStored(currentHost, "names", currentNames);
                refreshIdentity(undefined);
              }
              drawPage();
            }
          } else if (named.takeRedraw()) {
            drawPage();
          }
        }
      }
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const value = input.value;
      if (id === "name") {
        const editing = currentEditing;
        if (editing != null) {
          if (currentEditing) currentEditing[1] = value;
        }
      } else if (id === "save") {
        finish(true);
      } else if (id === "reset") {
        finish(false);
      }
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      currentEditing = undefined;
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
