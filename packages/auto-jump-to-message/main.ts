import { register, type Answer, type Batch, type Event, type Json, type MessageView } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, integerSetting, post } from "../../kit/host";
import * as scopeLib from "../../kit/scope";
import { Lookup, nameIn, readable } from "./tags";
import { discord_id, is_dm, room_parts } from "../../kit/text";
import * as uiLib from "../../kit/ui";

export const KEPT = 64;

/** Whether a message is offered, and why not when it isn't. */
export function offered(
  message: MessageView,
  rules: Rules,
  now: Now,
  muted: Muted,
  last: number | undefined,
) {
  if (message.author.own) return h.error("your own");
  if (rules.skip_bots && (message.author.bot || message.webhook)) return h.error("a bot");
  const dm = is_dm(message.room);
  if (rules.which !== "all" && !(dm || message.mentions_me)) return h.error("nothing you'd be told about");
  if (!now.focused && !rules.when_away) return h.error("Yapfast's own notification covers it");
  if (now.open === message.room) return h.error("already open");
  if (rules.skip_muted && muted.holds(message.room)) return h.error("muted");
  if (last != null) {
    if (h.saturating_sub(now.at, last) < rules.quiet_secs * 1000) return h.error("offered a moment ago");
  }
}

/** The offer's words: who, where, and what they said when asked. */
export function words(message: MessageView, place: string, preview: boolean, names: any) {
  const name = h.otherwise(
    h.filter(h.clone(message.author.display_name), (n) => !h.is_empty(n)),
    () => h.clone(message.author.name),
  );
  const who = place.length === 0 ? name : `${name} in ${place}`;
  const said = h.collect(h.split_whitespace(readable(message.body, names))).join(" ");
  if (preview && said.length !== 0) return `${who}: ${uiLib.clip(said, 140)}`;
  return `New message from ${who}.`;
}

export class Rules {
  /** `notify`: mentions of you and DMs; `all`: every message. */
  which = "";

  /** Also offer while Yapfast isn't in front (its own notification covers that). */
  when_away = false;
  skip_muted = false;
  skip_bots = false;

  /** Seconds one conversation stays quiet after an offer. */
  quiet_secs = 0;
}

export class Now {
  focused = false;

  /** The conversation on screen. */
  open = "";
  at = 0;
}

export class Muted {
  servers: string[] = [];
  channels: string[] = [];

  static of(answer: Json) {
    const muted = new Muted();
    for (const server of h.items(h.iter(h.as_array(answer)))) {
      const asStrResult = h.as_str(server?.id);
      if (asStrResult == null) continue;
      const id = asStrResult;
      if (server?.muted === true) {
        muted.servers.push(id);
      }
      for (const channel of h.items(h.filter_map(h.iter(h.as_array(server?.muted_channels)), h.as_str))) {
        muted.channels.push(channel);
      }
    }
    return muted;
  }

  holds(room: string) {
    const roomPartsResult = room_parts(room);
    if (roomPartsResult == null) return false;
    const [server, channel] = roomPartsResult;
    return this.servers.some((muted) => muted === server) || this.channels.some((muted) => muted === channel);
  }
}

export class AutoJump {
  host = new Host();
  picker = scopeLib.Picker.defaults();
  focused = false;
  open = "";
  muted = new Muted();

  /** Each offer by its id: the room and message a click goes to. */
  offers: [string, string, string][] = [];

  /** When each conversation was last offered. */
  last: Record<string, number> = Object.create(null);
  next = 0;

  /** Names by bare id, from the authors seen and `people.get`, to read a mention. */
  names: Record<string, string> = Object.create(null);

  /** Minutes the local clock is east of UTC, for a date in a message. */
  offset = 0;

  rules() {
    return Object.assign(new Rules(), {
      which: this.host.string("which"),
      when_away: this.host.boolean("when_away"),
      skip_muted: this.host.boolean("muted"),
      skip_bots: this.host.boolean("bots"),
      quiet_secs: Math.trunc(Math.max(integerSetting(this.host, "quiet"), 0)),
    });
  }

  askMuted() {
    const answer = this.host.ask("servers.list", {}, scopeLib.SERVERS_TAG);
    if (answer != null) {
      this.servers(answer);
    }
  }

  servers(answer: Answer) {
    if (h.has(answer, "ok")) {
      const list = answer.ok;
      this.muted = Muted.of(list);
    }
    this.picker.serversAnswered(answer);
  }

