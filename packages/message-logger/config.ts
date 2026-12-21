import { saturating_mul as saturatingMul } from "../../kit/helpers";
import { room_parts } from "../../kit/text";

export const MOST_KEPT = 10000;

export type Named = { id: string; name: string; icon?: string };

export class Scope {
  /** `true`: only what the lists name; `false`: everything but them. */
  allow = false;
  servers: Named[] = [];

  /** Channels and threads, by their Yapfast room id. */
  channels: Named[] = [];

  /** DMs and group DMs, by their Yapfast room id. */
  dms: Named[] = [];
  people: Named[] = [];

  /** In the allowlist mode, DMs are logged even when none is listed. */
  always_dms = true;
  /** Whether a message in `room` by `author` is logged. */
  wanted(room: string, author: string) {
    const [server] = room_parts(room) ?? ["", room];
    const dm = server === "@me";
    const has = (
      list: {
        id: string;
      }[],
      id: string,
    ) => list.some((entry) => entry.id === id);
    const listed =
      (!dm && has(this.servers, server)) ||
      (!dm && has(this.channels, room)) ||
      (dm && has(this.dms, room)) ||
      has(this.people, author);
    if (this.allow)
      return listed || (dm && this.always_dms && !has(this.people, author) && this.dms.length === 0);
    return !listed;
  }
  listMut(which: string) {
    return which === "servers"
      ? this.servers
      : which === "channels"
        ? this.channels
        : which === "dms"
          ? this.dms
          : which === "people"
            ? this.people
            : undefined;
  }
  list(which: string) {
    if (which === "servers") return this.servers;
    if (which === "channels") return this.channels;
    if (which === "dms") return this.dms;
    return this.people;
  }
}

export class DeletedLook {
  red_text = true;
  red_ground = false;
  strike = false;
  faded = false;
  tag = false;
}

export class Config {
  toJSON() {
    const result: Partial<this> = {
      ...this,
    };
    if (!this.days) delete result.days;
    return result;
  }
  deletes = true;
  edits = true;
  bots = true;
  own = false;

  /** Equicord's Ignore Self Edits. */
  own_edits = false;

  /** MessageLoggerEnhanced's Save Messages: off, nothing goes in the log. */
  save = true;

  /** Enhanced's Ignore Webhooks. */
  webhooks = false;

  /** Enhanced's Ignore Muted Guilds and Ignore Muted Channels. */
  muted_servers = false;
  muted_channels = false;

  /** MessageLoggerV2's ignoreBlockedUsers. */
  blocked = true;

  /** Enhanced's Always Log Current Channel (the allowlist mode's). */
  current = true;

  /** Enhanced's Attachment File Extensions; empty keeps every kind. */
  extensions = "png,jpg,jpeg,gif,webp,mp4,webm,mp3,ogg,wav";

  /** Enhanced's Clear Logs On Restart. */
  clear_on_start = false;

  /** MessageLoggerV2's toast for edits. */
  toast_edits = false;

  /** Enhanced's Show Where Message Is From, in the log window. */
  where_from = false;

  /** Enhanced's Messages To Display At Once In Logs. */
  page_size = 100;

  /** Enhanced's Time Based Cleanup Minutes; 0 is off. */
  minutes = 0;

  /** Enhanced's Preserve Current Channel: the open conversation's entries stay through the time-based cleanup. */
  preserve_current = true;

  /** Leave out age-restricted channels. */
  nsfw = false;
  ghost_pings = true;
  toast_deletes = false;
  collapse = false;

  /** `inline`, `line`, `card` or `menu` (only the menu's Edit history). */
  show_edits = "inline";
  max_edits = 5;
  look = new DeletedLook();
  attachments = true;
  file_kb = 512;

  /** All kept files together, in KB. */
  files_total_kb = 8192;

  /** Enhanced's Message Limit; 0 is no limit (up to [`MOST_KEPT`]). */
  keep = 200;
  days = 0;
  export = "text";
  newest_first = true;
  scope = new Scope();
  /** Moves what an older version kept into what this one reads: Days Kept becomes Time Based Cleanup Minutes. Whether anything moved. */
  migrate() {
    if (this.days > 0) {
      if (this.minutes === 0) {
        this.minutes = saturatingMul(this.days, 1440);
      }
      this.days = 0;
      return true;
    }
    return false;
  }

  /** How many entries the log keeps. */
  most() {
    return Math.trunc(this.keep === 0 ? MOST_KEPT : Math.min(this.keep, MOST_KEPT));
  }

  /** Whether a file of this name is kept (Attachment File Extensions). */
  keepsFile(name: string) {
    const wanted = this.extensions
      .split(",")
      .map((ext) => ext.trim().replace(/^\.+/, "").toLowerCase())
      .filter(Boolean);
    if (!wanted.length) return true;
    const dot = name.lastIndexOf(".");
    return dot >= 0 && wanted.includes(name.slice(dot + 1).toLowerCase());
  }
}
