import { register, type Answer, type Batch, type Command, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  as_array as asArray,
  as_str as asString,
  chain,
  clone,
  collect,
  contains,
  eq_ignore_ascii_case as eqIgnoreAsciiCase,
  extended,
  failed as kitFailed,
  filter as filterValue,
  find_map as findMap,
  get as getField,
  has as hasField,
  http_HttpRequest_get as httpGet,
  http_HttpRequest_post as httpPost,
  hydrate,
  insert,
  is_some_and as matchesValue,
  iter as sequence,
  json,
  keys,
  len as lengthOf,
  map as mapValue,
  ok as success,
  otherwise,
  remove,
  replacen,
  starts_with as startsWith,
  strip_prefix as stripPrefix,
  to_string as toString,
  truncate,
} from "../../kit/helpers";
import { formSections } from "../../kit/form";
import { Host, getStored, httpBodyText, post, putStored, settingField, settingRows } from "../../kit/host";
import { DecorateRequest, Decoration, redecorate } from "../../kit/index";
import * as languagesLib from "./languages";
import { url_encode } from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const SECTIONS = [
  ["Service", ["service", "deepl_key", "kagi_session", "backup"]],
  ["Received messages", ["show", "original", "hover_button"]],
  ["Your messages", ["button", "send_original", "spoiler_original", "exceptions", "prefixes"]],
];
export const LANGUAGE_KEYS: [string, string, string, boolean][] = [
  ["from", "Language incoming messages are translated from", "", true],
  ["to", "Language incoming messages are translated to", "", false],
  ["draft_from", "Language your messages are translated from", "", true],
  ["draft_to", "Language your messages are translated to", "", false],
];
export const SHOWN = 64;
export const DETECT = "Detect language";
export function languageOptions(auto: boolean, find: string, current: string) {
  const nextFind = find.trim().toLowerCase();
  const all = chain(sequence(auto ? ["auto", DETECT] : undefined), sequence(languagesLib.LANGUAGES));
  const shown = collect(
    mapValue(
      filterValue(all, (item) => {
        const [code, name] = item;
        return (
          nextFind.length === 0 || contains(name.toLowerCase(), nextFind) || code.toLowerCase() === nextFind
        );
      }),
      (item) => {
        const [code, name] = item;
        return [code, name];
      },
    ),
  );
  if (
    current.length !== 0 &&
    !shown.some((item) => {
      const code = item[0];
      return eqIgnoreAsciiCase(code, current);
    })
  ) {
    const name = current === "auto" ? DETECT : languagesLib.name(current);
    insert(shown, 0, [current, name]);
  }
  truncate(shown, SHOWN);
  return shown;
}

/** The code of a dropdown's chosen name. */
export function languageCode(auto: boolean, name: string) {
  if (auto && name === DETECT) return "auto";
  return mapValue(
    languagesLib.LANGUAGES.find((item) => {
      const known = item[1];
      return known === name;
    }),
    (item) => item[0],
  );
}
export const KEPT = 500;

/** Google's request for `text`. */
export function google(text: string, from: string, to: string) {
  return httpGet(
    `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${url_encode(from)}&tl=${url_encode(to)}&dt=t&dj=1&source=input&q=${url_encode(text)}`,
  );
}

/** DeepL's request for `text`; a key ending in `:fx` is the free API's. */
export function deepl(text: string, from: string, to: string, key: string) {
  return deeplAt(text, from, to, key, key.trim().endsWith(":fx") ? "api-free.deepl.com" : "api.deepl.com");
}

/** DeepL's request at `host`: Pro's api.deepl.com or Free's api-free.deepl.com. */
export function deeplAt(text: string, from: string, to: string, key: string, host: string) {
  let body = `text=${url_encode(text)}&target_lang=${url_encode(to.toUpperCase())}`;
  if (from !== "auto" && from.length !== 0) {
    body += `&source_lang=${url_encode(from.toUpperCase())}`;
  }
  return httpPost(`https://${host}/v2/translate`)
    .withHeader("Authorization", `DeepL-Auth-Key ${key.trim()}`)
    .withHeader("Content-Type", "application/x-www-form-urlencoded")
    .withBody(body);
}

