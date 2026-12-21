import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as requestLib from "../../kit/request";
import * as uiLib from "../../kit/ui";
import * as voiceLib from "../../kit/voice";
export const NOTIFICATION =
  "https://raw.githubusercontent.com/Equicord/Equibored/main/sounds/waitForSlot/notification.mp3";
export function spot(room) {
  const value1 = requestLib.Request.new_("rooms.get", { room: room }).$call();
  if (h.has(value1, "ok")) {
    let v = value1.ok;
    return Spot.read(v);
  } else {
    return Object.assign(new Spot(), { name: "the channel" });
  }
}
export class WaitForSlot {
  host = new hostLib.Host();
  waiting = undefined;
  sound = undefined;
  asked = false;
  $download() {
    if (this.sound != null || this.asked || !this.host.boolean("notification_sound")) {
      return;
    }

    this.asked = true;
    {
      let answer = this.host.ask("http.fetch", h.http_HttpRequest_get(NOTIFICATION), "sound");
      if (answer != null) {
        this.$sound_arrived(answer);
      }
    }
  }
  $sound_arrived(answer) {
    this.asked = false;
    let body3;
    {
      const value4 = answer;
      if (h.has(value4, "ok")) {
        let value = value4.ok;
        body3 = h.and_then(h.filter(h.ok(value), h.http_HttpResponse_is_success), (response) =>
          h.ok(h.http_body(response)),
        );
      } else {
        body3 = undefined;
      }
    }
    {
      const value5 = h.filter(body3, (body6) => !h.is_empty(body6));
      if (value5 != null) {
        let body7 = value5;
        this.sound = h.base64_encode(body7);
      } else if (value5 == null) {
        uiLib.toast_icon("Wait For Slot couldn't download its sound from GitHub", "close");
      }
    }
  }
  $chime() {
    let value8;
    let sound;
    if (
      ((value8 = [this.host.boolean("notification_sound"), this.sound]),
      value8[0] === true && value8[1] != null) &&
      ((sound = value8[1]), true)
    ) {
      hostLib.post("audio.play", { sound_base64: sound });
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$download();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item9 of h.items(answers.replies)) {
      let tag = item9[0];
      let answer = item9[1];
      if (h.equal(tag, "sound")) {
        this.$sound_arrived(answer);
      }
    }
    if (h.any(h.iter(answers.settings), (key) => h.equal(key, "notification_sound"))) {
      this.$download();
    }
  }
  $event(_ctx, event) {
    if (!h.equal(h.to_string(event.kind), "voice_leave")) {
      return undefined;
    }

    let value10 = h.clone(this.waiting);
    if (!(value10 != null)) {
      return undefined;
    }
    let queued = value10;
    if (!h.equal(h.as_str(event.payload?.["room"]), h.as_str(queued))) {
      return undefined;
    }

    let now = spot(queued);
    if (now.$full()) {
      return undefined;
    }

    this.$chime();
    if (!this.host.boolean("keep_waiting")) {
      this.waiting = undefined;
    }

    if (this.host.boolean("notification_notice")) {
      let name = now.name;
      uiLib.set_slot(
        "toast",
        uiLib.tree([
          uiLib.row([
            uiLib.list_row(
              "",
              uiLib.clip(`A spot may have opened in ${name}`, 80),
              "Someone just left",
              false,
              [uiLib.small(uiLib.primary(`join:${queued}`, "Join"))],
            ),
          ]),
        ]),
      );
    }

    return undefined;
  }
  $input(_ctx, input) {
    const value11 = input;
    if (
      value11?.kind === "menu" &&
      (() => {
        let action = value11.action;
        let target = value11.target;
        return h.equal(action, "vc-wait-for-slot");
      })()
    ) {
      let action = value11.action;
      let target = value11.target;

      if (h.equal(this.waiting, h.as_str(target))) {
        this.waiting = undefined;
        uiLib.toast_icon("Left the queue", "close");
      } else {
        let now = spot(target);
        if (!now.$full() && !this.host.boolean("queue_any")) {
          uiLib.toast_icon(`${now.name} isn't full (${now.$count()}): join it from its row`, "headphones");
          return;
        }

        this.waiting = target;
        uiLib.toast_icon(`Waiting for a spot in ${now.name} (${now.$count()})`, "headphones");
      }
    } else if (
      value11?.kind === "widget" &&
      (() => {
        let slot = value11.slot;
        let id = value11.id;
        return h.equal(slot, "toast");
      })()
    ) {
      let slot = value11.slot;
      let id = value11.id;

      let room = h.strip_prefix(id, "join:");
      if (room != null) {
        uiLib.clear_slot("toast");
        {
          let why = requestLib.refusal(voiceLib.join(room, false).$call());
          if (why != null) {
            uiLib.toast_icon(`Couldn't join: ${why}`, "close");
          } else {
            if (h.equal(this.waiting, room)) {
              this.waiting = undefined;
            }
          }
        }
      }
    } else {
    }
  }
}
export class Spot {
  name = "";
  people = 0;
  limit = undefined;
  static read(room) {
    return Object.assign(new Spot(), {
      name: h.as_str(room?.["name"]) ?? "the channel",
      people: h.map_or(h.as_array(room?.["voice"]), 0, h.len),
      limit: h.filter(
        h.map(h.as_u64(room?.["user_limit"]), (n) => h.integer(n)),
        (n) => n > 0,
      ),
    });
  }
  $full() {
    return h.is_some_and(this.limit, (limit) => this.people >= limit);
  }
  $count() {
    const value14 = this.limit;
    if (value14 != null) {
      let limit = value14;
      return `${this.people} of ${limit} in`;
    } else if (value14 == null) {
      return `${this.people} in, no limit`;
    }
  }
}
const plugin = new WaitForSlot();
register({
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
