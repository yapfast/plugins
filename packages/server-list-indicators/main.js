import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as lookLib from "../../kit/look";
import * as railLib from "../../kit/rail";
export const REFRESH = "refresh";
export const FRIENDS = "friends";
export const SERVERS = "servers";
export const CHUNK = 200;
export function counts(status, idle, dnd) {
  const value1 = status;
  if (value1 === "online") {
    return true;
  } else if (value1 === "idle") {
    return idle;
  } else if (value1 === "dnd") {
    return dnd;
  } else {
    return false;
  }
}
export function person_online(platforms, idle, dnd) {
  return h.is_some_and(h.as_object(platforms), (clients) =>
    h.any(h.filter_map(h.values(clients), h.as_str), (status) => counts(status, idle, dnd)),
  );
}
export class ServerListIndicators {
  host = new hostLib.Host();
  friends = [];
  online = 0;
  waiting = 0;
  online_now = undefined;
  servers = undefined;
  shown = [];
  $wants(which) {
    const value2 = h.as_str(this.host.string("mode"));
    if (value2 === "both") {
      return true;
    } else if (value2 === "server") {
      return h.equal(which, SERVERS);
    } else {
      return h.equal(which, FRIENDS);
    }
  }
  $draw() {
    let now = [];
    for (const item3 of h.items([
      [FRIENDS, this.online_now, "online", "Friends online"],
      [SERVERS, this.servers, "servers", "Servers"],
    ])) {
      let which = item3[0];
      let count = item3[1];
      let noun = item3[2];
      let label = item3[3];
      let mark4;
      if (this.$wants(which)) {
        let words = h.map_or_else(
          count,
          () => label,
          (n) => `${n} ${noun}`,
        );
        let mark = railLib.PlaceMark.rail_item(which).$name(words).$tooltip(words);
        {
          let n = count;
          if (n != null) {
            mark = mark.$badge(
              lookLib.MemberBadge.new_(
                h.to_string(n),
                (() => {
                  if (h.equal(which, FRIENDS)) {
                    return "success";
                  } else {
                    return "accent";
                  }
                })(),
              ),
            );
          }
        }
        mark4 = mark;
      } else {
        mark4 = railLib.PlaceMark.rail_item(which).$hidden(true);
      }

      now = h.append(now, [which, h.clone(mark4.$request().payload)]);
      if (
        !h.any(h.iter(this.shown), (arg6) => {
          let w = arg6[0];
          let p = arg6[1];
          return h.equal(w, which) && h.equal(p, mark4.$request().payload);
        })
      ) {
        mark4.$send();
      }
    }
    this.shown = now;
  }
  $read() {
    if (this.$wants(SERVERS)) {
      let answer = this.host.ask("servers.list", {}, "servers");
      if (answer != null) {
        this.$reply("servers", answer);
      }
    }

    if (this.$wants(FRIENDS)) {
      let answer = this.host.ask("people.friends", {}, "friends");
      if (answer != null) {
        this.$reply("friends", answer);
      }
    }

    h.timers_after(Number(this.$refresh()) * 1000, REFRESH);
  }
  $refresh() {
    return h.integer(h.clamp(hostLib.integer(this.host, "refresh_seconds"), 15, 600));
  }
  $reply(tag, answer) {
    let value9 = answer;
    if (!(h.has(value9, "ok") && Array.isArray(value9.ok))) {
      return;
    }
    let list = value9.ok;
    {
      const value10 = tag;
      if (value10 === "servers") {
        this.servers = h.len(list);
        this.$draw();
      } else if (value10 === "friends") {
        this.friends = h.collect(
          h.filter_map(h.iter(list), (one) => h.map(h.as_str(one?.["id"]), h.to_owned)),
        );
        this.online = 0;
        this.waiting = 0;
        let chunks = h.collect(h.map(h.chunks(this.friends, CHUNK), h.clone));
        if (h.is_empty(chunks)) {
          this.online_now = 0;
          this.$draw();
        }

        for (const item11 of h.items(h.enumerate(h.iter(chunks)))) {
          let index = item11[0];
          let people = item11[1];
          this.waiting += 1;
          {
            let answer13 = this.host.ask("people.platforms", { people: people }, `platforms.${index}`);
            if (answer13 != null) {
              this.$reply(`platforms.${index}`, answer13);
            }
          }
        }
      } else if (true && (() => h.starts_with(tag, "platforms."))()) {
        let value14 = [this.host.boolean("count_idle"), this.host.boolean("count_dnd")];
        let idle = value14[0];
        let dnd = value14[1];
        this.online += h.filter(h.iter(list), (one) => person_online(one?.["platforms"], idle, dnd)).count();
        this.waiting = h.saturating_sub(this.waiting, 1);
        if (h.equal(this.waiting, 0)) {
          this.online_now = this.online;
          this.$draw();
        }
      } else {
      }
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$draw();
    this.$read();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item15 of h.items(answers.replies)) {
      let tag = item15[0];
      let answer = item15[1];
      this.$reply(tag, answer);
    }
    if (answers.touched()) {
      this.$draw();
      this.$read();
    }
  }
  $input(_ctx, input) {
    let value16;
    let action;
    if (
      ((value16 = input), value16?.kind === "menu") &&
      ((action = value16.action), true) &&
      (h.equal(action, FRIENDS) || h.equal(action, SERVERS))
    ) {
      this.$read();
    }
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, REFRESH)) {
      this.$read();
    }

    return undefined;
  }
}
const plugin = new ServerListIndicators();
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
