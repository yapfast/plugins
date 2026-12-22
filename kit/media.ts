import { clamp } from "./helpers";
import { Request } from "./request";
function within(value: number, low: number, high: number) {
  if (Number.isFinite(value)) return clamp(value, low, high);
}
function pattern(words: string) {
  const first = words.split("\n", 1)[0].trim();
  if (first) return Array.from(first).slice(0, 64).join("");
}
export class MediaOptions {
  viewer_zoom?: boolean;
  zoom_speed?: number;
  max_zoom?: number;
  invert_scroll?: boolean;
  video_loop?: boolean;
  voice_loop?: boolean;
  voice_speed?: number;
  static create() {
    return new MediaOptions();
  }
  viewerZoom(on: boolean) {
    this.viewer_zoom = on;
    return this;
  }
  zoomSpeed(speed: number) {
    this.zoom_speed = within(speed, 0.1, 5.0);
    return this;
  }
  maxZoom(most: number) {
    this.max_zoom = within(most, 1.0, 50.0);
    return this;
  }
  invertScroll(invert: boolean) {
    this.invert_scroll = invert;
    return this;
  }
  videoLoop(on: boolean) {
    this.video_loop = on;
    return this;
  }
  voiceLoop(on: boolean) {
    this.voice_loop = on;
    return this;
  }
  voiceSpeed(speed: number) {
    this.voice_speed = within(speed, 0.5, 2.0);
    return this;
  }
  request() {
    return Request.create("ui.media_options", this);
  }
  send() {
    return this.request().done();
  }
}

export class TimeOptions {
  same_day?: string;
  last_day?: string;
  last_week?: string;
  other?: string;

  static create() {
    return new TimeOptions();
  }
  sameDay(pattern_words: string) {
    this.same_day = pattern(pattern_words);
    return this;
  }
  lastDay(pattern_words: string) {
    this.last_day = pattern(pattern_words);
    return this;
  }
  lastWeek(pattern_words: string) {
    this.last_week = pattern(pattern_words);
    return this;
  }
  withOther(pattern_words: string) {
    this.other = pattern(pattern_words);
    return this;
  }
  static every_day(pattern_words: string) {
    return TimeOptions.create()
      .sameDay(pattern_words)
      .lastDay(pattern_words)
      .lastWeek(pattern_words)
      .withOther(pattern_words);
  }
  request() {
    return Request.create("ui.time_options", this);
  }
  send() {
    return this.request().done();
  }
}
