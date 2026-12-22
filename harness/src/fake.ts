import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { Worker } from "./worker";
import { Upload, ok, type Answer, type Data } from "./parent";
import { room_view } from "./real";
import { tree_fits } from "./validate";

export const root = () => path.resolve(import.meta.dir, "../..");
export const folder = (name: string) => path.join(root(), "packages", name);
function initial(s: Data) {
  if ("default" in s) return s.default;
  switch (s.type) {
    case "bool":
      return false;
    case "list":
      return [];
    case "string":
      return "";
    case "select":
      return s.options[0]?.value ?? s.options[0];
    case "slider":
    case "number":
    case "integer":
      return s.min ?? 0;
    default:
      return null;
  }
}
export class Builder {
  settings: Data = Object.create(null);
  storage: Data = Object.create(null);
  answers: Record<string, Answer> = Object.create(null);
  open?: string;
  running = false;
  constructor(public name: string) {}
  setting(key: string, value: any) {
    this.settings[key] = value;
    return this;
  }
  stored(key: string, value: any) {
    this.storage[key] = value;
    return this;
  }
  answer(method: string, answer: Answer) {
    this.answers[method] = answer;
    return this;
  }
  person_volume(percent: number, muted: boolean) {
    return this.answer("voice.person_volume", () => ok({ percent, muted }));
  }
  server_details(details: Data) {
    return this.answer("servers.details", () =>
      ok({ roles: [], emojis: [], stickers: [], permissions: "0", ...details }),
    );
  }
  reactors(people: Data[]) {
    return this.answer("discord.reaction_users", () => ok(people));
  }
  unfurls(embeds: (url: string) => any[]) {
    return this.answer("discord.unfurl", (p) =>
      ok({ links: p.urls.map((url: string) => ({ url, embeds: embeds(url) })), other: [] }),
    );
  }
  room_overwrites(overwrites: Data[], permissions: string, hidden: boolean) {
    return this.answer("rooms.overwrites", () => ok({ overwrites, permissions, hidden }));
  }
  hidden_rooms(rooms: Data[]) {
    return this.answer("rooms.hidden", () => ok(rooms));
  }
  invite_info(info: Data) {
    return this.answer("invites.get", (p) => ok({ ...info, code: p.code }));
  }
  invite_card(card: Data) {
    return this.answer("discord.invite", (p) => ok({ ...card, code: p.code }));
  }
  new_invite(code: string) {
    return this.answer("invites.create", () => ok({ code, url: "https://discord.gg/" + code }));
  }
  created_channel(room: string) {
    return this.answer("channels.create", () => ok({ room }));
  }
  later_true(methods: string[]) {
    for (const m of methods) this.answer(m, () => ok(true));
    return this;
  }
  moderation_ok() {
    return this.later_true(["discord.moderate", "servers.arrange"]);
  }
  room_open(room: string) {
    this.open = room;
    return this;
  }
  running_clock() {
    this.running = true;
    return this;
  }
  async start() {
    const dir = fs.realpathSync(folder(this.name));
    const manifest = await Bun.file(path.join(dir, "yapfast-plugin.json")).json();
    const settings = Object.fromEntries((manifest.settings ?? []).map((s: Data) => [s.key, initial(s)]));
    const fake = new Fake(manifest, Object.assign(settings, this.settings), this.storage, this.answers);
    await fake.activate(dir, this);
    return fake;
  }
}

