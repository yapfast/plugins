import { register, type Answer, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  and_then as andThen,
  as_str as asString,
  call_send as callHost,
  chain,
  clone,
  contains,
  div_euclid as divEuclid,
  equal,
  extended,
  failed,
  format,
  get as getField,
  get_mut as getMutableField,
  has as hasField,
  http_HttpRequest_post as httpPost,
  is_empty as isEmpty,
  items,
  iter as sequence,
  iter_once as iterOnce,
  json,
  map as mapValue,
  ok as success,
  otherwise,
  range,
  rem_euclid as remEuclid,
  remove,
  replace as replaceText,
  sort_by_key as sortByKey,
  split_once as splitOnce,
  to_string as toString,
} from "../../kit/helpers";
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
  const [days, rest] = [Math.trunc(secs / 86_400), secs % 86_400] as const;
  const z = Math.trunc(days) + 719_468;
  const era = divEuclid(z, 146_097);
  const doe = remEuclid(z, 146_097);
  const yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  const doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  const mp = Math.trunc((5 * doy + 2) / 153);
  const day = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  const year = yoe + era * 400 + Number(month <= 2);
  return `${format(year, "04")}-${format(month, "02")}-${format(day, "02")} ${format(Math.trunc(rest / 3600), "02")}:${format(Math.trunc((rest % 3600) / 60), "02")} UTC`;
}

