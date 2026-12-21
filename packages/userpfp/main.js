import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as peopleLib from "../../kit/people";
import * as settingsLib from "../../kit/settings";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const DATABASE = "https://userpfp.github.io/UserPFP/source/data.json";
export const IMAGES = "https://raw.githubusercontent.com/UserPFP/img/main/Avatars/";
export const SERVER = "https://discord.gg/userpfp-1129784704267210844";
export const SUPPORT = "https://ko-fi.com/coolesding";
export function pack(id, url) {
  try {
    let usual = h.and_then(
      h.and_then(h.strip_prefix(url, IMAGES), (rest) => h.split_once(rest, "/")),
      (arg1) => {
        try {
          let first = arg1[0];
          let rest = arg1[1];
          let name = h.requireValue(h.strip_prefix(h.requireValue(h.strip_prefix(rest, id)), "."));
          return h.starts_with(id, first) &&
            !h.is_empty(name) &&
            !h.contains(name, "/") &&
            !h.contains(name, "?")
            ? (() => name)()
            : undefined;
        } catch (error) {
          return h.propagate(error);
        }
      },
    );
    return h.otherwise(usual, () => url);
  } catch (error) {
    return h.propagate(error);
  }
}
export function unpack(id, packed) {
  if (h.starts_with(packed, "https://")) {
    return packed;
  } else {
    return `${IMAGES}${id.slice(0, 1)}/${id}.${packed}`;
  }
}
export function read_database(body) {
  try {
    let value = h.requireValue(h.ok(h.json_from_slice(body)));
    let avatars = h.requireValue(h.as_object(value?.["avatars"]));
    return h.dictionary(
      h.map(
        h.filter(h.iter(avatars), (arg3) => {
          let id = arg3[0];
          let url = arg3[1];
          return (
            textLib.is_snowflake(id) && h.is_some_and(h.as_str(url), (u) => h.starts_with(u, "https://"))
          );
        }),
        (arg2) => {
          let id = arg2[0];
          let url = arg2[1];
          return [h.clone(id), pack(id, h.as_str(url) ?? "")];
        },
      ),
    );
  } catch (error) {
    return h.propagate(error);
  }
}
export function default_avatar(person) {
  let id = h.parse(person) ?? 0;
  return `https://cdn.discordapp.com/embed/avatars/${Math.floor(id / 4194304) % 6}.png`;
}
export class Pfp {
  host = new hostLib.Host();
  db = undefined;
  fetching = false;
  editing = undefined;
  original = "";
  who = "";
  avatars = peopleLib.Picker.default_();
  static default_() {
    return Object.assign(new Pfp(), {
      host: new hostLib.Host(),
      db: undefined,
      fetching: false,
      editing: undefined,
      original: "",
      who: "",
      avatars: peopleLib.Picker.named("avatars")
        .$labels(
          Object.assign(peopleLib.Labels.default_(), {
            list: "Avatars of your own",
            add: "Set an avatar for",
            empty_except: "Nobody yet. Pick someone below, or choose Set avatar in a person's menu.",
          }),
        )
        .$fixed(false),
    });
  }
  $db() {
    if (this.db == null) {
      this.db = hostLib.get(this.host, "db") ?? Object.create(null);
    }

    return this.db;
  }
  $mine(id) {
    let local = hostLib.get(this.host, "local") ?? Object.create(null);
    {
      let value4;
      let url;
      if (
        ((value4 = h.filter(h.get(local, id), (url) => h.starts_with(url, "https://"))), value4 != null) &&
        ((url = value4), true)
      ) {
        return h.clone(url);
      }
    }
    return h.filter(
      h.map(
        h.find(h.iter(hostLib.rows(this.host, "mine")), (row) =>
          h.equal(textLib.discord_id(hostLib.field(row, "person")), id),
        ),
        (row) => hostLib.field(row, "url"),
      ),
      (url) => h.starts_with(url, "https://"),
    );
  }
  $maybe_fetch() {
    if (this.fetching || !this.host.boolean("database")) {
      return;
    }

    let at = hostLib.get(this.host, "db_at") ?? 0;
    let now = hostLib.now_ms();
    let every = h.integer(Math.max(hostLib.integer(this.host, "hours"), 1)) * 3_600_000;
    if (h.equal(now, 0) || (!h.equal(at, 0) && h.saturating_sub(now, at) < every)) {
      return;
    }

    this.fetching = true;
    let chosen = this.host.string("database_url");
    let url5;
    if (h.starts_with(chosen.trim(), "https://")) {
      url5 = chosen.trim();
    } else {
      url5 = DATABASE;
    }

    let request = h.http_HttpRequest_get(url5);
    {
      let answer = this.host.ask("http.fetch", request, "db");
      if (answer != null) {
        this.$arrived(answer);
      }
    }
  }
  $arrived(answer) {
    this.fetching = false;
    let value7 = answer;
    if (!h.has(value7, "ok")) {
      return;
    }
    let value = value7.ok;
    let value8 = value;
    if (!!h.failed(value8)) {
      return;
    }
    let response = value8;
    if (!h.equal(response.status, 200)) {
      h.log_warn(`UserPFP: the database answered ${response.status}`);
      return;
    }

    let body9;
    {
      const value10 = h.http_body(response);
      if (value10 != null) {
        let body = value10;
        body9 = body;
      } else if (value10 == null) {
        const value11 = h.http_body(response);
        if (!h.failed(value11)) {
          let body = value11;
          body9 = body;
        } else if (h.failed(value11)) {
          let error = value11.failure;

          h.log_warn(`UserPFP: ${error}`);
          return;
        }
      }
    }
    let value12 = read_database(body9);
    if (!(value12 != null)) {
      h.log_warn("UserPFP: the database made no sense");
      return;
    }
    let db = value12;
    hostLib.put(this.host, "db", db);
    hostLib.put(this.host, "db_at", hostLib.now_ms());
    this.db = db;
    indexLib.refresh_identity(undefined);
  }
  $draw_dialog() {
    let value13 = this.editing;
    if (!(value13 != null)) {
      return;
    }
    let id = value13[0];
    let url = value13[1];
    let set = h.contains_key(hostLib.get(this.host, "local") ?? Object.create(null), id);
    let cdn = (src) =>
      h.any(h.iter(["https://cdn.discordapp.com/", "https://media.discordapp.net/"]), (cdn) =>
        h.starts_with(src, cdn),
      );
    let local = this.$mine(id) ?? "";
    let local14;
    if (cdn(local)) {
      local14 = local;
    } else {
      if (h.is_empty(local)) {
        local14 = h.clone(this.original);
      } else {
        local14 = "";
      }
    }

    let original15;
    if (h.is_empty(this.original)) {
      original15 = default_avatar(id);
    } else {
      original15 = h.clone(this.original);
    }

    let local16;
    if (h.is_empty(local14) && this.$mine(id) == null) {
      local16 = h.clone(original15);
    } else {
      local16 = local14;
    }

    let who17;
    if (h.is_empty(this.who)) {
      who17 = h.as_str(id);
    } else {
      who17 = h.as_str(this.who);
    }

    let preview = (src, ringed) => ({
      kind: "tile",
      src: src,
      text: who17,
      round: true,
      width: 96,
      height: 80,
      selected: ringed,
    });
    let pair = uiLib.row([preview(original15, false), uiLib.heading("→"), preview(local16, true)]);
    pair["center"] = true;
    let labels = uiLib.row([uiLib.caption("ORIGINAL"), uiLib.caption("→"), uiLib.caption("LOCAL")]);
    labels["center"] = true;
    let rows = [uiLib.row([uiLib.title("Custom Avatar")]), pair, labels];
    rows = h.append(rows, uiLib.row([uiLib.caption("Enter PNG/GIF URL")]));
    rows = h.append(rows, uiLib.row([uiLib.input("url", "https://example.com/image.png", url)]));
    let buttons = [];
    if (set) {
      buttons = h.append(buttons, uiLib.danger("delete", "Delete"));
    }

    buttons = h.append(buttons, uiLib.primary("save", "Save"));
    rows = h.append(rows, uiLib.end_buttons(buttons));
    uiLib.dialog(uiLib.tree(rows));
  }
  $person_answered(answer) {
    let value18;
    let person;
    if (((value18 = answer), h.has(value18, "ok")) && ((person = value18.ok), true)) {
      this.who = h.otherwise(h.as_str(person?.["display_name"]), () => h.as_str(person?.["name"])) ?? "";
      this.original =
        h.filter(h.as_str(person?.["avatar"]), (avatar) => h.starts_with(avatar, "https://")) ?? "";
    }
  }
  $draw_page() {
    let rows = [
      uiLib.row([uiLib.muted("Using the set avatar feature is local only meaning only you see it change.")]),
      uiLib.end_buttons([
        uiLib.link_button("join", "Join UserPFP server"),
        uiLib.secondary("support", "Support UserPFP here"),
      ]),
    ];
    rows = h.extended(
      rows,
      uiLib.group("Database", [uiLib.row([uiLib.settings_form(["database", "hours", "own"])])]),
    );
    rows = h.extended(
      rows,
      this.avatars.$rows(
        "Used before the database. Pick a person to give them an avatar; Remove takes it away.",
      ),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $settle_avatars() {
    settingsLib.migrate(this.host, "mine", "mine_rows", h.to_owned);
    let local = hostLib.get(this.host, "local") ?? Object.create(null);
    let changed = false;
    {
      let value19;
      let rows;
      if (
        ((value19 = hostLib.get(this.host, "mine_rows")), value19 != null && Array.isArray(value19)) &&
        ((rows = value19), true)
      ) {
        for (const item20 of h.items(rows)) {
          let row = item20;
          let person = h.as_str(row?.["person"]) ?? "";
          let url = (h.as_str(row?.["url"]) ?? "").trim();
          {
            let value21;
            let id;
            if (
              ((value21 = textLib.discord_id(person.trim())), value21 != null) &&
              ((id = value21), true) &&
              h.starts_with(url, "https://")
            ) {
              h.entry(local, id).$or_insert_with(() => url);
            }
          }
        }
        hostLib.put(this.host, "local", local);
        hostLib.put(this.host, "mine_rows", null);
        changed = true;
      }
    }
    let before = h.len(this.avatars.people.people);
    h.retain(this.avatars.people.people, (person) => h.contains_key(local, person.id));
    for (const item22 of h.items(h.keys(local))) {
      let id = item22;
      if (!this.avatars.$listed(id)) {
        this.avatars.people.people = h.append(
          this.avatars.people.people,
          Object.assign(new peopleLib.Person(), { id: h.clone(id), name: `User ${id}` }),
        );
        changed = true;
      }
    }
    if (changed || !h.equal(before, h.len(this.avatars.people.people))) {
      let list = h.clone(this.avatars.people);
      hostLib.put(this.host, "avatars", list);
    }
  }
  $edit(id) {
    this.original = h.clear(this.original);
    this.who = h.clear(this.who);
    {
      let answer = this.host.ask("people.get", { person: id }, "person");
      if (answer != null) {
        this.$person_answered(answer);
      }
    }
    let local = hostLib.get(this.host, "local") ?? Object.create(null);
    let url = h.clone(h.get(local, id)) ?? "";
    this.editing = [id, url];
    this.$draw_dialog();
  }
  $identity(request) {
    try {
      let id = h.requireValue(textLib.discord_id(request.person));
      {
        let url = this.$mine(id);
        if (url != null) {
          return { avatar: url };
        }
      }
      if (!this.host.boolean("database") || (request.own && !this.host.boolean("own"))) {
        return undefined;
      }

      this.$maybe_fetch();
      let packed = h.clone(h.requireValue(h.get(this.$db(), id)));
      return { avatar: unpack(id, packed) };
    } catch (error) {
      return h.propagate(error);
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$db();
    this.avatars.$load(this.host);
    this.$settle_avatars();
    this.$draw_page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      indexLib.refresh_identity(undefined);
    }

    for (const item25 of h.items(answers.replies)) {
      let tag = item25[0];
      let answer = item25[1];
      if (h.equal(tag, "db")) {
        this.$arrived(answer);
      } else {
        if (this.avatars.$answered(tag, answer)) {
          this.$draw_page();
        } else {
          if (h.equal(tag, "person") && this.editing != null) {
            this.$person_answered(answer);
            this.$draw_dialog();
          }
        }
      }
    }
  }
  $input(_ctx, input) {
    const value26 = input;
    if (
      value26?.kind === "menu" &&
      (() => {
        let action = value26.action;
        let target = value26.target;
        return h.equal(action, "set");
      })()
    ) {
      let action = value26.action;
      let target = value26.target;
      {
        let id = textLib.discord_id(target) ?? target;
        this.$edit(id);
      }
    } else if (
      value26?.kind === "widget" &&
      (() => {
        let slot = value26.slot;
        let id = value26.id;
        let value = value26.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value26.slot;
      let id = value26.id;
      let value = value26.value;
      {
        const value27 = h.as_str(id);
        if (value27 === "#opened") {
          this.avatars.$refresh(this.host);
          this.$draw_page();
        } else if (value27 === "join" || value27 === "support") {
          let url28;
          if (h.equal(id, "join")) {
            url28 = SERVER;
          } else {
            url28 = SUPPORT;
          }

          this.host.ask("open.url", { url: url28 }, "open");
        } else {
          let before = h.collect(h.map(h.iter(this.avatars.people.people), (person) => h.clone(person.id)));
          if (this.avatars.$input(this.host, id, value)) {
            let now = h.collect(h.map(h.iter(this.avatars.people.people), (person) => h.clone(person.id)));
            {
              let value29;
              let added;
              if (
                ((value29 = h.clone(h.find(h.iter(now), (id30) => !h.contains(before, id30)))),
                value29 != null) &&
                ((added = value29), true)
              ) {
                this.avatars.$remove(this.host, added);
                this.$edit(added);
              } else {
                let local = hostLib.get(this.host, "local") ?? Object.create(null);
                h.retain(local, (person, arg31) => h.contains(now, person));
                hostLib.put(this.host, "local", local);
                indexLib.refresh_identity(undefined);
              }
            }
            this.$draw_page();
          } else {
            if (this.avatars.$take_redraw()) {
              this.$draw_page();
            }
          }
        }
      }
    } else if (
      value26?.kind === "widget" &&
      (() => {
        let slot = value26.slot;
        let id = value26.id;
        let value = value26.value;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value26.slot;
      let id = value26.id;
      let value = value26.value;
      {
        let value32 = this.editing;
        if (!(value32 != null)) {
          return;
        }
        let person = value32[0];
        let url = value32[1];
        {
          const value33 = h.as_str(id);
          if (value33 === "url") {
            value32[1] = value.trim();
          } else if (value33 === "save" || value33 === "delete") {
            let person34 = h.clone(person);
            let url35 = h.clone(url);
            let local = hostLib.get(this.host, "local") ?? Object.create(null);
            if (h.equal(id, "save") && !h.is_empty(url35)) {
              if (!h.starts_with(url35, "https://")) {
                uiLib.toast("Couldn't save: the address must start with https://");
                return;
              }

              h.insert(local, h.clone(person34), url35);
              this.avatars.$add_from_menu(this.host, person34, "");
            } else {
              h.remove(local, person34);
              this.avatars.$remove(this.host, person34);
            }

            hostLib.put(this.host, "local", local);
            this.editing = undefined;
            uiLib.clear_slot("dialog");
            indexLib.refresh_identity(undefined);
            this.$draw_page();
          } else {
          }
        }
      }
    } else if (
      value26?.kind === "dismissed" &&
      (() => {
        let slot = value26.slot;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value26.slot;
      this.editing = undefined;
    } else {
    }
  }
}
const plugin = Pfp.default_();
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