export class Fake extends Worker {
  private running = false;
  decorations: Data = Object.create(null);
  answers_kept: Data[] = [];
  async activate(dir: string, builder: Builder) {
    this.running = builder.running;
    if (this.running) this.clock_ms = Date.now();
    await this.launch(dir);
    const script = fs.realpathSync(path.join(dir, this.manifest.script));
    const script_sha256 = new Bun.CryptoHasher("sha256").update(await Bun.file(script).bytes()).digest("hex");
    this.kept();
    await this.exchange(
      {
        t: "activate",
        plugin: this.id,
        load: { script, script_sha256, memory_pages: this.manifest.limits?.memory_pages ?? 256 },
      },
      "activated",
    );
    const listens = this.manifest.activation?.on?.includes("event:room_selected") && this.has("servers.read");
    if (builder.open) assert(listens, "startup room needs servers.read and event:room_selected");
    if (listens) {
      const view = builder.open
        ? room_view(builder.open, builder.open.split(":").at(-1))
        : this.answers["rooms.selected"]?.({})?.ok;
      if (typeof view?.id === "string")
        await this.event("room_selected", view.id, null, false, { ...view, start: true });
    }
  }
  private kept() {
    this.request({
      t: "kept",
      plugin: this.id,
      settings: this.settings,
      storage: this.has("storage") ? this.storage : undefined,
    });
  }
  async finish(method: string, answer: any) {
    const at = this.queued.findIndex((c) => c.method === method);
    assert(at >= 0, "No pending " + method + " among " + this.methods());
    const [{ call, payload }] = this.queued.splice(at, 1);
    await this.deliver(call, answer);
    return payload;
  }
  private async deliver(call: number, answer: any) {
    this.request({ t: "return", plugin: this.id, call, answer }, 3);
    await this.drain();
  }
  async tick(timer: string) {
    this.request({ t: "kick", plugin: this.id, timer });
    await this.drain();
  }
  async change(changed: Data) {
    Object.assign(this.settings, changed);
    this.kept();
    if (this.watch != null) await this.deliver(this.watch, ok({ changed }));
  }
  async event(kind: string, room: string | null, author: string | null, own: boolean, payload: any) {
    if (this.running) this.clock_ms += 1250;
    await this.events([{ kind, network: "discord", at: this.clock_ms, room, author, own, payload }]);
  }
  async events(events: Data[]) {
    assert(events.length <= 64, `Bridge batch exceeds 64 events (${events.length} received)`);
    await this.exchange({ t: "event", plugin: this.id, events }, "event_done");
  }
  async profile_open(person: string, server: string | null, large = false) {
    this.assert_may_see("profile_open", "people.read");
    assert(this.manifest.activation.on.includes("event:profile_open"));
    await this.event("profile_open", server ? "discord:" + server + ":1" : null, null, false, {
      person,
      server,
      large,
      beside_dm: false,
    });
  }
  profile_open_full(person: string, server: string | null) {
    return this.profile_open(person, server, true);
  }
  async hook(hook: string, subject: Data) {
    const blockers = this.manifest.on_failure === "block" ? [this.id] : [];
    const done = await this.exchange(
      { t: "hook", chain: [this.id], blockers, request: { hook, subject } },
      "hook_done",
    );
    assert(!done.failures?.length, JSON.stringify(done.failures));
    return done.outcome;
  }
  send(room: string, body: string) {
    return this.hook("message_pre_send", { draft: { room, body, attachments: [] } });
  }
  send_reply(room: string, body: string, reply_to: string, reply_ping: boolean) {
    return this.hook("message_pre_send", { draft: { room, body, attachments: [], reply_to, reply_ping } });
  }
  notification(subject: Data) {
    this.assert_may_see("notification_pre_show", "notifications.intercept");
    return this.hook("notification_pre_show", {
      notification: {
        room: "discord:1:2",
        message: "d:3",
        author: "4",
        author_name: "Ann",
        title: "Ann in #general (Server)",
        body: "hi",
        mention: false,
        direct: false,
        dnd: false,
        show: true,
        ...subject,
      },
    });
  }
  activity_pre_publish(activity: any) {
    this.assert_may_see("activity_pre_publish", "presence.write");
    return this.hook("activity_pre_publish", { activity });
  }
  private assert_may_see(kind: string, capability: string) {
    assert(this.has(capability), kind + " requires " + capability);
  }
  command(name: string, options: any) {
    return this.command_in(name, options, "discord:1:2");
  }
  async command_in(name: string, options: any, room: string) {
    return (await this.exchange({ t: "command", plugin: this.id, command: { name, options, room } }, "command_done"))
      .outcome;
  }
  async input(input: Data) {
    this.request({ t: "input", plugin: this.id, input });
    await this.drain();
  }
  menu(action: string, target: string) {
    return this.menu_with(action, target, null, null);
  }
  menu_with(action: string, target: string, room: string | null, emoji: Data | null) {
    return this.input({ kind: "menu", action, target, room: room ?? undefined, emoji: emoji ?? undefined });
  }
  menu_in = this.menu_with;
  click(slot: string, id: string, subject: string) {
    return this.set_widget(slot, id, "", subject);
  }
  set_widget(slot: string, id: string, value: string, subject: string) {
    return this.input({ kind: "widget", slot, id, value, subject });
  }
  decorate(room: string, message: string, author: string, body: string, own: boolean) {
    return this.decorate_row(room, message, author, body, own, false, []);
  }
  decorate_row(
    room: string,
    message: string,
    author: string,
    body: string,
    own: boolean,
    pinned: boolean,
    stickers: string[],
  ) {
    return this.decorate_request({
      room,
      message,
      author,
      author_name: author,
      body,
      body_raw: body,
      own,
      pinned,
      stickers,
    });
  }
  async decorate_request(request: Data): Promise<any> {
    const { t, plugin, message, ...decoration } = await this.exchange(
      { t: "decorate", plugin: this.id, request },
      "decorated",
    );
    if (decoration.tree != null) tree_fits(decoration.tree);
    if (!Object.keys(decoration).length) {
      delete this.decorations[request.message];
      return null;
    }
    this.decorations[request.message] = { ...decoration, body: request.body ?? "" };
    return decoration;
  }
  async identity(person: string, server: string | null, name: string) {
    const { identity } = await this.exchange(
      { t: "identity", plugin: this.id, request: { person, server, name, username: name, own: false } },
      "identity",
    );
    if (identity != null) this.answers_kept.push({ identity, person });
    return identity ?? null;
  }
  upload(room: string, name: string, bytes: number, upload: number) {
    return this.hook("attachment_pre_upload", { attachment: { room, name, bytes, upload } });
  }
  async upload_file(room: string, name: string, content_type: string, bytes: Uint8Array | number[], upload: number) {
    const file = (this.uploads[upload] = new Upload(name, Buffer.from(bytes)));
    const outcome = await this.hook("attachment_pre_upload", {
      attachment: { room, name, bytes: bytes.length, content_type, upload },
    });
    file.held = outcome?.changed?.attachment?.hold === true;
    return outcome;
  }
  async code_block(language: string | null, text: string) {
    const { spans } = await this.exchange(
      { t: "code_block", plugin: this.id, request: { block: "b1", language, text } },
      "code_block",
    );
    if (spans != null) this.answers_kept.push({ code: text, language, spans });
    return spans ?? null;
  }
  member(member: string, name: string, bot: boolean, roles: string[]) {
    return this.member_with(member, name, bot, roles, [], false, "0");
  }
  member_with(
    member: string,
    name: string,
    bot: boolean,
    roles: string[],
    role_names: string[],
    owner: boolean,
    permissions: string,
  ) {
    return this.member_in("s1", member, name, bot, roles, role_names, owner, permissions);
  }
  async member_in(
    server: string,
    member: string,
    name: string,
    bot: boolean,
    roles: string[],
    role_names: string[],
    owner: boolean,
    permissions: string,
  ) {
    const { badge } = await this.exchange(
      {
        t: "decorate_member",
        plugin: this.id,
        request: {
          server,
          room: "discord:" + server + ":1",
          member,
          name,
          own: false,
          bot,
          roles,
          role_names,
          owner,
          permissions,
        },
      },
      "member_decorated",
    );
    if (badge != null) this.answers_kept.push({ badge, member, name });
    return badge ?? null;
  }
  keep_drawings(name: string) {
    const out = path.join(root(), "harness/out");
    fs.mkdirSync(out, { recursive: true });
    const slots = { ...this.slots };
    for (const [key, drawings] of Object.entries(this.person_slots)) slots[key] ??= Object.values(drawings).at(-1);
    fs.writeFileSync(
      path.join(out, name + ".json"),
      JSON.stringify(
        {
          plugin: this.id,
          slots,
          person_slots: this.person_slots,
          decorations: this.decorations,
          answers: this.answers_kept,
          toasts: this.toasts,
          notices: this.notices,
        },
        null,
        2,
      ),
    );
  }
  // The client inputs and events the parent sends.
  async message_click(room: string, message: string, clicks: number, own: boolean, keys: string[]) {
    this.assert_may_see("message_click", "messages.read");
    const held = (key: string) => keys.includes(key);
    await this.event("message_click", room, null, own, {
      message: message,
      clicks: clicks,
      own: own,
      ctrl: held("ctrl"),
      shift: held("shift"),
      alt: held("alt"),
      meta: held("meta"),
    });
  }

