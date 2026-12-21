import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as peopleLib from "../../kit/people";
import * as serversLib from "./servers";
import * as settingsLib from "../../kit/settings";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export function ids(list) {
  return h.collect(
    h.map(
      h.filter(
        h.split(list, (c) => !h.is_ascii_digit(c)),
        (part) => textLib.is_snowflake(part),
      ),
      h.to_owned,
    ),
  );
}
export class Block {
  host = new hostLib.Host();
  users = peopleLib.Picker.default_();
  off = [];
  only = [];
  servers = new serversLib.Servers();
  static default_() {
    return Object.assign(new Block(), {
      host: new hostLib.Host(),
      users: peopleLib.Picker.named("blocked")
        .$fixed(false)
        .$labels(
          Object.assign(peopleLib.Labels.default_(), {
            list: "Users To Block",
            empty_except: "Nobody yet. Add someone here or from their menu's Hide this person.",
          }),
        ),
      off: [],
      only: [],
      servers: new serversLib.Servers(),
    });
  }
  $migrate() {
    try {
      settingsLib.migrate(this.host, "users", "blocked", (old) => {
        try {
          let people = h.collect(
            h.map(h.iter(ids(h.requireValue(h.as_str(old)))), (id) => ({ id: id, name: "" })),
          );
          return { allow: false, people: people };
        } catch (error) {
          return h.propagate(error);
        }
      });
      this.users.$load(this.host);
      {
        let menu = hostLib.get(this.host, "hidden");
        if (menu != null) {
          for (const item2 of h.items(h.keys(menu))) {
            let id = item2;
            this.users.$add_from_menu(this.host, id, "");
          }
          hostLib.remove(this.host, "hidden");
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $hidden(person) {
    let value3 = textLib.discord_id(person);
    if (!(value3 != null)) {
      return false;
    }
    let id = value3;
    return this.users.$listed(id);
  }
  $here(room) {
    const value4 = textLib.room_parts(room);
    if (value4 != null && value4[0] === "@me") {
      return this.host.boolean("dms");
    } else if (value4 != null) {
      let server = value4[0];
      return (
        !h.any(h.iter(this.off), (id) => h.equal(id, server)) &&
        (h.is_empty(this.only) || h.any(h.iter(this.only), (id) => h.equal(id, server)))
      );
    } else if (value4 == null) {
      return true;
    }
  }
  $read_lists() {
    this.off = ids(this.host.string("servers_off"));
    this.only = ids(this.host.string("servers_only"));
  }
  $page() {
    let rows = this.users.$rows("Their messages are hidden, on this screen only.");
    rows = h.extended(
      rows,
      this.servers.$rows(
        "off",
        "Guild Black List",
        "Guilds to disable functionality in.",
        "None yet.",
        this.off,
      ),
    );
    rows = h.extended(
      rows,
      this.servers.$rows(
        "only",
        "Guild White List",
        "Guilds to enable functionality in. Empty works in every server.",
        "None yet, so it works in every server.",
        this.only,
      ),
    );
    rows = h.append(rows, uiLib.row([uiLib.settings_form(["dms"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $decorate(request) {
    if (request.own || !this.$hidden(request.author) || !this.$here(request.room)) {
      return undefined;
    }

    return Object.assign(new indexLib.Decoration(), { hide: true }).$into_answer();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$migrate();
    this.$read_lists();
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let redraw = false;
    for (const item5 of h.items(answers.replies)) {
      let tag = item5[0];
      let answer = item5[1];
      redraw |= this.users.$answered(tag, answer);
      if (h.equal(tag, serversLib.SERVERS_TAG) && this.servers.$servers_answered(answer)) {
        redraw = true;
      }
    }
    if (answers.touched()) {
      this.$read_lists();
      indexLib.redecorate();
      redraw = true;
    }

    if (redraw) {
      this.$page();
    }
  }
  $input(_ctx, input) {
    const value6 = input;
    if (
      value6?.kind === "widget" &&
      (() => {
        let slot = value6.slot;
        let id = value6.id;
        let value = value6.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value6.slot;
      let id = value6.id;
      let value = value6.value;

      if (h.equal(id, "#opened")) {
        this.users.$refresh(this.host);
        this.servers.$refresh(this.host);
        return this.$page();
      }

      if (this.users.$input(this.host, id, value)) {
        indexLib.redecorate();
        return this.$page();
      }

      if (this.users.$take_redraw()) {
        return this.$page();
      }

      for (const item7 of h.items([
        ["off", "servers_off"],
        ["only", "servers_only"],
      ])) {
        let list = item7[0];
        let key = item7[1];
        let taken8;
        if (h.equal(list, "off")) {
          taken8 = h.clone(this.off);
        } else {
          taken8 = h.clone(this.only);
        }

        {
          let changed = this.servers.$input(list, id, value, taken8);
          if (changed != null) {
            serversLib.store(this.host, key, changed);
            if (h.equal(list, "off")) {
              this.off = changed;
            } else {
              this.only = changed;
            }

            indexLib.redecorate();
            return this.$page();
          }
        }
      }
      if (this.servers.$take_redraw()) {
        this.$page();
      }
    } else if (value6?.kind === "menu") {
      let action = value6.action;
      let target = value6.target;
      {
        let value10 = h.map(textLib.discord_id(target), h.to_owned);
        if (!(value10 != null)) {
          return;
        }
        let id = value10;
        let hide11;
        {
          const value12 = h.as_str(action);
          if (value12 === "toggle") {
            hide11 = !this.users.people.$listed(id);
          } else if (value12 === "hide") {
            hide11 = true;
          } else if (value12 === "show") {
            hide11 = false;
          } else {
            return;
          }
        }
        let known = (people) =>
          h.map(
            h.find(h.iter(people.people), (person) => h.equal(person.id, id) && !h.is_empty(person.name)),
            (person) => h.clone(person.name),
          );
        let before = known(this.users.people);
        let changed13;
        if (hide11) {
          changed13 = this.users.$add_from_menu(this.host, id, "");
        } else {
          changed13 = this.users.$remove(this.host, id);
        }

        if (changed13 && h.equal(action, "toggle")) {
          let name = h.otherwise(known(this.users.people) ?? before, () => `User ${id}`);
          uiLib.toast(
            (() => {
              if (hide11) {
                return `${name} is hidden now`;
              } else {
                return `${name} shows again`;
              }
            })(),
          );
        }

        if (changed13) {
          indexLib.redecorate();
          this.$page();
        }
      }
    } else {
    }
  }
  $command(_ctx, _command) {
    let people = this.users.people.people;
    if (h.is_empty(people)) {
      return { notice: { text: "Nobody is hidden" } };
    }

    let names = h.collect(
      h.map(h.iter(people), (person) => {
        if (h.is_empty(person.name)) {
          return h.clone(person.id);
        } else {
          return h.clone(person.name);
        }
      }),
    );
    return { notice: { text: `Hidden: ${names.join(", ")}` } };
  }
}
const plugin = Block.default_();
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
  command(command) {
    return plugin.$command({}, command);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
