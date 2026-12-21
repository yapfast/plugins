import * as h from "../../kit/helpers";
import * as textLib from "../../kit/text";
export const MOST_KEPT = 10000;
export function is_zero(n) {
  return h.equal(n, 0);
}
export class Named {
  toJSON() {
    const result = { ...this };
    if (h.is_empty(this.icon)) delete result.icon;
    return result;
  }
  id = "";
  name = "";
  icon = "";
}
export class Scope {
  allow = false;
  servers = [];
  channels = [];
  dms = [];
  people = [];
  always_dms = false;
  static default_() {
    return Object.assign(new Scope(), {
      allow: false,
      servers: [],
      channels: [],
      dms: [],
      people: [],
      always_dms: true,
    });
  }
  $wanted(room, author) {
    let value1 = textLib.room_parts(room) ?? ["", room];
    let server = value1[0];
    let dm = h.equal(server, "@me");
    let has = (list, id) => h.any(h.iter(list), (entry) => h.equal(entry.id, id));
    let listed =
      (!dm && has(this.servers, server)) ||
      (!dm && has(this.channels, room)) ||
      (dm && has(this.dms, room)) ||
      has(this.people, author);
    if (this.allow) {
      return listed || (dm && this.always_dms && !has(this.people, author) && h.is_empty(this.dms));
    } else {
      return !listed;
    }
  }
  $list_mut(which) {
    return (() => {
      const value2 = which;
      if (value2 === "servers") {
        return this.servers;
      } else if (value2 === "channels") {
        return this.channels;
      } else if (value2 === "dms") {
        return this.dms;
      } else if (value2 === "people") {
        return this.people;
      } else {
        return undefined;
      }
    })();
  }
  $list(which) {
    const value3 = which;
    if (value3 === "servers") {
      return this.servers;
    } else if (value3 === "channels") {
      return this.channels;
    } else if (value3 === "dms") {
      return this.dms;
    } else {
      return this.people;
    }
  }
}
export class DeletedLook {
  red_text = false;
  red_ground = false;
  strike = false;
  faded = false;
  tag = false;
  static default_() {
    return Object.assign(new DeletedLook(), {
      red_text: true,
      red_ground: false,
      strike: false,
      faded: false,
      tag: false,
    });
  }
}
export class Config {
  toJSON() {
    const result = { ...this };
    if (!this.days) delete result.days;
    return result;
  }
  deletes = false;
  edits = false;
  bots = false;
  own = false;
  own_edits = false;
  save = false;
  webhooks = false;
  muted_servers = false;
  muted_channels = false;
  blocked = false;
  current = false;
  extensions = "";
  clear_on_start = false;
  toast_edits = false;
  where_from = false;
  page_size = 0;
  minutes = 0;
  preserve_current = false;
  nsfw = false;
  ghost_pings = false;
  toast_deletes = false;
  collapse = false;
  show_edits = "";
  max_edits = 0;
  look = DeletedLook.default_();
  attachments = false;
  file_kb = 0;
  files_total_kb = 0;
  keep = 0;
  days = 0;
  export = "";
  newest_first = false;
  scope = Scope.default_();
  static default_() {
    return Object.assign(new Config(), {
      deletes: true,
      edits: true,
      bots: true,
      own: false,
      own_edits: false,
      save: true,
      webhooks: false,
      muted_servers: false,
      muted_channels: false,
      blocked: true,
      current: true,
      extensions: "png,jpg,jpeg,gif,webp,mp4,webm,mp3,ogg,wav",
      clear_on_start: false,
      toast_edits: false,
      where_from: false,
      page_size: 100,
      minutes: 0,
      preserve_current: true,
      nsfw: false,
      ghost_pings: true,
      toast_deletes: false,
      collapse: false,
      show_edits: "inline",
      max_edits: 5,
      look: DeletedLook.default_(),
      attachments: true,
      file_kb: 512,
      files_total_kb: 8192,
      keep: 200,
      days: 0,
      export: "text",
      newest_first: true,
      scope: Scope.default_(),
    });
  }
  $migrate() {
    if (this.days > 0) {
      if (h.equal(this.minutes, 0)) {
        this.minutes = h.saturating_mul(this.days, 1440);
      }

      this.days = 0;
      return true;
    }

    return false;
  }
  $most() {
    return h.integer(
      (() => {
        if (h.equal(this.keep, 0)) {
          return MOST_KEPT;
        } else {
          return Math.min(this.keep, MOST_KEPT);
        }
      })(),
    );
  }
  $keeps_file(name) {
    let wanted = h.collect(
      h.filter(
        h.map(h.split(this.extensions, ","), (ext) => h.trim_start_matches(ext.trim(), ".").toLowerCase()),
        (ext) => !h.is_empty(ext),
      ),
    );
    if (h.is_empty(wanted)) {
      return true;
    }

    let ext =
      h.map(h.rsplit_once(name, "."), (arg4) => {
        let ext = arg4[1];
        return ext.toLowerCase();
      }) ?? "";
    return h.contains(wanted, ext);
  }
}
