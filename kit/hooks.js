import * as h from "./helpers";
export function notification(pending) {
  return new Notify(h.clone(pending));
}
export function activity_type(activity) {
  return h.as_u64(activity?.["type"]) ?? 0;
}
export function activity_name(activity) {
  return h.as_str(activity?.["name"]) ?? "";
}
export function is_custom_status(activity) {
  return h.equal(activity_type(activity), 4);
}
export const ACTIVITIES = 10;
export function activities(given, keep) {
  let kept = h.collect(h.clone(h.filter(h.iter(given), (activity) => keep(activity))));
  if (h.equal(h.len(kept), h.len(given))) {
    return "unchanged";
  } else {
    return { changed: { activity: kept } };
  }
}
export function rewrite_activities(given, change) {
  let changed = h.collect(
    h
      .iter(given)
      .filter_map((activity) => {
        if (is_custom_status(activity)) {
          return h.clone(activity);
        } else {
          return change(activity);
        }
      })
      .take(ACTIVITIES),
  );
  if (h.equal(changed, given)) {
    return "unchanged";
  } else {
    return { changed: { activity: changed } };
  }
}
export function pings(draft) {
  return h.and(draft.reply_to, draft.reply_ping);
}
export function reply_ping(draft, ping) {
  if (draft.reply_to == null || h.equal(draft.reply_ping, ping)) {
    return "unchanged";
  }

  return { changed: { draft: Object.assign(h.clone(draft), { reply_ping: ping }) } };
}
export class Notify {
  constructor(value) {
    this[0] = value;
  }
  $title(title) {
    this[0].title = title;
    return this;
  }
  $body(body) {
    this[0].body = body;
    return this;
  }
  $quiet(quiet) {
    this[0].quiet = quiet;
    return this;
  }
  $volume(percent) {
    this[0].volume = Math.min(percent, 100);
    return this;
  }
  $avatar(avatar) {
    this[0].avatar = avatar;
    return this;
  }
  $show() {
    this[0].show = true;
    return { changed: { notification: this[0] } };
  }
  $keep_back() {
    this[0].show = false;
    return { changed: { notification: this[0] } };
  }
  $answer() {
    return { changed: { notification: this[0] } };
  }
}
