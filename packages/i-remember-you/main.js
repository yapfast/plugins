import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const SHOWN = 30;
export const GROUPED = 150;
export function day(ms) {
  let days = h.integer(Math.trunc(ms / 86_400_000));
  let z = days + 719_468;
  let era = h.div_euclid(z, 146_097);
  let doe = h.rem_euclid(z, 146_097);
  let yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  let year = yoe + era * 400;
  let doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  let mp = Math.trunc((5 * doy + 2) / 153);
  let date = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  let month1;
  if (mp < 10) {
    month1 = mp + 3;
  } else {
    month1 = mp - 9;
  }

  return `${h.format(year + Number(month1 <= 2), "04")}-${h.format(month1, "02")}-${h.format(date, "02")}`;
}
export class Person {
  toJSON() {
    const result = { ...this };
    if (h.is_empty(this.avatar)) delete result.avatar;
    return result;
  }
  name = "";
  display = "";
  bot = false;
  first = 0;
  last = 0;
  count = 0;
  room = "";
  avatar = "";
}
export class Place {
  name = "";
  dm = false;
  last = 0;
  count = 0;
}
export class Remember {
  host = new hostLib.Host();
  people = Object.create(null);
  places = Object.create(null);
  loaded = false;
  dirty = false;
  search = "";
  confirming = false;
  servers = Object.create(null);
  $load() {
    if (!this.loaded) {
      this.people = hostLib.get(this.host, "people") ?? Object.create(null);
      this.places = hostLib.get(this.host, "places") ?? Object.create(null);
      this.loaded = true;
    }
  }
  $save() {
    if (this.dirty) {
      hostLib.put(this.host, "people", this.people);
      hostLib.put(this.host, "places", this.places);
      this.dirty = false;
    }

    this.$page();
  }
  $see(room, at, who, room_name) {
    this.$load();
    let dm = textLib.is_dm(room);
    if (this.host.boolean("dms_only") && !dm) {
      return;
    }

    {
      let value2;
      let id;
      let name;
      let display;
      let bot;
      let avatar;
      if (
        ((value2 = who), value2 != null) &&
        ((id = value2[0]), true) &&
        ((name = value2[1]), true) &&
        ((display = value2[2]), true) &&
        ((bot = value2[3]), true) &&
        ((avatar = value2[4]), true) &&
        (!bot || this.host.boolean("bots"))
      ) {
        let person = h.entry(this.people, id).$or_insert_with(() => new Person());
        if (h.equal(person.first, 0)) {
          person.first = at;
        }

        person.name = name;
        person.display = display;
        person.bot = bot;
        person.last = at;
        person.count += 1;
        person.room = room;
        if (!h.is_empty(avatar)) {
          person.avatar = avatar;
        }
      }
    }
    if (this.host.boolean("places") && !h.is_empty(room)) {
      let place = h.entry(this.places, room).$or_insert_with(() => new Place());
      if (!h.is_empty(room_name)) {
        place.name = room_name;
      }

      place.dm = dm;
      place.last = at;
      place.count += 1;
    }

    let most = h.integer(Math.max(hostLib.integer(this.host, "most"), 100));
    while (h.len(this.people) > most) {
      let oldest = h.map(
        h.min_by_key(h.iter(this.people), (arg4) => {
          let p = arg4[1];
          return p.last;
        }),
        (arg3) => {
          let id = arg3[0];
          return h.clone(id);
        },
      );
      {
        const value5 = oldest;
        if (value5 != null) {
          let id = value5;
          h.remove(this.people, id);
        } else if (value5 == null) {
          break;
        }
      }
    }

    if (!this.dirty) {
      this.dirty = true;
      h.timers_after(20_000, "save");
    }
  }
  $matching() {
    let search = this.search.trim().toLowerCase();
    let found = h.collect(
      h.filter(h.iter(this.people), (arg6) => {
        let id = arg6[0];
        let p = arg6[1];
        return (
          h.is_empty(search) ||
          h.contains(id, search) ||
          h.contains(p.name.toLowerCase(), search) ||
          h.contains(p.display.toLowerCase(), search)
        );
      }),
    );
    h.sort_by(found, (a, b) => h.cmp(b[1].last, a[1].last));
    return found;
  }
  $person_row(id, p) {
    let row = uiLib.list_row(p.avatar, p.name, id, true, [
      uiLib.small(uiLib.icon_button(`profile.${id}`, "user", "View profile")),
    ]);
    row["id"] = `copy-user.${id}`;
    let username7;
    if (h.is_empty(p.display)) {
      username7 = h.as_str(p.name);
    } else {
      username7 = h.as_str(p.display);
    }

    return uiLib.tip(row, `${username7}, updated at ${day(p.last)}`);
  }
  $group_of(p) {
    const value8 = textLib.room_parts(p.room);
    if (
      value8 != null &&
      (() => {
        let server = value8[0];
        return !h.equal(server, "@me");
      })()
    ) {
      let server = value8[0];
      return server;
    } else {
      return "dm";
    }
  }
  $grouped(people, room) {
    let groups = Object.create(null);
    for (const item9 of h.items(people)) {
      let id = item9[0];
      let p = item9[1];
      h.append(h.entry(groups, this.$group_of(p)).$or_default(), [id, p]);
    }
    let groups10 = h.collect(h.iter(groups));
    h.sort_by(groups10, (a, b) => h.cmp(h.len(b[1]), h.len(a[1])));
    let tree = [];
    for (const item11 of h.items(groups10)) {
      let group = item11[0];
      let people12 = item11[1];
      if (h.equal(room, 0)) {
        tree = h.append(
          tree,
          uiLib.row([uiLib.muted("More are kept than this shows: search for them, or export them all.")]),
        );
        break;
      }

      h.sort_by(people12, (a, b) => h.cmp(b[1].last, a[1].last));
      if (h.equal(group, "dm")) {
        tree = h.append(tree, uiLib.row([uiLib.heading("Direct Messages")]));
      } else {
        let name = h.otherwise(h.clone(h.get(this.servers, group)), () => `Server ${group}`);
        tree = h.append(
          tree,
          uiLib.row([uiLib.heading(name), uiLib.link(`copy-server.${group}`, `(${group})`)]),
        );
      }

      let cells = h.collect(
        h.map(h.iter(people12).take(room), (arg13) => {
          let id = arg13[0];
          let p = arg13[1];
          return this.$person_row(id, p);
        }),
      );
      room -= h.len(cells);
      tree = h.append(tree, uiLib.row([uiLib.grid(2, cells)]));
    }
    return tree;
  }
  $page() {
    let tree = [
      uiLib.row([
        uiLib.text(
          "Provides a list of users who wrote in the conversations you opened or received, grouped by the server they were last seen in",
        ),
      ]),
      uiLib.row([uiLib.input("search", "Filter by tag, username", this.search)]),
    ];
    if (!h.is_empty(this.search.trim())) {
      let found = this.$matching();
      let cells = h.collect(
        h.map(h.iter(found).take(SHOWN), (arg14) => {
          let id = arg14[0];
          let p = arg14[1];
          return this.$person_row(id, p);
        }),
      );
      if (!h.is_empty(cells)) {
        tree = h.append(tree, uiLib.row([uiLib.grid(2, cells)]));
      }

      if (h.len(found) > SHOWN) {
        tree = h.append(
          tree,
          uiLib.row([uiLib.muted(`${h.len(found) - SHOWN} more: type more to narrow it down.`)]),
        );
      }
    }

    let people = h.collect(h.iter(this.people));
    if (h.is_empty(people)) {
      tree = h.append(tree, uiLib.row([uiLib.text("It's empty right now")]));
    }

    tree = h.extended(tree, this.$grouped(people, GROUPED));
    let data = [
      uiLib.row([
        uiLib.setting(
          "Export",
          "Saves everyone and every conversation to a JSON file.",
          uiLib.small(uiLib.secondary("export", "Export to a file")),
        ),
      ]),
    ];
    if (this.confirming) {
      data = h.append(
        data,
        uiLib.row([
          uiLib.setting_with("Forget everyone and every conversation?", "This can't be undone.", [
            uiLib.small(uiLib.secondary("keep", "Keep them")),
            uiLib.small(uiLib.danger("forget", "Forget everything")),
          ]),
        ]),
      );
    } else {
      data = h.append(
        data,
        uiLib.row([
          uiLib.setting(
            "Forget everything",
            "Clears every person and conversation kept here.",
            uiLib.small(uiLib.secondary("forget", "Forget")),
          ),
        ]),
      );
    }

    tree = h.extended(tree, uiLib.group("Your data", data));
    tree = h.append(tree, uiLib.row([uiLib.settings_form([])]));
    uiLib.set_slot("settings.page", uiLib.tree(tree));
  }
  $servers_answered(answer) {
    let value15 = answer;
    if (!(h.has(value15, "ok") && Array.isArray(value15.ok))) {
      return false;
    }
    let servers = value15.ok;
    for (const item16 of h.items(servers)) {
      let server = item16;
      {
        let value17;
        let id;
        let name;
        if (
          ((value17 = [h.as_str(server?.["id"]), h.as_str(server?.["name"])]),
          value17[0] != null && value17[1] != null) &&
          ((id = value17[0]), true) &&
          ((name = value17[1]), true)
        ) {
          h.insert(this.servers, id, name);
        }
      }
    }
    return true;
  }
  $export() {
    let people = h.collect(
      h.map(h.iter(this.people), (arg18) => {
        let id = arg18[0];
        let p = arg18[1];
        return {
          id: id,
          name: p.name,
          display_name: p.display,
          bot: p.bot,
          first_seen: p.first,
          last_seen: p.last,
          messages_seen: p.count,
          last_conversation: p.room,
        };
      }),
    );
    let places = h.collect(
      h.map(h.iter(this.places), (arg19) => {
        let id = arg19[0];
        let p = arg19[1];
        return { id: id, name: p.name, dm: p.dm, last_seen: p.last, messages_seen: p.count };
      }),
    );
    let text = h.json_to_string_pretty({ people: people, conversations: places }) ?? "";
    hostLib.post("files.save", { name: "i-remember-you.json", text: text });
  }
  $copy(id, said) {
    const value20 = this.host.ask("clipboard.write", { text: id }, "copy");
    if (value20 != null && h.has(value20, "denied")) {
      let reason = value20.error?.message ?? value20.denied?.reason;
      uiLib.toast(`Couldn't copy: ${reason}`);
    } else if (value20 != null && h.has(value20, "error")) {
      let message = value20.error?.message ?? value20.denied?.reason;
      uiLib.toast(`Couldn't copy: ${message}`);
    } else {
      uiLib.toast(said);
    }
  }
  $forget() {
    this.people = h.clear(this.people);
    this.places = h.clear(this.places);
    hostLib.remove(this.host, "people");
    hostLib.remove(this.host, "places");
    this.dirty = false;
    this.confirming = false;
    this.$page();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$load();
    {
      let answer = this.host.ask("servers.list", {}, "servers");
      if (answer != null) {
        this.$servers_answered(answer);
      }
    }
    this.$page();
    return undefined;
  }
  $deactivate(_ctx) {
    this.$save();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item22 of h.items(answers.replies)) {
      let tag = item22[0];
      let answer = item22[1];
      if (h.equal(tag, "servers") && this.$servers_answered(answer)) {
        this.$page();
      }

      {
        let value23;
        let why;
        if (
          h.equal(tag, "copy") &&
          ((value23 = answer), h.has(value23, "denied") || h.has(value23, "error")) &&
          ((why = value23.error?.message ?? value23.denied?.reason), true)
        ) {
          uiLib.toast(`Couldn't copy: ${why}`);
        }
      }
    }
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "save")) {
      this.$save();
    }

    return undefined;
  }
  $event(_ctx, event) {
    {
      const value24 = event;
      if (value24?.kind === "message_create") {
        let value25 = h.message(event);
        if (!(value25 != null)) {
          return undefined;
        }
        let message = value25;
        let who = !message.author.own
          ? (() => [
              h.clone(message.author.id),
              h.clone(message.author.name),
              h.clone(message.author.display_name) ?? "",
              message.author.bot,
              h.filter(h.clone(message.author.avatar), (avatar) => h.starts_with(avatar, "https://")) ?? "",
            ])()
          : undefined;
        this.$see(message.room, event.at, who, "");
      } else if (value24?.kind === "room_selected") {
        let value26;
        let room;
        let view;
        if (
          ((value26 = [event.room, event.payload]), value26[0] != null && value26[1] != null) &&
          ((room = value26[0]), true) &&
          ((view = value26[1]), true) &&
          textLib.room_parts(room) != null
        ) {
          this.$load();
          if (this.host.boolean("places") && (!this.host.boolean("dms_only") || textLib.is_dm(room))) {
            let place = h.entry(this.places, room).$or_insert_with(() => new Place());
            place.name = view.name;
            place.dm = textLib.is_dm(room);
            place.last = event.at;
            this.dirty = true;
            h.timers_after(20_000, "save");
          }
        }
      } else {
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    this.$load();
    {
      let value27;
      let slot;
      let id;
      let value;
      if (
        ((value27 = input), value27?.kind === "widget") &&
        ((slot = value27.slot), true) &&
        ((id = value27.id), true) &&
        ((value = value27.value), true)
      ) {
        const value28 = h.as_str(id);
        if (value28 === "search" && (() => h.equal(slot, "settings.page"))()) {
          this.search = value;
          this.$page();
        } else if (value28 === "export") {
          this.$export();
        } else if (true && (() => h.starts_with(id, "profile."))()) {
          uiLib.open_profile(h.trim_start_matches(id, "profile."), undefined);
        } else if (true && (() => h.starts_with(id, "copy-user."))()) {
          this.$copy(h.trim_start_matches(id, "copy-user."), "User ID copied to clipboard");
        } else if (true && (() => h.starts_with(id, "copy-server."))()) {
          this.$copy(h.trim_start_matches(id, "copy-server."), "Server ID copied to clipboard");
        } else if (value28 === "forget" && (() => !this.confirming)()) {
          this.confirming = true;
          this.$page();
        } else if (value28 === "forget") {
          this.$forget();
        } else if (value28 === "keep") {
          this.confirming = false;
          this.$page();
        } else {
        }
      }
    }
  }
  $command(_ctx, command) {
    this.$load();
    if (h.equal(command.name, "remember-forget")) {
      this.$forget();
      return { notice: { text: "Forgot everyone and every conversation" } };
    }

    this.search = command.options["search"] ?? "";
    this.$page();
    let found = this.$matching();
    let rows = [uiLib.row([uiLib.title("I Remember You")])];
    if (h.is_empty(found)) {
      rows = h.append(rows, uiLib.row([uiLib.text("It's empty right now")]));
    } else {
      rows = h.extended(rows, this.$grouped(found, 15));
    }

    uiLib.dialog(uiLib.tree(rows));
    return "none";
  }
}
const plugin = new Remember();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  deactivate() {
    return { state: plugin.$deactivate({}) };
  },
  input(input) {
    plugin.$input(input, input);
  },
  command(command) {
    return plugin.$command({}, command);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
