import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, getStored, httpBodyText, integerSetting, putStored } from "../../kit/host";
import * as uiLib from "../../kit/ui";

export const PROMPT = "system_prompt";
export const PROMPT_DEFAULT =
  "You are a helpful assistant who answers questions for the user in a concise and short way while using the least amount of words and punctuation.\nCurrent user: {current_user}\nCurrent time: {current_time}";

/** Where a service's chat completions are. */
export function endpoint(provider: string) {
  if (provider === "openai") return "https://api.openai.com/v1/chat/completions";
  if (provider === "groq") return "https://api.groq.com/openai/v1/chat/completions";
  if (provider === "gemini")
    return "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions";
  if (provider === "mistral") return "https://api.mistral.ai/v1/chat/completions";
  if (provider === "deepseek") return "https://api.deepseek.com/chat/completions";
  if (provider === "together") return "https://api.together.xyz/v1/chat/completions";
  return "https://openrouter.ai/api/v1/chat/completions";
}

/** `YYYY-MM-DD HH:MM` in UTC for Unix milliseconds. */
export function clock(ms: number) {
  const secs = Math.trunc(ms / 1000);
  const entry = [Math.trunc(secs / 86_400), secs % 86_400] as const;
  const [days, rest] = entry;
  const z = Math.trunc(days) + 719_468;
  const era = h.div_euclid(z, 146_097);
  const doe = h.rem_euclid(z, 146_097);
  const yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  const doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  const mp = Math.trunc((5 * doy + 2) / 153);
  const day = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  const year = yoe + era * 400 + Number(month <= 2);
  return `${h.format(year, "04")}-${h.format(month, "02")}-${h.format(day, "02")} ${h.format(Math.trunc(rest / 3600), "02")}:${h.format(Math.trunc((rest % 3600) / 60), "02")} UTC`;
}

/** The request body for a chat. */
export function body(model: string, maxTokens: number, system: string, turns: [string, string][]) {
  let messages = [
    {
      role: "system",
      content: system,
    },
  ];
  messages = h.extended(
    messages,
    h.map(h.iter(turns), (item) => {
      const [role, text] = item;
      return {
        role,
        content: text,
      };
    }),
  );
  return {
    model,
    max_tokens: maxTokens,
    messages,
  };
}

