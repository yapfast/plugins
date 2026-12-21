import { register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, post } from "../../kit/host";
import { Request, refusal } from "../../kit/request";
import * as uiLib from "../../kit/ui";
import * as voiceLib from "../../kit/voice";

export const NOTIFICATION =
  "https://raw.githubusercontent.com/Equicord/Equibored/main/sounds/waitForSlot/notification.mp3";

export function spot(room: string) {
  const callResult = Request.create("rooms.get", {
    room,
  }).call();
  if (h.has(callResult, "ok")) {
    const v = callResult.ok;
    return Spot.read(v);
  } else {
    return Object.assign(new Spot(), {
      name: "the channel",
    });
  }
}

export class WaitForSlot {
  host = new Host();
  waiting: string | undefined = undefined;

  /** The notification sound, base64, once downloaded. */
  sound: string | undefined = undefined;
  asked = false;

  /** Fetches the notification sound when it is wanted and isn't here yet. */
  download() {
    if (this.sound != null || this.asked || !this.host.boolean("notification_sound")) return;
    this.asked = true;
    const answer = this.host.ask("http.fetch", h.http_HttpRequest_get(NOTIFICATION), "sound");
    if (answer != null) {
      this.soundArrived(answer);
    }
  }

  soundArrived(answer: Answer) {
    this.asked = false;
    let body;
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      body = h.and_then(h.filter(h.ok(value), h.http_HttpResponse_is_success), (response) =>
        h.ok(h.http_body(response)),
      );
    } else {
      body = undefined;
    }
    const filterResult = h.filter(body, (nextBody) => !h.is_empty(nextBody));
    if (filterResult != null) {
      this.sound = h.base64_encode(filterResult);
    } else {
      uiLib.toast_icon("Wait For Slot couldn't download its sound from GitHub", "close");
    }
  }

  /** The sound of a slot opening, as the original plays it. */
  chime() {
    const entry = [this.host.boolean("notification_sound"), this.sound] as const;
    if (entry[0] === true && entry[1] != null) {
      const sound = entry[1];
      post("audio.play", {
        sound_base64: sound,
      });
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.download();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (tag === "sound") {
        this.soundArrived(answer);
      }
    }
    if (answers.settings.some((key) => key === "notification_sound")) {
      this.download();
    }
  }

  handleEvent(event: Event) {
    if (event.kind !== "voice_leave") return;
    const cloneResult = h.clone(this.waiting);
    if (cloneResult == null) return;
    const queued = cloneResult;
    if (!h.equal(h.as_str(h.get(event.payload, "room")), h.as_str(queued))) return;
    const now = spot(queued);
    if (now.full()) return;
    this.chime();
    if (!this.host.boolean("keep_waiting")) {
      this.waiting = undefined;
    }
    if (this.host.boolean("notification_notice")) {
      const name = now.name;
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
  }

  handleInput(input: Input) {
    if (input.kind === "menu" && input.action === "vc-wait-for-slot") {
      const target = input.target;
      if (h.equal(this.waiting, target)) {
        this.waiting = undefined;
        uiLib.toast_icon("Left the queue", "close");
      } else {
        const now = spot(target);
        if (!now.full() && !this.host.boolean("queue_any")) {
          uiLib.toast_icon(`${now.name} isn't full (${now.count()}): join it from its row`, "headphones");
          return;
        }
        this.waiting = target;
        uiLib.toast_icon(`Waiting for a spot in ${now.name} (${now.count()})`, "headphones");
      }
    } else if (input.kind === "widget" && input.slot === "toast") {
      const id = input.id;
      const room = h.strip_prefix(id, "join:");
      if (room != null) {
        uiLib.clear_slot("toast");
        const why = refusal(voiceLib.join(room, false).call());
        if (why != null) {
          uiLib.toast_icon(`Couldn't join: ${why}`, "close");
        } else if (h.equal(this.waiting, room)) {
          this.waiting = undefined;
        }
      }
    }
  }
}

export class Spot {
  name = "";
  people = 0;
  limit: number | undefined = undefined;

  static read(room: any) {
    return Object.assign(new Spot(), {
      name: h.as_str(room?.name) ?? "the channel",
      people: h.map_or(h.as_array(room?.voice), 0, h.len),
      limit: h.filter(
        h.map(h.as_u64(room?.user_limit), (n) => h.integer(n)),
        (n) => n > 0,
      ),
    });
  }

  /** Full as the original tells it: a limit, and as many people as it allows. */
  full() {
    return h.is_some_and(this.limit, (limit) => this.people >= limit);
  }

  /** "4 of 5 in" or "4 in, no limit". */
  count() {
    const nextLimit = this.limit;
    if (nextLimit != null) {
      return `${this.people} of ${nextLimit} in`;
    } else return `${this.people} in, no limit`;
  }
}

const plugin = new WaitForSlot();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
