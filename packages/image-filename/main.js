import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
export const REMEMBERED = 800;
export function bare(id) {
  return h.rsplit(id, [":", "/"]).next() ?? id;
}
export function is_media(name, content_type) {
  {
    let kind = content_type;
    if (kind != null) {
      return h.starts_with(kind, "image/") || h.starts_with(kind, "video/");
    }
  }
  let lower = name.toLowerCase();
  return h.any(
    h.iter(["png", "jpg", "jpeg", "gif", "webp", "avif", "bmp", "apng", "mp4", "webm", "mov"]),
    (extension) => h.ends_with(lower, `.${extension}`),
  );
}
export function size(bytes) {
  const value2 = bytes;
  if (value2 >= 0 && value2 <= 1023) {
    return `${bytes} B`;
  } else if (value2 >= 1024 && value2 <= 1_048_575) {
    return `${Math.trunc(bytes / 1024)} KB`;
  } else {
    return `${h.format(bytes / 1_048_576.0, ".1")} MB`;
  }
}
export function called(file, full) {
  let gif = h.ends_with(file.name.toLowerCase(), ".gif");
  if ((full || gif) && !h.is_empty(file.url)) {
    return file.url;
  } else {
    return file.name;
  }
}
export function line(files, all, sizes, full) {
  let shown = h.collect(
    h.map(
      h.filter(h.iter(files), (file) => all || file.media),
      (file) => {
        if (sizes) {
          return `${called(file, full)} (${size(file.bytes)})`;
        } else {
          return called(file, full);
        }
      },
    ),
  );
  return !h.is_empty(shown) ? (() => shown.join(", "))() : undefined;
}
export class File {
  name = "";
  url = "";
  bytes = 0;
  media = false;
}
export class Names {
  host = new hostLib.Host();
  files = Object.create(null);
  order = [];
  $note(message) {
    let id = bare(message.id);
    if (h.is_empty(message.attachments)) {
      h.remove(this.files, id);
      return;
    }

    let files = h.collect(
      h.map(h.iter(message.attachments), (a) =>
        Object.assign(new File(), {
          name: h.clone(a.name),
          url: (() => {
            if (h.starts_with(a.media, "https://") || h.starts_with(a.media, "http://")) {
              return h.clone(a.media);
            } else {
              return "";
            }
          })(),
          bytes: a.bytes,
          media: is_media(a.name, a.content_type),
        }),
      ),
    );
    if (h.insert(this.files, h.clone(id), files) == null) {
      this.order = h.append(this.order, id);
      if (h.len(this.order) > REMEMBERED) {
        let old = h.remove(this.order, 0);
        h.remove(this.files, old);
      }
    }
  }
  $history(value) {
    let list = h.clone(h.get(value, "messages")) ?? value;
    for (const item3 of h.items(list ?? [])) {
      let message = item3;
      this.$note(message);
    }
    indexLib.redecorate();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      indexLib.redecorate();
    }

    for (const item4 of h.items(answers.replies)) {
      let tag = item4[0];
      let answer = item4[1];
      {
        let value5;
        let value;
        if (
          ((value5 = [h.equal(tag, "history"), answer]), value5[0] === true && h.has(value5[1], "ok")) &&
          ((value = value5[1].ok), true)
        ) {
          this.$history(value);
        }
      }
    }
  }
  $event(_ctx, event) {
    {
      const value6 = event;
      if (value6?.kind === "room_selected") {
        let room = event.room ?? "";
        {
          let value7;
          let value;
          if (
            ((value7 = this.host.ask("messages.history", { room: room, limit: 100 }, "history")),
            value7 != null && h.has(value7, "ok")) &&
            ((value = value7.ok), true)
          ) {
            this.$history(value);
          }
        }
      } else if (value6?.kind === "message_create" || value6?.kind === "message_update") {
        let value8;
        let message;
        if (((value8 = h.message(event)), value8 != null) && ((message = value8), true)) {
          this.$note(message);
          indexLib.redecorate();
        }
      } else {
      }
    }
    return undefined;
  }
  $decorate(request) {
    try {
      let files = h.requireValue(h.get(this.files, bare(request.message)));
      let counted = h.filter(h.iter(files), (f) => this.host.boolean("all_files") || f.media).count();
      if (counted < h.integer(Math.max(hostLib.integer(this.host, "min"), 1))) {
        return undefined;
      }

      let text = h.requireValue(
        line(
          files,
          this.host.boolean("all_files"),
          this.host.boolean("sizes"),
          this.host.boolean("show_full_url"),
        ),
      );
      return indexLib.Decoration.annotation(text, "muted").$into_answer();
    } catch (error) {
      return h.propagate(error);
    }
  }
}
const plugin = new Names();
register({
  decorate(request) {
    return plugin.$decorate(request);
  },
  activate(data) {
    plugin.$activate({}, data);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