/** Kagi Translate's request, with the person's session token as Vencord sends it. */
export function kagi(text: string, from: string, to: string, session: string) {
  const nextFrom = from.length === 0 ? "auto" : from;
  return httpPost("https://translate.kagi.com/api/translate")
    .withHeader("Content-Type", "application/json")
    .withHeader("Cookie", `kagi_session=${session.trim()}`)
    .withBody(
      toString({
        text,
        from: nextFrom,
        to,
        model: "standard",
      }),
    );
}
export function protect(text: string, prefixes: string[]) {
  const excepts: string[] = [];
  if (prefixes.length === 0) return [text, excepts];
  const words = text.split(" ").map((word) => {
    if (prefixes.some((prefix) => word.length !== 0 && word.startsWith(prefix))) {
      excepts.push(word);
      return `{{${excepts.length - 1}}}`;
    }
    return word;
  });
  return [words.join(" "), excepts];
}

/** The excepted words back in a translation, each without its prefix. */
export function restore(text: string, excepts: string[], prefixes: string[]) {
  let out = text;
  for (const [n, word] of excepts.entries()) {
    const bare = findMap(sequence(prefixes), (prefix) => stripPrefix(word, prefix)) ?? word;
    const mark = `{{${n}}}`;
    const found = [mark, `{{ ${n} }}`, `｛｛${n}｝｝`].find((m) => out.includes(m));
    if (found != null) {
      out = replacen(out, found, bare, 1);
    } else {
      out += " ";
      out += bare;
    }
  }
  return out;
}

/** A translation of your message with the original under it, as BetterDiscord's Translator sends it: an italic quote, or a spoiler. */
export function withOriginal(translation: string, original: string, spoiler: boolean) {
  if (spoiler) return `${translation}\n\n||${original}||`;
  const quoted = `\n\n> *${original.split("\n").join("*\n> *")}*`;
  return `${translation}${quoted.replace(/(> )\*\*(?=\n)/g, "$1")}`;
}

/** `draft` with a language prefix ($fr) taken off, and that language. */
export function languagePrefix(draft: string, prefixes: [string, string][]) {
  const trimmed = draft.trim();
  return mapValue(
    prefixes
      .filter((item) => {
        const [prefix, language] = item;
        return prefix.length !== 0 && language.length !== 0;
      })
      .find((item) => {
        const prefix = item[0];
        return trimmed.startsWith(prefix);
      }),
    (item) => {
      const [prefix, language] = item;
      return [trimmed.slice(prefix.length, undefined).trim(), language];
    },
  );
}

