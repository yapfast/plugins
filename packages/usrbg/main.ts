import { register, type Batch, type Event, type Person } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, getStored, httpStatus, integerSetting, putStored } from "../../kit/host";
import { refresh_identity } from "../../kit/index";
import { discord_id } from "../../kit/text";

export const BANNERS = "https://usrbg.is-hardly.online/usrbg/v2/";

export class Usrbg {
  host = new Host();
  now = 0;

  known() {
    return getStored(this.host, "known") ?? Object.create(null);
  }

  identity(request: Person) {
    try {
      if (this.now === 0) {
        this.now = appNowMs();
      }
      if (request.own && !this.host.boolean("own")) return;
      const id = h.requireValue(discord_id(request.person));
      const stale = Math.trunc(Math.max(integerSetting(this.host, "hours"), 1)) * 3_600_000;
      const getResult = h.get(this.known(), id);
      if (
        getResult != null &&
        (() => {
          const [, at] = getResult;
          return h.saturating_sub(this.now, at) < stale || this.now === 0;
        })()
      ) {
        const [has] = getResult;
        return has
          ? {
              banner: `${BANNERS}${id}`,
            }
          : undefined;
      }
      const nextRequest = Object.assign(h.http_HttpRequest_get(`${BANNERS}${id}`), {
        method: "HEAD",
      });
      this.host.ask("http.fetch", nextRequest, `head:${id}`);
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
    const known = this.known();
    let changed = false;
    for (const item of answers.replies) {
      const [tag, answer] = item;
      const stripPrefixResult = h.strip_prefix(tag, "head:");
      if (stripPrefixResult == null) continue;
      const id = stripPrefixResult;
      const statusOfResult = httpStatus(answer);
      if (!h.failed(statusOfResult) && (statusOfResult === 200 || statusOfResult === 404)) {
        const status = statusOfResult;
        h.insert(known, id, [status === 200, this.now]);
        changed = true;
        if (status === 200) {
          refresh_identity(undefined);
        }
      } else if (!h.failed(statusOfResult)) {
        const status = statusOfResult;
        h.log_warn(`USRBG answered ${status} for ${id}`);
      } else if (h.failed(statusOfResult)) {
        const why = statusOfResult.failure;
        h.log_warn(`USRBG: ${why}`);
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

const plugin = new Usrbg();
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
