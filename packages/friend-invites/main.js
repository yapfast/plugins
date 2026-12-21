import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as formLib from "../../kit/form";
import * as friendsLib from "../../kit/friends";
import * as hostLib from "../../kit/host";
import * as requestLib from "../../kit/request";
import * as uiLib from "../../kit/ui";
export const SECTIONS = [
  ["Links", ["copy_new", "link_form", "confirm_revoke"]],
  ["List", ["show_uses", "time_style", "clock"]],
];
export const REFRESH_GAP = 10;
export function days_from_civil(y, m, d) {
  let y1;
  if (m <= 2) {
    y1 = y - 1;
  } else {
    y1 = y;
  }

  let era = h.div_euclid(y1, 400);
  let yoe = y1 - era * 400;
  let doy =
    Math.trunc(
      (153 *
        (() => {
          if (m > 2) {
            return m - 3;
          } else {
            return m + 9;
          }
        })() +
        2) /
        5,
    ) +
    d -
    1;
  let doe = yoe * 365 + Math.trunc(yoe / 4) - Math.trunc(yoe / 100) + doy;
  return era * 146_097 + doe - 719_468;
}
export function civil_from_days(z) {
  let z2 = z + 719_468;
  let era = h.div_euclid(z2, 146_097);
  let doe = z2 - era * 146_097;
  let yoe = Math.trunc(
    (doe - Math.trunc(doe / 1460) + Math.trunc(doe / 36_524) - Math.trunc(doe / 146_096)) / 365,
  );
  let doy = doe - (365 * yoe + Math.trunc(yoe / 4) - Math.trunc(yoe / 100));
  let mp = Math.trunc((5 * doy + 2) / 153);
  let d = doy - Math.trunc((153 * mp + 2) / 5) + 1;
  let m3;
  if (mp < 10) {
    m3 = mp + 3;
  } else {
    m3 = mp - 9;
  }

  return [yoe + era * 400 + Number(m3 <= 2), m3, d];
}
export function parse_iso(text) {
  try {
    let text4 = text.trim();
    let value5 = h.requireValue(h.split_once(text4, ["T", " "]));
    let date = value5[0];
    let rest = value5[1];
    let d = h.split(date, "-");
    let value6 = [
      h.requireValue(h.ok(h.parse(h.requireValue(d.next())))),
      h.requireValue(h.ok(h.parse(h.requireValue(d.next())))),
      h.requireValue(h.ok(h.parse(h.requireValue(d.next())))),
    ];
    let y = value6[0];
    let m = value6[1];
    let day = value6[2];
    let value8 = (() => {
      const value7 = h.otherwise(h.find(rest, ["Z", "z", "+"]), () => h.rfind(rest, "-"));
      if (value7 != null) {
        let at = value7;
        return [rest.slice(0, at), rest.slice(at, undefined)];
      } else if (value7 == null) {
        return [rest, "Z"];
      }
    })();
    let clock = value8[0];
    let zone = value8[1];
    let t = h.split(clock, ":");
    let h9 = h.requireValue(h.ok(h.parse(h.requireValue(t.next()))));
    let min = h.requireValue(h.ok(h.parse(t.next() ?? "0")));
    let sec_text = t.next() ?? "0";
    let value10 = h.split_once(sec_text, ".") ?? [sec_text, ""];
    let whole = value10[0];
    let frac = value10[1];
    let sec = h.requireValue(h.ok(h.parse(whole)));
    let millis = h.requireValue(h.ok(h.parse(`${h.format(frac, "0<3")}`.slice(0, 3))));
    let zone_minutes11;
    {
      const value12 = h.first(h.as_bytes(zone));
      if (
        (value12 != null && value12 === "+".charCodeAt(0)) ||
        (value12 != null && value12 === "-".charCodeAt(0))
      ) {
        let sign13;
        if (h.starts_with(zone, "-")) {
          sign13 = -1;
        } else {
          sign13 = 1;
        }

        let body = h.replace(zone.slice(1, undefined), ":", "");
        if (h.len(body) < 4) {
          return undefined;
        }

        let value14 = [
          h.requireValue(h.ok(h.parse(body.slice(0, 2)))),
          h.requireValue(h.ok(h.parse(body.slice(2, 4)))),
        ];
        let zh = value14[0];
        let zm = value14[1];
        zone_minutes11 = sign13 * (zh * 60 + zm);
      } else {
        zone_minutes11 = 0;
      }
    }
    let seconds = days_from_civil(y, m, day) * 86_400 + h9 * 3600 + (min - zone_minutes11) * 60 + sec;
    return h.ok(Number(seconds * 1000 + millis));
  } catch (error) {
    return h.propagate(error);
  }
}
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export function exact(at, offset_minutes, twelve) {
  let seconds = h.integer(Math.trunc(at / 1000)) + offset_minutes * 60;
  let value15 = civil_from_days(h.div_euclid(seconds, 86_400));
  let y = value15[0];
  let m = value15[1];
  let d = value15[2];
  let day = h.rem_euclid(seconds, 86_400);
  let value16 = [Math.trunc(day / 3600), Math.trunc((day % 3600) / 60), day % 60];
  let h17 = value16[0];
  let min = value16[1];
  let s = value16[2];
  let date = `${MONTHS[h.integer(m - 1)]} ${d}, ${y}`;
  if (twelve) {
    let value19 = (() => {
      const value18 = h17;
      if (value18 === 0) {
        return [12, "AM"];
      } else if (value18 >= 1 && value18 <= 11) {
        return [h17, "AM"];
      } else if (value18 === 12) {
        return [12, "PM"];
      } else {
        return [h17 - 12, "PM"];
      }
    })();
    let h12 = value19[0];
    let ampm = value19[1];
    return `${date}, ${h12}:${h.format(min, "02")}:${h.format(s, "02")} ${ampm}`;
  } else {
    return `${date}, ${h.format(h17, "02")}:${h.format(min, "02")}:${h.format(s, "02")}`;
  }
}
export function until(at, now) {
  if (at <= now) {
    return "Expired";
  }

  let secs = Math.trunc((at - now) / 1000);
  let plural = (n, unit) => {
    if (h.equal(n, 1)) {
      return `Expires in 1 ${unit}`;
    } else {
      return `Expires in ${n} ${unit}s`;
    }
  };
  {
    const value20 = secs;
    if (value20 >= 0 && value20 <= 59) {
      return "Expires in under a minute";
    } else if (value20 >= 60 && value20 <= 3599) {
      return plural(Math.trunc(secs / 60), "minute");
    } else if (value20 >= 3600 && value20 <= 86_399) {
      return plural(Math.trunc(secs / 3600), "hour");
    } else {
      return plural(Math.trunc(secs / 86_400), "day");
    }
  }
}
export function clean_code(code) {
  return (
    !h.is_empty(code) &&
    h.len(code) <= 64 &&
    h.all(h.chars(code), (c) => h.is_ascii_alphanumeric(c) || h.equal(c, "-") || h.equal(c, "_"))
  );
}
export function read_invite(value) {
  try {
    let code = h.requireValue(h.filter(h.as_str(value?.["code"]), (code) => clean_code(code)));
    return Object.assign(new Invite(), {
      code: code,
      expires: h.and_then(h.as_str(value?.["expires_at"]), parse_iso),
      uses: h.as_u64(value?.["uses"]) ?? 0,
      max_uses: h.as_u64(value?.["max_uses"]) ?? 0,
    });
  } catch (error) {
    return h.propagate(error);
  }
}
export function read_invites(value) {
  return h.map(h.as_array(value), (list) => h.collect(h.filter_map(h.iter(list), read_invite))) ?? [];
}
export function link(form, code) {
  const value21 = form;
  if (value21 === "code") {
    return code;
  } else if (value21 === "short") {
    return `discord.gg/${code}`;
  } else {
    return `https://discord.gg/${code}`;
  }
}
export class Invite {
  code = "";
  expires = undefined;
  uses = 0;
  max_uses = 0;
}
export class FriendInvites {
  host = new hostLib.Host();
  list = [];
  loaded = false;
  waiting = false;
  failed = undefined;
  fetched_at = 0;
  fresh = [];
  offset = 0;
  dialog_open = false;
  confirming = false;
  $show(invite, now) {
    let form_of = this.host.string("link_form");
    let head = [uiLib.glyph("link", "accent"), uiLib.heading(link(form_of, invite.code))];
    if (h.contains(this.fresh, invite.code)) {
      head = h.append(head, uiLib.solid_badge("NEW", "success"));
    }

    let copy = uiLib.small(uiLib.secondary(`copy.${invite.code}`, "Copy"));
    copy["icon"] = "copy";
    head = h.append(head, uiLib.at_end(copy));
    let rows = [uiLib.row(head)];
    let line = [];
    {
      const value22 = invite.expires;
      if (value22 != null) {
        let at = value22;
        {
          let relative = until(at, now);
          let full = exact(at, this.offset, h.equal(this.host.string("clock"), "12h"));
          let value24 = (() => {
            const value23 = h.as_str(this.host.string("time_style"));
            if (value23 === "exact") {
              return [
                (() => {
                  if (at <= now) {
                    return `Expired ${full}`;
                  } else {
                    return `Expires ${full}`;
                  }
                })(),
                undefined,
              ];
            } else if (value23 === "relative") {
              return [relative, undefined];
            } else {
              return [relative, full];
            }
          })();
          let shown = value24[0];
          let tip = value24[1];
          let cell = uiLib.muted(shown);
          line = h.append(
            line,
            (() => {
              const value25 = tip;
              if (value25 != null) {
                let tip26 = value25;
                return uiLib.tip(cell, tip26);
              } else if (value25 == null) {
                return cell;
              }
            })(),
          );
        }
      } else if (value22 == null) {
        line = h.append(line, uiLib.muted("Never expires"));
      }
    }
    if (this.host.boolean("show_uses")) {
      let used27;
      if (h.equal(invite.max_uses, 0)) {
        used27 = `Used ${invite.uses}`;
      } else {
        used27 = `Used ${invite.uses}/${invite.max_uses}`;
      }

      line = h.append(line, uiLib.muted(`· ${used27}`));
    }

    let row = uiLib.row(line);
    row["indent"] = 1;
    rows = h.append(rows, row);
    return rows;
  }
  $toolbar(lead) {
    let refresh = uiLib.small(uiLib.secondary("refresh", "Refresh"));
    refresh["icon"] = "refresh";
    let create = uiLib.small(uiLib.primary("create", "Create"));
    create["icon"] = "plus";
    let revoke = uiLib.small(uiLib.danger("revoke", "Revoke all"));
    revoke["icon"] = "trash";
    let revoke28 = uiLib.enabled(revoke, !h.is_empty(this.list));
    let cells = [];
    cells = h.extended(cells, lead);
    cells = h.extended(cells, [uiLib.at_end(refresh), uiLib.at_end(revoke28), uiLib.at_end(create)]);
    return uiLib.row(cells);
  }
  $rows(lead) {
    let rows = [this.$toolbar(lead)];
    {
      let why = this.failed;
      if (why != null) {
        rows = h.append(rows, uiLib.row([uiLib.muted(why)]));
      }
    }
    if (!this.loaded && this.failed == null) {
      rows = h.append(rows, uiLib.row([uiLib.spinner("Loading your friend codes")]));
    } else {
      if (h.is_empty(this.list) && this.failed == null) {
        rows = h.append(rows, uiLib.row([uiLib.muted("You don't have any friend codes yet.")]));
      }
    }

    let now = hostLib.now_ms();
    for (const item30 of h.items(this.list)) {
      let invite = item30;
      rows = h.extended(rows, this.$show(invite, now));
    }
    return rows;
  }
  $friends_add() {
    let title = uiLib.title("Friend Codes");
    let rows = [];
    if (this.loaded || this.failed != null || this.waiting) {
      rows = h.extended(rows, this.$rows(title));
    } else {
      rows = h.extended(rows, [
        this.$toolbar(title),
        uiLib.row([uiLib.muted("Press Refresh to read your friend codes.")]),
      ]);
    }

    return uiLib.tree(rows);
  }
  $page() {
    let rows = [
      uiLib.row([
        uiLib.muted(
          "Friend codes are links that let anyone who opens one send you a friend request. They expire, and Revoke all ends every one.",
        ),
      ]),
    ];
    rows = h.extended(rows, this.$rows(uiLib.caption(`Friend codes · ${h.len(this.list)}`)));
    rows = h.extended(rows, formLib.sections(SECTIONS));
    return uiLib.tree(rows);
  }
  $list_dialog() {
    let title31;
    if (this.loaded) {
      title31 = `Friend codes · ${h.len(this.list)}`;
    } else {
      title31 = "Friend codes";
    }

    let rows = [uiLib.row([uiLib.title(title31)])];
    rows = h.extended(rows, this.$rows(undefined));
    uiLib.dialog(uiLib.tree(rows));
  }
  $confirm_dialog() {
    uiLib.dialog(
      uiLib.tree([
        uiLib.row([uiLib.title("Revoke all friend codes?")]),
        uiLib.row([uiLib.muted(`Every one of your ${h.len(this.list)} friend codes stops working.`)]),
        uiLib.dialog_buttons(["keep", "Cancel"], ["revoke_yes", "Revoke all"], "danger"),
      ]),
    );
  }
  $draw() {
    uiLib.set_slot("settings.page", this.$page());
    uiLib.set_slot("friends.add", this.$friends_add());
    if (this.confirming) {
      this.$confirm_dialog();
    } else {
      if (this.dialog_open) {
        this.$list_dialog();
      }
    }
  }
  $look(force) {
    if (this.waiting) {
      return;
    }

    let now = hostLib.now_ms();
    if (
      force &&
      !h.equal(this.fetched_at, 0) &&
      h.saturating_sub(now, this.fetched_at) < REFRESH_GAP * 1000
    ) {
      return;
    }

    this.waiting = true;
    {
      let answer = friendsLib.invites().$ask(this.host, "list");
      if (answer != null) {
        this.$reply("list", answer);
      }
    }
  }
  $create() {
    let answer = friendsLib.create_invite().$ask(this.host, "create");
    if (answer != null) {
      this.$reply("create", answer);
    }
  }
  $revoke() {
    let answer = friendsLib.revoke_invites().$ask(this.host, "revoke");
    if (answer != null) {
      this.$reply("revoke", answer);
    }
  }
  $copy(code, tag) {
    let text = link(this.host.string("link_form"), code);
    {
      let answer = this.host.ask("clipboard.write", { text: text }, tag);
      if (answer != null) {
        this.$reply(tag, answer);
      }
    }
  }
  $reply(tag, answer) {
    const value36 = tag;
    if (value36 === "locale") {
      let value37;
      let value;
      if (((value37 = answer), h.has(value37, "ok")) && ((value = value37.ok), true)) {
        this.offset = h.as_i64(value?.["utc_offset_minutes"]) ?? 0;
      }
    } else if (value36 === "list") {
      this.waiting = false;
      {
        const value38 = answer;
        if (h.has(value38, "ok")) {
          let value = value38.ok;

          this.failed = undefined;
          this.loaded = true;
          this.fetched_at = hostLib.now_ms();
          this.list = read_invites(value);
          h.retain(this.fresh, (code) => h.any(h.iter(this.list), (invite) => h.equal(invite.code, code)));
        } else {
          let other = value38;

          this.failed = (() => {
            const value39 = other;
            if (h.has(value39, "denied")) {
              return "Yapfast hasn't been allowed to read your friend codes.";
            } else {
              return "Couldn't read your friend codes; try Refresh in a moment.";
            }
          })();
        }
      }
      this.$draw();
    } else if (value36 === "create") {
      const value40 = answer;
      if (h.has(value40, "ok")) {
        let value = value40.ok;
        {
          let value41 = read_invite(value);
          if (!(value41 != null)) {
            uiLib.toast_icon("Discord made no friend code.", "close");
            return;
          }
          let invite = value41;
          let words = link(this.host.string("link_form"), invite.code);
          h.retain(this.list, (have) => !h.equal(have.code, invite.code));
          this.fresh = h.append(this.fresh, h.clone(invite.code));
          this.list = h.append(this.list, h.clone(invite));
          this.failed = undefined;
          this.loaded = true;
          uiLib.toast_full(`Friend code made: ${words}`, "link", undefined, "");
          if (this.host.boolean("copy_new")) {
            this.$copy(invite.code, "copied_new");
          }

          this.$draw();
        }
      } else {
        let other = value40;
        uiLib.toast_icon(`Couldn't make a friend code: ${requestLib.refusal(other) ?? ""}`, "close");
      }
    } else if (value36 === "revoke") {
      const value42 = answer;
      if (h.has(value42, "ok")) {
        this.list = h.clear(this.list);
        this.fresh = h.clear(this.fresh);
        this.failed = undefined;
        this.loaded = true;
        uiLib.toast_icon("All friend invites have been revoked.", "check");
        this.$draw();
      } else {
        let other = value42;
        uiLib.toast_icon(`Couldn't revoke the friend codes: ${requestLib.refusal(other) ?? ""}`, "close");
      }
    } else if (value36 === "copy") {
      if (
        (() => {
          const value43 = answer;
          if (h.has(value43, "ok")) {
            return true;
          } else {
            return false;
          }
        })()
      ) {
        uiLib.toast_icon("Friend code copied", "copy");
      } else {
        uiLib.toast_icon("Couldn't copy: press Copy again.", "close");
      }
    } else {
    }
  }
  $close_confirm() {
    this.confirming = false;
    if (this.dialog_open) {
      this.$list_dialog();
    } else {
      uiLib.clear_slot("dialog");
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    {
      let answer = this.host.ask("app.locale", {}, "locale");
      if (answer != null) {
        this.$reply("locale", answer);
      }
    }
    uiLib.set_slot("settings.page", this.$page());
    uiLib.set_slot("friends.add", this.$friends_add());
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    let touched = answers.touched();
    for (const item45 of h.items(answers.replies)) {
      let tag = item45[0];
      let answer = item45[1];
      this.$reply(tag, answer);
    }
    if (touched) {
      this.$draw();
    }
  }
  $input(_ctx, input) {
    const value46 = input;
    if (
      value46?.kind === "dismissed" &&
      (() => {
        let slot = value46.slot;
        return h.equal(slot, "dialog");
      })()
    ) {
      let slot = value46.slot;

      if (this.confirming) {
        this.confirming = false;
        if (this.dialog_open) {
          this.$list_dialog();
        }
      } else {
        this.dialog_open = false;
      }
    } else if (
      value46?.kind === "widget" &&
      (() => {
        let slot = value46.slot;
        let id = value46.id;
        return (h.equal(slot, "settings.page") || h.equal(slot, "friends.add")) && h.equal(id, "#opened");
      })()
    ) {
      let slot = value46.slot;
      let id = value46.id;

      this.$look(false);
      this.$draw();
    } else if (value46?.kind === "widget") {
      let id = value46.id;
      {
        const value47 = h.as_str(id);
        if (value47 === "refresh") {
          this.$look(true);
          this.$draw();
        } else if (value47 === "create") {
          this.$create();
        } else if (value47 === "revoke") {
          if (h.is_empty(this.list)) {
            return;
          }

          if (this.host.boolean("confirm_revoke")) {
            this.confirming = true;
            this.$confirm_dialog();
          } else {
            this.$revoke();
          }
        } else if (value47 === "revoke_yes") {
          this.$revoke();
          this.$close_confirm();
        } else if (value47 === "keep") {
          this.$close_confirm();
        } else {
          let other = value47;

          let value48;
          let code;
          if (
            ((value48 = h.filter(h.strip_prefix(other, "copy."), (code) => clean_code(code))),
            value48 != null) &&
            ((code = value48), true)
          ) {
            let code49 = code;
            this.$copy(code49, "copy");
          }
        }
      }
    } else {
    }
  }
  $command(_ctx, command) {
    {
      const value50 = h.as_str(command.name);
      if (value50 === "create-friend-invite") {
        this.$create();
      } else if (value50 === "view-friend-invites") {
        this.dialog_open = true;
        this.$list_dialog();
        this.$look(false);
      } else if (value50 === "revoke-friend-invites") {
        if (this.host.boolean("confirm_revoke") && !(this.loaded && h.is_empty(this.list))) {
          this.confirming = true;
          this.$confirm_dialog();
        } else {
          this.$revoke();
        }
      } else {
      }
    }
    return "none";
  }
}
const plugin = new FriendInvites();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  command(command) {
    return plugin.$command({}, command);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
