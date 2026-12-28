import assert from "node:assert/strict";
import { needs } from "./capabilities";
import * as check from "./validate";
import { AT } from "./real";
export type Data = Record<string, any>;
export type Answer = (payload: any) => any;
export const ok = (ok: any) => ({ ok });
export const denied = (reason: string) => ({ denied: { reason } });
export const pending = (tag: string) => ({ pending: { tag } });
export const base64 = (bytes: any) => Buffer.from(bytes).toString("base64");
export const unbase64 = (text: string) => Buffer.from(text, "base64");
export const local_offset_minutes = () => -new Date().getTimezoneOffset();
export const person = (id: string, name: string, avatar: string | null) => ({
  id,
  name,
  ...(avatar ? { avatar } : {}),
});
export const message = (room: string, id: string, author: Data, body: string, body_raw: string) => ({
  id,
  room,
  author,
  body,
  body_raw,
  at: AT,
});
export const http_text = (status: number, body: string) =>
  ok({
    status,
    headers: [["content-type", "application/json"]],
    url: "https://example.test/",
    bytes: Buffer.byteLength(body),
    body_base64: base64(body),
  });
// As the app answers a body too large for one frame: kept, and read in pieces.
export const http_kept = (body_id: number, body: string) =>
  ok({
    status: 200,
    headers: [["content-type", "application/json"]],
    url: "https://example.test/",
    bytes: Buffer.byteLength(body),
    body_id,
  });
export const http_piece = (body: string, offset: number) => {
  const all = Buffer.from(body);
  const end = Math.min(offset + 524288, all.length);
  return ok({ data_base64: base64(all.subarray(offset, end)), offset, bytes: all.length, eof: end === all.length });
};
export class Upload {
  written = Buffer.alloc(0);
  finished: Data | null = null;
  held = false;
  constructor(
    public name: string,
    public bytes: Buffer,
  ) {}
  sent() {
    return this.finished?.send === "replacement"
      ? this.written
      : this.finished?.send === "original"
        ? this.bytes
        : null;
  }
  handle(method: string, p: Data) {
    const offset = p.offset ?? 0;
    if (method === "uploads.read") {
      const bytes = p.replacement ? this.written : this.bytes;
      assert(offset <= bytes.length);
      const end = Math.min(offset + Math.min(p.length ?? 524288, 524288), bytes.length);
      return ok({
        data_base64: base64(bytes.subarray(offset, end)),
        offset,
        bytes: bytes.length,
        eof: end === bytes.length,
      });
    }
    assert(this.held, "upload was not held");
    if (method === "uploads.write") {
      assert.equal(offset, this.written.length);
      this.written = Buffer.concat([this.written, unbase64(p.data_base64)]);
      return ok({ written: this.written.length });
    }
    assert(p.send !== "replacement" || this.written.length, "empty replacement");
    this.finished = p;
    this.held = false;
    return ok(true);
  }
}

const deferred = new Set([
  "messages.suppress_embeds",
  "discord.unfurl",
  "messages.pin",
  "discord.reaction_users",
  "rooms.overwrites",
  "rooms.hidden",
  "relationships.add",
  "relationships.remove",
  "friends.invites",
  "friends.invite_create",
  "friends.invites_revoke",
  "channels.create",
  "channels.delete",
  "invites.create",
  "invites.get",
  "servers.set_invites_disabled",
  "http.fetch",
  "files.save",
  "files.open",
  "activity.set",
  "activity.clear",
  "profile.set",
  "messages.attach",
  "messages.search",
  "drafts.list",
  "account.sessions",
  "oauth.login",
  "oauth.token",
  "microphone.start",
  "messages.voice",
  "relationships.affinities",
]);

