import {
  register,
  type AttachmentPending,
  type Batch,
  type Command,
  type Event,
  type Hook,
} from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  format,
  map_err as mapErr,
  uploads_read as uploadsRead,
  to_string as toString,
  requireValue,
  uploads_write as uploadsWrite,
  equal,
  error as failure,
  propagate,
  timers_after as scheduleAfter,
  uploads_finish as uploadsFinish,
  failed,
  clone,
  contains,
  filter as filterValue,
  as_str as asString,
  strip_prefix as stripPrefix,
} from "../../kit/helpers";
import { Found, guess as filterGuess } from "./filter";
import { formSections } from "../../kit/form";
import { Host, getStored, putStored } from "../../kit/host";
import { Job } from "./job";
import { Picker, EXCEPT, ONLY } from "../../kit/scope";
import * as uiLib from "../../kit/ui";

export const PIECES = 1;
export const BEFORE = [["Hidden data", ["enabled", "mode", "ask_dismiss"]]];
export const MIDDLE = [
  ["What stays and what goes", ["keep_orientation", "keep_icc", "trailing"]],
  ["Which pictures", ["do_jpeg", "do_png", "do_webp", "do_gif", "unreadable"]],
];
export const AFTER = [
  ["The button, the menu and the toast", ["show_button", "composer_menu", "toast", "toast_clean"]],
];

export function modeOf(text: string) {
  if (text === "location") return "Location";
  return "All";
}

export function modeWords(mode: string) {
  if (mode === "ask") return "You are asked about each picture";
  if (mode === "location") return "Only where a picture was taken is removed";
  return "All hidden data is removed";
}

export function bytesWords(bytes: number) {
  if (bytes >= 1 << 20) return `${format(bytes / (1 << 20), ".1")} MB`;
  if (bytes >= 1 << 10) return `${format(bytes / 1024.0, ".1")} KB`;
  return `${bytes} bytes`;
}

export class Held {
  constructor(private upload: number) {}
  read(offset: number, length: number) {
    return mapErr(uploadsRead(this.upload, offset, length), (error: unknown) => toString(error));
  }
  write(offset: number, bytes: number[]) {
    try {
      const written = requireValue(
        mapErr(uploadsWrite(this.upload, offset, bytes), (error: unknown) => toString(error)),
      );
      if (!equal(written, offset + bytes.length))
        return failure(`the host kept ${written} bytes of the copy, not ${offset + bytes.length}`);
      return;
    } catch (error) {
      return propagate(error);
    }
  }
}

export class Item {
  name = "";
  stage = "Look";
  job = new Job();

  /** The mode the clean pass uses. */
  mode = "All";
}

export class Question {
  upload = 0;
  name = "";
  found = new Found();
}
const host = new Host();
let picker = Picker.defaults();
let currentRoom = "";
const work: Item[] = [];
const questions: Question[] = [];

/** The picture the dialog on screen is about. */
let asking: number | undefined;

/** Lines for toasts, said once the hook is over. */
let currentSaid: [string, string][] = [];

function options(mode: string) {
  return {
    mode,
    keep_orientation: host.boolean("keep_orientation"),
    keep_icc: host.boolean("keep_icc"),
    trailing: host.boolean("trailing"),
  };
}

function kinds() {
  return [host.boolean("do_jpeg"), host.boolean("do_png"), host.boolean("do_webp"), host.boolean("do_gif")];
}

function here(room: string) {
  return host.boolean("enabled") && picker.scope.covers(room);
}

function say(words: string, icon: string) {
  currentSaid.push([words, icon]);
  scheduleAfter(10, "said");
}

function wake() {
  scheduleAfter(2, "work");
}