/** The answer's text out of a chat completion. */
export function answerOf(nextBody: string) {
  try {
    const value = h.requireValue(h.ok(h.json(nextBody)));
    const text = h.requireValue(h.as_str(value?.choices[0]?.message?.content)).trim();
    return !h.is_empty(text) ? text : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}

export function show(text: string) {
  uiLib.dialog(uiLib.tree([uiLib.row([uiLib.title("Answer with AI")]), uiLib.row([uiLib.text(text)])]));
}

export class Trivia {
  host = new Host();
  room = "";
  jobs: Record<string, Job> = Object.create(null);
  next = 0;

  /** The open conversation: the last one selected (a plugin that starts with one open hears of it first, with `start: true`). */
  openRoom() {
    return this.room;
  }

  start(target: string) {
    if (h.is_empty(this.openRoom())) return;
    if (this.host.string("api_key").trim().length === 0) {
      uiLib.toast("TriviaAI: API settings are incomplete.");
      return;
    }
    this.next += 1;
    const job = `${this.next}`;
    h.insert(
      this.jobs,
      job,
      Object.assign(new Job(), {
        room: this.room,
        target: undefined,
        before: [],
      }),
    );
    const room = this.room;
    this.ask(
      "messages.get",
      {
        room,
        message: target,
      },
      `get:${job}`,
    );
  }

  ask(method: string, payload: Json | object, tag: string) {
    const answer = this.host.ask(method, payload, tag);
    if (answer != null) {
      this.handleReply(tag, answer);
    }
  }

  handleReply(tag: string, answer: Answer) {
    const splitOnceResult = h.split_once(tag, ":");
    if (splitOnceResult == null) return;
    const [step, job] = splitOnceResult;
    const entry = [step, answer] as const;
    if (entry[0] === "get" && h.has(entry[1], "ok")) {
      const value = entry[1].ok;
      if (h.failed(value)) return;
      const message = value;
      const context = h.clamp(integerSetting(this.host, "context"), 0, 100);
      const room = h.clone(h.get(message, "room"));
      const id = h.clone(h.get(message, "id"));
      const found = h.get_mut(this.jobs, job);
      if (found != null) {
        found.target = message;
      }
      if (context > 0) {
        this.ask(
          "messages.history",
          {
            room,
            before: id,
            limit: context,
          },
          `history:${job}`,
        );
      } else {
        this.send(job);
      }
    } else if (entry[0] === "history" && h.has(entry[1], "ok")) {
      const value = entry[1].ok;
      const list = h.clone(h.get(value, "messages")) ?? value;
      const before = list ?? [];
      h.sort_by_key(before, (message) => message.at);
      const found = h.get_mut(this.jobs, job);
      if (found != null) {
        found.before = before;
      }
      this.send(job);
    } else if (entry[0] === "ai") {
      const nextAnswer = entry[1];
      this.respond(job, nextAnswer);
    } else if (!(entry[0] === "out" && h.has(entry[1], "ok")))
      if (entry[0] === "out") {
        show(job);
      } else {
        h.remove(this.jobs, job);
        uiLib.toast("Error getting response from AI model");
      }
  }

  send(job: string) {
    const getResult = h.get(this.jobs, job);
    if (getResult == null) return;
    const found = getResult;
    const cloneResult = h.clone(found.target);
    if (cloneResult == null) return;
    const target = cloneResult;
    const entry = [this.host.boolean("names"), this.host.boolean("self_assistant")] as const;
    const [names, mine] = entry;
    const turns: [string, string][] = [];
    for (const message of h.items(h.chain(h.iter(found.before), h.iter_once(target)))) {
      if (h.is_empty(message.body.trim())) continue;
      const assistant = message.author.own && mine && !h.equal(message.id, target.id);
      const who = message.author.display_name ?? message.author.name;
      const text = names && !message.author.own ? `${who}: ${message.body}` : h.clone(message.body);
      turns.push([assistant ? "assistant" : "user", text]);
    }
    if (turns.length === 0) {
      h.remove(this.jobs, job);
      uiLib.toast("Couldn't answer: that message has no text");
      return;
    }
    let me;
    const callSendResult = h.call_send("account.me");
    if (!h.failed(callSendResult) && h.has(callSendResult, "ok")) {
      const value = callSendResult.ok;
      me = value?.name ?? "the user";
    } else {
      me = "the user";
    }
    const system = h.replace(
      h.replace(this.prompt(), "{current_user}", me),
      "{current_time}",
      clock(appNowMs()),
    );
    const payload = body(
      this.host.string("model"),
      Math.max(integerSetting(this.host, "max_tokens"), 1),
      system,
      turns,
    );
    const request = h
      .http_HttpRequest_post(endpoint(this.host.string("provider")))
      .withHeader("Authorization", `Bearer ${this.host.string("api_key").trim()}`)
      .withHeader("Content-Type", "application/json")
      .withBody(h.to_string(payload));
    this.ask("http.fetch", request, `ai:${job}`);
  }

  respond(job: any, answer: any) {
    const removeResult = h.remove(this.jobs, job);
    if (removeResult == null) return;
    const found = removeResult;
    let text;
    const bodyTextResult = httpBodyText(answer);
    if (
      !h.failed(bodyTextResult) &&
      (() => {
        const [status] = bodyTextResult;
        return h.contains(h.range(200, 300), status);
      })()
    ) {
      const [, nextBody] = bodyTextResult;
      text = answerOf(nextBody);
    } else if (!h.failed(bodyTextResult)) {
      const [status, nextBody] = bodyTextResult;
      const said = h.and_then(h.ok(h.json(nextBody)), (value) => h.as_str(value?.error?.message));
      const nextSaid = h.otherwise(said, () => {
        if (nextBody.trim().length === 0) return "";
        return uiLib.clip(nextBody.trim(), 160);
      });
      uiLib.toast(h.is_empty(nextSaid) ? `Status ${status}` : `Status ${status}: ${nextSaid}`);
      return;
    } else if (h.failed(bodyTextResult)) {
      const why = bodyTextResult.failure;
      uiLib.toast(`Error getting response from AI model: ${why}`);
      return;
    }
    const entry = text;
    if (entry == null) {
      uiLib.toast("No response from AI model");
      return;
    }
    const room = found.room;
    const asStrResult = this.host.string("mode");
    if (asStrResult === "dialog") {
      show(entry);
    } else if (asStrResult === "reply") {
      const nextAnswer = this.host.ask(
        "messages.send",
        {
          room,
          body: entry,
        },
        `out:${entry}`,
      );
      this.delivered(nextAnswer, entry);
    } else {
      const nextAnswer = this.host.ask(
        "composer.set_draft",
        {
          room,
          body: entry,
        },
        `out:${entry}`,
      );
      this.delivered(nextAnswer, entry);
    }
  }

  /** A send or a draft that Yapfast refused (most often because the click that asked is more than a few seconds old by the time a slow service answers): the answer is shown instead of being lost. */
  delivered(answer: Answer | undefined, text: string) {
    if (!((answer != null && h.has(answer, "ok")) || answer == null) && answer != null) {
      show(text);
    }
  }

  /** The system prompt: the page's text area keeps it in storage (a manifest string is one line, and the prompt has several). */
  prompt() {
    return h.otherwise(getStored(this.host, PROMPT), () => PROMPT_DEFAULT);
  }

  /** The settings page in the original's order, its System Prompt as the text area the original draws. */
  drawPage() {
    const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Model", [
      form(["api_key", "model"]),
      uiLib.row([uiLib.textarea(PROMPT, "System Prompt", this.prompt())]),
      uiLib.row([
        uiLib.muted("System Prompt for the AI. Placeholders: {current_user}, {current_time} (UTC)"),
      ]),
      form(["max_tokens", "provider"]),
    ]);
    rows = h.extended(rows, uiLib.group("Messages", [form(["context", "names", "self_assistant", "mode"])]));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  activate() {
    this.host.load(manifest);
    uiLib.set_slot(
      "message.actions",
      uiLib.tree([uiLib.row([uiLib.icon_button("answer", "bot", "Answer with AI")])]),
    );
  }

  handleResults(ctx: Batch) {
    for (const item of this.host.absorb(ctx).replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "room_selected") {
      this.room = event.room ?? "";
    }
  }

  handleInput(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const subject = input.subject;
      if (slot === "message.actions" && id === "answer") {
        this.start(subject);
        return;
      }
    }
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const value = input.value;
      if (slot === "settings.page") {
        if (id === "#opened") {
          this.drawPage();
        } else if (id === PROMPT) {
          putStored(this.host, PROMPT, value);
        }
        return;
      }
    }
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      if (action === "answer") {
        this.start(target);
      }
    }
  }
}

export class Job {
  room = "";
  target: any = undefined;
  before: any[] = [];
}

const plugin = new Trivia();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
