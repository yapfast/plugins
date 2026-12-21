import * as h from "../../kit/helpers";
import { is_dm, room_parts } from "../../kit/text";

export function has(list: string[], id: string) {
  return id.length !== 0 && list.some((item) => item === id);
}

/** Whether the message is left out of the log. */
export function shouldIgnore(rules: Rules, world: World, muted: Muted, subject: Subject) {
  if (subject.edit ? !rules.log_edits : !rules.log_deletes) return true;
  const entry = room_parts(subject.room) ?? ["", subject.room];
  const [server, channel] = entry;
  const nextServer = server === "@me" ? "" : server;
  const dm = is_dm(subject.room);
  const isCurrent = h.equal(world.current, subject.room);
  if (rules.ignore_self && subject.own) return true;
  if (subject.own && subject.edit && rules.ignore_self_edits) return true;
  if (rules.always_dms && dm) return false;
  const logCurrent = rules.always_current && isCurrent;
  const authorWhite = has(rules.white.people, subject.author);
  const channelWhite = has(rules.white.channels, subject.room);
  const serverWhite = has(rules.white.servers, nextServer);
  const authorBlack = has(rules.black.people, subject.author);
  const channelBlack = has(rules.black.channels, subject.room);
  const serverBlack = has(rules.black.servers, nextServer);
  const anyWhite = authorWhite || channelWhite || serverWhite;
  const anyBlack = authorBlack || channelBlack || serverBlack;
  if (rules.ignore_bots && subject.bot && !authorWhite) return true;
  if (rules.ignore_webhooks && subject.webhook && !authorWhite) return true;
  if (subject.ghost) return false;
  if (authorWhite) return false;
  if (authorBlack) return true;
  if (channelWhite) return false;
  if (channelBlack) return true;
  if (logCurrent) return false;
  if (anyWhite) return false;
  if (subject.from_cache && !rules.cache_from_servers && nextServer.length !== 0 && !serverWhite) return true;
  if (anyBlack && (!authorWhite || !channelWhite)) return true;
  if (rules.ignore_muted_servers && nextServer.length !== 0 && h.contains(muted.servers, nextServer))
    return true;
  return rules.ignore_muted_channels && nextServer.length !== 0 && h.contains(muted.channels, channel);
}

export class Ids {
  servers: string[] = [];
  channels: string[] = [];
  people: string[] = [];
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
  /** The conversation on screen. */
  current: string | undefined = undefined;
}

export class Muted {
  servers: string[] = [];
  channels: string[] = [];
}

export class Subject {
  room = "";
  author = "";
  own = false;
  bot = false;
  webhook = false;
  ghost = false;

  /** Known only from what the logger saw arrive, not from what Yapfast had loaded when it went (Enhanced's `isCachedByUs`). */
  from_cache = false;

  /** An edit rather than a deletion. */
  edit = false;
}
