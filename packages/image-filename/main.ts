import { register, type Json, type MessageView } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { format, get as getField } from "../../kit/helpers";
import { Host, integerSetting } from "../../kit/host";
import { Decoration, redecorate } from "../../kit/index";
export const REMEMBERED = 800;

export function bare(id: string) {
  return id.slice(Math.max(id.lastIndexOf(":"), id.lastIndexOf("/")) + 1);
}

/** Whether an attachment is a picture, GIF or video, by its type or its name. */
export function isMedia(name: string, contentType: string | undefined) {
  if (contentType != null) return contentType.startsWith("image/") || contentType.startsWith("video/");
  const lower = name.toLowerCase();
  return ["png", "jpg", "jpeg", "gif", "webp", "avif", "bmp", "apng", "mp4", "webm", "mov"].some(
    (extension) => lower.endsWith(`.${extension}`),
  );
}

export function size(bytes: number) {
  if (bytes >= 0 && bytes <= 1023) return `${bytes} B`;
  if (bytes >= 1024 && bytes <= 1_048_575) return `${Math.trunc(bytes / 1024)} KB`;
  return `${format(bytes / 1_048_576.0, ".1")} MB`;
}

/** What a file is called on the line: its name, or its whole address when `full` asks for it, and always for a GIF, whose name rarely says anything (as the original). */
export function called(file: File, full: boolean) {
  const gif = file.name.toLowerCase().endsWith(".gif");
  if ((full || gif) && file.url.length !== 0) return file.url;
  return file.name;
}

/** The line for some files. */
export function line(files: File[], all: boolean, sizes: boolean, full: boolean) {
  const shown = files
    .filter((file) => all || file.media)
    .map((file) => {
      if (sizes) return `${called(file, full)} (${size(file.bytes)})`;
      return called(file, full);
    });
  return shown.length !== 0 ? shown.join(", ") : undefined;
}

type File = {
  name: string;
  url: string;
  bytes: number;
  media: boolean;
};

const host = new Host();
const filesByMessage = new Map<string, File[]>();

function note(message: MessageView) {
  const id = bare(message.id);
  if (!message.attachments?.length) {
    filesByMessage.delete(id);
    return;
  }
  filesByMessage.set(
    id,
    message.attachments.map(({ name, media, bytes, content_type }) => ({
      name,
      url: /^https?:\/\//.test(media) ? media : "",
      bytes,
      media: isMedia(name, content_type),
    })),
  );
  if (filesByMessage.size > REMEMBERED) {
    const oldest = filesByMessage.keys().next().value;
    if (oldest != null) filesByMessage.delete(oldest);
  }
}

function history(value: Json) {
  const messages = getField(value, "messages") ?? value;
  if (Array.isArray(messages))
    for (const message of messages) if (typeof message?.id === "string") note(message);
  redecorate();
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
  },
  decorate({ message }) {
    const files = filesByMessage.get(bare(message));
    if (!files) return;
    const all = host.boolean("all_files");
    const count = all ? files.length : files.reduce((sum, file) => sum + Number(file.media), 0);
    if (count < Math.max(integerSetting(host, "min"), 1)) return;
    const text = line(files, all, host.boolean("sizes"), host.boolean("show_full_url"));
    if (text) return Decoration.annotation(text, "muted").intoAnswer();
  },
  event(batch) {
    const answers = host.absorb(batch);
    if (answers.touched()) redecorate();
    for (const [tag, answer] of answers.replies)
      if (tag === "history" && answer !== "unsupported" && "ok" in answer) history(answer.ok);
    for (const { kind, room, payload } of batch.events) {
      if (kind === "room_selected") {
        const answer = host.ask(
          "messages.history",
          {
            room: room ?? "",
            limit: 100,
          },
          "history",
        );
        if (answer && answer !== "unsupported" && "ok" in answer) history(answer.ok);
      } else if ((kind === "message_create" || kind === "message_update") && "id" in payload) {
        note(payload);
        redecorate();
      }
    }
  },
});
