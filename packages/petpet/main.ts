import { register, post, type Answer, type Batch, type Command, type Fields, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  MAX,
  and_then as andThen,
  as_array as asArray,
  as_str as asString,
  as_u64 as asUnsigned,
  base64_decode as base64Decode,
  base64_encode as base64Encode,
  clamp,
  clone,
  error as failure,
  failed,
  filter as filterValue,
  get as getField,
  has as hasField,
  http_HttpRequest_get as httpGet,
  integer,
  is_control as isControl,
  is_none_or as missingOrMatches,
  is_string as isString,
  map as mapValue,
  parse as parseInteger,
  reason as answerReason,
  rsplit_once as rsplitOnce,
  strip_prefix as stripPrefix,
  timers_after as timersAfter,
  trim_start_matches as trimStartMatches,
} from "../../kit/helpers";
import { Host, integerSetting } from "../../kit/host";
import { Maker, Shape, decode, type Options } from "./pet";
import { person_id } from "../../kit/text";
import * as ui from "../../kit/ui";

export const MOST_BYTES = 740 * 1024;
export const LEAST_SIDE = 16;
export const MOST_SIDE = 1024;
export const MOST_FETCHED = 8 << 20;
export const STEP_MS = 5;

/** Where a link's picture is read from: Discord's hosts only through Yapfast's picture store (`media.get`), the rest by `http.fetch`. */
export function discordHost(url: string) {
  const rest = stripPrefix(url, "https://") ?? url;
  const authority = rest.split(/[/?#]/, 1)[0].split("@").at(-1) ?? "";
  const host = authority.split(":", 1)[0].toLowerCase();
  return ["discord.com", "discordapp.com", "discordapp.net", "discord.gg", "discord.media"].some(
    (d) => host === d || host.endsWith(`.${d}`),
  );
}

/** An attachment's menu subject, `d:<id>:<index>`, as the message and the index. */
export function attachmentSubject(subject: string) {
  const result = rsplitOnce(subject, ":");
  if (result == null) return;
  const [message, index] = result;
  const nextIndex = parseInteger(index);
  if (nextIndex == null) return;
  return !!message?.length ? [message, nextIndex] : undefined;
}

/** Whether a file of a message is a picture this plugin can read. */
export function isPicture(file: Json) {
  const kind = (
    asString(getField(file, "type")) ??
    asString(getField(file, "content_type")) ??
    ""
  ).toLowerCase();
  if (kind.startsWith("image/")) return !kind.includes("svg");
  const name = (asString(getField(file, "name")) ?? "").toLowerCase();
  return ["png", "jpg", "jpeg", "gif", "webp"].some((ext) => name.endsWith(`.${ext}`));
}

/** The newest picture among a page of messages, by their time. A message's first picture wins. */
export function lastPicture(history: Json) {
  let best = undefined;
  const historyItems = asArray(history);
  if (historyItems == null) return;
  for (const [order, message] of historyItems.entries()) {
    const at = asUnsigned(message?.at) ?? integer(order);
    const match = andThen(
      andThen(asArray(message?.attachments), (files) =>
        files.find((file) => isPicture(file) && isString(file?.media)),
      ),
      (file) => asString(getField(file, "media")),
    );
    if (match == null) continue;
    const media = match;
    if (
      missingOrMatches(best, (nextItem) => {
        const when = nextItem[0];
        return at >= when;
      })
    ) {
      best = [at, media];
    }
  }
  return best?.[1];
}

/** `#rrggbb` (or `#rgb`) as bytes. */
export function hex(code: string) {
  const hex = code.trim().replace(/^#+/, "");
  if (!/^(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(hex)) return;
  const rgb = hex.length === 3 ? [...hex].map((c) => c + c).join("") : hex;
  return [0, 2, 4].map((start) => parseInt(rgb.slice(start, start + 2), 16));
}

/** The GIF's side after a send was too big: the picture's area scales with the size over the limit, a little under to land inside it. */
export function smallerSide(side: number, bytes: number) {
  const scaled = side * Math.sqrt(MOST_BYTES / bytes) * 0.92;
  return clamp(
    Math.trunc(Math.trunc(scaled) / 2) * 2,
    LEAST_SIDE,
    Math.max(Math.max(0, side - 2), LEAST_SIDE),
  );
}
export const decode64 = base64Decode;

/** A file name that is a name and no path. */
export function cleanName(name: string) {
  const cleaned = [...name.trim()]
    .filter((c) => !!!(c === "/" || c === "\\" || c === ":" || c === "\0") && !isControl(c))
    .join("");
  const nextCleaned = trimStartMatches(cleaned, ".");
  const fileName = !nextCleaned?.length ? "petpet.gif" : nextCleaned;
  if (fileName.toLowerCase().endsWith(".gif")) return fileName;
  return `${fileName}.gif`;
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
  gif: Uint8Array | undefined = undefined;

  /** The side it was asked at, when smaller than that was made. */
  shrunk_from: number | undefined = undefined;
  tries = 0;
}
const currentHost = new Host();
let currentJob: Job | undefined = undefined;
let currentMaker: Maker | undefined;

function ask(method: string, payload: Json | object, tag: string) {
  const answer = currentHost.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}

/** The command's or the settings' choice, as options for a GIF. */
function readOptions(command: Command):
  | [number, Options]
  | {
      failure: string;
    } {
  const side = Math.trunc(
    Math.max(
      typeof command.options.resolution === "number"
        ? command.options.resolution
        : integerSetting(currentHost, "resolution"),
      0,
    ),
  );
  if (side < LEAST_SIDE) return failure(`Resolution must be at least ${LEAST_SIDE}.`);
  if (side > MOST_SIDE)
    return failure(
      `Resolution is at most ${MOST_SIDE}: a bigger GIF is more than Yapfast's memory for a plugin, and more than one send carries.`,
    );
  const delay =
    typeof command.options.delay === "number" ? command.options.delay : integerSetting(currentHost, "delay");
  if (delay < 20) return failure("Delay must be at least 20.");
  const size = clamp(
    typeof command.options.size === "number" ? command.options.size : integerSetting(currentHost, "size"),
    50,
    100,
  );
  const squish = clamp(
    typeof command.options.squish === "number"
      ? command.options.squish
      : integerSetting(currentHost, "squish"),
    0,
    200,
  );
  const shape = Shape.parse(asString(command.options.shape) ?? currentHost.string("shape"));
  const background =
    currentHost.string("background") === "colour"
      ? (hex(currentHost.string("background_colour")) ?? [0x2b, 0x2d, 0x31])
      : undefined;
  const options = {
    resolution: side,
    delay_cs: Math.trunc(clamp(Math.trunc((delay + 5) / 10), 2, Math.trunc(MAX))),
    size: size / 100.0,
    squish: squish / 100.0,
    shape,
    background,
    loops: Math.trunc(clamp(integerSetting(currentHost, "loops"), 0, 100)),
    mirror: currentHost.boolean("mirror"),
  };
  return [side, options];
}

function begin(room: string, source: Source, side: number, options: Options) {
  const save = currentHost.string("deliver") === "save";
  currentJob = Object.assign(new Job(), {
    room,
    source,
    side,
    options,
    name: cleanName(currentHost.string("file_name")),
    words: currentHost.string("message"),
    spoiler: currentHost.boolean("spoiler"),
    save,
    bytes: [],
    phase: "Finding",
    reading: undefined,
    gif: undefined,
    shrunk_from: undefined,
    tries: 0,
  });
  currentMaker = undefined;
  if (currentHost.boolean("progress")) {
    ui.toast_icon("Making your petpet…", "sparkles");
  }
  if (source === "Me") {
    ask("account.me", {}, "avatar");
  } else if (typeof source !== "string" && source?.variant === "Person") {
    const person = source.data;
    ask(
      "people.get",
      {
        person: person_id(person),
      },
      "avatar",
    );
  } else if (typeof source !== "string" && source?.variant === "Url") {
    const url = source.data;
    findLink(url);
  } else if (typeof source !== "string" && source?.variant === "Attachment") {
    const subject = source.data;
    const attachmentSubjectValue = attachmentSubject(subject);
    if (attachmentSubjectValue != null) {
      const message = attachmentSubjectValue[0];
      const nextRoom = currentJob?.room ?? "";
      ask(
        "messages.get",
        {
          room: nextRoom,
          message,
        },
        "message",
      );
    } else {
      fail("that isn't a picture in a message");
    }
  } else if (source === "Last") {
    const nextRoom = currentJob?.room ?? "";
    ask(
      "messages.history",
      {
        room: nextRoom,
        limit: 100,
      },
      "history",
    );
  }
}

function findLink(url: string) {
  const nextUrl = url.trim();
  if (discordHost(nextUrl)) {
    ask(
      "media.get",
      {
        url: nextUrl,
      },
      "media",
    );
  } else if (nextUrl.toLowerCase().startsWith("https://")) {
    ask("http.fetch", httpGet(nextUrl), "net");
  } else {
    fail("only https:// links work");
  }
}

function fail(why: string) {
  currentJob = undefined;
  currentMaker = undefined;
  ui.toast_icon(`Couldn't make the petpet: ${why}`, "close");
}

function got(bytes: number[] | Uint8Array) {
  const nextJob = currentJob;
  if (nextJob == null) return;
  nextJob.bytes = bytes;
  nextJob.phase = "Decode";
  timersAfter(STEP_MS, "step");
}

function handleReply(tag: string, answer: Answer) {
  if (currentJob == null && tag !== "saved") return;
  let entry;
  if (hasField(answer, "ok")) {
    const value = answer.ok;
    entry = value;
  } else if (hasField(answer, "denied") || hasField(answer, "error")) {
    const reason = answerReason(answer);
    return refused(tag, reason);
  } else if (answer === "unsupported") {
    return fail("this Yapfast can't do that yet");
  } else if (hasField(answer, "pending")) return;
  if (tag === "avatar") {
    const avatar = asString(getField(entry, "avatar")) || undefined;
    if (avatar != null) {
      ask(
        "media.get",
        {
          url: avatar,
        },
        "media",
      );
    } else {
      const name =
        asString(getField(entry, "display_name")) ?? asString(getField(entry, "name")) ?? "that person";
      fail(`Yapfast has no avatar picture for ${name}`);
    }
  } else if (tag === "message") {
    let nextSubject;
    const mapped = currentJob?.source;
    if (mapped != null && typeof mapped !== "string" && mapped?.variant === "Attachment") {
      const subject = getField(mapped, "data");
      nextSubject = subject;
    } else {
      return;
    }
    const nextEntry = attachmentSubject(nextSubject) ?? "";
    const index = nextEntry[1];
    const files = asArray(getField(entry, "attachments")) ?? [];
    const file = getField(files, index);
    const media = andThen(
      filterValue(file, (nextFile) => isPicture(nextFile)),
      (nextFile) => asString(nextFile?.media),
    );
    if (media != null) {
      ask(
        "media.get",
        {
          url: media,
        },
        "media",
      );
    } else {
      fail("that isn't a picture");
    }
  } else if (tag === "history") {
    const media = lastPicture(entry ?? null);
    if (media != null) {
      ask(
        "media.get",
        {
          url: media,
        },
        "media",
      );
    } else {
      fail("there is no picture among the last 100 messages here");
    }
  } else if (tag === "media") {
    const bytes = andThen(asString(getField(entry, "bytes_base64")), decode64);
    if (bytes != null) {
      got(bytes);
    } else {
      fail("Yapfast gave no bytes for that picture");
    }
  } else if (tag === "net") {
    const status = asUnsigned(getField(entry, "status")) ?? 0;
    if (!(status >= 200 && status < 300)) return fail(`the link answered ${status}`);
    const text = asString(getField(entry, "body_base64"));
    if (text != null) {
      const bytes = decode64(text);
      if (bytes != null) {
        got(bytes);
      } else {
        fail("the link's answer wasn't readable");
      }
    } else {
      const body = asUnsigned(getField(entry, "body_id"));
      if (body != null) {
        const size = integer(asUnsigned(getField(entry, "bytes")) ?? 0);
        if (size > MOST_FETCHED) {
          post("http.release", {
            body,
          });
          return fail(
            `that file is ${size >> 20} MB, more than the ${MOST_FETCHED >> 20} MB this plugin reads`,
          );
        }
        const nextJob = currentJob;
        if (nextJob != null) {
          nextJob.reading = [body, size];
          nextJob.bytes = [];
        }
        timersAfter(STEP_MS, "read");
      } else {
        fail("the link sent nothing");
      }
    }
  } else if (tag === "read") {
    const match = andThen(asString(getField(entry, "data_base64")), decode64);
    if (match == null) return fail("couldn't read the link's file");
    const chunk = match;
    const nextJob = currentJob;
    if (nextJob == null) return;
    const combined = new Uint8Array(nextJob.bytes.length + chunk.length);
    combined.set(nextJob.bytes);
    combined.set(chunk, nextJob.bytes.length);
    nextJob.bytes = combined;
    const nextEntry = nextJob.reading ?? [0, 0];
    const [body, size] = nextEntry;
    if (getField(entry, "eof") === true || nextJob.bytes.length >= size || !chunk?.length) {
      nextJob.reading = undefined;
      const bytes = nextJob.bytes;
      nextJob.bytes = [];
      post("http.release", {
        body,
      });
      got(bytes);
    } else {
      timersAfter(STEP_MS, "read");
    }
  } else if (tag === "attached") {
    const note = andThen(currentJob, (job) =>
      mapValue(job.shrunk_from, (from) => [from, getField(job.options, "resolution")]),
    );
    currentJob = undefined;
    if (note != null) {
      const [from, now] = note;
      ui.toast_icon(
        `Sent at ${now} × ${now} instead of ${from} × ${from}: a bigger GIF is more than one send carries.`,
        "check",
      );
    }
  } else if (tag === "saved") {
    const note = andThen(currentJob, (job) =>
      mapValue(job.shrunk_from, (from) => [from, getField(job.options, "resolution")]),
    );
    currentJob = undefined;
    if (getField(entry, "saved") === true) {
      if (note != null) {
        const [from, now] = note;
        ui.toast_icon(
          `Saved at ${now} × ${now} instead of ${from} × ${from}: a bigger GIF is more than one save carries.`,
          "check",
        );
      } else {
        ui.toast_icon("Saved the petpet", "check");
      }
    }
  }
}

/** A call was refused or failed. */
function refused(tag: string, reason: string) {
  if (
    (tag === "attached" || tag === "saved") &&
    (reason.includes("gesture") || reason.includes("click") || reason.includes("background"))
  ) {
    const id = tag === "saved" ? "save" : "send";
    post("ui.toast", {
      text: `Your petpet is ready: click here to ${id} it`,
      id,
      sticky: true,
    });
  } else if (tag === "media") {
    let hint;
    const mapped = currentJob?.source;
    if (mapped != null && ((typeof mapped !== "string" && mapped?.variant === "Person") || mapped === "Me")) {
      hint = " (an avatar has to have been on screen: open a conversation or a member list with them)";
    } else {
      hint = "";
    }
    fail(`Yapfast doesn't hold that picture to hand over${hint}: ${reason}`);
  } else if (tag === "net") {
    fail(`couldn't fetch that link: ${reason}`);
  } else if (tag === "attached") {
    fail(`couldn't send it: ${reason}`);
  } else if (tag === "saved") {
    fail(`couldn't save it: ${reason}`);
  } else {
    fail(reason);
  }
}

function readMore() {
  const match = currentJob?.reading;
  if (match == null) return;
  const body = getField(match, 0);
  const offset = mapValue(currentJob, (job) => job.bytes.length) ?? 0;
  ask(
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
function step() {
  const nextJob = currentJob;
  if (nextJob == null) return;
  const phase = nextJob.phase;
  if (phase === "Decode") {
    if (!nextJob.decoder) {
      nextJob.decoder = decode(nextJob.bytes);
      nextJob.bytes = [];
    }
    const frame = nextJob.decoder.next();
    if (!frame.done) {
      timersAfter(STEP_MS, "step");
      return;
    }
    nextJob.decoder = undefined;
    const picture = frame.value;
    if (!failed(picture)) {
      currentMaker = Maker.create(picture, clone(nextJob.options));
      nextJob.phase = "Make";
      timersAfter(STEP_MS, "step");
    } else if (failed(picture)) {
      const why = picture.failure;
      fail(why);
    }
  } else if (phase === "Make") {
    const nextMaker = currentMaker;
    if (nextMaker == null) return;
    const gif = nextMaker.step();
    if (!failed(gif) && gif == null) {
      timersAfter(STEP_MS, "step");
    } else if (!failed(gif) && gif != null) {
      made(gif);
    } else if (failed(gif)) {
      const why = gif.failure;
      fail(why);
    }
  }
}

/** The GIF is made: too big for one send, it is made again smaller. */
function made(gif: Uint8Array) {
  const nextJob = currentJob;
  if (nextJob == null) return;
  if (gif.length > MOST_BYTES) {
    const side = smallerSide(getField(nextJob.options, "resolution"), gif.length);
    if (nextJob.tries >= 4 || side >= getField(nextJob.options, "resolution")) {
      const size = Math.trunc(gif.length / 1024);
      return fail(
        `the GIF came to ${size} KB, more than one send carries (about ${Math.trunc(MOST_BYTES / 1024)} KB)`,
      );
    }
    nextJob.tries += 1;
    nextJob.shrunk_from ??= nextJob.side;
    nextJob.options.resolution = side;
    const maker = currentMaker;
    currentMaker = undefined;
    if (maker != null) {
      currentMaker = maker.restart(clone(nextJob.options));
      nextJob.phase = "Make";
      timersAfter(STEP_MS, "step");
    }
    return;
  }
  currentMaker = undefined;
  nextJob.phase = "Handing";
  nextJob.gif = gif;
  handOver();
}

function handOver() {
  const nextJob = currentJob;
  if (nextJob == null) return;
  const nextGif = nextJob.gif;
  if (nextGif == null) return;
  const encoded = base64Encode(nextGif);
  if (nextJob.save) {
    const payload = {
      name: nextJob.name,
      bytes_base64: encoded,
    };
    ask("files.save", payload, "saved");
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
    ask("messages.attach", payload, "attached");
  }
}

/** A menu row's pick: `room` is the conversation open when it was chosen (the menu's input names it). */
function startMenu(source: Source, room: string | undefined) {
  if (currentJob != null) return ui.toast_icon("Still making the last petpet", "clock");
  const match = filterValue(room, (roomId) => roomId.length !== 0);
  if (match == null) return ui.toast_icon("Open the conversation first", "close");
  const command = {
    name: "petpet",
    options: {},
    room: match,
  };
  const optionsValue = readOptions(command);
  if (!("failure" in optionsValue)) {
    const [side, options] = optionsValue;
    begin(match, source, side, options);
  } else if (failed(optionsValue)) {
    const why = optionsValue.failure;
    ui.toast_icon(why, "close");
  }
}

function activate(): undefined {
  currentHost.load(manifest);
}

function handleResults(ctx: Batch) {
  for (const [tag, answer] of currentHost.absorb(ctx).replies) {
    handleReply(tag, answer);
  }
}

function handleTimer(tag: string) {
  if (tag === "step") {
    step();
  } else if (tag === "read") {
    readMore();
  }
}

function handleCommand(command: Command) {
  if (command.name !== "petpet") return "none";
  if (currentJob != null)
    return {
      notice: {
        text: "Still making the last petpet.",
      },
    };
  const result = readOptions(command);
  if ("failure" in result)
    return {
      failed: {
        message: result.failure,
      },
    };
  const [side, options] = result;
  const match = command.room || undefined;
  if (match == null)
    return {
      failed: {
        message: "Open a conversation first.",
      },
    };
  const room = match;
  let source: Source;
  const url = asString(command.options.url)?.trim() || undefined;
  if (url != null) {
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
      const text = currentHost.string("no_picture");
      if (text === "me") {
        source = "Me";
      } else if (text === "last") {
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
  begin(room, source, side, options);
  return "none";
}

function handleInput(input: Input): undefined {
  if (input.kind === "menu") {
    const action = input.action;
    const target = input.target;
    if (action === "image") {
      startMenu(
        {
          variant: "Attachment",
          data: target,
        },
        input.room,
      );
    } else if (action === "user") {
      startMenu(
        {
          variant: "Person",
          data: target,
        },
        input.room,
      );
    }
  } else if (input.kind === "clicked" && (input.id === "send" || input.id === "save")) {
    handOver();
  }
}

register({
  activate,
  command: handleCommand,
  input: handleInput,
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
  },
});
