import * as h from "./helpers";
import * as requestLib from "./request";
export function within(value, low, high) {
  return h.is_finite(value) ? (() => h.clamp(value, low, high))() : undefined;
}
export function pattern(words) {
  let line = (h.lines(words).next() ?? "").trim();
  return !h.is_empty(line) ? (() => h.joinText(h.chars(line).take(TimeOptions.PATTERN_CHARS)))() : undefined;
}
export class MediaOptions {
  toJSON() {
    const result = { ...this };
    if (this.viewer_zoom == null) delete result.viewer_zoom;
    if (this.zoom_speed == null) delete result.zoom_speed;
    if (this.max_zoom == null) delete result.max_zoom;
    if (this.invert_scroll == null) delete result.invert_scroll;
    if (this.video_loop == null) delete result.video_loop;
    if (this.voice_loop == null) delete result.voice_loop;
    if (this.voice_speed == null) delete result.voice_speed;
    return result;
  }
  viewer_zoom = undefined;
  zoom_speed = undefined;
  max_zoom = undefined;
  invert_scroll = undefined;
  video_loop = undefined;
  voice_loop = undefined;
  voice_speed = undefined;
  static new_() {
    return new MediaOptions();
  }
  $viewer_zoom(on) {
    this.viewer_zoom = on;
    return this;
  }
  $zoom_speed(speed) {
    this.zoom_speed = within(speed, 0.1, 5.0);
    return this;
  }
  $max_zoom(most) {
    this.max_zoom = within(most, 1.0, 50.0);
    return this;
  }
  $invert_scroll(invert) {
    this.invert_scroll = invert;
    return this;
  }
  $video_loop(on) {
    this.video_loop = on;
    return this;
  }
  $voice_loop(on) {
    this.voice_loop = on;
    return this;
  }
  $voice_speed(speed) {
    this.voice_speed = within(speed, 0.5, 2.0);
    return this;
  }
  $request() {
    return requestLib.Request.new_("ui.media_options", this);
  }
  $send() {
    return this.$request().$done();
  }
}
export class MediaOpen {
  kind = "";
  message = "";
  index = 0;
  name = undefined;
  url = undefined;
  width = undefined;
  height = undefined;
  static read(payload) {
    return h.filter(h.ok(h.clone(payload)), (open) => !h.is_empty(open.kind));
  }
  $is_image() {
    return h.equal(this.kind, "image");
  }
  $is_playing() {
    return (() => {
      const value1 = h.as_str(this.kind);
      if (value1 === "video" || value1 === "audio" || value1 === "voice") {
        return true;
      } else {
        return false;
      }
    })();
  }
}
export class TimeOptions {
  toJSON() {
    const result = { ...this };
    if (this.same_day == null) delete result.same_day;
    if (this.last_day == null) delete result.last_day;
    if (this.last_week == null) delete result.last_week;
    if (this.other == null) delete result.other;
    return result;
  }
  same_day = undefined;
  last_day = undefined;
  last_week = undefined;
  other = undefined;
  static PATTERN_CHARS = 64;
  static new_() {
    return new TimeOptions();
  }
  $same_day(pattern_words) {
    this.same_day = pattern(pattern_words);
    return this;
  }
  $last_day(pattern_words) {
    this.last_day = pattern(pattern_words);
    return this;
  }
  $last_week(pattern_words) {
    this.last_week = pattern(pattern_words);
    return this;
  }
  $other(pattern_words) {
    this.other = pattern(pattern_words);
    return this;
  }
  static every_day(pattern_words) {
    return TimeOptions.new_()
      .$same_day(pattern_words)
      .$last_day(pattern_words)
      .$last_week(pattern_words)
      .$other(pattern_words);
  }
  $request() {
    return requestLib.Request.new_("ui.time_options", this);
  }
  $send() {
    return this.$request().$done();
  }
}
