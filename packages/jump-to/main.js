import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
import * as textLib from "../../kit/text";
import * as uiLib from "../../kit/ui";
export function pick(page, which) {
  try {
    let list = h.requireValue(h.as_array(page));
    let message = h.requireValue(
      (() => {
        const value1 = which;
        if (value1 === "First") {
          return h.first(list);
        } else if (value1 === "Last") {
          return h.last(list);
        }
      })(),
    );
    return h.map(
      h.filter(h.as_str(message?.["id"]), (id) => !h.is_empty(id)),
      h.to_owned,
    );
  } catch (error) {
    return h.propagate(error);
  }
}
export function pick_hit(answer, which) {
  try {
    let hits = h.requireValue(h.as_array(answer?.["hits"]));
    let hit = h.requireValue(
      (() => {
        const value2 = which;
        if (value2 === "First") {
          return h.last(hits);
        } else if (value2 === "Last") {
          return h.first(hits);
        }
      })(),
    );
    return h.map(
      h.filter(h.as_str(hit?.["message"]), (id) => !h.is_empty(id)),
      h.to_owned,
    );
  } catch (error) {
    return h.propagate(error);
  }
}
export class JumpTo {
  host = new hostLib.Host();
  $jump(room, message) {
    hostLib.post("messages.jump_to", { room: room, message: message });
  }
  $room_of(ctx, target) {
    if (h.starts_with(target, "discord:")) {
      return target;
    }

    return h.otherwise(h.map(ctx.room, h.to_owned), () => {
      const value3 = h.call_send("rooms.selected", {});
      if (!h.failed(value3) && h.has(value3, "ok")) {
        let view = value3.ok;
        return h.map(
          h.otherwise(h.as_str(view?.["id"]), () => h.as_str(view?.["room"])),
          h.to_owned,
        );
      } else {
        return undefined;
      }
    });
  }
  $go(room, which) {
    let payload4;
    {
      const value5 = which;
      if (value5 === "First") {
        payload4 = { room: room, after: "0", limit: 1 };
      } else if (value5 === "Last") {
        payload4 = { room: room, limit: 1 };
      }
    }
    let tag = `${(() => {
      if (h.equal(which, "First")) {
        return "first";
      } else {
        return "last";
      }
    })()}:${room}`;
    {
      let answer = this.host.ask("messages.history", payload4, tag);
      if (answer != null) {
        this.$arrived(tag, answer);
      }
    }
  }
  $go_person(room, message, which) {
    let author7;
    {
      const value8 = h.call_send("messages.get", { room: room, message: message });
      if (!h.failed(value8) && h.has(value8, "ok")) {
        let view = value8.ok;
        author7 = h.map(h.as_str(view?.["author"]?.["id"]), (id) => textLib.person_id(id));
      } else {
        author7 = undefined;
      }
    }
    let value9 = h.filter(author7, (id) => !h.is_empty(id));
    if (!(value9 != null)) {
      return uiLib.toast("Couldn't tell who wrote that message");
    }
    let author10 = value9;
    let tag = `person:${(() => {
      if (h.equal(which, "First")) {
        return "first";
      } else {
        return "last";
      }
    })()}:${author10}:${room}`;
    {
      let answer = this.host.ask("messages.search", { place: room, query: `from:${author10}` }, tag);
      if (answer != null) {
        this.$arrived(tag, answer);
      }
    }
  }
  $arrived(tag, answer) {
    let value12 = h.split_once(tag, ":") ?? [tag, ""];
    let kind = value12[0];
    let rest = value12[1];
    let value13 = answer;
    if (!h.has(value13, "ok")) {
      return uiLib.toast("Couldn't reach Discord for that message");
    }
    let value = value13.ok;
    {
      const value14 = kind;
      if (value14 === "first" || value14 === "last") {
        let which15;
        if (h.equal(kind, "first")) {
          which15 = "First";
        } else {
          which15 = "Last";
        }

        {
          const value16 = pick(value, which15);
          if (value16 != null) {
            let message = value16;
            this.$jump(rest, message);
          } else if (value16 == null) {
            uiLib.toast("There are no messages here");
          }
        }
      } else if (value14 === "person") {
        let parts = h.splitn(rest, 3, ":");
        let which17;
        if (h.equal(parts.next(), "first")) {
          which17 = "First";
        } else {
          which17 = "Last";
        }

        let _author = parts.next();
        let room = parts.next() ?? "";
        let total = h.as_u64(value?.["total"]) ?? 0;
        if (h.equal(total, 0)) {
          return uiLib.toast("No messages found from this person in this conversation");
        }

        if (
          h.equal(which17, "First") &&
          total > h.map_or(h.as_array(value?.["hits"]), 0, (hits) => h.integer(h.len(hits)))
        ) {
          let author = h.nth(h.split(tag, ":"), 2) ?? "";
          let again = `personend:${author}:${room}`;
          {
            let answer19 = this.host.ask(
              "messages.search",
              { place: room, query: `from:${author}`, offset: total - 1 },
              again,
            );
            if (answer19 != null) {
              this.$arrived(again, answer19);
            }
          }
          return;
        }

        {
          const value20 = pick_hit(value, which17);
          if (value20 != null) {
            let message = value20;
            this.$jump(room, message);
          } else if (value20 == null) {
            uiLib.toast("No messages found from this person in this conversation");
          }
        }
      } else if (value14 === "personend") {
        let room =
          h.map(h.split_once(rest, ":"), (arg21) => {
            let room = arg21[1];
            return room;
          }) ?? "";
        {
          const value22 = pick_hit(value, "First");
          if (value22 != null) {
            let message = value22;
            this.$jump(room, message);
          } else if (value22 == null) {
            uiLib.toast("No messages found from this person in this conversation");
          }
        }
      } else {
      }
    }
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    return undefined;
  }
  $answered(ctx) {
    let answers = this.host.absorb(ctx);
    for (const item23 of h.items(answers.replies)) {
      let tag = item23[0];
      let answer = item23[1];
      this.$arrived(tag, answer);
    }
  }
  $input(ctx, input) {
    const value24 = input;
    if (value24?.kind === "menu") {
      let action = value24.action;
      let target = value24.target;
      {
        const value25 = h.as_str(action);
        if (value25 === "first" || value25 === "last") {
          let room = this.$room_of(ctx, target);
          if (room != null) {
            this.$go(
              room,
              (() => {
                if (h.equal(action, "first")) {
                  return "First";
                } else {
                  return "Last";
                }
              })(),
            );
          }
        } else if (value25 === "first-user" || value25 === "last-user") {
          let room = this.$room_of(ctx, "");
          if (room != null) {
            this.$go_person(
              room,
              target,
              (() => {
                if (h.equal(action, "first-user")) {
                  return "First";
                } else {
                  return "Last";
                }
              })(),
            );
          }
        } else {
        }
      }
    } else if (
      value24?.kind === "keybind" &&
      (() => {
        let action = value24.action;
        return h.equal(action, "first") || h.equal(action, "last");
      })()
    ) {
      let action = value24.action;

      let room = this.$room_of(ctx, "");
      if (room != null) {
        this.$go(
          room,
          (() => {
            if (h.equal(action, "first")) {
              return "First";
            } else {
              return "Last";
            }
          })(),
        );
      }
    } else {
    }
  }
}
const plugin = new JumpTo();
register({
  activate(data) {
    plugin.$activate({}, data);
  },
  input(input) {
    plugin.$input(input, input);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
