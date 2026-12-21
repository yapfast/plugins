import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as petLib from "./pet";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const MOST_BYTES = 740 * 1024;
export const LEAST_SIDE = 16;
export const MOST_SIDE = 1024;
export const MOST_FETCHED = 8 << 20;
export const STEP_MS = 5;
export function discord_host(url) {
  let rest = h.strip_prefix(url, "https://") ?? url;
  let host = (
    h.split(h.next_back(h.split(h.split(rest, ["/", "?", "#"]).next() ?? "", "@")) ?? "", ":").next() ?? ""
  ).toLowerCase();
  return h.any(
    h.iter(["discord.com", "discordapp.com", "discordapp.net", "discord.gg", "discord.media"]),
    (d) => h.equal(host, d) || h.ends_with(host, `.${d}`),
  );
}
export function attachment_subject(subject) {
  try {
    let value1 = h.requireValue(h.rsplit_once(subject, ":"));
    let message = value1[0];
    let index = value1[1];
    let index2 = h.requireValue(h.ok(h.parse(index)));
    return !h.is_empty(message) ? (() => [message, index2])() : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export function is_picture(file) {
  let kind = (h.as_str(file?.["type"]) ?? h.as_str(file?.["content_type"]) ?? "").toLowerCase();
  if (h.starts_with(kind, "image/")) {
    return !h.contains(kind, "svg");
  }

  let name = (h.as_str(file?.["name"]) ?? "").toLowerCase();
  return h.any(h.iter(["png", "jpg", "jpeg", "gif", "webp"]), (ext) => h.ends_with(name, `.${ext}`));
}
export function last_picture(history) {
  try {
    let best = undefined;
    for (const item3 of h.items(h.enumerate(h.iter(h.requireValue(h.as_array(history)))))) {
      let order = item3[0];
      let message = item3[1];
      let at = h.as_u64(message?.["at"]) ?? h.integer(order);
      let value4 = h.and_then(
        h.and_then(h.as_array(message?.["attachments"]), (files) =>
          h.find(h.iter(files), (file) => is_picture(file) && h.is_string(file?.["media"])),
        ),
        (file) => h.as_str(file?.["media"]),
      );
      if (!(value4 != null)) {
        continue;
      }
      let media = value4;
      if (
        h.is_none_or(best, (arg5) => {
          let when = arg5[0];
          return at >= when;
        })
      ) {
        best = [at, media];
      }
    }
    return h.map(best, (arg6) => {
      let media = arg6[1];
      return media;
    });
  } catch (error) {
    return h.propagate(error);
  }
}
export function hex(code) {
  try {
    let code7 = h.trim_start_matches(code.trim(), "#");
    let digits = h.requireValue(
      h.collect(h.map(h.chars(code7), (c) => h.map(h.to_digit(c, 16), (d) => h.integer(d)))),
    );
    {
      const value8 = h.len(digits);
      if (value8 === 3) {
        return [digits[0] * 17, digits[1] * 17, digits[2] * 17];
      } else if (value8 === 6 || value8 === 8) {
        return [digits[0] * 16 + digits[1], digits[2] * 16 + digits[3], digits[4] * 16 + digits[5]];
      } else {
        return undefined;
      }
    }
  } catch (error) {
    return h.propagate(error);
  }
}
export function smaller_side(side, bytes) {
  let scaled = side * Math.sqrt(MOST_BYTES / bytes) * 0.92;
  return h.clamp(
    Math.trunc(h.integer(scaled) / 2) * 2,
    LEAST_SIDE,
    Math.max(h.saturating_sub(side, 2), LEAST_SIDE),
  );
}
export const decode64 = h.base64_decode;
export function clean_name(name) {
  let cleaned = h.joinText(
    h.filter(
      h.chars(name.trim()),
      (c) =>
        !(() => {
          const value14 = c;
          if (value14 === "/" || value14 === "\\" || value14 === ":" || value14 === "\0") {
            return true;
          } else {
            return false;
          }
        })() && !h.is_control(c),
    ),
  );
  let cleaned15 = h.trim_start_matches(cleaned, ".");
  let cleaned16;
  if (h.is_empty(cleaned15)) {
    cleaned16 = "petpet.gif";
  } else {
    cleaned16 = cleaned15;
  }

  if (h.ends_with(cleaned16.toLowerCase(), ".gif")) {
    return cleaned16;
  } else {
    return `${cleaned16}.gif`;
  }
}
export class Job {
  room = "";
  source = "Me";
  side = 0;
  options = new petLib.Options();
  name = "";
  words = "";
  spoiler = false;
  save = false;
  bytes = [];
  phase = "Finding";
  reading = undefined;
  gif = undefined;
  shrunk_from = undefined;
  tries = 0;
}
export class Petpet {
  host = new hostLib.Host();
  job = undefined;
  maker = undefined;
  $ask(method, payload, tag) {
    let answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.$reply(tag, answer);
    }
  }
  $options(command) {
    let side = h.integer(
      Math.max(
        h.otherwise(command.options["resolution"], () => hostLib.integer(this.host, "resolution")),
        0,
      ),
    );
    if (side < LEAST_SIDE) {
      return h.error(`Resolution must be at least ${LEAST_SIDE}.`);
    }

    if (side > MOST_SIDE) {
      return h.error(
        `Resolution is at most ${MOST_SIDE}: a bigger GIF is more than Yapfast's memory for a plugin, and more than one send carries.`,
      );
    }

    let delay = h.otherwise(command.options["delay"], () => hostLib.integer(this.host, "delay"));
    if (delay < 20) {
      return h.error("Delay must be at least 20.");
    }

    let size = h.clamp(
      h.otherwise(command.options["size"], () => hostLib.integer(this.host, "size")),
      50,
      100,
    );
    let squish = h.clamp(
      h.otherwise(command.options["squish"], () => hostLib.integer(this.host, "squish")),
      0,
      200,
    );
    let shape = petLib.Shape.parse(command.options["shape"] ?? this.host.string("shape"));
    let background = h.equal(this.host.string("background"), "colour")
      ? (() => hex(this.host.string("background_colour")) ?? [0x2b, 0x2d, 0x31])()
      : undefined;
    let options = {
      resolution: side,
      delay_cs: h.integer(h.clamp(Math.trunc((delay + 5) / 10), 2, h.integer(h.MAX))),
      size: size / 100.0,
      squish: squish / 100.0,
      shape: shape,
      background: background,
      loops: h.integer(h.clamp(hostLib.integer(this.host, "loops"), 0, 100)),
      mirror: this.host.boolean("mirror"),
    };
    return [side, options];
  }
  $begin(room, source, side, options) {
    let save = h.equal(this.host.string("deliver"), "save");
    this.job = Object.assign(new Job(), {
      room: room,
      source: h.clone(source),
      side: side,
      options: options,
      name: clean_name(this.host.string("file_name")),
      words: this.host.string("message"),
      spoiler: this.host.boolean("spoiler"),
      save: save,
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

    {
      const value18 = source;
      if (value18 === "Me") {
        this.$ask("account.me", {}, "avatar");
      } else if (value18?.variant === "Person") {
        let person = value18.data;
        this.$ask("people.get", { person: textLib.person_id(person) }, "avatar");
      } else if (value18?.variant === "Url") {
        let url = value18.data;
        this.$find_link(url);
      } else if (value18?.variant === "Attachment") {
        let subject = value18.data;
        {
          const value19 = attachment_subject(subject);
          if (value19 != null) {
            let message = value19[0];
            {
              let room20 = h.map(this.job, (job) => h.clone(job.room)) ?? "";
              this.$ask("messages.get", { room: room20, message: message }, "message");
            }
          } else if (value19 == null) {
            this.$fail("that isn't a picture in a message");
          }
        }
      } else if (value18 === "Last") {
        let room21 = h.map(this.job, (job) => h.clone(job.room)) ?? "";
        this.$ask("messages.history", { room: room21, limit: 100 }, "history");
      }
    }
  }
  $find_link(url) {
    let url22 = url.trim();
    if (discord_host(url22)) {
      this.$ask("media.get", { url: url22 }, "media");
    } else {
      if (h.starts_with(url22.toLowerCase(), "https://")) {
        this.$ask("http.fetch", h.http_HttpRequest_get(url22), "net");
      } else {
        this.$fail("only https:// links work");
      }
    }
  }
  $fail(why) {
    this.job = undefined;
    this.maker = undefined;
    uiLib.toast_icon(`Couldn't make the petpet: ${why}`, "close");
  }
  $got(bytes) {
    let value23 = this.job;
    if (!(value23 != null)) {
      return;
    }
    let job = value23;
    job.bytes = bytes;
    job.phase = "Decode";
    h.timers_after(STEP_MS, "step");
  }
  $reply(tag, answer) {
    if (this.job == null && !h.equal(tag, "saved")) {
      return;
    }

    let value24;
    {
      const value25 = answer;
      if (h.has(value25, "ok")) {
        let value = value25.ok;
        value24 = value;
      } else if (h.has(value25, "denied") || h.has(value25, "error")) {
        let reason = value25.error?.message ?? value25.denied?.reason;
        return this.$refused(tag, reason);
      } else if (value25 === "unsupported") {
        return this.$fail("this Yapfast can't do that yet");
      } else if (h.has(value25, "pending")) {
        return;
      }
    }
    {
      const value26 = tag;
      if (value26 === "avatar") {
        const value27 = h.filter(h.as_str(value24?.["avatar"]), (a) => !h.is_empty(a));
        if (value27 != null) {
          let avatar = value27;
          {
            let avatar28 = avatar;
            this.$ask("media.get", { url: avatar28 }, "media");
          }
        } else if (value27 == null) {
          let name = h.as_str(value24?.["display_name"]) ?? h.as_str(value24?.["name"]) ?? "that person";
          this.$fail(`Yapfast has no avatar picture for ${name}`);
        }
      } else if (value26 === "message") {
        let subject29;
        {
          const value30 = h.map(this.job, (job) => h.clone(job.source));
          if (value30 != null && value30?.variant === "Attachment") {
            let subject = value30.data;
            subject29 = subject;
          } else {
            return;
          }
        }
        let value31 = attachment_subject(subject29) ?? "";
        let index = value31[1];
        let files = h.clone(h.as_array(value24?.["attachments"])) ?? [];
        let file = h.get(files, index);
        {
          const value32 = h.and_then(
            h.filter(file, (file34) => is_picture(file34)),
            (file33) => h.as_str(file33?.["media"]),
          );
          if (value32 != null) {
            let media = value32;
            {
              let media35 = media;
              this.$ask("media.get", { url: media35 }, "media");
            }
          } else if (value32 == null) {
            this.$fail("that isn't a picture");
          }
        }
      } else if (value26 === "history") {
        const value36 = last_picture(value24);
        if (value36 != null) {
          let media = value36;
          this.$ask("media.get", { url: media }, "media");
        } else if (value36 == null) {
          this.$fail("there is no picture among the last 100 messages here");
        }
      } else if (value26 === "media") {
        const value37 = h.and_then(h.as_str(value24?.["bytes_base64"]), decode64);
        if (value37 != null) {
          let bytes = value37;
          this.$got(bytes);
        } else if (value37 == null) {
          this.$fail("Yapfast gave no bytes for that picture");
        }
      } else if (value26 === "net") {
        let status = h.as_u64(value24?.["status"]) ?? 0;
        if (!h.contains(h.range(200, 300), status)) {
          return this.$fail(`the link answered ${status}`);
        }

        {
          let text = h.as_str(value24?.["body_base64"]);
          if (text != null) {
            const value39 = decode64(text);
            if (value39 != null) {
              let bytes = value39;
              this.$got(bytes);
            } else if (value39 == null) {
              this.$fail("the link's answer wasn't readable");
            }
          } else {
            let body = h.as_u64(value24?.["body_id"]);
            if (body != null) {
              let size = h.integer(h.as_u64(value24?.["bytes"]) ?? 0);
              if (size > MOST_FETCHED) {
                hostLib.post("http.release", { body: body });
                return this.$fail(
                  `that file is ${size >> 20} MB, more than the ${MOST_FETCHED >> 20} MB this plugin reads`,
                );
              }

              {
                let value41;
                let job;
                if (((value41 = this.job), value41 != null) && ((job = value41), true)) {
                  job.reading = [body, size];
                  job.bytes = h.clear(job.bytes);
                }
              }
              h.timers_after(STEP_MS, "read");
            } else {
              this.$fail("the link sent nothing");
            }
          }
        }
      } else if (value26 === "read") {
        let value42 = h.and_then(h.as_str(value24?.["data_base64"]), decode64);
        if (!(value42 != null)) {
          return this.$fail("couldn't read the link's file");
        }
        let chunk = value42;
        let value43 = this.job;
        if (!(value43 != null)) {
          return;
        }
        let job = value43;
        const combined = new Uint8Array(job.bytes.length + chunk.length);
        combined.set(job.bytes);
        combined.set(chunk, job.bytes.length);
        job.bytes = combined;
        let value44 = job.reading ?? [0, 0];
        let body = value44[0];
        let size = value44[1];
        if (h.equal(value24?.["eof"], true) || h.len(job.bytes) >= size || h.is_empty(chunk)) {
          job.reading = undefined;
          let bytes = h.take(job.bytes, (next) => (job.bytes = next));
          hostLib.post("http.release", { body: body });
          this.$got(bytes);
        } else {
          h.timers_after(STEP_MS, "read");
        }
      } else if (value26 === "attached") {
        let note = h.and_then(this.job, (job) =>
          h.map(job.shrunk_from, (from) => [from, job.options.resolution]),
        );
        this.job = undefined;
        {
          let value45;
          let from;
          let now;
          if (
            ((value45 = note), value45 != null) &&
            ((from = value45[0]), true) &&
            ((now = value45[1]), true)
          ) {
            uiLib.toast_icon(
              `Sent at ${now} × ${now} instead of ${from} × ${from}: a bigger GIF is more than one send carries.`,
              "check",
            );
          }
        }
      } else if (value26 === "saved") {
        let note = h.and_then(this.job, (job) =>
          h.map(job.shrunk_from, (from) => [from, job.options.resolution]),
        );
        this.job = undefined;
        if (h.equal(value24?.["saved"], true)) {
          const value46 = note;
          if (value46 != null) {
            let from = value46[0];
            let now = value46[1];
            uiLib.toast_icon(
              `Saved at ${now} × ${now} instead of ${from} × ${from}: a bigger GIF is more than one save carries.`,
              "check",
            );
          } else if (value46 == null) {
            uiLib.toast_icon("Saved the petpet", "check");
          }
        }
      } else {
      }
    }
  }
  $refused(tag, reason) {
    const value47 = tag;
    if (
      (value47 === "attached" || value47 === "saved") &&
      (() =>
        h.contains(reason, "gesture") || h.contains(reason, "click") || h.contains(reason, "background"))()
    ) {
      let id48;
      if (h.equal(tag, "saved")) {
        id48 = "save";
      } else {
        id48 = "send";
      }

      hostLib.post("ui.toast", {
        text: `Your petpet is ready: click here to ${id48} it`,
        id: id48,
        sticky: true,
      });
    } else if (value47 === "media") {
      let hint49;
      {
        const value50 = h.map(this.job, (job) => h.clone(job.source));
        if (value50 != null && (value50?.variant === "Person" || value50 === "Me")) {
          hint49 = " (an avatar has to have been on screen: open a conversation or a member list with them)";
        } else {
          hint49 = "";
        }
      }
      this.$fail(`Yapfast doesn't hold that picture to hand over${hint49}: ${reason}`);
    } else if (value47 === "net") {
      this.$fail(`couldn't fetch that link: ${reason}`);
    } else if (value47 === "attached") {
      this.$fail(`couldn't send it: ${reason}`);
    } else if (value47 === "saved") {
      this.$fail(`couldn't save it: ${reason}`);
    } else {
      this.$fail(reason);
    }
  }
  $read_more() {
    let value51 = h.and_then(this.job, (job) => job.reading);
    if (!(value51 != null)) {
      return;
    }
    let body = value51[0];
    let offset = h.map(this.job, (job) => h.len(job.bytes)) ?? 0;
    this.$ask("http.read", { body: body, offset: offset, length: 256 * 1024 }, "read");
  }
  $step() {
    let value52 = this.job;
    if (!(value52 != null)) {
      return;
    }
    let job = value52;
    {
      const value53 = job.phase;
      if (value53 === "Decode") {
        job.decoder ??= petLib.decode(h.take(job.bytes, (next) => (job.bytes = next)));
        const frame = job.decoder.next();
        if (!frame.done) {
          h.timers_after(STEP_MS, "step");
          return;
        }
        job.decoder = undefined;
        {
          const value54 = frame.value;
          if (!h.failed(value54)) {
            let picture = value54;

            this.maker = petLib.Maker.new_(picture, h.clone(job.options));
            job.phase = "Make";
            h.timers_after(STEP_MS, "step");
          } else if (h.failed(value54)) {
            let why = value54.failure;
            this.$fail(why);
          }
        }
      } else if (value53 === "Make") {
        let value55 = this.maker;
        if (!(value55 != null)) {
          return;
        }
        let maker = value55;
        {
          const value56 = maker.$step();
          if (!h.failed(value56) && value56 == null) {
            h.timers_after(STEP_MS, "step");
          } else if (!h.failed(value56) && value56 != null) {
            let gif = value56;
            this.$made(gif);
          } else if (h.failed(value56)) {
            let why = value56.failure;
            this.$fail(why);
          }
        }
      } else {
      }
    }
  }
  $made(gif) {
    let value57 = this.job;
    if (!(value57 != null)) {
      return;
    }
    let job = value57;
    if (h.len(gif) > MOST_BYTES) {
      let side = smaller_side(job.options.resolution, h.len(gif));
      if (job.tries >= 4 || side >= job.options.resolution) {
        let size = Math.trunc(h.len(gif) / 1024);
        return this.$fail(
          `the GIF came to ${size} KB, more than one send carries (about ${Math.trunc(MOST_BYTES / 1024)} KB)`,
        );
      }

      job.tries += 1;
      job.shrunk_from ??= job.side;
      job.options.resolution = side;
      {
        let value58;
        let maker;
        if (
          ((value58 = h.take(this.maker, (v) => (this.maker = undefined))), value58 != null) &&
          ((maker = value58), true)
        ) {
          this.maker = maker.$restart(h.clone(job.options));
          job.phase = "Make";
          h.timers_after(STEP_MS, "step");
        }
      }
      return;
    }

    this.maker = undefined;
    job.phase = "Handing";
    job.gif = gif;
    this.$hand_over();
  }
  $hand_over() {
    let value59 = this.job;
    if (!(value59 != null)) {
      return;
    }
    let job = value59;
    let value60 = job.gif;
    if (!(value60 != null)) {
      return;
    }
    let gif = value60;
    let encoded = h.base64_encode(gif);
    if (job.save) {
      let payload = { name: job.name, bytes_base64: encoded };
      this.$ask("files.save", payload, "saved");
    } else {
      let file = { name: job.name, bytes_base64: encoded };
      if (job.spoiler) {
        file["spoiler"] = true;
      }

      let payload = { room: job.room, body: job.words, attachments: [file] };
      this.$ask("messages.attach", payload, "attached");
    }
  }
  $start_menu(source, room) {
    if (this.job != null) {
      return uiLib.toast_icon("Still making the last petpet", "clock");
    }

    let value62 = h.map(
      h.filter(room, (room61) => !h.is_empty(room61)),
      h.to_owned,
    );
    if (!(value62 != null)) {
      return uiLib.toast_icon("Open the conversation first", "close");
    }
    let room63 = value62;
    let command = { name: "petpet", options: {}, room: h.clone(room63) };
    {
      const value64 = this.$options(command);
      if (!h.failed(value64)) {
        let side = value64[0];
        let options = value64[1];
        this.$begin(room63, source, side, options);
      } else if (h.failed(value64)) {
        let why = value64.failure;
        uiLib.toast_icon(why, "close");
      }
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    return undefined;
  }
  $answered(ctx) {
    for (const item65 of h.items(this.host.absorb(ctx).replies)) {
      let tag = item65[0];
      let answer = item65[1];
      this.$reply(tag, answer);
    }
  }
  $timer(_ctx, tag) {
    {
      const value66 = tag;
      if (value66 === "step") {
        this.$step();
      } else if (value66 === "read") {
        this.$read_more();
      } else {
      }
    }
    return undefined;
  }
  $command(_ctx, command) {
    if (!h.equal(command.name, "petpet")) {
      return "none";
    }

    if (this.job != null) {
      return { notice: { text: "Still making the last petpet." } };
    }

    let value68 = (() => {
      const value67 = this.$options(command);
      if (!h.failed(value67)) {
        let made = value67;
        return made;
      } else if (h.failed(value67)) {
        let why = value67.failure;
        return { failed: { message: why } };
      }
    })();
    if (value68.failed) return value68;
    let side = value68[0];
    let options = value68[1];
    let value69 = h.filter(h.clone(command.room), (room) => !h.is_empty(room));
    if (!(value69 != null)) {
      return { failed: { message: "Open a conversation first." } };
    }
    let room = value69;
    let source70;
    {
      let value71;
      let url;
      if (
        ((value71 = h.filter(h.map(command.options["url"], h.trim), (url) => !h.is_empty(url))),
        value71 != null) &&
        ((url = value71), true)
      ) {
        source70 = { variant: "Url", data: url };
      } else {
        let value72;
        let person;
        if (
          ((value72 = h.filter(command.options["user"], (person) => !h.is_empty(person))), value72 != null) &&
          ((person = value72), true)
        ) {
          source70 = { variant: "Person", data: person };
        } else {
          if (h.equal(command.options["last"], true)) {
            source70 = "Last";
          } else {
            const value73 = h.as_str(this.host.string("no_picture"));
            if (value73 === "me") {
              source70 = "Me";
            } else if (value73 === "last") {
              source70 = "Last";
            } else {
              return {
                failed: { message: "No Image specified! Give a user or a url, or turn on the last picture." },
              };
            }
          }
        }
      }
    }
    this.$begin(room, source70, side, options);
    return "none";
  }
  $input(ctx, input) {
    const value74 = input;
    if (value74?.kind === "menu") {
      let action = value74.action;
      let target = value74.target;
      {
        const value75 = h.as_str(action);
        if (value75 === "image") {
          this.$start_menu({ variant: "Attachment", data: target }, ctx.room);
        } else if (value75 === "user") {
          this.$start_menu({ variant: "Person", data: target }, ctx.room);
        } else {
        }
      }
    } else if (
      value74?.kind === "clicked" &&
      (() => {
        let id = value74.id;
        return h.equal(id, "send") || h.equal(id, "save");
      })()
    ) {
      let id = value74.id;
      this.$hand_over();
    } else {
    }
  }
}
const plugin = new Petpet();
register({
  activate(data) {
    plugin.$activate({}, data);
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
  },
});
