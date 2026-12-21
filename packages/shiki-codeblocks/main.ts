import { register, type Batch, type CodeBlock, type Span } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import {
  is_alphanumeric as isAlphanumeric,
  is_whitespace as isWhitespace,
  is_ascii_digit as isAsciiDigit,
  is_ascii_alphanumeric as isAsciiAlphanumeric,
  is_alphabetic as isAlphabetic,
  is_uppercase as isUppercase,
} from "../../kit/helpers";
import { Host } from "../../kit/host";

type SyntaxTone = NonNullable<Span["tone"]>;
export const MOST_SPANS = 512;
export const C_LIKE: Language = {
  keywords: [
    "if",
    "else",
    "for",
    "while",
    "do",
    "switch",
    "case",
    "default",
    "break",
    "continue",
    "return",
    "goto",
    "struct",
    "union",
    "enum",
    "typedef",
    "const",
    "static",
    "extern",
    "sizeof",
    "true",
    "false",
    "null",
    "new",
    "delete",
    "class",
    "public",
    "private",
    "protected",
    "virtual",
    "this",
    "namespace",
    "using",
    "template",
    "typename",
    "try",
    "catch",
    "throw",
    "import",
    "package",
    "void",
    "nullptr",
  ],
  types: ["int", "char", "float", "double", "long", "short", "unsigned", "signed", "bool", "size_t", "auto"],
  lineComments: ["//"],
  blockComment: ["/*", "*/"],
  quotes: "\"'",
  sigils: false,
  keyed: false,
  markup: false,
};

