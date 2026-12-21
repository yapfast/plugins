import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as textLib from "../../kit/text";
export const API = "https://decor.fieryflames.dev/api/users?ids=";
export const CDN = "https://ugc.decor.fieryflames.dev/";
export function picture(asset, animate) {
  let asset1;
  if (animate) {
    asset1 = asset;
  } else {
    asset1 = h.strip_prefix(asset, "a_") ?? asset;
  }

  return `${CDN}${asset1}.png`;
}
export class Decor {
  host = new hostLib.Host();
  now = 0;
  asked = [];
  $identity(request) {
    try {
      if (h.equal(this.now, 0)) {
        this.now = hostLib.now_ms();
      }

      if (request.own && !this.host.boolean("own")) {
        return undefined;
      }

      let id = h.requireValue(textLib.discord_id(request.person));
      let known = hostLib.get(this.host, "known") ?? Object.create(null);
      let stale = h.integer(Math.max(hostLib.integer(this.host, "hours"), 1)) * 3_600_000;
      {
        let value2;
        let asset;
        let at;
        if (
          ((value2 = h.get(known, id)), value2 != null) &&
          ((asset = value2[0]), true) &&
          ((at = value2[1]), true) &&
          (h.equal(this.now, 0) || h.saturating_sub(this.now, at) < stale)
        ) {
          return !h.is_empty(asset)
            ? (() => ({ decoration: picture(asset, this.host.boolean("animate")) }))()
            : undefined;
        }
      }
      if (!h.contains(this.asked, id)) {
        this.asked = h.append(this.asked, h.clone(id));
        let ids = h.to_string([id]);
        let url = `${API}${textLib.url_encode(ids)}`;
        this.host.ask("http.fetch", h.http_HttpRequest_get(url), `users:${id}`);
      }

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
    let known = hostLib.get(this.host, "known") ?? Object.create(null);
    let changed = false;
    for (const item3 of h.items(answers.replies)) {
      let tag = item3[0];
      let answer = item3[1];
      let value4 = h.strip_prefix(tag, "users:");
      if (!(value4 != null)) {
        continue;
      }
      let id = value4;
      h.retain(this.asked, (asked) => !h.equal(asked, id));
      {
        const value5 = hostLib.body_text(answer);
        if (!h.failed(value5) && value5[0] === 200) {
          let body = value5[1];
          {
            let found = h.json(body) ?? Object.create(null);
            let asset = h.clone(h.get(found, id)) ?? "";
            if (!h.is_empty(asset)) {
              indexLib.refresh_identity(undefined);
            }

            h.insert(known, id, [asset, this.now]);
            changed = true;
          }
        } else if (!h.failed(value5)) {
          let status = value5[0];
          h.log_warn(`Decor answered ${status}`);
        } else if (h.failed(value5)) {
          let why = value5.failure;
          h.log_warn(`Decor: ${why}`);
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
const plugin = new Decor();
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
