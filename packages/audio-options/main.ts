import { register, type Answer, type Batch } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_array as asArray,
  as_str as asString,
  get as getField,
  has as hasField,
  parse as parseInteger,
  reason as answerReason,
  rsplit_once as rsplitOnce,
  split_once as splitOnce,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { Host, numericSetting } from "../../kit/host";
import { MediaOptions } from "../../kit/media";
import * as ui from "../../kit/ui";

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

const host = new Host();

function apply() {
  options(host.boolean("set_speed"), numericSetting(host, "voice_speed"), host.boolean("loop_sounds")).send();
}
/** A voice message's menu row: `target` is `<message>:0`, the recording's place in the message. */
function row(want: string, target: string) {
  const parts = rsplitOnce(target, ":");
  if (parts == null) return;
  const [message, index] = parts;
  let nextRoom;
  const reply = host.ask("rooms.selected", {}, "room");
  if (reply != null && hasField(reply, "ok")) {
    const room = reply.ok;
    nextRoom = asString(getField(room, "id")) ?? "";
  } else {
    nextRoom = "";
  }
  const tag = `${want === "Copy" ? "copy" : "save"}:${index}`;
  const answer = host.ask(
    "messages.get",
    {
      room: nextRoom,
      message,
    },
    tag,
  );
  if (answer != null) {
    withFound(tag, answer);
  }
}
/** The message came: the recording's address is copied, or its bytes asked for. */
function withFound(tag: string, answer: Answer) {
  const [want, index] = splitOnce(tag, ":") ?? [tag, "0"];
  const nextIndex = parseInteger(index) ?? 0;
  if (!(answer !== "unsupported" && "ok" in answer)) return ui.toast("Couldn't read that voice message");
  const message = answer.ok;
  const file = asArray(getField(message, "attachments"))?.[nextIndex];
  if (file == null) return ui.toast("That voice message has no file");
  const [name, media] = [asString(file?.name) ?? "voice-message.ogg", asString(file?.media) ?? ""] as const;
  if (!media?.length) return ui.toast("That voice message has no address");
  if (want === "copy") {
    const reply = host.ask(
      "clipboard.write",
      {
        text: media,
      },
      "copied",
    );
    if ((reply != null && hasField(reply, "denied")) || (reply != null && hasField(reply, "error"))) {
      const reason = answerReason(reply);
      ui.toast(`Couldn't copy the address: ${reason}`);
    } else {
      ui.toast("Copied audio URL");
    }
  } else {
    const nextAnswer = host.ask(
      "media.get",
      {
        url: media,
      },
      `bytes:${name}`,
    );
    if (nextAnswer != null) {
      onBytes(name, nextAnswer);
    }
  }
}
/** The recording's bytes came: the save dialog opens. */
function onBytes(name: string, answer: Answer) {
  if (answer !== "unsupported" && "ok" in answer) {
    const value = answer.ok;
    const bytes = asString(getField(value, "bytes_base64"));
    if (bytes != null) {
      host.ask(
        "files.save",
        {
          name,
          bytes_base64: bytes,
        },
        "saved",
      );
    } else {
      ui.toast("Couldn't read the recording");
    }
  } else if (
    (answer !== "unsupported" && "denied" in answer) ||
    (answer !== "unsupported" && "error" in answer)
  ) {
    const reason = answerReason(answer);
    ui.toast(`Couldn't download ${name}: ${reason}`);
  }
}

function handleResults(batch: Batch) {
  const answers = host.absorb(batch);
  if (answers.touched()) {
    apply();
  }
  for (const [tag, answer] of answers.replies) {
    if (tag.startsWith("copy:") || tag.startsWith("save:")) {
      withFound(tag, answer);
    } else {
      const name = stripPrefix(tag, "bytes:");
      if (name != null) {
        onBytes(name, answer);
      }
    }
  }
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
    apply();
  },
  input(input: Input) {
    if (input.kind === "menu") {
      const { action, target } = input;
      if (action === "download") {
        row("Save", target);
      } else if (action === "copy_url") {
        row("Copy", target);
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
