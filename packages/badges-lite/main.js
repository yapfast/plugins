import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export function badges_of(answer) {
  try {
    return h.collect(
      h.filter_map(h.iter(h.as_array(answer)), (badge) => {
        try {
          let description = h.requireValue(h.as_str(badge?.["description"])).trim();
          return !h.is_empty(description)
            ? (() =>
                Object.assign(new Badge(), {
                  description: description,
                  icon: h.as_str(badge?.["icon"]) ?? "",
                  link: h.map(
                    h.filter(h.as_str(badge?.["link"]), (link) => h.starts_with(link, "https://")),
                    h.to_owned,
                  ),
                }))()
            : undefined;
        } catch (error) {
          return h.propagate(error);
        }
      }),
    );
  } catch (error) {
    return h.propagate(error);
  }
}
export function title(name, own) {
  if (own) {
    return "Your Badges";
  } else {
    if (h.is_empty(name)) {
      return "Badges";
    } else {
      return `${name}'s Badges`;
    }
  }
}
export class Badge {
  description = "";
  icon = "";
  link = undefined;
}
export class Window {
  host = new hostLib.Host();
  person = "";
  name = "";
  own = false;
  badges = undefined;
  error = undefined;
  links = [];
  drawn = undefined;
  $start(person) {
    Object.assign(
      this,
      Object.assign(new Window(), { host: h.take(this.host, (next) => (this.host = next)), person: person }),
    );
    let value1 = [`who:${person}`, `badges:${person}`];
    let who = value1[0];
    let badges = value1[1];
    {
      let answer = this.host.ask("people.get", { person: person }, who);
      if (answer != null) {
        this.$reply(who, answer);
      }
    }
    {
      let answer = this.host.ask("people.badges", { person: person }, badges);
      if (answer != null) {
        this.$reply(badges, answer);
      }
    }
    this.$draw();
  }
  $reply(tag, answer) {
    let value4 = h.split_once(tag, ":");
    if (!(value4 != null)) {
      return;
    }
    let kind = value4[0];
    let person = value4[1];
    if (!h.equal(person, this.person)) {
      return;
    }

    {
      const value5 = [kind, answer];
      if (value5[0] === "who" && h.has(value5[1], "ok")) {
        let who = value5[1].ok;

        this.name = h.as_str(who?.["display_name"]) ?? h.as_str(who?.["name"]) ?? "";
        this.own = h.as_bool(who?.["own"]) ?? false;
      } else if (value5[0] === "badges" && h.has(value5[1], "ok")) {
        let answer6 = value5[1].ok;
        this.badges = badges_of(answer6);
      } else if (value5[0] === "badges" && (h.has(value5[1], "denied") || h.has(value5[1], "error"))) {
        let reason = value5[1].error?.message ?? value5[1].denied?.reason;

        this.error = (() => {
          if (h.is_empty(reason)) {
            return "Couldn't read their badges.";
          } else {
            return reason;
          }
        })();
      } else {
      }
    }
  }
  $draw() {
    this.links = h.clear(this.links);
    let rows = [uiLib.row([uiLib.title(title(this.name, this.own))])];
    {
      const value7 = [this.badges, this.error];
      if (value7[1] != null) {
        let error = value7[1];
        rows = h.append(rows, uiLib.row([uiLib.muted(error)]));
      } else if (value7[0] == null && value7[1] == null) {
        rows = h.append(rows, uiLib.row([uiLib.muted("Loading the badges...")]));
      } else if (
        value7[0] != null &&
        value7[1] == null &&
        (() => {
          let badges = value7[0];
          return h.is_empty(badges);
        })()
      ) {
        let badges = value7[0];
        rows = h.append(rows, uiLib.row([uiLib.muted("No badges.")]));
      } else if (value7[0] != null && value7[1] == null) {
        let badges = value7[0];

        for (const item8 of h.items(badges)) {
          let badge = item8;
          let actions9;
          {
            const value10 = badge.link;
            if (value10 != null) {
              let link = value10;

              this.links = h.append(this.links, h.clone(link));
              actions9 = [uiLib.small(uiLib.secondary(`open.${h.len(this.links) - 1}`, "Open"))];
            } else if (value10 == null) {
              actions9 = [];
            }
          }
          rows = h.append(
            rows,
            uiLib.row([uiLib.list_row(badge.icon, badge.description, "", false, actions9)]),
          );
        }
      }
    }
    let tree = uiLib.tree(rows);
    if (!h.equal(this.drawn, tree)) {
      this.drawn = h.clone(tree);
      uiLib.dialog(tree);
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    return undefined;
  }
  $answered(ctx) {
    let replies = this.host.absorb(ctx).replies;
    let any = !h.is_empty(replies);
    for (const item11 of h.items(replies)) {
      let tag = item11[0];
      let answer = item11[1];
      this.$reply(tag, answer);
    }
    if (any) {
      this.$draw();
    }
  }
  $input(_ctx, input) {
    const value12 = input;
    if (
      value12?.kind === "menu" &&
      (() => {
        let action = value12.action;
        let target = value12.target;
        return h.equal(action, "badges");
      })()
    ) {
      let action = value12.action;
      let target = value12.target;
      {
        let person = textLib.discord_id(target) ?? target;
        this.$start(person);
      }
    } else if (
      value12?.kind === "widget" &&
      (() => {
        let slot = value12.slot;
        let id = value12.id;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value12.slot;
      let id = value12.id;
      {
        let link = h.and_then(
          h.and_then(h.strip_prefix(id, "open."), (n) => h.ok(h.parse(n))),
          (n) => h.clone(h.get(this.links, n)),
        );
        {
          let value13;
          let link14;
          let value15;
          let reason;
          if (
            ((value13 = link), value13 != null) &&
            ((link14 = value13), true) &&
            ((value15 = h.call_send("open.url", { url: link14 })),
            !h.failed(value15) && (h.has(value15, "denied") || h.has(value15, "error"))) &&
            ((reason = value15.error?.message ?? value15.denied?.reason), true)
          ) {
            uiLib.toast(`Couldn't open the link: ${reason}`);
          }
        }
      }
    } else {
    }
  }
}
const plugin = new Window();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
