import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as rowsLib from "../../kit/rows";
import * as uiLib from "../../kit/ui";
export const MOST = 500;
export function bare(id) {
  return h.rsplit(id, ":").next() ?? id;
}
export function same(a, b) {
  return h.equal(bare(a), bare(b));
}
export function active(trigger, streaming, video, in_call) {
  const value1 = trigger;
  if (value1 === "always") {
    return true;
  } else if (value1 === "call") {
    return in_call;
  } else if (value1 === "video") {
    return streaming || video;
  } else {
    return streaming;
  }
}
export class StreamingChannels {
  host = new hostLib.Host();
  channels = [];
  categories = [];
  rooms = [];
  streaming = false;
  video = false;
  in_call = false;
  hidden = [];
  $now() {
    return active(this.host.string("trigger"), this.streaming, this.video, this.in_call);
  }
  $marked_room(room) {
    return (
      h.any(h.iter(this.channels), (one) => same(one, room)) ||
      h.any(h.iter(this.rooms), (arg2) => {
        let r = arg2[0];
        let category = arg2[2];
        return (
          same(r, room) &&
          !h.is_empty(category) &&
          h.any(h.iter(this.categories), (one) => same(one, category))
        );
      })
    );
  }
  $name_of(id) {
    for (const item3 of h.items(this.rooms)) {
      let room = item3[0];
      let name = item3[1];
      let category = item3[2];
      let category_name = item3[3];
      if (same(room, id) && !h.is_empty(name)) {
        return `#${name}`;
      }

      if (same(category, id) && !h.is_empty(category_name)) {
        return h.clone(category_name);
      }
    }
    return id;
  }
  $save() {
    let value4 = [h.clone(this.channels), h.clone(this.categories)];
    let channels = value4[0];
    let categories = value4[1];
    hostLib.put(this.host, "channels", channels);
    hostLib.put(this.host, "categories", categories);
  }
  $rows() {
    let hide = this.$now() && this.host.boolean("hide_rows");
    let now = [];
    if (hide) {
      let every = h.clone(this.channels);
      for (const item5 of h.items(this.rooms)) {
        let room = item5[0];
        let category = item5[2];
        if (!h.is_empty(category) && h.any(h.iter(this.categories), (one) => same(one, category))) {
          every = h.append(every, h.clone(room));
        }
      }
      every.sort();
      h.dedup(every);
      for (const item6 of h.items(every)) {
        let room = item6;
        if (!h.contains(this.hidden, room)) {
          rowsLib.RowMark.room(room).$hidden(true).$send();
        }

        now = h.append(now, room);
      }
    }

    for (const item7 of h.items(this.hidden)) {
      let room = item7;
      if (!h.contains(now, room)) {
        rowsLib.clear(room).$done();
      }
    }
    this.hidden = now;
  }
  $refresh() {
    this.$rows();
    indexLib.redecorate();
    this.$page();
  }
  $read_rooms(answer) {
    try {
      let value8 = answer;
      if (!(h.has(value8, "ok") && Array.isArray(value8.ok))) {
        return;
      }
      let list = value8.ok;
      this.rooms = h.collect(
        h.filter_map(h.iter(list), (one) => {
          try {
            let room = h.requireValue(h.otherwise(h.as_str(one?.["room"]), () => h.as_str(one?.["id"])));
            let text = (key) => h.as_str(one[key]) ?? "";
            return [room, text("name"), text("category_id"), text("category_name")];
          } catch (error) {
            return h.propagate(error);
          }
        }),
      );
    } catch (error) {
      return h.propagate(error);
    }
  }
  $read_voice(value) {
    this.streaming = h.as_bool(value?.["streaming"]) ?? false;
    this.video = h.as_bool(value?.["video"]) ?? false;
    this.in_call = h.is_object(value);
  }
  static toggle(list, id) {
    const value9 = h.position(h.iter(list), (one) => same(one, id));
    if (value9 != null) {
      let at = value9;

      h.remove(list, at);
      return false;
    } else if (value9 == null && (() => h.len(list) < MOST)()) {
      list = h.append(list, id);
      return true;
    } else if (value9 == null) {
      return false;
    }
  }
  $page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Marked channels and categories hide while the trigger below holds. Mark one from its right-click menu. Messages already on your screen are folded away; a hidden channel you have open stays open.",
        ),
      ]),
      uiLib.row([uiLib.settings_form([])]),
      uiLib.row([uiLib.caption("Streaming channels")]),
    ];
    if (h.is_empty(this.channels)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.empty_state(
            "eye-off",
            "No channel is marked",
            "Right-click a channel and choose Streaming channel.",
          ),
        ]),
      );
    }

    for (const item10 of h.items(h.enumerate(h.iter(this.channels)))) {
      let index = item10[0];
      let id = item10[1];
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.list_row("", this.$name_of(id), "", false, [uiLib.ghost(`channel.${index}`, "Unmark")]),
        ]),
      );
    }
    rows = h.append(rows, uiLib.row([uiLib.caption("Streaming categories")]));
    if (h.is_empty(this.categories)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.muted("No category is marked. Right-click a category and choose Streaming category."),
        ]),
      );
    }

    for (const item11 of h.items(h.enumerate(h.iter(this.categories)))) {
      let index = item11[0];
      let id = item11[1];
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.list_row("", this.$name_of(id), "", false, [uiLib.ghost(`category.${index}`, "Unmark")]),
        ]),
      );
    }
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $mark(category, target) {
    let list12;
    if (category) {
      list12 = this.categories;
    } else {
      list12 = this.channels;
    }

    let on = StreamingChannels.toggle(list12, target);
    this.$save();
    if (this.host.boolean("toast")) {
      let noun13;
      if (category) {
        noun13 = "category";
      } else {
        noun13 = "channel";
      }

      uiLib.toast_icon(
        `${(() => {
          if (on) {
            return "Marked";
          } else {
            return "Unmarked";
          }
        })()} ${noun13} ${this.$name_of(target)}`,
        "eye-off",
      );
    }

    this.$refresh();
  }
  $decorate(request) {
    if (!this.$now() || !this.host.boolean("hide_messages") || !this.$marked_room(request.room)) {
      return undefined;
    }

    if (this.host.boolean("placeholder")) {
      return indexLib.Decoration.hidden_with_placeholder().$into_answer();
    } else {
      return Object.assign(new indexLib.Decoration(), { hide: true }).$into_answer();
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.channels = hostLib.get(this.host, "channels") ?? [];
    this.categories = hostLib.get(this.host, "categories") ?? [];
    {
      let answer = this.host.ask("rooms.list", {}, "rooms");
      if (answer != null) {
        this.$read_rooms(answer);
      }
    }
    {
      let value15;
      let value;
      if (
        ((value15 = this.host.ask("voice.state", {}, "voice")), value15 != null && h.has(value15, "ok")) &&
        ((value = value15.ok), true)
      ) {
        this.$read_voice(value);
      }
    }
    this.$refresh();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item16 of h.items(answers.replies)) {
      let tag = item16[0];
      let answer = item16[1];
      {
        const value17 = [h.as_str(tag), answer];
        if (value17[0] === "rooms") {
          let answer18 = value17[1];
          this.$read_rooms(answer18);
        } else if (value17[0] === "voice" && h.has(value17[1], "ok")) {
          let value = value17[1].ok;
          this.$read_voice(value);
        } else {
        }
      }
    }
    if (answers.touched() || !h.is_empty(answers.replies)) {
      this.$refresh();
    }
  }
  $event(_ctx, event) {
    {
      const value19 = h.as_str(event.kind);
      if (value19 === "voice_state") {
        let before = [this.streaming, this.video, this.in_call];
        this.$read_voice(event.payload);
        if (!h.equal(before, [this.streaming, this.video, this.in_call])) {
          this.$refresh();
        }
      } else if (value19 === "room_selected") {
        let answer = this.host.ask("rooms.list", {}, "rooms");
        if (answer != null) {
          this.$read_rooms(answer);
          this.$refresh();
        }
      } else {
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    const value21 = input;
    if (
      value21?.kind === "menu" &&
      (() => {
        let action = value21.action;
        let target = value21.target;
        return h.equal(action, "mark_channel");
      })()
    ) {
      let action = value21.action;
      let target = value21.target;
      this.$mark(false, target);
    } else if (
      value21?.kind === "menu" &&
      (() => {
        let action = value21.action;
        let target = value21.target;
        return h.equal(action, "mark_category");
      })()
    ) {
      let action = value21.action;
      let target = value21.target;
      this.$mark(true, target);
    } else if (
      value21?.kind === "widget" &&
      (() => {
        let slot = value21.slot;
        let id = value21.id;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value21.slot;
      let id = value21.id;
      {
        let value22 = h.split_once(id, ".");
        if (!(value22 != null)) {
          return;
        }
        let list = value22[0];
        let index = value22[1];
        let value23 = h.parse(index);
        if (!!h.failed(value23)) {
          return;
        }
        let index24 = value23;
        {
          const value25 = list;
          if (value25 === "channel" && (() => index24 < h.len(this.channels))()) {
            h.remove(this.channels, index24);
          } else if (value25 === "category" && (() => index24 < h.len(this.categories))()) {
            h.remove(this.categories, index24);
          } else {
            return;
          }
        }
        this.$save();
        this.$refresh();
      }
    } else {
    }
  }
}
const plugin = new StreamingChannels();
register({
  decorate(request) {
    return plugin.$decorate(h.hydrate(new indexLib.DecorateRequest(), request));
  },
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