const RUST: Language = {
  keywords: [
    "as",
    "async",
    "await",
    "break",
    "const",
    "continue",
    "crate",
    "dyn",
    "else",
    "enum",
    "extern",
    "false",
    "fn",
    "for",
    "if",
    "impl",
    "in",
    "let",
    "loop",
    "match",
    "mod",
    "move",
    "mut",
    "pub",
    "ref",
    "return",
    "self",
    "Self",
    "static",
    "struct",
    "super",
    "trait",
    "true",
    "type",
    "unsafe",
    "use",
    "where",
    "while",
    "macro_rules",
  ],
  types: [
    "i8",
    "i16",
    "i32",
    "i64",
    "i128",
    "isize",
    "u8",
    "u16",
    "u32",
    "u64",
    "u128",
    "usize",
    "f32",
    "f64",
    "bool",
    "char",
    "str",
    "String",
    "Vec",
    "Option",
    "Result",
    "Box",
    "Some",
    "None",
    "Ok",
    "Err",
  ],
  lineComments: ["//"],
  blockComment: ["/*", "*/"],
  quotes: '"',
  sigils: false,
  keyed: false,
  markup: false,
};
const JS: Language = {
  keywords: [
    "var",
    "let",
    "const",
    "function",
    "return",
    "if",
    "else",
    "for",
    "while",
    "do",
    "switch",
    "case",
    "default",
    "break",
    "continue",
    "new",
    "delete",
    "typeof",
    "instanceof",
    "in",
    "of",
    "class",
    "extends",
    "super",
    "this",
    "import",
    "export",
    "from",
    "as",
    "async",
    "await",
    "yield",
    "try",
    "catch",
    "finally",
    "throw",
    "true",
    "false",
    "null",
    "undefined",
    "void",
    "interface",
    "type",
    "enum",
    "implements",
    "public",
    "private",
    "protected",
    "readonly",
    "static",
    "declare",
    "keyof",
  ],
  types: [
    "string",
    "number",
    "boolean",
    "any",
    "unknown",
    "never",
    "object",
    "Promise",
    "Array",
    "Map",
    "Set",
    "Record",
  ],
  lineComments: ["//"],
  blockComment: ["/*", "*/"],
  quotes: "\"'`",
  sigils: false,
  keyed: false,
  markup: false,
};
const PYTHON: Language = {
  keywords: [
    "and",
    "as",
    "assert",
    "async",
    "await",
    "break",
    "class",
    "continue",
    "def",
    "del",
    "elif",
    "else",
    "except",
    "finally",
    "for",
    "from",
    "global",
    "if",
    "import",
    "in",
    "is",
    "lambda",
    "nonlocal",
    "not",
    "or",
    "pass",
    "raise",
    "return",
    "try",
    "while",
    "with",
    "yield",
    "True",
    "False",
    "None",
    "self",
    "match",
    "case",
  ],
  types: ["int", "str", "float", "bool", "list", "dict", "set", "tuple", "bytes", "object"],
  lineComments: ["#"],
  blockComment: undefined,
  quotes: "\"'",
  sigils: false,
  keyed: false,
  markup: false,
};
const GO: Language = {
  keywords: [
    "break",
    "case",
    "chan",
    "const",
    "continue",
    "default",
    "defer",
    "else",
    "fallthrough",
    "for",
    "func",
    "go",
    "goto",
    "if",
    "import",
    "interface",
    "map",
    "package",
    "range",
    "return",
    "select",
    "struct",
    "switch",
    "type",
    "var",
    "true",
    "false",
    "nil",
  ],
  types: [
    "int",
    "int8",
    "int16",
    "int32",
    "int64",
    "uint",
    "uint8",
    "uint32",
    "uint64",
    "float32",
    "float64",
    "string",
    "bool",
    "byte",
    "rune",
    "error",
    "any",
  ],
  lineComments: ["//"],
  blockComment: ["/*", "*/"],
  quotes: "\"'`",
  sigils: false,
  keyed: false,
  markup: false,
};
const SHELL: Language = {
  keywords: [
    "if",
    "then",
    "else",
    "elif",
    "fi",
    "for",
    "while",
    "until",
    "do",
    "done",
    "case",
    "esac",
    "in",
    "function",
    "return",
    "local",
    "export",
    "set",
    "unset",
    "echo",
    "exit",
    "source",
    "sudo",
  ],
  types: [],
  lineComments: ["#"],
  blockComment: undefined,
  quotes: "\"'",
  sigils: true,
  keyed: false,
  markup: false,
};
const LUA: Language = {
  keywords: [
    "and",
    "break",
    "do",
    "else",
    "elseif",
    "end",
    "false",
    "for",
    "function",
    "goto",
    "if",
    "in",
    "local",
    "nil",
    "not",
    "or",
    "repeat",
    "return",
    "then",
    "true",
    "until",
    "while",
    "continue",
    "export",
    "type",
  ],
  types: ["string", "number", "boolean", "table", "Instance", "Vector3", "CFrame"],
  lineComments: ["--"],
  blockComment: ["--[[", "]]"],
  quotes: "\"'`",
  sigils: false,
  keyed: false,
  markup: false,
};
const SQL: Language = {
  keywords: [
    "select",
    "from",
    "where",
    "insert",
    "into",
    "values",
    "update",
    "set",
    "delete",
    "create",
    "table",
    "drop",
    "alter",
    "join",
    "left",
    "right",
    "inner",
    "outer",
    "on",
    "and",
    "or",
    "not",
    "null",
    "as",
    "order",
    "by",
    "group",
    "having",
    "limit",
    "distinct",
    "primary",
    "key",
    "index",
    "SELECT",
    "FROM",
    "WHERE",
    "INSERT",
    "INTO",
    "VALUES",
    "UPDATE",
    "SET",
    "DELETE",
    "CREATE",
    "TABLE",
    "JOIN",
    "ON",
    "AND",
    "OR",
    "NOT",
    "NULL",
    "AS",
    "ORDER",
    "BY",
    "GROUP",
    "LIMIT",
  ],
  types: ["int", "integer", "text", "varchar", "boolean", "real", "INTEGER", "TEXT", "VARCHAR"],
  lineComments: ["--"],
  blockComment: ["/*", "*/"],
  quotes: "'\"",
  sigils: false,
  keyed: false,
  markup: false,
};
const DATA: Language = {
  keywords: ["true", "false", "null", "yes", "no", "on", "off"],
  types: [],
  lineComments: ["#"],
  blockComment: undefined,
  quotes: "\"'",
  sigils: false,
  keyed: true,
  markup: false,
};
const JSON: Language = {
  keywords: ["true", "false", "null"],
  types: [],
  lineComments: [],
  blockComment: undefined,
  quotes: '"',
  sigils: false,
  keyed: true,
  markup: false,
};
const MARKUP: Language = {
  keywords: [],
  types: [],
  lineComments: [],
  blockComment: ["<!--", "-->"],
  quotes: "\"'",
  sigils: false,
  keyed: false,
  markup: true,
};
const CSS: Language = {
  keywords: ["important", "inherit", "initial", "none", "auto", "flex", "grid", "block", "inline"],
  types: [],
  lineComments: [],
  blockComment: ["/*", "*/"],
  quotes: "\"'",
  sigils: false,
  keyed: true,
  markup: false,
};
const PHP: Language = {
  keywords: [
    "function",
    "return",
    "if",
    "else",
    "elseif",
    "foreach",
    "for",
    "while",
    "echo",
    "class",
    "public",
    "private",
    "protected",
    "static",
    "new",
    "use",
    "namespace",
    "true",
    "false",
    "null",
    "array",
    "as",
    "fn",
    "match",
  ],
  types: ["int", "string", "bool", "float", "array", "void", "mixed"],
  lineComments: ["//", "#"],
  blockComment: ["/*", "*/"],
  quotes: "\"'",
  sigils: true,
  keyed: false,
  markup: false,
};
const RUBY: Language = {
  keywords: [
    "def",
    "end",
    "if",
    "elsif",
    "else",
    "unless",
    "while",
    "until",
    "for",
    "in",
    "do",
    "return",
    "class",
    "module",
    "self",
    "nil",
    "true",
    "false",
    "and",
    "or",
    "not",
    "yield",
    "begin",
    "rescue",
    "ensure",
    "require",
    "puts",
    "attr_accessor",
  ],
  types: [],
  lineComments: ["#"],
  blockComment: undefined,
  quotes: "\"'",
  sigils: true,
  keyed: false,
  markup: false,
};
const KOTLIN_SWIFT: Language = {
  keywords: [
    "fun",
    "func",
    "val",
    "var",
    "let",
    "if",
    "else",
    "when",
    "switch",
    "case",
    "for",
    "while",
    "return",
    "class",
    "struct",
    "object",
    "interface",
    "protocol",
    "extension",
    "import",
    "package",
    "private",
    "public",
    "internal",
    "override",
    "true",
    "false",
    "null",
    "nil",
    "self",
    "this",
    "guard",
    "in",
    "is",
    "as",
    "init",
    "data",
    "sealed",
    "enum",
    "async",
    "await",
    "try",
    "catch",
  ],
  types: ["Int", "String", "Boolean", "Bool", "Double", "Float", "Unit", "Any", "List", "Array"],
  lineComments: ["//"],
  blockComment: ["/*", "*/"],
  quotes: "\"'",
  sigils: false,
  keyed: false,
  markup: false,
};
const CSHARP_JAVA: Language = {
  keywords: [
    "abstract",
    "as",
    "base",
    "break",
    "case",
    "catch",
    "class",
    "const",
    "continue",
    "default",
    "do",
    "else",
    "enum",
    "extends",
    "final",
    "finally",
    "for",
    "foreach",
    "if",
    "implements",
    "import",
    "in",
    "interface",
    "is",
    "namespace",
    "new",
    "null",
    "override",
    "package",
    "private",
    "protected",
    "public",
    "readonly",
    "return",
    "sealed",
    "static",
    "super",
    "switch",
    "this",
    "throw",
    "throws",
    "true",
    "false",
    "try",
    "using",
    "var",
    "virtual",
    "void",
    "while",
    "async",
    "await",
    "record",
  ],
  types: [
    "int",
    "long",
    "short",
    "byte",
    "char",
    "float",
    "double",
    "boolean",
    "bool",
    "string",
    "String",
    "object",
    "Object",
    "List",
    "Map",
  ],
  lineComments: ["//"],
  blockComment: ["/*", "*/"],
  quotes: "\"'",
  sigils: false,
  keyed: false,
  markup: false,
};
const languages: Record<string, Language> = Object.create(null);
function aliases(language: Language, names: string) {
  for (const name of names.split(" ")) languages[name] = language;
}
aliases(RUST, "rust rs");
aliases(JS, "js javascript jsx ts typescript tsx mjs cjs");
aliases(PYTHON, "py python python3");
aliases(GO, "go golang");
aliases(SHELL, "sh bash zsh shell console fish ps1 powershell");
aliases(LUA, "lua luau");
aliases(SQL, "sql sqlite postgres mysql");
aliases(DATA, "yaml yml toml ini properties");
aliases(JSON, "json jsonc json5");
aliases(MARKUP, "html xml svg vue svelte");
aliases(CSS, "css scss sass less");
aliases(PHP, "php");
aliases(RUBY, "rb ruby");
aliases(KOTLIN_SWIFT, "kotlin kt swift");
aliases(CSHARP_JAVA, "java cs csharp c# dart scala");
aliases(C_LIKE, "c h cpp c++ cc hpp cxx objc glsl hlsl zig");

