import { register, type Batch, type Command, type Event, type Hook } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as filterLib from "./filter";
import { formSections } from "../../kit/form";
import { Host, getStored, putStored } from "../../kit/host";
import { Job } from "./job";
import * as scopeLib from "../../kit/scope";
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
  if (bytes >= 1 << 20) return `${h.format(bytes / (1 << 20), ".1")} MB`;
  if (bytes >= 1 << 10) return `${h.format(bytes / 1024.0, ".1")} KB`;
  return `${bytes} bytes`;
}

export class Held {
  constructor(private upload: number) {}
  read(offset: number, length: number) {
    return h.map_err(h.uploads_read(this.upload, offset, length), (error: unknown) => h.to_string(error));
  }

  write(offset: number, bytes: number[]) {
    try {
      const written = h.requireValue(
        h.map_err(h.uploads_write(this.upload, offset, bytes), (error: unknown) => h.to_string(error)),
      );
      if (!h.equal(written, offset + h.integer(bytes.length)))
        return h.error(`the host kept ${written} bytes of the copy, not ${offset + h.integer(bytes.length)}`);
      return;
    } catch (error) {
      return h.propagate(error);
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
  found = new filterLib.Found();
}

export class Strip {
  host = new Host();
  picker = scopeLib.Picker.defaults();
  room = "";
  work: Item[] = [];
  questions: Question[] = [];

  /** The picture the dialog on screen is about. */
  asking: number | undefined = undefined;

  /** Lines for toasts, said once the hook is over. */
  said: [string, string][] = [];

  options(mode: any) {
    return {
      mode,
      keep_orientation: this.host.boolean("keep_orientation"),
      keep_icc: this.host.boolean("keep_icc"),
      trailing: this.host.boolean("trailing"),
    };
  }

  kinds() {
    return [
      this.host.boolean("do_jpeg"),
      this.host.boolean("do_png"),
      this.host.boolean("do_webp"),
      this.host.boolean("do_gif"),
    ];
  }

  here(room: string) {
    return this.host.boolean("enabled") && this.picker.scope.covers(room);
  }

  say(words: string, icon: string) {
    this.said.push([words, icon]);
    h.timers_after(10, "said");
  }

  wake() {
    h.timers_after(2, "work");
  }

  /** A file asked for: held and queued, or let go. */
  take(file: any) {
    if (!this.here(file.room)) return "unchanged";
    const guessResult = filterLib.guess(file.name, file.content_type ?? "");
    if (guessResult === "Other") return "unchanged";
    if (guessResult === "Unsupported") {
      const asStrResult = this.host.string("unreadable");
      if (asStrResult === "block")
        return {
          block: {
            reason: `${file.name} can't be cleaned of its hidden data, and you asked not to send those.`,
          },
        };
      if (asStrResult === "warn") {
        this.say(`${file.name} still has its hidden data: this can't clean that kind of picture`, "shield");
        return "unchanged";
      } else {
        return "unchanged";
      }
    } else if (guessResult === "Handled") {
      const mode = this.host.string("mode");
      const result = (() => {
        if (mode === "ask") return ["Look", "All", true];
        return ["Clean", modeOf(mode), false];
      })();
      const stage = result[0];
      const jobMode = result[1];
      const dry = result[2];
      const job = Job.create(file.upload, this.options(jobMode), this.kinds(), dry);
      h.push_back(
        this.work,
        Object.assign(new Item(), {
          name: h.clone(file.name),
          stage,
          job,
          mode: jobMode,
        }),
      );
      this.wake();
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
  unreadable(upload: number, name: string, why: string) {
    const asStrResult = this.host.string("unreadable");
    if (asStrResult === "block") {
      h.uploads_finish(upload, "Nothing", undefined, undefined);
      this.say(`${name} wasn't sent: it can't be cleaned (${why})`, "shield");
    } else if (asStrResult === "warn") {
      h.uploads_finish(upload, "Original", undefined, undefined);
      this.say(`${name} still has its hidden data: it can't be cleaned (${why})`, "shield");
    } else {
      h.uploads_finish(upload, "Original", undefined, undefined);
    }
  }

  workStep() {
    const frontMutResult = h.front_mut(this.work);
    if (frontMutResult == null) return;
    const upload = frontMutResult.job.upload;
    const result = frontMutResult.job.step(new Held(upload), PIECES);
    if (!h.failed(result) && result === "More") {
      this.wake();
    } else if (!h.failed(result) && typeof result !== "string" && result?.variant === "Done") {
      const outcome = result.data;
      const nextItem = h.pop_front(this.work);
      if (nextItem != null) {
        this.done(upload, nextItem, outcome);
      }
    } else if (h.failed(result)) {
      const why = result.failure;
      const nextItem = h.pop_front(this.work);
      if (nextItem != null) {
        this.unreadable(upload, nextItem.name, why);
      }
    }
    if (this.work.length !== 0) {
      this.wake();
    }
  }

  done(upload: number, item: Item, outcome: any) {
    const name = item.name;
    const stage = item.stage;
    const mode = item.mode;
    const entry = [stage, outcome] as const;
    if (entry[0] === "Look" && entry[1]?.variant === "Cleaned") {
      const found = entry[1].found;
      h.push_back(
        this.questions,
        Object.assign(new Question(), {
          upload,
          name,
          found,
        }),
      );
      this.ask();
    } else if (entry[0] === "Clean" && entry[1]?.variant === "Cleaned") {
      const found = entry[1].found;
      const before = entry[1].before;
      const after = entry[1].after;
      if (h.uploads_finish(upload, "Replacement", undefined, undefined) !== true) {
        this.say("Could not confirm the cleaned upload of " + name, "shield");
        return;
      }
      this.count(h.saturating_sub(before, after));
      const removed = mode === "Location" ? "location" : found.words();
      this.say(`Removed ${removed} from ${name}`, "shield");
    } else if (entry[1]?.variant === "Nothing") {
      h.uploads_finish(upload, "Original", undefined, undefined);
      if (this.host.boolean("toast_clean")) {
        this.say(`${name} had nothing to remove`, "shield");
      }
    } else if (entry[1]?.variant === "Skipped") {
      h.uploads_finish(upload, "Original", undefined, undefined);
    } else if (entry[1] === "Unknown") {
      this.unreadable(upload, name, "it isn't a JPEG, PNG, WebP or GIF");
    }
  }

  count(bytes: number) {
    const stats = getStored(this.host, "stats") ?? new Stats();
    stats.pictures += 1;
    stats.bytes += bytes;
    putStored(this.host, "stats", stats);
  }

  /** The question on screen, if one is due. */
  ask() {
    if (this.asking != null) return;
    const frontResult = h.front(this.questions);
    if (frontResult == null) {
      uiLib.clear_slot("dialog");
      return;
    }
    const question = frontResult;
    this.asking = question.upload;
    const found = question.found;
    let rows = [
      uiLib.row([uiLib.heading("Remove hidden data from this picture?")]),
      uiLib.row([uiLib.text(question.name)]),
      uiLib.row([uiLib.muted(`It carries ${found.words()}. Your original file isn't touched.`)]),
    ];
    if (this.questions.length > 1) {
      rows.push(uiLib.row([uiLib.muted(`${this.questions.length - 1} more pictures wait after this one.`)]));
    }
    let buttons = [uiLib.ghost("ask.skip", "Don't send"), uiLib.secondary("ask.keep", "Send as it is")];
    if (found.location && Found.anyOther(found)) {
      buttons.push(uiLib.secondary("ask.location", "Remove only the location"));
    }
    buttons.push(uiLib.button_kind("ask.all", "Remove all", "primary"));
    rows.push(uiLib.end_buttons(buttons));
    uiLib.dialog(uiLib.tree(rows));
  }

  /** The person answered (or closed) the question on screen. */
  answer(choice: string) {
    const popFrontResult = h.pop_front(this.questions);
    if (popFrontResult == null) return;
    const question = popFrontResult;
    this.asking = undefined;
    const upload = question.upload;
    const name = question.name;
    if (choice === "keep") {
      h.uploads_finish(upload, "Original", undefined, undefined);
    } else if (choice === "skip") {
      h.uploads_finish(upload, "Nothing", undefined, undefined);
      this.say(`${name} wasn't sent`, "shield");
    } else {
      const mode = choice === "location" ? "Location" : "All";
      const job = Job.create(upload, this.options(mode), this.kinds(), false);
      h.push_back(
        this.work,
        Object.assign(new Item(), {
          name,
          stage: "Clean",
          job,
          mode,
        }),
      );
      this.wake();
    }
    this.ask();
  }

  dismissed() {
    if (this.asking == null) return;
    const choice = this.host.string("ask_dismiss");
    this.answer(choice.length === 0 ? "all" : choice);
  }

  draw() {
    if (!this.host.boolean("show_button") || this.room.length === 0) {
      uiLib.clear_slot("composer");
      return;
    }
    const on = this.here(this.room);
    let words;
    if (!this.host.boolean("enabled")) {
      words = "Pictures go up with their hidden data (removing it is off)";
    } else if (!this.picker.scope.covers(this.room)) {
      words = "Pictures go up with their hidden data (not in this place)";
    } else {
      const asStrResult = this.host.string("mode");
      if (asStrResult === "ask") {
        words = "You are asked about each picture's hidden data";
      } else if (asStrResult === "location") {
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

  static labels() {
    return {
      mode: "Remove hidden data",
      except: scopeLib.EXCEPT,
      only: scopeLib.ONLY,
      servers: "Servers",
      channels: "Channels, DMs and people",
      empty_except: "None yet, so pictures are cleaned everywhere.",
      empty_only: "None yet, so no picture is cleaned until you add one.",
    };
  }

  save() {
    const scope = h.clone(this.picker.scope);
    putStored(this.host, this.picker.withName(), scope);
  }

  page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Yapfast hands each picture to this plugin before it goes up. It makes a copy without the hidden data and uploads that. The picture's pixels are never changed or compressed again, and your own file isn't touched.",
        ),
      ]),
    ];
    rows = h.extended(rows, formSections(BEFORE));
    rows = h.extended(rows, formSections(MIDDLE));
    rows.push(uiLib.row([uiLib.caption("Where")]));
    rows = h.extended(
      rows,
      this.picker.rows("Pictures are cleaned everywhere except what you list, or only in what you list."),
    );
    rows.push(
      uiLib.row([
        uiLib.setting_with("Start over", "Takes every server, channel and DM off the list.", [
          uiLib.secondary("reset", "Clear the list"),
        ]),
      ]),
    );
    rows = h.extended(rows, formSections(AFTER));
    rows.push(uiLib.row([uiLib.caption("What goes")]));
    for (const line of [
      "JPEG: EXIF (location, camera, date, thumbnail), XMP, IPTC, comments, extra data after the picture. Rotation and colour profile stay if you keep them.",
      "PNG: text chunks, time stamps, EXIF, XMP and private chunks. Everything that is the picture goes through byte for byte.",
      "WebP: EXIF, XMP and unknown chunks. GIF: comments and extensions that aren't how it plays.",
      "Only the location: GPS and place names are blanked where they are, everything else stays as it was.",
    ]) {
      rows.push(uiLib.row([uiLib.muted(line)]));
    }
    const stats = getStored(this.host, "stats") ?? new Stats();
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

  refreshPage() {
    this.picker.refresh(this.host);
    this.page();
  }

  flip() {
    const on = !this.host.boolean("enabled");
    this.host.set("enabled", on);
    if (on) return "Pictures lose their hidden data before they go up";
    return "Pictures go up as they are";
  }

  nextMode() {
    let next;
    const asStrResult = this.host.string("mode");
    if (asStrResult === "all") {
      next = "location";
    } else if (asStrResult === "location") {
      next = "ask";
    } else {
      next = "all";
    }
    this.host.set("mode", next);
    return modeWords(next);
  }

  refreshAll() {
    this.page();
    this.draw();
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.picker = scopeLib.Picker.defaults().withLabels(Strip.labels());
    this.picker.load(this.host);
    this.refreshPage();
    this.draw();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    let redraw = false;
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (this.picker.handleResults(tag, answer)) {
        redraw = true;
      }
    }
    if (answers.touched()) {
      this.refreshAll();
    } else if (redraw) {
      this.page();
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
      this.draw();
    }
  }

  handleHook(hook: Hook) {
    const filterResult = hook.hook === "attachment_pre_upload" ? hook.subject.attachment : undefined;
    if (filterResult == null) return "unchanged";
    const file = filterResult;
    const nextFile = h.clone(file);
    return this.take(nextFile);
  }

  handleTimer(tag: string) {
    if (tag === "work") {
      this.workStep();
    } else if (tag === "said") {
      if (this.host.boolean("toast") || this.said.length !== 0) {
        for (const item of h.items(h.take(this.said, (next) => (this.said = next)))) {
          const [words, icon] = item;
          if (
            this.host.boolean("toast") ||
            h.contains(words, "still has") ||
            h.contains(words, "wasn't sent")
          ) {
            uiLib.toast_icon(words, icon);
          }
        }
      }
    }
  }

  handleCommand(command: Command) {
    let said = [];
    const nextValue = command.options.value;
    if (nextValue != null) {
      this.host.set("enabled", nextValue);
      said.push(
        nextValue ? "Removing hidden data from pictures is on" : "Removing hidden data from pictures is off",
      );
    }
    const filterResult = h.filter(
      h.as_str(command.options.mode),
      (mode) => !!(mode === "all" || mode === "ask" || mode === "location"),
    );
    if (filterResult != null) {
      const mode = filterResult;
      this.host.set("mode", mode);
      said.push(modeWords(mode));
    }
    if (said.length === 0) {
      said.push(this.flip());
    }
    this.refreshAll();
    return {
      notice: {
        text: said.join(". "),
      },
    };
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const value = input.value;
      if (slot === "composer" && id === "toggle") {
        const words = this.flip();
        this.say(words, "shield");
        this.refreshAll();
      } else if (slot === "dialog") {
        const choice = h.strip_prefix(id, "ask.");
        if (choice != null) {
          this.answer(choice);
        }
      } else if (slot === "settings.page") {
        if (id === "#opened") {
          this.refreshPage();
        } else if (id === "reset") {
          this.picker.scope.servers = h.clear(this.picker.scope.servers);
          this.picker.scope.channels = h.clear(this.picker.scope.channels);
          this.save();
          this.refreshAll();
        } else if (id === "reset_stats") {
          putStored(this.host, "stats", new Stats());
          this.page();
        } else if (this.picker.handleInput(this.host, id, value)) {
          this.refreshAll();
        } else if (this.picker.takeRedraw()) {
          this.page();
        }
      }
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      this.dismissed();
    } else if (input.kind === "menu" || input.kind === "keybind") {
      const action = input.action;
      let words;
      if (action === "toggle") {
        words = this.flip();
      } else if (action === "next_mode") {
        words = this.nextMode();
      } else {
        return;
      }
      this.say(words, "shield");
      this.refreshAll();
    }
  }
}

export class Stats {
  pictures = 0;
  bytes = 0;
}

export class Found {
  /** Something other than the place. */
  static anyOther(kind: any) {
    return Object.assign(h.clone(kind), {
      location: false,
    }).any();
  }
}

const plugin = new Strip();
register({
  activate() {
    plugin.activate();
  },

  hook(hook) {
    return plugin.handleHook(hook);
  },

  command(command) {
    return plugin.handleCommand(command);
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