/** A file asked for: held and queued, or let go. */
function take(file: AttachmentPending) {
  if (file.upload == null || !here(file.room)) return "unchanged";
  const guess = filterGuess(file.name, file.content_type ?? "");
  if (guess === "Other") return "unchanged";
  if (guess === "Unsupported") {
    const selectedUnreadable = host.string("unreadable");
    if (selectedUnreadable === "block")
      return {
        block: {
          reason: `${file.name} can't be cleaned of its hidden data, and you asked not to send those.`,
        },
      };
    if (selectedUnreadable === "warn") {
      say(`${file.name} still has its hidden data: this can't clean that kind of picture`, "shield");
      return "unchanged";
    } else {
      return "unchanged";
    }
  } else if (guess === "Handled") {
    const mode = host.string("mode");
    const dry = mode === "ask";
    const stage = dry ? "Look" : "Clean";
    const jobMode = dry ? "All" : modeOf(mode);
    const job = Job.create(file.upload, options(jobMode), kinds(), dry);
    work.push(
      Object.assign(new Item(), {
        name: file.name,
        stage,
        job,
        mode: jobMode,
      }),
    );
    wake();
    return {
      changed: {
        attachment: {
          ...file,
          hold: true,
        },
      },
    };
  }
}

/** What goes with a picture this could not clean: as the person chose. */
function unreadable(upload: number, name: string, why: string) {
  const selectedUnreadable = host.string("unreadable");
  if (selectedUnreadable === "block") {
    uploadsFinish(upload, "Nothing", undefined, undefined);
    say(`${name} wasn't sent: it can't be cleaned (${why})`, "shield");
  } else if (selectedUnreadable === "warn") {
    uploadsFinish(upload, "Original", undefined, undefined);
    say(`${name} still has its hidden data: it can't be cleaned (${why})`, "shield");
  } else {
    uploadsFinish(upload, "Original", undefined, undefined);
  }
}

function workStep() {
  const frontMut = work[0];
  if (frontMut == null) return;
  const upload = frontMut.job.upload;
  const result = frontMut.job.step(new Held(upload), PIECES);
  if (!failed(result) && result === "More") {
    wake();
  } else if (!failed(result) && typeof result !== "string" && result?.variant === "Done") {
    const outcome = result.data;
    const nextItem = work.shift();
    if (nextItem != null) {
      done(upload, nextItem, outcome);
    }
  } else if (failed(result)) {
    const why = result.failure;
    const nextItem = work.shift();
    if (nextItem != null) {
      unreadable(upload, nextItem.name, why);
    }
  }
  if (work.length !== 0) {
    wake();
  }
}

function done(upload: number, item: Item, outcome: any) {
  const { name, stage, mode } = item;
  if (stage === "Look" && outcome?.variant === "Cleaned") {
    const found = outcome.found;
    questions.push(
      Object.assign(new Question(), {
        upload,
        name,
        found,
      }),
    );
    ask();
  } else if (stage === "Clean" && outcome?.variant === "Cleaned") {
    const found = outcome.found;
    const before = outcome.before;
    const after = outcome.after;
    if (uploadsFinish(upload, "Replacement", undefined, undefined) !== true) {
      say("Could not confirm the cleaned upload of " + name, "shield");
      return;
    }
    count(Math.max(0, before - after));
    const removed = mode === "Location" ? "location" : found.words();
    say(`Removed ${removed} from ${name}`, "shield");
  } else if (outcome?.variant === "Nothing") {
    uploadsFinish(upload, "Original", undefined, undefined);
    if (host.boolean("toast_clean")) {
      say(`${name} had nothing to remove`, "shield");
    }
  } else if (outcome?.variant === "Skipped") {
    uploadsFinish(upload, "Original", undefined, undefined);
  } else if (outcome === "Unknown") {
    unreadable(upload, name, "it isn't a JPEG, PNG, WebP or GIF");
  }
}

function count(bytes: number) {
  const stats = getStored(host, "stats") ?? new Stats();
  stats.pictures += 1;
  stats.bytes += bytes;
  putStored(host, "stats", stats);
}

/** The question on screen, if one is due. */
function ask() {
  if (asking != null) return;
  const front = questions[0];
  if (front == null) {
    uiLib.clear_slot("dialog");
    return;
  }
  const question = front;
  asking = question.upload;
  const found = question.found;
  const rows = [
    uiLib.row([uiLib.heading("Remove hidden data from this picture?")]),
    uiLib.row([uiLib.text(question.name)]),
    uiLib.row([uiLib.muted(`It carries ${found.words()}. Your original file isn't touched.`)]),
  ];
  if (questions.length > 1) {
    rows.push(uiLib.row([uiLib.muted(`${questions.length - 1} more pictures wait after this one.`)]));
  }
  const buttons = [uiLib.ghost("ask.skip", "Don't send"), uiLib.secondary("ask.keep", "Send as it is")];
  if (found.location && hasOtherMetadata(found)) {
    buttons.push(uiLib.secondary("ask.location", "Remove only the location"));
  }
  buttons.push(uiLib.button_kind("ask.all", "Remove all", "primary"));
  rows.push(uiLib.end_buttons(buttons));
  uiLib.dialog(uiLib.tree(rows));
}

