import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as lookLib from "../../kit/look";
export const REMEMBERED = 600;
export const DISCORD_EPOCH = 1_420_070_400_000;
export function made_at(id) {
  let id1 = h.rsplit(id, [":", "/"]).next() ?? id;
  return h.map(h.ok(h.parse(id1)), (snowflake) => Math.floor(snowflake / 4194304) + DISCORD_EPOCH);
}
export function words(gap_ms, millis) {
  if (gap_ms < 1000 || (millis && gap_ms < 60_000)) {
    return (() => {
      if (millis) {
        return `${gap_ms} ms`;
      } else {
        return "under a second";
      }
    })();
  }

  let seconds = Math.trunc(gap_ms / 1000);
  if (seconds < 60) {
    return `${seconds} s`;
  }

  if (seconds < 3600) {
    return `${Math.trunc(seconds / 60)} min ${seconds % 60} s`;
  }

  return `${Math.trunc(seconds / 3600)} h ${Math.trunc((seconds % 3600) / 60)} min`;
}
export function tone(gap_ms, threshold_s) {
  let gap_s = gap_ms / 1000.0;
  if (gap_s >= 120.0) {
    return "muted";
  } else {
    if (gap_s >= 2.0 * Math.max(threshold_s, 0.0) && threshold_s > 0.0) {
      return "danger";
    } else {
      return "warning";
    }
  }
}
export function bare(id) {
  return h.rsplit(id, [":", "/"]).next() ?? id;
}
export class Latency {
  host = new hostLib.Host();
  gaps = Object.create(null);
  order = [];
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.host.read_all();
    return undefined;
  }
  $answered(ctx) {
    if (this.host.absorb(ctx).touched()) {
      indexLib.redecorate();
    }
  }
  $event(_ctx, event) {
    let value2 = event;
    if (!(value2?.kind === "message_create")) {
      return undefined;
    }
    let value3 = h.message(event);
    if (!(value3 != null)) {
      return undefined;
    }
    let message = value3;
    if (message.author.own && !this.host.boolean("own")) {
      return undefined;
    }

    let value4 = [made_at(message.id), hostLib.now_ms()];
    if (!(value4[0] != null)) {
      return undefined;
    }
    let made = value4[0];
    let now = value4[1];
    if (h.equal(now, 0) || now < made) {
      return undefined;
    }

    let gap = now - made;
    if (gap / 1000.0 < hostLib.number(this.host, "threshold")) {
      return undefined;
    }

    let id = bare(message.id);
    if (h.insert(this.gaps, h.clone(id), gap) == null) {
      this.order = h.append(this.order, id);
      if (h.len(this.order) > REMEMBERED) {
        let old = h.remove(this.order, 0);
        h.remove(this.gaps, old);
      }
    }

    indexLib.redecorate();
    return undefined;
  }
  $decorate(request) {
    try {
      let gap = h.requireValue(h.get(this.gaps, bare(request.message)));
      let said = words(gap, this.host.boolean("millis"));
      let tone5 = tone(gap, hostLib.number(this.host, "threshold"));
      let show = this.host.string("show");
      let decoration = new indexLib.Decoration();
      if (!h.equal(show, "line")) {
        let badge = indexLib.AuthorBadge.new_(said, tone5)
          .$icon("clock")
          .$tip(`This message was sent with a delay of ${said}.`);
        decoration.author = h.append(decoration.author, badge);
      }

      if (h.equal(show, "line") || h.equal(show, "both")) {
        let line = lookLib.Annotation.new_(
          `Reached you ${said} after it was sent`,
          tone5 === "danger" ? "warning" : tone5,
        );
        decoration.annotation = line.$into_value();
      }

      return decoration.$into_answer();
    } catch (error) {
      return h.propagate(error);
    }
  }
}
const plugin = new Latency();
register({
  decorate(request) {
    return plugin.$decorate(request);
  },
  activate(data) {
    plugin.$activate({}, data);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
