import { register, type Batch, type Event, type Json } from "@yapfast/sdk";
import type { Input } from "../../kit/input";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host, getStored, putStored } from "../../kit/host";
import { Request, answer as requestAnswer } from "../../kit/request";
import * as uiLib from "../../kit/ui";
import * as voiceLib from "../../kit/voice";

export const NORMAL = 100;
export const STREAM_NORMAL = 54;

/** The slider value that is nothing chosen. */
export function normal(stream: boolean) {
  if (stream) return STREAM_NORMAL;
  return NORMAL;
}

/** Whether two slider readings are the same volume (the host rounds). */
export function same(a: number, b: number) {
  return h.abs_diff(a, b) <= 1;
}

/** A person id without a `discord:` prefix. */
export function bare(id: string) {
  return h.rsplit(id, ":").next() ?? id;
}

/** What a field's text says, as a volume Yapfast takes: rounded, 0 to 400. */
export function parse(text: string) {
  try {
    const n = h.requireValue(h.ok(h.parse(h.trim_end_matches(text.trim(), "%").trim())));
    return h.is_finite(n) ? Math.trunc(h.clamp(Math.round(n), 0.0, Number(voiceLib.MAX_PERCENT))) : undefined;
  } catch (error) {
    return h.propagate(error);
  }
}

export function key(person: string, stream: boolean) {
  if (stream) return `${person}/stream`;
  return person;
}

export class Saved {
  toJSON() {
    const result: Partial<this> = {
      ...this,
    };
    if (this.user == null) delete result.user;
    if (this.stream == null) delete result.stream;
    return result;
  }
  user: number | undefined = undefined;
  stream: number | undefined = undefined;
}

export class Dialog {
  person = "";
  name = "";
  stream = false;
  percent = 0;
}

export class BetterVolume {
  host = new Host();
  saved: Record<string, Saved> = Object.create(null);

  /** What was set (or found as it should be) in this call, with the percent: `person` or `person/stream`. */
  applied: Record<string, number> = Object.create(null);
  room: string | undefined = undefined;
  dialog: Dialog | undefined = undefined;

  open(person: string, stream: boolean) {
    const nextPerson = bare(person);
    const volumeResult = voiceLib.volume(nextPerson, stream);
    if (volumeResult == null) {
      uiLib.toast("Volume can only be set for someone in your call.");
      return;
    }
    const now = volumeResult;
    const name = this.nameOf(nextPerson);
    this.dialog = Object.assign(new Dialog(), {
      person: h.clone(nextPerson),
      name,
      stream,
      percent: now.percent,
    });
    this.draw();
  }

  nameOf(person: string) {
    const call = requestAnswer(Request.create("voice.state", null).call());
    return (
      h.and_then(
        h.and_then(
          h.and_then(call, (nextCall) => h.as_array(nextCall?.people)),
          (people) => h.find(h.iter(people), (p) => h.equal(h.map(h.as_str(p?.id), bare), person)),
        ),
        (p) => h.as_str(p?.name),
      ) ?? "This person"
    );
  }

  draw() {
    const nextDialog = this.dialog;
    if (nextDialog == null) return;
    const title = nextDialog.stream ? "Stream Volume" : "User Volume";
    const rows = [
      uiLib.row([uiLib.title(title)]),
      uiLib.row([
        uiLib.muted(
          `${nextDialog.name}: type a number from 0 to 400, ${normal(nextDialog.stream)} is as they come.`,
        ),
      ]),
      uiLib.row([
        uiLib.number(
          "percent",
          "Volume (%)",
          Number(nextDialog.percent),
          0.0,
          Number(voiceLib.MAX_PERCENT),
          1.0,
        ),
      ]),
      uiLib.row([uiLib.at_end(uiLib.button("reset", "Reset")), uiLib.at_end(uiLib.primary("done", "Done"))]),
    ];
    uiLib.dialog_about(nextDialog.person, uiLib.tree(rows));
  }

  /** Sets it now and keeps it (the default is nothing to keep). */
  apply(person: string, stream: boolean, percent: number) {
    voiceLib.set_volume(person, stream, percent).done();
    const entry = h.entry(this.saved, person).orInsertWith(() => new Saved());
    entry[stream ? "stream" : "user"] = percent === normal(stream) ? undefined : percent;
    if (h.equal(entry, new Saved())) {
      h.remove(this.saved, person);
    }
    h.insert(this.applied, key(person, stream), percent);
    putStored(this.host, "saved", this.saved);
  }

