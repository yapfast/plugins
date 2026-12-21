import { register, type Answer, type Batch, type Command, type Hook, post } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_str as asString,
  clamp,
  failed,
  format,
  from_u32 as fromU32,
  http_HttpRequest_get as httpGet,
  integer,
  is_alphabetic as isAlphabetic,
  is_alphanumeric as isAlphanumeric,
  is_some_and as matchesValue,
  is_uppercase as isUppercase,
  json,
  map as mapOptional,
  ok as success,
  rem_euclid as modulo,
  strip_prefix as stripPrefix,
  trim,
} from "../../kit/helpers";
import { Host, appNowMs, httpBodyText, settingField, settingRows } from "../../kit/host";
import * as ui from "../../kit/ui";

/** Mixed-case "spongebob" text. */
export function spongebob(text: string) {
  let upper = false;
  return [...text]
    .map((c) => {
      if (isAlphabetic(c)) {
        upper = !upper;
        if (upper) return c.toLowerCase()[0] ?? c;
        return c.toUpperCase()[0] ?? c;
      } else {
        return c;
      }
    })
    .join("");
}

/** Letters in the flowing bold script of Unicode's mathematical letters. */
export function freaky(text: string) {
  return [...text]
    .map((c) => {
      if (c >= "a" && c <= "z") return fromU32(0x1d4ea + (integer(c) - integer("a"))) ?? c;
      if (c >= "A" && c <= "Z") return fromU32(0x1d4d0 + (integer(c) - integer("A"))) ?? c;
      return c;
    })
    .join("");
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
  if (/^[. /-]+$/.test(text) && /[.-]/.test(text)) {
    return text
      .split("/")
      .map((word) =>
        word
          .split(/\s+/)
          .filter(Boolean)
          .map((code) => MORSE.find(([, value]) => value === code)?.[0] ?? "?")
          .join(""),
      )
      .join(" ")
      .trim();
  }
  return text
    .split(/\s+/)
    .map((word) =>
      [...word]
        .map((char) => MORSE.find(([letter]) => letter === char.toLowerCase())?.[1])
        .filter(Boolean)
        .join(" "),
    )
    .filter(Boolean)
    .join(" / ");
}

/** Text said the uwu way: r and l as w, n before a vowel as ny, links and mentions left alone, and a face at the end. */
export function uwuify(text: string, face: string) {
  const words = text.split(" ").map((word) => {
    if (word.startsWith("http") || word.startsWith("<") || word.startsWith(":") || word.startsWith("@"))
      return word;
    const chars = [...word];
    let out = "";
    for (const [at, c] of chars.entries()) {
      if (c === "r" || c === "l") {
        out += "w";
      } else if (c === "R" || c === "L") {
        out += "W";
      } else if ((c === "n" || c === "N") && matchesValue(chars[at + 1], (next) => "aeoAEO".includes(next))) {
        out += c;
        out += isUppercase(c) ? "Y" : "y";
      } else {
        out += c;
      }
    }
    return out;
  });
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
  return list
    .split(",")
    .map((part) => part.trim())
    .filter((part) => (part?.length ?? 0) > 0);
}

/** `HH:MM UTC±h` for a Unix time in milliseconds. */
export function time(ms: number, offset: number) {
  const secs = Math.trunc(ms / 1000) + offset * 3600;
  const day = modulo(secs, 86_400);
  const zone = offset === 0 ? "UTC" : `UTC${format(offset, "+")}`;
  return `${format(Math.trunc(day / 3600), "02")}:${format(Math.trunc((day % 3600) / 60), "02")}:${format(day % 60, "02")} ${zone}`;
}

const currentHost = new Host();
let state = 0;

/** When the last picture was asked for: a send more than five seconds after the command no longer counts as the person's, so it is shown. */
let asked = 0;

