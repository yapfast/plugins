import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as scopeLib from "../../kit/scope";
import * as tagsLib from "./tags";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const KEPT = 64;
export function offered(message, rules, now, muted, last) {
  if (message.author.own) {
    return h.error("your own");
  }

  if (rules.skip_bots && (message.author.bot || message.webhook)) {
    return h.error("a bot");
  }

  let dm = textLib.is_dm(message.room);
  if (!h.equal(rules.which, "all") && !(dm || message.mentions_me)) {
    return h.error("nothing you'd be told about");
  }

  if (!now.focused && !rules.when_away) {
    return h.error("Yapfast's own notification covers it");
  }

  if (h.equal(now.open, message.room)) {
    return h.error("already open");
  }

  if (rules.skip_muted && muted.$holds(message.room)) {
    return h.error("muted");
  }

  {
    let value1;
    let last2;
    if (
      ((value1 = last), value1 != null) &&
      ((last2 = value1), true) &&
      h.saturating_sub(now.at, last2) < rules.quiet_secs * 1000
    ) {
      return h.error("offered a moment ago");
    }
  }
  return undefined;
}
export function words(message, place, preview, names) {
  let name = h.otherwise(
    h.filter(h.clone(message.author.display_name), (n) => !h.is_empty(n)),
    () => h.clone(message.author.name),
  );
  let who3;
  if (h.is_empty(place)) {
    who3 = name;
  } else {
    who3 = `${name} in ${place}`;
  }

  let said = h.collect(h.split_whitespace(tagsLib.readable(message.body, names))).join(" ");
  if (preview && !h.is_empty(said)) {
    return `${who3}: ${uiLib.clip(said, 140)}`;
  } else {
    return `New message from ${who3}.`;
  }
}
export class Rules {
  which = "";
  when_away = false;
  skip_muted = false;
  skip_bots = false;
  quiet_secs = 0;
}
export class Now {
  focused = false;
  open = "";
  at = 0;
}
export class Muted {
  servers = [];
  channels = [];
  static of(answer) {
    let muted = new Muted();
    for (const item4 of h.items(h.iter(h.as_array(answer)))) {
      let server = item4;
      let value5 = h.as_str(server?.["id"]);
      if (!(value5 != null)) {
        continue;
      }
      let id = value5;
      if (h.equal(server?.["muted"], true)) {
        muted.servers = h.append(muted.servers, id);
      }

      for (const item6 of h.items(h.filter_map(h.iter(h.as_array(server?.["muted_channels"])), h.as_str))) {
        let channel = item6;
        muted.channels = h.append(muted.channels, channel);
      }
    }
    return muted;
  }
  $holds(room) {
    let value7 = textLib.room_parts(room);
    if (!(value7 != null)) {
      return false;
    }
    let server = value7[0];
    let channel = value7[1];
    return (
      h.any(h.iter(this.servers), (muted) => h.equal(muted, server)) ||
      h.any(h.iter(this.channels), (muted) => h.equal(muted, channel))
    );
  }
}
export class AutoJump {
  host = new hostLib.Host();
  picker = scopeLib.Picker.default_();
  focused = false;
  open = "";
  muted = new Muted();
  offers = [];
  last = Object.create(null);
  next = 0;
  names = Object.create(null);
  offset = 0;
  $rules() {
    return Object.assign(new Rules(), {
      which: this.host.string("which"),
      when_away: this.host.boolean("when_away"),
      skip_muted: this.host.boolean("muted"),
      skip_bots: this.host.boolean("bots"),
      quiet_secs: h.integer(Math.max(hostLib.integer(this.host, "quiet"), 0)),
    });
  }
  $ask_muted() {
    let answer = this.host.ask("servers.list", {}, scopeLib.SERVERS_TAG);
    if (answer != null) {
      this.$servers(answer);
    }
  }
  $servers(answer) {
    {
      let value9;
      let list;
      if (((value9 = answer), h.has(value9, "ok")) && ((list = value9.ok), true)) {
        this.muted = Muted.of(list);
      }
    }
    this.picker.$servers_answered(answer);
  }
  $locale(answer) {
    let value10;
    let value;
    if (((value10 = answer), h.has(value10, "ok")) && ((value = value10.ok), true)) {
      this.offset = h.as_i64(value?.["utc_offset_minutes"]) ?? 0;
    }
  }
  $place(room) {
    if (textLib.is_dm(room)) {
      return "";
    }

    {
      const value11 = this.host.ask("rooms.get", { room: room }, "room");
      if (
        value11 != null &&
        h.has(value11, "ok") &&
        (() => {
          let found = value11.ok;
          return h.is_string(found?.["name"]);
        })()
      ) {
        let found = value11.ok;
        return `#${h.as_str(found?.["name"]) ?? ""}`;
      } else {
        return "";
      }
    }
  }
  $offer(message) {
    let now = Object.assign(new Now(), {
      focused: this.focused,
      open: h.clone(this.open),
      at: (() => {
        if (message.at > 0) {
          return message.at;
        } else {
          return hostLib.now_ms();
        }
      })(),
    });
    if (!this.picker.scope.$covers(message.room)) {
      return;
    }

    if (h.is_err(offered(message, this.$rules(), now, this.muted, h.get(this.last, message.room)))) {
      return;
    }

    h.insert(this.last, h.clone(message.room), now.at);
    this.next += 1;
    let id = `jump-${this.next}`;
    let place = this.$place(message.room);
    let author = textLib.discord_id(message.author.id) ?? message.author.id;
    let shown_as = h.otherwise(
      h.filter(h.clone(message.author.display_name), (n) => !h.is_empty(n)),
      () => h.clone(message.author.name),
    );
    if (!h.is_empty(author) && h.len(this.names) < 4000) {
      h.insert(this.names, author, shown_as);
    }

    let preview = this.host.boolean("preview");
    let lookup = Object.assign(new tagsLib.Lookup(), {
      host: this.host,
      users: this.names,
      server: h.map(textLib.room_parts(message.room), (arg12) => {
        let server = arg12[0];
        return server;
      }),
      offset: this.offset,
    });
    let text = words(message, place, preview, lookup);
    uiLib.toast_full(text, "message", message.room, id);
    this.offers = h.append(this.offers, [id, h.clone(message.room), h.clone(message.id)]);
    if (h.len(this.offers) > KEPT) {
      h.remove(this.offers, 0);
    }
  }
  $clicked(id) {
    let value14 = h.position(h.iter(this.offers), (arg13) => {
      let offer = arg13[0];
      return h.equal(offer, id);
    });
    if (!(value14 != null)) {
      return;
    }
    let at = value14;
    let value15 = h.remove(this.offers, at);
    let room = value15[1];
    let message = value15[2];
    this.open = h.clone(room);
    if (this.host.boolean("jump") && !h.is_empty(message)) {
      hostLib.post("messages.jump_to", { room: room, message: message });
    }
  }
  $page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "While you're in Yapfast, a new message you'd be told about in another conversation puts up a toast; one click on it opens the conversation and shows the message. Yapfast itself sends the desktop notification when you're away (Settings > Notifications). A plugin can open a conversation only right after you did something for it, so it can't jump there by itself.",
        ),
      ]),
    ];
    rows = h.extended(
      rows,
      uiLib.group("Which messages", [
        uiLib.row([uiLib.settings_form(["which", "muted", "bots", "quiet", "when_away"])]),
      ]),
    );
    rows = h.extended(
      rows,
      uiLib.group("The offer", [uiLib.row([uiLib.settings_form(["preview", "jump"])])]),
    );
    rows = h.extended(rows, this.picker.$rows("Offer messages from"));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $refresh_page() {
    this.picker.$refresh(this.host);
    this.$page();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.picker.$load(this.host);
    this.focused = true;
    this.$ask_muted();
    {
      let answer = this.host.ask("app.locale", {}, "locale");
      if (answer != null) {
        this.$locale(answer);
      }
    }
    hostLib.post("timers.every", { interval_ms: 300_000, tag: "mutes" });
    this.$refresh_page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item17 of h.items(answers.replies)) {
      let tag = item17[0];
      let answer = item17[1];
      if (h.equal(tag, "locale")) {
        this.$locale(answer);
      } else {
        let id = h.strip_prefix(tag, "person:");
        if (id != null) {
          let value19;
          let found;
          if (((value19 = answer), h.has(value19, "ok")) && ((found = value19.ok), true)) {
            let name = tagsLib.name_in(found);
            if (name != null) {
              h.insert(this.names, id, name);
            }
          }
        } else {
          if (h.equal(tag, scopeLib.SERVERS_TAG)) {
            this.$servers(answer);
            this.$page();
          }
        }
      }
    }
    if (answers.touched()) {
      this.$page();
    }
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "mutes")) {
      this.$ask_muted();
    }

    return undefined;
  }
  $event(_ctx, event) {
    {
      const value21 = event;
      if (value21?.kind === "message_create") {
        let value22;
        let message;
        if (((value22 = h.message(event)), value22 != null) && ((message = value22), true)) {
          this.$offer(message);
        }
      } else if (value21?.kind === "room_selected") {
        this.open = event.room ?? "";
      } else {
        const value23 = h.as_str(h.to_string(event.kind));
        if (value23 === "app_focus") {
          this.focused = h.as_bool(event.payload?.["focused"]) ?? true;
        } else if (value23 === "server_join" || value23 === "server_remove") {
          this.$ask_muted();
        } else {
        }
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    const value24 = input;
    if (value24?.kind === "clicked") {
      let id = value24.id;
      this.$clicked(id);
    } else if (
      value24?.kind === "widget" &&
      (() => {
        let slot = value24.slot;
        let id = value24.id;
        let value = value24.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value24.slot;
      let id = value24.id;
      let value = value24.value;

      if (h.equal(id, "#opened")) {
        this.$refresh_page();
      } else {
        if (this.picker.$input(this.host, id, value) || this.picker.$take_redraw()) {
          this.$page();
        }
      }
    } else {
    }
  }
}
const plugin = new AutoJump();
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
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
