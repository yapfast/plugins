import { register, type Answer, type Batch, type Cell, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host } from "../../kit/host";
import { discord_id } from "../../kit/text";
import * as uiLib from "../../kit/ui";

/** The badges of an answer, in the order Discord gave them. */
export function badgesOf(answer: Json) {
  try {
    return h.collect(
      h.filter_map(h.iter(h.as_array(answer)), (badge) => {
        try {
          const description = h.requireValue(h.as_str(badge?.description)).trim();
          return !h.is_empty(description)
            ? Object.assign(new Badge(), {
                description,
                icon: h.as_str(badge?.icon) ?? "",
                link: h.filter(h.as_str(badge?.link), (link) => h.starts_with(link, "https://")),
              })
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

/** The window's title: "Your Badges", "<Name>'s Badges", or "Badges". */
export function title(name: string, own: boolean) {
  if (own) return "Your Badges";
  if (name.length === 0) return "Badges";
  return `${name}'s Badges`;
}

export class Badge {
  description = "";
  icon = "";
  link: string | undefined = undefined;
}

export class Window {
  host = new Host();

  /** Whose window it is: a late answer for anyone else is ignored. */
  person = "";
  name = "";
  own = false;
  badges: Badge[] | undefined = undefined;
  error: string | undefined = undefined;

  /** The links of the drawn rows, by their button. */
  links: string[] = [];

  /** The tree last drawn, so the same one isn't drawn twice. */
  drawn: Json | undefined = undefined;

  start(person: string) {
    Object.assign(
      this,
      Object.assign(new Window(), {
        host: h.take(this.host, (next) => (this.host = next)),
        person,
      }),
    );
    const entry = [`who:${person}`, `badges:${person}`] as const;
    const [who, badges] = entry;
    {
      const answer = this.host.ask(
        "people.get",
        {
          person,
        },
        who,
      );
      if (answer != null) {
        this.handleReply(who, answer);
      }
    }
    {
      const answer = this.host.ask(
        "people.badges",
        {
          person,
        },
        badges,
      );
      if (answer != null) {
        this.handleReply(badges, answer);
      }
    }
    this.draw();
  }

  handleReply(tag: string, answer: Answer) {
    const splitOnceResult = h.split_once(tag, ":");
    if (splitOnceResult == null) return;
    const [kind, person] = splitOnceResult;
    if (!h.equal(person, this.person)) return;
    const entry = [kind, answer] as const;
    if (entry[0] === "who" && h.has(entry[1], "ok")) {
      const who = entry[1].ok;
      this.name = h.as_str(h.get(who, "display_name")) ?? h.as_str(h.get(who, "name")) ?? "";
      this.own = h.as_bool(h.get(who, "own")) ?? false;
    } else if (entry[0] === "badges" && h.has(entry[1], "ok")) {
      const nextAnswer = entry[1].ok;
      this.badges = badgesOf(nextAnswer);
    } else if (entry[0] === "badges" && (h.has(entry[1], "denied") || h.has(entry[1], "error"))) {
      const reason = h.reason(entry[1]);
      this.error = h.is_empty(reason) ? "Couldn't read their badges." : reason;
    }
  }

  /** The window: the title, then the badges, loading line or the reason. */
  draw() {
    this.links = h.clear(this.links);
    let rows = [uiLib.row([uiLib.title(title(this.name, this.own))])];
    const entry = [this.badges, this.error] as const;
    if (entry[1] != null) {
      const error = entry[1];
      rows.push(uiLib.row([uiLib.muted(error)]));
    } else if (entry[0] == null && entry[1] == null) {
      rows.push(uiLib.row([uiLib.muted("Loading the badges...")]));
    } else if (entry[0] != null && entry[1] == null && entry[0].length === 0) {
      rows.push(uiLib.row([uiLib.muted("No badges.")]));
    } else if (entry[0] != null && entry[1] == null) {
      const badges = entry[0];
      for (const badge of badges) {
        let actions: Cell[];
        const nextLink = badge.link;
        if (nextLink != null) {
          this.links.push(h.clone(nextLink));
          actions = [uiLib.small(uiLib.secondary(`open.${this.links.length - 1}`, "Open"))];
        } else {
          actions = [];
        }
        rows.push(uiLib.row([uiLib.list_row(badge.icon, badge.description, "", false, actions)]));
      }
    }
    const tree = uiLib.tree(rows);
    if (!h.equal(this.drawn, tree)) {
      this.drawn = h.clone(tree);
      uiLib.dialog(tree);
    }
  }

  activate() {
    this.host.load(manifest);
  }

  handleResults(ctx: Batch) {
    const replies = this.host.absorb(ctx).replies;
    const any = replies.length !== 0;
    for (const item of replies) {
      const [tag, answer] = item;
      this.handleReply(tag, answer);
    }
    if (any) {
      this.draw();
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu" && input.action === "badges") {
      const target = input.target;
      const person = discord_id(target) ?? target;
      this.start(person);
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const link = h.and_then(
        h.and_then(h.strip_prefix(id, "open."), (n) => h.ok(h.parse(n))),
        (n) => h.clone(h.get(this.links, n)),
      );
      let entry;
      let reason;
      if (link != null) {
        if (
          ((entry = h.call_send("open.url", {
            url: link,
          })),
          !h.failed(entry) && (h.has(entry, "denied") || h.has(entry, "error"))) &&
          ((reason = h.reason(entry)), true)
        ) {
          uiLib.toast(`Couldn't open the link: ${reason}`);
        }
      }
    }
  }
}

const plugin = new Window();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
