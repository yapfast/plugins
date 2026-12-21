import { register, type Answer, type Batch, type Command, type Fields, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, integerSetting, post } from "../../kit/host";
import { Maker, Shape, decode, type Options } from "./pet";
import { person_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const MOST_BYTES = 740 * 1024;
export const LEAST_SIDE = 16;
export const MOST_SIDE = 1024;
export const MOST_FETCHED = 8 << 20;
export const STEP_MS = 5;

/** Where a link's picture is read from: Discord's hosts only through Yapfast's picture store (`media.get`), the rest by `http.fetch`. */
export function discordHost(url: string) {
  const rest = h.strip_prefix(url, "https://") ?? url;
  const host = (
    h.split(h.next_back(h.split(h.split(rest, ["/", "?", "#"]).next() ?? "", "@")) ?? "", ":").next() ?? ""
  ).toLowerCase();
  return ["discord.com", "discordapp.com", "discordapp.net", "discord.gg", "discord.media"].some(
    (d) => h.equal(host, d) || h.ends_with(host, `.${d}`),
  );
}

/** An attachment's menu subject, `d:<id>:<index>`, as the message and the index. */
export function attachmentSubject(subject: string) {
  try {
    const requireValueResult = h.requireValue(h.rsplit_once(subject, ":"));
    const [message, index] = requireValueResult;
    const nextIndex = h.requireValue(h.ok(h.parse(index)));
    return !h.is_empty(message) ? [message, nextIndex] : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}

/** Whether a file of a message is a picture this plugin can read. */
export function isPicture(file: Json) {
  const kind = (h.as_str(h.get(file, "type")) ?? h.as_str(h.get(file, "content_type")) ?? "").toLowerCase();
  if (h.starts_with(kind, "image/")) return !h.contains(kind, "svg");
  const name = (h.as_str(h.get(file, "name")) ?? "").toLowerCase();
  return ["png", "jpg", "jpeg", "gif", "webp"].some((ext) => h.ends_with(name, `.${ext}`));
}

/** The newest picture among a page of messages, by their time. A message's first picture wins. */
export function lastPicture(history: Json) {
  try {
    let best = undefined;
    for (const item of h.items(h.enumerate(h.iter(h.requireValue(h.as_array(history)))))) {
      const [order, message] = item;
      const at = h.as_u64(message?.at) ?? h.integer(order);
      const andThenResult = h.and_then(
        h.and_then(h.as_array(message?.attachments), (files) =>
          files.find((file) => isPicture(file) && h.is_string(file?.media)),
        ),
        (file) => h.as_str(h.get(file, "media")),
      );
      if (andThenResult == null) continue;
      const media = andThenResult;
      if (
        h.is_none_or(best, (nextItem) => {
          const when = nextItem[0];
          return at >= when;
        })
      ) {
        best = [at, media];
      }
    }
    return h.map(best, (item) => item[1]);
  } catch (error) {
    return h.propagate(error);
  }
}

/** `#rrggbb` (or `#rgb`) as bytes. */
export function hex(code: string) {
  try {
    const nextCode = h.trim_start_matches(code.trim(), "#");
    const digits = h.requireValue(
      h.collect(h.map(h.chars(nextCode), (c) => h.map(h.to_digit(c, 16), (d) => Math.trunc(d)))),
    );
    const lenResult = h.len(digits);
    if (lenResult === 3) return [digits[0] * 17, digits[1] * 17, digits[2] * 17];
    if (lenResult === 6 || lenResult === 8)
      return [digits[0] * 16 + digits[1], digits[2] * 16 + digits[3], digits[4] * 16 + digits[5]];
    return;
  } catch (error) {
    return h.propagate(error);
  }
}

/** The GIF's side after a send was too big: the picture's area scales with the size over the limit, a little under to land inside it. */
export function smallerSide(side: number, bytes: number) {
  const scaled = side * Math.sqrt(MOST_BYTES / bytes) * 0.92;
  return h.clamp(
    Math.trunc(Math.trunc(scaled) / 2) * 2,
    LEAST_SIDE,
    Math.max(h.saturating_sub(side, 2), LEAST_SIDE),
  );
}
export const decode64 = h.base64_decode;

/** A file name that is a name and no path. */
export function cleanName(name: string) {
  const cleaned = h.joinText(
    h.filter(
      h.chars(name.trim()),
      (c) => !!!(c === "/" || c === "\\" || c === ":" || c === "\0") && !h.is_control(c),
    ),
  );
  const nextCleaned = h.trim_start_matches(cleaned, ".");
  const cleaned16 = h.is_empty(nextCleaned) ? "petpet.gif" : nextCleaned;
  if (h.ends_with(cleaned16.toLowerCase(), ".gif")) return cleaned16;
  return `${cleaned16}.gif`;
}
type Source =
  | "Me"
  | "Last"
  | {
      variant: "Url" | "Person" | "Attachment";
      data: string;
    };

export class Job {
  room = "";
  source: Source = "Me";
  side = 0;
  options!: Options;

  /** What a send is called, what words go with it. */
  name = "";
  words = "";
  spoiler = false;
  save = false;
  bytes: number[] | Uint8Array = [];
  decoder?: ReturnType<typeof decode>;
  phase = "Finding";

  /** A read of a big file by body id: (id, size). */
  reading: [number, number] | undefined = undefined;

  /** What the GIF came to, ready to hand over. */
  gif: number[] | undefined = undefined;

  /** The side it was asked at, when smaller than that was made. */
  shrunk_from: number | undefined = undefined;
  tries = 0;
}

export class Petpet {
  host = new Host();
  job: Job | undefined = undefined;
  maker: any = undefined;

  ask(method: string, payload: Json | object, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  /** The command's or the settings' choice, as options for a GIF. */
  options(command: Command):
    | [number, Options]
    | {
        failure: string;
      } {
    const side = Math.trunc(
      Math.max(
        h.otherwise(command.options.resolution, () => integerSetting(this.host, "resolution")),
        0,
      ),
    );
    if (side < LEAST_SIDE) return h.error(`Resolution must be at least ${LEAST_SIDE}.`);
    if (side > MOST_SIDE)
      return h.error(
        `Resolution is at most ${MOST_SIDE}: a bigger GIF is more than Yapfast's memory for a plugin, and more than one send carries.`,
      );
    const delay = h.otherwise(command.options.delay, () => integerSetting(this.host, "delay"));
    if (delay < 20) return h.error("Delay must be at least 20.");
    const size = h.clamp(
      h.otherwise(command.options.size, () => integerSetting(this.host, "size")),
      50,
      100,
    );
    const squish = h.clamp(
      h.otherwise(command.options.squish, () => integerSetting(this.host, "squish")),
      0,
      200,
    );
    const shape = Shape.parse(h.as_str(command.options.shape) ?? this.host.string("shape"));
    const background =
      this.host.string("background") === "colour"
        ? (hex(this.host.string("background_colour")) ?? [0x2b, 0x2d, 0x31])
        : undefined;
    const options = {
      resolution: side,
      delay_cs: Math.trunc(h.clamp(Math.trunc((delay + 5) / 10), 2, Math.trunc(h.MAX))),
      size: size / 100.0,
      squish: squish / 100.0,
      shape,
      background,
      loops: Math.trunc(h.clamp(integerSetting(this.host, "loops"), 0, 100)),
      mirror: this.host.boolean("mirror"),
    };
    return [side, options];
  }

  begin(room: string, source: Source, side: number, options: any) {
    const save = this.host.string("deliver") === "save";
    this.job = Object.assign(new Job(), {
      room,
      source: h.clone(source),
      side,
      options,
      name: cleanName(this.host.string("file_name")),
      words: this.host.string("message"),
      spoiler: this.host.boolean("spoiler"),
      save,
      bytes: [],
      phase: "Finding",
      reading: undefined,
      gif: undefined,
      shrunk_from: undefined,
      tries: 0,
    });
    this.maker = undefined;
    if (this.host.boolean("progress")) {
      uiLib.toast_icon("Making your petpet…", "sparkles");
    }
    if (source === "Me") {
      this.ask("account.me", {}, "avatar");
    } else if (typeof source !== "string" && source?.variant === "Person") {
      const person = source.data;
      this.ask(
        "people.get",
        {
          person: person_id(person),
        },
        "avatar",
      );
    } else if (typeof source !== "string" && source?.variant === "Url") {
      const url = source.data;
      this.findLink(url);
    } else if (typeof source !== "string" && source?.variant === "Attachment") {
      const subject = source.data;
      const attachmentSubjectResult = attachmentSubject(subject);
      if (attachmentSubjectResult != null) {
        const message = attachmentSubjectResult[0];
        const nextRoom = h.map(this.job, (job) => job.room) ?? "";
        this.ask(
          "messages.get",
          {
            room: nextRoom,
            message,
          },
          "message",
        );
      } else {
        this.fail("that isn't a picture in a message");
      }
    } else if (source === "Last") {
      const nextRoom = h.map(this.job, (job) => job.room) ?? "";
      this.ask(
        "messages.history",
        {
          room: nextRoom,
          limit: 100,
        },
        "history",
      );
    }
  }

  findLink(url: string) {
    const nextUrl = url.trim();
    if (discordHost(nextUrl)) {
      this.ask(
        "media.get",
        {
          url: nextUrl,
        },
        "media",
      );
    } else if (nextUrl.toLowerCase().startsWith("https://")) {
      this.ask("http.fetch", h.http_HttpRequest_get(nextUrl), "net");
    } else {
      this.fail("only https:// links work");
    }
  }

  fail(why: string) {
    this.job = undefined;
    this.maker = undefined;
    uiLib.toast_icon(`Couldn't make the petpet: ${why}`, "close");
  }

  got(bytes: number[] | Uint8Array) {
    const nextJob = this.job;
    if (nextJob == null) return;
    nextJob.bytes = bytes;
    nextJob.phase = "Decode";
    h.timers_after(STEP_MS, "step");
  }

  handleReply(tag: string, answer: Answer) {
    if (this.job == null && tag !== "saved") return;
    let entry;
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      entry = value;
    } else if (h.has(answer, "denied") || h.has(answer, "error")) {
      const reason = h.reason(answer);
      return this.refused(tag, reason);
    } else if (answer === "unsupported") {
      return this.fail("this Yapfast can't do that yet");
    } else if (h.has(answer, "pending")) return;
    if (tag === "avatar") {
      const avatar = h.filter(h.as_str(h.get(entry, "avatar")), (a) => !h.is_empty(a));
      if (avatar != null) {
        this.ask(
          "media.get",
          {
            url: avatar,
          },
          "media",
        );
      } else {
        const name =
          h.as_str(h.get(entry, "display_name")) ?? h.as_str(h.get(entry, "name")) ?? "that person";
        this.fail(`Yapfast has no avatar picture for ${name}`);
      }
    } else if (tag === "message") {
      let nextSubject;
      const mapResult = this.job?.source;
      if (mapResult != null && typeof mapResult !== "string" && mapResult?.variant === "Attachment") {
        const subject = h.get(mapResult, "data");
        nextSubject = subject;
      } else {
        return;
      }
      const nextEntry = attachmentSubject(nextSubject) ?? "";
      const index = nextEntry[1];
      const files = h.clone(h.as_array(h.get(entry, "attachments"))) ?? [];
      const file = h.get(files, index);
      const andThenResult = h.and_then(
        h.filter(file, (nextFile) => isPicture(nextFile)),
        (nextFile) => h.as_str(nextFile?.media),
      );
      if (andThenResult != null) {
        const media = andThenResult;
        this.ask(
          "media.get",
          {
            url: media,
          },
          "media",
        );
      } else {
        this.fail("that isn't a picture");
      }
    } else if (tag === "history") {
      const lastPictureResult = lastPicture(entry ?? null);
      if (lastPictureResult != null) {
        const media = lastPictureResult;
        this.ask(
          "media.get",
          {
            url: media,
          },
          "media",
        );
      } else {
        this.fail("there is no picture among the last 100 messages here");
      }
    } else if (tag === "media") {
      const andThenResult = h.and_then(h.as_str(h.get(entry, "bytes_base64")), decode64);
      if (andThenResult != null) {
        const bytes = andThenResult;
        this.got(bytes);
      } else {
        this.fail("Yapfast gave no bytes for that picture");
      }
    } else if (tag === "net") {
      const status = h.as_u64(h.get(entry, "status")) ?? 0;
      if (!h.contains(h.range(200, 300), status)) return this.fail(`the link answered ${status}`);
      const text = h.as_str(h.get(entry, "body_base64"));
      if (text != null) {
        const decode64Result = decode64(text);
        if (decode64Result != null) {
          const bytes = decode64Result;
          this.got(bytes);
        } else {
          this.fail("the link's answer wasn't readable");
        }
      } else {
        const body = h.as_u64(h.get(entry, "body_id"));
        if (body != null) {
          const size = h.integer(h.as_u64(h.get(entry, "bytes")) ?? 0);
          if (size > MOST_FETCHED) {
            post("http.release", {
              body,
            });
            return this.fail(
              `that file is ${size >> 20} MB, more than the ${MOST_FETCHED >> 20} MB this plugin reads`,
            );
          }
          const nextJob = this.job;
          if (nextJob != null) {
            nextJob.reading = [body, size];
            nextJob.bytes = h.clear(nextJob.bytes);
          }
          h.timers_after(STEP_MS, "read");
        } else {
          this.fail("the link sent nothing");
        }
      }
    } else if (tag === "read") {
      const andThenResult = h.and_then(h.as_str(h.get(entry, "data_base64")), decode64);
      if (andThenResult == null) return this.fail("couldn't read the link's file");
      const chunk = andThenResult;
      const nextJob = this.job;
      if (nextJob == null) return;
      const combined = new Uint8Array(nextJob.bytes.length + chunk.length);
      combined.set(nextJob.bytes);
      combined.set(chunk, nextJob.bytes.length);
      nextJob.bytes = combined;
      const nextEntry = nextJob.reading ?? [0, 0];
      const [body, size] = nextEntry;
      if (h.get(entry, "eof") === true || nextJob.bytes.length >= size || h.is_empty(chunk)) {
        nextJob.reading = undefined;
        const bytes = h.take(nextJob.bytes, (next) => (nextJob.bytes = next));
        post("http.release", {
          body,
        });
        this.got(bytes);
      } else {
        h.timers_after(STEP_MS, "read");
      }
    } else if (tag === "attached") {
      const note = h.and_then(this.job, (job) =>
        h.map(job.shrunk_from, (from) => [from, h.get(job.options, "resolution")]),
      );
      this.job = undefined;
      if (note != null) {
        const [from, now] = note;
        uiLib.toast_icon(
          `Sent at ${now} × ${now} instead of ${from} × ${from}: a bigger GIF is more than one send carries.`,
          "check",
        );
      }
    } else if (tag === "saved") {
      const note = h.and_then(this.job, (job) =>
        h.map(job.shrunk_from, (from) => [from, h.get(job.options, "resolution")]),
      );
      this.job = undefined;
      if (h.get(entry, "saved") === true) {
        if (note != null) {
          const [from, now] = note;
          uiLib.toast_icon(
            `Saved at ${now} × ${now} instead of ${from} × ${from}: a bigger GIF is more than one save carries.`,
            "check",
          );
        } else {
          uiLib.toast_icon("Saved the petpet", "check");
        }
      }
    }
  }

  /** A call was refused or failed. */
  refused(tag: string, reason: string) {
    if (
      (tag === "attached" || tag === "saved") &&
      (h.contains(reason, "gesture") || h.contains(reason, "click") || h.contains(reason, "background"))
    ) {
      const id = tag === "saved" ? "save" : "send";
      post("ui.toast", {
        text: `Your petpet is ready: click here to ${id} it`,
        id,
        sticky: true,
      });
    } else if (tag === "media") {
      let hint;
      const mapResult = this.job?.source;
      if (
        mapResult != null &&
        ((typeof mapResult !== "string" && mapResult?.variant === "Person") || mapResult === "Me")
      ) {
        hint = " (an avatar has to have been on screen: open a conversation or a member list with them)";
      } else {
        hint = "";
      }
      this.fail(`Yapfast doesn't hold that picture to hand over${hint}: ${reason}`);
    } else if (tag === "net") {
      this.fail(`couldn't fetch that link: ${reason}`);
    } else if (tag === "attached") {
      this.fail(`couldn't send it: ${reason}`);
    } else if (tag === "saved") {
      this.fail(`couldn't save it: ${reason}`);
    } else {
      this.fail(reason);
    }
  }

  readMore() {
    const andThenResult = h.and_then(this.job, (job) => job.reading);
    if (andThenResult == null) return;
    const body = h.get(andThenResult, 0);
    const offset = h.map(this.job, (job) => h.len(job.bytes)) ?? 0;
    this.ask(
      "http.read",
      {
        body,
        offset,
        length: 256 * 1024,
      },
      "read",
    );
  }

  /** One step of the work: decode, then each step of the GIF. */
  step() {
    const nextJob = this.job;
    if (nextJob == null) return;
    const phase = nextJob.phase;
    if (phase === "Decode") {
      nextJob.decoder ??= decode(h.take(nextJob.bytes, (next) => (nextJob.bytes = next)));
      const frame = nextJob.decoder.next();
      if (!frame.done) {
        h.timers_after(STEP_MS, "step");
        return;
      }
      nextJob.decoder = undefined;
      const picture = frame.value;
      if (!h.failed(picture)) {
        this.maker = Maker.create(picture, h.clone(nextJob.options));
        nextJob.phase = "Make";
        h.timers_after(STEP_MS, "step");
      } else if (h.failed(picture)) {
        const why = picture.failure;
        this.fail(why);
      }
    } else if (phase === "Make") {
      const nextMaker = this.maker;
      if (nextMaker == null) return;
      const stepResult = nextMaker.step();
      if (!h.failed(stepResult) && stepResult == null) {
        h.timers_after(STEP_MS, "step");
      } else if (!h.failed(stepResult) && stepResult != null) {
        const gif = stepResult;
        this.made(gif);
      } else if (h.failed(stepResult)) {
        const why = stepResult.failure;
        this.fail(why);
      }
    }
  }

  /** The GIF is made: too big for one send, it is made again smaller. */
  made(gif: number[]) {
    const nextJob = this.job;
    if (nextJob == null) return;
    if (gif.length > MOST_BYTES) {
      const side = smallerSide(h.get(nextJob.options, "resolution"), gif.length);
      if (nextJob.tries >= 4 || side >= h.get(nextJob.options, "resolution")) {
        const size = Math.trunc(gif.length / 1024);
        return this.fail(
          `the GIF came to ${size} KB, more than one send carries (about ${Math.trunc(MOST_BYTES / 1024)} KB)`,
        );
      }
      nextJob.tries += 1;
      nextJob.shrunk_from ??= nextJob.side;
      nextJob.options.resolution = side;
      const takeResult = h.take(this.maker, (v) => (this.maker = undefined));
      if (takeResult != null) {
        const maker = takeResult;
        this.maker = maker.restart(h.clone(nextJob.options));
        nextJob.phase = "Make";
        h.timers_after(STEP_MS, "step");
      }
      return;
    }
    this.maker = undefined;
    nextJob.phase = "Handing";
    nextJob.gif = gif;
    this.handOver();
  }

  handOver() {
    const nextJob = this.job;
    if (nextJob == null) return;
    const nextGif = nextJob.gif;
    if (nextGif == null) return;
    const encoded = h.base64_encode(nextGif);
    if (nextJob.save) {
      const payload = {
        name: nextJob.name,
        bytes_base64: encoded,
      };
      this.ask("files.save", payload, "saved");
    } else {
      const file: Fields = {
        name: nextJob.name,
        bytes_base64: encoded,
      };
      if (nextJob.spoiler) {
        file.spoiler = true;
      }
      const payload = {
        room: nextJob.room,
        body: nextJob.words,
        attachments: [file],
      };
      this.ask("messages.attach", payload, "attached");
    }
  }

  /** A menu row's pick: `room` is the conversation open when it was chosen (the menu's input names it). */
  startMenu(source: Source, room: string | undefined) {
    if (this.job != null) return uiLib.toast_icon("Still making the last petpet", "clock");
    const filterResult = h.filter(room, (room61) => room61.length !== 0);
    if (filterResult == null) return uiLib.toast_icon("Open the conversation first", "close");
    const command = {
      name: "petpet",
      options: {},
      room: filterResult,
    };
    const optionsResult = this.options(command);
    if (!("failure" in optionsResult)) {
      const [side, options] = optionsResult;
      this.begin(filterResult, source, side, options);
    } else if (h.failed(optionsResult)) {
      const why = optionsResult.failure;
      uiLib.toast_icon(why, "close");
    }
  }

  activate() {
    this.host.load(manifest);
  }

  handleResults(ctx: Batch) {
    for (const item of h.items(this.host.absorb(ctx).replies)) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleTimer(tag: string) {
    if (tag === "step") {
      this.step();
    } else if (tag === "read") {
      this.readMore();
    }
  }

  handleCommand(command: Command) {
    if (command.name !== "petpet") return "none";
    if (this.job != null)
      return {
        notice: {
          text: "Still making the last petpet.",
        },
      };
    const result = this.options(command);
    if ("failure" in result)
      return {
        failed: {
          message: result.failure,
        },
      };
    const [side, options] = result;
    const filterResult = h.filter(h.clone(command.room), (room) => !h.is_empty(room));
    if (filterResult == null)
      return {
        failed: {
          message: "Open a conversation first.",
        },
      };
    const room = filterResult;
    let source: Source;
    const nextFilterResult = h.as_str(command.options.url)?.trim() || undefined;
    if (nextFilterResult != null) {
      const url = nextFilterResult;
      source = {
        variant: "Url",
        data: url,
      };
    } else {
      const person = command.options.user;
      if (typeof person === "string" && person) {
        source = {
          variant: "Person",
          data: person,
        };
      } else if (command.options.last === true) {
        source = "Last";
      } else {
        const asStrResult = this.host.string("no_picture");
        if (asStrResult === "me") {
          source = "Me";
        } else if (asStrResult === "last") {
          source = "Last";
        } else {
          return {
            failed: {
              message: "No Image specified! Give a user or a url, or turn on the last picture.",
            },
          };
        }
      }
    }
    this.begin(room, source, side, options);
    return "none";
  }

  handleInput(ctx: Input, input: Input) {
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      if (action === "image") {
        this.startMenu(
          {
            variant: "Attachment",
            data: target,
          },
          ctx.room,
        );
      } else if (action === "user") {
        this.startMenu(
          {
            variant: "Person",
            data: target,
          },
          ctx.room,
        );
      }
    } else if (input.kind === "clicked" && (input.id === "send" || input.id === "save")) {
      this.handOver();
    }
  }
}

const plugin = new Petpet();
register({
  activate() {
    plugin.activate();
  },

  command(command) {
    return plugin.handleCommand(command);
  },

  input(input: Input) {
    plugin.handleInput(input, input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
  },
});
