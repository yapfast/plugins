import { register, setting } from "@yapfast/sdk";

function unindent(body: string, tabs: boolean) {
  const lines = (tabs ? body.replaceAll("\t", "    ") : body).split("\n");
  let indent = Infinity;
  for (const line of lines) {
    if (!line.trim()) continue;
    indent = Math.min(indent, line.search(/[^ ]/));
    if (indent === 0) break;
  }
  if (!Number.isFinite(indent) || !indent) return lines.join("\n");
  const prefix = " ".repeat(indent);
  return lines
    .map((line) => (line.startsWith(prefix) ? line.slice(indent) : line.replace(/^ +/, "")))
    .join("\n");
}

function fixBlocks(text: string, tabs: boolean, trimBlank: boolean) {
  return text.replace(/```([\s\S]*?)```/g, (block, inner: string) => {
    const start = inner.indexOf("\n");
    if (start < 0) return block;
    const header = inner.slice(0, start + 1);
    const body = inner.slice(start + 1);
    // Keep a closing fence on its own line, even when trimming blank lines.
    const last = body.lastIndexOf("\n");
    const separate = last >= 0 && !body.slice(last + 1).trim();
    let code = unindent(separate ? body.slice(0, last) : body, tabs);
    if (trimBlank) code = code.replace(/^[\r\n]+|[\r\n]+$/g, "");
    return "```" + header + code + (separate ? "\n" : "") + "```";
  });
}

register({
  hook({ hook, subject }) {
    if (hook !== "message_pre_send" && !(hook === "message_pre_edit" && setting("edits", true)))
      return "unchanged";
    const { draft } = subject;
    const body = fixBlocks(draft.body, setting("tabs", true), setting("trim_blank", false));
    return body === draft.body ? "unchanged" : { changed: { draft: { ...draft, body } } };
  },
});