  // An emoji, sticker or GIF picked (`expression_pick`): `kind` `emoji`,
  // `sticker` or `gif`; `inserted` when it went into the composer.
  async expression_pick(room: string, kind: string, id: string, name: string, url: string | null, inserted: boolean) {
    this.assert_may_see("expression_pick", "drafts.read");
    const payload: Data = { kind: kind, id: id, name: name, inserted: inserted };
    {
      if (url != null) {
        payload["url"] = url;
      }
    }
    await this.event("expression_pick", room, null, true, payload);
  }

  // A picture opened or a video, sound file or voice message started
  // (`media_open`): `kind` `image`, `video`, `audio` or `voice`.
  async media_open(room: string, kind: string, message: string, index: number, url: string) {
    this.assert_may_see("media_open", "media.read");
    await this.event("media_open", room, null, false, {
      kind: kind,
      message: message,
      index: index,
      url: url,
      name: url.split("/").at(-1) ?? "",
    });
  }

  // Someone reacted (`added`) or took theirs back: `reaction_add` /
  // `reaction_remove` with `{ message, key, emoji, person }`, `person` also
  // the event's author.
  async reaction(room: string, message: string, emoji: string, person: string, added: boolean) {
    this.assert_may_see("reaction_add", "messages.read");
    const kind = added ? "reaction_add" : "reaction_remove";
    await this.event(kind, room, person, false, { message: message, key: emoji, emoji: emoji, person: person });
  }

