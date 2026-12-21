import { register, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, getStored, numericSetting, putStored, removeStored } from "../../kit/host";
import { Request, refusal } from "../../kit/request";
import * as uiLib from "../../kit/ui";
import * as voiceLib from "../../kit/voice";

export const LAST = "last_call";
export const SESSION = "in_call";

/** Whether the saved call is still worth an offer: the timing, the mode and who is in it. */
export function wanted(
  ageMs: number,
  timeoutS: number,
  dm: boolean,
  onlyDms: boolean,
  prevent: string,
  others: number,
) {
  if (ageMs > timeoutS * 1000.0) return false;
  if (onlyDms && !dm) return false;
  const prevented = prevent === "both" || (prevent === "dms" && dm) || (prevent === "servers" && !dm);
  return !(prevented && others === 0);
}

export class VoiceRejoin {
  host = new Host();

  /** This run has been in a call, so a call that ends is the person leaving. */
  was_in = false;
  offered = false;

  withMe() {
    const callResult = Request.create("account.me", {}).call();
    if (h.has(callResult, "ok")) {
      const v = callResult.ok;
      return h.map(h.as_str(h.get(v, "id")), (s) => h.discord_person_id(s)) ?? "";
    } else {
      return "";
    }
  }

  state(payload: Json, at: number) {
    const asStrResult = h.as_str(h.get(payload, "room"));
    if (asStrResult != null && !h.is_empty(asStrResult)) {
      const room = asStrResult;
      this.was_in = true;
      putStored(this.host, LAST, {
        room,
        at,
      });
      putStored(this.host, SESSION, true);
    } else if (this.was_in) {
      this.was_in = false;
      putStored(this.host, SESSION, false);
    }
  }

  /** After signing in, once: offer the saved call, if the settings and the call allow it. */
  offer(now: number) {
    if (this.offered) return;
    this.offered = true;
    const inCall = getStored(this.host, SESSION);
    if (inCall === false) {
      removeStored(this.host, LAST);
      return;
    }
    const getResult = getStored(this.host, LAST);
    if (getResult == null) return;
    const saved = getResult;
    const entry = [h.as_str(saved?.room), h.as_u64(saved?.at) ?? 0] as const;
    if (entry[0] == null) return;
    const [room, at] = entry;
    const callResult = Request.create("rooms.get", {
      room,
    }).call();
    if (!h.has(callResult, "ok")) {
      putStored(this.host, SESSION, false);
      return;
    }
    const view = callResult.ok;
    if (
      (() => {
        const nextCallResult = Request.create("voice.state", {}).call();
        if (h.has(nextCallResult, "ok") && nextCallResult.ok != null) {
          return true;
        } else {
          return false;
        }
      })()
    ) {
      putStored(this.host, SESSION, false);
      return;
    }
    const dm = (h.as_bool(h.get(view, "dm")) ?? false) || (h.as_bool(h.get(view, "group")) ?? false);
    const me = this.withMe();
    const others =
      h.map(h.as_array(h.get(view, "voice")), (a) =>
        h
          .filter(h.iter(a), (p) => !h.equal(h.map(h.as_str(p?.id), h.discord_person_id), h.as_str(me)))
          .count(),
      ) ?? 0;
    const age = h.saturating_sub(now, at);
    if (
      !wanted(
        age,
        numericSetting(this.host, "rejoin_timeout"),
        dm,
        this.host.boolean("apply_only_to_dms"),
        this.host.string("prevent_reconnect_if_call_ended"),
        others,
      )
    ) {
      putStored(this.host, SESSION, false);
      return;
    }
    const name = h.as_str(h.get(view, "name")) ?? "your call";
    uiLib.set_slot(
      "toast",
      uiLib.tree([
        uiLib.row([
          uiLib.list_row(
            "",
            uiLib.clip(`Rejoin ${name}?`, 80),
            "You were in this call when Yapfast closed",
            false,
            [uiLib.small(uiLib.primary(`join:${room}`, "Join"))],
          ),
        ]),
      ]),
    );
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
  }

  handleResults(ctx: Batch) {
    this.host.absorb(ctx);
  }

  handleEvent(event: Event) {
    const kind = event.kind;
    if (kind === "voice_state") {
      this.state(event.payload, event.at);
    } else if (kind === "account_ready") {
      const ms = Math.trunc(Math.max(Math.round(numericSetting(this.host, "rejoin_delay") * 1000.0), 500.0));
      this.offered = false;
      h.timers_after(ms, "offer");
    }
  }

  handleTimer(tag: string) {
    if (tag === "offer") {
      this.offer(appNowMs());
    }
  }

  handleInput(input: Input) {
    let entry;
    let room;
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      if (
        slot === "toast" &&
        ((entry = h.strip_prefix(id, "join:")), entry != null) &&
        ((room = entry), true)
      ) {
        uiLib.clear_slot("toast");
        const why = refusal(voiceLib.join(room, false).call());
        if (why != null) {
          uiLib.toast_icon(`Couldn't rejoin: ${why}`, "close");
        }
      }
    }
  }
}

const plugin = new VoiceRejoin();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
