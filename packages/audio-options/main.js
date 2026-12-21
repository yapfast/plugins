import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as mediaLib from "../../kit/media";
import * as uiLib from "../../kit/ui";
export function options(set_speed, speed, loop_sounds) {
  let options1 = mediaLib.MediaOptions.new_();
  if (set_speed) {
    options1 = options1.$voice_speed(speed);
  }

  if (loop_sounds) {
    options1 = options1.$video_loop(true).$voice_loop(true);
  }

  return options1;
}
export class AudioOptions {
  host = new hostLib.Host();
  $apply() {
    options(
      this.host.boolean("set_speed"),
      hostLib.number(this.host, "voice_speed"),
      this.host.boolean("loop_sounds"),
    ).$send();
  }
  $row(want, target) {
    let value2 = h.rsplit_once(target, ":");
    if (!(value2 != null)) {
      return;
    }
    let message = value2[0];
    let index = value2[1];
    let room3;
    {
      const value4 = this.host.ask("rooms.selected", {}, "room");
      if (value4 != null && h.has(value4, "ok")) {
        let room = value4.ok;
        room3 = h.as_str(room?.["id"]) ?? "";
      } else {
        room3 = "";
      }
    }
    let tag = `${(() => {
      if (h.equal(want, "Copy")) {
        return "copy";
      } else {
        return "save";
      }
    })()}:${index}`;
    {
      let answer = this.host.ask("messages.get", { room: room3, message: message }, tag);
      if (answer != null) {
        this.$found(tag, answer);
      }
    }
  }
  $found(tag, answer) {
    let value6 = h.split_once(tag, ":") ?? [tag, "0"];
    let want = value6[0];
    let index = value6[1];
    let index7 = h.parse(index) ?? 0;
    let value8 = answer;
    if (!h.has(value8, "ok")) {
      return uiLib.toast("Couldn't read that voice message");
    }
    let message = value8.ok;
    let value9 = h.and_then(h.as_array(message?.["attachments"]), (files) => h.get(files, index7));
    if (!(value9 != null)) {
      return uiLib.toast("That voice message has no file");
    }
    let file = value9;
    let value10 = [h.as_str(file?.["name"]) ?? "voice-message.ogg", h.as_str(file?.["media"]) ?? ""];
    let name = value10[0];
    let media = value10[1];
    if (h.is_empty(media)) {
      return uiLib.toast("That voice message has no address");
    }

    if (h.equal(want, "copy")) {
      const value11 = this.host.ask("clipboard.write", { text: media }, "copied");
      if ((value11 != null && h.has(value11, "denied")) || (value11 != null && h.has(value11, "error"))) {
        let reason = value11.error?.message ?? value11.denied?.reason;
        uiLib.toast(`Couldn't copy the address: ${reason}`);
      } else {
        uiLib.toast("Copied audio URL");
      }
    } else {
      let answer13 = this.host.ask("media.get", { url: media }, `bytes:${name}`);
      if (answer13 != null) {
        this.$bytes(name, answer13);
      }
    }
  }
  $bytes(name, answer) {
    const value14 = answer;
    if (h.has(value14, "ok")) {
      let value = value14.ok;
      {
        const value15 = h.as_str(value?.["bytes_base64"]);
        if (value15 != null) {
          let bytes = value15;

          this.host.ask("files.save", { name: name, bytes_base64: bytes }, "saved");
        } else if (value15 == null) {
          uiLib.toast("Couldn't read the recording");
        }
      }
    } else if (h.has(value14, "denied") || h.has(value14, "error")) {
      let reason = value14.error?.message ?? value14.denied?.reason;
      uiLib.toast(`Couldn't download ${name}: ${reason}`);
    } else {
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.$apply();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.$apply();
    }

    for (const item16 of h.items(answers.replies)) {
      let tag = item16[0];
      let answer = item16[1];
      if (h.starts_with(tag, "copy:") || h.starts_with(tag, "save:")) {
        this.$found(tag, answer);
      } else {
        let name = h.strip_prefix(tag, "bytes:");
        if (name != null) {
          this.$bytes(name, answer);
        }
      }
    }
  }
  $input(_ctx, input) {
    let value18;
    let action;
    let target;
    if (
      ((value18 = input), value18?.kind === "menu") &&
      ((action = value18.action), true) &&
      ((target = value18.target), true)
    ) {
      const value19 = h.as_str(action);
      if (value19 === "download") {
        this.$row("Save", target);
      } else if (value19 === "copy_url") {
        this.$row("Copy", target);
      } else {
      }
    }
  }
}
const plugin = new AudioOptions();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
