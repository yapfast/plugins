import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as peopleLib from "../../kit/people";
import * as settingsLib from "../../kit/settings";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const SECTIONS = [
  ["Who", ["friends_anywhere", "everyone"]],
  ["Statuses", ["online", "idle", "dnd", "offline"]],
  ["Notification", ["how", "words", "show_timestamp", "quiet", "toast_seconds"]],
  ["Message per status", ["words_online", "words_idle", "words_dnd", "words_offline"]],
];
export function words_for(template, user, status) {
  let words = template;
  for (const item1 of h.items([
    ["$user", user],
    ["$status", status],
  ])) {
    let name = item1[0];
    let value = item1[1];
    for (const item2 of h.items([`'${name}'`, `'${name}`, `${name}'`])) {
      let quoted = item2;
      words = h.replace(words, quoted, name);
    }
    words = h.replace(words, name, value);
  }
  return textLib.fill(words, [
    ["user", user],
    ["status", status],
  ]);
}
export function clock(at, offset_minutes) {
  return `[${time_of_day(at, offset_minutes)}]`;
}
export function time_of_day(at, offset_minutes) {
  let seconds = h.integer(Math.trunc(at / 1000)) + offset_minutes * 60;
  let day = h.rem_euclid(seconds, 86_400);
  return `${h.format(Math.trunc(day / 3600), "02")}:${h.format(Math.trunc((day % 3600) / 60), "02")}:${h.format(day % 60, "02")}`;
}
export function status_words(status) {
  const value3 = status;
  if (value3 === "online") {
    return "online";
  } else if (value3 === "idle") {
    return "idle";
  } else if (value3 === "dnd") {
    return "do not disturb";
  } else if (value3 === "offline") {
    return "offline";
  } else {
    let other = value3;
    return other;
  }
}
export class Friends {
  host = new hostLib.Host();
  people = peopleLib.Picker.default_();
  names = Object.create(null);
  avatars = Object.create(null);
  last = Object.create(null);
  recent = [];
  offset = 0;
  static default_() {
    return Object.assign(new Friends(), {
      host: new hostLib.Host(),
      people: peopleLib.Picker.named("observed")
        .$fixed(true)
        .$labels(
          Object.assign(peopleLib.Labels.default_(), {
            list: "People",
            empty_only: "Nobody yet. Add someone here or from their menu's Notify me of their status.",
          }),
        ),
      names: Object.create(null),
      avatars: Object.create(null),
      last: Object.create(null),
      recent: [],
      offset: 0,
    });
  }
  $remember_avatar(person, value) {
    let value4;
    let avatar;
    if (
      ((value4 = h.filter(h.as_str(value?.["avatar"]), (avatar) => h.starts_with(avatar, "https://"))),
      value4 != null) &&
      ((avatar = value4), true)
    ) {
      if (h.len(this.avatars) > 400) {
        this.avatars = h.clear(this.avatars);
      }

      h.insert(this.avatars, person, avatar);
    }
  }
  $listed() {
    return h.dictionary(
      h.map(h.iter(this.people.people.people), (person) => [h.clone(person.id), h.clone(person.name)]),
    );
  }
  $migrate() {
    try {
      settingsLib.migrate(this.host, "people", "observed", (old) => {
        try {
          let rows = h.requireValue(h.as_array(old));
          let people = h.collect(
            h.map(
              h.filter(
                h.filter_map(h.iter(rows), (row) => h.as_object(row)),
                (row) => hostLib.flag(row, "on", true) && !h.is_empty(hostLib.field(row, "id")),
              ),
              (row) => ({ id: hostLib.field(row, "id"), name: hostLib.field(row, "name") }),
            ),
          );
          return { allow: true, people: people };
        } catch (error) {
          return h.propagate(error);
        }
      });
      this.people.$load(this.host);
      {
        let value5;
        let picked;
        if (((value5 = hostLib.get(this.host, "picked")), value5 != null) && ((picked = value5), true)) {
          for (const item6 of h.items(picked)) {
            let id = item6[0];
            let name = item6[1];
            this.people.$add_from_menu(this.host, id, name);
          }
          hostLib.remove(this.host, "picked");
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $page() {
    let rows = this.people.$rows("Whose status changes you're told about.");
    rows = h.extended(rows, formLib.sections(SECTIONS));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $tell(person, status, at) {
    let name = h.otherwise(
      h.otherwise(h.clone(h.filter(h.get(this.$listed(), person), (name) => !h.is_empty(name))), () =>
        h.clone(h.get(this.names, person)),
      ),
      () => `User ${person}`,
    );
    let own = this.host.string(`words_${status}`);
    let template7;
    if (h.is_empty(own.trim())) {
      template7 = this.host.string("words");
    } else {
      template7 = own;
    }

    let bare = words_for(template7, name, status_words(status));
    let stamped = this.host.boolean("show_timestamp");
    let words8;
    if (stamped) {
      words8 = `${clock(at, this.offset)} ${bare}`;
    } else {
      words8 = h.clone(bare);
    }

    let how = this.host.string("how");
    if (!h.equal(how, "toast")) {
      hostLib.post("notify.send", { text: words8 });
    }

    if (!h.equal(how, "notify")) {
      let avatar = h.clone(h.get(this.avatars, person)) ?? "";
      let seconds = h.integer(h.clamp(hostLib.integer(this.host, "toast_seconds"), 1, 60));
      let toast = uiLib.Toast.new_(bare).$timeout_ms(seconds * 1000);
      if (stamped) {
        toast = toast.$from(time_of_day(at, this.offset));
      }

      if (h.is_empty(avatar)) {
        toast = toast.$person(person);
      } else {
        toast = toast.$avatar(avatar);
      }

      toast.$show();
    }

    this.recent = h.append(this.recent, [at, person, bare]);
    if (h.len(this.recent) > 20) {
      h.remove(this.recent, 0);
    }

    h.insert(this.last, person, at);
  }
  $ask(method, payload, tag) {
    let answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.$reply(tag, answer);
    }
  }
  $reply(tag, answer) {
    if (h.equal(tag, "locale")) {
      {
        let value10;
        let value;
        if (((value10 = answer), h.has(value10, "ok")) && ((value = value10.ok), true)) {
          this.offset = h.as_i64(value?.["utc_offset_minutes"]) ?? 0;
        }
      }
      return;
    }

    let value11 = h.strip_prefix(tag, "name:");
    if (!(value11 != null)) {
      return;
    }
    let rest = value11;
    let value12 = h.split_once(rest, "|") ?? [rest, "online|0"];
    let person = value12[0];
    let status_at = value12[1];
    let value13 = h.split_once(status_at, "|") ?? [status_at, "0"];
    let status = value13[0];
    let at = value13[1];
    {
      let value14;
      let value;
      if (((value14 = answer), h.has(value14, "ok")) && ((value = value14.ok), true)) {
        this.$remember_avatar(person, value);
        {
          let value15;
          let name;
          if (
            ((value15 = h.as_str(value?.["display_name"]) ?? h.as_str(value?.["name"])), value15 != null) &&
            ((name = value15), true)
          ) {
            h.insert(this.names, person, name);
          }
        }
      }
    }
    this.$tell(person, status, h.parse(at) ?? 0);
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$migrate();
    this.$page();
    this.$ask("app.locale", {}, "locale");
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let redraw = false;
    for (const item16 of h.items(answers.replies)) {
      let tag = item16[0];
      let answer = item16[1];
      if (this.people.$answered(tag, answer)) {
        redraw = true;
      } else {
        this.$reply(tag, answer);
      }
    }
    if (redraw) {
      this.$page();
    }
  }
  $event(_ctx, event) {
    if (!h.equal(h.to_string(event.kind), "presence")) {
      return undefined;
    }

    let payload = event.payload;
    let value17 = [h.as_str(payload?.["person"]), h.as_str(payload?.["presence"])];
    if (!(value17[0] != null && value17[1] != null)) {
      return undefined;
    }
    let person = value17[0];
    let status = value17[1];
    {
      let value18;
      let name;
      if (
        ((value18 = h.filter(h.as_str(payload?.["name"]), (name) => !h.is_empty(name))), value18 != null) &&
        ((name = value18), true)
      ) {
        h.insert(this.names, person, name);
      }
    }
    this.$remember_avatar(person, payload);
    let name = h.clone(h.get(this.names, person)) ?? "";
    if (!h.is_empty(name)) {
      let avatar = h.clone(h.get(this.avatars, person)) ?? "";
      this.people.$seen(person, name, avatar);
    }

    if (h.equal(payload?.["friend"], true) && !this.host.boolean("friends_anywhere") && event.room == null) {
      return undefined;
    }

    let listed = this.$listed();
    if (!this.host.boolean("everyone") && !h.contains_key(listed, person)) {
      return undefined;
    }

    if (!this.host.boolean(status)) {
      return undefined;
    }

    let quiet = h.integer(Math.max(hostLib.integer(this.host, "quiet"), 0)) * 1000;
    if (h.is_some_and(h.get(this.last, person), (last) => h.saturating_sub(event.at, last) < quiet)) {
      return undefined;
    }

    let named =
      h.is_some_and(h.get(listed, person), (name19) => !h.is_empty(name19)) ||
      h.contains_key(this.names, person);
    if (named) {
      this.$tell(person, status, event.at);
    } else {
      let tag = `name:${person}|${status}|${event.at}`;
      this.$ask("people.get", { person: person }, tag);
    }

    return undefined;
  }
  $input(_ctx, input) {
    const value20 = input;
    if (
      value20?.kind === "menu" &&
      (() => {
        let action = value20.action;
        let target = value20.target;
        return h.equal(action, "watch");
      })()
    ) {
      let action = value20.action;
      let target = value20.target;

      if (this.people.$remove(this.host, target)) {
        uiLib.toast("You won't be told about their status any more");
      } else {
        let name = h.clone(h.get(this.names, target)) ?? "";
        this.people.$add_from_menu(this.host, target, name);
        uiLib.toast("You'll be told when their status changes");
      }

      this.$page();
    } else if (
      value20?.kind === "widget" &&
      (() => {
        let slot = value20.slot;
        let id = value20.id;
        let value = value20.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value20.slot;
      let id = value20.id;
      let value = value20.value;

      if (h.equal(id, "#opened")) {
        this.people.$refresh(this.host);
        this.$page();
      } else {
        if (this.people.$input(this.host, id, value) || this.people.$take_redraw()) {
          this.$page();
        }
      }
    } else {
    }
  }
  $command(_ctx, _command) {
    let rows = [uiLib.row([uiLib.title("Status timelog")])];
    if (h.is_empty(this.recent)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.empty_state("users", "Nothing yet", "Status changes you're told about are listed here."),
        ]),
      );
    } else {
      rows = h.extended(
        rows,
        h.map(h.rev(h.iter(this.recent)), (arg21) => {
          let at = arg21[0];
          let person = arg21[1];
          let words = arg21[2];
          let avatar = h.map(h.get(this.avatars, person), h.as_str) ?? "";
          let row = uiLib.list_row(avatar, words, time_of_day(at, this.offset), true, []);
          row["width"] = 32;
          return uiLib.row([row]);
        }),
      );
    }

    let listed = this.$listed();
    if (!h.is_empty(listed)) {
      rows = h.append(rows, uiLib.row([uiLib.divider()]));
      let people = h.map(h.iter(listed), (arg22) => {
        let id = arg22[0];
        let name = arg22[1];
        let name23;
        if (h.is_empty(name)) {
          name23 = h.clone(h.get(this.names, id)) ?? "";
        } else {
          name23 = h.clone(name);
        }

        let avatar = h.map(h.get(this.avatars, id), h.as_str) ?? "";
        let name24;
        if (h.is_empty(name23)) {
          name24 = `User ${id}`;
        } else {
          name24 = name23;
        }

        let row = uiLib.list_row(avatar, name24, "", true, []);
        row["width"] = 32;
        return uiLib.row([row]);
      });
      rows = h.extended(rows, uiLib.group(`Observed · ${h.len(listed)}`, people));
    }

    uiLib.dialog(uiLib.tree(rows));
    return "none";
  }
}
const plugin = Friends.default_();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  command(command) {
    return plugin.$command({}, command);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
