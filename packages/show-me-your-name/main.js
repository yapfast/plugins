import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as lookLib from "../../kit/look";
import * as peopleLib from "../../kit/people";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const DEFAULT_TEMPLATE = "{custom, friend, nick} [{display}] (@{user})";
export function preset(format) {
  return (() => {
    const value1 = format;
    if (value1 === "everything") {
      return DEFAULT_TEMPLATE;
    } else if (value1 === "user_nick") {
      return "{user} ({custom, friend, nick, display})";
    } else if (value1 === "nick_user") {
      return "{custom, friend, nick, display} ({user})";
    } else if (value1 === "user") {
      return "{user}";
    } else if (value1 === "nick") {
      return "{custom, friend, nick, display}";
    } else if (value1 === "nick_at_user") {
      return "{custom, friend, nick, display} (@{user})";
    } else {
      return undefined;
    }
  })();
}
export function symbols(text) {
  let count = h.chars(text).count();
  return (
    h.contains(h.range(1, 3 + 1), count) &&
    h.chars(text).all((c) => !h.is_alphanumeric(c) && !h.is_whitespace(c) && !h.is_control(c))
  );
}
export function parse_template(template) {
  try {
    let tokens = [];
    let value2 = ["", 0];
    let current = value2[0];
    let depth = value2[1];
    for (const item3 of h.items(h.chars(template.trim()))) {
      let c = item3;
      {
        const value4 = c;
        if (value4 === "{") {
          depth += 1;
        } else if (value4 === "}") {
          depth -= 1;
        } else {
        }
      }
      if (h.is_whitespace(c) && depth <= 0) {
        if (!h.is_empty(current)) {
          tokens = h.append(
            tokens,
            h.take(current, (next) => (current = next)),
          );
        }
      } else {
        current = h.append(current, c);
      }
    }
    if (!h.is_empty(current)) {
      tokens = h.append(tokens, current);
    }

    if (h.is_empty(tokens)) {
      return h.error("The template is empty.");
    }

    if (h.len(tokens) > 4) {
      return h.error("A template has at most four parts.");
    }

    let items = [];
    for (const item5 of h.items(tokens)) {
      let token = item5;
      let value6 = [h.find(token, "{"), h.rfind(token, "}")];
      if (!(value6[0] != null && value6[1] != null)) {
        return h.error(`\"${token}\" has no name in braces, such as {user}.`);
      }
      let open = value6[0];
      let close = value6[1];
      if (close < open) {
        return h.error(`\"${token}\" has its braces the wrong way round.`);
      }

      let value7 = [token.slice(0, open), token.slice(open + 1, close), token.slice(close + 1, undefined)];
      let prefix = value7[0];
      let inner = value7[1];
      let suffix = value7[2];
      if (h.contains(inner, "{") || h.contains(inner, "}")) {
        return h.error(`\"${token}\" has braces inside braces.`);
      }

      for (const item8 of h.items([
        ["before", prefix],
        ["after", suffix],
      ])) {
        let what = item8[0];
        let around = item8[1];
        if (!h.is_empty(around) && !symbols(around)) {
          return h.error(`\"${token}\": only one to three symbols may stand ${what} a name.`);
        }
      }
      let kinds = [];
      for (const item9 of h.items(
        h.filter(h.map(h.split(inner, ","), h.trim), (word) => !h.is_empty(word)),
      )) {
        let word = item9;
        kinds = h.append(
          kinds,
          h.requireValue(
            h.ok_or_else(
              Kind.parse(word),
              () => `\"${word}\" isn't a name: use custom, friend, nick, display or user.`,
            ),
          ),
        );
      }
      if (h.is_empty(kinds)) {
        return h.error(`\"${token}\" has no name in its braces.`);
      }

      if (h.len(kinds) > 5) {
        return h.error(`\"${token}\" has more than five names to fall back on.`);
      }

      items = h.append(items, Object.assign(new Item(), { prefix: prefix, suffix: suffix, kinds: kinds }));
    }
    return items;
  } catch (error) {
    return h.propagate(error);
  }
}
export function compose(items, names, make) {
  try {
    let outs = h.collect(
      h.map(
        h
          .iter(items)
          .filter_map((item) =>
            h
              .iter(item.kinds)
              .find_map((kind) =>
                h.map(names.$get(kind), (name) =>
                  Object.assign(new Out(), {
                    kind: kind,
                    name: name,
                    prefix: h.clone(item.prefix),
                    suffix: h.clone(item.suffix),
                  }),
                ),
              ),
          ),
        h.to_owned,
      ),
    );
    if (h.is_empty(outs)) {
      return undefined;
    }

    if (make.remove_duplicates) {
      let different = [];
      for (const item10 of h.items(h.iter(outs).flatten())) {
        let out = item10;
        h.insert(different, out.name.toLowerCase());
      }
      let prioritise_user = h.len(different) > 1;
      for (const item11 of h.items(h.range(1, h.len(outs)).rev())) {
        let later = item11;
        for (const item12 of h.items(h.range(0, later).rev())) {
          let earlier = item12;
          let value13 = [outs[earlier], outs[later]];
          if (!(value13[0] != null && value13[1] != null)) {
            continue;
          }
          let a = value13[0];
          let b = value13[1];
          if (!h.equal(a.name.toLowerCase(), b.name.toLowerCase())) {
            continue;
          }

          if (h.equal(b.kind, "User") && prioritise_user) {
            outs[earlier] = undefined;
          } else {
            outs[later] = undefined;
          }
        }
      }
    }

    let left = h.iter(outs).flatten();
    let text = h.requireValue(left.next()).name;
    for (const item14 of h.items(left)) {
      let out = item14;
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
export function cut(name) {
  return h.map(h.chars(name).next(), (first) => `${first}...`) ?? "";
}
export function hide(names, how) {
  if (h.equal(how, "off")) {
    return;
  }

  let user = h.map(h.clone(names.user), (user) => user.toLowerCase());
  let cutting = (key, is_user) => {
    let name = names[key];
    {
      let text = name;
      if (text != null) {
        if (h.equal(how, "all") || is_user || h.equal(user, h.as_str(text.toLowerCase()))) {
          names[key] = cut(text);
        }
      }
    }
  };
  cutting("custom", false);
  cutting("friend", false);
  cutting("nick", false);
  cutting("display", false);
  cutting("user", true);
}
export function separator(host) {
  return (() => {
    const value16 = h.as_str(host.string("separator"));
    if (value16 === "none") {
      return "";
    } else if (value16 === "dot") {
      return " \u{b7} ";
    } else if (value16 === "dash") {
      return " - ";
    } else if (value16 === "bar") {
      return " | ";
    } else if (value16 === "slash") {
      return " / ";
    } else if (value16 === "comma") {
      return ", ";
    } else if (value16 === "custom") {
      return host.string("separator_text");
    } else {
      return " ";
    }
  })();
}
export function template_of(host) {
  let format = host.string("format");
  {
    const value17 = preset(format);
    if (value17 != null) {
      let template = value17;
      return template;
    } else if (value17 == null) {
      return host.string("template");
    }
  }
}
export function norm(id) {
  return textLib.discord_id(id) ?? id;
}
export const MOST = 2000;
export const MEMBERS_EVERY = 25;
export const NICKNAME = 32;
export class Item {
  prefix = "";
  suffix = "";
  kinds = [];
}
export class Names {
  custom = undefined;
  friend = undefined;
  nick = undefined;
  display = undefined;
  user = undefined;
  $get(kind) {
    return h.filter(
      h.map(
        (() => {
          const value18 = kind;
          if (value18 === "Custom") {
            return this.custom;
          } else if (value18 === "Friend") {
            return this.friend;
          } else if (value18 === "Nick") {
            return this.nick;
          } else if (value18 === "Display") {
            return this.display;
          } else if (value18 === "User") {
            return this.user;
          }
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
  static default_() {
    return Object.assign(new Make(), { remove_duplicates: true, separator: " " });
  }
}
export class Out {
  kind = "Custom";
  name = "";
  prefix = "";
  suffix = "";
}
export class Known {
  username = undefined;
  friend = undefined;
}
export class Smyn {
  host = new hostLib.Host();
  names = Object.create(null);
  named = peopleLib.Picker.default_();
  known = Object.create(null);
  wanted = Object.create(null);
  tried = [];
  profiles = Object.create(null);
  profiling = [];
  asked = 0;
  members_at = undefined;
  members_out = false;
  editing = undefined;
  who = undefined;
  static default_() {
    return Object.assign(new Smyn(), {
      host: new hostLib.Host(),
      names: Object.create(null),
      named: peopleLib.Picker.named("named")
        .$labels(
          Object.assign(peopleLib.Labels.default_(), {
            list: "Custom nicknames",
            add: "Give someone a nickname",
            empty_except: "Nobody yet. Pick someone below, or choose Set SMYN nickname in a person's menu.",
          }),
        )
        .$fixed(false),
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
  $places() {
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
          (arg20) => {
            let key = arg20[0];
            return this.host.boolean(key);
          },
        ),
        (arg19) => {
          let place = arg19[1];
          return place;
        },
      ),
    );
  }
  $skipped(person) {
    let id = norm(person);
    {
      const value21 = this.host.setting("skip_people");
      if (value21 != null && Array.isArray(value21)) {
        let list = value21;
        return h
          .iter(list)
          .filter_map(h.as_str)
          .any((skipped) => h.equal(norm(skipped), id));
      } else if (value21 != null && typeof value21 === "string") {
        let one = value21;
        return !h.is_empty(one) && h.equal(norm(one), id);
      } else {
        return false;
      }
    }
  }
  $make() {
    return Object.assign(new Make(), {
      remove_duplicates: this.host.boolean("remove_duplicates"),
      separator: separator(this.host),
    });
  }
  $want(person) {
    let id = norm(person);
    if (h.contains_key(this.wanted, id)) {
      return;
    }

    if (h.len(this.wanted) > MOST) {
      this.wanted = h.clear(this.wanted);
    }

    h.insert(this.wanted, id, person);
    this.$ask_members();
  }
  $ask_members() {
    if (this.members_out || h.is_some_and(this.members_at, (at) => this.asked < at + MEMBERS_EVERY)) {
      return;
    }

    this.members_at = this.asked;
    {
      let answer = this.host.ask("people.members", {}, "members");
      if (answer != null) {
        this.$members_answered(answer);
      } else {
        this.members_out = true;
      }
    }
  }
  $members_answered(answer) {
    this.members_out = false;
    let value23 = answer;
    if (!(h.has(value23, "ok") && Array.isArray(value23.ok))) {
      return;
    }
    let list = value23.ok;
    if (h.len(this.known) > MOST) {
      this.known = h.clear(this.known);
    }

    let learnt = false;
    for (const item24 of h.items(list)) {
      let member = item24;
      let value25 = h.as_str(member?.["id"]);
      if (!(value25 != null)) {
        continue;
      }
      let id = value25;
      let id26 = norm(id);
      {
        let value27;
        let user;
        if (
          ((value27 = h.filter(h.as_str(member?.["display_name"]), (user) => !h.is_empty(user))),
          value27 != null) &&
          ((user = value27), true)
        ) {
          h.entry(this.known, h.clone(id26)).$or_insert_with(() => new Known()).username = user;
        }
      }
      learnt |= h.remove(this.wanted, id26) != null;
    }
    let left = h.collect(
      h.map(h.iter(this.wanted), (arg28) => {
        let id = arg28[0];
        let person = arg28[1];
        return [h.clone(id), h.clone(person)];
      }),
    );
    for (const item29 of h.items(left)) {
      let id = item29[0];
      let person = item29[1];
      if (h.insert(this.tried, h.clone(id))) {
        let answer31 = this.host.ask("people.get", { person: person }, `get ${person}`);
        if (answer31 != null) {
          this.$get_answered(person, answer31);
        }
      }
    }
    if (learnt) {
      indexLib.refresh_identity(undefined);
    }
  }
  $get_answered(person, answer) {
    let value32 = answer;
    if (!h.has(value32, "ok")) {
      return;
    }
    let found = value32.ok;
    let value33 = h.filter(h.as_str(found?.["display_name"]), (shown) => !h.is_empty(shown));
    if (!(value33 != null)) {
      return;
    }
    let shown = value33;
    let id = norm(person);
    let known = h.entry(this.known, h.clone(id)).$or_insert_with(() => new Known());
    if (h.as_bool(found?.["own"]) ?? false) {
      known.username = shown;
    } else {
      known.friend = shown;
    }

    h.remove(this.wanted, id);
    indexLib.refresh_identity(person);
  }
  $profile_wanted(person, server) {
    let key = [norm(person), norm(server)];
    if (h.contains_key(this.profiles, key) || !h.insert(this.profiling, key)) {
      return;
    }

    {
      let answer = this.host.ask(
        "people.profile",
        { person: person, server: server },
        `profile ${server} ${person}`,
      );
      if (answer != null) {
        this.$profile_answered(person, server, answer);
      }
    }
  }
  $profile_answered(person, server, answer) {
    let key = [norm(person), norm(server)];
    h.remove(this.profiling, key);
    let value35 = answer;
    if (!h.has(value35, "ok")) {
      return;
    }
    let profile = value35.ok;
    if (!h.is_object(profile)) {
      return;
    }

    let name = h.map(
      h.filter(h.as_str(profile?.["name"]), (name) => !h.is_empty(name)),
      h.to_owned,
    );
    let nick = h.map(
      h.filter(
        h.and_then(
          h.find(h.iter(h.as_array(profile?.["mutual_servers"])), (entry) =>
            h.is_some_and(h.as_str(entry?.["id"]), (id) => h.equal(norm(id), norm(server))),
          ),
          (entry) => h.as_str(entry?.["nick"]),
        ),
        (nick) => !h.is_empty(nick),
      ),
      h.to_owned,
    );
    if (h.len(this.profiles) > MOST) {
      this.profiles = h.clear(this.profiles);
    }

    h.insert(this.profiles, key, [name, nick]);
    indexLib.refresh_identity(person);
  }
  $names_of(request) {
    let id = norm(request.person);
    let in_guild = request.server != null;
    let shown = h.filter(request.name.trim(), (name) => !h.is_empty(name));
    let user = h.otherwise(
      h.filter(h.clone(request.username), (user) => !h.is_empty(user)),
      () => h.and_then(h.get(this.known, id), (known) => h.clone(known.username)),
    );
    if (user == null) {
      this.$want(request.person);
      user = h.and_then(h.get(this.known, id), (known) => h.clone(known.username));
    }

    let value36 = [
      h.clone(shown),
      (() => {
        if (in_guild) {
          return shown;
        } else {
          return undefined;
        }
      })(),
    ];
    let display = value36[0];
    let nick = value36[1];
    {
      let value37;
      let server;
      if (
        this.host.boolean("split_names") &&
        ((value37 = request.server), value37 != null) &&
        ((server = value37), true)
      ) {
        if (!h.contains_key(this.profiles, [h.clone(id), norm(server)])) {
          this.$profile_wanted(request.person, server);
        }

        {
          let value38;
          let name;
          let server_nick;
          if (
            ((value38 = h.clone(h.get(this.profiles, [h.clone(id), norm(server)]))), value38 != null) &&
            ((name = value38[0]), true) &&
            ((server_nick = value38[1]), true)
          ) {
            display = name ?? display;
            nick = server_nick;
          }
        }
      }
    }
    let friend = h.filter(
      h.and_then(h.get(this.known, id), (known) => h.clone(known.friend)),
      (arg39) => !(in_guild && this.host.boolean("friend_only_dms")),
    );
    let custom = h.filter(
      h.clone(h.get(this.names, id)),
      (arg40) => !(in_guild && this.host.boolean("custom_only_dms")),
    );
    return Object.assign(new Names(), {
      custom: custom,
      friend: friend,
      nick: nick,
      display: display,
      user: user,
    });
  }
  $identity(request) {
    try {
      this.asked += 1;
      this.named.$seen(norm(request.person), request.name.trim(), "");
      if ((request.own && !this.host.boolean("own")) || this.$skipped(request.person)) {
        return undefined;
      }

      let places = this.$places();
      if (h.is_empty(places)) {
        return undefined;
      }

      let items = h.requireValue(
        h.ok(
          h.otherwise(parse_template(template_of(this.host)), (arg41) => parse_template(DEFAULT_TEMPLATE)),
        ),
      );
      let names = this.$names_of(request);
      hide(names, this.host.string("streamer"));
      let name = h.requireValue(compose(items, names, this.$make()));
      if (h.equal(name, request.name)) {
        return undefined;
      }

      return new lookLib.Identity().$name(uiLib.clip(name, 64)).$places(places).$into_answer();
    } catch (error) {
      return h.propagate(error);
    }
  }
  $preview() {
    let template = template_of(this.host);
    let sample = Object.assign(new Names(), {
      custom: undefined,
      friend: undefined,
      nick: "Ada",
      display: "Ada Lovelace",
      user: "ada_l",
    });
    let rows = [uiLib.row([uiLib.caption("Preview")])];
    {
      const value42 = parse_template(template);
      if (!h.failed(value42)) {
        let items = value42;
        {
          let shown = compose(items, sample, this.$make()) ?? "";
          rows = h.append(rows, uiLib.row([uiLib.text(shown)]));
          rows = h.append(
            rows,
            uiLib.row([
              uiLib.muted(
                "For someone with the nickname Ada, the display name Ada Lovelace, and the username ada_l.",
              ),
            ]),
          );
        }
      } else if (h.failed(value42)) {
        let why = value42.failure;

        rows = h.append(
          rows,
          uiLib.row([
            uiLib.toned(uiLib.icon_text("bell", `${why} The default template is used.`), "warning"),
          ]),
        );
      }
    }
    return rows;
  }
  $draw_page() {
    let rows = formLib.sections([
      ["Format", ["format", "template", "separator", "separator_text", "remove_duplicates", "split_names"]],
    ]);
    rows = h.extended(rows, this.$preview());
    rows = h.extended(
      rows,
      formLib.sections([
        ["Where it shows", ["messages", "mentions", "member_list", "voice", "typing", "profiles"]],
        ["Whose names", ["own", "friend_only_dms", "custom_only_dms", "skip_people"]],
        ["Streamer mode", ["streamer"]],
      ]),
    );
    let listed = this.named.people.people;
    let caption43;
    if (h.is_empty(listed)) {
      caption43 = "Custom nicknames";
    } else {
      caption43 = `Custom nicknames · ${h.len(listed)}`;
    }

    rows = h.append(rows, uiLib.row([uiLib.caption(caption43)]));
    if (h.is_empty(listed)) {
      rows = h.append(rows, uiLib.row([uiLib.muted(this.named.labels.empty_except)]));
    }

    for (const item44 of h.items(h.iter(listed).enumerate())) {
      let index = item44[0];
      let person = item44[1];
      let nickname = h.clone(h.get(this.names, norm(person.id))) ?? "";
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
    let skip = 1 + Math.max(h.len(listed), 1);
    rows = h.extended(rows, h.iter(this.named.$rows("")).skip(skip));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $settle() {
    this.names = this.host.get("names") ?? Object.create(null);
    let names = this.names;
    h.retain(this.named.people.people, (person) => h.contains_key(names, norm(person.id)));
    for (const item45 of h.items(h.keys(this.names))) {
      let id = item45;
      if (!this.named.$listed(id)) {
        this.named.people.people = h.append(
          this.named.people.people,
          Object.assign(new peopleLib.Person(), { id: h.clone(id), name: `User ${id}` }),
        );
      }
    }
    let list = h.clone(this.named.people);
    this.host.put("named", list);
  }
  $open(person) {
    let current = h.clone(h.get(this.names, norm(person))) ?? "";
    this.who = undefined;
    {
      let answer = this.host.ask("people.get", { person: person }, "who");
      if (answer != null) {
        this.$who_answered(answer);
      }
    }
    this.editing = [person, current];
    this.$draw_dialog();
  }
  $who_answered(answer) {
    let value47 = answer;
    if (!h.has(value47, "ok")) {
      return;
    }
    let found = value47.ok;
    let name =
      h.filter(h.as_str(found?.["name"]), (name) => !h.is_empty(name)) ??
      h.as_str(found?.["display_name"]) ??
      "";
    if (h.is_empty(name)) {
      return;
    }

    let avatar = h.filter(h.as_str(found?.["avatar"]), (avatar) => h.starts_with(avatar, "https://")) ?? "";
    this.who = [name, avatar];
  }
  $draw_dialog() {
    let value48 = this.editing;
    if (!(value48 != null)) {
      return;
    }
    let person = value48[0];
    let value = value48[1];
    let placeholder = h.otherwise(
      h.map(this.who, (arg49) => {
        let name = arg49[0];
        return h.clone(name);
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
  $finish(save) {
    let value50 = h.take(this.editing, (v) => (this.editing = undefined));
    if (!(value50 != null)) {
      return;
    }
    let person = value50[0];
    let value = value50[1];
    let id = norm(person);
    let value51 = h.joinText(h.chars(value.trim()).take(NICKNAME));
    let saved = save && !h.is_empty(value51);
    if (saved) {
      h.insert(this.names, h.clone(id), value51);
    } else {
      h.remove(this.names, id);
    }

    this.host.put("names", this.names);
    let who = h.take(this.who, (v) => (this.who = undefined));
    if (saved) {
      let value52 = h.clone(who) ?? "";
      let name = value52[0];
      let avatar = value52[1];
      {
        const value53 = h.find(h.iter(this.named.people.people), (listed) => h.equal(norm(listed.id), id));
        if (value53 != null) {
          let listed = value53;

          if (!h.is_empty(name)) {
            listed.name = name;
          }

          if (!h.is_empty(avatar)) {
            listed.avatar = avatar;
          }
        } else if (value53 == null) {
          this.named.people.people = h.append(
            this.named.people.people,
            Object.assign(new peopleLib.Person(), {
              id: h.clone(id),
              name: (() => {
                if (h.is_empty(name)) {
                  return `User ${id}`;
                } else {
                  return name;
                }
              })(),
              avatar: avatar,
            }),
          );
        }
      }
      let list = h.clone(this.named.people);
      this.host.put("named", list);
    } else {
      this.named.$remove(this.host, id);
    }

    uiLib.clear_slot("dialog");
    indexLib.refresh_identity(person);
    this.$draw_page();
    let name = h.otherwise(
      h.map(who, (arg54) => {
        let name = arg54[0];
        return name;
      }),
      () => "them",
    );
    if (saved) {
      uiLib.toast_icon(`Saved your nickname for ${name}`, "check");
    } else {
      uiLib.toast_icon(`Reset your nickname for ${name}`, "id");
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.named.$load(this.host);
    this.$settle();
    this.$draw_page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      indexLib.refresh_identity(undefined);
      this.$draw_page();
    }

    for (const item55 of h.items(answers.replies)) {
      let tag = item55[0];
      let answer = item55[1];
      if (this.named.$answered(tag, answer)) {
        this.$draw_page();
      } else {
        if (h.equal(tag, "members")) {
          this.$members_answered(answer);
        } else {
          if (h.equal(tag, "who")) {
            this.$who_answered(answer);
            if (this.editing != null) {
              this.$draw_dialog();
            }
          } else {
            let person = h.strip_prefix(tag, "get ");
            if (person != null) {
              this.$get_answered(person, answer);
            } else {
              let value57;
              let rest;
              let value58;
              let server;
              let person;
              if (
                ((value57 = h.strip_prefix(tag, "profile ")), value57 != null) &&
                ((rest = value57), true) &&
                ((value58 = h.split_once(rest, " ")), value58 != null) &&
                ((server = value58[0]), true) &&
                ((person = value58[1]), true)
              ) {
                this.$profile_answered(person, server, answer);
              }
            }
          }
        }
      }
    }
  }
  $input(_ctx, input) {
    const value59 = input;
    if (
      value59?.kind === "menu" &&
      (() => {
        let action = value59.action;
        let target = value59.target;
        return h.equal(action, "nickname");
      })()
    ) {
      let action = value59.action;
      let target = value59.target;
      this.$open(target);
    } else if (
      value59?.kind === "widget" &&
      (() => {
        let slot = value59.slot;
        let id = value59.id;
        let value = value59.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value59.slot;
      let id = value59.id;
      let value = value59.value;

      if (h.equal(id, "#opened")) {
        this.named.$refresh(this.host);
        this.$draw_page();
      } else {
        let value60;
        let index;
        if (
          ((value60 = h.and_then(h.strip_prefix(id, "open."), (index) => h.ok(h.parse(index)))),
          value60 != null) &&
          ((index = value60), true)
        ) {
          let value61;
          let person;
          if (
            ((value61 = h.map(h.get(this.named.people.people, index), (person) => h.clone(person.id))),
            value61 != null) &&
            ((person = value61), true)
          ) {
            this.$open(person);
          }
        } else {
          let before = h.collect(h.map(h.iter(this.named.people.people), (person) => h.clone(person.id)));
          if (this.named.$input(this.host, id, value)) {
            let now = h.collect(h.map(h.iter(this.named.people.people), (person) => h.clone(person.id)));
            {
              let value62;
              let added;
              if (
                ((value62 = h.clone(h.find(h.iter(now), (id63) => !h.contains(before, id63)))),
                value62 != null) &&
                ((added = value62), true)
              ) {
                this.named.$remove(this.host, added);
                this.$open(added);
              } else {
                let keep = h.unique(h.map(h.iter(now), (id64) => norm(id64)));
                let before65 = h.len(this.names);
                h.retain(this.names, (person, arg66) => h.contains(keep, person));
                if (!h.equal(h.len(this.names), before65)) {
                  this.host.put("names", this.names);
                  indexLib.refresh_identity(undefined);
                }

                this.$draw_page();
              }
            }
          } else {
            if (this.named.$take_redraw()) {
              this.$draw_page();
            }
          }
        }
      }
    } else if (
      value59?.kind === "widget" &&
      (() => {
        let slot = value59.slot;
        let id = value59.id;
        let value = value59.value;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value59.slot;
      let id = value59.id;
      let value = value59.value;
      {
        const value67 = h.as_str(id);
        if (value67 === "name") {
          let value68;
          let current;
          if (((value68 = this.editing), value68 != null) && ((current = value68[1]), true)) {
            this.editing[1] = value;
          }
        } else if (value67 === "save") {
          this.$finish(true);
        } else if (value67 === "reset") {
          this.$finish(false);
        } else {
        }
      }
    } else if (
      value59?.kind === "dismissed" &&
      (() => {
        let slot = value59.slot;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value59.slot;

      this.editing = undefined;
    } else {
    }
  }
}
export class Kind {
  static parse(word) {
    return (() => {
      const value69 = h.as_str(word.trim().toLowerCase());
      if (value69 === "custom") {
        return "Custom";
      } else if (value69 === "friend") {
        return "Friend";
      } else if (value69 === "nick") {
        return "Nick";
      } else if (value69 === "display") {
        return "Display";
      } else if (value69 === "user") {
        return "User";
      } else {
        return undefined;
      }
    })();
  }
}
const plugin = Smyn.default_();
register({
  identity(request) {
    return plugin.$identity(request);
  },
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
