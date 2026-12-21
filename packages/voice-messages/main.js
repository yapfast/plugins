import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export function clock(ms) {
  let seconds = h.div_ceil(ms, 1000);
  return `${Math.trunc(seconds / 60)}:${h.format(seconds % 60, "02")}`;
}
export class Voice {
  host = new hostLib.Host();
  state = "Idle";
  room = "";
  $open_room() {
    return h.clone(this.room);
  }
  $draw() {
    if (!this.host.boolean("button")) {
      uiLib.clear_slot("composer");
      return;
    }

    let button1;
    {
      const value2 = this.state;
      if (value2?.variant === "Recording") {
        button1 = uiLib.icon_button("record", "stop", "Stop recording");
      } else {
        button1 = uiLib.icon_button("record", "mic", "Record a voice message");
      }
    }
    uiLib.set_slot("composer", uiLib.tree([uiLib.row([button1])]));
  }
  $toggle(room) {
    {
      const value3 = this.state;
      if (value3 === "Idle" || value3?.variant === "Ready") {
        let longest = h.clamp(hostLib.integer(this.host, "longest"), 1, 1200);
        this.state = { variant: "Recording", ...{ room: room } };
        let answer = this.host.ask("microphone.start", { format: "opus", max_seconds: longest }, "recorded");
        {
          let answer5 = answer;
          if (answer5 != null) {
            this.$recorded(answer5);
          }
        }
      } else if (value3?.variant === "Recording") {
        hostLib.post("microphone.stop", null);
      }
    }
    this.$draw();
  }
  $recorded(answer) {
    let value6 = this.state;
    this.state = "Idle";
    if (!(value6?.variant === "Recording")) {
      return;
    }
    let room = value6.room;
    let value7;
    {
      const value8 = answer;
      if (h.has(value8, "ok")) {
        let value = value8.ok;
        value7 = value;
      } else if (h.has(value8, "error") || h.has(value8, "denied")) {
        let message = value8.error?.message ?? value8.denied?.reason;

        uiLib.toast(`Couldn't record: ${message}`);
        this.$draw();
        return;
      } else {
        return;
      }
    }
    let recording = h.as_u64(value7?.["recording"]) ?? 0;
    let duration_ms = h.as_u64(value7?.["duration_ms"]) ?? 0;
    if (duration_ms < 300) {
      uiLib.toast("That recording was too short to send");
      this.$draw();
      return;
    }

    if (this.host.boolean("confirm")) {
      this.state = { variant: "Ready", ...{ room: room, recording: recording, duration_ms: duration_ms } };
      let preview = [
        uiLib.enabled(uiLib.icon_button("heard", "mic", "Your recording"), false),
        uiLib.text(clock(duration_ms)),
        uiLib.at_end(uiLib.muted("Ready to send")),
      ];
      if (h.equal(value7?.["stopped_by"], "length")) {
        preview = h.append(preview, uiLib.muted("It stopped at the longest length you set."));
      }

      uiLib.dialog(
        uiLib.tree([
          uiLib.row([uiLib.title("Record Voice Message")]),
          uiLib.row([uiLib.secondary("again", "Start recording")]),
          uiLib.row([uiLib.caption("Preview")]),
          { framed: true, cells: preview },
          uiLib.end_buttons([uiLib.primary("send", "Send")]),
        ]),
      );
    } else {
      this.$send(room, recording);
    }

    this.$draw();
  }
  $send(room, recording) {
    let answer = this.host.ask("messages.voice", { room: room, recording: recording }, "sent");
    if (answer != null) {
      this.$sent(answer);
    }
  }
  $sent(answer) {
    const value10 = answer;
    if (h.has(value10, "ok")) {
      uiLib.toast("Voice message sent");
    } else if (h.has(value10, "error") || h.has(value10, "denied")) {
      let message = value10.error?.message ?? value10.denied?.reason;
      uiLib.toast(`Failed to upload voice message: ${message}`);
    } else {
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$draw();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.$draw();
    }

    for (const item11 of h.items(answers.replies)) {
      let tag = item11[0];
      let answer = item11[1];
      {
        const value12 = h.as_str(tag);
        if (value12 === "recorded") {
          this.$recorded(answer);
        } else if (value12 === "sent") {
          this.$sent(answer);
        } else {
        }
      }
    }
  }
  $event(_ctx, event) {
    {
      let value13;
      if (((value13 = event), value13?.kind === "room_selected")) {
        this.room = event.room ?? "";
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    const value14 = input;
    if (
      value14?.kind === "widget" &&
      (() => {
        let slot = value14.slot;
        let id = value14.id;
        let subject = value14.subject;
        return h.equal(slot, "composer") && h.equal(id, "record");
      })()
    ) {
      let slot = value14.slot;
      let id = value14.id;
      let subject = value14.subject;
      {
        let room15;
        if (h.is_empty(subject)) {
          room15 = this.$open_room();
        } else {
          room15 = subject;
        }

        this.$toggle(room15);
      }
    } else if (
      value14?.kind === "keybind" &&
      (() => {
        let action = value14.action;
        return h.equal(action, "record");
      })()
    ) {
      let action = value14.action;
      {
        let room16;
        {
          const value17 = this.state;
          if (value17?.variant === "Recording" || value17?.variant === "Ready") {
            let room = value17.room;
            room16 = h.clone(room);
          } else if (value17 === "Idle") {
            room16 = this.$open_room();
          }
        }
        if (h.is_empty(room16)) {
          uiLib.toast("Open a conversation to record a voice message in");
          return;
        }

        this.$toggle(room16);
      }
    } else if (
      value14?.kind === "widget" &&
      (() => {
        let slot = value14.slot;
        let id = value14.id;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value14.slot;
      let id = value14.id;
      {
        let value18 = this.state;
        this.state = "Idle";
        if (!(value18?.variant === "Ready")) {
          return;
        }
        let room = value18.room;
        let recording = value18.recording;
        uiLib.clear_slot("dialog");
        {
          const value19 = h.as_str(id);
          if (value19 === "send") {
            this.$send(room, recording);
          } else if (value19 === "again") {
            this.$toggle(room);
          } else {
          }
        }
        this.$draw();
      }
    } else if (
      value14?.kind === "dismissed" &&
      (() => {
        let slot = value14.slot;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value14.slot;

      if (
        (() => {
          const value20 = this.state;
          if (value20?.variant === "Ready") {
            return true;
          } else {
            return false;
          }
        })()
      ) {
        this.state = "Idle";
      }
    } else {
    }
  }
}
export class State {
  static default_() {
    return "Idle";
  }
}
const plugin = new Voice();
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
