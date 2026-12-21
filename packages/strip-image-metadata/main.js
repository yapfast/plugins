import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as filterLib from "./filter";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as jobLib from "./job";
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
export function mode_of(text) {
  if (h.equal(text, "location")) {
    return "Location";
  } else {
    return "All";
  }
}
export function mode_words(mode) {
  const value1 = mode;
  if (value1 === "ask") {
    return "You are asked about each picture";
  } else if (value1 === "location") {
    return "Only where a picture was taken is removed";
  } else {
    return "All hidden data is removed";
  }
}
export function bytes_words(bytes) {
  if (bytes >= 1 << 20) {
    return `${h.format(bytes / (1 << 20), ".1")} MB`;
  } else {
    if (bytes >= 1 << 10) {
      return `${h.format(bytes / 1024.0, ".1")} KB`;
    } else {
      return `${bytes} bytes`;
    }
  }
}
export class Held {
  constructor(value) {
    this[0] = value;
  }
  $read(offset, length) {
    return h.map_err(h.uploads_read(this[0], offset, length), (error) => h.to_string(error));
  }
  $write(offset, bytes) {
    try {
      let written = h.requireValue(
        h.map_err(h.uploads_write(this[0], offset, bytes), (error) => h.to_string(error)),
      );
      if (!h.equal(written, offset + h.integer(h.len(bytes)))) {
        return h.error(`the host kept ${written} bytes of the copy, not ${offset + h.integer(h.len(bytes))}`);
      }

      return undefined;
    } catch (error) {
      return h.propagate(error);
    }
  }
}
export class Item {
  name = "";
  stage = "Look";
  job = new jobLib.Job();
  mode = "All";
}
export class Question {
  upload = 0;
  name = "";
  found = new filterLib.Found();
}
export class Strip {
  host = new hostLib.Host();
  picker = scopeLib.Picker.default_();
  room = "";
  work = [];
  questions = [];
  asking = undefined;
  said = [];
  $options(mode) {
    return {
      mode: mode,
      keep_orientation: this.host.boolean("keep_orientation"),
      keep_icc: this.host.boolean("keep_icc"),
      trailing: this.host.boolean("trailing"),
    };
  }
  $kinds() {
    return [
      this.host.boolean("do_jpeg"),
      this.host.boolean("do_png"),
      this.host.boolean("do_webp"),
      this.host.boolean("do_gif"),
    ];
  }
  $here(room) {
    return this.host.boolean("enabled") && this.picker.scope.$covers(room);
  }
  $say(words, icon) {
    this.said = h.append(this.said, [words, icon]);
    h.timers_after(10, "said");
  }
  $wake() {
    h.timers_after(2, "work");
  }
  $take(file) {
    if (!this.$here(file.room)) {
      return "unchanged";
    }

    {
      const value2 = filterLib.guess(file.name, file.content_type ?? "");
      if (value2 === "Other") {
        return "unchanged";
      } else if (value2 === "Unsupported") {
        const value3 = h.as_str(this.host.string("unreadable"));
        if (value3 === "block") {
          return {
            block: {
              reason: `${file.name} can't be cleaned of its hidden data, and you asked not to send those.`,
            },
          };
        } else if (value3 === "warn") {
          this.$say(
            `${file.name} still has its hidden data: this can't clean that kind of picture`,
            "shield",
          );
          return "unchanged";
        } else {
          return "unchanged";
        }
      } else if (value2 === "Handled") {
        let mode = this.host.string("mode");
        let value5 = (() => {
          const value4 = h.as_str(mode);
          if (value4 === "ask") {
            return ["Look", "All", true];
          } else {
            let other = value4;
            return ["Clean", mode_of(other), false];
          }
        })();
        let stage = value5[0];
        let job_mode = value5[1];
        let dry = value5[2];
        let job = jobLib.Job.new_(file.upload, this.$options(job_mode), this.$kinds(), dry);
        h.push_back(
          this.work,
          Object.assign(new Item(), { name: h.clone(file.name), stage: stage, job: job, mode: job_mode }),
        );
        this.$wake();
        return { changed: { attachment: { ...file, hold: true } } };
      }
    }
  }
  $unreadable(upload, name, why) {
    const value6 = h.as_str(this.host.string("unreadable"));
    if (value6 === "block") {
      h.uploads_finish(upload, "Nothing", undefined, undefined);
      this.$say(`${name} wasn't sent: it can't be cleaned (${why})`, "shield");
    } else if (value6 === "warn") {
      h.uploads_finish(upload, "Original", undefined, undefined);
      this.$say(`${name} still has its hidden data: it can't be cleaned (${why})`, "shield");
    } else {
      h.uploads_finish(upload, "Original", undefined, undefined);
    }
  }
  $work_step() {
    let value7 = h.front_mut(this.work);
    if (!(value7 != null)) {
      return;
    }
    let item = value7;
    let upload = item.job.upload;
    let result = item.job.$step(new Held(upload), PIECES);
    {
      const value8 = result;
      if (!h.failed(value8) && value8 === "More") {
        this.$wake();
      } else if (!h.failed(value8) && value8?.variant === "Done") {
        let outcome = value8.data;

        let item10 = h.pop_front(this.work);
        if (item10 != null) {
          this.$done(upload, item10, outcome);
        }
      } else if (h.failed(value8)) {
        let why = value8.failure;

        let item12 = h.pop_front(this.work);
        if (item12 != null) {
          this.$unreadable(upload, item12.name, why);
        }
      }
    }
    if (!h.is_empty(this.work)) {
      this.$wake();
    }
  }
  $done(upload, item, outcome) {
    let value13 = item;
    let name = value13.name;
    let stage = value13.stage;
    let mode = value13.mode;
    {
      const value14 = [stage, outcome];
      if (value14[0] === "Look" && value14[1]?.variant === "Cleaned") {
        let found = value14[1].found;

        h.push_back(
          this.questions,
          Object.assign(new Question(), { upload: upload, name: name, found: found }),
        );
        this.$ask();
      } else if (value14[0] === "Clean" && value14[1]?.variant === "Cleaned") {
        let found = value14[1].found;
        let before = value14[1].before;
        let after = value14[1].after;
        {
          if (h.uploads_finish(upload, "Replacement", undefined, undefined) !== true) {
            this.$say("Could not confirm the cleaned upload of " + name, "shield");
            return;
          }

          this.$count(h.saturating_sub(before, after));
          let removed15;
          if (h.equal(mode, "Location")) {
            removed15 = "location";
          } else {
            removed15 = found.$words();
          }

          this.$say(`Removed ${removed15} from ${name}`, "shield");
        }
      } else if (value14[1]?.variant === "Nothing") {
        h.uploads_finish(upload, "Original", undefined, undefined);
        if (this.host.boolean("toast_clean")) {
          this.$say(`${name} had nothing to remove`, "shield");
        }
      } else if (value14[1]?.variant === "Skipped") {
        h.uploads_finish(upload, "Original", undefined, undefined);
      } else if (value14[1] === "Unknown") {
        this.$unreadable(upload, name, "it isn't a JPEG, PNG, WebP or GIF");
      }
    }
  }
  $count(bytes) {
    let stats = hostLib.get(this.host, "stats") ?? new Stats();
    stats.pictures += 1;
    stats.bytes += bytes;
    hostLib.put(this.host, "stats", stats);
  }
  $ask() {
    if (this.asking != null) {
      return;
    }

    let value16 = h.front(this.questions);
    if (!(value16 != null)) {
      uiLib.clear_slot("dialog");
      return;
    }
    let question = value16;
    this.asking = question.upload;
    let found = question.found;
    let rows = [
      uiLib.row([uiLib.heading("Remove hidden data from this picture?")]),
      uiLib.row([uiLib.text(question.name)]),
      uiLib.row([uiLib.muted(`It carries ${found.$words()}. Your original file isn't touched.`)]),
    ];
    if (h.len(this.questions) > 1) {
      rows = h.append(
        rows,
        uiLib.row([uiLib.muted(`${h.len(this.questions) - 1} more pictures wait after this one.`)]),
      );
    }

    let buttons = [uiLib.ghost("ask.skip", "Don't send"), uiLib.secondary("ask.keep", "Send as it is")];
    if (found.location && Found.prototype.$any_other.call(found)) {
      buttons = h.append(buttons, uiLib.secondary("ask.location", "Remove only the location"));
    }

    buttons = h.append(buttons, uiLib.button_kind("ask.all", "Remove all", "primary"));
    rows = h.append(rows, uiLib.end_buttons(buttons));
    uiLib.dialog(uiLib.tree(rows));
  }
  $answer(choice) {
    let value17 = h.pop_front(this.questions);
    if (!(value17 != null)) {
      return;
    }
    let question = value17;
    this.asking = undefined;
    let value18 = question;
    let upload = value18.upload;
    let name = value18.name;
    {
      const value19 = choice;
      if (value19 === "keep") {
        h.uploads_finish(upload, "Original", undefined, undefined);
      } else if (value19 === "skip") {
        h.uploads_finish(upload, "Nothing", undefined, undefined);
        this.$say(`${name} wasn't sent`, "shield");
      } else {
        let other = value19;
        {
          let mode20;
          if (h.equal(other, "location")) {
            mode20 = "Location";
          } else {
            mode20 = "All";
          }

          let job = jobLib.Job.new_(upload, this.$options(mode20), this.$kinds(), false);
          h.push_back(
            this.work,
            Object.assign(new Item(), { name: name, stage: "Clean", job: job, mode: mode20 }),
          );
          this.$wake();
        }
      }
    }
    this.$ask();
  }
  $dismissed() {
    if (this.asking == null) {
      return;
    }

    let choice = this.host.string("ask_dismiss");
    this.$answer(
      (() => {
        if (h.is_empty(choice)) {
          return "all";
        } else {
          return choice;
        }
      })(),
    );
  }
  $draw() {
    if (!this.host.boolean("show_button") || h.is_empty(this.room)) {
      uiLib.clear_slot("composer");
      return;
    }

    let on = this.$here(this.room);
    let words21;
    if (!this.host.boolean("enabled")) {
      words21 = "Pictures go up with their hidden data (removing it is off)";
    } else {
      if (!this.picker.scope.$covers(this.room)) {
        words21 = "Pictures go up with their hidden data (not in this place)";
      } else {
        const value22 = h.as_str(this.host.string("mode"));
        if (value22 === "ask") {
          words21 = "You are asked about each picture's hidden data";
        } else if (value22 === "location") {
          words21 = "Pictures lose the place they were taken";
        } else {
          words21 = "Pictures lose their hidden data before they go up";
        }
      }
    }

    let button = uiLib.icon_button("toggle", "shield", words21);
    if (!on) {
      button["tone"] = "danger";
      button["selected"] = true;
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
  $save() {
    let scope = h.clone(this.picker.scope);
    hostLib.put(this.host, this.picker.$name(), scope);
  }
  $page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Yapfast hands each picture to this plugin before it goes up. It makes a copy without the hidden data and uploads that. The picture's pixels are never changed or compressed again, and your own file isn't touched.",
        ),
      ]),
    ];
    rows = h.extended(rows, formLib.sections(BEFORE));
    rows = h.extended(rows, formLib.sections(MIDDLE));
    rows = h.append(rows, uiLib.row([uiLib.caption("Where")]));
    rows = h.extended(
      rows,
      this.picker.$rows("Pictures are cleaned everywhere except what you list, or only in what you list."),
    );
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.setting_with("Start over", "Takes every server, channel and DM off the list.", [
          uiLib.secondary("reset", "Clear the list"),
        ]),
      ]),
    );
    rows = h.extended(rows, formLib.sections(AFTER));
    rows = h.append(rows, uiLib.row([uiLib.caption("What goes")]));
    for (const item23 of h.items([
      "JPEG: EXIF (location, camera, date, thumbnail), XMP, IPTC, comments, extra data after the picture. Rotation and colour profile stay if you keep them.",
      "PNG: text chunks, time stamps, EXIF, XMP and private chunks. Everything that is the picture goes through byte for byte.",
      "WebP: EXIF, XMP and unknown chunks. GIF: comments and extensions that aren't how it plays.",
      "Only the location: GPS and place names are blanked where they are, everything else stays as it was.",
    ])) {
      let line = item23;
      rows = h.append(rows, uiLib.row([uiLib.muted(line)]));
    }
    let stats = hostLib.get(this.host, "stats") ?? new Stats();
    rows = h.append(
      rows,
      uiLib.row([
        uiLib.setting_with(
          `${stats.pictures} pictures cleaned, ${bytes_words(stats.bytes)} removed`,
          "Since the plugin was installed, or the count last started over.",
          [uiLib.secondary("reset_stats", "Start over")],
        ),
      ]),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $refresh_page() {
    this.picker.$refresh(this.host);
    this.$page();
  }
  $flip() {
    let on = !this.host.boolean("enabled");
    this.host.set("enabled", on);
    if (on) {
      return "Pictures lose their hidden data before they go up";
    } else {
      return "Pictures go up as they are";
    }
  }
  $next_mode() {
    let next24;
    {
      const value25 = h.as_str(this.host.string("mode"));
      if (value25 === "all") {
        next24 = "location";
      } else if (value25 === "location") {
        next24 = "ask";
      } else {
        next24 = "all";
      }
    }
    this.host.set("mode", next24);
    return mode_words(next24);
  }
  $refresh_all() {
    this.$page();
    this.$draw();
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    this.picker = scopeLib.Picker.default_().$labels(Strip.labels());
    this.picker.$load(this.host);
    this.$refresh_page();
    this.$draw();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let redraw = false;
    for (const item26 of h.items(answers.replies)) {
      let tag = item26[0];
      let answer = item26[1];
      if (this.picker.$answered(tag, answer)) {
        redraw = true;
      }
    }
    if (answers.touched()) {
      this.$refresh_all();
    } else {
      if (redraw) {
        this.$page();
      }
    }
  }
  $event(_ctx, event) {
    {
      let value27;
      if (((value27 = event), value27?.kind === "room_selected")) {
        this.room = event.room ?? "";
        this.$draw();
      }
    }
    return undefined;
  }
  $hook(_ctx, hook) {
    let value29 = h.filter(hook.subject.attachment, (arg28) => h.equal(hook.hook, "attachment_pre_upload"));
    if (!(value29 != null)) {
      return "unchanged";
    }
    let file = value29;
    let file30 = h.clone(file);
    return this.$take(file30);
  }
  $timer(_ctx, tag) {
    {
      const value31 = tag;
      if (value31 === "work") {
        this.$work_step();
      } else if (value31 === "said") {
        if (this.host.boolean("toast") || !h.is_empty(this.said)) {
          for (const item32 of h.items(h.take(this.said, (next) => (this.said = next)))) {
            let words = item32[0];
            let icon = item32[1];
            if (
              this.host.boolean("toast") ||
              h.contains(words, "still has") ||
              h.contains(words, "wasn't sent")
            ) {
              uiLib.toast_icon(words, icon);
            }
          }
        }
      } else {
      }
    }
    return undefined;
  }
  $command(_ctx, command) {
    let said = [];
    {
      let value33;
      let value;
      if (((value33 = command.options["value"]), value33 != null) && ((value = value33), true)) {
        this.host.set("enabled", value);
        said = h.append(
          said,
          (() => {
            if (value) {
              return "Removing hidden data from pictures is on";
            } else {
              return "Removing hidden data from pictures is off";
            }
          })(),
        );
      }
    }
    {
      let value34;
      let mode;
      if (
        ((value34 = h.filter(command.options["mode"], (mode) =>
          (() => {
            const value35 = mode;
            if (value35 === "all" || value35 === "ask" || value35 === "location") {
              return true;
            } else {
              return false;
            }
          })(),
        )),
        value34 != null) &&
        ((mode = value34), true)
      ) {
        this.host.set("mode", mode);
        said = h.append(said, mode_words(mode));
      }
    }
    if (h.is_empty(said)) {
      said = h.append(said, this.$flip());
    }

    this.$refresh_all();
    return { notice: { text: said.join(". ") } };
  }
  $input(_ctx, input) {
    const value36 = input;
    if (value36?.kind === "widget") {
      let slot = value36.slot;
      let id = value36.id;
      let value = value36.value;
      {
        const value37 = h.as_str(slot);
        if (value37 === "composer" && (() => h.equal(id, "toggle"))()) {
          let words = this.$flip();
          this.$say(words, "shield");
          this.$refresh_all();
        } else if (value37 === "dialog") {
          let choice = h.strip_prefix(id, "ask.");
          if (choice != null) {
            let choice39 = choice;
            this.$answer(choice39);
          }
        } else if (value37 === "settings.page") {
          if (h.equal(id, "#opened")) {
            this.$refresh_page();
          } else {
            if (h.equal(id, "reset")) {
              this.picker.scope.servers = h.clear(this.picker.scope.servers);
              this.picker.scope.channels = h.clear(this.picker.scope.channels);
              this.$save();
              this.$refresh_all();
            } else {
              if (h.equal(id, "reset_stats")) {
                hostLib.put(this.host, "stats", new Stats());
                this.$page();
              } else {
                if (this.picker.$input(this.host, id, value)) {
                  this.$refresh_all();
                } else {
                  if (this.picker.$take_redraw()) {
                    this.$page();
                  }
                }
              }
            }
          }
        } else {
        }
      }
    } else if (
      value36?.kind === "dismissed" &&
      (() => {
        let slot = value36.slot;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value36.slot;
      this.$dismissed();
    } else if (value36?.kind === "menu" || value36?.kind === "keybind") {
      let action = value36.action;
      {
        let words40;
        {
          const value41 = h.as_str(action);
          if (value41 === "toggle") {
            words40 = this.$flip();
          } else if (value41 === "next_mode") {
            words40 = this.$next_mode();
          } else {
            return;
          }
        }
        this.$say(words40, "shield");
        this.$refresh_all();
      }
    } else {
    }
  }
}
export class Stats {
  pictures = 0;
  bytes = 0;
}
export class Found {
  $any_other() {
    return Object.assign(h.clone(this), { location: false }).$any();
  }
}
const plugin = new Strip();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  hook(hook) {
    return plugin.$hook({}, hook);
  },
  command(command) {
    return plugin.$command({}, command);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
