import { register, type Answer, type Batch, type Command, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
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
  const all = h.chain(h.iter(auto ? ["auto", DETECT] : undefined), h.iter(languagesLib.LANGUAGES));
  const shown = h.collect(
    h.map(
      h.filter(all, (item) => {
        const [code, name] = item;
        return (
          nextFind.length === 0 ||
          h.contains(name.toLowerCase(), nextFind) ||
          h.equal(code.toLowerCase(), nextFind)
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
      return h.eq_ignore_ascii_case(code, current);
    })
  ) {
    const name = current === "auto" ? DETECT : languagesLib.name(current);
    h.insert(shown, 0, [current, name]);
  }
  h.truncate(shown, SHOWN);
  return shown;
}

/** The code of a dropdown's chosen name. */
export function languageCode(auto: boolean, name: string) {
  if (auto && name === DETECT) return "auto";
  return h.map(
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
  return h.http_HttpRequest_get(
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
  return h
    .http_HttpRequest_post(`https://${host}/v2/translate`)
    .withHeader("Authorization", `DeepL-Auth-Key ${key.trim()}`)
    .withHeader("Content-Type", "application/x-www-form-urlencoded")
    .withBody(body);
}

/** Kagi Translate's request, with the person's session token as Vencord sends it. */
export function kagi(text: string, from: string, to: string, session: string) {
  const nextFrom = from.length === 0 ? "auto" : from;
  return h
    .http_HttpRequest_post("https://translate.kagi.com/api/translate")
    .withHeader("Content-Type", "application/json")
    .withHeader("Cookie", `kagi_session=${session.trim()}`)
    .withBody(
      h.to_string({
        text,
        from: nextFrom,
        to,
        model: "standard",
      }),
    );
}

export function protect(text: string, prefixes: string[]) {
  let excepts: string[] = [];
  if (prefixes.length === 0) return [text, excepts];
  const words = h.collect(
    h.map(h.split(text, " "), (word) => {
      if (prefixes.some((prefix) => !h.is_empty(word) && h.starts_with(word, prefix))) {
        excepts = h.append(excepts, word);
        return `{{${excepts.length - 1}}}`;
      } else {
        return word;
      }
    }),
  );
  return [words.join(" "), excepts];
}

/** The excepted words back in a translation, each without its prefix. */
export function restore(text: string, excepts: string[], prefixes: string[]) {
  let out = text;
  for (const item of h.items(h.enumerate(h.iter(excepts)))) {
    const [n, word] = item;
    const bare = h.find_map(h.iter(prefixes), (prefix) => h.strip_prefix(word, prefix)) ?? word;
    const mark = `{{${n}}}`;
    const found = [mark, `{{ ${n} }}`, `｛｛${n}｝｝`].find((m) => h.contains(out, h.as_str(m)));
    if (found != null) {
      out = h.replacen(out, found, bare, 1);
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
  const quoted = `\n\n> *${h.collect(h.split(original, "\n")).join("*\n> *")}*`;
  return `${translation}${quoted.replace(/(> )\*\*(?=\n)/g, "$1")}`;
}

/** `draft` with a language prefix ($fr) taken off, and that language. */
export function languagePrefix(draft: string, prefixes: [string, string][]) {
  const trimmed = draft.trim();
  return h.map(
    h.find(
      h.filter(h.iter(prefixes), (item) => {
        const [prefix, language] = item;
        return prefix.length !== 0 && language.length !== 0;
      }),
      (item) => {
        const prefix = item[0];
        return h.starts_with(trimmed, prefix);
      },
    ),
    (item) => {
      const [prefix, language] = item;
      return [trimmed.slice(h.len(prefix), undefined).trim(), h.clone(language)];
    },
  );
}

/** The translation and the language it was from, out of any service's answer. */
export function readAnswer(body: string) {
  try {
    const value = h.requireValue(h.ok(h.json(body)));
    {
      const text = h.as_str(value?.translation);
      if (text != null) {
        const from =
          h.as_str(value?.detected_language?.iso) ?? h.as_str(value?.detected_language?.label) ?? "?";
        return [text, from];
      }
    }
    const asArrayResult = h.as_array(value?.sentences);
    if (asArrayResult != null) {
      const sentences = asArrayResult;
      const text = h.joinText(h.filter_map(h.iter(sentences), (s) => h.as_str(s?.trans)));
      return [text, h.as_str(value?.src) ?? "?"];
    }
    const first = value?.translations[0];
    return [
      h.requireValue(h.as_str(first?.text)),
      (h.as_str(first?.detected_source_language) ?? "?").toLowerCase(),
    ];
  } catch (error) {
    return h.propagate(error);
  }
}

export class Translate {
  host = new Host();
  room = "";

  /** The settings page's language search. */
  find = "";

  /** What each request asked to translate, by its tag. */
  sources: Record<string, any> = Object.create(null);

  /** The open conversation: the last one selected (a plugin that starts with one open hears of it first, with `start: true`). */
  openRoom() {
    return this.room;
  }

  /** The exception prefixes (words starting with them aren't translated). */
  exceptions() {
    return h.collect(
      h.filter(
        h.map(h.iter(settingRows(this.host, "exceptions")), (row) => settingField(row, "prefix")),
        (prefix) => prefix.length !== 0,
      ),
    );
  }

  request(text: string, to: string, purpose: any) {
    const from = purpose?.variant === "Draft" ? this.host.string("draft_from") : this.host.string("from");
    const protectResult = protect(text, this.exceptions());
    const [sent, excepts] = protectResult;
    const asked = Object.assign(new Asked(), {
      original: text,
      sent,
      excepts,
      from,
      to: languagesLib.code(to),
      service: this.host.string("service"),
    });
    this.send(asked, purpose);
  }

  /** Sends `asked` to its service; `false` when that service can't be asked. */
  send(asked: Asked, purpose: any) {
    if (asked.original.trim().length === 0) return false;
    const from = languagesLib.code(asked.from);
    let request;
    const asStrResult = asked.service;
    if (asStrResult === "deepl" || asStrResult === "deepl_pro") {
      const key = this.host.string("deepl_key");
      if (key.trim().length === 0) {
        uiLib.toast("Add your DeepL API key in the plugin's settings to translate");
        return false;
      }
      if (asked.service === "deepl_pro") {
        request = deeplAt(asked.sent, from, asked.to, key, "api.deepl.com");
      } else {
        request = deepl(asked.sent, from, asked.to, key);
      }
    } else if (asStrResult === "kagi") {
      const session = this.host.string("kagi_session");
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
    h.insert(this.sources, tag, asked);
    this.ask("http.fetch", request, tag);
    return true;
  }

  /** After a failed translation: the backup service, once. `true` when it was asked. */
  tryBackup(tag: string, purpose: any) {
    const backup = this.host.string("backup");
    const cloneResult = h.clone(h.get(this.sources, tag));
    if (cloneResult == null) return false;
    const again = cloneResult;
    if (backup.length === 0 || backup === "none" || backup === again.service) return false;
    again.service = backup;
    return this.send(again, h.clone(purpose));
  }

  translated(purpose: any, text: string, from: string) {
    const asked = h.clone(h.get(this.sources, Purpose.tag(purpose))) ?? "";
    const nextText = restore(text, asked.excepts, this.exceptions());
    if (purpose?.variant === "Draft") {
      const room = purpose.data;
      const body = this.host.boolean("send_original")
        ? withOriginal(nextText, asked.original, this.host.boolean("spoiler_original"))
        : nextText;
      post("composer.set_draft", {
        room,
        body,
      });
    } else if (purpose?.variant === "Message") {
      const id = purpose.data;
      const kept = getStored(this.host, "kept") ?? Object.create(null);
      h.insert(kept, h.clone(id), [nextText, from]);
      while (h.len(kept) > KEPT) {
        const first = h.keys(kept).next();
        if (first != null) {
          h.remove(kept, first);
        }
      }
      putStored(this.host, "kept", kept);
      redecorate();
      if (this.host.string("show") !== "line") {
        this.dialog(nextText, from, asked.to, asked.original);
      }
    } else if (purpose === "Text") {
      this.dialog(nextText, from, asked.to, asked.original);
    }
  }

  /** `to` is the language that was asked for (a command's `to` can differ from the setting). */
  dialog(text: string, from: string, to: string, original: string) {
    let rows = [
      uiLib.row([uiLib.title("Translation")]),
      uiLib.row([uiLib.muted(`Translated from ${languagesLib.name(from)} into ${languagesLib.name(to)}`)]),
      uiLib.card([uiLib.text(text)]),
    ];
    if (this.host.boolean("original") && original.length !== 0) {
      rows = h.extended(rows, uiLib.group("Original", [uiLib.row([uiLib.muted(original)])]));
    }
    uiLib.dialog(uiLib.tree(rows));
  }

  /** The settings page: the manifest form in sections, with the Languages section's searchable dropdowns after Service. */
  page() {
    let rows = formSections(SECTIONS.slice(0, 1));
    let languages = [uiLib.row([uiLib.input("lang.find", "Search languages", this.find)])];
    for (const item of h.items(LANGUAGE_KEYS)) {
      const key = item[0];
      const label = item[1];
      const description = item[2];
      const auto = item[3];
      const current = this.host.string(key);
      const options = languageOptions(auto, this.find, current);
      const names = options.map((nextItem) => {
        const name = nextItem[1];
        return h.as_str(name);
      });
      const chosen =
        h.map(
          options.find((nextItem) => {
            const code = nextItem[0];
            return h.eq_ignore_ascii_case(code, current);
          }),
          (nextItem) => {
            const name = nextItem[1];
            return h.as_str(name);
          },
        ) ?? "";
      languages = h.append(
        languages,
        uiLib.row([uiLib.setting(label, description, uiLib.dropdown(`lang.${key}`, "", names, chosen))]),
      );
    }
    rows = h.extended(rows, uiLib.group("Languages", languages));
    rows = h.extended(rows, formSections(SECTIONS.slice(1)));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  /** A widget of the settings page was used. */
  pageInput(id: string, value: string) {
    if (id === "lang.find") {
      this.find = value;
    } else {
      const stripPrefixResult = h.strip_prefix(id, "lang.");
      let entry;
      let nextKey;
      let auto;
      let key: string | undefined;
      if (
        stripPrefixResult != null &&
        ((key = stripPrefixResult), true) &&
        ((entry = LANGUAGE_KEYS.find((item) => {
          const known = item[0];
          return h.equal(known, key);
        })),
        entry != null) &&
        ((nextKey = entry[0]), true) &&
        ((auto = entry[3]), true)
      ) {
        const languageCodeResult = languageCode(auto, value);
        if (languageCodeResult == null) return;
        const code = languageCodeResult;
        this.host.set(nextKey, code);
        this.draw();
      } else if (id !== "#opened") return;
    }
    this.page();
  }

  draw() {
    if (this.host.boolean("button")) {
      const to = languagesLib.name(this.host.string("draft_to"));
      uiLib.set_slot(
        "composer",
        uiLib.tree([uiLib.row([uiLib.icon_button("draft", "translate", `Translate my draft into ${to}`)])]),
      );
    } else {
      uiLib.clear_slot("composer");
    }
    if (this.host.boolean("hover_button")) {
      uiLib.set_slot(
        "message.actions",
        uiLib.tree([uiLib.row([uiLib.icon_button("translate", "translate", "Translate")])]),
      );
    } else {
      uiLib.clear_slot("message.actions");
    }
  }

  decorate(request: DecorateRequest) {
    try {
      if (this.host.string("show") === "dialog") return;
      const kept = getStored(this.host, "kept") ?? Object.create(null);
      const requireValueResult = h.requireValue(h.get(kept, request.message));
      const [text, from] = requireValueResult;
      return Decoration.annotation(
        `${text} (translated from ${languagesLib.name(from)})`,
        "muted",
      ).intoAnswer();
    } catch (error) {
      return h.propagate(error);
    }
  }

  ask(method: string, payload: Json | object, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    const id = h.strip_prefix(tag, "get:");
    if (id != null) {
      let message;
      if (
        h.has(answer, "ok") &&
        ((message = answer.ok), true) &&
        h.is_some_and(h.as_str(h.get(message, "body")), (body) => !h.is_empty(body.trim()))
      ) {
        const body = h.as_str(h.get(message, "body")) ?? "";
        const to = this.host.string("to");
        this.request(body, to, {
          variant: "Message",
          data: id,
        });
      } else {
        uiLib.toast("Couldn't translate: the message isn't on screen any more");
      }
      return;
    }
    const room = h.strip_prefix(tag, "draftget:");
    if (room != null) {
      if (h.has(answer, "ok") && typeof answer.ok === "string") {
        const draft = answer.ok;
        const prefixes: [string, string][] = settingRows(this.host, "prefixes").map((row) => [
          settingField(row, "prefix"),
          settingField(row, "language"),
        ]);
        const otherwiseResult = h.otherwise(languagePrefix(draft, prefixes), () => [
          draft,
          this.host.string("draft_to"),
        ]);
        const [nextDraft, to] = otherwiseResult;
        this.request(nextDraft, to, {
          variant: "Draft",
          data: room,
        });
      }
      return;
    }
    const readResult = Purpose.read(tag);
    if (readResult == null) return;
    const purpose = readResult;
    let failed;
    const bodyTextResult = httpBodyText(answer);
    if (!h.failed(bodyTextResult) && bodyTextResult[0] === 200) {
      const body = bodyTextResult[1];
      const readAnswerResult = readAnswer(body);
      if (readAnswerResult != null) {
        const [text, from] = readAnswerResult;
        this.translated(purpose, text, from);
        return;
      } else {
        failed = "the service's answer couldn't be read";
      }
    } else if (
      !h.failed(bodyTextResult) &&
      bodyTextResult[0] === 401 &&
      h.is_some_and(h.get(this.sources, tag), (asked) => asked.service === "kagi")
    ) {
      failed = "invalid or expired Kagi session token";
    } else if (
      !h.failed(bodyTextResult) &&
      bodyTextResult[0] === 403 &&
      h.is_some_and(h.get(this.sources, tag), (asked) => h.starts_with(asked.service, "deepl"))
    ) {
      failed = "invalid DeepL API key or version";
    } else if (!h.failed(bodyTextResult)) {
      const status = bodyTextResult[0];
      failed = `the service answered ${status}`;
    } else if (h.failed(bodyTextResult)) {
      const why = bodyTextResult.failure;
      failed = h.to_string(why);
    }
    const backup = this.host.string("backup");
    const first = h.is_some_and(h.get(this.sources, tag), (asked) => !h.equal(asked.service, backup));
    if (first && this.tryBackup(tag, purpose)) return;
    uiLib.toast(`Couldn't translate: ${failed}`);
  }

  activate() {
    this.host.load(manifest);
    this.page();
    this.draw();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.draw();
      this.page();
    }
    for (const item of h.items(answers.replies)) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
    }
  }

  handleCommand(command: Command) {
    try {
      const text = h.requireValue(command.options.text);
      const to = h.otherwise(command.options.to, () => this.host.string("to"));
      this.request(text, to, "Text");
      return "none";
    } catch (error) {
      return h.propagate(error);
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu" && input.action === "translate") {
      const target = input.target;
      const id = h.strip_prefix(target, "e:") ?? target;
      const room = this.openRoom();
      this.ask(
        "messages.get",
        {
          room,
          message: id,
        },
        `get:${id}`,
      );
    } else if (input.kind === "widget" && input.slot === "message.actions" && input.id === "translate") {
      const subject = input.subject;
      const nextId = h.strip_prefix(subject, "e:") ?? subject;
      const room = this.openRoom();
      this.ask(
        "messages.get",
        {
          room,
          message: nextId,
        },
        `get:${nextId}`,
      );
    } else if (input.kind === "widget" && input.slot === "composer" && input.id === "draft") {
      const subject = input.subject;
      this.ask(
        "composer.get_draft",
        {
          room: subject,
        },
        `draftget:${subject}`,
      );
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      this.pageInput(id, value);
    } else if (input.kind === "keybind" && input.action === "draft") {
      const room = this.openRoom();
      this.ask(
        "composer.get_draft",
        {
          room,
        },
        `draftget:${room}`,
      );
    }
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
    const entry = kind;
    if (entry?.variant === "Message") {
      const id = entry.data;
      return `message:${id}`;
    } else if (entry?.variant === "Draft") {
      const room = entry.data;
      return `draft:${room}`;
    } else if (entry === "Text") return "text";
  }

  static read(tag: string) {
    const id = h.strip_prefix(tag, "message:");
    if (id != null)
      return {
        variant: "Message",
        data: id,
      };
    const room = h.strip_prefix(tag, "draft:");
    if (room != null)
      return {
        variant: "Draft",
        data: room,
      };
    return tag === "text" ? "Text" : undefined;
  }
}

const plugin = new Translate();
register({
  decorate(request) {
    return plugin.decorate(h.hydrate(new DecorateRequest(), request));
  },

  activate() {
    plugin.activate();
  },

  command(command) {
    return plugin.handleCommand(command);
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
