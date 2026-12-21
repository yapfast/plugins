import * as hostLib from "../../kit/host";
import * as h from "../../kit/helpers";
import * as settingsLib from "../../kit/settings";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const MOST = 100;
export const OPTIONS = 64;
export function plain(id) {
  return textLib.discord_id(id) ?? id;
}
export function from_rows(rows) {
  try {
    let named = (text) =>
      h.collect(
        h.map(h.iter(settingsLib.ids_in(text)), (id) =>
          Object.assign(new Named(), { name: h.clone(id), id: id }),
        ),
      );
    let entries = h.collect(
      h.map(h.iter(h.requireValue(h.as_array(rows))), (row) =>
        Object.assign(new Entry(), {
          find: h.as_str(row?.["find"]) ?? "",
          ignore_case: h.equal(row?.["ignore_case"], true),
          ignore_bots: !h.equal(row?.["bots"], false),
          whitelist: named(h.as_str(row?.["only_in"]) ?? ""),
          blacklist: named(h.as_str(row?.["never_in"]) ?? ""),
          whitelist_first: h.equal(row?.["priority"], "whitelist"),
        }),
      ),
    );
    return entries;
  } catch (error) {
    return h.propagate(error);
  }
}
export const TAGS = ["kn.me", "kn.friends", "kn.members", "kn.rooms", "kn.servers"];
export class Named {
  toJSON() {
    const result = { ...this };
    if (h.is_empty(this.kind)) delete result.kind;
    if (h.is_empty(this.icon)) delete result.icon;
    return result;
  }
  id = "";
  name = "";
  kind = "";
  icon = "";
}
export class Entry {
  find = "";
  ignore_case = false;
  ignore_bots = false;
  whitelist = [];
  blacklist = [];
  whitelist_first = false;
  static default_() {
    return Object.assign(new Entry(), {
      find: "",
      ignore_case: false,
      ignore_bots: true,
      whitelist: [],
      blacklist: [],
      whitelist_first: false,
    });
  }
}
export class Editor {
  entries = [];
  open = undefined;
  people = [];
  rooms = [];
  servers = [];
  candidates = [];
  finding = Object.create(null);
  choosing = Object.create(null);
  $load(host) {
    this.entries = hostLib.get(host, "entries") ?? [];
  }
  $save(host) {
    hostLib.put(host, "entries", this.entries);
  }
  $refresh(host) {
    let calls = [
      ["account.me", {}, TAGS[0]],
      ["people.friends", {}, TAGS[1]],
      ["people.members", {}, TAGS[2]],
      ["rooms.list", { limit: 400 }, TAGS[3]],
      ["servers.list", {}, TAGS[4]],
    ];
    for (const item1 of h.items(calls)) {
      let call = item1[0];
      let payload = item1[1];
      let tag = item1[2];
      {
        let answer = host.ask(call, payload, tag);
        if (answer != null) {
          this.$take(tag, answer);
        }
      }
    }
    this.$build();
  }
  $answered(tag, answer) {
    if (!h.contains(TAGS, tag)) {
      return false;
    }

    this.$take(tag, answer);
    this.$build();
    return true;
  }
  $take(tag, answer) {
    try {
      let value3 = answer;
      if (!h.has(value3, "ok")) {
        return;
      }
      let value = value3.ok;
      let person = (item) => {
        try {
          let id = plain(h.requireValue(h.as_str(item?.["id"])));
          let name = h.as_str(item?.["display_name"]) ?? h.as_str(item?.["name"]) ?? id;
          let icon = h.filter(h.as_str(item?.["avatar"]), (a) => h.starts_with(a, "https://")) ?? "";
          return Object.assign(new Named(), { id: id, name: name, kind: "person", icon: icon });
        } catch (error) {
          return h.propagate(error);
        }
      };
      {
        const value4 = tag;
        if (value4 === "kn.me") {
          let me = person(value);
          if (me != null) {
            this.$seen_person(me);
          }
        } else if (value4 === "kn.friends" || value4 === "kn.members") {
          let items =
            h.otherwise(h.clone(h.as_array(value)), () => h.clone(h.as_array(value?.["members"]))) ?? [];
          for (const item6 of h.items(items)) {
            let item = item6;
            {
              let value7;
              let found;
              if (
                ((value7 = h.otherwise(person(item), () => person(item?.["person"]))), value7 != null) &&
                ((found = value7), true)
              ) {
                this.$seen_person(found);
              }
            }
          }
        } else if (value4 === "kn.rooms") {
          this.rooms = h.clone(h.as_array(value)) ?? [];
        } else if (value4 === "kn.servers") {
          this.servers = h.collect(
            h.filter_map(h.iter(h.as_array(value)), (server) => {
              try {
                return Object.assign(new Named(), {
                  id: h.requireValue(h.as_str(server?.["id"])),
                  name: h.requireValue(h.as_str(server?.["name"])),
                  kind: "server",
                  icon: h.filter(h.as_str(server?.["icon"]), (i) => h.starts_with(i, "https://")) ?? "",
                });
              } catch (error) {
                return h.propagate(error);
              }
            }),
          );
        } else {
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $seen(id, name, avatar) {
    let avatar8;
    if (h.starts_with(avatar, "https://")) {
      avatar8 = avatar;
    } else {
      avatar8 = "";
    }

    if (
      this.$seen_person(
        Object.assign(new Named(), { id: plain(id), name: name, kind: "person", icon: avatar8 }),
      )
    ) {
      this.$build();
    }
  }
  $seen_person(person) {
    if (h.is_empty(person.id) || h.any(h.iter(this.people), (known) => h.equal(known.id, person.id))) {
      return false;
    }

    if (h.len(this.people) >= 500) {
      h.remove(this.people, 0);
    }

    this.people = h.append(this.people, person);
    return true;
  }
  $build() {
    let server_name = (id) =>
      h.map(
        h.find(h.iter(this.servers), (server) => h.equal(server.id, id)),
        (server) => h.clone(server.name),
      );
    let candidates = h.clone(this.people);
    h.sort_by(candidates, (a, b) => h.cmp(a.name.toLowerCase(), b.name.toLowerCase()));
    for (const item9 of h.items(this.rooms)) {
      let room = item9;
      if (h.equal(room?.["dm"], true)) {
        continue;
      }

      let value10 = [h.as_str(room?.["id"]), h.as_str(room?.["server"])];
      if (!(value10[0] != null && value10[1] != null)) {
        continue;
      }
      let id = value10[0];
      let server = value10[1];
      let channel =
        h.map(textLib.room_parts(id), (arg11) => {
          let channel = arg11[1];
          return channel;
        }) ?? id;
      let name = h.as_str(room?.["name"]) ?? channel;
      let label12;
      {
        const value13 = server_name(server);
        if (value13 != null) {
          let server14 = value13;
          label12 = `#${name} · ${server14}`;
        } else if (value13 == null) {
          label12 = `#${name}`;
        }
      }
      let icon =
        h.map(
          h.find(h.iter(this.servers), (s) => h.equal(s.id, server)),
          (s) => h.clone(s.icon),
        ) ?? "";
      candidates = h.append(
        candidates,
        Object.assign(new Named(), { id: channel, name: label12, kind: "channel", icon: icon }),
      );
    }
    let servers = h.clone(this.servers);
    h.sort_by(servers, (a, b) => h.cmp(a.name.toLowerCase(), b.name.toLowerCase()));
    candidates = h.extended(candidates, servers);
    this.candidates = candidates;
  }
  $shown(named) {
    const value15 = h.find(
      h.iter(this.candidates),
      (c) => h.equal(c.id, named.id) && (h.is_empty(named.kind) || h.equal(c.kind, named.kind)),
    );
    if (value15 != null) {
      let known = value15;
      return h.clone(known);
    } else if (value15 == null && (() => h.is_empty(named.kind))()) {
      return Object.assign(h.clone(named), { name: `ID ${named.id}` });
    } else if (value15 == null) {
      return h.clone(named);
    }
  }
  $offered(key, taken) {
    let find = h.map(h.get(this.finding, key), (f) => f.trim().toLowerCase()) ?? "";
    let matching = h.collect(
      h.filter(
        h.filter(h.iter(this.candidates), (c) => !h.any(h.iter(taken), (t) => h.equal(t.id, c.id))),
        (c) => h.is_empty(find) || h.contains(c.name.toLowerCase(), find),
      ),
    );
    let more = h.saturating_sub(h.len(matching), OPTIONS);
    return [h.collect(h.iter(matching).take(OPTIONS)), more];
  }
  static option(named) {
    if (h.equal(named.kind, "server")) {
      return `${named.name} (server)`;
    } else {
      return h.clone(named.name);
    }
  }
  $list_rows(index, list, title, taken) {
    let key = `${index}.${list}`;
    let caption16;
    if (h.is_empty(taken)) {
      caption16 = title;
    } else {
      caption16 = `${title} · ${h.len(taken)}`;
    }

    let rows = [uiLib.row([uiLib.caption(caption16)])];
    for (const item17 of h.items(h.enumerate(h.iter(taken)))) {
      let at = item17[0];
      let named = item17[1];
      let shown = this.$shown(named);
      let sub18;
      {
        const value19 = h.as_str(shown.kind);
        if (value19 === "person") {
          sub18 = "Person";
        } else if (value19 === "channel") {
          sub18 = "Channel";
        } else if (value19 === "server") {
          sub18 = "Server";
        } else {
          sub18 = "Typed in an older version";
        }
      }
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.list_row(shown.icon, shown.name, sub18, h.equal(shown.kind, "person"), [
            uiLib.ghost(`kw.${key}.remove.${at}`, "Remove"),
          ]),
        ]),
      );
    }
    let value20 = this.$offered(key, taken);
    let free = value20[0];
    let more = value20[1];
    let finding = h.clone(h.get(this.finding, key)) ?? "";
    if (h.len(this.candidates) > 12) {
      rows = h.append(
        rows,
        uiLib.row([uiLib.input(`kw.${key}.find`, "Search for a person, channel or server", finding)]),
      );
    }

    if (h.is_empty(free)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.muted(
            (() => {
              if (!h.is_empty(finding)) {
                return "Nothing matches the search.";
              } else {
                if (h.is_empty(this.candidates)) {
                  return "Your friends, channels and servers load here.";
                } else {
                  return "Nothing more to add.";
                }
              }
            })(),
          ),
        ]),
      );
    } else {
      let options = h.collect(h.map(h.iter(free), (c) => [Editor.option(c), h.clone(c.icon)]));
      let chosen = h.otherwise(
        h.clone(
          h.filter(h.get(this.choosing, key), (chosen) =>
            h.any(h.iter(options), (arg21) => {
              let name = arg21[0];
              return h.equal(name, chosen);
            }),
          ),
        ),
        () => h.clone(options[0][0]),
      );
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.setting_with("Add", "", [
            uiLib.picker_with_icons(`kw.${key}.pick`, "", options, chosen),
            uiLib.small(uiLib.secondary(`kw.${key}.add`, "Add")),
          ]),
        ]),
      );
      if (more > 0) {
        rows = h.append(rows, uiLib.row([uiLib.muted(`${more} more: search to find them.`)]));
      }
    }

    return rows;
  }
  $rows() {
    let rows = [
      uiLib.row([
        uiLib.caption(
          (() => {
            if (h.is_empty(this.entries)) {
              return "Keywords";
            } else {
              return `Keywords · ${h.len(this.entries)}`;
            }
          })(),
        ),
      ]),
    ];
    rows = h.append(rows, uiLib.row([uiLib.muted("Manage keywords")]));
    if (h.is_empty(this.entries)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.empty_state(
            "search",
            "No keywords yet",
            "Add a keyword entry, then a word or a regular expression to be told about.",
          ),
        ]),
      );
    }

    for (const item22 of h.items(h.enumerate(h.iter(this.entries)))) {
      let index = item22[0];
      let entry = item22[1];
      let title = `Keyword Entry ${index + 1}`;
      if (!h.equal(this.open, index)) {
        let find23;
        if (h.is_empty(entry.find)) {
          find23 = "No keyword yet";
        } else {
          find23 = h.clone(entry.find);
        }

        let sub = `${title} · Whitelist ${h.len(entry.whitelist)} · Blacklist ${h.len(entry.blacklist)}`;
        rows = h.append(
          rows,
          uiLib.row([uiLib.list_row("", find23, sub, false, [uiLib.ghost(`kw.${index}.open`, "Edit")])]),
        );
        continue;
      }

      let part = [
        uiLib.row([
          uiLib.setting_with(title, "", [
            uiLib.small(uiLib.ghost(`kw.${index}.close`, "Close")),
            uiLib.small(uiLib.ghost(`kw.${index}.delete`, "Delete")),
          ]),
        ]),
        uiLib.row([uiLib.input(`kw.${index}.find`, "example|regex", entry.find)]),
        uiLib.row([uiLib.switch_(`kw.${index}.ignore_case`, "Ignore Case", "", entry.ignore_case)]),
        uiLib.row([
          uiLib.switch_(
            `kw.${index}.ignore_bots`,
            "Ignore Bots",
            "Ignore messages from bots",
            entry.ignore_bots,
          ),
        ]),
      ];
      part = h.extended(part, this.$list_rows(index, "white", "Whitelist", entry.whitelist));
      part = h.extended(part, this.$list_rows(index, "black", "Blacklist", entry.blacklist));
      part = h.append(
        part,
        uiLib.row([
          uiLib.setting(
            "List priority (Advanced)",
            "Which list to prioritize in case a message triggers both lists. If you are not sure, in most common scenarios it is usually set to Blacklist",
            uiLib.segmented(
              `kw.${index}.priority`,
              ["Whitelist", "Blacklist"],
              (() => {
                if (entry.whitelist_first) {
                  return "Whitelist";
                } else {
                  return "Blacklist";
                }
              })(),
            ),
          ),
        ]),
      );
      rows = h.append(
        rows,
        uiLib.card(h.flat_map(h.iter(part), (row) => h.clone(h.as_array(row?.["cells"])) ?? [])),
      );
    }
    if (h.len(this.entries) < MOST) {
      rows = h.append(rows, uiLib.row([uiLib.secondary("kw.new", "Add keyword entry")]));
    }

    return rows;
  }
  $input(id, value) {
    let value24 = h.strip_prefix(id, "kw.");
    if (!(value24 != null)) {
      return "None";
    }
    let rest = value24;
    if (h.equal(rest, "new")) {
      if (h.len(this.entries) >= MOST) {
        return "None";
      }

      this.entries = h.append(this.entries, Entry.default_());
      this.open = h.len(this.entries) - 1;
      return "Changed";
    }

    let value25 = h.split_once(rest, ".");
    if (!(value25 != null)) {
      return "None";
    }
    let index = value25[0];
    let what = value25[1];
    let value26 = h.parse(index);
    if (!!h.failed(value26)) {
      return "None";
    }
    let index27 = value26;
    if (index27 >= h.len(this.entries)) {
      return "None";
    }

    let on = h.equal(value, "true");
    {
      const value28 = what;
      if (value28 === "open") {
        this.open = index27;
        return "Redraw";
      } else if (value28 === "close") {
        this.open = undefined;
        return "Redraw";
      } else if (value28 === "delete") {
        h.remove(this.entries, index27);
        this.open = undefined;
        return "Changed";
      } else if (value28 === "find") {
        this.entries[index27].find = h.joinText(h.chars(value).take(300));
        return "Typed";
      } else if (value28 === "ignore_case") {
        this.entries[index27].ignore_case = on;
      } else if (value28 === "ignore_bots") {
        this.entries[index27].ignore_bots = on;
      } else if (value28 === "priority") {
        this.entries[index27].whitelist_first = h.equal(value, "Whitelist");
      } else {
        let value29 = h.split_once(what, ".");
        if (!(value29 != null)) {
          return "None";
        }
        let list = value29[0];
        let action = value29[1];
        if (!h.equal(list, "white") && !h.equal(list, "black")) {
          return "None";
        }

        let key = `${index27}.${list}`;
        let taken30;
        if (h.equal(list, "white")) {
          taken30 = h.clone(this.entries[index27].whitelist);
        } else {
          taken30 = h.clone(this.entries[index27].blacklist);
        }

        let changed = h.clone(taken30);
        {
          const value31 = action;
          if (value31 === "find") {
            h.insert(this.finding, key, value);
            return "Redraw";
          } else if (value31 === "pick") {
            h.insert(this.choosing, key, value);
            return "None";
          } else if (value31 === "add") {
            let chosen = h.clone(h.get(this.choosing, key));
            let value32 = this.$offered(key, taken30);
            let free = value32[0];
            let value33 = h.map(
              h.find(h.iter(free), (c) => h.equal(Editor.option(c), chosen)) ?? h.first(free),
              (c) => h.clone(c),
            );
            if (!(value33 != null)) {
              return "None";
            }
            let pick = value33;
            changed = h.append(changed, pick);
          } else {
            let value34 = h.filter(
              h.and_then(h.strip_prefix(action, "remove."), (n) => h.ok(h.parse(n))),
              (at) => at < h.len(changed),
            );
            if (!(value34 != null)) {
              return "None";
            }
            let at = value34;
            h.remove(changed, at);
          }
        }
        if (h.equal(list, "white")) {
          this.entries[index27].whitelist = changed;
        } else {
          this.entries[index27].blacklist = changed;
        }
      }
    }
    return "Changed";
  }
}
