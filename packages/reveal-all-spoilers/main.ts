import { post, register, setting } from "@yapfast/sdk";
import { MessageClick } from "../../kit/message";

function held({ ctrl, alt, meta }: MessageClick, key: string) {
  if (key === "alt") return alt && !ctrl && !meta;
  if (key === "meta") return meta && !ctrl && !alt;
  return ctrl && !alt && !meta;
}

register({
  event({ events }) {
    for (const { kind, room, payload } of events) {
      if (kind !== "message_click" || !room) continue;
      const click = MessageClick.read(payload);
      if (!click) continue;
      const single = click.clicks === 1 && held(click, setting("key", "ctrl"));
      if (!single && !(click.double() && click.plain() && setting("double", false))) continue;
      const all = single && click.shift && setting("chat", true);
      post(
        "messages.reveal_spoilers",
        all
          ? {
              room,
            }
          : {
              room,
              message: click.message,
            },
      );
    }
  },
});