/** The person answered (or closed) the question on screen. */
function getAnswer(choice: string) {
  const queued = questions.shift();
  if (queued == null) return;
  const question = queued;
  asking = undefined;
  const upload = question.upload;
  const name = question.name;
  if (choice === "keep") {
    uploadsFinish(upload, "Original", undefined, undefined);
  } else if (choice === "skip") {
    uploadsFinish(upload, "Nothing", undefined, undefined);
    say(`${name} wasn't sent`, "shield");
  } else {
    const mode = choice === "location" ? "Location" : "All";
    const job = Job.create(upload, options(mode), kinds(), false);
    work.push(
      Object.assign(new Item(), {
        name,
        stage: "Clean",
        job,
        mode,
      }),
    );
    wake();
  }
  ask();
}

function dismissed() {
  if (asking == null) return;
  const choice = host.string("ask_dismiss");
  getAnswer(choice.length === 0 ? "all" : choice);
}

function draw() {
  if (!host.boolean("show_button") || currentRoom.length === 0) {
    uiLib.clear_slot("composer");
    return;
  }
  const on = here(currentRoom);
  let words;
  if (!host.boolean("enabled")) {
    words = "Pictures go up with their hidden data (removing it is off)";
  } else if (!picker.scope.covers(currentRoom)) {
    words = "Pictures go up with their hidden data (not in this place)";
  } else {
    const mode = host.string("mode");
    if (mode === "ask") {
      words = "You are asked about each picture's hidden data";
    } else if (mode === "location") {
      words = "Pictures lose the place they were taken";
    } else {
      words = "Pictures lose their hidden data before they go up";
    }
  }
  const button = uiLib.icon_button("toggle", "shield", words);
  if (!on) {
    button.tone = "danger";
    button.selected = true;
  }
  uiLib.set_slot("composer", uiLib.tree([uiLib.row([button])]));
}

function labels() {
  return {
    mode: "Remove hidden data",
    except: EXCEPT,
    only: ONLY,
    servers: "Servers",
    channels: "Channels, DMs and people",
    empty_except: "None yet, so pictures are cleaned everywhere.",
    empty_only: "None yet, so no picture is cleaned until you add one.",
  };
}

function save() {
  const scope = clone(picker.scope);
  putStored(host, picker.withName(), scope);
}

function page() {
  const rows = [
    uiLib.row([
      uiLib.muted(
        "Yapfast hands each picture to this plugin before it goes up. It makes a copy without the hidden data and uploads that. The picture's pixels are never changed or compressed again, and your own file isn't touched.",
      ),
    ]),
  ];
  rows.push(...formSections(BEFORE));
  rows.push(...formSections(MIDDLE));
  rows.push(uiLib.row([uiLib.caption("Where")]));
  rows.push(
    ...picker.rows("Pictures are cleaned everywhere except what you list, or only in what you list."),
  );
  rows.push(
    uiLib.row([
      uiLib.setting_with("Start over", "Takes every server, channel and DM off the list.", [
        uiLib.secondary("reset", "Clear the list"),
      ]),
    ]),
  );
  rows.push(...formSections(AFTER));
  rows.push(uiLib.row([uiLib.caption("What goes")]));
  for (const line of [
    "JPEG: EXIF (location, camera, date, thumbnail), XMP, IPTC, comments, extra data after the picture. Rotation and colour profile stay if you keep them.",
    "PNG: text chunks, time stamps, EXIF, XMP and private chunks. Everything that is the picture goes through byte for byte.",
    "WebP: EXIF, XMP and unknown chunks. GIF: comments and extensions that aren't how it plays.",
    "Only the location: GPS and place names are blanked where they are, everything else stays as it was.",
  ]) {
    rows.push(uiLib.row([uiLib.muted(line)]));
  }
  const stats = getStored(host, "stats") ?? new Stats();
  rows.push(
    uiLib.row([
      uiLib.setting_with(
        `${stats.pictures} pictures cleaned, ${bytesWords(stats.bytes)} removed`,
        "Since the plugin was installed, or the count last started over.",
        [uiLib.secondary("reset_stats", "Start over")],
      ),
    ]),
  );
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}

