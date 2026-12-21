import { register, type Answer, type Batch, type Event } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, appNowMs, integerSetting, post } from "../../kit/host";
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

/** A pack of `packs.ts` by its setting's value; an unknown value reads as the default pack, OperaGX. */
export function pack(name: string) {
  const url = (dir: string, file: string) => `${BASE}/${dir}/${file}`;
  if (name === "osu")
    return Object.assign(new Pack(), {
      others: h.collect(h.map(h.range(1, 4 + 1), (n) => url("osu", `key-press-${n}.mp3`))),
      backspaces: [url("osu", "key-delete.mp3")],
      caps: [url("osu", "key-caps.mp3")],
      enters: [url("osu", "key-confirm.mp3")],
      arrows: [url("osu", "key-movement.mp3")],
      allowed_ignored: ["CapsLock", "ArrowUp", "ArrowRight", "ArrowLeft", "ArrowDown"],
    });
  return Object.assign(new Pack(), {
    others: h.collect(h.map(h.range(1, 3 + 1), (n) => url("operagx", `click${n}.wav`))),
    backspaces: [url("operagx", "backspace.wav")],
  });
}

/** One of `count` at random from `seed`. */
export function random(count: number, seed: number) {
  let x = seed ^ 0x9e37_79b9_7f4a_7c15;
  x ^= x >> 33;
  x = h.wrapping_mul(x, 0xff51_afd7_ed55_8ccd);
  x ^= x >> 33;
  return Math.trunc((x >>> 0) % Math.trunc(Math.max(count, 1)));
}

export class Pack {
  others: string[] = [];
  backspaces: string[] = [];
  caps: string[] = [];
  enters: string[] = [];
  arrows: string[] = [];
  allowed_ignored: string[] = [];

  /** Every file of the pack, each once. */
  files() {
    let files = [];
    for (const url of h.items(
      h.flatten(h.iter([this.others, this.backspaces, this.caps, this.enters, this.arrows])),
    )) {
      if (!h.contains(files, url)) {
        files.push(h.clone(url));
      }
    }
    return files;
  }

  soundsFor(code: string, key: string | undefined) {
    if (
      h.contains(IGNORED_KEYS, code) &&
      !h.is_some_and(key, (nextKey) => h.contains(this.allowed_ignored, nextKey))
    )
      return;
    let list;
    if (code === "Backspace" && this.backspaces.length !== 0) {
      list = this.backspaces;
    } else if (code === "CapsLock" && this.caps.length !== 0) {
      list = this.caps;
    } else if (code === "Enter" && this.enters.length !== 0) {
      list = this.enters;
    } else if (h.contains(ARROWS, code) && this.arrows.length !== 0) {
      list = this.arrows;
    } else if (this.others.length !== 0) {
      list = this.others;
    } else {
      return;
    }
    return list;
  }
}

export class Keys {
  host = new Host();

  /** `keysCurrentlyPressed`: the keys down now, by `e.code`. */
  pressed: string[] = [];

  /** Each downloaded sound, base64, by address. */
  sounds: Record<string, string> = Object.create(null);

  /** The name `audio.load` gave each sound, by address, once it answered. */
  loaded: Record<string, string> = Object.create(null);

  /** Addresses asked for and not answered yet. */
  asked: string[] = [];

  /** Draws so far, so keys within one millisecond still pick at random. */
  rolls = 0;
  warned = false;

  /** Asks for the chosen pack's files that aren't here yet, as the original loads a pack when it starts and when the pack changes. */
  load() {
    for (const url of pack(this.host.string("sound")).files()) {
      if (h.contains_key(this.sounds, url) || h.contains(this.asked, url)) continue;
      this.asked.push(h.clone(url));
      const answer = this.host.ask("http.fetch", h.http_HttpRequest_get(h.clone(url)), url);
      if (answer != null) {
        this.handleReply(url, answer);
      }
    }
  }

  handleReply(url: string, answer: Answer) {
    h.retain(this.asked, (asked) => asked !== url);
    let body;
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      body = h.and_then(
        h.filter(h.ok(value), (response) => h.http_HttpResponse_is_success(response)),
        (response) => h.ok(h.http_body(response)),
      );
    } else {
      body = undefined;
    }
    const filterResult = h.filter(body, (nextBody) => !h.is_empty(nextBody));
    if (filterResult != null) {
      const encoded = h.base64_encode(filterResult);
      const tag = `load ${url}`;
      const nextAnswer = this.host.ask(
        AUDIO_LOAD,
        {
          sound_base64: encoded,
        },
        tag,
      );
      if (nextAnswer != null) {
        this.loadedReply(url, nextAnswer);
      }
      h.insert(this.sounds, url, encoded);
    } else if (filterResult == null && !this.warned) {
      this.warned = true;
      uiLib.toast("Keyboard Sounds couldn't download its sounds from GitHub");
    } else if (filterResult == null) {
    }
  }

  loadedReply(url: string, answer: Answer) {
    let entry;
    let sound;
    if (h.has(answer, "ok")) {
      const value = answer.ok;
      if (((entry = h.as_str(h.get(value, "sound"))), entry != null) && ((sound = entry), true)) {
        h.insert(this.loaded, url, sound);
      }
    }
  }

  /** `getRandomSound`: one of `urls` at random, of those downloaded. */
  play(urls: string[]) {
    const ready = urls.filter((url) => h.contains_key(this.sounds, url));
    if (ready.length === 0) return;
    this.rolls = h.wrapping_add(this.rolls, 1);
    const url = ready[random(ready.length, appNowMs() ^ h.rotate_left(this.rolls, 32))];
    const volume = h.clamp(integerSetting(this.host, "volume"), 0, 100);
    const getResult = h.get(this.loaded, url);
    if (getResult != null) {
      const sound = getResult;
      post("audio.play", {
        sound,
        volume,
      });
    } else {
      post("audio.play", {
        sound_base64: this.sounds[url],
        volume,
      });
    }
  }

  /** `keydown`: an ignored key the pack doesn't allow says nothing, a key already down (held, repeating) says nothing, else it is down now and sounds. */
  keyDown(code: string, key: string | undefined) {
    const chosen = pack(this.host.string("sound"));
    const soundsForResult = chosen.soundsFor(code, key);
    if (soundsForResult == null) return;
    const urls = soundsForResult;
    if (!h.insert(this.pressed, code)) return;
    const nextUrls = h.clone(urls);
    this.play(nextUrls);
  }

  /** `keyup`: the key is no longer down. */
  keyUp(code: string) {
    h.remove(this.pressed, code);
  }

  activate() {
    this.host.load(manifest);
    this.load();
  }

  handleResults(ctx: Batch) {
    const answers = this.host.absorb(ctx);
    for (const item of answers.replies) {
      const [tag, answer] = item;
      const url = h.strip_prefix(tag, "load ");
      if (url != null) {
        this.loadedReply(url, answer);
      } else {
        this.handleReply(tag, answer);
      }
    }
    if (answers.settings.some((key) => key === "sound")) {
      this.load();
    }
  }

  handleEvent(event: Event) {
    const key = h.keys_Key_from_event(event);
    if (key != null) {
      if (key.down) {
        this.keyDown(key.code, key.key);
      } else {
        this.keyUp(key.code);
      }
    }
  }
}

const plugin = new Keys();
register({
  activate() {
    plugin.activate();
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
