import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as languagesLib from "./languages";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const SECTIONS = [
  ["Service", ["service", "deepl_key", "kagi_session", "backup"]],
  ["Received messages", ["show", "original", "hover_button"]],
  ["Your messages", ["button", "send_original", "spoiler_original", "exceptions", "prefixes"]],
];
export const LANGUAGE_KEYS = [
  ["from", "Language incoming messages are translated from", "", true],
  ["to", "Language incoming messages are translated to", "", false],
  ["draft_from", "Language your messages are translated from", "", true],
  ["draft_to", "Language your messages are translated to", "", false],
];
export const SHOWN = 64;
export const DETECT = "Detect language";
export function language_options(auto, find, current) {
  let find1 = find.trim().toLowerCase();
  let all = h.chain(h.iter(auto ? ["auto", DETECT] : undefined), h.iter(languagesLib.LANGUAGES));
  let shown = h.collect(
    h.map(
      h.filter(all, (arg3) => {
        let code = arg3[0];
        let name = arg3[1];
        return (
          h.is_empty(find1) || h.contains(name.toLowerCase(), find1) || h.equal(code.toLowerCase(), find1)
        );
      }),
      (arg2) => {
        let code = arg2[0];
        let name = arg2[1];
        return [code, name];
      },
    ),
  );
  if (
    !h.is_empty(current) &&
    !h.any(h.iter(shown), (arg4) => {
      let code = arg4[0];
      return h.eq_ignore_ascii_case(code, current);
    })
  ) {
    let name5;
    if (h.equal(current, "auto")) {
      name5 = DETECT;
    } else {
      name5 = languagesLib.name(current);
    }

    h.insert(shown, 0, [current, name5]);
  }

  h.truncate(shown, SHOWN);
  return shown;
}
export function language_code(auto, name) {
  if (auto && h.equal(name, DETECT)) {
    return "auto";
  }

  return h.map(
    h.find(h.iter(languagesLib.LANGUAGES), (arg7) => {
      let known = arg7[1];
      return h.equal(known, name);
    }),
    (arg6) => {
      let code = arg6[0];
      return code;
    },
  );
}
export const KEPT = 500;
export function google(text, from, to) {
  return h.http_HttpRequest_get(
    `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${textLib.url_encode(from)}&tl=${textLib.url_encode(to)}&dt=t&dj=1&source=input&q=${textLib.url_encode(text)}`,
  );
}
export function deepl(text, from, to, key) {
  return deepl_at(
    text,
    from,
    to,
    key,
    (() => {
      if (h.ends_with(key.trim(), ":fx")) {
        return "api-free.deepl.com";
      } else {
        return "api.deepl.com";
      }
    })(),
  );
}
export function deepl_at(text, from, to, key, host) {
  let body = `text=${textLib.url_encode(text)}&target_lang=${textLib.url_encode(to.toUpperCase())}`;
  if (!h.equal(from, "auto") && !h.is_empty(from)) {
    body += `&source_lang=${textLib.url_encode(from.toUpperCase())}`;
  }

  return h
    .http_HttpRequest_post(`https://${host}/v2/translate`)
    .$with_header("Authorization", `DeepL-Auth-Key ${key.trim()}`)
    .$with_header("Content-Type", "application/x-www-form-urlencoded")
    .$with_body(body);
}
export function kagi(text, from, to, session) {
  let from8;
  if (h.is_empty(from)) {
    from8 = "auto";
  } else {
    from8 = from;
  }

  return h
    .http_HttpRequest_post("https://translate.kagi.com/api/translate")
    .$with_header("Content-Type", "application/json")
    .$with_header("Cookie", `kagi_session=${session.trim()}`)
    .$with_body(h.to_string({ text: text, from: from8, to: to, model: "standard" }));
}
export function protect(text, prefixes) {
  let excepts = [];
  if (h.is_empty(prefixes)) {
    return [text, excepts];
  }

  let words = h.collect(
    h.map(h.split(text, " "), (word) => {
      if (h.any(h.iter(prefixes), (prefix) => !h.is_empty(word) && h.starts_with(word, h.as_str(prefix)))) {
        excepts = h.append(excepts, word);
        return `{{${excepts.length - 1}}}`;
      } else {
        return word;
      }
    }),
  );
  return [words.join(" "), excepts];
}
export function restore(text, excepts, prefixes) {
  let out = text;
  for (const item9 of h.items(h.enumerate(h.iter(excepts)))) {
    let n = item9[0];
    let word = item9[1];
    let bare = h.find_map(h.iter(prefixes), (prefix) => h.strip_prefix(word, h.as_str(prefix))) ?? word;
    let mark = `{{${n}}}`;
    let found = h.find(h.iter([h.clone(mark), `{{ ${n} }}`, `｛｛${n}｝｝`]), (m) =>
      h.contains(out, h.as_str(m)),
    );
    {
      const value10 = found;
      if (value10 != null) {
        let m = value10;
        out = h.replacen(out, m, bare, 1);
      } else if (value10 == null) {
        out = h.append(out, " ");
        out += bare;
      }
    }
  }
  return out;
}
export function with_original(translation, original, spoiler) {
  if (spoiler) {
    return `${translation}\n\n||${original}||`;
  } else {
    let quoted = `\n\n> *${h.collect(h.split(original, "\n")).join("*\n> *")}*`;
    return `${translation}${quoted.replace(/(> )\*\*(?=\n)/g, "$1")}`;
  }
}
export function language_prefix(draft, prefixes) {
  let trimmed = draft.trim();
  return h.map(
    h.find(
      h.filter(h.iter(prefixes), (arg13) => {
        let prefix = arg13[0];
        let language = arg13[1];
        return !h.is_empty(prefix) && !h.is_empty(language);
      }),
      (arg12) => {
        let prefix = arg12[0];
        return h.starts_with(trimmed, h.as_str(prefix));
      },
    ),
    (arg11) => {
      let prefix = arg11[0];
      let language = arg11[1];
      return [trimmed.slice(h.len(prefix), undefined).trim(), h.clone(language)];
    },
  );
}
export function read_answer(body) {
  try {
    let value = h.requireValue(h.ok(h.json(body)));
    {
      let text = h.as_str(value?.["translation"]);
      if (text != null) {
        let from =
          h.as_str(value?.["detected_language"]?.["iso"]) ??
          h.as_str(value?.["detected_language"]?.["label"]) ??
          "?";
        return [text, from];
      }
    }
    {
      let value15;
      let sentences;
      if (((value15 = h.as_array(value?.["sentences"])), value15 != null) && ((sentences = value15), true)) {
        let text = h.joinText(h.filter_map(h.iter(sentences), (s) => h.as_str(s?.["trans"])));
        return [text, h.as_str(value?.["src"]) ?? "?"];
      }
    }
    let first = value?.["translations"][0];
    return [
      h.requireValue(h.as_str(first?.["text"])),
      (h.as_str(first?.["detected_source_language"]) ?? "?").toLowerCase(),
    ];
  } catch (error) {
    return h.propagate(error);
  }
}
export class Translate {
  host = new hostLib.Host();
  room = "";
  find = "";
  sources = Object.create(null);
  $open_room() {
    return h.clone(this.room);
  }
  $exceptions() {
    return h.collect(
      h.filter(
        h.map(h.iter(hostLib.rows(this.host, "exceptions")), (row) => hostLib.field(row, "prefix")),
        (prefix) => !h.is_empty(prefix),
      ),
    );
  }
  $request(text, to, purpose) {
    let from16;
    {
      const value17 = purpose;
      if (value17?.variant === "Draft") {
        from16 = this.host.string("draft_from");
      } else {
        from16 = this.host.string("from");
      }
    }
    let value18 = protect(text, this.$exceptions());
    let sent = value18[0];
    let excepts = value18[1];
    let asked = Object.assign(new Asked(), {
      original: text,
      sent: sent,
      excepts: excepts,
      from: from16,
      to: languagesLib.code(to),
      service: this.host.string("service"),
    });
    this.$send(asked, purpose);
  }
  $send(asked, purpose) {
    if (h.is_empty(asked.original.trim())) {
      return false;
    }

    let from = languagesLib.code(asked.from);
    let request19;
    {
      const value20 = h.as_str(asked.service);
      if (value20 === "deepl" || value20 === "deepl_pro") {
        let key = this.host.string("deepl_key");
        if (h.is_empty(key.trim())) {
          uiLib.toast("Add your DeepL API key in the plugin's settings to translate");
          return false;
        }

        if (h.equal(asked.service, "deepl_pro")) {
          request19 = deepl_at(asked.sent, from, asked.to, key, "api.deepl.com");
        } else {
          request19 = deepl(asked.sent, from, asked.to, key);
        }
      } else if (value20 === "kagi") {
        let session = this.host.string("kagi_session");
        if (h.is_empty(session.trim())) {
          uiLib.toast("Add your Kagi session token in the plugin's settings to translate");
          return false;
        }

        request19 = kagi(asked.sent, from, asked.to, session);
      } else {
        request19 = google(asked.sent, from, asked.to);
      }
    }
    let tag = Purpose.prototype.$tag.call(purpose);
    h.insert(this.sources, h.clone(tag), asked);
    this.$ask("http.fetch", request19, tag);
    return true;
  }
  $try_backup(tag, purpose) {
    let backup = this.host.string("backup");
    let value21 = h.clone(h.get(this.sources, tag));
    if (!(value21 != null)) {
      return false;
    }
    let again = value21;
    if (h.is_empty(backup) || h.equal(backup, "none") || h.equal(backup, again.service)) {
      return false;
    }

    again.service = backup;
    return this.$send(again, h.clone(purpose));
  }
  $translated(purpose, text, from) {
    let asked = h.clone(h.get(this.sources, Purpose.prototype.$tag.call(purpose))) ?? "";
    let text22 = restore(text, asked.excepts, this.$exceptions());
    {
      const value23 = purpose;
      if (value23?.variant === "Draft") {
        let room = value23.data;
        {
          let body24;
          if (this.host.boolean("send_original")) {
            body24 = with_original(text22, asked.original, this.host.boolean("spoiler_original"));
          } else {
            body24 = text22;
          }

          hostLib.post("composer.set_draft", { room: room, body: body24 });
        }
      } else if (value23?.variant === "Message") {
        let id = value23.data;
        {
          let kept = hostLib.get(this.host, "kept") ?? Object.create(null);
          h.insert(kept, h.clone(id), [h.clone(text22), h.clone(from)]);
          while (h.len(kept) > KEPT) {
            let first = h.clone(h.keys(kept).next());
            {
              let first26 = first;
              if (first26 != null) {
                h.remove(kept, first26);
              }
            }
          }

          hostLib.put(this.host, "kept", kept);
          indexLib.redecorate();
          if (!h.equal(this.host.string("show"), "line")) {
            this.$dialog(text22, from, asked.to, asked.original);
          }
        }
      } else if (value23 === "Text") {
        this.$dialog(text22, from, asked.to, asked.original);
      }
    }
  }
  $dialog(text, from, to, original) {
    let rows = [
      uiLib.row([uiLib.title("Translation")]),
      uiLib.row([uiLib.muted(`Translated from ${languagesLib.name(from)} into ${languagesLib.name(to)}`)]),
      uiLib.card([uiLib.text(text)]),
    ];
    if (this.host.boolean("original") && !h.is_empty(original)) {
      rows = h.extended(rows, uiLib.group("Original", [uiLib.row([uiLib.muted(original)])]));
    }

    uiLib.dialog(uiLib.tree(rows));
  }
  $page() {
    let rows = formLib.sections(SECTIONS.slice(0, 1));
    let languages = [uiLib.row([uiLib.input("lang.find", "Search languages", this.find)])];
    for (const item27 of h.items(LANGUAGE_KEYS)) {
      let key = item27[0];
      let label = item27[1];
      let description = item27[2];
      let auto = item27[3];
      let current = this.host.string(key);
      let options = language_options(auto, this.find, current);
      let names = h.collect(
        h.map(h.iter(options), (arg28) => {
          let name = arg28[1];
          return h.as_str(name);
        }),
      );
      let chosen =
        h.map(
          h.find(h.iter(options), (arg30) => {
            let code = arg30[0];
            return h.eq_ignore_ascii_case(code, current);
          }),
          (arg29) => {
            let name = arg29[1];
            return h.as_str(name);
          },
        ) ?? "";
      languages = h.append(
        languages,
        uiLib.row([uiLib.setting(label, description, uiLib.dropdown(`lang.${key}`, "", names, chosen))]),
      );
    }
    rows = h.extended(rows, uiLib.group("Languages", languages));
    rows = h.extended(rows, formLib.sections(SECTIONS.slice(1, undefined)));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $page_input(id, value) {
    if (h.equal(id, "lang.find")) {
      this.find = value;
    } else {
      let value31;
      let key;
      let value32;
      let key34;
      let auto;
      if (
        ((value31 = h.strip_prefix(id, "lang.")), value31 != null) &&
        ((key = value31), true) &&
        ((value32 = h.find(h.iter(LANGUAGE_KEYS), (arg33) => {
          let known = arg33[0];
          return h.equal(known, key);
        })),
        value32 != null) &&
        ((key34 = value32[0]), true) &&
        ((auto = value32[3]), true)
      ) {
        let value35 = language_code(auto, value);
        if (!(value35 != null)) {
          return;
        }
        let code = value35;
        this.host.set(key34, code);
        this.$draw();
      } else {
        if (!h.equal(id, "#opened")) {
          return;
        }
      }
    }

    this.$page();
  }
  $draw() {
    if (this.host.boolean("button")) {
      let to = languagesLib.name(this.host.string("draft_to"));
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
  $decorate(request) {
    try {
      if (h.equal(this.host.string("show"), "dialog")) {
        return undefined;
      }

      let kept = hostLib.get(this.host, "kept") ?? Object.create(null);
      let value36 = h.requireValue(h.get(kept, request.message));
      let text = value36[0];
      let from = value36[1];
      return indexLib.Decoration.annotation(
        `${text} (translated from ${languagesLib.name(from)})`,
        "muted",
      ).$into_answer();
    } catch (error) {
      return h.propagate(error);
    }
  }
  $ask(method, payload, tag) {
    let answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.$reply(tag, answer);
    }
  }
  $reply(tag, answer) {
    {
      let id = h.strip_prefix(tag, "get:");
      if (id != null) {
        {
          let value39;
          let message;
          if (
            ((value39 = answer), h.has(value39, "ok")) &&
            ((message = value39.ok), true) &&
            h.is_some_and(h.as_str(message?.["body"]), (body) => !h.is_empty(body.trim()))
          ) {
            let body = h.as_str(message?.["body"]) ?? "";
            let to = this.host.string("to");
            this.$request(body, to, { variant: "Message", data: id });
          } else {
            uiLib.toast("Couldn't translate: the message isn't on screen any more");
          }
        }
        return;
      }
    }
    {
      let room = h.strip_prefix(tag, "draftget:");
      if (room != null) {
        {
          let value41;
          let draft;
          if (
            ((value41 = answer), h.has(value41, "ok") && typeof value41.ok === "string") &&
            ((draft = value41.ok), true)
          ) {
            let prefixes = h.collect(
              h.map(h.iter(hostLib.rows(this.host, "prefixes")), (row) => [
                hostLib.field(row, "prefix"),
                hostLib.field(row, "language"),
              ]),
            );
            let value42 = h.otherwise(language_prefix(draft, prefixes), () => [
              draft,
              this.host.string("draft_to"),
            ]);
            let draft43 = value42[0];
            let to = value42[1];
            this.$request(draft43, to, { variant: "Draft", data: room });
          }
        }
        return;
      }
    }
    let value44 = Purpose.read(tag);
    if (!(value44 != null)) {
      return;
    }
    let purpose = value44;
    let failed45;
    {
      const value46 = hostLib.body_text(answer);
      if (!h.failed(value46) && value46[0] === 200) {
        let body = value46[1];
        {
          const value47 = read_answer(body);
          if (value47 != null) {
            let text = value47[0];
            let from = value47[1];

            this.$translated(purpose, text, from);
            return;
          } else if (value47 == null) {
            failed45 = "the service's answer couldn't be read";
          }
        }
      } else if (
        !h.failed(value46) &&
        value46[0] === 401 &&
        (() => h.is_some_and(h.get(this.sources, tag), (asked) => h.equal(asked.service, "kagi")))()
      ) {
        failed45 = "invalid or expired Kagi session token";
      } else if (
        !h.failed(value46) &&
        value46[0] === 403 &&
        (() => h.is_some_and(h.get(this.sources, tag), (asked) => h.starts_with(asked.service, "deepl")))()
      ) {
        failed45 = "invalid DeepL API key or version";
      } else if (!h.failed(value46)) {
        let status = value46[0];
        failed45 = `the service answered ${status}`;
      } else if (h.failed(value46)) {
        let why = value46.failure;
        failed45 = h.to_string(why);
      }
    }
    let backup = this.host.string("backup");
    let first = h.is_some_and(h.get(this.sources, tag), (asked) => !h.equal(asked.service, backup));
    if (first && this.$try_backup(tag, purpose)) {
      return;
    }

    uiLib.toast(`Couldn't translate: ${failed45}`);
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$page();
    this.$draw();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      this.$draw();
      this.$page();
    }

    for (const item48 of h.items(answers.replies)) {
      let tag = item48[0];
      let answer = item48[1];
      this.$reply(tag, answer);
    }
  }
  $event(_ctx, event) {
    {
      let value49;
      if (((value49 = event), value49?.kind === "room_selected")) {
        this.room = event.room ?? "";
      }
    }
    return undefined;
  }
  $command(_ctx, command) {
    try {
      let text = h.requireValue(command.options["text"]);
      let to = h.otherwise(h.map(command.options["to"], h.to_owned), () => this.host.string("to"));
      this.$request(text, to, "Text");
      return "none";
    } catch (error) {
      return h.propagate(error);
    }
  }
  $input(_ctx, input) {
    const value50 = input;
    if (
      value50?.kind === "menu" &&
      (() => {
        let action = value50.action;
        let target = value50.target;
        return h.equal(action, "translate");
      })()
    ) {
      let action = value50.action;
      let target = value50.target;
      {
        let id = h.strip_prefix(target, "e:") ?? target;
        let room = this.$open_room();
        this.$ask("messages.get", { room: room, message: id }, `get:${id}`);
      }
    } else if (
      value50?.kind === "widget" &&
      (() => {
        let slot = value50.slot;
        let id = value50.id;
        let subject = value50.subject;
        return h.equal(slot, "message.actions") && h.equal(id, "translate");
      })()
    ) {
      let slot = value50.slot;
      let id = value50.id;
      let subject = value50.subject;
      {
        let id51 = h.strip_prefix(subject, "e:") ?? subject;
        let room = this.$open_room();
        this.$ask("messages.get", { room: room, message: id51 }, `get:${id51}`);
      }
    } else if (
      value50?.kind === "widget" &&
      (() => {
        let slot = value50.slot;
        let id = value50.id;
        let subject = value50.subject;
        return h.equal(slot, "composer") && h.equal(id, "draft");
      })()
    ) {
      let slot = value50.slot;
      let id = value50.id;
      let subject = value50.subject;

      this.$ask("composer.get_draft", { room: subject }, `draftget:${subject}`);
    } else if (
      value50?.kind === "widget" &&
      (() => {
        let slot = value50.slot;
        let id = value50.id;
        let value = value50.value;
        return h.equal(slot, "settings.page");
      })()
    ) {
      let slot = value50.slot;
      let id = value50.id;
      let value = value50.value;
      this.$page_input(id, value);
    } else if (
      value50?.kind === "keybind" &&
      (() => {
        let action = value50.action;
        return h.equal(action, "draft");
      })()
    ) {
      let action = value50.action;
      {
        let room = this.$open_room();
        this.$ask("composer.get_draft", { room: room }, `draftget:${room}`);
      }
    } else {
    }
  }
}
export class Asked {
  original = "";
  sent = "";
  excepts = [];
  from = "";
  to = "";
  service = "";
}
export class Purpose {
  $tag() {
    const value52 = this;
    if (value52?.variant === "Message") {
      let id = value52.data;
      return `message:${id}`;
    } else if (value52?.variant === "Draft") {
      let room = value52.data;
      return `draft:${room}`;
    } else if (value52 === "Text") {
      return "text";
    }
  }
  static read(tag) {
    {
      let id = h.strip_prefix(tag, "message:");
      if (id != null) {
        return { variant: "Message", data: id };
      }
    }
    {
      let room = h.strip_prefix(tag, "draft:");
      if (room != null) {
        return { variant: "Draft", data: room };
      }
    }
    return h.equal(tag, "text") ? "Text" : undefined;
  }
}
const plugin = new Translate();
register({
  decorate(request) {
    return plugin.$decorate(h.hydrate(new indexLib.DecorateRequest(), request));
  },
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
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
