import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const OPTIONS = 64;
export function emoji(name, id) {
  let value1 = [h.trim_matches(name.trim(), ":"), id.trim()];
  let name2 = value1[0];
  let id3 = value1[1];
  if (h.is_empty(id3)) {
    return name2;
  } else {
    return h.discord_Emoji_custom(name2, id3, false).key;
  }
}
export function emojis_of(details) {
  try {
    return h.collect(
      h.filter_map(
        h.filter(h.iter(h.as_array(details?.["emojis"])), (emoji5) => !h.equal(emoji5?.["available"], false)),
        (emoji4) => {
          try {
            return Object.assign(new Emoji(), {
              id: h.requireValue(h.as_str(emoji4?.["id"])),
              name: h.requireValue(h.as_str(emoji4?.["name"])),
              animated: h.equal(emoji4?.["animated"], true),
            });
          } catch (error) {
            return h.propagate(error);
          }
        },
      ),
    );
  } catch (error) {
    return h.propagate(error);
  }
}
export class Emoji {
  id = "";
  name = "";
  animated = false;
  $picture() {
    return `${h.discord_emoji_url(this.id, this.animated)}?size=48`;
  }
}
export class Husk {
  host = new hostLib.Host();
  room = "";
  emojis = Object.create(null);
  servers = [];
  server = "";
  chosen = "";
  $draw() {
    if (this.host.boolean("button")) {
      let label = this.host.string("label");
      let label6;
      if (h.is_empty(label.trim())) {
        label6 = "Husk";
      } else {
        label6 = label;
      }

      uiLib.set_slot(
        "message.actions",
        uiLib.tree([uiLib.row([uiLib.tip(uiLib.icon_button("react", "smile", label6), label6)])]),
      );
    } else {
      uiLib.clear_slot("message.actions");
    }
  }
  $server_emojis(server) {
    {
      let value7;
      let details;
      if (
        !h.contains_key(this.emojis, server) &&
        ((value7 = this.host.ask("servers.details", { server: server }, `details:${server}`)),
        value7 != null && h.has(value7, "ok")) &&
        ((details = value7.ok), true)
      ) {
        h.insert(this.emojis, server, emojis_of(details));
      }
    }
    return h.get(this.emojis, server);
  }
  $open_room() {}
  $emoji_id() {
    let id = this.host.string("emoji_id");
    let name = h.trim_matches(this.host.string("emoji_name").trim(), ":");
    if (!this.host.boolean("find_in_server") || h.is_empty(id.trim())) {
      return id;
    }

    let value9 = h.filter(textLib.room_parts(this.room), (arg8) => {
      let server = arg8[0];
      return !h.equal(server, "@me");
    });
    if (!(value9 != null)) {
      return id;
    }
    let server = value9[0];
    let server10 = server;
    {
      const value11 = h.and_then(this.$server_emojis(server10), (all) =>
        h.find(h.rev(h.iter(all)), (emoji12) => h.equal(emoji12.name, name)),
      );
      if (value11 != null) {
        let found = value11;
        return h.clone(found.id);
      } else if (value11 == null) {
        return id;
      }
    }
  }
  $react(message) {
    this.$open_room();
    let id = this.$emoji_id();
    let emoji13 = emoji(this.host.string("emoji_name"), id);
    if (h.is_empty(emoji13) || h.is_empty(message)) {
      return;
    }

    hostLib.post("messages.react", { room: this.room, message: message, emoji: emoji13, add: true });
  }
  $chosen_server() {
    return h.map(
      h.find(h.iter(this.servers), (arg15) => {
        let name = arg15[1];
        return h.equal(name, this.server);
      }) ?? h.first(this.servers),
      (arg14) => {
        let id = arg14[0];
        return h.clone(id);
      },
    );
  }
  $page() {
    let rows = [uiLib.row([uiLib.settings_form(["find_in_server", "emoji_name", "emoji_id"])])];
    let pick = [];
    if (h.is_empty(this.servers)) {
      pick = h.append(pick, uiLib.row([uiLib.muted("Your servers load here.")]));
    } else {
      let options = h.collect(
        h.map(h.iter(this.servers), (arg16) => {
          let name = arg16[1];
          let icon = arg16[2];
          return [h.clone(name), h.clone(icon)];
        }),
      );
      let server_name17;
      if (
        h.any(h.iter(this.servers), (arg18) => {
          let name = arg18[1];
          return h.equal(name, this.server);
        })
      ) {
        server_name17 = h.clone(this.server);
      } else {
        server_name17 = h.clone(options[0][0]);
      }

      pick = h.append(
        pick,
        uiLib.row([
          uiLib.setting("Server", "", uiLib.picker_with_icons("server", "", options, server_name17)),
        ]),
      );
      {
        const value19 = h.and_then(this.$chosen_server(), (server) => h.get(this.emojis, server));
        if (value19 == null) {
          pick = h.append(pick, uiLib.row([uiLib.muted("Its emoji load here.")]));
        } else if (
          value19 != null &&
          (() => {
            let list = value19;
            return h.is_empty(list);
          })()
        ) {
          let list = value19;
          pick = h.append(pick, uiLib.row([uiLib.muted("This server has no custom emoji.")]));
        } else if (value19 != null) {
          let list = value19;
          {
            let options21 = h.collect(
              h.map(h.iter(list).take(OPTIONS), (emoji20) => [`:${emoji20.name}:`, emoji20.$picture()]),
            );
            let chosen = h.otherwise(
              h.map(
                h.find(h.iter(options21), (arg23) => {
                  let name = arg23[0];
                  return h.equal(name, this.chosen);
                }),
                (arg22) => {
                  let name = arg22[0];
                  return h.clone(name);
                },
              ),
              () => h.clone(options21[0][0]),
            );
            pick = h.append(
              pick,
              uiLib.row([
                uiLib.setting_with("Emoji", "Fills Emoji Name and Emoji ID.", [
                  uiLib.picker_with_icons("emoji", "", options21, chosen),
                  uiLib.small(uiLib.secondary("use", "Use")),
                ]),
              ]),
            );
            if (h.len(list) > OPTIONS) {
              pick = h.append(
                pick,
                uiLib.row([
                  uiLib.muted(`${h.len(list) - OPTIONS} more not shown: type the name and ID for those.`),
                ]),
              );
            }
          }
        }
      }
    }

    rows = h.extended(rows, uiLib.group("Pick from your servers", pick));
    rows = h.append(rows, uiLib.row([uiLib.settings_form(["label", "button"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $servers_answered(answer) {
    try {
      let value24 = answer;
      if (!(h.has(value24, "ok") && Array.isArray(value24.ok))) {
        return;
      }
      let servers = value24.ok;
      this.servers = h.collect(
        h.filter_map(h.iter(servers), (server) => {
          try {
            let icon = h.filter(h.as_str(server?.["icon"]), (icon) => h.starts_with(icon, "https://")) ?? "";
            return [
              h.requireValue(h.as_str(server?.["id"])),
              h.requireValue(h.as_str(server?.["name"])),
              icon,
            ];
          } catch (error) {
            return h.propagate(error);
          }
        }),
      );
      h.sort_by(this.servers, (a, b) => h.cmp(a[1].toLowerCase(), b[1].toLowerCase()));
      this.$ask_chosen();
    } catch (error) {
      return h.propagate(error);
    }
  }
  $ask_chosen() {
    let server = this.$chosen_server();
    if (server != null) {
      this.$server_emojis(server);
    }
  }
  $use_chosen() {
    let value26 = this.$chosen_server();
    if (!(value26 != null)) {
      return;
    }
    let server = value26;
    let value27 = h.get(this.emojis, server);
    if (!(value27 != null)) {
      return;
    }
    let list = value27;
    let found = h.clone(
      h.find(h.iter(list), (emoji28) => h.equal(`:${emoji28.name}:`, this.chosen)) ?? h.first(list),
    );
    let value29 = found;
    if (!(value29 != null)) {
      return;
    }
    let found30 = value29;
    this.host.ask("settings.set", { key: "emoji_name", value: found30.name }, "set");
    this.host.ask("settings.set", { key: "emoji_id", value: found30.id }, "set");
    uiLib.toast(`Husk reacts with :${found30.name}: now`);
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$draw();
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let redraw = false;
    for (const item31 of h.items(answers.replies)) {
      let tag = item31[0];
      let answer = item31[1];
      if (h.equal(tag, "servers")) {
        this.$servers_answered(answer);
        redraw = true;
      } else {
        let value32;
        let server;
        let details;
        if (
          ((value32 = [h.strip_prefix(tag, "details:"), answer]),
          value32[0] != null && h.has(value32[1], "ok")) &&
          ((server = value32[0]), true) &&
          ((details = value32[1].ok), true)
        ) {
          h.insert(this.emojis, server, emojis_of(details));
          redraw = true;
        }
      }
    }
    if (answers.touched()) {
      this.$draw();
      redraw = true;
    }

    if (redraw) {
      this.$page();
    }
  }
  $event(_ctx, event) {
    {
      let value33;
      if (((value33 = event), value33?.kind === "room_selected")) {
        this.room = event.room ?? "";
        {
          let value34;
          let server;
          if (
            this.host.boolean("find_in_server") &&
            ((value34 = h.filter(textLib.room_parts(this.room), (arg35) => {
              let server = arg35[0];
              return !h.equal(server, "@me");
            })),
            value34 != null) &&
            ((server = value34[0]), true)
          ) {
            let server36 = server;
            this.$server_emojis(server36);
          }
        }
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    const value37 = input;
    if (
      value37?.kind === "widget" &&
      (() => {
        let id = value37.id;
        let subject = value37.subject;
        return h.equal(id, "react");
      })()
    ) {
      let id = value37.id;
      let subject = value37.subject;
      this.$react(subject);
    } else if (
      value37?.kind === "menu" &&
      (() => {
        let action = value37.action;
        let target = value37.target;
        return h.equal(action, "husk");
      })()
    ) {
      let action = value37.action;
      let target = value37.target;
      this.$react(target);
    } else if (
      value37?.kind === "widget" &&
      (() => {
        let slot = value37.slot;
        let id = value37.id;
        let value = value37.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value37.slot;
      let id = value37.id;
      let value = value37.value;

      {
        const value38 = h.as_str(id);
        if (value38 === "#opened") {
          let answer = this.host.ask("servers.list", {}, "servers");
          if (answer != null) {
            this.$servers_answered(answer);
          }
        } else if (value38 === "server") {
          this.server = value;
          this.chosen = h.clear(this.chosen);
          this.$ask_chosen();
        } else if (value38 === "emoji") {
          this.chosen = value;
          return;
        } else if (value38 === "use") {
          this.$use_chosen();
        } else {
          return;
        }
      }
      this.$page();
    } else {
    }
  }
}
const plugin = new Husk();
register({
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
