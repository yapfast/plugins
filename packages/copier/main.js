import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export function format(template, vars) {
  let sorted = h.collect(h.iter(vars));
  h.sort_by_key(sorted, (arg1) => {
    let name = arg1[0];
    return -h.len(name);
  });
  let out = h.replace(template, "\\n", "\n");
  for (const item2 of h.items(sorted)) {
    let name = item2[0];
    let value = item2[1];
    out = h.replace(out, `\$${name}`, value);
  }
  return out;
}
export function quote(text) {
  return h.collect(h.map(h.lines(text), (line) => `> ${line}`)).join("\n");
}
export function full_date(ms, offset_minutes) {
  let local = Math.trunc(h.integer(ms) / 1000) + offset_minutes * 60;
  let value3 = [h.div_euclid(local, 86_400), h.rem_euclid(local, 86_400)];
  let days = value3[0];
  let seconds = value3[1];
  let z = days + 719_468;
  let era = h.div_euclid(z, 146_097);
  let doe = z - era * 146_097;
  let yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  let doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  let mp = Math.trunc((5 * doy + 2) / 153);
  let day = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  let month4;
  if (mp < 10) {
    month4 = mp + 3;
  } else {
    month4 = mp - 9;
  }

  let year = yoe + era * 400 + Number(month4 <= 2);
  const MONTHS = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];
  const DAYS = ["Thursday", "Friday", "Saturday", "Sunday", "Monday", "Tuesday", "Wednesday"];
  return `${DAYS[h.integer(h.rem_euclid(days, 7))]}, ${day} ${MONTHS[h.integer(month4 - 1)]} ${year} at ${h.format(Math.trunc(seconds / 3600), "02")}:${h.format(Math.trunc((seconds % 3600) / 60), "02")}`;
}
export function snowflake_ms(id) {
  return h.discord_snowflake_ms(id);
}
export function bare(id) {
  return textLib.discord_id(id) ?? id;
}
export class Copier {
  host = new hostLib.Host();
  room = "";
  options = [];
  title = "";
  template = "";
  vars = [];
  offset_minutes = 0;
  raw_for = "";
  $site() {
    let site = this.host.string("site");
    if (h.is_empty(site)) {
      return "discord.com";
    } else {
      return site;
    }
  }
  $other_site() {
    return !h.equal(this.$site(), "discord.com");
  }
  $custom() {
    let template = this.host.string(this.template);
    return !h.is_empty(this.template) && !h.is_empty(template.trim())
      ? (() => format(template, this.vars))()
      : undefined;
  }
  $var(name, value) {
    let value5 = value;
    {
      const value6 = h.find(h.iter(this.vars), (arg7) => {
        let n = arg7[0];
        return h.equal(n, name);
      });
      if (value6 != null) {
        let slot = value6;
        slot[1] = value5;
      } else if (value6 == null) {
        this.vars = h.append(this.vars, [name, value5]);
      }
    }
  }
  $date(ms) {
    return full_date(ms, this.offset_minutes);
  }
  $show() {
    let rows = [uiLib.row([uiLib.title(this.title)])];
    for (const item8 of h.items(h.enumerate(h.iter(this.options)))) {
      let i = item8[0];
      let label = item8[1][0];
      let text = item8[1][1];
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.list_choice(`c${i}`, "", label, uiLib.clip(h.replace(text, "\n", " "), 100), false, false),
        ]),
      );
    }
    {
      let value9;
      let custom;
      if (((value9 = this.$custom()), value9 != null) && ((custom = value9), true)) {
        rows = h.append(
          rows,
          uiLib.row([
            uiLib.list_choice(
              "custom",
              "",
              "Custom Format",
              uiLib.clip(h.replace(custom, "\n", " "), 100),
              false,
              false,
            ),
          ]),
        );
      }
    }
    uiLib.dialog(uiLib.tree(rows));
  }
  $draw_button() {
    if (this.host.boolean("show_button")) {
      uiLib.set_slot(
        "message.actions",
        uiLib.tree([
          uiLib.row([uiLib.tip(uiLib.icon_button("raw", "copy", "Copy raw message"), "Copy raw message")]),
        ]),
      );
    } else {
      uiLib.clear_slot("message.actions");
    }
  }
  $page() {
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Custom formats", [
      form([
        "user_custom",
        "message_custom",
        "guild_custom",
        "channel_custom",
        "voice_custom",
        "role_custom",
      ]),
    ]);
    rows = h.extended(rows, uiLib.group("Links and text", [form(["show_button", "site"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $open(kind, target) {
    this.options = h.clear(this.options);
    this.vars = h.clear(this.vars);
    this.template = `${(() => {
      if (h.equal(kind, "server")) {
        return "guild";
      } else {
        return kind;
      }
    })()}_custom`;
    let site = this.$site();
    {
      const value10 = kind;
      if (value10 === "message") {
        this.title = "Copy from this message";
        let id = bare(target);
        this.$var("id", h.clone(id));
        {
          let at = snowflake_ms(id);
          if (at != null) {
            let date = this.$date(at);
            this.$var("timestamp", date);
          }
        }
        {
          let value12;
          let channel;
          if (
            ((value12 = textLib.room_parts(this.room)), value12 != null) &&
            ((channel = value12[1]), true)
          ) {
            {
              let value13;
              let link;
              if (
                this.$other_site() &&
                ((value13 = textLib.message_link(this.room, target)), value13 != null) &&
                ((link = value13), true)
              ) {
                this.options = h.append(this.options, [
                  "Message link",
                  h.replacen(link, "https://discord.com/", `https://${site}/`, 1),
                ]);
              }
            }
            let value14 = [channel, textLib.channel_mention(this.room) ?? ""];
            let channel15 = value14[0];
            let mention = value14[1];
            this.$var("channelId", channel15);
            this.$var("channelMention", mention);
          }
        }
        let room = h.clone(this.room);
        this.$ask("messages.get", { room: room, message: target }, `message:${target}`);
      } else if (value10 === "user") {
        this.title = "Copy from this person";
        let id = bare(target);
        this.$var("id", h.clone(id));
        {
          let at = snowflake_ms(id);
          if (at != null) {
            let date = this.$date(at);
            this.$var("creation", date);
          }
        }
        this.$var("discriminator", "0");
        this.options = h.append(this.options, [
          "Mention",
          h.otherwise(textLib.user_mention(id), () => `<@${id}>`),
        ]);
        this.options = h.append(this.options, ["Profile link", `https://${site}/users/${id}`]);
        this.$ask("people.get", { person: id }, `person:${id}`);
      } else if (value10 === "channel") {
        this.title = "Copy from this conversation";
        {
          let value17;
          let server;
          let channel;
          if (
            ((value17 = textLib.room_parts(target)), value17 != null) &&
            ((server = value17[0]), true) &&
            ((channel = value17[1]), true)
          ) {
            let value18 = [channel, textLib.channel_mention(target) ?? ""];
            let id = value18[0];
            let mention = value18[1];
            this.$var("id", id);
            this.$var("channelMention", mention);
            this.$var("type", "Text");
            if (!h.equal(server, "@me")) {
              this.$var("serverId", server);
            }

            {
              let at = snowflake_ms(channel);
              if (at != null) {
                let date = this.$date(at);
                this.$var("creation", date);
              }
            }
            this.options = h.append(this.options, ["Mention", textLib.channel_mention(target) ?? ""]);
            {
              let value20;
              let link;
              if (
                this.$other_site() &&
                ((value20 = textLib.channel_link(target)), value20 != null) &&
                ((link = value20), true)
              ) {
                this.options = h.append(this.options, [
                  "Channel link",
                  h.replacen(link, "https://discord.com/", `https://${site}/`, 1),
                ]);
              }
            }
          }
        }
        this.$ask("rooms.get", { room: target }, `room:${target}`);
        {
          let value21;
          let server;
          if (
            ((value21 = h.filter(textLib.room_parts(target), (arg22) => {
              let server = arg22[0];
              return !h.equal(server, "@me");
            })),
            value21 != null) &&
            ((server = value21[0]), true)
          ) {
            let server23 = server;
            this.$ask("servers.list", {}, `servers:${server23}`);
          }
        }
      } else if (value10 === "server") {
        this.title = "Copy from this server";
        let id = bare(target);
        this.$var("id", h.clone(id));
        {
          let at = snowflake_ms(id);
          if (at != null) {
            let date = this.$date(at);
            this.$var("creation", date);
          }
        }
        if (this.$other_site()) {
          this.options = h.append(this.options, ["Server link", `https://${site}/channels/${id}`]);
        }

        this.$ask("servers.list", {}, `server:${id}`);
      } else {
        this.title = "Copy from this role";
        let value25 = textLib.role_target(target);
        let server = value25[0];
        let role = value25[1];
        let id = bare(role);
        this.$var("id", h.clone(id));
        this.options = h.append(this.options, ["Role ID", h.clone(id)]);
        this.options = h.append(this.options, ["Mention", `<@&${id}>`]);
        {
          let server27 = server;
          if (server27 != null) {
            let server28 = bare(server27);
            this.$ask("servers.details", { server: server28 }, `roles:${id}`);
          }
        }
      }
    }
    this.$show();
  }
  $ask(method, payload, tag) {
    let answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.$reply(tag, answer);
    }
  }
  $reply(tag, answer) {
    let value30 = answer;
    if (!h.has(value30, "ok")) {
      return;
    }
    let value = value30.ok;
    if (h.equal(tag, "locale")) {
      this.offset_minutes = h.as_i64(value?.["utc_offset_minutes"]) ?? 0;
      return;
    }

    if (h.starts_with(tag, "raw:")) {
      {
        let value31;
        let body;
        if (
          ((value31 = h.as_str(value?.["body_raw"]) ?? h.as_str(value?.["body"])), value31 != null) &&
          ((body = value31), true)
        ) {
          hostLib.post("clipboard.write", { text: body });
          uiLib.toast("Copied raw message content");
        }
      }
      return;
    }

    {
      let _id = h.strip_prefix(tag, "person:");
      if (_id != null) {
        {
          let value33;
          let name;
          if (((value33 = h.as_str(value?.["name"])), value33 != null) && ((name = value33), true)) {
            this.options = h.append(this.options, ["Username", name]);
            this.$var("tag", name);
            this.$var("name", name);
          }
        }
        {
          let value34;
          let display;
          if (
            ((value34 = h.filter(h.as_str(value?.["display_name"]), (d) => !h.is_empty(d))),
            value34 != null) &&
            ((display = value34), true)
          ) {
            this.options = h.append(this.options, ["Display name", display]);
            this.$var("name", display);
          }
        }
        {
          let value35;
          let avatar;
          if (((value35 = h.as_str(value?.["avatar"])), value35 != null) && ((avatar = value35), true)) {
            this.$var("avatar", avatar);
          }
        }
      } else {
        if (h.starts_with(tag, "room:")) {
          {
            let value36;
            let name;
            if (((value36 = h.as_str(value?.["name"])), value36 != null) && ((name = value36), true)) {
              this.options = h.append(this.options, ["Name", name]);
              this.$var("name", name);
            }
          }
          {
            let people = h.as_array(value?.["voice"]);
            if (people != null) {
              this.template = "voice_custom";
              this.$var("type", "Voice");
              this.$var("usersConnected", h.to_string(h.len(people)));
            }
          }
        } else {
          let value38;
          let server;
          if (
            ((value38 = h.strip_prefix(tag, "servers:") ?? h.strip_prefix(tag, "server:")),
            value38 != null) &&
            ((server = value38), true)
          ) {
            let value39 = h.and_then(h.as_array(value), (all) =>
              h.find(h.iter(all), (s) => h.equal(h.as_str(s?.["id"]), server)),
            );
            if (!(value39 != null)) {
              return;
            }
            let found = value39;
            let name = h.as_str(found?.["name"]) ?? "";
            if (h.starts_with(tag, "servers:")) {
              this.$var("server", name);
            } else {
              this.options = h.append(this.options, ["Name", h.clone(name)]);
              this.$var("name", name);
              {
                let value40;
                let icon;
                if (((value40 = h.as_str(found?.["icon"])), value40 != null) && ((icon = value40), true)) {
                  this.$var("icon", icon);
                }
              }
            }
          } else {
            let role = h.strip_prefix(tag, "roles:");
            if (role != null) {
              let value42 = h.and_then(h.as_array(value?.["roles"]), (all) =>
                h.find(h.iter(all), (r) => h.equal(h.as_str(r?.["id"]), role)),
              );
              if (!(value42 != null)) {
                return;
              }
              let found = value42;
              this.$var("name", h.as_str(found?.["name"]) ?? "");
              this.$var("position", h.to_string(h.as_i64(found?.["position"]) ?? 0));
              let colour =
                h.and_then(h.as_str(found?.["colour"]), textLib.colour) ??
                h.map(h.as_u64(found?.["colour"]), (c) => h.integer(c)) ??
                0;
              this.$var("colorHEX", `#${h.format(colour, "06x")}`);
              this.$var(
                "colorRGB",
                `rgb(${(colour >> 16) & 0xff}, ${(colour >> 8) & 0xff}, ${colour & 0xff})`,
              );
              this.$var("colorINT", h.to_string(colour));
            } else {
              if (h.starts_with(tag, "message:")) {
                {
                  let value43;
                  let body;
                  if (
                    ((value43 = h.filter(
                      h.as_str(value?.["body_raw"]) ?? h.as_str(value?.["body"]),
                      (b) => !h.is_empty(b),
                    )),
                    value43 != null) &&
                    ((body = value43), true)
                  ) {
                    this.options = h.append(this.options, ["Text as a quote", quote(body)]);
                    this.$var("message", body);
                  }
                }
                {
                  let value44;
                  let author;
                  if (
                    ((value44 = h.as_str(value?.["author"]?.["id"])), value44 != null) &&
                    ((author = value44), true)
                  ) {
                    let mention = h.otherwise(textLib.user_mention(author), () => author);
                    this.options = h.append(this.options, ["Author's ID", author]);
                    this.options = h.append(this.options, ["Author's mention", h.clone(mention)]);
                    this.$var("authorId", author);
                    this.$var("authorMention", mention);
                  }
                }
                let name = h.as_str(value?.["author"]?.["name"]) ?? "";
                let shown = h.otherwise(
                  h.map(
                    h.filter(h.as_str(value?.["author"]?.["display_name"]), (d) => !h.is_empty(d)),
                    h.to_owned,
                  ),
                  () => h.clone(name),
                );
                this.$var("authorTag", name);
                this.$var("author", shown);
                {
                  let value45;
                  let at;
                  if (
                    ((value45 = h.filter(h.as_u64(value?.["at"]), (at) => at > 0)), value45 != null) &&
                    ((at = value45), true)
                  ) {
                    let date = this.$date(at);
                    this.$var("timestamp", date);
                  }
                }
              } else {
                return;
              }
            }
          }
        }
      }
    }
    this.$show();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    {
      let value46;
      let locale;
      if (
        ((value46 = this.host.ask("app.locale", {}, "locale")), value46 != null && h.has(value46, "ok")) &&
        ((locale = value46.ok), true)
      ) {
        this.offset_minutes = h.as_i64(locale?.["utc_offset_minutes"]) ?? 0;
      }
    }
    this.$draw_button();
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.$draw_button();
      this.$page();
      if (!h.is_empty(this.options)) {
        this.$show();
      }
    }

    for (const item47 of h.items(answers.replies)) {
      let tag = item47[0];
      let answer = item47[1];
      this.$reply(tag, answer);
    }
  }
  $event(_ctx, event) {
    {
      let value48;
      if (((value48 = event), value48?.kind === "room_selected")) {
        this.room = event.room ?? "";
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    const value49 = input;
    if (value49?.kind === "menu") {
      let action = value49.action;
      let target = value49.target;
      this.$open(action, target);
    } else if (
      value49?.kind === "widget" &&
      (() => {
        let slot = value49.slot;
        let id = value49.id;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value49.slot;
      let id = value49.id;

      if (h.equal(id, "#opened")) {
        this.$page();
      }
    } else if (
      value49?.kind === "widget" &&
      (() => {
        let slot = value49.slot;
        let id = value49.id;
        let subject = value49.subject;
        return h.equal(slot, "message.actions") && h.equal(id, "raw");
      })()
    ) {
      let slot = value49.slot;
      let id = value49.id;
      let subject = value49.subject;
      {
        let message = bare(subject);
        this.raw_for = h.clone(message);
        let room = h.clone(this.room);
        this.$ask("messages.get", { room: room, message: subject }, `raw:${message}`);
      }
    } else if (
      value49?.kind === "widget" &&
      (() => {
        let id = value49.id;
        return h.equal(id, "custom");
      })()
    ) {
      let id = value49.id;

      let value50;
      let custom;
      if (((value50 = this.$custom()), value50 != null) && ((custom = value50), true)) {
        hostLib.post("clipboard.write", { text: custom });
        uiLib.toast("Copied with custom format");
      }
    } else if (value49?.kind === "widget") {
      let id = value49.id;

      let value51;
      let index;
      let value52;
      let label;
      let text;
      if (
        ((value51 = h.and_then(h.strip_prefix(id, "c"), (n) => h.ok(h.parse(n)))), value51 != null) &&
        ((index = value51), true) &&
        ((value52 = h.get(this.options, index)), value52 != null) &&
        ((label = value52[0]), true) &&
        ((text = value52[1]), true)
      ) {
        hostLib.post("clipboard.write", { text: text });
        uiLib.toast(`Copied the ${label.toLowerCase()}`);
      }
    } else {
    }
  }
}
const plugin = new Copier();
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
