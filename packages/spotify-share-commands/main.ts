import { register, type Answer, type Batch, type Command, type Json } from "@yapfast/sdk";
import * as h from "../../kit/helpers";
import { Host, post } from "../../kit/host";
import { url_encode } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const SEARCH = "https://open.spotify.com/search/";

/** What a command shares, from `spotify.now`'s answer. */
export function link(kind: string, now: Json) {
  try {
    if (now == null || (h.get(now, "track") == null && h.get(now, "uri") == null))
      return h.error("You're not listening to any music.");
    const artists = h.collect(h.filter_map(h.iter(h.as_array(h.get(now, "artists"))), h.as_str));
    if (kind === "track") {
      const uri = h.as_str(h.get(now, "uri")) ?? "";
      const id = h.filter(h.strip_prefix(uri, "spotify:track:"), (id) => !h.is_empty(id));
      if (id != null) {
        return `https://open.spotify.com/track/${id}`;
      } else return h.error("Failed to find the track on spotify.");
    } else if (kind === "album") {
      const album = h.requireValue(
        h.ok_or(
          h.filter(h.as_str(h.get(now, "album")), (a) => !h.is_empty(a)),
          "Failed to find the album on Spotify.",
        ),
      );
      let query;
      const firstResult = h.first(artists);
      if (firstResult != null) {
        const artist = firstResult;
        query = `${album} ${artist}`;
      } else {
        query = album;
      }
      return `${SEARCH}${url_encode(query)}/albums`;
    } else {
      const artist = h.requireValue(h.ok_or(h.first(artists), "Failed to find the artist on Spotify."));
      return `${SEARCH}${url_encode(artist)}/artists`;
    }
  } catch (error) {
    return h.propagate(error);
  }
}

export class Share {
  host = new Host();

  finish(room: string, kind: string, message: string, answer: Answer) {
    let now;
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      now = value;
    } else if (h.has(answer, "denied")) {
      const reason = h.reason(answer);
      return this.fail(reason);
    } else if (h.has(answer, "error")) {
      const nextMessage = h.reason(answer);
      return this.fail(nextMessage);
    } else {
      return this.fail("Spotify didn't answer.");
    }
    const url = link(kind, now);
    if (!h.failed(url)) {
      const body = message.trim().length === 0 ? url : `${message.trim()} ${url}`;
      post("messages.send", {
        room,
        body,
      });
      return "none" as const;
    } else if (h.failed(url)) {
      const why = url.failure;
      return this.fail(why);
    }
  }

  /** The original answers a failure with a line only you see in the chat (sendBotMessage); Yapfast has no such line, so it is a corner card. */
  fail(why: any) {
    uiLib.toast(why);
    return "none" as const;
  }

  activate() {
    this.host.load({});
  }

  handleResults(ctx: Batch) {
    for (const item of this.host.absorb(ctx).replies) {
      const [tag, answer] = item;
      const parts = h.splitn(tag, 3, "|");
      const entry = [parts.next() ?? "", parts.next() ?? "", parts.next() ?? ""] as const;
      const kind = entry[0];
      const room = entry[1];
      const message = entry[2];
      this.finish(room, kind, message, answer);
    }
  }

  handleCommand(command: Command) {
    const room = h.clone(command.room) ?? "";
    if (h.is_empty(room)) return this.fail("Open a conversation first.");
    const message = h.as_str(command.options.message) ?? "";
    const tag = `${command.name}|${room}|${message}`;
    return (() => {
      const answer = this.host.ask("spotify.now", {}, tag);
      if (answer != null) {
        return this.finish(room, command.name, message, answer) ?? "none";
      } else return "none" as const;
    })();
  }
}

const plugin = new Share();
register({
  activate() {
    plugin.activate();
  },

  command(command) {
    return plugin.handleCommand(command);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
