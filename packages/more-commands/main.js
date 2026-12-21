import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export function spongebob(text) {
  let upper = false;
  return h.joinText(
    h.map(h.chars(text), (c) => {
      if (h.is_alphabetic(c)) {
        upper = !upper;
        if (upper) {
          return c.toLowerCase()[0] ?? c;
        } else {
          return c.toUpperCase()[0] ?? c;
        }
      } else {
        return c;
      }
    }),
  );
}
export function freaky(text) {
  return h.joinText(
    h.map(h.chars(text), (c) => {
      const value1 = c;
      if (value1 >= "a" && value1 <= "z") {
        return h.from_u32(0x1d4ea + (h.integer(c) - h.integer("a"))) ?? c;
      } else if (value1 >= "A" && value1 <= "Z") {
        return h.from_u32(0x1d4d0 + (h.integer(c) - h.integer("A"))) ?? c;
      } else {
        return c;
      }
    }),
  );
}
export const MORSE = [
  ["a", ".-"],
  ["b", "-..."],
  ["c", "-.-."],
  ["d", "-.."],
  ["e", "."],
  ["f", "..-."],
  ["g", "--."],
  ["h", "...."],
  ["i", ".."],
  ["j", ".---"],
  ["k", "-.-"],
  ["l", ".-.."],
  ["m", "--"],
  ["n", "-."],
  ["o", "---"],
  ["p", ".--."],
  ["q", "--.-"],
  ["r", ".-."],
  ["s", "..."],
  ["t", "-"],
  ["u", "..-"],
  ["v", "...-"],
  ["w", ".--"],
  ["x", "-..-"],
  ["y", "-.--"],
  ["z", "--.."],
  ["0", "-----"],
  ["1", ".----"],
  ["2", "..---"],
  ["3", "...--"],
  ["4", "....-"],
  ["5", "....."],
  ["6", "-...."],
  ["7", "--..."],
  ["8", "---.."],
  ["9", "----."],
];
export function morse(text) {
  let is_code = h.all(h.chars(text), (c) =>
    (() => {
      const value2 = c;
      if (value2 === "." || value2 === "-" || value2 === " " || value2 === "/") {
        return true;
      } else {
        return false;
      }
    })(),
  );
  if (is_code && h.contains(text, [".", "-"])) {
    return h
      .collect(
        h.map(h.split(text, "/"), (word) =>
          h.joinText(
            h.map(h.split_whitespace(word), (code) =>
              h.map_or(
                h.find(h.iter(MORSE), (arg4) => {
                  let known = arg4[1];
                  return h.equal(known, code);
                }),
                "?",
                (arg3) => {
                  let c = arg3[0];
                  return c;
                },
              ),
            ),
          ),
        ),
      )
      .join(" ")
      .trim();
  } else {
    return h
      .collect(
        h.filter(
          h.map(h.split_whitespace(text), (word) =>
            h
              .collect(
                h.filter_map(h.chars(word), (c) =>
                  h.map(
                    h.find(h.iter(MORSE), (arg6) => {
                      let known = arg6[0];
                      return h.equal(known, c.toLowerCase());
                    }),
                    (arg5) => {
                      let code = arg5[1];
                      return code;
                    },
                  ),
                ),
              )
              .join(" "),
          ),
          (word) => !h.is_empty(word),
        ),
      )
      .join(" / ");
  }
}
export function uwuify(text, face) {
  let words = h.collect(
    h.map(h.split(text, " "), (word) => {
      if (
        h.starts_with(word, "http") ||
        h.starts_with(word, "<") ||
        h.starts_with(word, ":") ||
        h.starts_with(word, "@")
      ) {
        return word;
      }

      let chars = h.collect(h.chars(word));
      let out = "";
      for (const item7 of h.items(h.enumerate(h.iter(chars)))) {
        let at = item7[0];
        let c = item7[1];
        {
          const value8 = c;
          if (value8 === "r" || value8 === "l") {
            out = h.append(out, "w");
          } else if (value8 === "R" || value8 === "L") {
            out = h.append(out, "W");
          } else if (
            (value8 === "n" || value8 === "N") &&
            (() => h.is_some_and(h.get(chars, at + 1), (next) => h.contains("aeoAEO", next)))()
          ) {
            out = h.append(out, c);
            out = h.append(
              out,
              (() => {
                if (h.is_uppercase(c)) {
                  return "Y";
                } else {
                  return "y";
                }
              })(),
            );
          } else {
            out = h.append(out, c);
          }
        }
      }
      return out;
    }),
  );
  let said = words.join(" ");
  if (h.is_empty(said.trim())) {
    return said;
  } else {
    return `${said} ${face}`;
  }
}
export const FACES = [
  ["dissatisfaction", "＞﹏＜"],
  ["smug", "ಠ_ಠ"],
  ["happy", "ヽ(´▽`)/"],
  ["crying", "ಥ_ಥ"],
  ["angry", "ヽ(｀Д´)ﾉ"],
  ["anger", "ヽ(ｏ`皿′ｏ)ﾉ"],
  ["joy", "<(￣︶￣)>"],
  ["blush", "૮ ˶ᵔ ᵕ ᵔ˶ ა"],
  ["confused", "(•ิ_•ิ)?"],
  ["sleeping", "(ᴗ_ᴗ)"],
  ["laughing", "o(≧▽≦)o"],
  ["giving", "(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧"],
  ["peace", "✌(◕‿-)✌"],
  ["ending", "Ꮺ ָ࣪ ۰ ͙⊹"],
  ["uwu", "(>⩊<)"],
  ["comfy", "(─‿‿─)♡"],
  ["lovehappy", "(*≧ω≦*)"],
  ["loveee", "(⁄ ⁄>⁄ ▽ ⁄<⁄ ⁄)"],
  ["give", "(ノ= ⩊ = )ノ"],
  ["lovegive", "ღゝ◡╹)ノ♡"],
  ["music", "(￣▽￣)/♫•¨•.¸¸♪"],
  ["stars", ".𖥔 ݁ ˖๋ ࣭ ⭑"],
  ["lovegiving", "⸜(｡˃ ᵕ ˂ )⸝♡"],
  ["lenny", "( ͡° ͜ʖ ͡°)"],
];
export function options(list) {
  return h.collect(
    h.filter(
      h.map(h.split(list, ","), (part) => part.trim()),
      (part) => !h.is_empty(part),
    ),
  );
}
export function time(ms, offset) {
  let secs = h.integer(Math.trunc(ms / 1000)) + offset * 3600;
  let day = h.rem_euclid(secs, 86_400);
  let zone9;
  if (h.equal(offset, 0)) {
    zone9 = "UTC";
  } else {
    zone9 = `UTC${h.format(offset, "+")}`;
  }

  return `${h.format(Math.trunc(day / 3600), "02")}:${h.format(Math.trunc((day % 3600) / 60), "02")}:${h.format(day % 60, "02")} ${zone9}`;
}
export class More {
  host = new hostLib.Host();
  state = 0;
  asked = 0;
  $face() {
    const ENDINGS = ["uwu", "owo", ":3", "(>⩊<)", "x3", "rawr"];
    return ENDINGS[h.integer(this.$random(h.integer(h.len(ENDINGS))))];
  }
  $random(below) {
    if (h.equal(this.state, 0)) {
      this.state = hostLib.now_ms() | 1;
    }

    this.state ^= this.state << 13;
    this.state ^= this.state >> 7;
    this.state ^= this.state << 17;
    return (this.state >>> 0) % Math.max(below, 1);
  }
  $answer(room, text) {
    if (this.host.boolean("send") && !h.is_empty(room)) {
      hostLib.post("messages.send", { room: room, body: text });
      return "none";
    } else {
      return { notice: { text: text } };
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    return undefined;
  }
  $hook(_ctx, hook) {
    let value11 = h.filter(
      hook.subject.draft,
      (arg10) => h.equal(hook.hook, "message_pre_send") && this.host.boolean("uwu_every"),
    );
    if (!(value11 != null)) {
      return "unchanged";
    }
    let draft = value11;
    if (h.is_empty(draft.body.trim()) || h.contains(draft.body, "```")) {
      return "unchanged";
    }

    let face = this.$face();
    return { changed: { draft: Object.assign(h.clone(draft), { body: uwuify(draft.body, face) }) } };
  }
  $answered(ctx) {
    for (const item12 of h.items(this.host.absorb(ctx).replies)) {
      let tag = item12[0];
      let answer = item12[1];
      let value13 = h.strip_prefix(tag, "animal:");
      if (!(value13 != null)) {
        continue;
      }
      let room = value13;
      let found14;
      {
        const value15 = hostLib.body_text(answer);
        if (!h.failed(value15) && value15[0] === 200) {
          let body = value15[1];
          found14 = h.and_then(h.ok(h.json(body)), (v) => h.map(h.as_str(v[0]?.["url"]), h.to_owned));
        } else {
          found14 = undefined;
        }
      }
      {
        const value16 = found14;
        if (
          value16 != null &&
          (() => {
            let url = value16;
            return h.saturating_sub(hostLib.now_ms(), this.asked) > 4_500;
          })()
        ) {
          let url = value16;

          uiLib.notice(`The picture came too late to send for you; here it is to paste: ${url}`);
        } else if (value16 != null) {
          let url = value16;
          {
            let reply = this.$answer(room, url);
            {
              let value17;
              let text;
              if (((value17 = reply), value17?.variant === "Notice") && ((text = value17.data), true)) {
                uiLib.notice(text);
              }
            }
          }
        } else if (value16 == null) {
          uiLib.toast("Couldn't get a picture: the service didn't answer");
        }
      }
    }
  }
  $command(_ctx, command) {
    try {
      let room = h.clone(command.room) ?? "";
      let text18;
      {
        const value19 = h.as_str(command.name);
        if (value19 === "choose") {
          let choices = options(h.requireValue(command.options["choices"]));
          if (h.len(choices) < 2) {
            return { failed: { message: "Give at least two options, separated by commas" } };
          }

          let pick = h.integer(this.$random(h.integer(h.len(choices))));
          text18 = `I choose: ${choices[pick]}`;
        } else if (value19 === "rolldice") {
          let sides = h.integer(h.clamp(command.options["sides"] ?? 6, 2, 1_000_000));
          let count = Math.min(h.integer(Math.max(command.options["count"] ?? 1, 1)), 400);
          let rolls = h.collect(h.map(h.range(0, count), (arg20) => this.$random(sides) + 1));
          if (h.equal(count, 1)) {
            text18 = `🎲 Rolled a d${sides}: ${rolls[0]}`;
          } else {
            text18 = `🎲 Rolled ${count}d${sides}: ${h.collect(h.map(h.iter(rolls), h.to_string)).join(", ")} (total ${h.sum(h.iter(rolls))})`;
          }
        } else if (value19 === "flipcoin") {
          text18 = (() => {
            if (h.equal(this.$random(2), 0)) {
              return "🪙 Heads";
            } else {
              return "🪙 Tails";
            }
          })();
        } else if (value19 === "ask") {
          let question = h.requireValue(command.options["question"]);
          let answers = h.collect(
            h.filter(
              h.map(h.iter(hostLib.rows(this.host, "ball")), (row) => hostLib.field(row, "answer").trim()),
              (a) => !h.is_empty(a),
            ),
          );
          if (h.is_empty(answers)) {
            return { failed: { message: "There are no answers in the settings" } };
          }

          let pick = h.integer(this.$random(h.integer(h.len(answers))));
          text18 = `🎱 ${question}\n${answers[pick]}`;
        } else if (value19 === "randomnumber") {
          let value21 = [command.options["min"] ?? 0, command.options["max"] ?? 100];
          let a = value21[0];
          let b = value21[1];
          let value22 = [Math.min(a, b), Math.max(a, b)];
          let low = value22[0];
          let high = value22[1];
          let span = h.integer(high - low + 1);
          text18 = `🔢 ${low + h.integer(this.$random(span))}`;
        } else if (value19 === "transform") {
          let text = h.requireValue(command.options["text"]);
          let one23;
          {
            const value24 = command.options["how"] ?? "same";
            if (value24 === "lowercase") {
              one23 = text.toLowerCase();
            } else if (value24 === "uppercase") {
              one23 = text.toUpperCase();
            } else if (value24 === "reverse") {
              one23 = h.joinText(h.rev(h.chars(text)));
            } else if (value24 === "spongebob") {
              one23 = spongebob(text);
            } else {
              one23 = text;
            }
          }
          let times = Math.min(h.integer(Math.max(command.options["repeat"] ?? 1, 1)), 2000);
          let out = Array.from({ length: times }, () => h.as_str(one23)).join(" ");
          if (h.chars(out).count() > 1900) {
            out = h.joinText(h.chars(out).take(1900));
          }

          text18 = out;
        } else if (value19 === "ping") {
          return { notice: { text: "Pong!" } };
        } else if (value19 === "echo") {
          return { notice: { text: command.options["message"] ?? "" } };
        } else if (value19 === "lenny") {
          text18 = `${command.options["message"] ?? ""} ( ͡° ͜ʖ ͡°)`.trim();
        } else if (value19 === "mock") {
          text18 = spongebob(h.requireValue(command.options["message"]));
        } else if (value19 === "slap") {
          text18 = `*slaps ${h.requireValue(command.options["victim"])} around a bit with a large trout*`;
        } else if (value19 === "freaky") {
          let said = h.filter(h.map(command.options["message"], h.trim), (m) => !h.is_empty(m)) ?? "freaky";
          let out = freaky(said);
          if (this.host.boolean("freaky_ending")) {
            out += (() => {
              if (h.equal(this.$random(4), 0)) {
                return " 👅";
              } else {
                return " ❤️";
              }
            })();
          }

          text18 = out;
        } else if (value19 === "morse") {
          let out = morse(h.requireValue(command.options["text"]));
          if (h.is_empty(out)) {
            return { failed: { message: "Nothing in that has a Morse code" } };
          }

          text18 = out;
        } else if (value19 === "uwuify") {
          let face = this.$face();
          text18 = uwuify(h.requireValue(command.options["message"]), face);
        } else if (value19 === "face") {
          let name = command.options["face"] ?? "happy";
          let face = h.map_or(
            h.find(h.iter(FACES), (arg26) => {
              let known = arg26[0];
              return h.equal(known, name);
            }),
            "ヽ(´▽`)/",
            (arg25) => {
              let face = arg25[1];
              return face;
            },
          );
          text18 = `${command.options["message"] ?? ""} ${face}`.trim();
        } else if (value19 === "wordcount") {
          let text = h.requireValue(command.options["text"]);
          text18 = `${h.split_whitespace(text).count()} words, ${h
            .filter(h.chars(text), (c) => h.is_alphanumeric(c))
            .count()} letters`;
        } else if (value19 === "gettime") {
          text18 = time(hostLib.now_ms(), h.clamp(command.options["hours"] ?? 0, -12, 14));
        } else if (value19 === "randomanimal") {
          let host27;
          if (h.equal(command.options["animal"], "dog")) {
            host27 = "api.thedogapi.com";
          } else {
            host27 = "api.thecatapi.com";
          }

          let request = h.http_HttpRequest_get(`https://${host27}/v1/images/search`);
          this.asked = hostLib.now_ms();
          {
            let answer = this.host.ask("http.fetch", request, `animal:${room}`);
            if (answer != null) {
              this.$answered_now(`animal:${room}`, answer);
            }
          }
          return "none";
        } else {
          let other = value19;
          return { failed: { message: `Unknown command ${other}` } };
        }
      }
      return this.$answer(room, text18);
    } catch (error) {
      return h.propagate(error);
    }
  }
  $answered_now(tag, answer) {
    let value29 = h.strip_prefix(tag, "animal:");
    if (!(value29 != null)) {
      return;
    }
    let room = value29;
    {
      let value30;
      let body;
      let value31;
      let url;
      let value32;
      let text;
      if (
        ((value30 = hostLib.body_text(answer)), !h.failed(value30) && value30[0] === 200) &&
        ((body = value30[1]), true) &&
        ((value31 = h.and_then(h.ok(h.json(body)), (v) => h.map(h.as_str(v[0]?.["url"]), h.to_owned))),
        value31 != null) &&
        ((url = value31), true) &&
        ((value32 = this.$answer(room, url)), value32?.variant === "Notice") &&
        ((text = value32.data), true)
      ) {
        uiLib.notice(text);
      }
    }
  }
}
const plugin = new More();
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
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