/** The translation and the language it was from, out of any service's answer. */
export function readAnswer(body: string) {
  const value = success(json(body));
  if (value == null) return;
  {
    const text = asString(value?.translation);
    if (text != null) {
      const from =
        asString(value?.detected_language?.iso) ?? asString(value?.detected_language?.label) ?? "?";
      return [text, from];
    }
  }
  const sentences = asArray(value?.sentences);
  if (sentences != null) {
    const text = sentences
      .map((s) => asString(s?.trans))
      .filter((item) => item != null)
      .join("");
    return [text, asString(value?.src) ?? "?"];
  }
  const first = value?.translations[0];
  const text = asString(first?.text);
  if (text == null) return;
  return [text, (asString(first?.detected_source_language) ?? "?").toLowerCase()];
}
const currentHost = new Host();
let currentRoom = "";
/** The settings page's language search. */
let search = "";
/** What each request asked to translate, by its tag. */
const sources: Record<string, any> = Object.create(null);
/** The open conversation: the last one selected (a plugin that starts with one open hears of it first, with `start: true`). */
function openRoom() {
  return currentRoom;
}
/** The exception prefixes (words starting with them aren't translated). */
function exceptions() {
  return settingRows(currentHost, "exceptions")
    .map((row) => settingField(row, "prefix"))
    .filter((prefix) => prefix.length !== 0);
}
function getRequest(text: string, to: string, purpose: any) {
  const from = purpose?.variant === "Draft" ? currentHost.string("draft_from") : currentHost.string("from");
  const [sent, excepts] = protect(text, exceptions());
  const asked = Object.assign(new Asked(), {
    original: text,
    sent,
    excepts,
    from,
    to: languagesLib.code(to),
    service: currentHost.string("service"),
  });
  send(asked, purpose);
}
/** Sends `asked` to its service; `false` when that service can't be asked. */
function send(asked: Asked, purpose: any) {
  if (asked.original.trim().length === 0) return false;
  const from = languagesLib.code(asked.from);
  let request;
  const textValue = asked.service;
  if (textValue === "deepl" || textValue === "deepl_pro") {
    const key = currentHost.string("deepl_key");
    if (key.trim().length === 0) {
      uiLib.toast("Add your DeepL API key in the plugin's settings to translate");
      return false;
    }
    if (asked.service === "deepl_pro") {
      request = deeplAt(asked.sent, from, asked.to, key, "api.deepl.com");
    } else {
      request = deepl(asked.sent, from, asked.to, key);
    }
  } else if (textValue === "kagi") {
    const session = currentHost.string("kagi_session");
    if (session.trim().length === 0) {
      uiLib.toast("Add your Kagi session token in the plugin's settings to translate");
      return false;
    }
    request = kagi(asked.sent, from, asked.to, session);
  } else {
    request = google(asked.sent, from, asked.to);
  }
  const tag = Purpose.tag(purpose);
  if (!tag) return false;
  sources[tag] = asked;
  ask("http.fetch", request, tag);
  return true;
}
/** After a failed translation: the backup service, once. `true` when it was asked. */
function tryBackup(tag: string, purpose: any) {
  const backup = currentHost.string("backup");
  const copy = clone(getField(sources, tag));
  if (copy == null) return false;
  if (backup.length === 0 || backup === "none" || backup === copy.service) return false;
  copy.service = backup;
  return send(copy, clone(purpose));
}
function translated(purpose: any, text: string, from: string) {
  const asked = clone(getField(sources, Purpose.tag(purpose))) ?? "";
  const nextText = restore(text, asked.excepts, exceptions());
  if (purpose?.variant === "Draft") {
    const room = purpose.data;
    const body = currentHost.boolean("send_original")
      ? withOriginal(nextText, asked.original, currentHost.boolean("spoiler_original"))
      : nextText;
    post("composer.set_draft", {
      room,
      body,
    });
  } else if (purpose?.variant === "Message") {
    const id = purpose.data;
    const kept = getStored(currentHost, "kept") ?? Object.create(null);
    insert(kept, clone(id), [nextText, from]);
    while (lengthOf(kept) > KEPT) {
      const first = keys(kept).next();
      if (first != null) {
        remove(kept, first);
      }
    }
    putStored(currentHost, "kept", kept);
    redecorate();
    if (currentHost.string("show") !== "line") {
      dialog(nextText, from, asked.to, asked.original);
    }
  } else if (purpose === "Text") {
    dialog(nextText, from, asked.to, asked.original);
  }
}
/** `to` is the language that was asked for (a command's `to` can differ from the setting). */
function dialog(text: string, from: string, to: string, original: string) {
  const rows = [
    uiLib.row([uiLib.title("Translation")]),
    uiLib.row([uiLib.muted(`Translated from ${languagesLib.name(from)} into ${languagesLib.name(to)}`)]),
    uiLib.card([uiLib.text(text)]),
  ];
  if (currentHost.boolean("original") && original.length !== 0) {
    rows.push(...uiLib.group("Original", [uiLib.row([uiLib.muted(original)])]));
  }
  uiLib.dialog(uiLib.tree(rows));
}
/** The settings page: the manifest form in sections, with the Languages section's searchable dropdowns after Service. */
function page() {
  let rows = formSections(SECTIONS.slice(0, 1));
  const languages = [uiLib.row([uiLib.input("lang.find", "Search languages", search)])];
  for (const item of LANGUAGE_KEYS) {
    const key = item[0];
    const label = item[1];
    const description = item[2];
    const auto = item[3];
    const current = currentHost.string(key);
    const options = languageOptions(auto, search, current);
    const names = options.map((nextItem) => {
      const name = nextItem[1];
      return asString(name);
    });
    const chosen =
      mapValue(
        options.find((nextItem) => {
          const code = nextItem[0];
          return eqIgnoreAsciiCase(code, current);
        }),
        (nextItem) => {
          const name = nextItem[1];
          return asString(name);
        },
      ) ?? "";
    languages.push(
      uiLib.row([uiLib.setting(label, description, uiLib.dropdown(`lang.${key}`, "", names, chosen))]),
    );
  }
  rows = extended(rows, uiLib.group("Languages", languages));
  rows = extended(rows, formSections(SECTIONS.slice(1)));
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}
/** A widget of the settings page was used. */
function pageInput(id: string, value: string) {
  if (id === "lang.find") {
    search = value;
  } else {
    const option = LANGUAGE_KEYS.find(([key]) => id === `lang.${key}`);
    if (option) {
      const [key, , , auto] = option;
      const code = languageCode(auto, value);
      if (code == null) return;
      currentHost.set(key, code);
      draw();
    } else if (id !== "#opened") return;
  }
  page();
}
function draw() {
  if (currentHost.boolean("button")) {
    const to = languagesLib.name(currentHost.string("draft_to"));
    uiLib.set_slot(
      "composer",
      uiLib.tree([uiLib.row([uiLib.icon_button("draft", "translate", `Translate my draft into ${to}`)])]),
    );
  } else {
    uiLib.clear_slot("composer");
  }
  if (currentHost.boolean("hover_button")) {
    uiLib.set_slot(
      "message.actions",
      uiLib.tree([uiLib.row([uiLib.icon_button("translate", "translate", "Translate")])]),
    );
  } else {
    uiLib.clear_slot("message.actions");
  }
}
function decorate(request: DecorateRequest) {
  if (currentHost.string("show") === "dialog") return;
  const kept = getStored(currentHost, "kept") ?? Object.create(null);
  const entry = getField(kept, request.message);
  if (entry == null) return;
  const [text, from] = entry;
  return Decoration.annotation(`${text} (translated from ${languagesLib.name(from)})`, "muted").intoAnswer();
}
function ask(method: string, payload: Json | object, tag: string) {
  const answer = currentHost.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}
