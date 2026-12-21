import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export function time_of_day(at, offset_minutes) {
  let minutes = h.rem_euclid(Math.trunc(h.integer(Math.trunc(at / 1000)) / 60) + offset_minutes, 1440);
  return `${h.format(Math.trunc(minutes / 60), "02")}:${h.format(minutes % 60, "02")}`;
}
export const SHOWN = 250;
export const SETTLE_MS = 20_000;
export function known(answer, picture) {
  try {
    let value1 = answer;
    if (!(h.has(value1, "ok") && Array.isArray(value1.ok))) {
      return undefined;
    }
    let items = value1.ok;
    return h.dictionary(
      h.filter_map(h.iter(items), (item) => {
        try {
          let id = h.requireValue(h.as_str(item?.["id"]));
          let name = h.as_str(item?.["display_name"]) ?? h.as_str(item?.["name"]) ?? id;
          let picture2 = h.filter(h.as_str(item[picture]), (p) => h.starts_with(p, "https://")) ?? "";
          return [
            id,
            Object.assign(Object.create(null), { name: name, ...(picture2 ? { picture: picture2 } : {}) }),
          ];
        } catch (error) {
          return h.propagate(error);
        }
      }),
    );
  } catch (error) {
    return h.propagate(error);
  }
}
export function gone(before, now) {
  if (h.is_empty(now)) {
    return [];
  }

  return h.collect(
    h.map(
      h.filter(h.iter(before), (arg5) => {
        let id = arg5[0];
        return !h.contains_key(now, id);
      }),
      (arg3) => {
        let known4 = arg3[1];
        return known4;
      },
    ),
  );
}
export function what(kind, payload) {
  return (() => {
    const value6 = kind;
    if (value6 === "relationship_remove" && (() => h.equal(payload?.["was"], "friend"))()) {
      return ["friend_removed", "{user} removed you as a friend."];
    } else if (value6 === "relationship_remove") {
      return ["request_gone", "A friend request from {user} has been removed."];
    } else if (value6 === "server_remove") {
      return ["server_gone", "You were removed from the server {user}."];
    } else if (value6 === "group_dm_remove") {
      return ["group_gone", "You were removed from the group {user}."];
    } else if (value6 === "relationship_add") {
      return ["friend_added", "{user} is your friend now."];
    } else if (value6 === "relationship_request" && (() => h.equal(payload?.["incoming"], true))()) {
      return ["request_in", "{user} sent you a friend request."];
    } else {
      return undefined;
    }
  })();
}
export class Notifier {
  host = new hostLib.Host();
  names = Object.create(null);
  avatars = Object.create(null);
  shown = "";
  friends_now = undefined;
  servers_now = undefined;
  compared = false;
  offset = 0;
  $tell(words, at, picture, person) {
    let how = this.host.string("how");
    if (h.equal(how, "notify") || h.equal(how, "both")) {
      hostLib.post("notify.send", { text: words });
    }

    let picture7;
    if (h.starts_with(picture ?? "", "https://")) {
      picture7 = picture;
    } else {
      picture7 = "";
    }

    let round = !h.is_empty(person);
    if (h.equal(how, "toast") || h.equal(how, "both")) {
      let row8;
      if (h.is_empty(person)) {
        row8 = uiLib.list_row(picture7, words, "", false, []);
      } else {
        row8 = uiLib.list_choice("profile", picture7, words, "", true, false);
      }

      row8["width"] = 40;
      row8["round"] = round;
      this.shown = person;
      uiLib.set_slot("toast", uiLib.tree([uiLib.row([row8])]));
    }

    if (this.host.boolean("notices")) {
      uiLib.notice(words);
    }

    let keep = h.integer(h.clamp(hostLib.integer(this.host, "keep"), 0, 1000));
    if (keep > 0) {
      let log = hostLib.get(this.host, "log") ?? [];
      log = h.append(log, [at, words, picture7, round]);
      let over = h.saturating_sub(h.len(log), keep);
      h.drain(log, h.range(0, over));
      hostLib.put(this.host, "log", log);
    }
  }
  $name(person) {
    return h.otherwise(h.clone(h.get(this.names, person)), () => `User ${person}`);
  }
  $ask(method, payload, tag) {
    let answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.$reply(tag, answer);
    }
  }
  $reply(tag, answer) {
    let parts = h.splitn(tag, 3, "|");
    let value10 = [parts.next(), parts.next(), parts.next()];
    if (!(value10[0] != null && value10[1] != null && value10[2] != null)) {
      return;
    }
    let person = value10[0];
    let words = value10[1];
    let at = value10[2];
    {
      let value11;
      let value;
      if (((value11 = answer), h.has(value11, "ok")) && ((value = value11.ok), true)) {
        {
          let value12;
          let name;
          if (
            ((value12 = h.as_str(value?.["display_name"]) ?? h.as_str(value?.["name"])), value12 != null) &&
            ((name = value12), true)
          ) {
            h.insert(this.names, person, name);
          }
        }
        {
          let value13;
          let avatar;
          if (((value13 = h.as_str(value?.["avatar"])), value13 != null) && ((avatar = value13), true)) {
            h.insert(this.avatars, person, avatar);
          }
        }
      }
    }
    let line = h.replace(words, "{user}", this.$name(person));
    let avatar = h.clone(h.get(this.avatars, person)) ?? "";
    this.$tell(line, h.parse(at) ?? 0, avatar, person);
  }
  $page() {
    let rows = uiLib.group("General", [
      uiLib.row([uiLib.settings_form(["notices", "offline_removals", "how", "keep"])]),
    ]);
    rows = h.extended(
      rows,
      uiLib.group("Removed", [
        uiLib.row([uiLib.settings_form(["friend_removed", "request_gone", "server_gone", "group_gone"])]),
      ]),
    );
    rows = h.extended(
      rows,
      uiLib.group("Added", [uiLib.row([uiLib.settings_form(["friend_added", "request_in"])])]),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $read_lists() {
    this.friends_now = undefined;
    this.servers_now = undefined;
    for (const item14 of h.items([
      ["people.friends", "snap.friends"],
      ["servers.list", "snap.servers"],
    ])) {
      let method = item14[0];
      let tag = item14[1];
      {
        let answer = this.host.ask(method, {}, tag);
        if (answer != null) {
          this.$listed(tag, answer);
        }
      }
    }
  }
  $listed(tag, answer) {
    {
      const value16 = tag;
      if (value16 === "snap.friends") {
        this.friends_now = known(answer, "avatar") ?? "";
      } else if (value16 === "snap.servers") {
        this.servers_now = known(answer, "icon") ?? "";
      } else {
        return;
      }
    }
    let value17 = [h.clone(this.friends_now), h.clone(this.servers_now)];
    if (!(value17[0] != null && value17[1] != null)) {
      return;
    }
    let friends = value17[0];
    let servers = value17[1];
    let before = hostLib.get(this.host, "snapshot") ?? new Snapshot();
    if (!this.compared) {
      this.compared = true;
      if (this.host.boolean("offline_removals")) {
        if (this.host.boolean("friend_removed")) {
          for (const item18 of h.items(gone(before.friends, friends))) {
            let friend = item18;
            this.$tell(
              `You are no longer friends with ${friend.name}.`,
              hostLib.now_ms(),
              friend.picture,
              "",
            );
          }
        }

        if (this.host.boolean("server_gone")) {
          for (const item19 of h.items(gone(before.servers, servers))) {
            let server = item19;
            this.$tell(
              `You are no longer in the server ${server.name}.`,
              hostLib.now_ms(),
              server.picture,
              "",
            );
          }
        }
      }
    }

    let friends20;
    if (h.is_empty(friends)) {
      friends20 = before.friends;
    } else {
      friends20 = friends;
    }

    let servers21;
    if (h.is_empty(servers)) {
      servers21 = before.servers;
    } else {
      servers21 = servers;
    }

    hostLib.put(
      this.host,
      "snapshot",
      Object.assign(new Snapshot(), { friends: friends20, servers: servers21 }),
    );
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$page();
    {
      let value22;
      let value;
      if (
        ((value22 = this.host.ask("app.locale", {}, "locale")), value22 != null && h.has(value22, "ok")) &&
        ((value = value22.ok), true)
      ) {
        this.offset = h.as_i64(value?.["utc_offset_minutes"]) ?? 0;
      }
    }
    hostLib.post("timers.after", { interval_ms: SETTLE_MS, tag: "offline" });
    return undefined;
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "offline")) {
      this.$read_lists();
    }

    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item23 of h.items(answers.replies)) {
      let tag = item23[0];
      let answer = item23[1];
      if (h.starts_with(tag, "snap.")) {
        this.$listed(tag, answer);
      } else {
        if (h.equal(tag, "locale")) {
          let value24;
          let value;
          if (((value24 = answer), h.has(value24, "ok")) && ((value = value24.ok), true)) {
            this.offset = h.as_i64(value?.["utc_offset_minutes"]) ?? 0;
          }
        } else {
          this.$reply(tag, answer);
        }
      }
    }
  }
  $event(_ctx, event) {
    if (this.compared) {
      this.$read_lists();
    }

    let value25 = what(h.to_string(event.kind), event.payload);
    if (!(value25 != null)) {
      return undefined;
    }
    let setting = value25[0];
    let words = value25[1];
    if (!this.host.boolean(setting)) {
      return undefined;
    }

    let payload = event.payload;
    let person = h.as_str(payload?.["person"]) ?? "";
    {
      let value26;
      let picture;
      if (
        ((value26 = h.filter(h.as_str(payload?.["avatar"]), (arg27) => !h.is_empty(person))),
        value26 != null) &&
        ((picture = value26), true)
      ) {
        h.insert(this.avatars, h.clone(person), picture);
      }
    }
    {
      let value28;
      let name;
      if (
        ((value28 = h.filter(h.as_str(payload?.["name"]), (name) => !h.is_empty(name))), value28 != null) &&
        ((name = value28), true)
      ) {
        if (!h.is_empty(person)) {
          h.insert(this.names, h.clone(person), name);
        }

        let picture =
          h.otherwise(h.map(h.as_str(payload?.["icon"]), h.to_owned), () =>
            h.clone(h.get(this.avatars, person)),
          ) ?? "";
        let line = h.replace(words, "{user}", name);
        this.$tell(line, event.at, picture, person);
        return undefined;
      }
    }
    if (h.contains_key(this.names, person)) {
      let line = h.replace(words, "{user}", this.$name(person));
      let avatar = h.clone(h.get(this.avatars, person)) ?? "";
      this.$tell(line, event.at, avatar, person);
    } else {
      let tag = `${person}|${words}|${event.at}`;
      this.$ask("people.get", { person: person }, tag);
    }

    return undefined;
  }
  $input(_ctx, input) {
    {
      let value29;
      let slot;
      let id;
      if (
        ((value29 = input), value29?.kind === "widget") &&
        ((slot = value29.slot), true) &&
        ((id = value29.id), true) &&
        h.equal(slot, "settings.page")
      ) {
        if (h.equal(id, "#opened")) {
          this.$page();
        }

        return;
      }
    }
    {
      let value30;
      let id;
      if (
        ((value30 = input), value30?.kind === "widget") &&
        ((id = value30.id), true) &&
        h.equal(id, "profile") &&
        !h.is_empty(this.shown)
      ) {
        uiLib.open_profile(this.shown, undefined);
      }
    }
  }
  $command(_ctx, command) {
    if (h.equal(command.name, "relationships-clear")) {
      hostLib.remove(this.host, "log");
      return { notice: { text: "Cleared the log" } };
    }

    let log = hostLib.get(this.host, "log") ?? [];
    let rows = [uiLib.row([uiLib.title("Friends and servers lately")])];
    if (h.is_empty(log)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.empty_state(
            "users",
            "Nothing has happened yet",
            "Friends, requests, servers and groups you lose show up here.",
          ),
        ]),
      );
    } else {
      let said31;
      if (h.len(log) > SHOWN) {
        said31 = `The newest ${SHOWN} of ${h.len(log)}, newest first. /relationships-clear forgets them.`;
      } else {
        said31 = "The newest first. /relationships-clear forgets them.";
      }

      rows = h.append(rows, uiLib.row([uiLib.muted(said31)]));
      rows = h.extended(
        rows,
        h.map(h.rev(h.iter(log)).take(SHOWN), (entry) => {
          let value32 = Logged.prototype.$parts.call(
            Array.isArray(entry)
              ? { variant: entry.length === 2 ? "Plain" : "Pictured", data: entry }
              : entry,
          );
          let at = value32[0];
          let words = value32[1];
          let picture = value32[2];
          let round = value32[3];
          let row = uiLib.list_row(picture, words, time_of_day(at, this.offset), round, []);
          row["width"] = 32;
          return uiLib.row([row]);
        }),
      );
    }

    uiLib.dialog(uiLib.tree(rows));
    return "none";
  }
}
export class Known {
  toJSON() {
    const result = { ...this };
    if (h.is_empty(this.picture)) delete result.picture;
    return result;
  }
  name = "";
  picture = "";
}
export class Snapshot {
  friends = Object.create(null);
  servers = Object.create(null);
}
export class Logged {
  $parts() {
    const value33 = this;
    if (value33?.variant === "Pictured") {
      let at = value33.data[0];
      let words = value33.data[1];
      let picture = value33.data[2];
      let round = value33.data[3];
      return [at, words, picture, round];
    } else if (value33?.variant === "Plain") {
      let at = value33.data[0];
      let words = value33.data[1];
      return [at, words, "", true];
    }
  }
}
const plugin = new Notifier();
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
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
