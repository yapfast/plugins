import { register, type Answer, type Batch, type Command, type Hook } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, httpBodyText, post, settingField, settingRows } from "../../kit/host";
import * as uiLib from "../../kit/ui";

/** Mixed-case "spongebob" text. */
export function spongebob(text: string) {
  let upper = false;
  return h.joinText(
    h.map(h.chars(text), (c) => {
      if (h.is_alphabetic(c)) {
        upper = !upper;
        if (upper) return c.toLowerCase()[0] ?? c;
        return c.toUpperCase()[0] ?? c;
      } else {
        return c;
      }
    }),
  );
}

/** Letters in the flowing bold script of Unicode's mathematical letters. */
export function freaky(text: string) {
  return h.joinText(
    h.map(h.chars(text), (c) => {
      if (c >= "a" && c <= "z") return h.from_u32(0x1d4ea + (h.integer(c) - h.integer("a"))) ?? c;
      if (c >= "A" && c <= "Z") return h.from_u32(0x1d4d0 + (h.integer(c) - h.integer("A"))) ?? c;
      return c;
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

/** Text to Morse, or Morse (dots, dashes, spaces and `/`) back to text. */
export function morse(text: string) {
  const isCode = h.all(h.chars(text), (c) => !!(c === "." || c === "-" || c === " " || c === "/"));
  if (isCode && h.contains(text, [".", "-"]))
    return h
      .collect(
        h.map(h.split(text, "/"), (word) =>
          h.joinText(
            h.map(h.split_whitespace(word), (code) =>
              h.map_or(
                MORSE.find((item) => {
                  const known = item[1];
                  return known === code;
                }),
                "?",
                (item) => item[0],
              ),
            ),
          ),
        ),
      )
      .join(" ")
      .trim();
  return h
    .collect(
      h.filter(
        h.map(h.split_whitespace(text), (word) =>
          h
            .collect(
              h.filter_map(h.chars(word), (c) =>
                h.map(
                  MORSE.find((item) => {
                    const known = item[0];
                    return known === c.toLowerCase();
                  }),
                  (item) => item[1],
                ),
              ),
            )
            .join(" "),
        ),
        (word) => word.length !== 0,
      ),
    )
    .join(" / ");
}

/** Text said the uwu way: r and l as w, n before a vowel as ny, links and mentions left alone, and a face at the end. */
export function uwuify(text: string, face: string) {
  const words = h.collect(
    h.map(h.split(text, " "), (word) => {
      if (
        h.starts_with(word, "http") ||
        h.starts_with(word, "<") ||
        h.starts_with(word, ":") ||
        h.starts_with(word, "@")
      )
        return word;
      const chars = h.collect(h.chars(word));
      let out = "";
      for (const item of h.items(h.enumerate(h.iter(chars)))) {
        const [at, c] = item;
        if (c === "r" || c === "l") {
          out += "w";
        } else if (c === "R" || c === "L") {
          out += "W";
        } else if (
          (c === "n" || c === "N") &&
          h.is_some_and(h.get(chars, at + 1), (next) => h.contains("aeoAEO", next))
        ) {
          out += c;
          out += h.is_uppercase(c) ? "Y" : "y";
        } else {
          out += c;
        }
      }
      return out;
    }),
  );
  const said = words.join(" ");
  if (said.trim().length === 0) return said;
  return `${said} ${face}`;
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

/** Options split at commas, trimmed, empty ones dropped. */
export function options(list: string) {
  return h.collect(
    h.filter(
      h.map(h.split(list, ","), (part) => part.trim()),
      (part) => !h.is_empty(part),
    ),
  );
}

/** `HH:MM UTC±h` for a Unix time in milliseconds. */
export function time(ms: number, offset: number) {
  const secs = Math.trunc(Math.trunc(ms / 1000)) + offset * 3600;
  const day = h.rem_euclid(secs, 86_400);
  const zone = offset === 0 ? "UTC" : `UTC${h.format(offset, "+")}`;
  return `${h.format(Math.trunc(day / 3600), "02")}:${h.format(Math.trunc((day % 3600) / 60), "02")}:${h.format(day % 60, "02")} ${zone}`;
}

export class More {
  host = new Host();
  state = 0;

  /** When the last picture was asked for: a send more than five seconds after the command no longer counts as the person's, so it is shown. */
  asked = 0;

  /** One of the faces an uwu line ends with. */
  face() {
    const ENDINGS = ["uwu", "owo", ":3", "(>⩊<)", "x3", "rawr"];
    return ENDINGS[Math.trunc(this.withRandom(h.integer(ENDINGS.length)))];
  }

  withRandom(below: number) {
    if (this.state === 0) {
      this.state = appNowMs() | 1;
    }
    this.state ^= this.state << 13;
    this.state ^= this.state >> 7;
    this.state ^= this.state << 17;
    return (this.state >>> 0) % Math.max(below, 1);
  }

  answer(room: string, text: string) {
    if (this.host.boolean("send") && room.length !== 0) {
      post("messages.send", {
        room,
        body: text,
      });
      return "none";
    } else {
      return {
        notice: {
          text,
        },
      };
    }
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
  }

  handleHook(hook: Hook) {
    const filterResult = h.filter(
      "draft" in hook.subject ? hook.subject.draft : undefined,
      (item) => hook.hook === "message_pre_send" && this.host.boolean("uwu_every"),
    );
    if (filterResult == null) return "unchanged";
    const draft = filterResult;
    if (draft.body.trim().length === 0 || h.contains(draft.body, "```")) return "unchanged";
    const face = this.face();
    return {
      changed: {
        draft: Object.assign(h.clone(draft), {
          body: uwuify(draft.body, face),
        }),
      },
    };
  }

  handleResults(ctx: Batch) {
    for (const item of this.host.absorb(ctx).replies) {
      const [tag, answer] = item;
      const stripPrefixResult = h.strip_prefix(tag, "animal:");
      if (stripPrefixResult == null) continue;
      const room = stripPrefixResult;
      let found;
      const bodyTextResult = httpBodyText(answer);
      if (!h.failed(bodyTextResult) && bodyTextResult[0] === 200) {
        const body = bodyTextResult[1];
        found = h.and_then(h.ok(h.json(body)), (v) => h.as_str(v[0]?.url));
      } else {
        found = undefined;
      }
      const entry = found;
      if (entry != null && h.saturating_sub(appNowMs(), this.asked) > 4_500) {
        const url = entry;
        uiLib.notice(`The picture came too late to send for you; here it is to paste: ${url}`);
      } else if (entry != null) {
        const url = entry;
        const reply = this.answer(room, url);
        if (reply !== "none" && "notice" in reply) {
          const text = reply.notice.text;
          uiLib.notice(text);
        }
      } else {
        uiLib.toast("Couldn't get a picture: the service didn't answer");
      }
    }
  }

  handleCommand(command: Command) {
    try {
      const room = h.clone(command.room) ?? "";
      let nextText;
      const asStrResult = command.name;
      if (asStrResult === "choose") {
        const choices = options(h.requireValue(command.options.choices));
        if (choices.length < 2)
          return {
            failed: {
              message: "Give at least two options, separated by commas",
            },
          };
        const pick = Math.trunc(this.withRandom(h.integer(choices.length)));
        nextText = `I choose: ${choices[pick]}`;
      } else if (asStrResult === "rolldice") {
        const sides = Math.trunc(h.clamp(Number(command.options.sides ?? 6), 2, 1_000_000));
        const count = Math.min(Math.trunc(Math.max(Number(command.options.count ?? 1), 1)), 400);
        const rolls = h.collect(h.map(h.range(0, count), (item) => this.withRandom(sides) + 1));
        if (count === 1) {
          nextText = `🎲 Rolled a d${sides}: ${rolls[0]}`;
        } else {
          nextText = `🎲 Rolled ${count}d${sides}: ${h.collect(h.map(h.iter(rolls), h.to_string)).join(", ")} (total ${h.sum(h.iter(rolls))})`;
        }
      } else if (asStrResult === "flipcoin") {
        nextText = this.withRandom(2) === 0 ? "🪙 Heads" : "🪙 Tails";
      } else if (asStrResult === "ask") {
        const question = h.requireValue(command.options.question);
        const answers = h.collect(
          h.filter(
            h.map(h.iter(settingRows(this.host, "ball")), (row) => settingField(row, "answer").trim()),
            (a) => a.length !== 0,
          ),
        );
        if (answers.length === 0)
          return {
            failed: {
              message: "There are no answers in the settings",
            },
          };
        const pick = Math.trunc(this.withRandom(h.integer(answers.length)));
        nextText = `🎱 ${question}\n${answers[pick]}`;
      } else if (asStrResult === "randomnumber") {
        const entry = [Number(command.options.min ?? 0), Number(command.options.max ?? 100)] as const;
        const [a, b] = entry;
        const nextEntry = [Math.min(a, b), Math.max(a, b)] as const;
        const [low, high] = nextEntry;
        const span = Math.trunc(high - low + 1);
        nextText = `🔢 ${low + Math.trunc(this.withRandom(span))}`;
      } else if (asStrResult === "transform") {
        const text = h.requireValue(command.options.text);
        let one;
        const entry = command.options.how ?? "same";
        if (entry === "lowercase") {
          one = text.toLowerCase();
        } else if (entry === "uppercase") {
          one = text.toUpperCase();
        } else if (entry === "reverse") {
          one = h.joinText(h.rev(h.chars(text)));
        } else if (entry === "spongebob") {
          one = spongebob(text);
        } else {
          one = text;
        }
        const times = Math.min(Math.trunc(Math.max(Number(command.options.repeat ?? 1), 1)), 2000);
        let out = Array.from(
          {
            length: times,
          },
          () => h.as_str(one),
        ).join(" ");
        if (h.chars(out).count() > 1900) {
          out = h.joinText(h.chars(out).take(1900));
        }
        nextText = out;
      } else if (asStrResult === "ping") {
        return {
          notice: {
            text: "Pong!",
          },
        };
      } else if (asStrResult === "echo") {
        return {
          notice: {
            text: command.options.message ?? "",
          },
        };
      } else if (asStrResult === "lenny") {
        nextText = `${command.options.message ?? ""} ( ͡° ͜ʖ ͡°)`.trim();
      } else if (asStrResult === "mock") {
        nextText = spongebob(h.requireValue(command.options.message));
      } else if (asStrResult === "slap") {
        nextText = `*slaps ${h.requireValue(command.options.victim)} around a bit with a large trout*`;
      } else if (asStrResult === "freaky") {
        const said = h.filter(h.map(command.options.message, h.trim), (m) => !h.is_empty(m)) ?? "freaky";
        let out = freaky(said);
        if (this.host.boolean("freaky_ending")) {
          out += this.withRandom(4) === 0 ? " 👅" : " ❤️";
        }
        nextText = out;
      } else if (asStrResult === "morse") {
        const out = morse(h.requireValue(command.options.text));
        if (out.length === 0)
          return {
            failed: {
              message: "Nothing in that has a Morse code",
            },
          };
        nextText = out;
      } else if (asStrResult === "uwuify") {
        const face = this.face();
        nextText = uwuify(h.requireValue(command.options.message), face);
      } else if (asStrResult === "face") {
        const name = command.options.face ?? "happy";
        const face = h.map_or(
          FACES.find((item) => {
            const known = item[0];
            return known === name;
          }),
          "ヽ(´▽`)/",
          (item) => item[1],
        );
        nextText = `${command.options.message ?? ""} ${face}`.trim();
      } else if (asStrResult === "wordcount") {
        const text = h.requireValue(command.options.text);
        nextText = `${h.split_whitespace(text).count()} words, ${h.filter(h.chars(text), (c) => h.is_alphanumeric(c)).count()} letters`;
      } else if (asStrResult === "gettime") {
        nextText = time(appNowMs(), h.clamp(command.options.hours ?? 0, -12, 14));
      } else if (asStrResult === "randomanimal") {
        const host = command.options.animal === "dog" ? "api.thedogapi.com" : "api.thecatapi.com";
        const request = h.http_HttpRequest_get(`https://${host}/v1/images/search`);
        this.asked = appNowMs();
        const answer = this.host.ask("http.fetch", request, `animal:${room}`);
        if (answer != null) {
          this.answeredNow(`animal:${room}`, answer);
        }
        return "none";
      } else {
        const other = asStrResult;
        return {
          failed: {
            message: `Unknown command ${other}`,
          },
        };
      }
      return this.answer(room, nextText);
    } catch (error) {
      return h.propagate(error);
    }
  }

  answeredNow(tag: string, answer: Answer) {
    const stripPrefixResult = h.strip_prefix(tag, "animal:");
    if (stripPrefixResult == null) return;
    const room = stripPrefixResult;
    const bodyTextResult = httpBodyText(answer);
    if (h.failed(bodyTextResult) || bodyTextResult[0] !== 200) return;
    const url = h.as_str(h.ok(h.json(bodyTextResult[1]))?.[0]?.url);
    if (!url) return;
    const reply = this.answer(room, url);
    if (typeof reply === "object" && "notice" in reply) uiLib.notice(reply.notice.text);
  }
}

const plugin = new More();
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

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
