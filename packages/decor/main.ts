import { register, log, type Answer } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import { failed, json } from "../../kit/helpers";
import { Host, appNowMs, getStored, httpBodyText, integerSetting, putStored } from "../../kit/host";
import { refresh_identity as refreshIdentity } from "../../kit/index";
import { discord_id as discordId, url_encode as urlEncode } from "../../kit/text";

const API = "https://decor.fieryflames.dev/api/users?ids=";
const CDN = "https://ugc.decor.fieryflames.dev/";

const host = new Host();
const pending = new Set<string>();
let now = 0;

type Cache = Record<string, [string, number]>;

function readCache(): Cache {
  return getStored(host, "known") ?? Object.create(null);
}

function receive(id: string, answer: Answer, known: Cache) {
  pending.delete(id);
  const response = httpBodyText(answer);
  if (failed(response)) {
    log(`Decor: ${response.failure}`, "warn");
    return false;
  }
  const [status, body] = response;
  if (status !== 200) {
    log(`Decor answered ${status}`, "warn");
    return false;
  }
  const asset = json(body)?.[id] ?? "";
  if (asset) refreshIdentity(undefined);
  known[id] = [asset, now];
  return true;
}

register({
  activate() {
    host.load(manifest);
  },
  identity({ own, person }) {
    now ||= appNowMs();
    if (own && !host.boolean("own")) return;
    const id = discordId(person);
    if (!id) return;
    const known = readCache();
    const saved = known[id];
    const ttl = Math.max(integerSetting(host, "hours"), 1) * 3600000;
    if (saved && (!now || now - saved[1] < ttl)) {
      const [asset] = saved;
      if (!asset) return;
      const file = host.boolean("animate") ? asset : asset.replace(/^a_/, "");
      return {
        decoration: `${CDN}${file}.png`,
      };
    }
    if (pending.has(id)) return;
    pending.add(id);
    const url = API + urlEncode(JSON.stringify([id]));
    const answer = host.ask(
      "http.fetch",
      {
        method: "GET",
        url,
        headers: [],
      },
      `users:${id}`,
    );
    if (answer && receive(id, answer, known)) putStored(host, "known", known);
  },
  event(batch) {
    if (batch.results.length) {
      const { replies } = host.absorb(batch);
      now = appNowMs();
      const known = readCache();
      let changed = false;
      for (const [tag, answer] of replies) {
        if (tag.startsWith("users:") && receive(tag.slice(6), answer, known)) changed = true;
      }
      if (changed) putStored(host, "known", known);
    }
    now = batch.events.at(-1)?.at ?? now;
  },
});