export function language(name: string): Language | undefined {
  return languages[name.trim().toLowerCase()];
}

/** The block as `(tone, text)` spans that spell it exactly. */
export function colour(text: string, syntax: Language, options: Options) {
  const chars = Array.from(text);
  const out: [SyntaxTone, string][] = [];
  function push(tone: SyntaxTone, piece: string) {
    if (!piece) return;
    const previous = out.at(-1);
    if (previous?.[0] === tone) previous[1] += piece;
    else out.push([tone, piece]);
  }
  function starts(at: number, pattern: string) {
    for (let i = 0; i < pattern.length; i++) if (chars[at + i] !== pattern[i]) return false;
    return true;
  }
  let at = 0;
  let inTag = false;
  while (at < chars.length) {
    const c = chars[at];
    const blockComment = syntax.blockComment;
    if (blockComment != null) {
      const [open, close] = blockComment;
      if (starts(at, open)) {
        let end = at + Array.from(open).length;
        while (end < chars.length && !starts(end, close)) {
          end += 1;
        }
        end = Math.min(end + Array.from(close).length, chars.length);
        push("comment", chars.slice(at, end).join(""));
        at = end;
        continue;
      }
    }
    if (syntax.lineComments.some((open) => starts(at, open))) {
      let end = at;
      while (end < chars.length && chars[end] !== "\n") {
        end += 1;
      }
      push("comment", chars.slice(at, end).join(""));
      at = end;
      continue;
    }
    if (syntax.markup) {
      if (c === "<") {
        inTag = true;
        let end = at + 1;
        if (end < chars.length && (chars[end] === "/" || chars[end] === "!" || chars[end] === "?")) {
          end += 1;
        }
        push("punctuation", chars.slice(at, end).join(""));
        let nameEnd = end;
        while (nameEnd < chars.length && (isAlphanumeric(chars[nameEnd]) || "-:".includes(chars[nameEnd])))
          nameEnd++;
        push("keyword", chars.slice(end, nameEnd).join(""));
        at = nameEnd;
        continue;
      }
      if (c === ">" && inTag) {
        inTag = false;
        push("punctuation", ">");
        at += 1;
        continue;
      }
      if (!inTag) {
        const tag = chars.indexOf("<", at);
        const end = tag < 0 ? chars.length : Math.max(tag, at + 1);
        push("plain", chars.slice(at, end).join(""));
        at = end;
        continue;
      }
    }
    if (syntax.quotes.includes(c)) {
      let end = at + 1;
      while (end < chars.length && chars[end] !== c) {
        if (chars[end] === "\\") {
          end += 1;
        }
        if (c !== "`" && end < chars.length && chars[end] === "\n") break;
        end += 1;
      }
      end = Math.min(end + 1, chars.length);
      const piece = chars.slice(at, end).join("");
      let cursor = end;
      while (cursor < chars.length && isWhitespace(chars[cursor])) cursor++;
      const next = chars[cursor];
      const nextTone =
        ((syntax.keyed || syntax.markup) && next === ":") || (syntax.markup && next === "=")
          ? "variable"
          : "string";
      push(nextTone, piece);
      at = end;
      continue;
    }
    if (isAsciiDigit(c) || (c === "." && at + 1 < chars.length && isAsciiDigit(chars[at + 1]))) {
      let end = at + 1;
      while (
        end < chars.length &&
        (isAsciiAlphanumeric(chars[end]) || chars[end] === "." || chars[end] === "_")
      ) {
        end += 1;
      }
      push("number", chars.slice(at, end).join(""));
      at = end;
      continue;
    }
    if (
      syntax.sigils &&
      (c === "$" || c === "@") &&
      at + 1 < chars.length &&
      (isAlphanumeric(chars[at + 1]) || chars[at + 1] === "_" || chars[at + 1] === "{")
    ) {
      let end = at + 1;
      while (end < chars.length && (isAlphanumeric(chars[end]) || "_{}".includes(chars[end]))) {
        end += 1;
      }
      push("variable", chars.slice(at, end).join(""));
      at = end;
      continue;
    }
    if (isAlphabetic(c) || c === "_") {
      let end = at + 1;
      while (end < chars.length && (isAlphanumeric(chars[end]) || chars[end] === "_")) {
        end += 1;
      }
      const word = chars.slice(at, end).join("");
      let cursor = end;
      while (chars[cursor] === " ") cursor++;
      const next = chars[cursor];
      let nextTone: SyntaxTone;
      if (syntax.keywords.includes(word)) {
        nextTone = "keyword";
      } else if (syntax.types.includes(word)) {
        nextTone = "type";
      } else if (syntax.keyed && next === ":") {
        nextTone = "variable";
      } else if (syntax.markup && inTag) {
        nextTone = "variable";
      } else if (options.functions && (next === "(" || next === "!")) {
        nextTone = "function";
      } else if (options.types && isUppercase(c) && word.length > 1) {
        nextTone = "type";
      } else {
        nextTone = "plain";
      }
      push(nextTone, word);
      at = end;
      continue;
    }
    let tone: SyntaxTone;
    if (!options.operators || isWhitespace(c)) {
      tone = "plain";
    } else if ("+-*/%=<>!&|^~?:".includes(c)) {
      tone = "operator";
    } else if ("(){}[];,.".includes(c)) {
      tone = "punctuation";
    } else {
      tone = "plain";
    }
    push(tone, c);
    at += 1;
  }
  if (out.length > MOST_SPANS) {
    const tail = out
      .splice(MOST_SPANS - 1)
      .map(([, text]) => text)
      .join("");
    out.push(["plain", tail]);
  }
  return out;
}
const host = new Host();

