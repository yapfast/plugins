import { call, post, register, type Answer, type Command } from "@yapfast/sdk";
import { reason as answerReason } from "../../kit/helpers";
import { url_encode as urlEncode } from "../../kit/text";
import { toast } from "../../kit/ui";

const pending = new Map<string, Command>();
const search = "https://open.spotify.com/search/";

function share({ name, room, options }: Command, answer: Answer) {
  if (!room) return;
  if (answer === "unsupported" || !("ok" in answer))
    return toast(answerReason(answer) ?? "Spotify didn't answer.");
  const song = answer.ok;
  if (!song || typeof song !== "object" || Array.isArray(song) || (song.track == null && song.uri == null))
    return toast("You're not listening to any music.");
  const artist = Array.isArray(song.artists)
    ? song.artists.find((value) => typeof value === "string")
    : undefined;
  let url: string;
  if (name === "track") {
    const prefix = "spotify:track:";
    const id =
      typeof song.uri === "string" && song.uri.startsWith(prefix) ? song.uri.slice(prefix.length) : "";
    if (!id) return toast("Failed to find the track on spotify.");
    url = "https://open.spotify.com/track/" + id;
  } else if (name === "album") {
    if (typeof song.album !== "string" || !song.album) return toast("Failed to find the album on Spotify.");
    const query = artist == null ? song.album : song.album + " " + artist;
    url = search + urlEncode(query) + "/albums";
  } else {
    if (artist == null) return toast("Failed to find the artist on Spotify.");
    url = search + urlEncode(artist) + "/artists";
  }
  const message = typeof options.message === "string" ? options.message.trim() : "";
  post("messages.send", {
    room,
    body: message ? message + " " + url : url,
  });
}

register({
  command(command) {
    if (!command.room) {
      toast("Open a conversation first.");
      return "none";
    }
    const answer = call("spotify.now");
    if (answer !== "unsupported" && "pending" in answer) pending.set(answer.pending.tag, command);
    else share(command, answer);
    return "none";
  },
  event({ results }) {
    for (const { call, answer } of results) {
      const key = String(call);
      const command = pending.get(key);
      if (!command) continue;
      pending.delete(key);
      share(command, answer);
    }
  },
});