function refreshPage() {
  picker.refresh(host);
  page();
}

function flip() {
  const on = !host.boolean("enabled");
  host.set("enabled", on);
  if (on) return "Pictures lose their hidden data before they go up";
  return "Pictures go up as they are";
}

function nextMode() {
  let next;
  const mode = host.string("mode");
  if (mode === "all") {
    next = "location";
  } else if (mode === "location") {
    next = "ask";
  } else {
    next = "all";
  }
  host.set("mode", next);
  return modeWords(next);
}

function refreshAll() {
  page();
  draw();
}

function handleResults(ctx: Batch) {
  const answers = host.absorb(ctx);
  let redraw = false;
  for (const [tag, answer] of answers.replies) {
    if (picker.handleResults(tag, answer)) {
      redraw = true;
    }
  }
  if (answers.touched()) {
    refreshAll();
  } else if (redraw) {
    page();
  }
}

function handleEvent(event: Event) {
  if (event?.kind === "room_selected") {
    currentRoom = event.room ?? "";
    draw();
  }
}

function handleHook(hook: Hook) {
  const file = hook.hook === "attachment_pre_upload" ? hook.subject.attachment : undefined;
  if (file == null) return "unchanged";
  return take(file);
}

function handleTimer(tag: string) {
  if (tag === "work") {
    workStep();
  } else if (tag === "said") {
    if (host.boolean("toast") || currentSaid.length !== 0) {
      for (const [words, icon] of currentSaid.splice(0)) {
        if (host.boolean("toast") || contains(words, "still has") || contains(words, "wasn't sent")) {
          uiLib.toast_icon(words, icon);
        }
      }
    }
  }
}

function handleCommand(command: Command) {
  const said = [];
  const nextValue = command.options.value;
  if (nextValue != null) {
    host.set("enabled", nextValue);
    said.push(
      nextValue ? "Removing hidden data from pictures is on" : "Removing hidden data from pictures is off",
    );
  }
  const mode = filterValue(
    asString(command.options.mode),
    (mode) => !!["all", "ask", "location"].includes(mode),
  );
  if (mode != null) {
    host.set("mode", mode);
    said.push(modeWords(mode));
  }
  if (said.length === 0) {
    said.push(flip());
  }
  refreshAll();
  return {
    notice: {
      text: said.join(". "),
    },
  };
}

export class Stats {
  pictures = 0;
  bytes = 0;
}

function hasOtherMetadata(found: Found) {
  return Object.entries(found).some(([field, present]) => field !== "location" && present);
}

register({
  activate() {
    host.load(manifest);
    host.read_all();
    picker = Picker.defaults().withLabels(labels());
    picker.load(host);
    refreshPage();
    draw();
  },
  hook: handleHook,
  command: handleCommand,
  input(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const value = input.value;
      if (slot === "composer" && id === "toggle") {
        const words = flip();
        say(words, "shield");
        refreshAll();
      } else if (slot === "dialog") {
        const choice = stripPrefix(id, "ask.");
        if (choice != null) {
          getAnswer(choice);
        }
      } else if (slot === "settings.page") {
        if (id === "#opened") {
          refreshPage();
        } else if (id === "reset") {
          picker.scope.servers = [];
          picker.scope.channels = [];
          save();
          refreshAll();
        } else if (id === "reset_stats") {
          putStored(host, "stats", new Stats());
          page();
        } else if (picker.handleInput(host, id, value)) {
          refreshAll();
        } else if (picker.takeRedraw()) {
          page();
        }
      }
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      dismissed();
    } else if (input.kind === "menu" || input.kind === "keybind") {
      const action = input.action;
      let words;
      if (action === "toggle") {
        words = flip();
      } else if (action === "next_mode") {
        words = nextMode();
      } else {
        return;
      }
      say(words, "shield");
      refreshAll();
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const tag of batch.timers ?? []) handleTimer(tag);
    for (const event of batch.events) handleEvent(event);
  },
});
