import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as uiLib from "../../kit/ui";
export const AUDIO_LOAD = "audio.load";
export const BASE = "https://raw.githubusercontent.com/Equicord/Equibored/main/sounds/keyboardSounds";
export const IGNORED_KEYS = [
  "CapsLock",
  "ShiftLeft",
  "ShiftRight",
  "ControlLeft",
  "ControlRight",
  "AltLeft",
  "AltRight",
  "MetaLeft",
  "MetaRight",
  "ArrowUp",
  "ArrowRight",
  "ArrowLeft",
  "ArrowDown",
  "MediaPlayPause",
  "MediaStop",
  "MediaTrackNext",
  "MediaTrackPrevious",
  "MediaSelect",
  "MediaEject",
  "MediaVolumeUp",
  "MediaVolumeDown",
  "AudioVolumeUp",
  "AudioVolumeDown",
];
export const ARROWS = ["ArrowUp", "ArrowRight", "ArrowLeft", "ArrowDown"];
export function pack(name) {
  let url = (dir, file) => `${BASE}/${dir}/${file}`;
  {
    const value1 = name;
    if (value1 === "osu") {
      return Object.assign(new Pack(), {
        others: h.collect(h.map(h.range(1, 4 + 1), (n) => url("osu", `key-press-${n}.mp3`))),
        backspaces: [url("osu", "key-delete.mp3")],
        caps: [url("osu", "key-caps.mp3")],
        enters: [url("osu", "key-confirm.mp3")],
        arrows: [url("osu", "key-movement.mp3")],
        allowed_ignored: ["CapsLock", "ArrowUp", "ArrowRight", "ArrowLeft", "ArrowDown"],
      });
    } else {
      return Object.assign(new Pack(), {
        others: h.collect(h.map(h.range(1, 3 + 1), (n) => url("operagx", `click${n}.wav`))),
        backspaces: [url("operagx", "backspace.wav")],
      });
    }
  }
}
export function random(count, seed) {
  let x = seed ^ 0x9e37_79b9_7f4a_7c15;
  x ^= x >> 33;
  x = h.wrapping_mul(x, 0xff51_afd7_ed55_8ccd);
  x ^= x >> 33;
  return h.integer((x >>> 0) % h.integer(Math.max(count, 1)));
}
export class Pack {
  others = [];
  backspaces = [];
  caps = [];
  enters = [];
  arrows = [];
  allowed_ignored = [];
  $files() {
    let files = [];
    for (const item2 of h.items(
      h.flatten(h.iter([this.others, this.backspaces, this.caps, this.enters, this.arrows])),
    )) {
      let url = item2;
      if (!h.contains(files, url)) {
        files = h.append(files, h.clone(url));
      }
    }
    return files;
  }
  $sounds_for(code, key) {
    if (
      h.contains(IGNORED_KEYS, code) &&
      !h.is_some_and(key, (key3) => h.contains(this.allowed_ignored, key3))
    ) {
      return undefined;
    }

    let list4;
    if (h.equal(code, "Backspace") && !h.is_empty(this.backspaces)) {
      list4 = this.backspaces;
    } else {
      if (h.equal(code, "CapsLock") && !h.is_empty(this.caps)) {
        list4 = this.caps;
      } else {
        if (h.equal(code, "Enter") && !h.is_empty(this.enters)) {
          list4 = this.enters;
        } else {
          if (h.contains(ARROWS, code) && !h.is_empty(this.arrows)) {
            list4 = this.arrows;
          } else {
            if (!h.is_empty(this.others)) {
              list4 = this.others;
            } else {
              return undefined;
            }
          }
        }
      }
    }

    return list4;
  }
}
export class Keys {
  host = new hostLib.Host();
  pressed = [];
  sounds = Object.create(null);
  loaded = Object.create(null);
  asked = [];
  rolls = 0;
  warned = false;
  $load() {
    for (const item5 of h.items(pack(this.host.string("sound")).$files())) {
      let url = item5;
      if (h.contains_key(this.sounds, url) || h.contains(this.asked, url)) {
        continue;
      }

      this.asked = h.append(this.asked, h.clone(url));
      {
        let answer = this.host.ask("http.fetch", h.http_HttpRequest_get(h.clone(url)), url);
        if (answer != null) {
          this.$reply(url, answer);
        }
      }
    }
  }
  $reply(url, answer) {
    h.retain(this.asked, (asked) => !h.equal(asked, url));
    let body7;
    {
      const value8 = answer;
      if (h.has(value8, "ok")) {
        let value = value8.ok;
        body7 = h.and_then(
          h.filter(h.ok(value), (response) => h.http_HttpResponse_is_success(response)),
          (response) => h.ok(h.http_body(response)),
        );
      } else {
        body7 = undefined;
      }
    }
    {
      const value9 = h.filter(body7, (body10) => !h.is_empty(body10));
      if (value9 != null) {
        let body11 = value9;
        {
          let encoded = h.base64_encode(body11);
          let tag = `load ${url}`;
          {
            let answer13 = this.host.ask(AUDIO_LOAD, { sound_base64: encoded }, tag);
            if (answer13 != null) {
              this.$loaded_reply(url, answer13);
            }
          }
          h.insert(this.sounds, url, encoded);
        }
      } else if (value9 == null && (() => !this.warned)()) {
        this.warned = true;
        uiLib.toast("Keyboard Sounds couldn't download its sounds from GitHub");
      } else if (value9 == null) {
      }
    }
  }
  $loaded_reply(url, answer) {
    let value14;
    let value;
    let value15;
    let sound;
    if (
      ((value14 = answer), h.has(value14, "ok")) &&
      ((value = value14.ok), true) &&
      ((value15 = h.as_str(value?.["sound"])), value15 != null) &&
      ((sound = value15), true)
    ) {
      h.insert(this.loaded, url, sound);
    }
  }
  $play(urls) {
    let ready = h.collect(h.filter(h.iter(urls), (url) => h.contains_key(this.sounds, url)));
    if (h.is_empty(ready)) {
      return;
    }

    this.rolls = h.wrapping_add(this.rolls, 1);
    let url = ready[random(h.len(ready), hostLib.now_ms() ^ h.rotate_left(this.rolls, 32))];
    let volume = h.clamp(hostLib.integer(this.host, "volume"), 0, 100);
    {
      const value16 = h.get(this.loaded, url);
      if (value16 != null) {
        let sound = value16;
        hostLib.post("audio.play", { sound: sound, volume: volume });
      } else if (value16 == null) {
        hostLib.post("audio.play", { sound_base64: this.sounds[url], volume: volume });
      }
    }
  }
  $key_down(code, key) {
    let chosen = pack(this.host.string("sound"));
    let value17 = chosen.$sounds_for(code, key);
    if (!(value17 != null)) {
      return;
    }
    let urls = value17;
    if (!h.insert(this.pressed, code)) {
      return;
    }

    let urls18 = h.clone(urls);
    this.$play(urls18);
  }
  $key_up(code) {
    h.remove(this.pressed, code);
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    this.$load();
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item19 of h.items(answers.replies)) {
      let tag = item19[0];
      let answer = item19[1];
      {
        const value20 = h.strip_prefix(tag, "load ");
        if (value20 != null) {
          let url = value20;
          this.$loaded_reply(url, answer);
        } else if (value20 == null) {
          this.$reply(tag, answer);
        }
      }
    }
    if (h.any(h.iter(answers.settings), (key) => h.equal(key, "sound"))) {
      this.$load();
    }
  }
  $event(_ctx, event) {
    {
      let key = h.keys_Key_from_event(event);
      if (key != null) {
        if (key.down) {
          this.$key_down(key.code, key.key);
        } else {
          this.$key_up(key.code);
        }
      }
    }
    return undefined;
  }
}
const plugin = new Keys();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
