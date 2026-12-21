import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as requestLib from "../../kit/request";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export const BOARD = "s:board";
export const SOUNDBOARD_PLAY = "voice.soundboard_play";
export const MOST_BYTES = 761_856;
export const PIECE = 512 * 1024;
export function sound_file(id) {
  return `https://cdn.discordapp.com/soundboard-sounds/${id}`;
}
export function server_of(room) {
  try {
    let value1 = h.requireValue(h.split_once(h.requireValue(h.strip_prefix(room, "discord:")), ":"));
    let server = value1[0];
    return !h.equal(server, "@me") ? (() => server)() : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}
export function choice(call, rules) {
  return h.map_or(
    h.otherwise(
      h.find(h.iter(rules), (rule) => !rule.server && h.equal(rule.place, call.room)),
      () => h.find(h.iter(rules), (rule) => rule.server && h.equal(rule.place, call.server)),
    ),
    "pool",
    (rule) => h.as_str(rule.sound),
  );
}
export function pick(pool, turns, turn, seed) {
  if (h.is_empty(pool)) {
    return undefined;
  }

  let at2;
  if (turns) {
    at2 = h.integer(turn) % h.len(pool);
  } else {
    let x = seed ^ 0x9e37_79b9_7f4a_7c15;
    x ^= x >> 33;
    x = h.wrapping_mul(x, 0xff51_afd7_ed55_8ccd);
    x ^= x >> 33;
    at2 = h.integer((x >>> 0) % h.integer(h.len(pool)));
  }

  return h.get(pool, at2);
}
export function playable(name, kind, bytes) {
  let lower = name.toLowerCase();
  let sound =
    h.starts_with(kind, "audio/") ||
    h.any(h.iter([".wav", ".ogg", ".mp3"]), (ext) => h.ends_with(lower, ext));
  if (!sound) {
    return h.error(`${name} isn't a WAV, Ogg or MP3 sound`);
  }

  if (bytes > MOST_BYTES) {
    return h.error(
      `${name} is ${h.div_ceil(bytes, 1024)} KB: Yapfast plays a plugin's sound up to ${Math.trunc(MOST_BYTES / 1024)} KB (and 10 seconds), so pick a shorter one`,
    );
  }

  return undefined;
}
export function shown(name) {
  return h.strip_prefix(name, "🔊 ") ?? name;
}
export function rules_empty(rows) {
  rows = h.append(
    rows,
    uiLib.row([
      uiLib.muted(
        "None yet, so every call plays the sounds that are on. Add a server or a channel to give it its own sound or silence.",
      ),
    ]),
  );
}
export class Sound {
  key = "";
  name = "";
}
export class Rule {
  place = "";
  name = "";
  server = false;
  sound = "";
  static read(value) {
    try {
      return Object.assign(new Rule(), {
        place: h.requireValue(h.as_str(value?.["place"])),
        name: h.as_str(value?.["name"]) ?? "",
        server: h.equal(value?.["server"], true),
        sound: h.as_str(value?.["sound"]) ?? "pool",
      });
    } catch (error) {
      return h.propagate(error);
    }
  }
  $write() {
    return { place: this.place, name: this.name, server: this.server, sound: this.sound };
  }
}
export class Call {
  room = "";
  name = "";
  server = undefined;
  deafened = false;
  static read(value) {
    try {
      let room = h.requireValue(h.as_str(value?.["room"]));
      return Object.assign(new Call(), {
        server: h.otherwise(h.map(h.as_str(value?.["server"]), h.to_owned), () => server_of(room)),
        name: h.as_str(value?.["name"]) ?? "",
        deafened: h.equal(value?.["deafened"], true),
        room: room,
      });
    } catch (error) {
      return h.propagate(error);
    }
  }
  $dm() {
    return this.server == null;
  }
}
export class Exit {
  host = new hostLib.Host();
  call = undefined;
  servers = [];
  icons = Object.create(null);
  choosing = Object.create(null);
  reading = undefined;
  sounded = undefined;
  $sounds() {
    let id = this.host.string("sound_id");
    let name3;
    if (h.is_empty(id.trim())) {
      name3 = "Soundboard sound (set its ID)";
    } else {
      name3 = `Soundboard sound ${id.trim()}`;
    }

    let out = [Object.assign(new Sound(), { key: BOARD, name: name3 })];
    for (const item4 of h.items(
      h.and_then(hostLib.get(this.host, "files"), (v) => h.clone(h.as_array(v))) ?? [],
    )) {
      let file = item4;
      {
        let value5;
        let id6;
        let name7;
        if (
          ((value5 = [h.as_u64(file?.["id"]), h.as_str(file?.["name"])]),
          value5[0] != null && value5[1] != null) &&
          ((id6 = value5[0]), true) &&
          ((name7 = value5[1]), true)
        ) {
          out = h.append(out, Object.assign(new Sound(), { key: `f:${id6}`, name: name7 }));
        }
      }
    }
    return out;
  }
  $pool() {
    let known = h.collect(h.map(h.iter(this.$sounds()), (sound) => sound.key));
    let pool8;
    {
      const value9 = hostLib.get(this.host, "pool");
      if (value9 != null && Array.isArray(value9)) {
        let keys = value9;
        pool8 = h.collect(h.filter_map(h.iter(keys), (key) => h.map(h.as_str(key), h.to_owned)));
      } else {
        pool8 = [BOARD];
      }
    }
    return h.collect(h.filter(h.iter(pool8), (key) => h.contains(known, key)));
  }
  $rules() {
    const value10 = hostLib.get(this.host, "rules");
    if (value10 != null && Array.isArray(value10)) {
      let rules = value10;
      return h.collect(h.filter_map(h.iter(rules), Rule.read));
    } else {
      return [];
    }
  }
  $put_rules(rules) {
    let value = h.collect(h.map(h.iter(rules), (v) => v.$write()));
    hostLib.put(this.host, "rules", value);
  }
  $play(key, into_call) {
    let volume = h.clamp(hostLib.integer(this.host, "volume"), 0, 100);
    if (h.equal(key, BOARD)) {
      if (into_call) {
        this.$play_board();
      }
    } else {
      let id = h.strip_prefix(key, "f:");
      if (id != null) {
        const value12 = hostLib.get(this.host, `file.${id}`);
        if (value12 != null) {
          let bytes = value12;
          hostLib.post("audio.play", { sound_base64: bytes, volume: volume });
        } else if (value12 == null) {
          uiLib.toast("Couldn't play that sound: its file is gone, so add it again");
        }
      }
    }
  }
  $play_board() {
    let id = this.host.string("sound_id").trim();
    if (h.is_empty(id)) {
      return;
    }

    let guild = this.host.string("sound_guild");
    let guild13 = textLib.server_id(guild.trim());
    let payload = { sound: id };
    if (!h.is_empty(guild13)) {
      payload["server"] = guild13;
    }

    let answer = requestLib.Request.new_(SOUNDBOARD_PLAY, payload).$call();
    if (requestLib.refusal(answer) != null) {
      uiLib.toast("Oops! Something went wrong.");
    }
  }
  $leaving(room) {
    let call14;
    {
      const value15 = this.call;
      if (
        value15 != null &&
        (() => {
          let call = value15;
          return h.equal(call.room, room);
        })()
      ) {
        let call = value15;
        call14 = h.clone(call);
      } else {
        call14 = Object.assign(new Call(), { room: room, server: server_of(room) });
      }
    }
    this.sounded = h.clone(call14.room);
    this.$left_as(call14, true);
  }
  $left(left) {
    if (
      h.is_some_and(
        h.take(this.sounded, (v) => (this.sounded = undefined)),
        (room) => h.equal(room, left.room),
      )
    ) {
      return;
    }

    this.$left_as(left, false);
  }
  $left_as(left, into_call) {
    if (left.deafened && !this.host.boolean("deafened")) {
      return;
    }

    if (left.$dm() && !this.host.boolean("dm_calls")) {
      return;
    }

    let rules = this.$rules();
    let known = h.collect(h.map(h.iter(this.$sounds()), (sound) => sound.key));
    let key16;
    {
      const value17 = choice(left, rules);
      if (value17 === "silent") {
        return;
      } else if (value17 === "pool") {
        let pool = this.$pool();
        let turns = h.equal(this.host.string("order"), "turns");
        let turn = hostLib.get(this.host, "turn") ?? 0;
        let value18 = h.clone(pick(pool, turns, turn, hostLib.now_ms()));
        if (!(value18 != null)) {
          return;
        }
        let key = value18;
        if (turns) {
          hostLib.put(this.host, "turn", turn + 1);
        }

        key16 = key;
      } else if (
        true &&
        (() => {
          let key = value17;
          return h.any(h.iter(known), (sound) => h.equal(sound, key));
        })()
      ) {
        let key = value17;
        key16 = key;
      } else {
        let pool = this.$pool();
        let value19 = h.clone(h.first(pool));
        if (!(value19 != null)) {
          return;
        }
        let key = value19;
        key16 = key;
      }
    }
    this.$play(key16, into_call);
  }
  $voice(payload) {
    let now = Call.read(payload);
    {
      let value20;
      let call;
      if (((value20 = now), value20 != null) && ((call = value20), true) && !call.$dm()) {
        this.$remember(call);
      }
    }
    let before = h.take(this.call, () => (this.call = h.clone(now)));
    {
      let call = now;
      if (call != null) {
        if (
          !h.equal(
            h.map(before, (was) => [was.room, was.deafened]),
            [call.room, call.deafened],
          )
        ) {
          let kept = { room: call.room, name: call.name, server: call.server, deafened: call.deafened };
          hostLib.put(this.host, "call", kept);
        }
      } else {
        if (before != null) {
          hostLib.remove(this.host, "call");
        }
      }
    }
    {
      const value22 = [before, now];
      if (value22[0] != null && value22[1] == null) {
        let was = value22[0];
        this.$left(was);
      } else if (
        value22[0] != null &&
        value22[1] != null &&
        (() => {
          let was = value22[0];
          let now23 = value22[1];
          return !h.equal(was.room, now23.room) && this.host.boolean("move");
        })()
      ) {
        let was = value22[0];
        let now23 = value22[1];
        this.$left(was);
      } else {
      }
    }
  }
  $remember(call) {
    let calls = h.and_then(hostLib.get(this.host, "calls"), (v) => h.clone(h.as_array(v))) ?? [];
    if (h.any(h.iter(calls), (known) => h.equal(known?.["id"], h.as_str(call.room)))) {
      return;
    }

    calls = h.append(calls, { id: call.room, name: call.name, server: call.server });
    if (h.len(calls) > 100) {
      h.remove(calls, 0);
    }

    hostLib.put(this.host, "calls", calls);
  }
  $icon(server) {
    return h.clone(h.get(this.icons, server)) ?? "";
  }
  $server_name(id) {
    return h.map(
      h.find(h.iter(this.servers), (arg25) => {
        let known = arg25[0];
        return h.equal(known, id);
      }),
      (arg24) => {
        let name = arg24[1];
        return h.clone(name);
      },
    );
  }
  $candidates(kind) {
    try {
      let taken = h.collect(h.map(h.iter(this.$rules()), (rule) => rule.place));
      let pool26;
      if (h.equal(kind, "server")) {
        pool26 = h.clone(this.servers);
      } else {
        pool26 = h.collect(
          h.filter_map(
            h.iter(h.and_then(hostLib.get(this.host, "calls"), (v) => h.clone(h.as_array(v))) ?? []),
            (call) => {
              try {
                let id = h.requireValue(h.as_str(call?.["id"]));
                let name = h.as_str(call?.["name"]) ?? "";
                let label27;
                {
                  const value28 = h.and_then(h.as_str(call?.["server"]), (server) =>
                    this.$server_name(server),
                  );
                  if (value28 != null) {
                    let server = value28;
                    label27 = `${name} · ${server}`;
                  } else if (value28 == null) {
                    label27 = name;
                  }
                }
                return [id, label27];
              } catch (error) {
                return h.propagate(error);
              }
            },
          ),
        );
      }

      let out = [];
      for (const item30 of h.items(
        h.filter(h.iter(pool26), (arg29) => {
          let id = arg29[0];
          return !h.contains(taken, id);
        }),
      )) {
        let id = item30[0];
        let label = item30[1];
        let label31;
        if (
          h.any(h.iter(out), (arg32) => {
            let l = arg32[1];
            return h.equal(l, label);
          })
        ) {
          label31 = `${label} (${id})`;
        } else {
          label31 = label;
        }

        out = h.append(out, [id, label31]);
      }
      h.truncate(out, 100);
      return out;
    } catch (error) {
      return h.propagate(error);
    }
  }
  $draw_page() {
    let sounds = this.$sounds();
    let pool = this.$pool();
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Plays a soundboard sound into the call when you disconnect from voice, so everyone there hears it. Files you add play on this computer only.",
        ),
      ]),
      uiLib.row([uiLib.settings_form(["sound_guild", "sound_id"])]),
      uiLib.row([uiLib.caption("Sounds")]),
      uiLib.row([uiLib.muted("The ones switched on play when you leave anywhere without a rule below.")]),
    ];
    for (const item33 of h.items(sounds)) {
      let sound = item33;
      let id = h.replace(sound.key, ":", "_");
      let cells = [uiLib.icon_button(`play.${id}`, "play", `Play ${sound.name}`)];
      if (h.starts_with(sound.key, "f:")) {
        cells = h.append(cells, uiLib.small(uiLib.ghost(`drop.${id}`, "Remove")));
      }

      cells = h.append(cells, uiLib.toggle(`pool.${id}`, "", h.contains(pool, sound.key)));
      let description34;
      if (h.starts_with(sound.key, "f:")) {
        description34 = "Your file";
      } else {
        description34 = "";
      }

      rows = h.append(rows, uiLib.row([uiLib.setting_with(sound.name, description34, cells)]));
    }
    if (h.is_empty(pool)) {
      rows = h.append(
        rows,
        uiLib.row([uiLib.muted("None is on, so leaving is silent except where a rule below picks a sound.")]),
      );
    }

    rows = h.append(
      rows,
      uiLib.row([
        uiLib.setting(
          "Add a sound file",
          "WAV, Ogg or MP3, up to 744 KB and 10 seconds. Kept in the plugin's storage.",
          uiLib.small(uiLib.secondary("import", "Choose a file…")),
        ),
      ]),
    );
    let rules = this.$rules();
    let caption35;
    if (h.is_empty(rules)) {
      caption35 = "Servers and channels";
    } else {
      caption35 = `Servers and channels · ${h.len(rules)}`;
    }

    rows = h.append(rows, uiLib.row([uiLib.caption(caption35)]));
    let options = ["The sounds that are on", "Silence"];
    options = h.extended(
      options,
      h.map(h.iter(sounds), (sound) => h.clone(sound.name)),
    );
    let labels = h.collect(h.map(h.iter(options), h.as_str));
    if (h.is_empty(rules)) {
      rules_empty(rows);
    }

    for (const item36 of h.items(h.enumerate(h.iter(rules)).take(30))) {
      let index = item36[0];
      let rule = item36[1];
      let chosen37;
      {
        const value38 = h.as_str(rule.sound);
        if (value38 === "pool") {
          chosen37 = h.clone(options[0]);
        } else if (value38 === "silent") {
          chosen37 = h.clone(options[1]);
        } else {
          let key = value38;
          chosen37 = h.map_or_else(
            h.find(h.iter(sounds), (sound) => h.equal(sound.key, key)),
            () => h.clone(options[0]),
            (sound) => h.clone(sound.name),
          );
        }
      }
      let server39;
      if (rule.server) {
        server39 = h.clone(rule.place);
      } else {
        server39 = server_of(rule.place);
      }

      rows = h.append(
        rows,
        uiLib.row([
          uiLib.list_row(
            h.map(server39, (server40) => this.$icon(server40)) ?? "",
            shown(rule.name),
            (() => {
              if (rule.server) {
                return "Server";
              } else {
                return "Voice channel";
              }
            })(),
            false,
            [uiLib.dropdown(`rule.${index}`, "", labels, chosen37), uiLib.ghost(`unrule.${index}`, "Remove")],
          ),
        ]),
      );
    }
    for (const item41 of h.items([
      ["server", "a server", "Reading your servers…"],
      [
        "channel",
        "a voice channel",
        "Voice channels show up here once you've been in them while the plugin runs.",
      ],
    ])) {
      let kind = item41[0];
      let singular = item41[1];
      let empty = item41[2];
      let candidates = this.$candidates(kind);
      if (h.is_empty(candidates)) {
        rows = h.append(rows, uiLib.row([uiLib.muted(empty)]));
        continue;
      }

      let options45 = h.collect(
        h.map(h.iter(candidates), (arg42) => {
          let id = arg42[0];
          let label = arg42[1];
          let server43;
          if (h.equal(kind, "server")) {
            server43 = h.clone(id);
          } else {
            server43 = server_of(id);
          }

          return [h.clone(label), h.map(server43, (server44) => this.$icon(server44)) ?? ""];
        }),
      );
      let labels47 = h.collect(
        h.map(h.iter(candidates), (arg46) => {
          let label = arg46[1];
          return h.as_str(label);
        }),
      );
      let chosen = h.otherwise(
        h.clone(h.filter(h.get(this.choosing, kind), (c) => h.contains(labels47, h.as_str(c)))),
        () => labels47[0],
      );
      let description48;
      if (h.equal(kind, "channel")) {
        description48 = "A channel's rule comes before its server's.";
      } else {
        description48 = "";
      }

      rows = h.append(
        rows,
        uiLib.row([
          uiLib.setting_with(`Add ${singular}`, description48, [
            uiLib.picker_with_icons(`pick.${kind}`, "", options45, chosen),
            uiLib.small(uiLib.secondary(`add.${kind}`, "Add")),
          ]),
        ]),
      );
    }
    rows = h.append(rows, uiLib.row([uiLib.caption("When and how loud")]));
    rows = h.append(
      rows,
      uiLib.row([uiLib.settings_form(["volume", "order", "deafened", "move", "dm_calls"])]),
    );
    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $page_input(id, value) {
    let key_of = (rest) => h.replacen(rest, "_", ":", 1);
    if (h.equal(id, "#opened")) {
      {
        let answer = this.host.ask("servers.list", {}, "servers");
        if (answer != null) {
          this.$reply("servers", answer);
        }
      }
      this.$draw_page();
      return;
    }

    if (h.equal(id, "import")) {
      {
        let answer = this.host.ask(
          "files.open",
          { title: "a sound to play when you leave voice", extensions: ["wav", "ogg", "mp3"] },
          "open",
        );
        if (answer != null) {
          this.$reply("open", answer);
        }
      }
      return;
    }

    {
      let rest = h.strip_prefix(id, "play.");
      if (rest != null) {
        let key = key_of(rest);
        if (h.equal(key, BOARD)) {
          this.$preview_board();
        } else {
          this.$play(key, false);
        }

        return;
      }
    }
    {
      let rest = h.strip_prefix(id, "pool.");
      if (rest != null) {
        let key = key_of(rest);
        let pool = this.$pool();
        h.retain(pool, (known) => !h.equal(known, key));
        if (h.equal(value, "true")) {
          pool = h.append(pool, key);
        }

        hostLib.put(this.host, "pool", pool);
      } else {
        let rest = h.strip_prefix(id, "drop.");
        if (rest != null) {
          let key = key_of(rest);
          {
            let n = h.strip_prefix(key, "f:");
            if (n != null) {
              let files = h.and_then(hostLib.get(this.host, "files"), (v) => h.clone(h.as_array(v))) ?? [];
              h.retain(
                files,
                (file) =>
                  !h.equal(
                    h.map(h.as_u64(file?.["id"]), (id55) => h.to_string(id55)),
                    n,
                  ),
              );
              hostLib.put(this.host, "files", files);
              hostLib.remove(this.host, `file.${n}`);
              let rules = this.$rules();
              for (const item56 of h.items(h.filter(h.iter(rules), (rule) => h.equal(rule.sound, key)))) {
                let rule = item56;
                rule.sound = "pool";
              }
              this.$put_rules(rules);
            }
          }
        } else {
          let kind = h.strip_prefix(id, "pick.");
          if (kind != null) {
            h.insert(this.choosing, kind, value);
            return;
          } else {
            let kind = h.strip_prefix(id, "add.");
            if (kind != null) {
              let candidates = this.$candidates(kind);
              let chosen = h.remove(this.choosing, kind);
              {
                let value59;
                let place;
                let label;
                if (
                  ((value59 =
                    h.find(h.iter(candidates), (arg60) => {
                      let label = arg60[1];
                      return h.equal(label, chosen);
                    }) ?? h.first(candidates)),
                  value59 != null) &&
                  ((place = value59[0]), true) &&
                  ((label = value59[1]), true)
                ) {
                  let rules = this.$rules();
                  rules = h.append(
                    rules,
                    Object.assign(new Rule(), {
                      place: h.clone(place),
                      name: h.clone(label),
                      server: h.equal(kind, "server"),
                      sound: "silent",
                    }),
                  );
                  this.$put_rules(rules);
                }
              }
            } else {
              let value61;
              let index;
              if (
                ((value61 = h.and_then(h.strip_prefix(id, "unrule."), (n) => h.ok(h.parse(n)))),
                value61 != null) &&
                ((index = value61), true)
              ) {
                let rules = this.$rules();
                if (index < h.len(rules)) {
                  h.remove(rules, index);
                  this.$put_rules(rules);
                }
              } else {
                let value62;
                let index;
                if (
                  ((value62 = h.and_then(h.strip_prefix(id, "rule."), (n) => h.ok(h.parse(n)))),
                  value62 != null) &&
                  ((index = value62), true)
                ) {
                  let sounds = this.$sounds();
                  let sound63;
                  {
                    const value64 = value;
                    if (value64 === "The sounds that are on") {
                      sound63 = "pool";
                    } else if (value64 === "Silence") {
                      sound63 = "silent";
                    } else {
                      let name = value64;
                      {
                        const value65 = h.find(h.iter(sounds), (sound) => h.equal(sound.name, name));
                        if (value65 != null) {
                          let sound = value65;
                          sound63 = h.clone(sound.key);
                        } else if (value65 == null) {
                          return;
                        }
                      }
                    }
                  }
                  let rules = this.$rules();
                  {
                    let rule = h.get_mut(rules, index);
                    if (rule != null) {
                      rule.sound = sound63;
                      this.$put_rules(rules);
                    }
                  }
                } else {
                  return;
                }
              }
            }
          }
        }
      }
    }
    this.$draw_page();
  }
  $preview_board() {
    let id = this.host.string("sound_id").trim();
    if (h.is_empty(id)) {
      return;
    }

    {
      let answer = this.host.ask("http.fetch", h.http_HttpRequest_get(sound_file(id)), "preview");
      if (answer != null) {
        this.$reply("preview", answer);
      }
    }
  }
  $read_on() {
    let value68 = this.reading;
    if (!(value68 != null)) {
      return;
    }
    let body = value68[0];
    let bytes = value68[2];
    let payload = { body: body, offset: h.len(bytes), length: PIECE };
    {
      let answer = this.host.ask("http.read", payload, "read");
      if (answer != null) {
        this.$reply("read", answer);
      }
    }
  }
  $reply(tag, answer) {
    try {
      const value70 = [tag, answer];
      if (value70[0] === "preview" && h.has(value70[1], "ok")) {
        let response = value70[1].ok;
        {
          let played71;
          {
            const value72 = [h.as_str(response?.["body_base64"]), h.as_u64(response?.["body_id"])];
            if (true && (() => !h.contains(h.range(200, 300), h.as_u64(response?.["status"]) ?? 0))()) {
              played71 = undefined;
            } else if (value72[0] != null) {
              let bytes = value72[0];
              played71 = { sound_base64: bytes, volume: 50 };
            } else if (value72[0] == null && value72[1] != null) {
              let body = value72[1];
              played71 = { body: body, volume: 50 };
            } else {
              played71 = undefined;
            }
          }
          {
            const value73 = played71;
            if (value73 != null) {
              let payload = value73;
              hostLib.post("audio.play", payload);
            } else if (value73 == null) {
              uiLib.toast("Couldn't download that soundboard sound: check its ID");
            }
          }
        }
      } else if (value70[0] === "preview" && (h.has(value70[1], "denied") || h.has(value70[1], "error"))) {
        let reason = value70[1].error?.message ?? value70[1].denied?.reason;

        uiLib.toast(`Couldn't download that soundboard sound: ${reason}`);
      } else if (value70[0] === "servers" && h.has(value70[1], "ok") && Array.isArray(value70[1].ok)) {
        let servers = value70[1].ok;

        for (const item74 of h.items(servers)) {
          let server = item74;
          {
            let value75;
            let id;
            let icon;
            if (
              ((value75 = [
                h.as_str(server?.["id"]),
                h.filter(h.as_str(server?.["icon"]), (icon) => h.starts_with(icon, "https://")),
              ]),
              value75[0] != null && value75[1] != null) &&
              ((id = value75[0]), true) &&
              ((icon = value75[1]), true)
            ) {
              h.insert(this.icons, textLib.server_id(id), icon);
            }
          }
        }
        this.servers = h.collect(
          h.filter_map(h.iter(servers), (server) => {
            try {
              let id = h.requireValue(h.as_str(server?.["id"]));
              return [textLib.server_id(id), h.as_str(server?.["name"]) ?? id];
            } catch (error) {
              return h.propagate(error);
            }
          }),
        );
        h.sort_by_key(this.servers, (arg76) => {
          let name = arg76[1];
          return name.toLowerCase();
        });
        this.$draw_page();
      } else if (value70[0] === "open" && h.has(value70[1], "ok")) {
        let opened = value70[1].ok;
        {
          if (!h.equal(opened?.["opened"], true)) {
            return;
          }

          let value77 = [h.as_u64(opened?.["body"]), h.as_str(opened?.["name"]) ?? "sound"];
          if (!(value77[0] != null)) {
            return;
          }
          let body = value77[0];
          let name = value77[1];
          let bytes = h.as_u64(opened?.["bytes"]) ?? 0;
          {
            let value78;
            let why;
            if (
              ((value78 = playable(name, h.as_str(opened?.["type"]) ?? "", bytes)), h.failed(value78)) &&
              ((why = value78.failure), true)
            ) {
              hostLib.post("http.release", { body: body });
              uiLib.toast(`Couldn't add the sound: ${why}`);
              return;
            }
          }
          this.reading = [body, name, []];
          this.$read_on();
        }
      } else if (value70[0] === "read" && h.has(value70[1], "ok")) {
        let piece = value70[1].ok;
        {
          let value79 = h.take(this.reading, (v) => (this.reading = undefined));
          if (!(value79 != null)) {
            return;
          }
          let body = value79[0];
          let name = value79[1];
          let got = value79[2];
          {
            let data = h.and_then(h.as_str(piece?.["data_base64"]), h.base64_decode);
            if (data != null) {
              h.extend_from_slice(got, data);
            }
          }
          if (h.equal(piece?.["eof"], false) && h.integer(h.len(got)) <= MOST_BYTES) {
            this.reading = [body, name, got];
            this.$read_on();
            return;
          }

          hostLib.post("http.release", { body: body });
          if (h.is_empty(got)) {
            uiLib.toast("Couldn't add the sound: the file came back empty");
            return;
          }

          if (h.integer(h.len(got)) > MOST_BYTES) {
            uiLib.toast(
              `Couldn't add the sound: the file is larger than ${Math.trunc(MOST_BYTES / 1024)} KB`,
            );
            return;
          }

          let data = h.base64_encode(got);
          let files = h.and_then(hostLib.get(this.host, "files"), (v) => h.clone(h.as_array(v))) ?? [];
          let id = h.map_or(
            h.max(h.filter_map(h.iter(files), (file) => h.as_u64(file?.["id"]))),
            1,
            (n) => n + 1,
          );
          hostLib.put(this.host, `file.${id}`, data);
          let shown82 = h.map_or(h.rsplit_once(name, "."), h.as_str(name), (arg81) => {
            let stem = arg81[0];
            return stem;
          });
          files = h.append(files, { id: id, name: uiLib.clip(shown82, 40) });
          hostLib.put(this.host, "files", files);
          let pool = this.$pool();
          pool = h.append(pool, `f:${id}`);
          hostLib.put(this.host, "pool", pool);
          uiLib.toast(`Added ${shown82} and switched it on`);
          this.$draw_page();
        }
      } else if (
        (value70[0] === "open" || value70[0] === "read") &&
        (h.has(value70[1], "denied") || h.has(value70[1], "error"))
      ) {
        let reason = value70[1].error?.message ?? value70[1].denied?.reason;

        {
          let value83;
          let body;
          if (
            ((value83 = h.take(this.reading, (v) => (this.reading = undefined))), value83 != null) &&
            ((body = value83[0]), true)
          ) {
            hostLib.post("http.release", { body: body });
          }
        }
        uiLib.toast(`Couldn't open the sound file: ${reason}`);
      } else {
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    {
      let value84;
      let call;
      if (
        ((value84 = this.host.ask("voice.state", {}, "call")), value84 != null && h.has(value84, "ok")) &&
        ((call = value84.ok), true)
      ) {
        this.call = Call.read(call);
      }
    }
    if (this.call == null) {
      this.call = h.and_then(hostLib.get(this.host, "call"), Call.read);
    }

    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item85 of h.items(answers.replies)) {
      let tag = item85[0];
      let answer = item85[1];
      if (h.equal(tag, "call")) {
        {
          let value86;
          let call;
          if (
            ((value86 = answer), h.has(value86, "ok")) &&
            ((call = value86.ok), true) &&
            this.call == null
          ) {
            this.call = Call.read(call);
          }
        }
        continue;
      }

      this.$reply(tag, answer);
    }
  }
  $hook(_ctx, hook) {
    {
      let leaving = hook.subject.voice_leave;
      if (leaving != null) {
        let room = h.clone(leaving.room);
        this.$leaving(room);
      }
    }
    return "unchanged";
  }
  $event(_ctx, event) {
    if (h.equal(h.to_string(event.kind), "voice_state")) {
      let payload = h.clone(event.payload);
      this.$voice(payload);
    }

    return undefined;
  }
  $input(_ctx, input) {
    let value88;
    let slot;
    let id;
    let value;
    if (
      ((value88 = input), value88?.kind === "widget") &&
      ((slot = value88.slot), true) &&
      ((id = value88.id), true) &&
      ((value = value88.value), true) &&
      h.equal(slot, "settings.page")
    ) {
      this.$page_input(id, value);
    }
  }
}
const plugin = new Exit();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  hook(hook) {
    return plugin.$hook({}, hook);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
