import * as h from "../../kit/helpers";
import * as textLib from "../../kit/text";
export function has(list, id) {
  return !h.is_empty(id) && h.any(h.iter(list), (item) => h.equal(item, id));
}
export function should_ignore(rules, world, muted, subject) {
  if (
    (() => {
      if (subject.edit) {
        return !rules.log_edits;
      } else {
        return !rules.log_deletes;
      }
    })()
  ) {
    return true;
  }

  let value1 = textLib.room_parts(subject.room) ?? ["", subject.room];
  let server = value1[0];
  let channel = value1[1];
  let server2;
  if (h.equal(server, "@me")) {
    server2 = "";
  } else {
    server2 = server;
  }

  let dm = textLib.is_dm(subject.room);
  let is_current = h.equal(world.current, subject.room);
  if (rules.ignore_self && subject.own) {
    return true;
  }

  if (subject.own && subject.edit && rules.ignore_self_edits) {
    return true;
  }

  if (rules.always_dms && dm) {
    return false;
  }

  let log_current = rules.always_current && is_current;
  let author_white = has(rules.white.people, subject.author);
  let channel_white = has(rules.white.channels, subject.room);
  let server_white = has(rules.white.servers, server2);
  let author_black = has(rules.black.people, subject.author);
  let channel_black = has(rules.black.channels, subject.room);
  let server_black = has(rules.black.servers, server2);
  let any_white = author_white || channel_white || server_white;
  let any_black = author_black || channel_black || server_black;
  if (rules.ignore_bots && subject.bot && !author_white) {
    return true;
  }

  if (rules.ignore_webhooks && subject.webhook && !author_white) {
    return true;
  }

  if (subject.ghost) {
    return false;
  }

  if (author_white) {
    return false;
  }

  if (author_black) {
    return true;
  }

  if (channel_white) {
    return false;
  }

  if (channel_black) {
    return true;
  }

  if (log_current) {
    return false;
  }

  if (any_white) {
    return false;
  }

  if (subject.from_cache && !rules.cache_from_servers && !h.is_empty(server2) && !server_white) {
    return true;
  }

  if (any_black && (!author_white || !channel_white)) {
    return true;
  }

  if (rules.ignore_muted_servers && !h.is_empty(server2) && h.contains(muted.servers, server2)) {
    return true;
  }

  if (rules.ignore_muted_channels && !h.is_empty(server2) && h.contains(muted.channels, channel)) {
    return true;
  }

  return false;
}
export class Ids {
  servers = [];
  channels = [];
  people = [];
}
export class Rules {
  log_deletes = false;
  log_edits = false;
  ignore_bots = false;
  ignore_webhooks = false;
  ignore_self = false;
  ignore_self_edits = false;
  ignore_muted_servers = false;
  ignore_muted_channels = false;
  always_dms = false;
  always_current = false;
  cache_from_servers = false;
  white = new Ids();
  black = new Ids();
}
export class World {
  current = undefined;
}
export class Muted {
  servers = [];
  channels = [];
}
export class Subject {
  room = "";
  author = "";
  own = false;
  bot = false;
  webhook = false;
  ghost = false;
  from_cache = false;
  edit = false;
}
