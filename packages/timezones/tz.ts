import { RULES, ZONES } from "./zones";
export const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
export class Style {
  twenty_four = false;
  seconds = false;
}
type Region = {
  label: string;
  zones: number[];
};
const pad = (n: number) => String(n).padStart(2, "0");
function utcOffset(seconds: number) {
  if (!seconds) return "UTC";
  const minutes = Math.floor(Math.abs(seconds) / 60);
  return (
    "UTC" +
    (seconds < 0 ? "-" : "+") +
    Math.floor(minutes / 60) +
    (minutes % 60 ? ":" + pad(minutes % 60) : "")
  );
}
export function clock(seconds: number, style: Style) {
  const date = new Date(seconds * 1000);
  const hour = date.getUTCHours();
  const time = ":" + pad(date.getUTCMinutes()) + (style.seconds ? ":" + pad(date.getUTCSeconds()) : "");
  return style.twenty_four ? pad(hour) + time : (hour % 12 || 12) + time + (hour < 12 ? " AM" : " PM");
}
export function long(seconds: number, style: Style) {
  const date = new Date(seconds * 1000);
  const day =
    WEEKDAYS[date.getUTCDay()] +
    " " +
    date.getUTCDate() +
    " " +
    MONTHS[date.getUTCMonth()] +
    " " +
    date.getUTCFullYear();
  return day + ", " + clock(seconds, style);
}

/** A zone's index in [`ZONES`], by its exact name. */
export function find(zone: string) {
  let low = 0,
    high = ZONES.length;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    const name = ZONES[mid][0];
    if (name === zone) return mid;
    if (name < zone) low = mid + 1;
    else high = mid;
  }
}
export function name(index: number) {
  return ZONES[index]?.[0] ?? "UTC";
}

// The bundled POSIX TZ rules use signed hours with optional minutes and seconds.
function duration(text: string) {
  const [hours, minutes = 0, seconds = 0] = text.replace(/^[+-]/, "").split(":").map(Number);
  return (text.startsWith("-") ? -1 : 1) * (hours * 3600 + minutes * 60 + seconds);
}

// Convert a local transition (e.g. M3.5.0/2, last Sunday of March at 02:00)
// to Unix seconds using the offset immediately before the clocks change.
function transition(year: number, rule: string, offset: number) {
  const [day, time = "2"] = rule.split("/");
  let midnight: number;
  if (day.startsWith("M")) {
    const [month, week, weekday] = day.slice(1).split(".").map(Number);
    const first = new Date(Date.UTC(year, month - 1, 1)).getUTCDay();
    let date = 1 + ((weekday - first + 7) % 7) + (week - 1) * 7;
    if (date > new Date(Date.UTC(year, month, 0)).getUTCDate()) date -= 7;
    midnight = Date.UTC(year, month - 1, date);
  } else if (day.startsWith("J")) {
    // Julian day numbers skip leap day.
    const n = Number(day.slice(1));
    const leap = new Date(Date.UTC(year, 1, 29)).getUTCMonth() === 1;
    midnight = Date.UTC(year, 0, n + Number(leap && n >= 60));
  } else {
    midnight = Date.UTC(year, 0, Number(day) + 1);
  }
  return midnight / 1000 + duration(time) - offset;
}
function local(name: string, offset: number) {
  const label = name.replace(/^<|>$/g, "");
  return {
    offset,
    short: /^[+-]|^\d+$/.test(label) ? utcOffset(offset) : label,
  };
}
export function at(index: number, utc: number) {
  const zone = ZONES[index];
  if (!zone) return local("UTC", 0);
  const [names, start = "M3.2.0", end = "M11.1.0"] = RULES[zone[1]].split(",");
  const match = /^(<[^>]+>|[a-zA-Z]+)([+-]?[\d:]+)(?:(<[^>]+>|[a-zA-Z]+)([+-]?[\d:]+)?)?$/.exec(names);
  if (!match) return local("UTC", 0);
  const [, standard, west, summer, summerWest] = match;
  // POSIX offsets count west of UTC. The display counts east.
  const offset = -duration(west);
  if (!summer) return local(standard, offset);
  const daylight = summerWest ? -duration(summerWest) : offset + 3600;
  const year = new Date((utc + offset) * 1000).getUTCFullYear();
  const from = transition(year, start, offset);
  const to = transition(year, end, daylight);
  const active = from < to ? utc >= from && utc < to : utc >= from || utc < to;
  return active ? local(summer, daylight) : local(standard, offset);
}
function city(index: number) {
  const zone = name(index);
  if (zone.startsWith("Etc/GMT")) return utcOffset(-Number(zone.slice(7)) * 3600);
  return zone.slice(zone.indexOf("/") + 1).replaceAll("_", " ");
}
function compareCities(a: number, b: number) {
  const left = city(a),
    right = city(b);
  return left < right ? -1 : left > right ? 1 : 0;
}

// Keep each region under the picker's 64-option limit.
export function regions() {
  const areas = new Map<string, number[]>();
  for (const [index, [name, , offered]] of ZONES.entries()) {
    if (!offered) continue;
    const slash = name.indexOf("/");
    const area = slash < 0 || name.startsWith("Etc/") ? "UTC offsets" : name.slice(0, slash);
    const group = areas.get(area);
    if (group) group.push(index);
    else areas.set(area, [index]);
  }
  const regions: Region[] = [];
  for (const [area, zones] of areas) {
    if (area === "UTC offsets") {
      zones.sort((a, b) => at(a, 0).offset - at(b, 0).offset);
      regions.push({
        label: area,
        zones,
      });
      continue;
    }
    zones.sort((a, b) => compareCities(a, b));
    const parts = Math.ceil(zones.length / 50);
    if (parts <= 1) {
      regions.push({
        label: area,
        zones,
      });
      continue;
    }
    const size = Math.ceil(zones.length / parts);
    for (let i = 0; i < zones.length; i += size) {
      const group = zones.slice(i, i + size);
      const first = initial(city(group[0]));
      const last = initial(city(group[group.length - 1]));
      regions.push({
        label: area + " (" + first + "–" + last + ")",
        zones: group,
      });
    }
  }
  return regions;
}
export function initial(nextCity: string) {
  return Array.from(nextCity).slice(0, 3).join("");
}
export function search(query: string, most: number) {
  const words = query.trim().toLowerCase().split(/\s+/);
  if (!words[0]) return [];
  const matches: number[] = [];
  for (const [index, [name]] of ZONES.entries()) {
    const label = city(index).toLowerCase();
    if (words.every((word) => name.toLowerCase().includes(word) || label.includes(word.replaceAll("_", " "))))
      matches.push(index);
  }
  // Prefer the canonical names over aliases.
  return matches
    .sort(
      (a, b) =>
        Number(ZONES[b][2]) - Number(ZONES[a][2]) ||
        (String(a) < String(b) ? -1 : String(a) > String(b) ? 1 : 0),
    )
    .slice(0, most);
}
