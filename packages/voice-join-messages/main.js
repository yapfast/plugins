import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export function places(rooms) {
  try {
    return h.collect(
      h.filter_map(h.iter(h.as_array(rooms)), (room) => {
        try {
          let voice = h.requireValue(h.as_array(room?.["voice"]));
          if (h.is_empty(voice)) {
            return undefined;
          }

          return Object.assign(new Place(), {
            id: h.requireValue(h.as_str(room?.["id"])),
            name: h.as_str(room?.["name"]) ?? "",
            server: h.map(h.as_str(room?.["server"]), bare),
            dm: h.equal(room?.["dm"], true),
            people: h.collect(
              h.filter_map(h.iter(voice), (person) => {
                try {
                  return [
                    h.requireValue(h.as_str(person?.["id"])),
                    h.as_str(person?.["name"]) ?? "",
                    h.equal(person?.["own"], true),
                  ];
                } catch (error) {
                  return h.propagate(error);
                }
              }),
            ),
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
export function bare(id) {
  return textLib.server_id(id);
}
export function whereabouts(places1) {
  let out = Object.create(null);
  for (const item2 of h.items(places1)) {
    let place = item2;
    for (const item3 of h.items(place.people)) {
      let id = item3[0];
      let own = item3[2];
      if (!own) {
        h.entry(out, h.clone(id)).$or_insert_with(() => h.clone(place.id));
      }
    }
  }
  return out;
}
export function changes(before, after) {
  let out = [];
  for (const item4 of h.items(after)) {
    let person = item4[0];
    let room = item4[1];
    {
      const value5 = h.get(before, person);
      if (value5 == null) {
        out = h.append(out, { variant: "Join", ...{ person: h.clone(person), room: h.clone(room) } });
      } else if (
        value5 != null &&
        (() => {
          let from = value5;
          return !h.equal(from, room);
        })()
      ) {
        let from = value5;
        out = h.append(out, {
          variant: "Move",
          ...{ person: h.clone(person), from: h.clone(from), room: h.clone(room) },
        });
      } else {
      }
    }
  }
  for (const item6 of h.items(before)) {
    let person = item6[0];
    let room = item6[1];
    if (!h.contains_key(after, person)) {
      out = h.append(out, { variant: "Leave", ...{ person: h.clone(person), room: h.clone(room) } });
    }
  }
  return out;
}
export function joined(names) {
  const value7 = names;
  if (value7.length === 0) {
    return "";
  } else if (value7.length === 1) {
    let one = value7[0];
    return h.clone(one);
  } else if (value7.length >= 2) {
    let rest = value7.slice(0, -1);
    let last = value7.at(-1);
    return `${rest.join(", ")} and ${last}`;
  }
}
export function company(others, members, count) {
  if (!members && !count) {
    return "";
  }

  if (h.is_empty(others)) {
    return ", nobody else is in the voice channel";
  }

  let out = "";
  if (count) {
    let n = h.len(others);
    out += ` with ${n} other member${(() => {
      if (h.equal(n, 1)) {
        return "";
      } else {
        return "s";
      }
    })()}`;
  }

  if (members) {
    out += (() => {
      if (count) {
        return ", ";
      } else {
        return " with ";
      }
    })();
    let shown8 = h.collect(h.clone(h.iter(others).take(10)));
    if (h.len(others) > 10) {
      shown8 = h.append(shown8, `${h.len(others) - 10} more`);
    }

    out += joined(shown8);
  }

  return out;
}
export function read_list(value) {
  try {
    return h.collect(
      h.filter_map(h.iter(h.and_then(value, (value9) => h.clone(h.as_array(value9))) ?? []), (entry) => {
        try {
          return Object.assign(new Named(), {
            id: h.requireValue(h.as_str(entry?.["id"])),
            name: h.as_str(entry?.["name"]) ?? "",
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
export function write_list(list) {
  return h.collect(h.map(h.iter(list), (entry) => ({ id: entry.id, name: entry.name })));
}
export const LISTS = [
  ["only", "Allowed friends", "None yet, so every friend counts.", "a friend"],
  ["never", "Ignored friends", "None yet.", "a friend"],
  ["servers", "Servers", "None yet.", "a server"],
  ["channels", "Voice channels", "None yet.", "a channel"],
];
export function shown(name) {
  return h.strip_prefix(name, "🔊 ") ?? name;
}
export function server_of(room) {
  try {
    let value10 = h.requireValue(h.split_once(h.requireValue(h.strip_prefix(room, "discord:")), ":"));
    let server = value10[0];
    return !h.equal(server, "@me") ? (() => server)() : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export class Place {
  id = "";
  name = "";
  server = undefined;
  dm = false;
  people = [];
}
export class Named {
  id = "";
  name = "";
}
export class Messages {
  host = new hostLib.Host();
  last = undefined;
  rooms = Object.create(null);
  friends = [];
  blocked = [];
  servers = [];
  pictures = Object.create(null);
  looks = 0;
  choosing = Object.create(null);
  interval = 0;
  $list(key) {
    return read_list(hostLib.get(this.host, key));
  }
  $start_timer() {
    let interval = h.clamp(hostLib.integer(this.host, "interval"), 2, 120);
    if (h.equal(interval, this.interval)) {
      return;
    }

    if (!h.equal(this.interval, 0)) {
      hostLib.post("timers.cancel", { tag: "look" });
    }

    this.interval = interval;
    hostLib.post("timers.every", { interval_ms: interval * 1000, tag: "look" });
  }
  $ask(method, payload, tag) {
    let answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.$reply(tag, answer);
    }
  }
  $read_people() {
    this.looks = 0;
    this.$ask("people.friends", {}, "friends");
    if (this.host.boolean("ignore_blocked")) {
      this.$ask("people.blocked", {}, "blocked");
    }
  }
  $look() {
    this.looks += 1;
    if (this.looks >= 12) {
      this.$read_people();
    }

    this.$ask("rooms.list", { limit: 200 }, "rooms");
  }
  $reply(tag, answer) {
    let value12 = answer;
    if (!h.has(value12, "ok")) {
      return;
    }
    let value = value12.ok;
    {
      const value13 = tag;
      if (value13 === "friends") {
        this.$keep_pictures(value, "avatar");
        this.friends = read_list(value);
        h.sort_by_key(this.friends, (friend) => friend.name.toLowerCase());
      } else if (value13 === "blocked") {
        this.blocked = h.unique(h.map(h.iter(read_list(value)), (person) => person.id));
      } else if (value13 === "servers") {
        this.$keep_pictures(value, "icon");
        let servers = read_list(value);
        for (const item14 of h.items(servers)) {
          let server = item14;
          server.id = bare(server.id);
        }
        h.sort_by_key(servers, (server) => server.name.toLowerCase());
        this.servers = servers;
        this.$draw_page();
      } else if (value13 === "rooms") {
        this.$compare(value);
      } else {
      }
    }
  }
  $keep_pictures(list, key) {
    for (const item15 of h.items(h.iter(h.as_array(list)))) {
      let entry = item15;
      {
        let value16;
        let id;
        let picture;
        if (
          ((value16 = [
            h.as_str(entry?.["id"]),
            h.filter(h.as_str(entry[key]), (p) => h.starts_with(p, "https://")),
          ]),
          value16[0] != null && value16[1] != null) &&
          ((id = value16[0]), true) &&
          ((picture = value16[1]), true)
        ) {
          h.insert(this.pictures, bare(id), picture);
        }
      }
    }
  }
  $picture(key, id) {
    let id17;
    if (h.equal(key, "channels")) {
      id17 = server_of(id) ?? "";
    } else {
      id17 = id;
    }

    return h.clone(h.get(this.pictures, id17)) ?? "";
  }
  $compare(rooms) {
    let found = places(rooms);
    this.$remember(found);
    let now = whereabouts(found);
    let before = h.clone(this.rooms);
    this.rooms = h.dictionary(h.map(h.iter(found), (place) => [h.clone(place.id), h.clone(place)]));
    let last = this.last;
    this.last = h.clone(now);
    let changes18;
    {
      const value19 = last;
      if (value19 != null) {
        let last20 = value19;
        changes18 = changes(last20, now);
      } else if (value19 == null && (() => this.host.boolean("startup"))()) {
        changes18 = changes(Object.create(null), now);
      } else if (value19 == null) {
        return;
      }
    }
    let mine = h.unique(
      h.map(
        h.filter(h.iter(found), (place) =>
          h.any(h.iter(place.people), (arg21) => {
            let own = arg21[2];
            return own;
          }),
        ),
        (place) => h.clone(place.id),
      ),
    );
    let lines = h.collect(
      h.filter_map(
        h.filter(h.iter(changes18), (change) => this.$wanted(change, mine)),
        (change) =>
          h.map(this.$line(change, before), (arg22) => {
            let text = arg22[0];
            let kind = arg22[1];
            return [text, Change.prototype.$room.call(change), kind];
          }),
      ),
    );
    this.$tell(lines);
  }
  $remember(found) {
    let seen = this.$list("seen");
    let grew = false;
    for (const item23 of h.items(h.filter(h.iter(found), (place) => !place.dm))) {
      let place = item23;
      let label = this.$place_label(place);
      {
        const value24 = h.find(h.iter(seen), (entry) => h.equal(entry.id, place.id));
        if (
          value24 != null &&
          (() => {
            let entry = value24;
            return h.equal(entry.name, label);
          })()
        ) {
          let entry = value24;
        } else if (value24 != null) {
          let entry = value24;

          entry.name = label;
          grew = true;
        } else if (value24 == null) {
          seen = h.append(seen, Object.assign(new Named(), { id: h.clone(place.id), name: label }));
          grew = true;
        }
      }
    }
    if (grew) {
      if (h.len(seen) > 200) {
        h.drain(seen, h.range(0, h.len(seen) - 200));
      }

      hostLib.put(this.host, "seen", write_list(seen));
    }
  }
  $server_name(server) {
    return h.map(
      h.find(h.iter(this.servers), (entry) => h.equal(entry.id, server)),
      (entry) => h.clone(entry.name),
    );
  }
  $place_label(place) {
    const value25 = h.and_then(place.server, (server) => this.$server_name(server));
    if (value25 != null) {
      let server = value25;
      return `${place.name} · ${server}`;
    } else if (value25 == null) {
      return h.clone(place.name);
    }
  }
  $wanted(change, mine) {
    let kind26;
    {
      const value27 = change;
      if (value27?.variant === "Join") {
        kind26 = "join";
      } else if (value27?.variant === "Leave") {
        kind26 = "leave";
      } else if (value27?.variant === "Move") {
        kind26 = "move";
      }
    }
    if (!this.host.boolean(kind26)) {
      return false;
    }

    let person = Change.prototype.$person.call(change);
    let listed = (key) => h.any(h.iter(this.$list(key)), (entry) => h.equal(entry.id, person));
    if (!h.equal(this.host.string("who"), "everyone")) {
      if (!h.any(h.iter(this.friends), (friend) => h.equal(friend.id, person))) {
        return false;
      }

      let only = this.$list("only");
      if (!h.is_empty(only) && !h.any(h.iter(only), (entry) => h.equal(entry.id, person))) {
        return false;
      }
    }

    if (listed("never")) {
      return false;
    }

    if (this.host.boolean("ignore_blocked") && h.contains(this.blocked, person)) {
      return false;
    }

    let room = Change.prototype.$room.call(change);
    if (!this.host.boolean("same_channel") && h.contains(mine, room)) {
      return false;
    }

    let place = h.get(this.rooms, room);
    let dm = h.is_some_and(place, (place28) => place28.dm) || h.contains(room, ":@me:");
    if (dm) {
      return this.host.boolean("dm_calls");
    }

    let server = h.otherwise(
      h.and_then(place, (place29) => h.clone(place29.server)),
      () => server_of(room),
    );
    let in_lists =
      h.any(h.iter(this.$list("channels")), (entry) => h.equal(entry.id, room)) ||
      h.is_some_and(server, (server30) =>
        h.any(h.iter(this.$list("servers")), (entry) => h.equal(entry.id, server30)),
      );
    if (h.equal(this.host.string("places"), "allow")) {
      return in_lists;
    } else {
      return !in_lists;
    }
  }
  $line(change, before) {
    let room_of = (id) => h.otherwise(h.get(this.rooms, id), () => h.get(before, id));
    let place = room_of(Change.prototype.$room.call(change));
    let person = Change.prototype.$person.call(change);
    let name = h.otherwise(
      h.otherwise(
        h.filter(
          h.map(
            h.find(
              h.flat_map(
                h.flatten(
                  h.iter([
                    place,
                    room_of(
                      (() => {
                        const value34 = change;
                        if (value34?.variant === "Move") {
                          let from = value34.from;
                          return from;
                        } else {
                          return Change.prototype.$room.call(change);
                        }
                      })(),
                    ),
                  ]),
                ),
                (place33) => h.iter(place33.people),
              ),
              (arg32) => {
                let id = arg32[0];
                return h.equal(id, person);
              },
            ),
            (arg31) => {
              let name = arg31[1];
              return h.clone(name);
            },
          ),
          (name) => !h.is_empty(name),
        ),
        () =>
          h.map(
            h.find(h.iter(this.friends), (friend) => h.equal(friend.id, person)),
            (friend) => h.clone(friend.name),
          ),
      ),
      () => "Someone",
    );
    let channel = h.map_or_else(
      place,
      () => "a voice channel",
      (place35) => {
        if (place35.dm) {
          return `a call in ${place35.name}`;
        } else {
          return h.clone(place35.name);
        }
      },
    );
    let server =
      h.and_then(
        h.and_then(place, (place36) => place36.server),
        (server) => this.$server_name(server),
      ) ?? "";
    let value38 = (() => {
      const value37 = change;
      if (value37?.variant === "Join") {
        return ["join_text", "join"];
      } else if (value37?.variant === "Leave") {
        return ["leave_text", "leave"];
      } else if (value37?.variant === "Move") {
        return ["move_text", "move"];
      }
    })();
    let key = value38[0];
    let kind = value38[1];
    let from39;
    {
      const value40 = change;
      if (value40?.variant === "Move") {
        let from = value40.from;
        from39 = h.map(room_of(from), (place41) => h.clone(place41.name)) ?? "";
      } else {
        from39 = "";
      }
    }
    let template = this.host.string(key);
    if (h.is_empty(template.trim())) {
      return undefined;
    }

    let text = textLib.fill(template, [
      ["user", name],
      ["channel", channel],
      ["server", server],
      ["from", from39],
    ]);
    if (
      !(() => {
        const value42 = change;
        if (value42?.variant === "Leave") {
          return true;
        } else {
          return false;
        }
      })()
    ) {
      let others =
        h.map(place, (place43) =>
          h.collect(
            h.map(
              h.filter(h.iter(place43.people), (arg46) => {
                let id = arg46[0];
                return !h.equal(id, person);
              }),
              (arg44) => {
                let name45 = arg44[1];
                let own = arg44[2];
                if (own) {
                  return "you";
                } else {
                  return h.clone(name45);
                }
              },
            ),
          ),
        ) ?? [];
      text += company(others, this.host.boolean("members"), this.host.boolean("count"));
    }

    return [text, kind];
  }
  $tell(lines) {
    if (h.is_empty(lines)) {
      return;
    }

    let most = h.integer(h.clamp(hostLib.integer(this.host, "most"), 1, 50));
    let value47 = [this.host.boolean("toast"), this.host.boolean("notify"), this.host.boolean("notice")];
    let toast = value47[0];
    let notify = value47[1];
    let notice = value47[2];
    for (const item48 of h.items(h.iter(lines).take(most))) {
      let text = item48[0];
      let room = item48[1];
      if (toast) {
        uiLib.toast_with(text, room, "voice");
      }

      if (notify) {
        hostLib.post("notify.send", { text: uiLib.clip(text, 400), room: room });
      }

      if (notice) {
        uiLib.notice(text);
      }
    }
    if (h.len(lines) > most) {
      let rest = `${h.len(lines) - most} more voice changes`;
      if (toast) {
        uiLib.toast(rest);
      }

      if (notify) {
        hostLib.post("notify.send", { text: rest });
      }

      if (notice) {
        uiLib.notice(rest);
      }
    }

    if (this.host.boolean("sound")) {
      let kind = lines[0][2];
      hostLib.post("audio.play", {
        asset: kind,
        volume: h.clamp(hostLib.integer(this.host, "volume"), 0, 100),
      });
    }
  }
  $candidates(key) {
    let pool49;
    {
      const value50 = key;
      if (value50 === "only" || value50 === "never") {
        pool49 = h.clone(this.friends);
      } else if (value50 === "servers") {
        pool49 = h.clone(this.servers);
      } else {
        pool49 = this.$list("seen");
      }
    }
    let taken = this.$list(key);
    let out = [];
    for (const item51 of h.items(
      h.filter(h.iter(pool49), (entry) => !h.any(h.iter(taken), (t) => h.equal(t.id, entry.id))),
    )) {
      let entry = item51;
      let label52;
      if (h.is_empty(entry.name.trim())) {
        label52 = h.clone(entry.id);
      } else {
        label52 = shown(entry.name);
      }

      if (
        h.any(h.iter(out), (arg53) => {
          let l = arg53[0];
          return h.equal(l, label52);
        })
      ) {
        label52 = `${label52} (${entry.id})`;
      }

      out = h.append(out, [label52, entry]);
      if (h.len(out) >= 100) {
        break;
      }
    }
    return out;
  }
  $draw_page() {
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = [form(["join", "members", "count", "same_channel", "notify"])];
    let block = (rows54, key) => {
      let value56 =
        h.find(h.iter(LISTS), (arg55) => {
          let k = arg55[0];
          return h.equal(k, key);
        }) ?? LISTS[0];
      let title = value56[1];
      let empty = value56[2];
      let singular = value56[3];
      let entries = this.$list(key);
      let people = (() => {
        const value57 = key;
        if (value57 === "only" || value57 === "never") {
          return true;
        } else {
          return false;
        }
      })();
      let caption58;
      if (h.is_empty(entries)) {
        caption58 = title;
      } else {
        caption58 = `${title} · ${h.len(entries)}`;
      }

      rows54 = h.append(rows54, uiLib.row([uiLib.caption(caption58)]));
      {
        const value59 = key;
        if (value59 === "only") {
          rows54 = h.append(
            rows54,
            uiLib.row([uiLib.muted("Friends you want to receive join messages from")]),
          );
        } else if (value59 === "never") {
          rows54 = h.append(
            rows54,
            uiLib.row([uiLib.muted("Friends you don't want to receive join messages from")]),
          );
        } else {
        }
      }
      if (h.is_empty(entries)) {
        rows54 = h.append(rows54, uiLib.row([uiLib.muted(empty)]));
      }

      for (const item60 of h.items(h.enumerate(h.iter(entries).take(40)))) {
        let index = item60[0];
        let entry = item60[1];
        rows54 = h.append(
          rows54,
          uiLib.row([
            uiLib.list_row(this.$picture(key, entry.id), shown(entry.name), "", people, [
              uiLib.ghost(`remove.${key}.${index}`, "Remove"),
            ]),
          ]),
        );
      }
      let candidates = this.$candidates(key);
      if (h.is_empty(candidates)) {
        rows54 = h.append(
          rows54,
          uiLib.row([
            uiLib.muted(
              (() => {
                const value61 = key;
                if (value61 === "channels") {
                  return "Voice channels show up here once someone has been in them while the plugin runs.";
                } else if (value61 === "servers") {
                  return "Reading your servers…";
                } else {
                  return "No more friends to add.";
                }
              })(),
            ),
          ]),
        );
      } else {
        let options = h.collect(
          h.map(h.iter(candidates), (arg62) => {
            let label = arg62[0];
            let entry = arg62[1];
            return [h.clone(label), this.$picture(key, entry.id)];
          }),
        );
        let labels = h.collect(
          h.map(h.iter(candidates), (arg63) => {
            let label = arg63[0];
            return h.as_str(label);
          }),
        );
        let chosen = h.otherwise(
          h.clone(h.filter(h.get(this.choosing, key), (c) => h.contains(labels, h.as_str(c)))),
          () => labels[0],
        );
        rows54 = h.append(
          rows54,
          uiLib.row([
            uiLib.setting_with(`Add ${singular}`, "", [
              uiLib.picker_with_icons(`pick.${key}`, "", options, chosen),
              uiLib.small(uiLib.secondary(`add.${key}`, "Add")),
            ]),
          ]),
        );
      }
    };
    block(rows, "only");
    block(rows, "never");
    rows = h.append(rows, form(["ignore_blocked"]));
    rows = h.extended(rows, uiLib.group("Whose joins and where", [form(["who", "places", "dm_calls"])]));
    block(rows, "servers");
    block(rows, "channels");
    rows = h.extended(
      rows,
      uiLib.group("Messages", [form(["join_text", "leave", "leave_text", "move", "move_text"])]),
    );
    rows = h.extended(
      rows,
      uiLib.group("How you're told", [
        form(["toast", "notice", "sound", "volume", "interval", "most", "startup"]),
      ]),
    );
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.setting_with("Try it", "Shows an example message and plays the chime.", [
          uiLib.small(uiLib.secondary("try", "Show an example")),
          uiLib.small(uiLib.secondary("listen", "Play the chime")),
        ]),
      ]),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $page_input(id, value) {
    if (h.equal(id, "#opened")) {
      this.$ask("servers.list", {}, "servers");
      this.$draw_page();
      return;
    }

    if (h.equal(id, "try")) {
      let text = textLib.fill(this.host.string("join_text"), [
        ["user", "Ada"],
        ["channel", "Lounge"],
        ["server", "Book Club"],
        ["from", ""],
      ]);
      let text64 = `${text}${company(["Bo", "Cy"], this.host.boolean("members"), this.host.boolean("count"))}`;
      uiLib.toast(text64);
      return;
    }

    if (h.equal(id, "listen")) {
      hostLib.post("audio.play", {
        asset: "join",
        volume: h.clamp(hostLib.integer(this.host, "volume"), 0, 100),
      });
      return;
    }

    {
      let key = h.strip_prefix(id, "pick.");
      if (key != null) {
        h.insert(this.choosing, key, value);
        return;
      }
    }
    {
      let key = h.strip_prefix(id, "add.");
      if (key != null) {
        let candidates = this.$candidates(key);
        let chosen = h.clone(h.get(this.choosing, key));
        let pick =
          h.find(h.iter(candidates), (arg67) => {
            let label = arg67[0];
            return h.equal(label, chosen);
          }) ?? h.first(candidates);
        {
          let value68;
          let entry;
          if (((value68 = pick), value68 != null) && ((entry = value68[1]), true)) {
            let list = this.$list(key);
            list = h.append(list, h.clone(entry));
            hostLib.put(this.host, key, write_list(list));
            h.remove(this.choosing, key);
          }
        }
        this.$draw_page();
        return;
      }
    }
    {
      let value69;
      let rest;
      let value70;
      let key;
      let index;
      let value71;
      let index72;
      if (
        ((value69 = h.strip_prefix(id, "remove.")), value69 != null) &&
        ((rest = value69), true) &&
        ((value70 = h.rsplit_once(rest, ".")), value70 != null) &&
        ((key = value70[0]), true) &&
        ((index = value70[1]), true) &&
        ((value71 = h.parse(index)), !h.failed(value71)) &&
        ((index72 = value71), true)
      ) {
        let list = this.$list(key);
        if (index72 < h.len(list)) {
          h.remove(list, index72);
          hostLib.put(this.host, key, write_list(list));
        }

        this.$draw_page();
      }
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$read_people();
    this.$ask("servers.list", {}, "servers");
    this.$start_timer();
    this.$look();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (h.any(h.iter(answers.settings), (key) => h.equal(key, "interval"))) {
      this.$start_timer();
    }

    if (h.any(h.iter(answers.settings), (key) => h.equal(key, "ignore_blocked"))) {
      this.$read_people();
    }

    for (const item73 of h.items(answers.replies)) {
      let tag = item73[0];
      let answer = item73[1];
      this.$reply(tag, answer);
    }
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "look")) {
      this.$look();
    }

    return undefined;
  }
  $input(_ctx, input) {
    let value74;
    let slot;
    let id;
    let value;
    if (
      ((value74 = input), value74?.kind === "widget") &&
      ((slot = value74.slot), true) &&
      ((id = value74.id), true) &&
      ((value = value74.value), true) &&
      h.equal(slot, "settings.page")
    ) {
      this.$page_input(id, value);
    }
  }
}
export class Change {
  $person() {
    const value75 = this;
    if (value75?.variant === "Join" || value75?.variant === "Leave" || value75?.variant === "Move") {
      let person = value75.person;
      return person;
    }
  }
  $room() {
    const value76 = this;
    if (value76?.variant === "Join" || value76?.variant === "Leave" || value76?.variant === "Move") {
      let room = value76.room;
      return room;
    }
  }
}
const plugin = new Messages();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
  },
});
