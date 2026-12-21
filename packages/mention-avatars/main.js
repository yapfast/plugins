import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const KNOWN = 4000;
export function small(url) {
  let lower = url.toLowerCase();
  if (!(
    h.starts_with(lower, "https://cdn.discordapp.com/") ||
    h.starts_with(lower, "https://media.discordapp.net/")
  )) {
    return undefined;
  }

  if (h.any(h.chars(url), h.is_whitespace) || h.len(url) > 2000) {
    return undefined;
  }

  let bare = h.split(url, ["?", "#"]).next() ?? url;
  return `${bare}?size=32`;
}
export function default_avatar(id) {
  try {
    let number = h.requireValue(h.ok(h.parse(id)));
    return `https://cdn.discordapp.com/embed/avatars/${Math.floor(number / 4194304) % 6}.png`;
  } catch (error) {
    return h.propagate(error);
  }
}
export function mentioned(raw) {
  let found = [];
  let rest = raw;
  {
    let value1;
    let at;
    while (((value1 = h.find(rest, "<@")), value1 != null) && ((at = value1), true)) {
      rest = rest.slice(at + 2, undefined);
      let value2 = h.find(rest, ">");
      if (!(value2 != null)) {
        break;
      }
      let end = value2;
      let id = h.strip_prefix(rest.slice(0, end), "!") ?? rest.slice(0, end);
      if (textLib.is_snowflake(id) && !h.any(h.iter(found), (known) => h.equal(known, id))) {
        found = h.append(found, id);
      }

      rest = rest.slice(end, undefined);
    }
  }
  return found;
}
export const SEGMENTED = [
  [
    "position",
    "Where the avatar goes",
    "Before the name is where Discord puts its own.",
    [
      ["before", "Before the name"],
      ["after", "After the name"],
    ],
  ],
  [
    "fallback",
    "People Yapfast has no picture of",
    "A mention of someone Yapfast knows nothing about (they are in no list you've opened and haven't written) can show Discord's default avatar (not their own), or nothing.",
    [
      ["none", "Nothing"],
      ["default", "Discord's default"],
    ],
  ],
];
export class Person {
  name = "";
  avatar = undefined;
  bot = false;
}
export class Avatars {
  host = new hostLib.Host();
  people = Object.create(null);
  mentions = Object.create(null);
  asked = [];
  me = undefined;
  $forget_some() {
    if (h.len(this.mentions) >= KNOWN) {
      let drop = h.collect(h.clone(h.keys(this.mentions).take(Math.trunc(KNOWN / 4))));
      for (const item3 of h.items(drop)) {
        let id = item3;
        h.remove(this.mentions, id);
      }
    }

    if (h.len(this.people) >= KNOWN) {
      let drop = h.collect(h.clone(h.keys(this.people).take(Math.trunc(KNOWN / 4))));
      for (const item4 of h.items(drop)) {
        let id = item4;
        h.remove(this.people, id);
        h.remove(this.asked, `person:${id}`);
      }
    }
  }
  $learn_view(view) {
    let value5 = h.filter(h.map(h.as_str(view?.["id"]), textLib.person_id), (id) => textLib.is_snowflake(id));
    if (!(value5 != null)) {
      return false;
    }
    let id = value5;
    this.$forget_some();
    let id6 = id;
    let person = h.entry(this.people, id6).$or_insert_with(() => new Person());
    let before = h.clone(person);
    {
      let value7;
      let name;
      if (
        ((value7 = h.find_map(h.iter(["display_name", "name", "username"]), (key) =>
          h.filter(h.as_str(view[key]), (name) => !h.is_empty(name.trim())),
        )),
        value7 != null) &&
        ((name = value7), true)
      ) {
        person.name = name.trim();
      }
    }
    if (h.equal(view?.["bot"], true)) {
      person.bot = true;
    }

    {
      let value8;
      let avatar;
      if (
        ((value8 = h.and_then(h.as_str(view?.["avatar"]), small)), value8 != null) &&
        ((avatar = value8), true)
      ) {
        person.avatar = avatar;
      }
    }
    return !h.equal(person, before);
  }
  $learn_message(message, raw) {
    let ids = mentioned(raw);
    if (h.equal(h.get(this.mentions, message), ids)) {
      return false;
    }

    this.$forget_some();
    for (const item9 of h.items(ids)) {
      let id = item9;
      this.$want(id);
    }
    h.insert(this.mentions, message, ids);
    return true;
  }
  $want(id) {
    if (
      h.is_some_and(h.get(this.people, id), (person) => person.avatar != null) ||
      !h.insert(this.asked, `person:${id}`)
    ) {
      return;
    }

    this.$ask("people.get", { person: id }, `person:${id}`);
  }
  $ask(method, payload, tag) {
    let answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.$reply(tag, answer);
    }
  }
  $reply(tag, answer) {
    let value11 = answer;
    if (!h.has(value11, "ok")) {
      return false;
    }
    let value = value11.ok;
    if (h.equal(tag, "me")) {
      {
        let value12;
        let id;
        if (
          ((value12 = h.filter(h.as_str(value?.["id"]), (id) => textLib.is_snowflake(id))),
          value12 != null) &&
          ((id = value12), true)
        ) {
          this.me = id;
        }
      }
      return this.$learn_view(value);
    }

    if (h.starts_with(tag, "person:")) {
      return this.$learn_view(value);
    }

    return false;
  }
  $decorate(request) {
    try {
      if (request.own && !this.host.boolean("own_messages")) {
        return undefined;
      }

      if (!h.contains(request.body, "@")) {
        return undefined;
      }

      if (!h.contains_key(this.mentions, request.message) && !h.is_empty(request.body_raw)) {
        this.$learn_message(request.message, request.body_raw);
      }

      let ids = h.clone(h.requireValue(h.get(this.mentions, request.message)));
      let after = h.equal(this.host.string("position"), "after");
      let fallback = h.equal(this.host.string("fallback"), "default");
      let own = this.host.boolean("own");
      let bots = this.host.boolean("bots");
      let tooltip = this.host.boolean("tooltip");
      let pictures = [];
      for (const item13 of h.items(ids)) {
        let id = item13;
        if (h.equal(h.len(pictures), indexLib.Picture.MAX)) {
          break;
        }

        let person = h.clone(h.get(this.people, id)) ?? "";
        if ((!own && h.equal(this.me, h.as_str(id))) || (!bots && person.bot)) {
          continue;
        }

        let value14 = h.otherwise(h.clone(person.avatar), () =>
          fallback ? (() => default_avatar(id))() : undefined,
        );
        if (!(value14 != null)) {
          continue;
        }
        let src = value14;
        let picture = indexLib.Picture.at_mention(src, id).$round(true).$after(after);
        if (tooltip && !h.is_empty(person.name)) {
          picture = picture.$tip(uiLib.clip(person.name, 64));
        }

        pictures = h.append(pictures, picture);
      }
      return Object.assign(new indexLib.Decoration(), { pictures: pictures }).$into_answer();
    } catch (error) {
      return h.propagate(error);
    }
  }
  $page() {
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
    let avatar = h.collect(
      h.map(h.iter(SEGMENTED), (arg15) => {
        let key = arg15[0];
        let label = arg15[1];
        let description = arg15[2];
        let options = arg15[3];
        let words = h.collect(
          h.map(h.iter(options), (arg16) => {
            let words = arg16[1];
            return words;
          }),
        );
        let now = this.host.string(key);
        let chosen = (h.find(h.iter(options), (arg17) => {
          let value = arg17[0];
          return h.equal(value, now);
        }) ?? options[0])[1];
        return uiLib.row([uiLib.setting(label, description, uiLib.segmented(`seg.${key}`, words, chosen))]);
      }),
    );
    avatar = h.append(avatar, form(["tooltip"]));
    let rows = uiLib.group("The avatar", avatar);
    rows = h.extended(rows, uiLib.group("Whose mentions", [form(["own", "bots", "own_messages"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$page();
    this.$ask("account.me", {}, "me");
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let touched = answers.touched();
    let changed = touched;
    for (const item18 of h.items(answers.replies)) {
      let tag = item18[0];
      let answer = item18[1];
      changed |= this.$reply(tag, answer);
    }
    if (touched) {
      this.$page();
    }

    if (changed) {
      indexLib.redecorate();
    }
  }
  $input(_ctx, input) {
    let value19;
    let slot;
    let id;
    let value;
    if (
      ((value19 = input), value19?.kind === "widget") &&
      ((slot = value19.slot), true) &&
      ((id = value19.id), true) &&
      ((value = value19.value), true) &&
      h.equal(slot, "settings.page")
    ) {
      {
        let value20;
        let key;
        let options;
        let value22;
        let chosen;
        if (
          ((value20 = h.find(h.iter(SEGMENTED), (arg21) => {
            let key = arg21[0];
            return h.equal(h.strip_prefix(id, "seg."), key);
          })),
          value20 != null) &&
          ((key = value20[0]), true) &&
          ((options = value20[3]), true) &&
          ((value22 = h.find(h.iter(options), (arg23) => {
            let words = arg23[1];
            return h.equal(words, value);
          })),
          value22 != null) &&
          ((chosen = value22[0]), true)
        ) {
          this.host.set(key, chosen);
          indexLib.redecorate();
        }
      }
      this.$page();
    }
  }
  $event(_ctx, event) {
    {
      let value25;
      let message;
      if (
        (() => {
          const value24 = event;
          if (value24?.kind === "message_create" || value24?.kind === "message_update") {
            return true;
          } else {
            return false;
          }
        })() &&
        ((value25 = h.message(event)), value25 != null) &&
        ((message = value25), true)
      ) {
        {
          let value26;
          let author;
          if (((value26 = message.author), !h.failed(value26)) && ((author = value26), true)) {
            this.$learn_view(author);
          }
        }
        let raw27;
        if (h.is_empty(message.body_raw)) {
          raw27 = message.body;
        } else {
          raw27 = message.body_raw;
        }

        if (
          this.$learn_message(message.id, raw27) &&
          (() => {
            const value28 = event;
            if (value28?.kind === "message_update") {
              return true;
            } else {
              return false;
            }
          })()
        ) {
          indexLib.redecorate();
        }
      }
    }
    return undefined;
  }
}
const plugin = new Avatars();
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
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
