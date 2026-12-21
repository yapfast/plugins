import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as requestLib from "../../kit/request";
import * as uiLib from "../../kit/ui";
import * as voiceLib from "../../kit/voice";
export const LAST = "last_call";
export const SESSION = "in_call";
export function wanted(age_ms, timeout_s, dm, only_dms, prevent, others) {
  if (age_ms > timeout_s * 1000.0) {
    return false;
  }

  if (only_dms && !dm) {
    return false;
  }

  let prevented =
    h.equal(prevent, "both") || (h.equal(prevent, "dms") && dm) || (h.equal(prevent, "servers") && !dm);
  return !(prevented && h.equal(others, 0));
}
export class VoiceRejoin {
  host = new hostLib.Host();
  was_in = false;
  offered = false;
  $me() {
    const value1 = requestLib.Request.new_("account.me", {}).$call();
    if (h.has(value1, "ok")) {
      let v = value1.ok;
      return h.map(h.as_str(v?.["id"]), (s) => h.discord_person_id(s)) ?? "";
    } else {
      return "";
    }
  }
  $state(payload, at) {
    const value2 = h.as_str(payload?.["room"]);
    if (
      value2 != null &&
      (() => {
        let room = value2;
        return !h.is_empty(room);
      })()
    ) {
      let room = value2;

      this.was_in = true;
      hostLib.put(this.host, LAST, { room: room, at: at });
      hostLib.put(this.host, SESSION, true);
    } else {
      if (this.was_in) {
        this.was_in = false;
        hostLib.put(this.host, SESSION, false);
      }
    }
  }
  $offer(now) {
    if (this.offered) {
      return;
    }

    this.offered = true;
    let in_call = hostLib.get(this.host, SESSION);
    if (h.equal(in_call, false)) {
      hostLib.remove(this.host, LAST);
      return;
    }

    let value3 = hostLib.get(this.host, LAST);
    if (!(value3 != null)) {
      return;
    }
    let saved = value3;
    let value4 = [h.as_str(saved?.["room"]), h.as_u64(saved?.["at"]) ?? 0];
    if (!(value4[0] != null)) {
      return;
    }
    let room = value4[0];
    let at = value4[1];
    let value5 = requestLib.Request.new_("rooms.get", { room: room }).$call();
    if (!h.has(value5, "ok")) {
      hostLib.put(this.host, SESSION, false);
      return;
    }
    let view = value5.ok;
    if (
      (() => {
        const value6 = requestLib.Request.new_("voice.state", {}).$call();
        if (
          h.has(value6, "ok") &&
          (() => {
            let v = value6.ok;
            return !(v == null);
          })()
        ) {
          let v = value6.ok;
          return true;
        } else {
          return false;
        }
      })()
    ) {
      hostLib.put(this.host, SESSION, false);
      return;
    }

    let dm = (h.as_bool(view?.["dm"]) ?? false) || (h.as_bool(view?.["group"]) ?? false);
    let me = this.$me();
    let others =
      h.map(h.as_array(view?.["voice"]), (a) =>
        h
          .filter(h.iter(a), (p) => !h.equal(h.map(h.as_str(p?.["id"]), h.discord_person_id), h.as_str(me)))
          .count(),
      ) ?? 0;
    let age = h.saturating_sub(now, at);
    if (
      !wanted(
        age,
        hostLib.number(this.host, "rejoin_timeout"),
        dm,
        this.host.boolean("apply_only_to_dms"),
        this.host.string("prevent_reconnect_if_call_ended"),
        others,
      )
    ) {
      hostLib.put(this.host, SESSION, false);
      return;
    }

    let name = h.as_str(view?.["name"]) ?? "your call";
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
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    return undefined;
  }
  $answered(ctx) {
    this.host.absorb(ctx);
  }
  $event(_ctx, event) {
    {
      const value7 = h.as_str(h.to_string(event.kind));
      if (value7 === "voice_state") {
        this.$state(event.payload, event.at);
      } else if (value7 === "account_ready") {
        let ms = h.integer(Math.max(Math.round(hostLib.number(this.host, "rejoin_delay") * 1000.0), 500.0));
        this.offered = false;
        h.timers_after(ms, "offer");
      } else {
      }
    }
    return undefined;
  }
  $timer(_ctx, tag) {
    if (h.equal(tag, "offer")) {
      this.$offer(hostLib.now_ms());
    }

    return undefined;
  }
  $input(_ctx, input) {
    let value8;
    let slot;
    let id;
    let value9;
    let room;
    if (
      ((value8 = input), value8?.kind === "widget") &&
      ((slot = value8.slot), true) &&
      ((id = value8.id), true) &&
      h.equal(slot, "toast") &&
      ((value9 = h.strip_prefix(id, "join:")), value9 != null) &&
      ((room = value9), true)
    ) {
      uiLib.clear_slot("toast");
      {
        let why = requestLib.refusal(voiceLib.join(room, false).$call());
        if (why != null) {
          uiLib.toast_icon(`Couldn't rejoin: ${why}`, "close");
        }
      }
    }
  }
}
const plugin = new VoiceRejoin();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
