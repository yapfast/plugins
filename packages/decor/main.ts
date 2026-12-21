import { register, type Batch, type Event, type Person } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, getStored, httpBodyText, integerSetting, putStored } from "../../kit/host";
import { refresh_identity } from "../../kit/index";
import { discord_id, url_encode } from "../../kit/text";

export const API = "https://decor.fieryflames.dev/api/users?ids=";
export const CDN = "https://ugc.decor.fieryflames.dev/";

/** The picture address for an asset. */
export function picture(asset: string, animate: boolean) {
  const nextAsset = animate ? asset : (h.strip_prefix(asset, "a_") ?? asset);
  return `${CDN}${nextAsset}.png`;
}

export class Decor {
  host = new Host();
  now = 0;
  asked: string[] = [];

  identity(request: Person) {
    try {
      if (this.now === 0) {
        this.now = appNowMs();
      }
      if (request.own && !this.host.boolean("own")) return;
      const id = h.requireValue(discord_id(request.person));
      const known = getStored(this.host, "known") ?? Object.create(null);
      const stale = Math.trunc(Math.max(integerSetting(this.host, "hours"), 1)) * 3_600_000;
      const getResult = h.get(known, id);
      if (getResult != null) {
        const [asset, at] = getResult;
        if (this.now === 0 || h.saturating_sub(this.now, at) < stale)
          return !h.is_empty(asset)
            ? {
                decoration: picture(asset, this.host.boolean("animate")),
              }
            : undefined;
      }
      if (!h.contains(this.asked, id)) {
        this.asked.push(h.clone(id));
        const ids = h.to_string([id]);
        const url = `${API}${url_encode(ids)}`;
        this.host.ask("http.fetch", h.http_HttpRequest_get(url), `users:${id}`);
      }
      return;
    } catch (error) {
      return h.propagate(error);
    }
  }

  activate() {
    this.host.load(manifest);
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    this.now = appNowMs();
    const known = getStored(this.host, "known") ?? Object.create(null);
    let changed = false;
    for (const item of answers.replies) {
      const [tag, answer] = item;
      const stripPrefixResult = h.strip_prefix(tag, "users:");
      if (stripPrefixResult == null) continue;
      const id = stripPrefixResult;
      h.retain(this.asked, (asked) => asked !== id);
      const bodyTextResult = httpBodyText(answer);
      if (!h.failed(bodyTextResult) && bodyTextResult[0] === 200) {
        const body = bodyTextResult[1];
        const found = h.json(body) ?? Object.create(null);
        const asset = h.clone(h.get(found, id)) ?? "";
        if (!h.is_empty(asset)) {
          refresh_identity(undefined);
        }
        h.insert(known, id, [asset, this.now]);
        changed = true;
      } else if (!h.failed(bodyTextResult)) {
        const status = bodyTextResult[0];
        h.log_warn(`Decor answered ${status}`);
      } else if (h.failed(bodyTextResult)) {
        const why = bodyTextResult.failure;
        h.log_warn(`Decor: ${why}`);
      }
    }
    if (changed) {
      putStored(this.host, "known", known);
    }
  }

  handleEvent(event: Event) {
    this.now = event.at;
  }
}

const plugin = new Decor();
register({
  identity(request) {
    return plugin.identity(request);
  },

  activate() {
    plugin.activate();
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