  locale(answer: Answer) {
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      this.offset = h.as_i64(h.get(value, "utc_offset_minutes")) ?? 0;
    }
  }

  place(room: string) {
    if (is_dm(room)) return "";
    const askResult = this.host.ask(
      "rooms.get",
      {
        room,
      },
      "room",
    );
    if (askResult != null && h.has(askResult, "ok") && h.is_string(h.get(askResult.ok, "name"))) {
      const found = askResult.ok;
      return `#${h.as_str(h.get(found, "name")) ?? ""}`;
    } else {
      return "";
    }
  }

  offer(message: MessageView) {
    const now = Object.assign(new Now(), {
      focused: this.focused,
      open: this.open,
      at: message.at > 0 ? message.at : appNowMs(),
    });
    if (!this.picker.scope.covers(message.room)) return;
    if (h.is_err(offered(message, this.rules(), now, this.muted, h.get(this.last, message.room)))) return;
    h.insert(this.last, h.clone(message.room), now.at);
    this.next += 1;
    const id = `jump-${this.next}`;
    const place = this.place(message.room);
    const author = discord_id(message.author.id) ?? message.author.id;
    const shownAs = h.otherwise(
      h.filter(h.clone(message.author.display_name), (n) => !h.is_empty(n)),
      () => h.clone(message.author.name),
    );
    if (!h.is_empty(author) && h.len(this.names) < 4000) {
      h.insert(this.names, author, shownAs);
    }
    const preview = this.host.boolean("preview");
    const lookup = Object.assign(new Lookup(), {
      host: this.host,
      users: this.names,
      server: h.map(room_parts(message.room), (item) => item[0]),
      offset: this.offset,
    });
    const text = words(message, place, preview, lookup);
    uiLib.toast_full(text, "message", message.room, id);
    this.offers.push([id, h.clone(message.room), h.clone(message.id)]);
    if (this.offers.length > KEPT) {
      h.remove(this.offers, 0);
    }
  }

  /** The person clicked an offer: Yapfast has opened its conversation, and the click lets this plugin show the message. */
  clicked(id: string) {
    const positionResult = h.position(h.iter(this.offers), (item) => {
      const offer = item[0];
      return offer === id;
    });
    if (positionResult == null) return;
    const at = positionResult;
    const removeResult = h.remove(this.offers, at);
    const room = removeResult[1];
    const message = removeResult[2];
    this.open = h.clone(room);
    if (this.host.boolean("jump") && !h.is_empty(message)) {
      post("messages.jump_to", {
        room,
        message,
      });
    }
  }

  page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "While you're in Yapfast, a new message you'd be told about in another conversation puts up a toast; one click on it opens the conversation and shows the message. Yapfast itself sends the desktop notification when you're away (Settings > Notifications). A plugin can open a conversation only right after you did something for it, so it can't jump there by itself.",
        ),
      ]),
    ];
    rows = h.extended(
      rows,
      uiLib.group("Which messages", [
        uiLib.row([uiLib.settings_form(["which", "muted", "bots", "quiet", "when_away"])]),
      ]),
    );
    rows = h.extended(
      rows,
      uiLib.group("The offer", [uiLib.row([uiLib.settings_form(["preview", "jump"])])]),
    );
    rows = h.extended(rows, this.picker.rows("Offer messages from"));
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }

  refreshPage() {
    this.picker.refresh(this.host);
    this.page();
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.picker.load(this.host);
    this.focused = true;
    this.askMuted();
    const answer = this.host.ask("app.locale", {}, "locale");
    if (answer != null) {
      this.locale(answer);
    }
    post("timers.every", {
      interval_ms: 300_000,
      tag: "mutes",
    });
    this.refreshPage();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of answers.replies) {
      const [tag, answer] = item;
      if (tag === "locale") {
        this.locale(answer);
      } else {
        const id = h.strip_prefix(tag, "person:");
        if (id != null) {
          if (h.has(answer, "ok")) {
            const found = answer.ok;
            const name = nameIn(found);
            if (name != null) {
              h.insert(this.names, id, name);
            }
          }
        } else if (h.equal(tag, scopeLib.SERVERS_TAG)) {
          this.servers(answer);
          this.page();
        }
      }
    }
    if (answers.touched()) {
      this.page();
    }
  }

  handleTimer(tag: string) {
    if (tag === "mutes") {
      this.askMuted();
    }
  }

  handleEvent(event: Event) {
    if (event?.kind === "message_create") {
      const messageResult = h.message(event);
      if (messageResult != null) {
        const message = messageResult;
        this.offer(message);
      }
    } else if (event?.kind === "room_selected") {
      this.open = event.room ?? "";
    } else {
      const kind = event.kind;
      if (kind === "app_focus") {
        this.focused = h.as_bool(h.get(event.payload, "focused")) ?? true;
      } else if (kind === "server_join" || kind === "server_remove") {
        this.askMuted();
      }
    }
  }

  handleInput(input: Input) {
    if (input.kind === "clicked") {
      const id = input.id;
      this.clicked(id);
    } else if (input.kind === "widget" && input.slot === "settings.page") {
      const id = input.id;
      const value = input.value;
      if (id === "#opened") {
        this.refreshPage();
      } else if (this.picker.handleInput(this.host, id, value) || this.picker.takeRedraw()) {
        this.page();
      }
    }
  }
}

const plugin = new AutoJump();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const tag of batch.timers ?? []) plugin.handleTimer(tag);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
