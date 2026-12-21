import * as h from "./helpers";
import * as requestLib from "./request";
import * as serverLib from "./server";
export function lookup(code_or_link) {
  return requestLib.Request.new_("discord.invite", { code: serverLib.invite_code(code_or_link) });
}
export function answer(answer_) {
  return requestLib.answer(answer_);
}
export function open(code_or_link) {
  return requestLib.Request.new_("ui.open_invite", { code: serverLib.invite_code(code_or_link) });
}
export function codes_in(text) {
  let out = [];
  for (const item1 of h.items(h.split_whitespace(text))) {
    let word = item1;
    let word3 = h.trim_matches(word, (c) =>
      (() => {
        const value2 = c;
        if (
          value2 === "<" ||
          value2 === ">" ||
          value2 === "(" ||
          value2 === ")" ||
          value2 === "," ||
          value2 === "." ||
          value2 === "!" ||
          value2 === "?"
        ) {
          return true;
        } else {
          return false;
        }
      })(),
    );
    let word4 = h.trim_start_matches(h.trim_start_matches(word3, "https://"), "http://");
    let rest = h.find_map(h.iter(["discord.gg/", "discord.com/invite/", "discordapp.com/invite/"]), (p) =>
      h.strip_prefix(word4, p),
    );
    {
      let code = rest;
      if (code != null) {
        let code6 = h.joinText(
          h.take_while(h.chars(code), (c) => h.is_ascii_alphanumeric(c) || h.equal(c, "-")),
        );
        if (!h.is_empty(code6) && !h.contains(out, code6)) {
          out = h.append(out, code6);
        }
      }
    }
  }
  return out;
}
