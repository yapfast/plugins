import type { NotificationPending, Draft } from "@yapfast/sdk";
import * as h from "./helpers";
export function notification(pending: NotificationPending) {
  return new Notify({ ...pending });
}
export function activityType(activity: unknown) {
  return h.asUnsigned(h.getField(activity, "type")) ?? 0;
}
export function activityName(activity: unknown) {
  return h.asString(h.getField(activity, "name")) ?? "";
}
export function isCustomStatus(activity: unknown) {
  return activityType(activity) === 4;
}
export const ACTIVITIES = 10;

export function replyPing(draft: Draft, ping: boolean) {
  if (draft.reply_to == null || draft.reply_ping === ping) {
    return "unchanged";
  }

  return { changed: { draft: { ...draft, reply_ping: ping } } };
}
export class Notify {
  constructor(private value: NotificationPending) {}
  withTitle(title: string) {
    this.value.title = title;
    return this;
  }
  body(body: string) {
    this.value.body = body;
    return this;
  }
  quiet(quiet: boolean) {
    this.value.quiet = quiet;
    return this;
  }
  volume(percent: number) {
    this.value.volume = Math.min(percent, 100);
    return this;
  }
  withAvatar(avatar: boolean) {
    this.value.avatar = avatar;
    return this;
  }
  show() {
    this.value.show = true;
    return this.answer();
  }
  keepBack() {
    this.value.show = false;
    return this.answer();
  }
  answer() {
    return { changed: { notification: this.value } };
  }
}
