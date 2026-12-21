import { register, type Batch } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as channelsLib from "./channels";
import { Host } from "../../kit/host";
import { DecorateRequest, redecorate } from "../../kit/index";
import { is_dm } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export class Blur {
  host = new Host();
  nsfw: Record<string, boolean> = Object.create(null);

  /** The two id settings, as lists: Ignored Channels and Also these channels. */
  ignored: string[] = [];
  listed: string[] = [];
  channels = new channelsLib.Channels();

  isNsfw(room: string) {
    const known = h.get(this.nsfw, room);
    if (known != null) return known;
    let answer;
    const askResult = this.host.ask(
      "rooms.get",
      {
        room,
      },
      "room",
    );
    if (askResult != null && h.has(askResult, "ok")) {
      const nextRoom = askResult.ok;
      answer = h.as_bool(h.get(nextRoom, "nsfw"));
    } else {
      answer = undefined;
    }
    {
      const nsfw = answer;
      if (nsfw != null) {
        h.insert(this.nsfw, room, nsfw);
      }
    }
    return answer ?? false;
  }

  /** Whether this row's pictures are covered. */
  covers(room: string, own: boolean) {
    if (own && !this.host.boolean("own")) return false;
    if (is_dm(room)) return this.host.boolean("dms");
    const channel = channelsLib.channelOf(room);
    if (this.ignored.some((id) => id === channel)) return false;
    const asStrResult = this.host.string("where");
    if (asStrResult === "all") return true;
    if (asStrResult === "listed") return this.listed.some((id) => id === channel) || this.isNsfw(room);
    return this.isNsfw(room);
  }

  /** The id settings read again, after a change or at start. */
  readLists() {
    this.ignored = channelsLib.ids(this.host.string("ignored"));
    this.listed = channelsLib.ids(this.host.string("channels"));
  }

  toggleChannel(room: string) {
    const channel = channelsLib.channelOf(room);
    if (channel.length === 0) return;
    const covered = this.covers(room, false);
    if (covered) {
      if (h.contains(this.listed, channel)) {
        h.retain(this.listed, (id) => id !== channel);
        channelsLib.store(this.host, "channels", this.listed);
      }
      if (this.covers(room, false)) {
        this.ignored.push(channel);
        channelsLib.store(this.host, "ignored", this.ignored);
      }
      uiLib.toast("Media here shows without a cover now");
    } else {
      if (h.contains(this.ignored, channel)) {
        h.retain(this.ignored, (id) => id !== channel);
        channelsLib.store(this.host, "ignored", this.ignored);
      }
      if (!this.covers(room, false)) {
        if (this.host.string("where") === "nsfw") {
          this.host.set("where", "listed");
        }
        this.listed.push(channel);
        channelsLib.store(this.host, "channels", this.listed);
      }
      uiLib.toast("Media here is blurred now");
    }
    redecorate();
    this.page();
  }

  /** The settings page: the manifest's rows, with the channel lists picked by name (and their servers' icons) where the original types ids. */
  page() {
    let rows = [uiLib.row([uiLib.settings_form(["where"])])];
    if (this.host.string("where") === "listed") {
      rows = h.extended(
        rows,
        this.channels.rows(
          "channels",
          "Also these channels",
          "",
          "None yet: only age-restricted channels are covered.",
          this.listed,
        ),
      );
    }
    rows.push(uiLib.row([uiLib.settings_form(["dms", "own"])]));
    rows = h.extended(
      rows,
      this.channels.rows(
        "ignored",
        "Ignored Channels",
        "Channels to not blur attachments in, whatever else says.",
        "None yet.",
        this.ignored,
      ),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  decorate(request: DecorateRequest) {
    return this.covers(request.room, request.own)
      ? {
          blur_media: true,
        }
      : undefined;
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.readLists();
    this.page();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    let redraw = false;
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (h.equal(tag, channelsLib.SERVERS_TAG) && this.channels.serversAnswered(answer)) {
        redraw = true;
      }
    }
    if (answers.touched()) {
      this.readLists();
      redecorate();
      redraw = true;
    }
    if (redraw) {
      this.page();
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      if (action === "channel") {
        this.toggleChannel(target);
      }
      return;
    }
    if (input.kind !== "widget") return;
    const slot = input.slot;
    const id = input.id;
    const value = input.value;
    if (slot !== "settings.page") return;
    if (id === "#opened") {
      this.channels.refresh(this.host);
      this.page();
      return;
    }
    for (const item of [
      ["ignored", "ignored"],
      ["channels", "channels"],
    ]) {
      const [list, key] = item;
      const taken = list === "ignored" ? h.clone(this.ignored) : h.clone(this.listed);
      const changed = this.channels.handleInput(list, id, value, taken);
      if (changed != null) {
        channelsLib.store(this.host, key, changed);
        if (list === "ignored") {
          this.ignored = changed;
        } else {
          this.listed = changed;
        }
        redecorate();
        this.page();
        return;
      }
    }
    if (this.channels.takeRedraw()) {
      this.page();
    }
  }
}

const plugin = new Blur();
register({
  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
  },

  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
