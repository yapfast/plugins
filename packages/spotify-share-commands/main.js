import { register } from "@yapfast/sdk";

import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const SEARCH = "https://open.spotify.com/search/";
export function link(kind, now) {
  try {
    if (now == null || (now?.["track"] == null && now?.["uri"] == null)) {
      return h.error("You're not listening to any music.");
    }

    let artists = h.collect(h.filter_map(h.iter(h.as_array(now?.["artists"])), h.as_str));
    {
      const value1 = kind;
      if (value1 === "track") {
        let uri = h.as_str(now?.["uri"]) ?? "";
        let id = h.filter(h.strip_prefix(uri, "spotify:track:"), (id) => !h.is_empty(id));
        {
          const value2 = id;
          if (value2 != null) {
            let id3 = value2;
            return `https://open.spotify.com/track/${id3}`;
          } else if (value2 == null) {
            return h.error("Failed to find the track on spotify.");
          }
        }
      } else if (value1 === "album") {
        let album = h.requireValue(
          h.ok_or(
            h.filter(h.as_str(now?.["album"]), (a) => !h.is_empty(a)),
            "Failed to find the album on Spotify.",
          ),
        );
        let query4;
        {
          const value5 = h.first(artists);
          if (value5 != null) {
            let artist = value5;
            query4 = `${album} ${artist}`;
          } else if (value5 == null) {
            query4 = album;
          }
        }
        return `${SEARCH}${textLib.url_encode(query4)}/albums`;
      } else {
        let artist = h.requireValue(h.ok_or(h.first(artists), "Failed to find the artist on Spotify."));
        return `${SEARCH}${textLib.url_encode(artist)}/artists`;
      }
    }
  } catch (error) {
    return h.propagate(error);
  }
}
export class Share {
  host = new hostLib.Host();
  $finish(room, kind, message, answer) {
    let now6;
    {
      const value7 = answer;
      if (h.has(value7, "ok")) {
        let value = value7.ok;
        now6 = value;
      } else if (h.has(value7, "denied")) {
        let reason = value7.error?.message ?? value7.denied?.reason;
        return this.$fail(reason);
      } else if (h.has(value7, "error")) {
        let message8 = value7.error?.message ?? value7.denied?.reason;
        return this.$fail(message8);
      } else {
        return this.$fail("Spotify didn't answer.");
      }
    }
    {
      const value9 = link(kind, now6);
      if (!h.failed(value9)) {
        let url = value9;
        {
          let body10;
          if (h.is_empty(message.trim())) {
            body10 = url;
          } else {
            body10 = `${message.trim()} ${url}`;
          }

          hostLib.post("messages.send", { room: room, body: body10 });
          return "none";
        }
      } else if (h.failed(value9)) {
        let why = value9.failure;
        return this.$fail(why);
      }
    }
  }
  $fail(why) {
    uiLib.toast(why);
    return "none";
  }
  $activate(_ctx, _activation) {
    this.host.load("{}");
    return undefined;
  }
  $answered(ctx) {
    for (const item11 of h.items(this.host.absorb(ctx).replies)) {
      let tag = item11[0];
      let answer = item11[1];
      let parts = h.splitn(tag, 3, "|");
      let value12 = [parts.next() ?? "", parts.next() ?? "", parts.next() ?? ""];
      let kind = value12[0];
      let room = value12[1];
      let message = value12[2];
      this.$finish(room, kind, message, answer);
    }
  }
  $command(_ctx, command) {
    let room = h.clone(command.room) ?? "";
    if (h.is_empty(room)) {
      return this.$fail("Open a conversation first.");
    }

    let message = command.options["message"] ?? "";
    let tag = `${command.name}|${room}|${message}`;
    return (() => {
      const value13 = this.host.ask("spotify.now", {}, tag);
      if (value13 != null) {
        let answer = value13;
        return this.$finish(room, command.name, message, answer);
      } else if (value13 == null) {
        return "none";
      }
    })();
  }
}
const plugin = new Share();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  command(command) {
    return plugin.$command({}, command);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
