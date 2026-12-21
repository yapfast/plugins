import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export const PROMPT = "system_prompt";
export const PROMPT_DEFAULT =
  "You are a helpful assistant who answers questions for the user in a concise and short way while using the least amount of words and punctuation.\nCurrent user: {current_user}\nCurrent time: {current_time}";
export function endpoint(provider) {
  const value1 = provider;
  if (value1 === "openai") {
    return "https://api.openai.com/v1/chat/completions";
  } else if (value1 === "groq") {
    return "https://api.groq.com/openai/v1/chat/completions";
  } else if (value1 === "gemini") {
    return "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
  } else if (value1 === "mistral") {
    return "https://api.mistral.ai/v1/chat/completions";
  } else if (value1 === "deepseek") {
    return "https://api.deepseek.com/chat/completions";
  } else if (value1 === "together") {
    return "https://api.together.xyz/v1/chat/completions";
  } else {
    return "https://openrouter.ai/api/v1/chat/completions";
  }
}
export function clock(ms) {
  let secs = Math.trunc(ms / 1000);
  let value2 = [Math.trunc(secs / 86_400), secs % 86_400];
  let days = value2[0];
  let rest = value2[1];
  let z = h.integer(days) + 719_468;
  let era = h.div_euclid(z, 146_097);
  let doe = h.rem_euclid(z, 146_097);
  let yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  let doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  let mp = Math.trunc((5 * doy + 2) / 153);
  let day = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  let month3;
  if (mp < 10) {
    month3 = mp + 3;
  } else {
    month3 = mp - 9;
  }

  let year = yoe + era * 400 + Number(month3 <= 2);
  return `${h.format(year, "04")}-${h.format(month3, "02")}-${h.format(day, "02")} ${h.format(Math.trunc(rest / 3600), "02")}:${h.format(Math.trunc((rest % 3600) / 60), "02")} UTC`;
}
export function body(model, max_tokens, system, turns) {
  let messages = [{ role: "system", content: system }];
  messages = h.extended(
    messages,
    h.map(h.iter(turns), (arg4) => {
      let role = arg4[0];
      let text = arg4[1];
      return { role: role, content: text };
    }),
  );
  return { model: model, max_tokens: max_tokens, messages: messages };
}
export function answer_of(body5) {
  try {
    let value = h.requireValue(h.ok(h.json(body5)));
    let text = h.requireValue(h.as_str(value?.["choices"][0]?.["message"]?.["content"])).trim();
    return !h.is_empty(text) ? text : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export function show(text) {
  uiLib.dialog(uiLib.tree([uiLib.row([uiLib.title("Answer with AI")]), uiLib.row([uiLib.text(text)])]));
}
export class Trivia {
  host = new hostLib.Host();
  room = "";
  jobs = Object.create(null);
  next = 0;
  $open_room() {
    return h.clone(this.room);
  }
  $start(target) {
    if (h.is_empty(this.$open_room())) {
      return;
    }

    if (h.is_empty(this.host.string("api_key").trim())) {
      uiLib.toast("TriviaAI: API settings are incomplete.");
      return;
    }

    this.next += 1;
    let job = `${this.next}`;
    h.insert(
      this.jobs,
      h.clone(job),
      Object.assign(new Job(), { room: h.clone(this.room), target: undefined, before: [] }),
    );
    let room = h.clone(this.room);
    this.$ask("messages.get", { room: room, message: target }, `get:${job}`);
  }
  $ask(method, payload, tag) {
    let answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.$reply(tag, answer);
    }
  }
  $reply(tag, answer) {
    let value7 = h.split_once(tag, ":");
    if (!(value7 != null)) {
      return;
    }
    let step = value7[0];
    let job = value7[1];
    let job8 = job;
    {
      const value9 = [step, answer];
      if (value9[0] === "get" && h.has(value9[1], "ok")) {
        let value = value9[1].ok;
        {
          let value10 = value;
          if (!!h.failed(value10)) {
            return;
          }
          let message = value10;
          let context = h.clamp(hostLib.integer(this.host, "context"), 0, 100);
          let room = h.clone(message.room);
          let id = h.clone(message.id);
          {
            let found = h.get_mut(this.jobs, job8);
            if (found != null) {
              found.target = message;
            }
          }
          if (context > 0) {
            this.$ask("messages.history", { room: room, before: id, limit: context }, `history:${job8}`);
          } else {
            this.$send(job8);
          }
        }
      } else if (value9[0] === "history" && h.has(value9[1], "ok")) {
        let value = value9[1].ok;
        {
          let list = h.clone(h.get(value, "messages")) ?? value;
          let before = list ?? [];
          h.sort_by_key(before, (message) => message.at);
          {
            let found = h.get_mut(this.jobs, job8);
            if (found != null) {
              found.before = before;
            }
          }
          this.$send(job8);
        }
      } else if (value9[0] === "ai") {
        let answer13 = value9[1];
        this.$respond(job8, answer13);
      } else if (value9[0] === "out" && h.has(value9[1], "ok")) {
      } else if (value9[0] === "out") {
        show(job8);
      } else {
        h.remove(this.jobs, job8);
        uiLib.toast("Error getting response from AI model");
      }
    }
  }
  $send(job) {
    let value14 = h.get(this.jobs, job);
    if (!(value14 != null)) {
      return;
    }
    let found = value14;
    let value15 = h.clone(found.target);
    if (!(value15 != null)) {
      return;
    }
    let target = value15;
    let value16 = [this.host.boolean("names"), this.host.boolean("self_assistant")];
    let names = value16[0];
    let mine = value16[1];
    let turns = [];
    for (const item17 of h.items(h.chain(h.iter(found.before), h.iter_once(target)))) {
      let message = item17;
      if (h.is_empty(message.body.trim())) {
        continue;
      }

      let assistant = message.author.own && mine && !h.equal(message.id, target.id);
      let who = message.author.display_name ?? message.author.name;
      let text18;
      if (names && !message.author.own) {
        text18 = `${who}: ${message.body}`;
      } else {
        text18 = h.clone(message.body);
      }

      turns = h.append(turns, [
        (() => {
          if (assistant) {
            return "assistant";
          } else {
            return "user";
          }
        })(),
        text18,
      ]);
    }
    if (h.is_empty(turns)) {
      h.remove(this.jobs, job);
      uiLib.toast("Couldn't answer: that message has no text");
      return;
    }

    let me19;
    {
      const value20 = h.call_send("account.me", {});
      if (!h.failed(value20) && h.has(value20, "ok")) {
        let value = value20.ok;
        me19 = h.as_str(value?.["name"]) ?? "the user";
      } else {
        me19 = "the user";
      }
    }
    let system = h.replace(
      h.replace(this.$prompt(), "{current_user}", me19),
      "{current_time}",
      clock(hostLib.now_ms()),
    );
    let payload = body(
      this.host.string("model"),
      Math.max(hostLib.integer(this.host, "max_tokens"), 1),
      system,
      turns,
    );
    let request = h
      .http_HttpRequest_post(endpoint(this.host.string("provider")))
      .$with_header("Authorization", `Bearer ${this.host.string("api_key").trim()}`)
      .$with_header("Content-Type", "application/json")
      .$with_body(h.to_string(payload));
    this.$ask("http.fetch", request, `ai:${job}`);
  }
  $respond(job, answer) {
    let value21 = h.remove(this.jobs, job);
    if (!(value21 != null)) {
      return;
    }
    let found = value21;
    let text22;
    {
      const value23 = hostLib.body_text(answer);
      if (
        !h.failed(value23) &&
        (() => {
          let status = value23[0];
          let body24 = value23[1];
          return h.contains(h.range(200, 300), status);
        })()
      ) {
        let status = value23[0];
        let body24 = value23[1];
        text22 = answer_of(body24);
      } else if (!h.failed(value23)) {
        let status = value23[0];
        let body25 = value23[1];
        {
          let said = h.and_then(h.ok(h.json(body25)), (value) =>
            h.map(h.as_str(value?.["error"]?.["message"]), h.to_owned),
          );
          let said26 = h.otherwise(said, () => {
            if (h.is_empty(body25.trim())) {
              return "";
            } else {
              return uiLib.clip(body25.trim(), 160);
            }
          });
          uiLib.toast(
            (() => {
              if (h.is_empty(said26)) {
                return `Status ${status}`;
              } else {
                return `Status ${status}: ${said26}`;
              }
            })(),
          );
          return;
        }
      } else if (h.failed(value23)) {
        let why = value23.failure;

        uiLib.toast(`Error getting response from AI model: ${why}`);
        return;
      }
    }
    let value27 = text22;
    if (!(value27 != null)) {
      uiLib.toast("No response from AI model");
      return;
    }
    let text28 = value27;
    let room = found.room;
    {
      const value29 = h.as_str(this.host.string("mode"));
      if (value29 === "dialog") {
        show(text28);
      } else if (value29 === "reply") {
        let answer30 = this.host.ask("messages.send", { room: room, body: text28 }, `out:${text28}`);
        this.$delivered(answer30, text28);
      } else {
        let answer31 = this.host.ask("composer.set_draft", { room: room, body: text28 }, `out:${text28}`);
        this.$delivered(answer31, text28);
      }
    }
  }
  $delivered(answer, text) {
    const value32 = answer;
    if ((value32 != null && h.has(value32, "ok")) || value32 == null) {
    } else if (value32 != null) {
      show(text);
    }
  }
  $prompt() {
    return h.otherwise(hostLib.get(this.host, PROMPT), () => PROMPT_DEFAULT);
  }
  $draw_page() {
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Model", [
      form(["api_key", "model"]),
      uiLib.row([uiLib.textarea(PROMPT, "System Prompt", this.$prompt())]),
      uiLib.row([
        uiLib.muted("System Prompt for the AI. Placeholders: {current_user}, {current_time} (UTC)"),
      ]),
      form(["max_tokens", "provider"]),
    ]);
    rows = h.extended(rows, uiLib.group("Messages", [form(["context", "names", "self_assistant", "mode"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    uiLib.set_slot(
      "message.actions",
      uiLib.tree([uiLib.row([uiLib.icon_button("answer", "bot", "Answer with AI")])]),
    );
    return undefined;
  }
  $answered(ctx) {
    for (const item33 of h.items(this.host.absorb(ctx).replies)) {
      let tag = item33[0];
      let answer = item33[1];
      this.$reply(tag, answer);
    }
  }
  $event(_ctx, event) {
    {
      let value34;
      if (((value34 = event), value34?.kind === "room_selected")) {
        this.room = event.room ?? "";
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    {
      let value35;
      let slot;
      let id;
      let subject;
      if (
        ((value35 = input), value35?.kind === "widget") &&
        ((slot = value35.slot), true) &&
        ((id = value35.id), true) &&
        ((subject = value35.subject), true) &&
        h.equal(slot, "message.actions") &&
        h.equal(id, "answer")
      ) {
        this.$start(subject);
        return;
      }
    }
    {
      let value36;
      let slot;
      let id;
      let value;
      if (
        ((value36 = input), value36?.kind === "widget") &&
        ((slot = value36.slot), true) &&
        ((id = value36.id), true) &&
        ((value = value36.value), true) &&
        h.equal(slot, "settings.page")
      ) {
        if (h.equal(id, "#opened")) {
          this.$draw_page();
        } else {
          if (h.equal(id, PROMPT)) {
            hostLib.put(this.host, PROMPT, value);
          }
        }

        return;
      }
    }
    {
      let value37;
      let action;
      let target;
      if (
        ((value37 = input), value37?.kind === "menu") &&
        ((action = value37.action), true) &&
        ((target = value37.target), true)
      ) {
        if (h.equal(action, "answer")) {
          this.$start(target);
        }
      }
    }
  }
}
export class Job {
  room = "";
  target = undefined;
  before = [];
}
const plugin = new Trivia();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