/** The request body for a chat. */
export function body(model: string, maxTokens: number, system: string, turns: [string, string][]) {
  let messages = [
    {
      role: "system",
      content: system,
    },
  ];
  messages = extended(
    messages,
    mapValue(sequence(turns), (item) => {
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
  const value = success(json(nextBody));
  if (value == null) return;
  const content = asString(value?.choices[0]?.message?.content);
  if (content == null) return;
  const text = content.trim();
  return !isEmpty(text) ? text : undefined;
}
export function show(text: string) {
  uiLib.dialog(uiLib.tree([uiLib.row([uiLib.title("Answer with AI")]), uiLib.row([uiLib.text(text)])]));
}
const host = new Host();
let currentRoom = "";
const jobs: Record<string, Job> = Object.create(null);
let next = 0;
/** The open conversation: the last one selected (a plugin that starts with one open hears of it first, with `start: true`). */
function openRoom() {
  return currentRoom;
}
function start(target: string) {
  if (openRoom().length === 0) return;
  if (host.string("api_key").trim().length === 0) {
    uiLib.toast("TriviaAI: API settings are incomplete.");
    return;
  }
  next += 1;
  const job = `${next}`;
  jobs[job] = Object.assign(new Job(), {
    room: currentRoom,
    target: undefined,
    before: [],
  });
  const room = currentRoom;
  ask(
    "messages.get",
    {
      room,
      message: target,
    },
    `get:${job}`,
  );
}
function ask(method: string, payload: Json | object, tag: string) {
  const answer = host.ask(method, payload, tag);
  if (answer != null) {
    handleReply(tag, answer);
  }
}
function handleReply(tag: string, answer: Answer) {
  const parts = splitOnce(tag, ":");
  if (parts == null) return;
  const [step, job] = parts;
  const entry = [step, answer] as const;
  if (entry[0] === "get" && hasField(entry[1], "ok")) {
    const value = entry[1].ok;
    if (failed(value)) return;
    const context = Math.min(100, Math.max(0, integerSetting(host, "context")));
    const room = clone(getField(value, "room"));
    const id = clone(getField(value, "id"));
    const found = getMutableField(jobs, job);
    if (found != null) {
      found.target = value;
    }
    if (context > 0) {
      ask(
        "messages.history",
        {
          room,
          before: id,
          limit: context,
        },
        `history:${job}`,
      );
    } else {
      send(job);
    }
  } else if (entry[0] === "history" && hasField(entry[1], "ok")) {
    const value = entry[1].ok;
    const list = clone(getField(value, "messages")) ?? value;
    const before = Array.isArray(list) ? list : [];
    sortByKey(before, (message) => message.at);
    const found = getMutableField(jobs, job);
    if (found != null) {
      found.before = before;
    }
    send(job);
  } else if (entry[0] === "ai") {
    const nextAnswer = entry[1];
    respond(job, nextAnswer);
  } else if (!(entry[0] === "out" && hasField(entry[1], "ok")))
    if (entry[0] === "out") {
      show(job);
    } else {
      delete jobs[job];
      uiLib.toast("Error getting response from AI model");
    }
}
function send(job: string) {
  const field = getField(jobs, job);
  if (field == null) return;
  const copy = clone(field.target);
  if (copy == null) return;
  const [names, mine] = [host.boolean("names"), host.boolean("self_assistant")] as const;
  const turns: [string, string][] = [];
  for (const message of items(chain(sequence(field.before), iterOnce(copy)))) {
    if (message.body.trim().length === 0) continue;
    const assistant = message.author.own && mine && !equal(message.id, copy.id);
    const who = message.author.display_name ?? message.author.name;
    const text = names && !message.author.own ? `${who}: ${message.body}` : clone(message.body);
    turns.push([assistant ? "assistant" : "user", text]);
  }
  if (turns.length === 0) {
    delete jobs[job];
    uiLib.toast("Couldn't answer: that message has no text");
    return;
  }
  let me;
  const response = callHost("account.me");
  if (!failed(response) && hasField(response, "ok")) {
    const value = response.ok;
    me = value?.name ?? "the user";
  } else {
    me = "the user";
  }
  const system = replaceText(
    replaceText(prompt(), "{current_user}", me),
    "{current_time}",
    clock(appNowMs()),
  );
  const payload = body(host.string("model"), Math.max(integerSetting(host, "max_tokens"), 1), system, turns);
  const request = httpPost(endpoint(host.string("provider")))
    .withHeader("Authorization", `Bearer ${host.string("api_key").trim()}`)
    .withHeader("Content-Type", "application/json")
    .withBody(toString(payload));
  ask("http.fetch", request, `ai:${job}`);
}
function respond(job: any, answer: any) {
  const removed = remove(jobs, job);
  if (removed == null) return;
  let text;
  const bodyTextResult = httpBodyText(answer);
  if (
    !failed(bodyTextResult) &&
    (() => {
      const [status] = bodyTextResult;
      return contains(range(200, 300), status);
    })()
  ) {
    const [, nextBody] = bodyTextResult;
    text = answerOf(nextBody);
  } else if (!failed(bodyTextResult)) {
    const [status, nextBody] = bodyTextResult;
    const said = andThen(success(json(nextBody)), (value) => asString(value?.error?.message));
    const nextSaid = otherwise(said, () => {
      if (nextBody.trim().length === 0) return "";
      return uiLib.clip(nextBody.trim(), 160);
    });
    uiLib.toast(isEmpty(nextSaid) ? `Status ${status}` : `Status ${status}: ${nextSaid}`);
    return;
  } else if (failed(bodyTextResult)) {
    const why = bodyTextResult.failure;
    uiLib.toast(`Error getting response from AI model: ${why}`);
    return;
  }
  const entry = text;
  if (entry == null) {
    uiLib.toast("No response from AI model");
    return;
  }
  const room = removed.room;
  const textValue = host.string("mode");
  if (textValue === "dialog") {
    show(entry);
  } else if (textValue === "reply") {
    const nextAnswer = host.ask(
      "messages.send",
      {
        room,
        body: entry,
      },
      `out:${entry}`,
    );
    delivered(nextAnswer, entry);
  } else {
    const nextAnswer = host.ask(
      "composer.set_draft",
      {
        room,
        body: entry,
      },
      `out:${entry}`,
    );
    delivered(nextAnswer, entry);
  }
}
/** A send or a draft that Yapfast refused (most often because the click that asked is more than a few seconds old by the time a slow service answers): the answer is shown instead of being lost. */
function delivered(answer: Answer | undefined, text: string) {
  if (!((answer != null && hasField(answer, "ok")) || answer == null) && answer != null) {
    show(text);
  }
}
/** The system prompt: the page's text area keeps it in storage (a manifest string is one line, and the prompt has several). */
function prompt() {
  return otherwise(getStored(host, PROMPT), () => PROMPT_DEFAULT);
}
/** The settings page in the original's order, its System Prompt as the text area the original draws. */
function drawPage() {
  const form = (keys: string[]) => uiLib.row([uiLib.settings_form(keys)]);
  const rows = uiLib.group("Model", [
    form(["api_key", "model"]),
    uiLib.row([uiLib.textarea(PROMPT, "System Prompt", prompt())]),
    uiLib.row([uiLib.muted("System Prompt for the AI. Placeholders: {current_user}, {current_time} (UTC)")]),
    form(["max_tokens", "provider"]),
  ]);
  rows.push(...uiLib.group("Messages", [form(["context", "names", "self_assistant", "mode"])]));
  uiLib.set_slot("settings.page", uiLib.tree(rows));
}
function handleResults(ctx: Batch) {
  for (const [tag, answer] of host.absorb(ctx).replies) {
    handleReply(tag, answer);
  }
}
function handleEvent(event: Event) {
  if (event?.kind === "room_selected") {
    currentRoom = event.room ?? "";
  }
}
export class Job {
  room = "";
  target: any = undefined;
  before: any[] = [];
}
register({
  activate() {
    host.load(manifest);
    uiLib.set_slot(
      "message.actions",
      uiLib.tree([uiLib.row([uiLib.icon_button("answer", "bot", "Answer with AI")])]),
    );
  },
  input(input: Input) {
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const subject = input.subject;
      if (slot === "message.actions" && id === "answer") {
        start(subject);
        return;
      }
    }
    if (input.kind === "widget") {
      const slot = input.slot;
      const id = input.id;
      const value = input.value;
      if (slot === "settings.page") {
        if (id === "#opened") {
          drawPage();
        } else if (id === PROMPT) {
          putStored(host, PROMPT, value);
        }
        return;
      }
    }
    if (input.kind === "menu") {
      const action = input.action;
      const target = input.target;
      if (action === "answer") {
        start(target);
      }
    }
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
    for (const event of batch.events) handleEvent(event);
  },
});
