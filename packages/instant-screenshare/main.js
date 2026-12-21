import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as requestLib from "../../kit/request";
import * as scopeLib from "../../kit/scope";
import * as uiLib from "../../kit/ui";
import * as voiceLib from "../../kit/voice";
export const SECTIONS = [
  [
    "When you join a call",
    ["instant_screenshare", "source_kind", "source_name", "audio", "resolution", "fps"],
  ],
  ["Key", ["keybind_screenshare"]],
];
export function quality(resolution, fps) {
  let resolution1;
  if (h.equal(resolution, "last")) {
    resolution1 = undefined;
  } else {
    resolution1 = voiceLib.Resolution.parse(resolution);
  }

  return [resolution1, fps >= 1 ? (() => h.integer(h.clamp(fps, 1, 120)))() : undefined];
}
export function is_stage(room) {
  let rooms = requestLib.answer(requestLib.Request.new_("rooms.list", { limit: 2000 }).$call());
  return h.is_some_and(
    h.and_then(rooms, (rooms3) => h.clone(h.as_array(rooms3))),
    (rooms2) =>
      h.any(
        h.iter(rooms2),
        (r) => h.equal(h.as_str(r?.["room"]), room) && h.equal(h.as_str(r?.["kind"]), "stage"),
      ),
  );
}
export function streaming() {
  let call = requestLib.answer(requestLib.Request.new_("voice.state", null).$call());
  return h.is_some_and(call, (call4) => h.as_bool(call4?.["streaming"]) ?? false);
}
export class Instant {
  host = new hostLib.Host();
  scope = scopeLib.Picker.default_();
  started = false;
  first_seen = false;
  starting = false;
  static default_() {
    return Object.assign(new Instant(), {
      host: new hostLib.Host(),
      scope: scopeLib.Picker.default_().$labels(
        Object.assign(scopeLib.Labels.default_(), { mode: "Where a share starts" }),
      ),
      started: false,
      first_seen: false,
      starting: false,
    });
  }
  $page() {
    let rows = formLib.sections(SECTIONS);
    rows = h.extended(rows, this.scope.$rows("Where a share starts when you join."));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $start() {
    if (this.starting) {
      return;
    }

    let value5 = quality(this.host.string("resolution"), hostLib.integer(this.host, "fps"));
    let resolution = value5[0];
    let fps = value5[1];
    let name = this.host.string("source_name");
    let name6 = name.trim();
    let kind = this.host.string("source_kind");
    let source = !h.equal(kind, "last")
      ? (() => ({ kind: kind, id: undefined, name: !h.is_empty(name6) ? name6 : undefined }))()
      : undefined;
    let audio = this.host.string("audio");
    let audio7 = !h.equal(audio, "last") ? h.as_str(audio) : undefined;
    this.starting = true;
    {
      let answer = voiceLib.go_live_with(resolution, fps, source, audio7).$ask(this.host, "golive");
      if (answer != null) {
        this.$went_live(answer);
      }
    }
  }
  $went_live(answer) {
    this.starting = false;
    {
      let value9;
      let reason;
      if (
        ((value9 = answer), h.has(value9, "denied") || h.has(value9, "error")) &&
        ((reason = value9.error?.message ?? value9.denied?.reason), true)
      ) {
        uiLib.toast_icon(`Couldn't start the share: ${reason}`, "eye-off");
      }
    }
  }
  $voice_state(call) {
    let room = h.map(h.as_str(call?.["room"]), h.to_owned);
    let first = h.take(this.first_seen, () => (this.first_seen = false));
    let value10 = room;
    if (!(value10 != null)) {
      this.started = false;
      return;
    }
    let room11 = value10;
    if (this.started || !h.equal(h.as_str(call?.["phase"]), "connected")) {
      return;
    }

    this.started = true;
    if (first || !this.host.boolean("instant_screenshare") || !this.scope.scope.$covers(room11)) {
      return;
    }

    if (is_stage(room11)) {
      return;
    }

    if (h.as_bool(call?.["streaming"]) ?? false) {
      voiceLib.stop_live().$done();
      return;
    }

    this.$start();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.scope.$load(this.host);
    this.first_seen = true;
    this.$page();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let redraw = answers.touched();
    for (const item12 of h.items(answers.replies)) {
      let tag = item12[0];
      let answer = item12[1];
      if (h.equal(tag, "golive")) {
        this.$went_live(answer);
        continue;
      }

      redraw |= this.scope.$answered(tag, answer);
    }
    if (redraw) {
      this.$page();
    }
  }
  $event(_ctx, event) {
    if (h.equal(h.to_string(event.kind), "voice_state")) {
      this.$voice_state(event.payload);
    }

    return undefined;
  }
  $input(_ctx, input) {
    const value13 = input;
    if (
      value13?.kind === "keybind" &&
      (() => {
        let action = value13.action;
        return h.equal(action, "share");
      })()
    ) {
      let action = value13.action;

      if (!this.host.boolean("keybind_screenshare")) {
        uiLib.toast('Turn on "Use a key to start and stop a share" in Instant Screenshare\'s settings');
      } else {
        if (this.starting) {
        } else {
          if (streaming()) {
            voiceLib.stop_live().$done();
          } else {
            this.$start();
          }
        }
      }
    } else if (
      value13?.kind === "keybind" &&
      (() => {
        let action = value13.action;
        return h.equal(action, "toggle");
      })()
    ) {
      let action = value13.action;
      {
        let on = !this.host.boolean("instant_screenshare");
        this.host.set("instant_screenshare", on);
        uiLib.toast_icon(
          (() => {
            if (on) {
              return "Instant Screenshare is on";
            } else {
              return "Instant Screenshare is off";
            }
          })(),
          (() => {
            if (on) {
              return "eye";
            } else {
              return "eye-off";
            }
          })(),
        );
      }
    } else if (
      value13?.kind === "widget" &&
      (() => {
        let slot = value13.slot;
        let id = value13.id;
        let value = value13.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value13.slot;
      let id = value13.id;
      let value = value13.value;

      if (h.equal(id, "#opened")) {
        this.scope.$refresh(this.host);
        return this.$page();
      }

      if (this.scope.$input(this.host, id, value) | this.scope.$take_redraw()) {
        this.$page();
      }
    } else {
    }
  }
}
const plugin = Instant.default_();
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
