import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as textLib from "../../kit/text";
export const BANNERS = "https://usrbg.is-hardly.online/usrbg/v2/";
export class Usrbg {
  host = new hostLib.Host();
  now = 0;
  $known() {
    return hostLib.get(this.host, "known") ?? Object.create(null);
  }
  $identity(request) {
    try {
      if (h.equal(this.now, 0)) {
        this.now = hostLib.now_ms();
      }

      if (request.own && !this.host.boolean("own")) {
        return undefined;
      }

      let id = h.requireValue(textLib.discord_id(request.person));
      let stale = h.integer(Math.max(hostLib.integer(this.host, "hours"), 1)) * 3_600_000;
      {
        const value1 = h.get(this.$known(), id);
        if (
          value1 != null &&
          (() => {
            let has = value1[0];
            let at = value1[1];
            return h.saturating_sub(this.now, at) < stale || h.equal(this.now, 0);
          })()
        ) {
          let has = value1[0];
          let at = value1[1];

          return has ? (() => ({ banner: `${BANNERS}${id}` }))() : undefined;
        } else {
        }
      }
      let request2 = Object.assign(h.http_HttpRequest_get(`${BANNERS}${id}`), { method: "HEAD" });
      this.host.ask("http.fetch", request2, `head:${id}`);
      return undefined;
    } catch (error) {
      return h.propagate(error);
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    this.now = hostLib.now_ms();
    let known = this.$known();
    let changed = false;
    for (const item3 of h.items(answers.replies)) {
      let tag = item3[0];
      let answer = item3[1];
      let value4 = h.strip_prefix(tag, "head:");
      if (!(value4 != null)) {
        continue;
      }
      let id = value4;
      {
        const value5 = hostLib.status_of(answer);
        if (
          !h.failed(value5) &&
          (() => {
            let status = value5;
            return h.equal(status, 200) || h.equal(status, 404);
          })()
        ) {
          let status = value5;

          h.insert(known, id, [h.equal(status, 200), this.now]);
          changed = true;
          if (h.equal(status, 200)) {
            indexLib.refresh_identity(undefined);
          }
        } else if (!h.failed(value5)) {
          let status = value5;
          h.log_warn(`USRBG answered ${status} for ${id}`);
        } else if (h.failed(value5)) {
          let why = value5.failure;
          h.log_warn(`USRBG: ${why}`);
        }
      }
    }
    if (changed) {
      hostLib.put(this.host, "known", known);
    }
  }
  $event(_ctx, event) {
    this.now = event.at;
    return undefined;
  }
}
const plugin = new Usrbg();
register({
  identity(request) {
    return plugin.$identity(request);
  },
  activate(data) {
    plugin.$activate({}, data);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