  // Select a room before sending the corresponding event.
  async select_room(room: string) {
    this.api.open_room = room;
    await this.event("room_selected", room, null, false, { room: room });
  }

  // The panel beside the conversation changed (`beside_change`).
  async beside_change(room: string | null, split: boolean) {
    this.assert_may_see("beside_change", "servers.read");
    this.api.beside = room;
    const open = this.api.open_room;
    await this.event("beside_change", open, null, false, { room: room, split: split, open: open });
  }

  // Typing moved into the composer of the room in split view, or out of it
  // (`beside_focus`).
  async beside_focus(beside: boolean) {
    this.assert_may_see("beside_focus", "servers.read");
    const room = this.api.beside;
    await this.event("beside_focus", room, null, false, { beside: beside, room: room });
  }

  // A pane the plugin folds unrolled, folded, was pinned or unpinned
  // (`pane_fold`).
  async pane_fold(pane: string, open: boolean, pinned: boolean) {
    this.assert_may_see("pane_fold", "servers.read");
    await this.event("pane_fold", null, null, false, { pane: pane, open: open, pinned: pinned });
  }

  // A sidebar row dragged onto a drop zone the manifest's `row_drags` names
  // and let go there (`row_drop`).
  async row_drop(room: string, zone: string) {
    assert(this.has("channels.decorate"), `\`row_drop\` only reaches a plugin with \`channels.decorate\``);
    const named = this.manifest.row_drags.includes(zone);
    assert(named, `the manifest's \`row_drags\` doesn't name \`${zone}\``);
    await this.input({ kind: "row_drop", room: room, zone: zone });
  }

  // Someone came into a call the sidebar lists (`voice_join`).
  async voice_join(room: string, person: string, name: string) {
    this.assert_may_see("voice_join", "voice.read");
    await this.event("voice_join", room, person, false, { person: person, name: name, room: room });
  }

  // Someone left one (`voice_leave`).
  async voice_leave(room: string, person: string) {
    this.assert_may_see("voice_leave", "voice.read");
    await this.event("voice_leave", room, person, false, { person: person, room: room });
  }

  // The rail's list changed (`folders_change`); `servers.folders` answers it from now.
  async folders_change(entries: Data[]) {
    this.assert_may_see("folders_change", "servers.read");
    this.api.rail = structuredClone(entries);
    await this.event("folders_change", null, null, false, { entries: entries });
  }

  // A sidebar row taken by the manifest's `row_clicks` (`ctrl`, `shift`,
  // `alt`, `ctrl+shift`, `middle`).
  async row_click(room: string, click: string) {
    assert(this.has("channels.decorate"), `\`row_click\` only reaches a plugin with \`channels.decorate\``);
    const named = this.manifest.row_clicks.includes(click);
    assert(named, `the manifest's \`row_clicks\` doesn't name \`${click}\``);
    await this.input({ kind: "row_click", room: room, click: click });
  }

  // A press on a row button the plugin put on a channel row (`person` for
  // someone's row under a voice channel).
  async row_button(button: string, room: string, person: string | null) {
    await this.input({ kind: "widget", slot: "channel.rows", id: button, value: person ?? "", subject: room });
  }

  // A click on a notification the plugin sent (`id` empty for a room-only one)
  // or on one of its buttons.
  async notification_click(id: string) {
    await this.input({ kind: "clicked", from: "notification", id: id });
  }

  // A click on a toast the plugin sent (`id` is the one it gave): the
  // person's gesture, which opens its room and closes that toast.
  async toast_click(id: string) {
    await this.input({ kind: "clicked", from: "toast", id: id });
  }

  // The person closed the plugin's last toast (or let it go): it hears `dismissed`.
  async toast_dismissed() {
    await this.input({ kind: "dismissed", slot: "toast" });
  }
}
