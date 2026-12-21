import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as indexLib from "../../kit/index";
import * as textLib from "../../kit/text";
import * as tzLib from "./tz";
import * as uiLib from "../../kit/ui";
import * as zonesLib from "./zones";
export const DATABASE = "https://timezone.creations.works/list";
export const TICKS = 60;
export function bare(person) {
  return textLib.person_id(person);
}
export const OLD_ACCOUNT_KEY = "Discord";
export function sent_at(message) {
  return h.discord_snowflake_ms(message);
}
export function read_database(body) {
  try {
    let entries = h.requireValue(h.map_err(h.json(body), (error) => `its list made no sense: ${error}`));
    return h.dictionary(
      h.filter_map(h.iter(entries), (arg1) => {
        try {
          let id = arg1[0];
          let entry = arg1[1];
          return [
            h.requireValue(/^\d+$/.test(id) ? id : undefined),
            h.integer(h.requireValue(tzLib.find(h.requireValue(entry.timezone)))),
          ];
        } catch (error) {
          return h.propagate(error);
        }
      }),
    );
  } catch (error) {
    return h.propagate(error);
  }
}
export function pack(database) {
  let out = "";
  for (const item2 of h.items(database)) {
    let id = item2[0];
    let zone = item2[1];
    if (!h.is_empty(out)) {
      out = h.append(out, ",");
    }

    out += `${id}:${zone}`;
  }
  return out;
}
export function unpack(text) {
  try {
    return h.dictionary(
      h.filter_map(h.split(text, ","), (pair) => {
        try {
          let value3 = h.requireValue(h.split_once(pair, ":"));
          let id = value3[0];
          let zone = value3[1];
          let zone4 = h.requireValue(h.ok(h.parse(zone)));
          h.requireValue(Number(zone4) < h.len(zonesLib.ZONES) ? true : undefined);
          return [h.requireValue(/^\d+$/.test(id) ? id : undefined), zone4];
        } catch (error) {
          return h.propagate(error);
        }
      }),
    );
  } catch (error) {
    return h.propagate(error);
  }
}
export function describe(zone, at_ms, look, system) {
  let utc = h.integer(Math.trunc(at_ms / 1000));
  let local = tzLib.at(zone, utc);
  let shifted = utc + Number(local.offset);
  let time = tzLib.clock(shifted, look.style);
  let name = tzLib.name(zone);
  let is_local = look.info && !look.name_local && h.equal(system, name);
  let short5;
  if (!look.info) {
    short5 = time;
  } else {
    if (is_local) {
      short5 = "local";
    } else {
      short5 = `${time} ${local.short}`;
    }
  }

  let long = tzLib.long(shifted, look.style);
  let tip6;
  if (is_local) {
    tip6 = `${long} (Your local timezone)`;
  } else {
    tip6 = long;
  }

  return [short5, tip6];
}
export const OPTIONS = 64;
export function people_s(count) {
  if (h.equal(count, 1)) {
    return "1 person's";
  } else {
    return `${count} people's`;
  }
}
export function ago(now, then) {
  let minutes = Math.trunc(h.saturating_sub(now, then) / 60_000);
  {
    const value7 = minutes;
    if (value7 === 0) {
      return "just now";
    } else if (value7 >= 1 && value7 <= 59) {
      return `${minutes} min ago`;
    } else {
      return `${Math.trunc(minutes / 60)} h ago`;
    }
  }
}
export class Saved {
  zone = "";
  name = "";
}
export class Look {
  style = new tzLib.Style();
  info = false;
  name_local = false;
}
export class Picker {
  person = "";
  name = "";
  region = 0;
  chosen = undefined;
  search = "";
}
export class Timezones {
  host = new hostLib.Host();
  started = false;
  saved = Object.create(null);
  database = Object.create(null);
  database_at = 0;
  database_state = "";
  me = "";
  system_zone = undefined;
  dm_other = Object.create(null);
  shown = [];
  ticks = 0;
  picker = undefined;
  regions = [];
  friends = [];
  avatars = Object.create(null);
  page_friend = "";
  refresh_asked = false;
  names = Object.create(null);
  $look() {
    return Object.assign(new Look(), {
      style: { twenty_four: this.host.boolean("twenty_four"), seconds: this.host.boolean("seconds") },
      info: this.host.boolean("show_info"),
      name_local: this.host.boolean("show_local_name"),
    });
  }
  $zone_of(person) {
    try {
      let person8 = bare(person);
      let saved = h.and_then(h.get(this.saved, person8), (saved) => tzLib.find(saved.zone));
      let from_database = () => {
        try {
          if (!this.host.boolean("use_database")) {
            return undefined;
          }

          let id = person8;
          return h.map(h.get(this.database, id), (zone) => Number(zone));
        } catch (error) {
          return h.propagate(error);
        }
      };
      if (this.host.boolean("prefer_database")) {
        return from_database() ?? saved;
      } else {
        return h.otherwise(saved, from_database);
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $name_of(person) {
    let person9 = bare(person);
    {
      let name = h.get(this.names, person9);
      if (name != null) {
        return h.clone(name);
      }
    }
    {
      let value11;
      let saved;
      if (
        ((value11 = h.filter(h.get(this.saved, person9), (saved) => !h.is_empty(saved.name))),
        value11 != null) &&
        ((saved = value11), true)
      ) {
        return h.clone(saved.name);
      }
    }
    {
      let value12;
      let name;
      if (
        ((value12 = h.find(h.iter(this.friends), (arg13) => {
          let id = arg13[0];
          return h.equal(bare(id), person9);
        })),
        value12 != null) &&
        ((name = value12[1]), true)
      ) {
        return h.clone(name);
      }
    }
    return "this person";
  }
  $learn_name(person) {
    let key = bare(person);
    if (h.contains_key(this.names, key)) {
      return;
    }

    {
      let value14;
      let found;
      let value15;
      let name;
      if (
        ((value14 = this.host.ask("people.get", { person: person }, "name")),
        value14 != null && h.has(value14, "ok")) &&
        ((found = value14.ok), true) &&
        ((value15 = h.as_str(found?.["display_name"]) ?? h.as_str(found?.["name"])), value15 != null) &&
        ((name = value15), true)
      ) {
        h.insert(this.names, key, name);
      }
    }
  }
  $start() {
    if (this.started) {
      return;
    }

    this.started = true;
    this.host.load(manifest);
    this.host.read_all();
    this.saved = hostLib.get(this.host, "zones") ?? Object.create(null);
    {
      let value16;
      let me;
      if (
        ((value16 = this.host.ask("account.me", {}, "me")), value16 != null && h.has(value16, "ok")) &&
        ((me = value16.ok), true)
      ) {
        this.me = bare(h.as_str(me?.["id"]) ?? "");
      }
    }
    this.$move_old_own_zone();
    {
      let value17;
      let locale;
      if (
        ((value17 = this.host.ask("app.locale", {}, "locale")), value17 != null && h.has(value17, "ok")) &&
        ((locale = value17.ok), true)
      ) {
        this.system_zone = h.map(
          h.filter(h.as_str(locale?.["time_zone"]), (zone) => tzLib.find(zone) != null),
          h.to_owned,
        );
      }
    }
    this.regions = tzLib.regions();
    this.$load_database();
    this.$draw_section();
    this.$draw_page();
  }
  $move_old_own_zone() {
    if (h.is_empty(this.me) || h.equal(this.me, OLD_ACCOUNT_KEY) || !h.discord_is_snowflake(this.me)) {
      return;
    }

    let value18 = h.remove(this.saved, OLD_ACCOUNT_KEY);
    if (!(value18 != null)) {
      return;
    }
    let old = value18;
    h.entry(this.saved, h.clone(this.me)).$or_insert(old);
    hostLib.put(this.host, "zones", this.saved);
  }
  $load_database() {
    if (!this.host.boolean("use_database")) {
      this.database_state = "Off.";
      return;
    }

    let kept = hostLib.get(this.host, "database");
    {
      let value19;
      let kept20;
      if (
        ((value19 = kept), value19 != null) &&
        ((kept20 = value19), true) &&
        h.equal(h.as_u64(kept20?.["table"]), h.integer(h.len(zonesLib.ZONES)))
      ) {
        this.database = unpack(h.as_str(kept20?.["data"]) ?? "");
        this.database_at = h.as_u64(kept20?.["at"]) ?? 0;
      }
    }
    let hours = h.integer(Math.max(hostLib.integer(this.host, "database_hours"), 1));
    let now = hostLib.now_ms();
    if (h.is_empty(this.database) || h.saturating_sub(now, this.database_at) > hours * 3_600_000) {
      this.$fetch_database();
    } else {
      this.database_state = `${people_s(h.len(this.database))} time zones, read ${ago(now, this.database_at)}.`;
    }
  }
  $fetch_database() {
    this.database_state = "Reading the list…";
    let chosen = this.host.string("database_url");
    let base = h.trim_end_matches(chosen.trim(), "/");
    let url21;
    if (!h.starts_with(base, "https://")) {
      url21 = DATABASE;
    } else {
      if (h.ends_with(base, "/list")) {
        url21 = base;
      } else {
        url21 = `${base}/list`;
      }
    }

    let request = h.http_HttpRequest_get(url21).$with_header("Accept", "application/json");
    {
      let answer = this.host.ask("http.fetch", request, "database");
      if (answer != null) {
        this.$reply("database", answer);
      }
    }
  }
  $reply(tag, answer) {
    try {
      const value23 = tag;
      if (value23 === "database") {
        let outcome24;
        {
          const value25 = answer;
          if (h.has(value25, "ok")) {
            let value = value25.ok;
            {
              const value26 = value;
              if (
                !h.failed(value26) &&
                (() => {
                  let response = value26;
                  return h.http_HttpResponse_is_success(response);
                })()
              ) {
                let response = value26;
                {
                  const value27 = h.http_body(response);
                  if (!h.failed(value27)) {
                    let bytes = value27;
                    outcome24 = read_database(h.from_utf8_lossy(bytes));
                  } else if (h.failed(value27)) {
                    let error = value27.failure;
                    outcome24 = h.error(`its answer couldn't be read: ${error}`);
                  }
                }
              } else if (!h.failed(value26)) {
                let response = value26;
                outcome24 = h.error(`it answered ${response.status}`);
              } else if (h.failed(value26)) {
                let error = value26.failure;
                outcome24 = h.error(`the answer made no sense: ${error}`);
              }
            }
          } else if (h.has(value25, "error")) {
            let message = value25.error?.message ?? value25.denied?.reason;
            outcome24 = h.error(message);
          } else if (h.has(value25, "denied")) {
            let reason = value25.error?.message ?? value25.denied?.reason;
            outcome24 = h.error(reason);
          } else {
            outcome24 = h.error("Yapfast gave an answer this plugin didn't expect");
          }
        }
        {
          const value28 = outcome24;
          if (!h.failed(value28)) {
            let database = value28;
            {
              this.database = database;
              this.database_at = hostLib.now_ms();
              let kept = { table: h.len(zonesLib.ZONES), at: this.database_at, data: pack(this.database) };
              hostLib.put(this.host, "database", kept);
              this.database_state = `${people_s(h.len(this.database))} time zones, read just now.`;
              indexLib.redecorate();
              this.$draw_section();
              if (h.take(this.refresh_asked, (next) => (this.refresh_asked = next))) {
                uiLib.toast("Timezones refreshed successfully!");
              }
            }
          } else if (h.failed(value28)) {
            let why = value28.failure;

            this.database_state = `Couldn't read the list: ${why}.`;
            if (h.take(this.refresh_asked, (next) => (this.refresh_asked = next))) {
              uiLib.toast("Timezones Failed to refresh!");
            }
          }
        }
        this.$draw_page();
      } else if (value23 === "friends") {
        let value29;
        let friends;
        if (
          ((value29 = answer), h.has(value29, "ok") && Array.isArray(value29.ok)) &&
          ((friends = value29.ok), true)
        ) {
          this.avatars = h.dictionary(
            h.filter_map(h.iter(friends), (friend) => {
              try {
                return [
                  h.requireValue(h.as_str(friend?.["id"])),
                  h.requireValue(h.as_str(friend?.["avatar"])),
                ];
              } catch (error) {
                return h.propagate(error);
              }
            }),
          );
          this.friends = h.collect(
            h.filter_map(h.iter(friends), (friend) => {
              try {
                return [h.requireValue(h.as_str(friend?.["id"])), h.requireValue(h.as_str(friend?.["name"]))];
              } catch (error) {
                return h.propagate(error);
              }
            }),
          );
          h.sort_by_key(this.friends, (arg30) => {
            let name = arg30[1];
            return name.toLowerCase();
          });
          h.truncate(this.friends, 64);
          this.$draw_page();
        } else {
          h.log_warn(`the friends list didn't come: ${h.format(answer, "?")}`);
        }
      } else {
      }
    } catch (error) {
      return h.propagate(error);
    }
  }
  $section_for(person) {
    try {
      if (h.equal(bare(person), this.me) && !this.host.boolean("show_own")) {
        return undefined;
      }

      let zone = h.requireValue(this.$zone_of(person));
      let value31 = describe(zone, hostLib.now_ms(), this.$look(), this.system_zone);
      let short = value31[0];
      let tip = value31[1];
      let shown32;
      if (h.equal(short, "local")) {
        shown32 = "*local*";
      } else {
        shown32 = short;
      }

      return uiLib.tree([uiLib.row([uiLib.tip(uiLib.muted(shown32), tip)])]);
    } catch (error) {
      return h.propagate(error);
    }
  }
  $draw_section() {
    if (!this.host.boolean("profile_time")) {
      uiLib.clear_slot("profile.section");
      return;
    }

    for (const item33 of h.items(this.shown)) {
      let person = item33[0];
      {
        const value34 = this.$section_for(person);
        if (value34 != null) {
          let tree = value34;
          uiLib.set_slot_for("profile.section", person, tree);
        } else if (value34 == null) {
          uiLib.clear_slot_for("profile.section", person);
        }
      }
    }
  }
  $show(person) {
    this.$learn_name(person);
    let name = this.$name_of(person);
    h.retain(this.shown, (arg35) => {
      let shown = arg35[0];
      return !h.equal(bare(shown), bare(person));
    });
    this.shown = h.append(this.shown, [person, name]);
    if (h.len(this.shown) > 4) {
      h.remove(this.shown, 0);
    }

    if (h.equal(this.ticks, 0)) {
      hostLib.post("timers.every", { interval_ms: 60_000, tag: "clock" });
    }

    this.ticks = TICKS;
    this.$draw_section();
  }
  $open_picker(person) {
    this.$learn_name(person);
    let chosen = h.otherwise(this.$zone_of(person), () => h.and_then(this.system_zone, tzLib.find));
    let region =
      h.and_then(chosen, (zone) =>
        h.position(h.iter(this.regions), (region) => h.contains(region.zones, zone)),
      ) ?? 0;
    this.picker = Object.assign(new Picker(), {
      person: person,
      name: this.$name_of(person),
      region: region,
      chosen: chosen,
      search: "",
    });
    this.$draw_picker();
  }
  $draw_picker() {
    let value36 = this.picker;
    if (!(value36 != null)) {
      return;
    }
    let picker = value36;
    let now = hostLib.now_ms();
    let option = (zone) => `${tzLib.name(zone)} (${tzLib.at(zone, h.integer(Math.trunc(now / 1000))).short})`;
    let zones37;
    if (h.is_empty(picker.search.trim())) {
      zones37 = h.map(h.get(this.regions, picker.region), (region) => h.clone(region.zones)) ?? "";
    } else {
      zones37 = tzLib.search(picker.search, OPTIONS);
    }

    {
      let value38;
      let chosen;
      if (
        ((value38 = picker.chosen), value38 != null) &&
        ((chosen = value38), true) &&
        !h.contains(zones37, chosen)
      ) {
        h.insert(zones37, 0, chosen);
      }
    }
    h.truncate(zones37, OPTIONS);
    let options = h.collect(h.map(h.iter(zones37), (zone) => option(zone)));
    let options39 = h.collect(h.map(h.iter(options), h.as_str));
    let chosen = h.map(picker.chosen, option) ?? "";
    let rows = [
      uiLib.row([uiLib.title("Timezones")]),
      uiLib.row([uiLib.heading("Select Timezone")]),
      uiLib.row([uiLib.input("search", "Search", picker.search)]),
    ];
    if (h.is_empty(options39)) {
      rows = h.append(rows, uiLib.row([uiLib.muted("No results found")]));
    } else {
      rows = h.append(
        rows,
        uiLib.row([uiLib.fill(uiLib.dropdown("zone", "Select a Timezone", options39, chosen))]),
      );
    }

    rows = h.append(
      rows,
      uiLib.row([
        uiLib.at_end(uiLib.danger("remove", "Delete timezone")),
        uiLib.at_end(uiLib.enabled(uiLib.primary("save", "Save"), picker.chosen != null)),
      ]),
    );
    uiLib.dialog_about(picker.person, uiLib.tree(rows));
  }
  $picker_input(id, value) {
    let value40 = this.picker;
    if (!(value40 != null)) {
      return;
    }
    let picker = value40;
    {
      const value41 = id;
      if (value41 === "search") {
        picker.search = value;
      } else if (value41 === "zone") {
        let name = h.split(value, " (").next() ?? value;
        {
          let zone = tzLib.find(name);
          if (zone != null) {
            picker.chosen = zone;
            {
              let value43;
              let index;
              if (
                ((value43 = h.position(h.iter(this.regions), (region) => h.contains(region.zones, zone))),
                value43 != null) &&
                ((index = value43), true)
              ) {
                picker.region = index;
              }
            }
          }
        }
      } else if (value41 === "save") {
        let value44 = [picker.chosen, h.clone(picker.person), h.clone(picker.name)];
        if (!(value44[0] != null)) {
          return;
        }
        let zone = value44[0];
        let person = value44[1];
        let name = value44[2];
        h.insert(
          this.saved,
          bare(person),
          Object.assign(new Saved(), { zone: tzLib.name(zone), name: name }),
        );
        this.$after_change(person, undefined);
        return;
      } else if (value41 === "remove") {
        let person = h.clone(picker.person);
        h.remove(this.saved, bare(person));
        this.$after_change(person, undefined);
        return;
      } else {
        return;
      }
    }
    this.$draw_picker();
  }
  $after_change(person, said) {
    hostLib.put(this.host, "zones", this.saved);
    this.picker = undefined;
    uiLib.clear_slot("dialog");
    {
      let said46 = said;
      if (said46 != null) {
        uiLib.toast(said46);
      }
    }
    indexLib.redecorate();
    if (
      h.any(h.iter(this.shown), (arg47) => {
        let shown = arg47[0];
        return h.equal(bare(shown), bare(person));
      })
    ) {
      this.$draw_section();
    }

    this.$draw_page();
  }
  $draw_page() {
    let form = (keys) => uiLib.row([uiLib.settings_form(keys)]);
    let rows = uiLib.group("Time", [
      form(["show_own", "twenty_four", "show_info", "message_time", "recipient_in_dms", "profile_time"]),
    ]);
    rows = h.extended(
      rows,
      uiLib.group("Database", [
        form(["use_database", "database_url", "prefer_database", "database_hours"]),
        uiLib.row([
          uiLib.setting(
            "Refresh Database Timezones",
            this.database_state,
            uiLib.small(uiLib.secondary("refresh", "Refresh")),
          ),
        ]),
        uiLib.row([
          uiLib.muted("To put your own timezone on the shared database, set it on timezone.creations.works."),
        ]),
      ]),
    );
    rows = h.extended(rows, uiLib.group("More", [form(["show_local_name", "seconds"])]));
    let now = hostLib.now_ms();
    let look = this.$look();
    let caption48;
    if (h.is_empty(this.saved)) {
      caption48 = "Local timezones";
    } else {
      caption48 = `Local timezones · ${Math.min(h.len(this.saved), 60)}`;
    }

    rows = h.append(rows, uiLib.row([uiLib.caption(caption48)]));
    if (h.is_empty(this.saved)) {
      rows = h.append(
        rows,
        uiLib.row([
          uiLib.empty_state(
            "clock",
            "No timezones set yet",
            "Right-click someone and choose Set local timezone, or pick a friend below.",
          ),
        ]),
      );
    } else {
      for (const item49 of h.items(h.enumerate(h.iter(this.saved).take(60)))) {
        let index = item49[0];
        let person = item49[1][0];
        let saved = item49[1][1];
        let short =
          h.map(tzLib.find(saved.zone), (zone) => describe(zone, now, look, this.system_zone)[0]) ?? "";
        let name50;
        if (h.is_empty(saved.name)) {
          name50 = h.as_str(person);
        } else {
          name50 = h.as_str(saved.name);
        }

        let sub51;
        if (h.is_empty(short)) {
          sub51 = h.clone(saved.zone);
        } else {
          sub51 = `${saved.zone} · ${short}`;
        }

        let avatar =
          h.clone(
            h.and_then(
              h.find(h.iter(this.friends), (arg53) => {
                let id = arg53[0];
                return h.equal(bare(id), person);
              }),
              (arg52) => {
                let id = arg52[0];
                return h.get(this.avatars, id);
              },
            ),
          ) ?? "";
        rows = h.append(
          rows,
          uiLib.row([
            uiLib.list_row(avatar, name50, sub51, true, [
              uiLib.ghost(`change.${index}`, "Change"),
              uiLib.ghost(`forget.${index}`, "Delete"),
            ]),
          ]),
        );
      }
    }

    if (h.is_empty(this.friends)) {
      rows = h.append(
        rows,
        uiLib.row([uiLib.muted("Your friends appear here to pick from once Yapfast lists them.")]),
      );
    } else {
      let options = h.collect(
        h.map(h.iter(this.friends), (arg54) => {
          let id = arg54[0];
          let name = arg54[1];
          return [h.clone(name), h.clone(h.get(this.avatars, id)) ?? ""];
        }),
      );
      let chosen55;
      if (
        h.any(h.iter(this.friends), (arg56) => {
          let name = arg56[1];
          return h.equal(name, this.page_friend);
        })
      ) {
        chosen55 = h.as_str(this.page_friend);
      } else {
        chosen55 = h.as_str(options[0][0]);
      }

      rows = h.append(
        rows,
        uiLib.row([
          uiLib.setting_with("Set a friend's timezone", "", [
            uiLib.picker_with_icons("friend", "", options, chosen55),
            uiLib.small(uiLib.secondary("add", "Set")),
          ]),
        ]),
      );
    }

    if (!h.is_empty(this.me)) {
      let mine57;
      {
        const value58 = this.$zone_of(this.me);
        if (value58 != null) {
          let zone = value58;
          mine57 = tzLib.name(zone);
        } else if (value58 == null) {
          const value59 = this.system_zone;
          if (value59 != null) {
            let zone = value59;
            mine57 = `Not set. This computer says ${zone}.`;
          } else if (value59 == null) {
            mine57 = "Not set.";
          }
        }
      }
      rows = h.append(
        rows,
        uiLib.row([uiLib.setting("Your timezone", mine57, uiLib.small(uiLib.secondary("own", "Set yours")))]),
      );
    }

    uiLib.set_slot("settings.page", uiLib.tree(rows));
  }
  $page_input(id, value) {
    const value60 = id;
    if (value60 === "#opened") {
      {
        let answer = this.host.ask("people.friends", {}, "friends");
        if (answer != null) {
          this.$reply("friends", answer);
        }
      }
      this.$draw_page();
    } else if (value60 === "friend") {
      this.page_friend = value;
      this.$draw_page();
    } else if (value60 === "add") {
      let person = h.map(
        h.find(h.iter(this.friends), (arg64) => {
          let name = arg64[1];
          return h.equal(name, this.page_friend);
        }) ?? h.first(this.friends),
        (arg62) => {
          let id63 = arg62[0];
          let name = arg62[1];
          return [h.clone(id63), h.clone(name)];
        },
      );
      {
        let value65;
        let person66;
        let name;
        if (
          ((value65 = person), value65 != null) &&
          ((person66 = value65[0]), true) &&
          ((name = value65[1]), true)
        ) {
          h.insert(this.names, bare(person66), name);
          this.$open_picker(person66);
        }
      }
    } else if (value60 === "own") {
      let me = h.clone(this.me);
      h.entry(this.names, h.clone(me)).$or_insert_with(() => "you");
      this.$open_picker(me);
    } else if (value60 === "refresh") {
      this.refresh_asked = true;
      this.$fetch_database();
      this.$draw_page();
    } else {
      let other = value60;
      {
        let saved = (prefix) =>
          h.and_then(
            h.and_then(h.strip_prefix(other, prefix), (index) => h.ok(h.parse(index))),
            (index) => h.clone(h.nth(h.keys(this.saved), index)),
          );
        {
          let person = saved("change.");
          if (person != null) {
            this.$open_picker(person);
          } else {
            let person = saved("forget.");
            if (person != null) {
              let name = this.$name_of(person);
              h.remove(this.saved, person);
              this.$after_change(person, `Deleted the timezone set for ${name}`);
            }
          }
        }
      }
    }
  }
  $decorate(request) {
    try {
      this.$start();
      let author = bare(request.author);
      let dm = textLib.is_dm(request.room);
      if (dm && !request.own && !h.is_empty(author)) {
        let known = h.insert(this.dm_other, h.clone(request.room), h.clone(author));
        if (known == null && this.host.boolean("recipient_in_dms")) {
          indexLib.redecorate();
        }
      }

      if (!this.host.boolean("message_time")) {
        return undefined;
      }

      let person69;
      if (request.own || (!h.is_empty(this.me) && h.equal(author, this.me))) {
        const value70 = h.get(this.dm_other, request.room);
        if (
          value70 != null &&
          (() => {
            let other = value70;
            return dm && this.host.boolean("recipient_in_dms");
          })()
        ) {
          let other = value70;
          person69 = h.clone(other);
        } else if (true && (() => this.host.boolean("show_own"))()) {
          person69 = author;
        } else {
          return undefined;
        }
      } else {
        person69 = author;
      }

      let zone = h.requireValue(this.$zone_of(person69));
      let at = h.otherwise(sent_at(request.message), hostLib.now_ms);
      let value71 = describe(zone, at, this.$look(), this.system_zone);
      let short = value71[0];
      let tip = value71[1];
      return indexLib.Decoration.author([indexLib.AuthorBadge.new_(short, "muted").$tip(tip)]).$into_answer();
    } catch (error) {
      return h.propagate(error);
    }
  }
  $activate(_ctx, _activation) {
    this.$start();
    return undefined;
  }
  $answered(ctx) {
    this.$start();
    let answers = this.host.absorb(ctx);
    if (answers.touched()) {
      if (
        h.any(h.iter(answers.settings), (key) => h.equal(key, "use_database")) &&
        this.host.boolean("use_database") &&
        h.is_empty(this.database)
      ) {
        this.$load_database();
      }

      indexLib.redecorate();
      this.$draw_section();
      this.$draw_page();
    }

    for (const item72 of h.items(answers.replies)) {
      let tag = item72[0];
      let answer = item72[1];
      this.$reply(tag, answer);
    }
  }
  $timer(_ctx, tag) {
    this.$start();
    if (h.equal(tag, "clock")) {
      this.ticks = h.saturating_sub(this.ticks, 1);
      if (h.equal(this.ticks, 0)) {
        hostLib.post("timers.cancel", { tag: "clock" });
      }

      this.$draw_section();
    }

    return undefined;
  }
  $event(_ctx, event) {
    this.$start();
    {
      let value73;
      let opened;
      if (
        ((value73 = indexLib.ProfileOpen.of(event)), value73 != null) &&
        ((opened = value73), true) &&
        this.host.boolean("profile_time")
      ) {
        this.$show(opened.person);
      }
    }
    return undefined;
  }
  $input(_ctx, input) {
    this.$start();
    {
      const value74 = input;
      if (
        value74?.kind === "menu" &&
        (() => {
          let action = value74.action;
          let target = value74.target;
          return h.equal(action, "set");
        })()
      ) {
        let action = value74.action;
        let target = value74.target;
        this.$open_picker(target);
      } else if (
        value74?.kind === "menu" &&
        (() => {
          let action = value74.action;
          let target = value74.target;
          return h.equal(action, "time");
        })()
      ) {
        let action = value74.action;
        let target = value74.target;
        {
          this.$show(target);
          let name = this.$name_of(target);
          {
            const value75 = this.$zone_of(target);
            if (value75 != null) {
              let zone = value75;
              {
                let value76 = describe(zone, hostLib.now_ms(), this.$look(), this.system_zone);
                let short = value76[0];
                let tip = value76[1];
                uiLib.toast(`${name}: ${short} · ${tip}`);
              }
            } else if (value75 == null) {
              uiLib.toast(`No timezone is known for ${name}: choose Set local timezone in their menu`);
            }
          }
        }
      } else if (
        value74?.kind === "widget" &&
        (() => {
          let slot = value74.slot;
          let id = value74.id;
          let value = value74.value;
          return h.equal(slot, "dialog");
        })()
      ) {
        let slot = value74.slot;
        let id = value74.id;
        let value = value74.value;
        this.$picker_input(id, value);
      } else if (
        value74?.kind === "dismissed" &&
        (() => {
          let slot = value74.slot;
          return h.equal(slot, "dialog");
        })()
      ) {
        let slot = value74.slot;
        this.picker = undefined;
      } else if (
        value74?.kind === "widget" &&
        (() => {
          let slot = value74.slot;
          let id = value74.id;
          let value = value74.value;
          return h.equal(slot, "settings.page");
        })()
      ) {
        let slot = value74.slot;
        let id = value74.id;
        let value = value74.value;
        this.$page_input(id, value);
      } else {
      }
    }
  }
}
const plugin = new Timezones();
register({
  decorate(request) {
    return plugin.$decorate(h.hydrate(new indexLib.DecorateRequest(), request));
  },
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
    for (const tag of batch.timers ?? []) plugin.$timer(batch, tag);
    for (const event of batch.events) plugin.$event(batch, event);
  },
});
