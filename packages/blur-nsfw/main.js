import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as channelsLib from "./channels";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export class Blur {
  host = new hostLib.Host();
  nsfw = Object.create(null);
  ignored = [];
  listed = [];
  channels = new channelsLib.Channels();
  $is_nsfw(room) {
    {
      let known = h.get(this.nsfw, room);
      if (known != null) {
        return known;
      }
    }
    let answer2;
    {
      const value3 = this.host.ask("rooms.get", { room: room }, "room");
      if (value3 != null && h.has(value3, "ok")) {
        let room4 = value3.ok;
        answer2 = h.as_bool(room4?.["nsfw"]);
      } else {
        answer2 = undefined;
      }
    }
    {
      let nsfw = answer2;
      if (nsfw != null) {
        h.insert(this.nsfw, room, nsfw);
      }
    }
    return answer2 ?? false;
  }
  $covers(room, own) {
    if (own && !this.host.boolean("own")) {
      return false;
    }

    if (textLib.is_dm(room)) {
      return this.host.boolean("dms");
    }

    let channel = channelsLib.channel_of(room);
    if (h.any(h.iter(this.ignored), (id) => h.equal(id, channel))) {
      return false;
    }

    {
      const value6 = h.as_str(this.host.string("where"));
      if (value6 === "all") {
        return true;
      } else if (value6 === "listed") {
        return h.any(h.iter(this.listed), (id) => h.equal(id, channel)) || this.$is_nsfw(room);
      } else {
        return this.$is_nsfw(room);
      }
    }
  }
  $read_lists() {
    this.ignored = channelsLib.ids(this.host.string("ignored"));
    this.listed = channelsLib.ids(this.host.string("channels"));
  }
  $toggle_channel(room) {
    let channel = channelsLib.channel_of(room);
    if (h.is_empty(channel)) {
      return;
    }

    let covered = this.$covers(room, false);
    if (covered) {
      if (h.contains(this.listed, channel)) {
        h.retain(this.listed, (id) => !h.equal(id, channel));
        channelsLib.store(this.host, "channels", this.listed);
      }

      if (this.$covers(room, false)) {
        this.ignored = h.append(this.ignored, channel);
        channelsLib.store(this.host, "ignored", this.ignored);
      }

      uiLib.toast("Media here shows without a cover now");
    } else {
      if (h.contains(this.ignored, channel)) {
        h.retain(this.ignored, (id) => !h.equal(id, channel));
        channelsLib.store(this.host, "ignored", this.ignored);
      }

      if (!this.$covers(room, false)) {
        if (h.equal(this.host.string("where"), "nsfw")) {
          this.host.set("where", "listed");
        }

        this.listed = h.append(this.listed, channel);
        channelsLib.store(this.host, "channels", this.listed);
      }

      uiLib.toast("Media here is blurred now");
    }

    indexLib.redecorate();
    this.$page();
  }
  $page() {
    let rows = [uiLib.row([uiLib.settings_form(["where"])])];
    if (h.equal(this.host.string("where"), "listed")) {
      rows = h.extended(
        rows,
        this.channels.$rows(
          "channels",
          "Also these channels",
          "",
          "None yet: only age-restricted channels are covered.",
          this.listed,
        ),
      );
    }

    rows = h.append(rows, uiLib.row([uiLib.settings_form(["dms", "own"])]));
    rows = h.extended(
      rows,
      this.channels.$rows(
        "ignored",
        "Ignored Channels",
        "Channels to not blur attachments in, whatever else says.",
        "None yet.",
        this.ignored,
      ),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $decorate(request) {
    return this.$covers(request.room, request.own) ? (() => ({ blur_media: true }))() : undefined;
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$read_lists();
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let redraw = false;
    for (const item7 of h.items(answers.replies)) {
      let tag = item7[0];
      let answer = item7[1];
      if (h.equal(tag, channelsLib.SERVERS_TAG) && this.channels.$servers_answered(answer)) {
        redraw = true;
      }
    }
    if (answers.touched()) {
      this.$read_lists();
      indexLib.redecorate();
      redraw = true;
    }

    if (redraw) {
      this.$page();
    }
  }
  $input(_ctx, input) {
    {
      let value8;
      let action;
      let target;
      if (
        ((value8 = input), value8?.kind === "menu") &&
        ((action = value8.action), true) &&
        ((target = value8.target), true)
      ) {
        if (h.equal(action, "channel")) {
          this.$toggle_channel(target);
        }

        return;
      }
    }
    let value9 = input;
    if (!(value9?.kind === "widget")) {
      return;
    }
    let slot = value9.slot;
    let id = value9.id;
    let value = value9.value;
    if (!h.equal(slot, "settings.page")) {
      return;
    }

    if (h.equal(id, "#opened")) {
      this.channels.$refresh(this.host);
      this.$page();
      return;
    }

    for (const item10 of h.items([
      ["ignored", "ignored"],
      ["channels", "channels"],
    ])) {
      let list = item10[0];
      let key = item10[1];
      let taken11;
      if (h.equal(list, "ignored")) {
        taken11 = h.clone(this.ignored);
      } else {
        taken11 = h.clone(this.listed);
      }

      {
        let changed = this.channels.$input(list, id, value, taken11);
        if (changed != null) {
          channelsLib.store(this.host, key, changed);
          if (h.equal(list, "ignored")) {
            this.ignored = changed;
          } else {
            this.listed = changed;
          }

          indexLib.redecorate();
          this.$page();
          return;
        }
      }
    }
    if (this.channels.$take_redraw()) {
      this.$page();
    }
  }
}
const plugin = new Blur();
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
  },
});