/** One of the faces an uwu line ends with. */
function getFace() {
  const ENDINGS = ["uwu", "owo", ":3", "(>⩊<)", "x3", "rawr"];
  return ENDINGS[Math.trunc(withRandom(integer(ENDINGS.length)))];
}

function withRandom(below: number) {
  if (state === 0) {
    state = appNowMs() | 1;
  }
  state ^= state << 13;
  state ^= state >> 7;
  state ^= state << 17;
  return (state >>> 0) % Math.max(below, 1);
}

function getAnswer(room: string, text: string) {
  if (currentHost.boolean("send") && room.length !== 0) {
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

function handleResults(ctx: Batch) {
  for (const [tag, answer] of currentHost.absorb(ctx).replies) {
    const room = stripPrefix(tag, "animal:");
    if (room == null) continue;
    let found;
    const response = httpBodyText(answer);
    if (!failed(response) && response[0] === 200) {
      const body = response[1];
      found = andThen(success(json(body)), (v) => asString(v[0]?.url));
    } else {
      found = undefined;
    }
    const entry = found;
    if (entry != null && Math.max(0, appNowMs() - asked) > 4_500) {
      const url = entry;
      ui.notice(`The picture came too late to send for you; here it is to paste: ${url}`);
    } else if (entry != null) {
      const url = entry;
      const reply = getAnswer(room, url);
      if (reply !== "none" && "notice" in reply) {
        const text = reply.notice.text;
        ui.notice(text);
      }
    } else {
      ui.toast("Couldn't get a picture: the service didn't answer");
    }
  }
}

function answeredNow(tag: string, answer: Answer) {
  const room = stripPrefix(tag, "animal:");
  if (room == null) return;
  const response = httpBodyText(answer);
  if (failed(response) || response[0] !== 200) return;
  const url = asString(success(json(response[1]))?.[0]?.url);
  if (!url) return;
  const reply = getAnswer(room, url);
  if (typeof reply === "object" && "notice" in reply) ui.notice(reply.notice.text);
}

register({
  activate() {
    currentHost.load(manifest);
    currentHost.read_all();
  },
  hook(hook: Hook) {
    if (hook.hook !== "message_pre_send" || !currentHost.boolean("uwu_every")) return "unchanged";
    const { draft } = hook.subject;
    if (draft.body.trim().length === 0 || draft.body.includes("```")) return "unchanged";
    const face = getFace();
    return {
      changed: {
        draft: {
          ...draft,
          body: uwuify(draft.body, face),
        },
      },
    };
  },
  command(command: Command) {
    const room = command.room ?? "";
    let nextText;
    const { name, options: args } = command;
    const { text, message, victim, choices: input, question } = args;
    if (name === "choose") {
      if (typeof input !== "string") return "none";
      const choices = options(input);
      if (choices.length < 2)
        return {
          failed: {
            message: "Give at least two options, separated by commas",
          },
        };
      const pick = Math.trunc(withRandom(integer(choices.length)));
      nextText = `I choose: ${choices[pick]}`;
    } else if (name === "rolldice") {
      const sides = Math.trunc(clamp(Number(args.sides ?? 6), 2, 1_000_000));
      const count = Math.min(Math.trunc(Math.max(Number(args.count ?? 1), 1)), 400);
      const rolls = Array.from(
        {
          length: count,
        },
        () => withRandom(sides) + 1,
      );
      if (count === 1) {
        nextText = `🎲 Rolled a d${sides}: ${rolls[0]}`;
      } else {
        nextText = `🎲 Rolled ${count}d${sides}: ${rolls.join(", ")} (total ${rolls.reduce((total, value) => total + value, 0)})`;
      }
    } else if (name === "flipcoin") {
      nextText = withRandom(2) === 0 ? "🪙 Heads" : "🪙 Tails";
    } else if (name === "ask") {
      if (typeof question !== "string") return "none";
      const answers = settingRows(currentHost, "ball")
        .map((row) => settingField(row, "answer").trim())
        .filter((a) => a.length !== 0);
      if (answers.length === 0)
        return {
          failed: {
            message: "There are no answers in the settings",
          },
        };
      const pick = Math.trunc(withRandom(integer(answers.length)));
      nextText = `🎱 ${question}\n${answers[pick]}`;
    } else if (name === "randomnumber") {
      const [a, b] = [Number(args.min ?? 0), Number(args.max ?? 100)] as const;
      const [low, high] = [Math.min(a, b), Math.max(a, b)] as const;
      const span = Math.trunc(high - low + 1);
      nextText = `🔢 ${low + Math.trunc(withRandom(span))}`;
    } else if (name === "transform") {
      if (typeof text !== "string") return "none";
      let one;
      const entry = args.how ?? "same";
      if (entry === "lowercase") {
        one = text.toLowerCase();
      } else if (entry === "uppercase") {
        one = text.toUpperCase();
      } else if (entry === "reverse") {
        one = [...text].slice().reverse().join("");
      } else if (entry === "spongebob") {
        one = spongebob(text);
      } else {
        one = text;
      }
      const times = Math.min(Math.trunc(Math.max(Number(args.repeat ?? 1), 1)), 2000);
      let out = Array.from(
        {
          length: times,
        },
        () => asString(one),
      ).join(" ");
      if ([...out].length > 1900) {
        out = [...out].slice(0, 1900).join("");
      }
      nextText = out;
    } else if (name === "ping") {
      return {
        notice: {
          text: "Pong!",
        },
      };
    } else if (name === "echo") {
      return {
        notice: {
          text: typeof message === "string" ? message : "",
        },
      };
    } else if (name === "lenny") {
      nextText = `${args.message ?? ""} ( ͡° ͜ʖ ͡°)`.trim();
    } else if (name === "mock") {
      if (typeof message !== "string") return "none";
      nextText = spongebob(message);
    } else if (name === "slap") {
      if (typeof victim !== "string") return "none";
      nextText = `*slaps ${victim} around a bit with a large trout*`;
    } else if (name === "freaky") {
      const said = (mapOptional(args.message, trim) || undefined) ?? "freaky";
      let out = freaky(said);
      if (currentHost.boolean("freaky_ending")) {
        out += withRandom(4) === 0 ? " 👅" : " ❤️";
      }
      nextText = out;
    } else if (name === "morse") {
      if (typeof text !== "string") return "none";
      const out = morse(text);
      if (out.length === 0)
        return {
          failed: {
            message: "Nothing in that has a Morse code",
          },
        };
      nextText = out;
    } else if (name === "uwuify") {
      const face = getFace();
      if (typeof message !== "string") return "none";
      nextText = uwuify(message, face);
    } else if (name === "face") {
      const faceName = args.face ?? "happy";
      const face = FACES.find(([key]) => key === faceName)?.[1] ?? "ヽ(´▽`)/";
      nextText = `${args.message ?? ""} ${face}`.trim();
    } else if (name === "wordcount") {
      if (typeof text !== "string") return "none";
      nextText = `${text.split(/\s+/u).filter(Boolean).length} words, ${[...text].filter((c) => isAlphanumeric(c)).length} letters`;
    } else if (name === "gettime") {
      nextText = time(appNowMs(), clamp(args.hours ?? 0, -12, 14));
    } else if (name === "randomanimal") {
      const host = args.animal === "dog" ? "api.thedogapi.com" : "api.thecatapi.com";
      const request = httpGet(`https://${host}/v1/images/search`);
      asked = appNowMs();
      const answer = currentHost.ask("http.fetch", request, `animal:${room}`);
      if (answer != null) {
        answeredNow(`animal:${room}`, answer);
      }
      return "none";
    } else {
      const other = name;
      return {
        failed: {
          message: `Unknown command ${other}`,
        },
      };
    }
    return getAnswer(room, nextText);
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
