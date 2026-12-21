import { register, type Batch, type Event, type Json, type Message, type MessageView } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, integerSetting } from "../../kit/host";
import { Decoration, redecorate } from "../../kit/index";

export const REMEMBERED = 800;

export function bare(id: string) {
  return h.rsplit(id, [":", "/"]).next() ?? id;
}

/** Whether an attachment is a picture, GIF or video, by its type or its name. */
export function isMedia(name: string, contentType: string | undefined) {
  if (contentType != null) return contentType.startsWith("image/") || contentType.startsWith("video/");
  const lower = name.toLowerCase();
  return ["png", "jpg", "jpeg", "gif", "webp", "avif", "bmp", "apng", "mp4", "webm", "mov"].some(
    (extension) => h.ends_with(lower, `.${extension}`),
  );
}

export function size(bytes: number) {
  if (bytes >= 0 && bytes <= 1023) return `${bytes} B`;
  if (bytes >= 1024 && bytes <= 1_048_575) return `${Math.trunc(bytes / 1024)} KB`;
  return `${h.format(bytes / 1_048_576.0, ".1")} MB`;
}

/** What a file is called on the line: its name, or its whole address when `full` asks for it, and always for a GIF, whose name rarely says anything (as the original). */
export function called(file: File, full: boolean) {
  const gif = file.name.toLowerCase().endsWith(".gif");
  if ((full || gif) && file.url.length !== 0) return file.url;
  return file.name;
}

/** The line for some files. */
export function line(files: File[], all: boolean, sizes: boolean, full: boolean) {
  const shown = h.collect(
    h.map(
      h.filter(h.iter(files), (file) => all || file.media),
      (file) => {
        if (sizes) return `${called(file, full)} (${size(file.bytes)})`;
        return called(file, full);
      },
    ),
  );
  return shown.length !== 0 ? shown.join(", ") : undefined;
}

export class File {
  name = "";

  /** Its address, when Yapfast has one that is a web address. */
  url = "";
  bytes = 0;
  media = false;
}

export class Names {
  host = new Host();
  files: Record<string, File[]> = Object.create(null);
  order: string[] = [];

  note(message: MessageView) {
    const id = bare(message.id);
    if (h.is_empty(message.attachments)) {
      h.remove(this.files, id);
      return;
    }
    const files = h.collect(
      h.map(h.iter(message.attachments), (a) =>
        Object.assign(new File(), {
          name: h.clone(a.name),
          url:
            h.starts_with(a.media, "https://") || h.starts_with(a.media, "http://") ? h.clone(a.media) : "",
          bytes: a.bytes,
          media: isMedia(a.name, a.content_type),
        }),
      ),
    );
    if (h.insert(this.files, h.clone(id), files) == null) {
      this.order.push(id);
      if (this.order.length > REMEMBERED) {
        const old = h.remove(this.order, 0);
        h.remove(this.files, old);
      }
    }
  }

  history(value: Json) {
    const list = h.clone(h.get(value, "messages")) ?? value;
    for (const message of h.items(list ?? [])) {
      this.note(message);
    }
    redecorate();
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      redecorate();
    }
    for (const item of answers.replies) {
      const [tag, answer] = item;
      const entry = [tag === "history", answer] as const;
      if (entry[0] === true && h.has(entry[1], "ok")) {
        const value = entry[1].ok;
        this.history(value);
      }
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      const room = event.room ?? "";
      const askResult = this.host.ask(
        "messages.history",
        {
          room,
          limit: 100,
        },
        "history",
      );
      if (askResult != null && h.has(askResult, "ok")) {
        const value = askResult.ok;
        this.history(value);
      }
    } else if (event?.kind === "message_create" || event?.kind === "message_update") {
      const messageResult = h.message(event);
      if (messageResult != null) {
        const message = messageResult;
        this.note(message);
        redecorate();
      }
    }
  }

  decorate(request: Message) {
    try {
      const files = h.requireValue(h.get(this.files, bare(request.message)));
      const counted = h.filter(h.iter(files), (f) => this.host.boolean("all_files") || f.media).count();
      if (counted < Math.trunc(Math.max(integerSetting(this.host, "min"), 1))) return;
      const text = h.requireValue(
        line(
          files,
          this.host.boolean("all_files"),
          this.host.boolean("sizes"),
          this.host.boolean("show_full_url"),
        ),
      );
      return Decoration.annotation(text, "muted").intoAnswer();
    } catch (error) {
      return h.propagate(error);
    }
  }
}

const plugin = new Names();
register({
  decorate(request) {
    return plugin.decorate(request);
  },

  activate() {
    plugin.activate();
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