function codeBlock(request: CodeBlock) {
  const named = (request.language ?? "").trim().toLowerCase();
  const skip = host.string("skip").toLowerCase();
  if (named.length !== 0 && skip.split(",").some((one) => one.trim() === named)) return;
  const syntax = language(named) ?? (host.boolean("guess") ? C_LIKE : undefined);
  if (!syntax) return;
  const options = {
    functions: host.boolean("functions"),
    types: host.boolean("types"),
    operators: host.boolean("operators"),
  };
  const spans = colour(request.text, syntax, options);
  if (spans.every(([tone]) => tone === "plain")) return;
  const typeStyle = host.string("types_as");
  const typesAs: SyntaxTone = typeStyle === "keyword" || typeStyle === "function" ? typeStyle : "type";
  return spans.map(([tone, text]) => ({
    text,
    tone: tone === "type" ? typesAs : tone,
  }));
}

function handleResults(ctx: Batch) {
  host.absorb(ctx);
}

type Language = {
  keywords: string[];
  types: string[];
  lineComments: string[];
  blockComment?: [string, string];
  quotes: string;
  sigils: boolean;
  keyed: boolean;
  markup: boolean;
};
type Options = { functions: boolean; types: boolean; operators: boolean };
register({
  code_block: codeBlock,
  activate() {
    host.load(manifest);
  },
  event(batch) {
    if (batch.results.length) handleResults(batch);
  },
});