function handleReply(tag: string, answer: Answer) {
  const id = tag.startsWith("get:") ? tag.slice("get:".length) : undefined;
  if (id != null) {
    const body = hasField(answer, "ok") ? asString(getField(answer.ok, "body")) : undefined;
    if (body?.trim()) {
      const to = currentHost.string("to");
      getRequest(body, to, {
        variant: "Message",
        data: id,
      });
    } else {
      uiLib.toast("Couldn't translate: the message isn't on screen any more");
    }
    return;
  }
  const room = tag.startsWith("draftget:") ? tag.slice("draftget:".length) : undefined;
  if (room != null) {
    if (hasField(answer, "ok") && typeof answer.ok === "string") {
      const draft = answer.ok;
      const prefixes: [string, string][] = settingRows(currentHost, "prefixes").map((row) => [
        settingField(row, "prefix"),
        settingField(row, "language"),
      ]);
      const [nextDraft, to] = otherwise(languagePrefix(draft, prefixes), () => [
        draft,
        currentHost.string("draft_to"),
      ]);
      getRequest(nextDraft, to, {
        variant: "Draft",
        data: room,
      });
    }
    return;
  }
  const parsed = Purpose.read(tag);
  if (parsed == null) return;
  let failed;
  const response = httpBodyText(answer);
  if (!kitFailed(response) && response[0] === 200) {
    const body = response[1];
    const readAnswerResult = readAnswer(body);
    if (readAnswerResult != null) {
      const [text, from] = readAnswerResult;
      translated(parsed, text, from);
      return;
    }
    failed = "the service's answer couldn't be read";
  } else if (
    !kitFailed(response) &&
    response[0] === 401 &&
    matchesValue(getField(sources, tag), (asked) => asked.service === "kagi")
  ) {
    failed = "invalid or expired Kagi session token";
  } else if (
    !kitFailed(response) &&
    response[0] === 403 &&
    matchesValue(getField(sources, tag), (asked) => startsWith(asked.service, "deepl"))
  ) {
    failed = "invalid DeepL API key or version";
  } else if (!kitFailed(response)) {
    const status = response[0];
    failed = `the service answered ${status}`;
  } else if (kitFailed(response)) {
    const why = response.failure;
    failed = String(why);
  }
  const backup = currentHost.string("backup");
  const first = matchesValue(getField(sources, tag), (asked) => asked.service !== backup);
  if (first && tryBackup(tag, parsed)) return;
  uiLib.toast(`Couldn't translate: ${failed}`);
}
function handleResults(ctx: Batch) {
  const answers = currentHost.absorb(ctx);
  if (answers.touched()) {
    draw();
    page();
  }
  for (const [tag, answer] of answers.replies) {
    handleReply(tag, answer);
  }
}
function handleEvent(event: Event) {
  if (event?.kind === "room_selected") {
    currentRoom = event.room ?? "";
  }
}
export class Asked {
  /** The text as written (after a language prefix came off). */
  original = "";
  sent = "";
  excepts: string[] = [];
  from = "";
  to = "";
  service = "";
}
export class Purpose {
  static tag(kind: any) {
    if (kind?.variant === "Message") {
      const id = kind.data;
      return `message:${id}`;
    }
    if (kind?.variant === "Draft") {
      const room = kind.data;
      return `draft:${room}`;
    }
    if (kind === "Text") return "text";
  }
  static read(tag: string) {
    const id = tag.startsWith("message:") ? tag.slice("message:".length) : undefined;
    if (id != null)
      return {
        variant: "Message",
        data: id,
      };
    const room = tag.startsWith("draft:") ? tag.slice("draft:".length) : undefined;
    if (room != null)
      return {
        variant: "Draft",
        data: room,
      };
    return tag === "text" ? "Text" : undefined;
  }
}
register({
  decorate(request) {
    return decorate(hydrate(new DecorateRequest(), request));
  },
  activate() {
    currentHost.load(manifest);
    page();
    draw();
  },
  command(command: Command) {
    const text = command.options.text;
    if (typeof text !== "string") return "none";
    const to = otherwise(command.options.to, () => currentHost.string("to"));
    getRequest(text, to, "Text");
    return "none";
  },
  input(input: Input) {
    if (input.kind === "menu" && input.action === "translate") {
      const target = input.target;
      const id = (target.startsWith("e:") ? target.slice("e:".length) : undefined) ?? target;
      const room = openRoom();
      ask(
        "messages.get",
        {
          room,
          message: id,
        },
        `get:${id}`,
      );
    } else if (input.kind === "widget" && input.slot === "message.actions" && input.id === "translate") {
      const subject = input.subject;
      const nextId = (subject.startsWith("e:") ? subject.slice("e:".length) : undefined) ?? subject;
      const room = openRoom();
      ask(
        "messages.get",
        {
          room,
          message: nextId,
        },
        `get:${nextId}`,
      );
    } else if (input.kind === "widget" && input.slot === "composer" && input.id === "draft") {
      const subject = input.subject;
      ask(
        "composer.get_draft",
        {
          room: subject,
        },
        `draftget:${subject}`,
      );
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      pageInput(id, value);
    } else if (input.kind === "keybind" && input.action === "draft") {
      const room = openRoom();
      ask(
        "composer.get_draft",
        {
          room,
        },
        `draftget:${room}`,
      );
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
