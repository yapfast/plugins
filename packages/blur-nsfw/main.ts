import { register, type Batch } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_bool as asBoolean,
  clone,
  get as getField,
  has as hasField,
  hydrate,
  retain,
} from "../../kit/helpers";
import { Channels, SERVERS_TAG, channelOf, ids, store } from "./channels";
import { Host } from "../../kit/host";
import { DecorateRequest, redecorate } from "../../kit/index";
import { is_dm as isDm } from "../../kit/text";
import * as ui from "../../kit/ui";

const host = new Host();
const currentNsfw: Record<string, boolean> = Object.create(null);
/** The two id settings, as lists: Ignored Channels and Also these channels. */
let ignored: string[] = [];
let listed: string[] = [];
const channels = new Channels();

function isNsfw(room: string) {
  const known = getField(currentNsfw, room);
  if (known != null) return known;
  let answer;
  const reply = host.ask(
    "rooms.get",
    {
      room,
    },
    "room",
  );
  if (reply != null && hasField(reply, "ok")) {
    const nextRoom = reply.ok;
    answer = asBoolean(getField(nextRoom, "nsfw"));
  } else {
    answer = undefined;
  }
  {
    const nsfw = answer;
    if (nsfw != null) {
      currentNsfw[room] = nsfw;
    }
  }
  return answer ?? false;
}
/** Whether this row's pictures are covered. */
function covers(room: string, own: boolean) {
  if (own && !host.boolean("own")) return false;
  if (isDm(room)) return host.boolean("dms");
  const channel = channelOf(room);
  if (ignored.some((id) => id === channel)) return false;
  const where = host.string("where");
  if (where === "all") return true;
  if (where === "listed") return listed.some((id) => id === channel) || isNsfw(room);
  return isNsfw(room);
}
/** The id settings read again, after a change or at start. */
function readLists() {
  ignored = ids(host.string("ignored"));
  listed = ids(host.string("channels"));
}

function toggleChannel(room: string) {
  const channel = channelOf(room);
  if (channel.length === 0) return;
  const covered = covers(room, false);
  if (covered) {
    if (listed.includes(channel)) {
      retain(listed, (id) => id !== channel);
      store(host, "channels", listed);
    }
    if (covers(room, false)) {
      ignored.push(channel);
      store(host, "ignored", ignored);
    }
    ui.toast("Media here shows without a cover now");
  } else {
    if (ignored.includes(channel)) {
      retain(ignored, (id) => id !== channel);
      store(host, "ignored", ignored);
    }
    if (!covers(room, false)) {
      if (host.string("where") === "nsfw") {
        host.set("where", "listed");
      }
      listed.push(channel);
      store(host, "channels", listed);
    }
    ui.toast("Media here is blurred now");
  }
  redecorate();
  page();
}
/** The settings page: the manifest's rows, with the channel lists picked by name (and their servers' icons) where the original types ids. */
function page() {
  const rows = [ui.row([ui.settings_form(["where"])])];
  if (host.string("where") === "listed") {
    rows.push(
      ...channels.rows(
        "channels",
        "Also these channels",
        "",
        "None yet: only age-restricted channels are covered.",
        listed,
      ),
    );
  }
  rows.push(ui.row([ui.settings_form(["dms", "own"])]));
  rows.push(
    ...channels.rows(
      "ignored",
      "Ignored Channels",
      "Channels to not blur attachments in, whatever else says.",
      "None yet.",
      ignored,
    ),
  );
  ui.set_slot("settings.page", ui.tree(rows));
}

function decorate(request: DecorateRequest) {
  return covers(request.room, request.own)
    ? {
        blur_media: true,
      }
    : undefined;
}

function handleResults(batch: Batch) {
  const answers = host.absorb(batch);
  let redraw = false;
  for (const [tag, answer] of answers.replies) {
    if (tag === SERVERS_TAG && channels.serversAnswered(answer)) {
      redraw = true;
    }
  }
  if (answers.touched()) {
    readLists();
    redecorate();
    redraw = true;
  }
  if (redraw) {
    page();
  }
}

register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    host.load(manifest);
    host.read_all();
    readLists();
    page();
  },
  input(input: Input) {
    if (input.kind === "menu") {
      const { action, target } = input;
      if (action === "channel") {
        toggleChannel(target);
      }
      return;
    }
    if (input.kind !== "widget") return;
    const { slot, id, value } = input;
    if (slot !== "settings.page") return;
    if (id === "#opened") {
      channels.refresh(host);
      page();
      return;
    }
    for (const [list, key] of [
      ["ignored", "ignored"],
      ["channels", "channels"],
    ]) {
      const taken = list === "ignored" ? clone(ignored) : listed;
      const changed = channels.handleInput(list, id, value, taken);
      if (changed != null) {
        store(host, key, changed);
        if (list === "ignored") {
          ignored = changed;
        } else {
          listed = changed;
        }
        redecorate();
        page();
        return;
      }
    }
    if (channels.takeRedraw()) {
      page();
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