  dialogInput(id: string, value: string) {
    const cloneResult = h.clone(this.dialog);
    if (cloneResult == null) return;
    const dialog = cloneResult;
    if (id === "percent") {
      const percent = parse(value);
      if (percent != null) {
        this.apply(dialog.person, dialog.stream, percent);
        const open = this.dialog;
        if (open != null) {
          open.percent = percent;
        }
      }
    } else if (id === "reset") {
      const nextNormal = normal(dialog.stream);
      this.apply(dialog.person, dialog.stream, nextNormal);
      const open = this.dialog;
      if (open != null) {
        open.percent = nextNormal;
      }
      this.draw();
    } else if (id === "done") {
      this.dialog = undefined;
      uiLib.clear_slot("dialog");
    }
  }

  /** The call changed: set saved volumes again for whoever is newly there. */
  call(call: Json) {
    try {
      const room = h.as_str(h.get(call, "room"));
      if (!h.equal(room, this.room)) {
        this.applied = h.clear(this.applied);
      }
      this.room = room;
      if (this.room == null || !this.host.boolean("reapply")) return;
      const people = h.collect(
        h.filter_map(
          h.filter(h.iter(h.as_array(h.get(call, "people"))), (p) => !(h.as_bool(p?.own) ?? false)),
          (p) => {
            try {
              return [bare(h.requireValue(h.as_str(p?.id))), h.as_bool(p?.streaming) ?? false];
            } catch (error) {
              return h.propagate(error);
            }
          },
        ),
      );
      h.retain(this.applied, (k, item) =>
        people.some((nextItem) => {
          const id = nextItem[0];
          return h.equal(bare(h.split(k, "/").next() ?? k), id);
        }),
      );
      for (const item of people) {
        const [id, streaming] = item;
        for (const nextItem of [false, true]) {
          const stream = nextItem;
          if (stream && !streaming) continue;
          const k = key(id, stream);
          const getResult = h.get(this.saved, id);
          if (getResult == null) break;
          const nextEntry = stream ? getResult.stream : getResult.user;
          if (nextEntry == null) continue;
          const percent = nextEntry;
          if (h.contains_key(this.applied, k)) continue;
          const now = h.map(voiceLib.volume(id, stream), (v) => v.percent);
          if (h.is_some_and(now, (nextNow) => !same(nextNow, normal(stream)) && !same(nextNow, percent))) {
            this.forget(id, stream);
            continue;
          }
          voiceLib.set_volume(id, stream, percent).done();
          h.insert(this.applied, k, percent);
        }
      }
    } catch (error) {
      return h.propagate(error);
    }
  }

  /** Drops a saved number. */
  forget(person: string, stream: boolean) {
    const entry = h.get_mut(this.saved, person);
    if (entry != null) {
      if (stream) {
        entry.stream = undefined;
      } else {
        entry.user = undefined;
      }
      if (h.equal(entry, new Saved())) {
        h.remove(this.saved, person);
      }
    }
    putStored(this.host, "saved", this.saved);
  }

  activate() {
    this.host.load(manifest);
    this.host.read_all();
    this.saved = getStored(this.host, "saved") ?? Object.create(null);
  }

  handleResults(ctx: Batch) {
    this.host.absorb(ctx);
  }

  handleEvent(event: Event) {
    if (event.kind === "voice_state") {
      this.call(event.payload);
    }
  }

  handleInput(input: Input) {
    if (input.kind === "menu" && (input.action === "user" || input.action === "stream")) {
      const action = input.action;
      const target = input.target;
      this.open(target, action === "stream");
    } else if (input.kind === "widget" && input.slot === "dialog") {
      const id = input.id;
      const value = input.value;
      this.dialogInput(id, value);
    } else if (input.kind === "dismissed" && input.slot === "dialog") {
      this.dialog = undefined;
    }
  }
}

const plugin = new BetterVolume();
register({
  activate() {
    plugin.activate();
  },

  input(input: Input) {
    plugin.handleInput(input);
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
    for (const event of batch.events) plugin.handleEvent(event);
  },
});