export class Parent {
  api = {
    rows: Object.create(null),
    open_room: null as string | null,
    beside: null as string | null,
    in_call: null as [string, boolean] | null,
    opened_invites: [] as string[],
    moderated: [] as Data[],
    rail: [] as Data[],
    notifications: [] as Data[],
    focus: null as string | null,
    beside_dot: false,
    folds: null as Data | null,
    pins: [] as [string, boolean][],
  };
  slots: Data = Object.create(null);
  person_slots: Data = Object.create(null);
  places: Data = Object.create(null);
  uploads: Record<number, Upload> = Object.create(null);
  toasts: string[] = [];
  toast_cards: Data[] = [];
  notices: string[] = [];
  logs: string[] = [];
  refusals: string[] = [];
  picker_options: Data | null = null;
  media_options: Data | null = null;
  time_options: Data | null = null;
  suggestions: Data[] = [];
  clock_ms: number = AT;
  watch?: number;
  calls: { method: string; payload: any }[] = [];
  protected queued: { call: number; method: string; payload: any }[] = [];
  constructor(
    public manifest: Data,
    public settings: Data,
    public storage: Data,
    protected answers: Record<string, Answer>,
  ) {}
  get id(): string {
    return this.manifest.id;
  }
  has(cap: string) {
    return this.manifest.permissions?.capabilities?.includes(cap) ?? false;
  }
  place(place: string, id: string) {
    return this.places[place + ":" + id];
  }
  row(room: string, person: string | null) {
    return this.api.rows[person == null ? room : room + "|" + person];
  }
  person_slot(slot: string, person: string) {
    return this.person_slots[slot]?.[person];
  }
  methods() {
    return this.calls.map((c) => c.method);
  }
  called_with(method: string) {
    return this.calls.filter((c) => c.method === method).map((c) => c.payload);
  }
  last(method: string) {
    const c = this.calls.findLast((c) => c.method === method);
    assert(c, "No " + method + " among " + this.methods());
    return c.payload;
  }
  waiting(method: string) {
    return this.queued.filter((c) => c.method === method).map((c) => c.payload);
  }
  clear() {
    this.calls.length = 0;
  }
  assert_clean() {
    assert.deepEqual(this.refusals, []);
    assert.deepEqual(
      this.logs.filter((x) => x.startsWith("error")),
      [],
    );
  }
  protected answer(call: number, method: string, payload: any) {
    this.calls.push({ method, payload });
    const cap = needs(method, payload);
    const allowed =
      (this.has("voice.control") &&
        (method === "voice.stop_live" || (method === "voice.set_camera" && payload?.on === false))) ||
      (method === "ui.picker_options" && !Object.keys(payload ?? {}).length && this.has("messages.intercept")) ||
      (cap === "network" &&
        (this.has("net.any") ||
          (method === "http.fetch" &&
            this.has("voice.soundboard") &&
            /^https:\/\/cdn\.discordapp\.com\/soundboard-sounds\/\d{1,20}$/.test(payload.url))));
    if (cap && !this.has(cap) && !allowed) {
      const reason = method + " needs the " + cap + " capability";
      this.refusals.push(reason);
      return denied(reason);
    }
    if (method === "clipboard.write" && Buffer.byteLength(payload.text ?? "") > 1048576) {
      const message = "clipboard.write takes at most 1048576 bytes of text";
      this.refusals.push(message);
      return { error: { message } };
    }
    // Let assertions inside test callbacks fail the test directly.
    const answer = Object.hasOwn(this.answers, method)
      ? this.answers[method](payload)
      : this.respond(call, method, payload ?? {});
    if (answer?.pending) this.queued.push({ call, method, payload });
    return answer;
  }
  private respond(call: number, method: string, p: Data): any {
    try {
      const { key = "", slot, person, room } = p;
      const api = this.api;
      const drawn = ok({ drawn: true });
      const later = pending(String(call));
      switch (method) {
        case "storage.get":
          return ok(this.storage[key] ?? null);
        case "storage.set":
          this.storage[key] = p.value;
          break;
        case "storage.delete":
          delete this.storage[key];
          break;
        case "storage.list":
          return ok(
            Object.keys(this.storage)
              .filter((k) => k.startsWith(p.prefix ?? ""))
              .sort(),
          );
        case "storage.clear":
          this.storage = Object.create(null);
          break;
        case "uploads.read":
        case "uploads.write":
        case "uploads.finish":
          return this.uploads[p.upload].handle(method, p);
        case "settings.get":
          return ok(this.settings[key] ?? null);
        case "settings.on_change":
          this.watch = call;
          return later;
        case "ui.set_slot":
        case "ui.clear_slot":
        case "ui.open_dialog": {
          if (method !== "ui.clear_slot") check.tree_fits(p.tree);
          if (person != null) assert(["profile.badges", "profile.section"].includes(slot));
          if (method === "ui.open_dialog") this.slots.dialog = p.tree;
          else if (method === "ui.clear_slot") {
            if (person != null) delete this.person_slots[slot]?.[person];
            else {
              delete this.slots[slot];
              delete this.person_slots[slot];
            }
          } else if (person != null) {
            const drawings = (this.person_slots[slot] ??= Object.create(null));
            drawings[person] = p.tree;
            if (Object.keys(drawings).length > 32) delete drawings[Object.keys(drawings).sort()[0]];
          } else this.slots[slot] = p.tree;
          return drawn;
        }
        case "ui.set_tabs":
          this.slots.tabs = p;
          break;
        case "ui.clear_tabs":
          delete this.slots.tabs;
          break;
        case "ui.set_column":
          this.slots["rail.column"] = p;
          break;
        case "ui.clear_column":
          delete this.slots["rail.column"];
          break;
        case "ui.mark_place": {
          const at = p.place + ":" + (p.id?.trim() ?? "");
          if (check.place(p, this.manifest, this.has("ui.modify"))) this.places[at] = p;
          else delete this.places[at];
          break;
        }
        case "ui.clear_places":
          for (const at of Object.keys(this.places)) {
            const i = at.indexOf(":");
            if ((p.place == null || p.place === at.slice(0, i)) && (p.id == null || p.id === at.slice(i + 1)))
              delete this.places[at];
          }
          break;
        case "ui.picker_options":
          this.picker_options = check.options_fit(method, p);
          break;
        case "ui.media_options":
          this.media_options = check.options_fit(method, p);
          break;
        case "ui.time_options":
          this.time_options = check.options_fit(method, p);
          break;
        case "ui.set_suggestions":
          this.suggestions = check.suggestions_fit(p);
          break;
        case "discord.unfurl":
          check.unfurl_fits(p);
          return later;
        case "voice.set_person_volume":
          assert(Number.isInteger(p.percent) && p.percent >= 0 && p.percent <= 400);
          break;
        case "voice.person_volume":
          return ok({ percent: 100, muted: false });
        case "ui.toast":
          check.toast_fits(p);
          this.toasts.push(p.text ?? "");
          this.toast_cards.push(p);
          return drawn;
        case "ui.notice":
          assert(Object.keys(p).every((k) => ["text", "icon"].includes(k)));
          this.notices.push(p.text ?? "");
          return drawn;
        case "app.now":
          return ok(this.clock_ms);
        case "app.version":
          return ok({ version: "0.0.0-ports", major: 0, minor: 0, patch: 0 });
        case "app.locale":
          return ok({ locale: "en-GB", utc_offset_minutes: local_offset_minutes() });
        case "composer.get_draft":
          return ok("");
        case "ui.mark_row": {
          check.row_fits(p);
          const at = person == null ? room : room + "|" + person;
          if (p.badges?.length || p.buttons?.length || p.tooltip || p.hidden) api.rows[at] = p;
          else delete api.rows[at];
          return drawn;
        }
        case "ui.clear_rows":
          for (const at of Object.keys(api.rows)) if (room == null || at.split("|")[0] === room) delete api.rows[at];
          return drawn;
        case "ui.open_beside":
          assert(api.open_room && api.open_room !== room);
          api.beside = room;
          break;
        case "ui.close_beside": {
          const open = api.beside != null;
          api.beside = null;
          return ok(open);
        }
        case "ui.focus_beside":
          assert(api.beside && ["beside", "main", "other"].includes(p.to));
          api.focus = p.to;
          break;
        case "ui.mark_beside":
          api.beside_dot = p.dot ?? false;
          break;
        case "ui.fold_panes":
          for (const fold of [p.sidebar, p.members]) {
            if (!fold) continue;
            if (fold.width != null) assert(fold.width >= 24 && fold.width <= 96);
            assert((fold.open_ms ?? 0) <= 1000 && (fold.close_ms ?? 0) <= 1500 && (fold.animate_ms ?? 0) <= 1000);
          }
          api.folds = p.sidebar || p.members ? p : null;
          break;
        case "ui.pin_pane":
          assert(["sidebar", "members"].includes(p.pane) && api.folds?.[p.pane]);
          api.pins.push([p.pane, p.pinned ?? false]);
          break;
        case "ui.swap_beside":
          assert(api.open_room && api.beside);
          [api.open_room, api.beside] = [api.beside, api.open_room];
          break;
        case "voice.join":
          assert(room);
          api.in_call = [room, p.video ?? false];
          break;
        case "voice.leave": {
          const connected = api.in_call != null;
          api.in_call = null;
          return ok(connected);
        }
        case "ui.open_invite":
          assert(p.code);
          api.opened_invites.push(p.code);
          break;
        case "discord.invite":
          assert(p.code);
          return later;
        case "discord.moderate":
          check.moderation_fits(p);
          api.moderated.push(p);
          return later;
        case "servers.folders":
          return ok(api.rail);
        case "servers.arrange":
          check.arrange_fits(p);
          api.rail = p.entries;
          return later;
        case "notify.send":
          check.notification_fits(p);
          api.notifications.push(p);
          break;
        default:
          if (deferred.has(method)) return later;
      }
      return ok(true);
    } catch (error) {
      const message = method + ": " + String(error);
      if (method.startsWith("uploads.")) return { error: { message } };
      this.refusals.push(message);
      return ["ui.set_slot", "ui.clear_slot", "ui.open_dialog"].includes(method)
        ? ok({ drawn: false, reason: message })
        : { error: { message } };
    }
  }
}
