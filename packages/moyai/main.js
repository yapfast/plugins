import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export const URL = "https://raw.githubusercontent.com/Equicord/Equibored/main/sounds/moyai/moyai.mp3";
export const URL_HD = "https://raw.githubusercontent.com/Equicord/Equibored/main/sounds/moyai/moyai.wav";
export const GAP_MS = 300;
export const MOST_BOOMS = 10;
export function count_moyai(text) {
  let count = h.matches(text, "🗿").count();
  let rest = text;
  {
    let value1;
    let start;
    while (((value1 = h.find(rest, ":")), value1 != null) && ((start = value1), true)) {
      let after = rest.slice(start + 1, undefined);
      let value2 = h.find(after, ":");
      if (!(value2 != null)) {
        break;
      }
      let end = value2;
      let name = after.slice(0, end);
      if (
        !h.is_empty(name) &&
        h.all(h.chars(name), (c) => h.is_alphanumeric(c) || h.equal(c, "_")) &&
        is_moyai_name(name)
      ) {
        count += 1;
        rest = after.slice(end + 1, undefined);
      } else {
        rest = after;
      }
    }
  }
  return Math.min(count, MOST_BOOMS);
}
export function is_moyai_name(name) {
  let name3 = name.toLowerCase();
  return h.equal(name3, "🗿") || h.contains(name3, "moyai") || h.contains(name3, "moai");
}
export class Moyai {
  host = new hostLib.Host();
  open = "";
  last = 0;
  away = false;
  blocked = [];
  sounds = Object.create(null);
  asked = [];
  queued = [];
  waiting = false;
  $boom() {
    if (this.away && !this.host.boolean("unfocused")) {
      return;
    }

    let now = hostLib.now_ms();
    let gap = h.integer(Math.max(hostLib.integer(this.host, "cooldown"), 0)) * 1000;
    if (!h.equal(this.last, 0) && h.saturating_sub(now, this.last) < gap) {
      return;
    }

    this.last = now;
    this.$play();
  }
  $booms(count) {
    if (h.equal(count, 0)) {
      return;
    }

    this.$boom();
    if (count > 1) {
      this.queued = h.append(this.queued, count - 1);
      if (!this.waiting) {
        this.waiting = true;
        h.timers_after(GAP_MS, "boom");
      }
    }
  }
  $url() {
    if (h.equal(this.host.string("quality"), "HD")) {
      return URL_HD;
    } else {
      return URL;
    }
  }
  $play() {
    let url = this.$url();
    let value4 = h.clone(h.get(this.sounds, url));
    if (!(value4 != null)) {
      this.$fetch(url);
      return;
    }
    let sound = value4;
    let volume = h.clamp(hostLib.integer(this.host, "volume"), 0, 100);
    {
      const value5 = sound;
      if (value5?.variant === "Bytes") {
        let sound6 = value5.data;
        hostLib.post("audio.play", { sound_base64: sound6, volume: volume });
      } else if (value5?.variant === "Body") {
        let body = value5.data;

        let answer = this.host.ask("audio.play", { body: body, volume: volume }, "played");
        if (answer != null) {
          this.$reply("played", answer);
        }
      }
    }
  }
  $fetch(url) {
    if (h.any(h.iter(this.asked), (asked) => h.equal(asked, url))) {
      return;
    }

    this.asked = h.append(this.asked, url);
    {
      let answer = this.host.ask("http.fetch", h.http_HttpRequest_get(url), url);
      if (answer != null) {
        this.$reply(url, answer);
      }
    }
  }
  $ignored(person) {
    return (
      this.host.boolean("ignore_blocked") &&
      h.is_some_and(person, (person9) => h.contains(this.blocked, person9))
    );
  }
  $read_blocked() {
    if (!this.host.boolean("ignore_blocked")) {
      return;
    }

    {
      let answer = this.host.ask("people.blocked", {}, "blocked");
      if (answer != null) {
        this.$reply("blocked", answer);
      }
    }
  }
  $reply(tag, answer) {
    if (h.equal(tag, "played")) {
      if (
        (() => {
          const value11 = answer;
          if (h.has(value11, "error")) {
            return true;
          } else {
            return false;
          }
        })() &&
        h.remove(this.sounds, URL_HD) != null
      ) {
        this.$fetch(URL_HD);
      }

      return;
    }

    if (h.equal(tag, "blocked")) {
      {
        let value12;
        let people;
        if (
          ((value12 = answer), h.has(value12, "ok") && Array.isArray(value12.ok)) &&
          ((people = value12.ok), true)
        ) {
          this.blocked = h.unique(
            h.filter_map(h.iter(people), (person) => h.map(h.as_str(person?.["id"]), h.to_owned)),
          );
        }
      }
      return;
    }

    h.retain(this.asked, (asked) => !h.equal(asked, tag));
    let kept13;
    {
      const value14 = answer;
      if (h.has(value14, "ok")) {
        let value = value14.ok;
        kept13 = h.and_then(
          h.filter(h.ok(value), (response) => h.http_HttpResponse_is_success(response) && response.bytes > 0),
          (response) => {
            const value15 = [response.body_base64, response.body_id];
            if (value15[0] != null) {
              let encoded = value15[0];
              return { variant: "Bytes", data: encoded };
            } else if (value15[0] == null && value15[1] != null) {
              let body = value15[1];
              return { variant: "Body", data: body };
            } else {
              return undefined;
            }
          },
        );
      } else {
        kept13 = undefined;
      }
    }
    {
      const value16 = kept13;
      if (value16 != null) {
        let kept17 = value16;

        h.insert(this.sounds, tag, kept17);
        this.$play();
      } else if (value16 == null) {
        uiLib.toast("Moyai couldn't download its sound from GitHub");
      }
    }
  }
  static draw_page() {
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Moyai", [form(["volume", "unfocused", "ignore_bots", "ignore_blocked"])]);
    rows = h.extended(
      rows,
      uiLib.group("Added in this port", [form(["messages", "reactions", "own", "open_only", "cooldown"])]),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $here(room) {
    if (!this.host.boolean("open_only")) {
      return true;
    }

    return h.is_some_and(room, (room18) => h.equal(room18, this.open));
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$read_blocked();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item19 of h.items(answers.replies)) {
      let tag = item19[0];
      let answer = item19[1];
      this.$reply(tag, answer);
    }
    if (h.any(h.iter(answers.settings), (key) => h.equal(key, "ignore_blocked"))) {
      this.$read_blocked();
    }
  }
  $input(_ctx, input) {
    let value20;
    let slot;
    let id;
    if (
      ((value20 = input), value20?.kind === "widget") &&
      ((slot = value20.slot), true) &&
      ((id = value20.id), true) &&
      h.equal(slot, "settings.page") &&
      h.equal(id, "#opened")
    ) {
      Moyai.draw_page();
    }
  }
  $event(_ctx, event) {
    if (h.equal(event.kind, "app_focus")) {
      this.away = h.equal(h.as_bool(event.payload?.["focused"]), false);
      return undefined;
    }

    {
      const value21 = event;
      if (value21?.kind === "room_selected") {
        this.open = event.room ?? "";
      } else if (value21?.kind === "message_create") {
        let value22 = h.message(event);
        if (!(value22 != null)) {
          return undefined;
        }
        let message = value22;
        if (
          !this.host.boolean("messages") ||
          !this.$here(event.room) ||
          (message.author.own && !this.host.boolean("own")) ||
          (message.author.bot && this.host.boolean("ignore_bots")) ||
          this.$ignored(h.as_str(message.author.id))
        ) {
          return undefined;
        }

        let count = count_moyai(
          (() => {
            if (h.is_empty(message.body_raw)) {
              return message.body;
            } else {
              return message.body_raw;
            }
          })(),
        );
        this.$booms(count);
      } else if (value21?.kind === "reaction_add") {
        if (
          !this.host.boolean("reactions") ||
          !this.$here(event.room) ||
          (event.own && !this.host.boolean("own")) ||
          this.$ignored(event.author)
        ) {
          return undefined;
        }

        let payload = event.payload;
        let said = (key) =>
          h.is_some_and(h.as_str(payload[key]), (name) => is_moyai_name(h.trim_matches(name, ":")));
        if (said("emoji") || said("key")) {
          this.$boom();
        }
      } else {
      }
    }
    return undefined;
  }
  $timer(_ctx, tag) {
    if (!h.equal(tag, "boom")) {
      return undefined;
    }

    this.queued = this.queued.map((left) => left - 1);
    let booming = h.len(this.queued);
    h.retain(this.queued, (left) => left > 0);
    for (const item24 of h.items(h.range(0, booming))) {
      this.$boom();
    }
    if (h.is_empty(this.queued)) {
      this.waiting = false;
    } else {
      h.timers_after(GAP_MS, "boom");
    }

    return undefined;
  }
  $command(_ctx, _command) {
    this.$play();
    return "none";
  }
}
const plugin = new Moyai();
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
