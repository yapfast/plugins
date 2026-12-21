import { register, type Answer, type Batch } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, numericSetting } from "../../kit/host";
import { MediaOptions } from "../../kit/media";
import * as uiLib from "../../kit/ui";

/** What the settings ask of the players; a field the person leaves off is not sent, so Yapfast keeps it (and so may another plugin). */
export function options(setSpeed: boolean, speed: number, loopSounds: boolean) {
  let nextOptions = MediaOptions.create();
  if (setSpeed) {
    nextOptions = nextOptions.voiceSpeed(speed);
  }
  if (loopSounds) {
    nextOptions = nextOptions.videoLoop(true).voiceLoop(true);
  }
  return nextOptions;
}

export class AudioOptions {
  host = new Host();

  apply() {
    options(
      this.host.boolean("set_speed"),
      numericSetting(this.host, "voice_speed"),
      this.host.boolean("loop_sounds"),
    ).send();
  }

  /** A voice message's menu row: `target` is `<message>:0`, the recording's place in the message. */
  row(want: string, target: string) {
    const rsplitOnceResult = h.rsplit_once(target, ":");
    if (rsplitOnceResult == null) return;
    const [message, index] = rsplitOnceResult;
    let nextRoom;
    const askResult = this.host.ask("rooms.selected", {}, "room");
    if (askResult != null && h.has(askResult, "ok")) {
      const room = askResult.ok;
      nextRoom = h.as_str(h.get(room, "id")) ?? "";
    } else {
      nextRoom = "";
    }
    const tag = `${want === "Copy" ? "copy" : "save"}:${index}`;
    const answer = this.host.ask(
      "messages.get",
      {
        room: nextRoom,
        message,
      },
      tag,
    );
    if (answer != null) {
      this.withFound(tag, answer);
    }
  }

  /** The message came: the recording's address is copied, or its bytes asked for. */
  withFound(tag: string, answer: Answer) {
    const entry = h.split_once(tag, ":") ?? [tag, "0"];
    const [want, index] = entry;
    const nextIndex = h.parse(index) ?? 0;
    if (!h.has(answer, "ok")) return uiLib.toast("Couldn't read that voice message");
    const message = answer.ok;
    const andThenResult = h.and_then(h.as_array(h.get(message, "attachments")), (files) =>
      h.get(files, nextIndex),
    );
    if (andThenResult == null) return uiLib.toast("That voice message has no file");
    const file = andThenResult;
    const nextEntry = [
      h.as_str(h.get(file, "name")) ?? "voice-message.ogg",
      h.as_str(h.get(file, "media")) ?? "",
    ] as const;
    const [name, media] = nextEntry;
    if (h.is_empty(media)) return uiLib.toast("That voice message has no address");
    if (want === "copy") {
      const askResult = this.host.ask(
        "clipboard.write",
        {
          text: media,
        },
        "copied",
      );
      if (
        (askResult != null && h.has(askResult, "denied")) ||
        (askResult != null && h.has(askResult, "error"))
      ) {
        const reason = h.reason(askResult);
        uiLib.toast(`Couldn't copy the address: ${reason}`);
      } else {
        uiLib.toast("Copied audio URL");
      }
    } else {
      const nextAnswer = this.host.ask(
        "media.get",
        {
          url: media,
        },
        `bytes:${name}`,
      );
      if (nextAnswer != null) {
        this.bytes(name, nextAnswer);
      }
    }
  }

  /** The recording's bytes came: the save dialog opens. */
  bytes(name: string, answer: Answer) {
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      const asStrResult = h.as_str(h.get(value, "bytes_base64"));
      if (asStrResult != null) {
        const bytes = asStrResult;
        this.host.ask(
          "files.save",
          {
            name,
            bytes_base64: bytes,
          },
          "saved",
        );
      } else {
        uiLib.toast("Couldn't read the recording");
      }
    } else if (h.has(answer, "denied") || h.has(answer, "error")) {
      const reason = h.reason(answer);
      uiLib.toast(`Couldn't download ${name}: ${reason}`);
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.apply();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.apply();
    }
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (h.starts_with(tag, "copy:") || h.starts_with(tag, "save:")) {
        this.withFound(tag, answer);
      } else {
        const name = h.strip_prefix(tag, "bytes:");
        if (name != null) {
          this.bytes(name, answer);
        }
      }
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      if (action === "download") {
        this.row("Save", target);
      } else if (action === "copy_url") {
        this.row("Copy", target);
      }
    }
  }
}

const plugin = new AudioOptions();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
