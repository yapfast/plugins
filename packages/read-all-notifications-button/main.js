import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const SERVERS = "read.servers";
export const ROOMS = "read.rooms";
export function pick(servers, plan_mode, off, only, muted) {
  return h.collect(
    h.map(
      h.filter(
        h.filter(h.iter(servers), (server) => muted || !server.muted),
        (server) => {
          const value1 = plan_mode;
          if (value1 === "leave_out") {
            return !h.contains(off, server.id);
          } else if (value1 === "only") {
            return h.contains(only, server.id);
          } else {
            return true;
          }
        },
      ),
      (server) => h.clone(server.id),
    ),
  );
}
export function server_ids(value) {
  let all2;
  {
    const value3 = value;
    if (value3 != null && Array.isArray(value3)) {
      let items = value3;
      all2 = h.collect(h.filter_map(h.iter(items), (item) => h.map(h.as_str(item), h.to_owned)));
    } else if (
      value3 != null &&
      typeof value3 === "string" &&
      (() => {
        let one = value3;
        return !h.is_empty(one);
      })()
    ) {
      let one = value3;
      all2 = [one];
    } else {
      all2 = [];
    }
  }
  return h.collect(h.map(h.iter(all2), (id) => textLib.server_id(id)));
}
export function servers_of(answer) {
  try {
    let value4 = answer;
    if (!(h.has(value4, "ok") && Array.isArray(value4.ok))) {
      return undefined;
    }
    let servers = value4.ok;
    return h.collect(
      h.filter_map(h.iter(servers), (server) => {
        try {
          return Object.assign(new Server(), {
            id: h.requireValue(h.as_str(server?.["id"])),
            muted: h.as_bool(server?.["muted"]) ?? false,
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
export function direct_messages(answer) {
  let value5 = answer;
  if (!(h.has(value5, "ok") && Array.isArray(value5.ok))) {
    return undefined;
  }
  let rooms = value5.ok;
  return h.collect(
    h.filter_map(
      h.filter(h.iter(rooms), (room) => h.equal(room?.["dm"], true)),
      (room) => h.map(h.as_str(room?.["id"]), h.to_owned),
    ),
  );
}
export function count(n, one, many) {
  if (h.equal(n, 1)) {
    return `1 ${one}`;
  } else {
    return `${n} ${many}`;
  }
}
export function mark(rooms) {
  let done = 0;
  for (const item6 of h.items(rooms)) {
    let room = item6;
    {
      const value7 = h.call_send("discord.mark_read", { room: room });
      if (!h.failed(value7) && h.has(value7, "denied")) {
        let reason = value7.error?.message ?? value7.denied?.reason;
        return h.error(reason);
      } else if (!h.failed(value7) && h.has(value7, "error")) {
        let message = value7.error?.message ?? value7.denied?.reason;
        return h.error(message);
      } else {
        done += 1;
      }
    }
  }
  return done;
}
export class Server {
  id = "";
  muted = false;
}
export class Plan {
  servers = false;
  muted = false;
  dms = false;
  mode = "";
  off = [];
  only = [];
  report = false;
}
export class Run {
  plan = new Plan();
  servers = undefined;
  rooms = undefined;
}
export class ReadAll {
  host = new hostLib.Host();
  run = undefined;
  asking = undefined;
  $plan(what) {
    let value9 = (() => {
      const value8 = h.as_str(what.trim().toLowerCase());
      if (value8 === "servers" || value8 === "server") {
        return [true, false];
      } else if (value8 === "dms" || value8 === "dm") {
        return [false, true];
      } else if (value8 === "all" || value8 === "both") {
        return [true, true];
      } else {
        return [this.host.boolean("servers"), this.host.boolean("dms")];
      }
    })();
    let servers = value9[0];
    let dms = value9[1];
    return Object.assign(new Plan(), {
      servers: servers,
      dms: dms,
      muted: this.host.boolean("muted") || h.eq_ignore_ascii_case(what.trim(), "all"),
      mode: this.host.string("scope_mode"),
      off: server_ids(this.host.setting("servers_off")),
      only: server_ids(this.host.setting("servers_only")),
      report: this.host.boolean("report"),
    });
  }
  $press(what) {
    let plan = this.$plan(what);
    if (this.host.boolean("confirm")) {
      this.asking = plan;
      uiLib.dialog(
        uiLib.tree([
          uiLib.row([uiLib.title("Mark everything read?")]),
          uiLib.row([uiLib.text("Servers and conversations with unread messages lose their unread marks.")]),
          uiLib.dialog_buttons(["ask.cancel", "Cancel"], ["ask.ok", "Mark read"], "primary"),
        ]),
      );
    } else {
      this.$start(plan);
    }
  }
  $start(plan) {
    if (!plan.servers && !plan.dms) {
      if (plan.report) {
        uiLib.toast_icon("Nothing to mark: turn on Servers or Direct messages", "bell-off");
      }

      return;
    }

    let value10 = [plan.servers, plan.dms];
    let want_servers = value10[0];
    let want_rooms = value10[1];
    this.run = Object.assign(new Run(), { plan: plan, servers: undefined, rooms: undefined });
    {
      let value11;
      let answer;
      if (
        want_servers &&
        ((value11 = this.host.ask("servers.list", {}, SERVERS)), value11 != null) &&
        ((answer = value11), true)
      ) {
        this.$listed(SERVERS, answer);
      }
    }
    {
      let value12;
      let answer;
      if (
        want_rooms &&
        ((value12 = this.host.ask("rooms.list", {}, ROOMS)), value12 != null) &&
        ((answer = value12), true)
      ) {
        this.$listed(ROOMS, answer);
      }
    }
  }
  $listed(tag, answer) {
    let value13 = this.run;
    if (!(value13 != null)) {
      return;
    }
    let run = value13;
    {
      const value14 = tag;
      if (value14 === SERVERS) {
        const value15 = servers_of(answer);
        if (value15 != null) {
          let list = value15;
          run.servers = list;
        } else if (value15 == null) {
          return this.$failed(answer);
        }
      } else {
        const value16 = direct_messages(answer);
        if (value16 != null) {
          let list = value16;
          run.rooms = list;
        } else if (value16 == null) {
          return this.$failed(answer);
        }
      }
    }
    if ((run.plan.servers && run.servers == null) || (run.plan.dms && run.rooms == null)) {
      return;
    }

    let value17 = h.take(this.run, (v) => (this.run = undefined));
    if (!(value17 != null)) {
      return;
    }
    let run18 = value17;
    let ids =
      h.map(run18.servers, (list) =>
        pick(list, run18.plan.mode, run18.plan.off, run18.plan.only, run18.plan.muted),
      ) ?? "";
    let rooms = run18.rooms ?? "";
    let value19 = [mark(ids), mark(rooms)];
    let servers = value19[0];
    let chats = value19[1];
    if (!run18.plan.report) {
      return;
    }

    {
      const value20 = [servers, chats];
      if (h.failed(value20[0]) || h.failed(value20[1])) {
        let reason = value20[1].failure;
        uiLib.toast_icon(`Couldn't mark everything read: ${reason}`, "bell-off");
      } else if (!h.failed(value20[0]) && value20[0] === 0 && !h.failed(value20[1]) && value20[1] === 0) {
        uiLib.toast_icon("Nothing to mark", "check");
      } else if (!h.failed(value20[0]) && !h.failed(value20[1]) && value20[1] === 0) {
        let s = value20[0];
        uiLib.toast_icon(`Marked ${count(s, "server", "servers")} read`, "check");
      } else if (!h.failed(value20[0]) && value20[0] === 0 && !h.failed(value20[1])) {
        let c = value20[1];
        uiLib.toast_icon(`Marked ${count(c, "conversation", "conversations")} read`, "check");
      } else if (!h.failed(value20[0]) && !h.failed(value20[1])) {
        let s = value20[0];
        let c = value20[1];
        uiLib.toast_icon(
          `Marked ${count(s, "server", "servers")} and ${count(c, "conversation", "conversations")} read`,
          "check",
        );
      }
    }
  }
  $failed(answer) {
    let reason21;
    {
      const value22 = answer;
      if (h.has(value22, "error") || h.has(value22, "denied")) {
        let message = value22.error?.message ?? value22.denied?.reason;
        reason21 = h.clone(message);
      } else {
        reason21 = "Yapfast didn't answer";
      }
    }
    {
      let value23;
      let run;
      if (
        ((value23 = h.take(this.run, (v) => (this.run = undefined))), value23 != null) &&
        ((run = value23), true) &&
        run.plan.report
      ) {
        uiLib.toast_icon(`Couldn't mark everything read: ${reason21}`, "bell-off");
      }
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item24 of h.items(answers.replies)) {
      let tag = item24[0];
      let answer = item24[1];
      if (h.equal(tag, SERVERS) || h.equal(tag, ROOMS)) {
        this.$listed(tag, answer);
      }
    }
  }
  $command(_ctx, command) {
    let what = command.options["what"] ?? "";
    this.$press(what);
    return "none";
  }
  $input(_ctx, input) {
    const value25 = input;
    if (
      value25?.kind === "menu" &&
      (() => {
        let action = value25.action;
        return h.equal(action, "read_all");
      })()
    ) {
      let action = value25.action;
      this.$press("");
    } else if (
      value25?.kind === "widget" &&
      (() => {
        let slot = value25.slot;
        let id = value25.id;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value25.slot;
      let id = value25.id;
      {
        const value26 = h.as_str(id);
        if (value26 === "ask.ok") {
          uiLib.clear_slot("dialog");
          {
            let plan = h.take(this.asking, (v) => (this.asking = undefined));
            if (plan != null) {
              this.$start(plan);
            }
          }
        } else if (value26 === "ask.cancel") {
          uiLib.clear_slot("dialog");
          this.asking = undefined;
        } else {
        }
      }
    } else {
    }
  }
}
const plugin = new ReadAll();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  command(command) {
    return plugin.$command({}, command);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
