import { register } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import * as hostLib from "../../kit/host";
export const MOST_SPANS = 512;
export const C_LIKE = Object.assign(
  {},
  {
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
    types: [
      "int",
      "char",
      "float",
      "double",
      "long",
      "short",
      "unsigned",
      "signed",
      "bool",
      "size_t",
      "auto",
    ],
    line_comments: ["//"],
    block_comment: ["/*", "*/"],
    quotes: "\"'",
    sigils: false,
    keyed: false,
    markup: false,
  },
);
export function language(name) {
  const RUST = Object.assign(
    {},
    {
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
      line_comments: ["//"],
      block_comment: ["/*", "*/"],
      quotes: '"',
      sigils: false,
      keyed: false,
      markup: false,
    },
  );
  const JS = Object.assign(
    {},
    {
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
      line_comments: ["//"],
      block_comment: ["/*", "*/"],
      quotes: "\"'`",
      sigils: false,
      keyed: false,
      markup: false,
    },
  );
  const PYTHON = Object.assign(
    {},
    {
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
      line_comments: ["#"],
      block_comment: undefined,
      quotes: "\"'",
      sigils: false,
      keyed: false,
      markup: false,
    },
  );
  const GO = Object.assign(
    {},
    {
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
      line_comments: ["//"],
      block_comment: ["/*", "*/"],
      quotes: "\"'`",
      sigils: false,
      keyed: false,
      markup: false,
    },
  );
  const SHELL = Object.assign(
    {},
    {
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
      line_comments: ["#"],
      block_comment: undefined,
      quotes: "\"'",
      sigils: true,
      keyed: false,
      markup: false,
    },
  );
  const LUA = Object.assign(
    {},
    {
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
      line_comments: ["--"],
      block_comment: ["--[[", "]]"],
      quotes: "\"'`",
      sigils: false,
      keyed: false,
      markup: false,
    },
  );
  const SQL = Object.assign(
    {},
    {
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
      line_comments: ["--"],
      block_comment: ["/*", "*/"],
      quotes: "'\"",
      sigils: false,
      keyed: false,
      markup: false,
    },
  );
  const DATA = Object.assign(
    {},
    {
      keywords: ["true", "false", "null", "yes", "no", "on", "off"],
      types: [],
      line_comments: ["#"],
      block_comment: undefined,
      quotes: "\"'",
      sigils: false,
      keyed: true,
      markup: false,
    },
  );
  const JSON = Object.assign(
    {},
    {
      keywords: ["true", "false", "null"],
      types: [],
      line_comments: [],
      block_comment: undefined,
      quotes: '"',
      sigils: false,
      keyed: true,
      markup: false,
    },
  );
  const MARKUP = Object.assign(
    {},
    {
      keywords: [],
      types: [],
      line_comments: [],
      block_comment: ["<!--", "-->"],
      quotes: "\"'",
      sigils: false,
      keyed: false,
      markup: true,
    },
  );
  const CSS = Object.assign(
    {},
    {
      keywords: ["important", "inherit", "initial", "none", "auto", "flex", "grid", "block", "inline"],
      types: [],
      line_comments: [],
      block_comment: ["/*", "*/"],
      quotes: "\"'",
      sigils: false,
      keyed: true,
      markup: false,
    },
  );
  const PHP = Object.assign(
    {},
    {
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
      line_comments: ["//", "#"],
      block_comment: ["/*", "*/"],
      quotes: "\"'",
      sigils: true,
      keyed: false,
      markup: false,
    },
  );
  const RUBY = Object.assign(
    {},
    {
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
      line_comments: ["#"],
      block_comment: undefined,
      quotes: "\"'",
      sigils: true,
      keyed: false,
      markup: false,
    },
  );
  const KOTLIN_SWIFT = Object.assign(
    {},
    {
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
      line_comments: ["//"],
      block_comment: ["/*", "*/"],
      quotes: "\"'",
      sigils: false,
      keyed: false,
      markup: false,
    },
  );
  const CSHARP_JAVA = Object.assign(
    {},
    {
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
      line_comments: ["//"],
      block_comment: ["/*", "*/"],
      quotes: "\"'",
      sigils: false,
      keyed: false,
      markup: false,
    },
  );
  return (() => {
    const value1 = h.as_str(name.trim().toLowerCase());
    if (value1 === "rust" || value1 === "rs") {
      return RUST;
    } else if (
      value1 === "js" ||
      value1 === "javascript" ||
      value1 === "jsx" ||
      value1 === "ts" ||
      value1 === "typescript" ||
      value1 === "tsx" ||
      value1 === "mjs" ||
      value1 === "cjs"
    ) {
      return JS;
    } else if (value1 === "py" || value1 === "python" || value1 === "python3") {
      return PYTHON;
    } else if (value1 === "go" || value1 === "golang") {
      return GO;
    } else if (
      value1 === "sh" ||
      value1 === "bash" ||
      value1 === "zsh" ||
      value1 === "shell" ||
      value1 === "console" ||
      value1 === "fish" ||
      value1 === "ps1" ||
      value1 === "powershell"
    ) {
      return SHELL;
    } else if (value1 === "lua" || value1 === "luau") {
      return LUA;
    } else if (value1 === "sql" || value1 === "sqlite" || value1 === "postgres" || value1 === "mysql") {
      return SQL;
    } else if (
      value1 === "yaml" ||
      value1 === "yml" ||
      value1 === "toml" ||
      value1 === "ini" ||
      value1 === "properties"
    ) {
      return DATA;
    } else if (value1 === "json" || value1 === "jsonc" || value1 === "json5") {
      return JSON;
    } else if (
      value1 === "html" ||
      value1 === "xml" ||
      value1 === "svg" ||
      value1 === "vue" ||
      value1 === "svelte"
    ) {
      return MARKUP;
    } else if (value1 === "css" || value1 === "scss" || value1 === "sass" || value1 === "less") {
      return CSS;
    } else if (value1 === "php") {
      return PHP;
    } else if (value1 === "rb" || value1 === "ruby") {
      return RUBY;
    } else if (value1 === "kotlin" || value1 === "kt" || value1 === "swift") {
      return KOTLIN_SWIFT;
    } else if (
      value1 === "java" ||
      value1 === "cs" ||
      value1 === "csharp" ||
      value1 === "c#" ||
      value1 === "dart" ||
      value1 === "scala"
    ) {
      return CSHARP_JAVA;
    } else if (
      value1 === "c" ||
      value1 === "h" ||
      value1 === "cpp" ||
      value1 === "c++" ||
      value1 === "cc" ||
      value1 === "hpp" ||
      value1 === "cxx" ||
      value1 === "objc" ||
      value1 === "glsl" ||
      value1 === "hlsl" ||
      value1 === "zig"
    ) {
      return C_LIKE;
    } else {
      return undefined;
    }
  })();
}
export function colour(text, language2, options) {
  let chars = h.collect(h.chars(text));
  let out = [];
  let push = (tone, piece, out3) => {
    if (h.is_empty(piece)) {
      return;
    }

    {
      const value4 = h.last_mut(out3);
      if (
        value4 != null &&
        (() => {
          let last = value4[0];
          let text5 = value4[1];
          return h.equal(last, tone);
        })()
      ) {
        let last = value4[0];
        let text5 = value4[1];
        return (value4[1] += piece);
      } else {
        return (out3 = h.append(out3, [tone, piece]));
      }
    }
  };
  let starts = (at, pattern) => {
    let pattern6 = h.collect(h.chars(pattern));
    return (
      h.len(chars) >= at + h.len(pattern6) &&
      h.equal(chars.slice(at, at + h.len(pattern6)), pattern6.slice(0, undefined))
    );
  };
  let at = 0;
  let in_tag = false;
  while (at < h.len(chars)) {
    let c = chars[at];
    {
      let value7;
      let open;
      let close;
      if (
        ((value7 = language2.block_comment), value7 != null) &&
        ((open = value7[0]), true) &&
        ((close = value7[1]), true) &&
        starts(at, open)
      ) {
        let end = at + h.chars(open).count();
        while (end < h.len(chars) && !starts(end, close)) {
          end += 1;
        }

        end = Math.min(end + h.chars(close).count(), h.len(chars));
        push("comment", h.joinText(h.iter(chars.slice(at, end))), out);
        at = end;
        continue;
      }
    }
    if (h.any(h.iter(language2.line_comments), (open) => starts(at, open))) {
      let end = at;
      while (end < h.len(chars) && !h.equal(chars[end], "\n")) {
        end += 1;
      }

      push("comment", h.joinText(h.iter(chars.slice(at, end))), out);
      at = end;
      continue;
    }

    if (language2.markup) {
      if (h.equal(c, "<")) {
        in_tag = true;
        let end = at + 1;
        if (
          end < h.len(chars) &&
          (h.equal(chars[end], "/") || h.equal(chars[end], "!") || h.equal(chars[end], "?"))
        ) {
          end += 1;
        }

        push("punctuation", h.joinText(h.iter(chars.slice(at, end))), out);
        let name_end =
          h.find(h.range(end, h.len(chars)), (arg8) => {
            let i = arg8;
            return !(h.is_alphanumeric(chars[i]) || h.equal(chars[i], "-") || h.equal(chars[i], ":"));
          }) ?? h.len(chars);
        push("keyword", h.joinText(h.iter(chars.slice(end, name_end))), out);
        at = name_end;
        continue;
      }

      if (h.equal(c, ">") && in_tag) {
        in_tag = false;
        push("punctuation", ">", out);
        at += 1;
        continue;
      }

      if (!in_tag) {
        let end = Math.max(
          h.find(h.range(at, h.len(chars)), (arg9) => {
            let i = arg9;
            return h.equal(chars[i], "<");
          }) ?? h.len(chars),
          at + 1,
        );
        push("plain", h.joinText(h.iter(chars.slice(at, end))), out);
        at = end;
        continue;
      }
    }

    if (h.contains(language2.quotes, c)) {
      let end = at + 1;
      while (end < h.len(chars) && !h.equal(chars[end], c)) {
        if (h.equal(chars[end], "\\")) {
          end += 1;
        }

        if (!h.equal(c, "`") && end < h.len(chars) && h.equal(chars[end], "\n")) {
          break;
        }

        end += 1;
      }

      end = Math.min(end + 1, h.len(chars));
      let piece = h.joinText(h.iter(chars.slice(at, end)));
      let next = h.map(
        h.find(h.range(end, h.len(chars)), (arg10) => {
          let i = arg10;
          return !h.is_whitespace(chars[i]);
        }),
        (i) => chars[i],
      );
      let tone11;
      if (
        ((language2.keyed || language2.markup) && h.equal(next, ":")) ||
        (language2.markup && h.equal(next, "="))
      ) {
        tone11 = "variable";
      } else {
        tone11 = "string";
      }

      push(tone11, piece, out);
      at = end;
      continue;
    }

    if (
      h.is_ascii_digit(c) ||
      (h.equal(c, ".") && at + 1 < h.len(chars) && h.is_ascii_digit(chars[at + 1]))
    ) {
      let end = at + 1;
      while (
        end < h.len(chars) &&
        (h.is_ascii_alphanumeric(chars[end]) || h.equal(chars[end], ".") || h.equal(chars[end], "_"))
      ) {
        end += 1;
      }

      push("number", h.joinText(h.iter(chars.slice(at, end))), out);
      at = end;
      continue;
    }

    if (
      language2.sigils &&
      (h.equal(c, "$") || h.equal(c, "@")) &&
      at + 1 < h.len(chars) &&
      (h.is_alphanumeric(chars[at + 1]) || h.equal(chars[at + 1], "_") || h.equal(chars[at + 1], "{"))
    ) {
      let end = at + 1;
      while (end < h.len(chars) && (h.is_alphanumeric(chars[end]) || h.contains("_{}", chars[end]))) {
        end += 1;
      }

      push("variable", h.joinText(h.iter(chars.slice(at, end))), out);
      at = end;
      continue;
    }

    if (h.is_alphabetic(c) || h.equal(c, "_")) {
      let end = at + 1;
      while (end < h.len(chars) && (h.is_alphanumeric(chars[end]) || h.equal(chars[end], "_"))) {
        end += 1;
      }

      let word = h.joinText(h.iter(chars.slice(at, end)));
      let next = h.map(
        h.find(h.range(end, h.len(chars)), (arg12) => {
          let i = arg12;
          return !h.equal(chars[i], " ");
        }),
        (i) => chars[i],
      );
      let tone13;
      if (h.contains(language2.keywords, h.as_str(word))) {
        tone13 = "keyword";
      } else {
        if (h.contains(language2.types, h.as_str(word))) {
          tone13 = "type";
        } else {
          if (language2.keyed && h.equal(next, ":")) {
            tone13 = "variable";
          } else {
            if (language2.markup && in_tag) {
              tone13 = "variable";
            } else {
              if (options.functions && (h.equal(next, "(") || h.equal(next, "!"))) {
                tone13 = "function";
              } else {
                if (options.types && h.is_some_and(h.chars(word).next(), h.is_uppercase) && h.len(word) > 1) {
                  tone13 = "type";
                } else {
                  tone13 = "plain";
                }
              }
            }
          }
        }
      }

      push(tone13, word, out);
      at = end;
      continue;
    }

    let tone14;
    if (!options.operators || h.is_whitespace(c)) {
      tone14 = "plain";
    } else {
      if (h.contains("+-*/%=<>!&|^~?:", c)) {
        tone14 = "operator";
      } else {
        if (h.contains("(){}[];,.", c)) {
          tone14 = "punctuation";
        } else {
          tone14 = "plain";
        }
      }
    }

    push(tone14, h.to_string(c), out);
    at += 1;
  }

  if (h.len(out) > MOST_SPANS) {
    let tail = h.joinText(
      h.map(h.drain(out, h.range(MOST_SPANS - 1, undefined)), (arg15) => {
        let text16 = arg15[1];
        return text16;
      }),
    );
    out = h.append(out, ["plain", tail]);
  }

  return out;
}
export class Shiki {
  host = new hostLib.Host();
  $code_block(request) {
    let named = (request.language ?? "").trim().toLowerCase();
    let skip = this.host.string("skip").toLowerCase();
    if (!h.is_empty(named) && h.any(h.split(skip, ","), (one) => h.equal(one.trim(), named))) {
      return undefined;
    }

    let language17;
    {
      const value18 = language(named);
      if (value18 != null) {
        let language19 = value18;
        language17 = language19;
      } else if (value18 == null && (() => h.is_empty(named) && this.host.boolean("guess"))()) {
        language17 = C_LIKE;
      } else if (value18 == null && (() => !h.is_empty(named) && this.host.boolean("guess"))()) {
        language17 = C_LIKE;
      } else if (value18 == null) {
        return undefined;
      }
    }
    let options = Object.assign(new Options(), {
      functions: this.host.boolean("functions"),
      types: this.host.boolean("types"),
      operators: this.host.boolean("operators"),
    });
    let spans = colour(request.text, language17, options);
    if (
      h.is_empty(spans) ||
      h.all(h.iter(spans), (arg20) => {
        let tone = arg20[0];
        return h.equal(tone, "plain");
      })
    ) {
      return undefined;
    }

    let types_as21;
    {
      const value22 = h.as_str(this.host.string("types_as"));
      if (value22 === "function") {
        types_as21 = "function";
      } else if (value22 === "keyword") {
        types_as21 = "keyword";
      } else {
        types_as21 = "type";
      }
    }
    return h.collect(
      h.map(h.iter(spans), (arg23) => {
        let tone = arg23[0];
        let text = arg23[1];
        return {
          text: text,
          tone: (() => {
            if (h.equal(tone, "type")) {
              return types_as21;
            } else {
              return tone;
            }
          })(),
        };
      }),
    );
  }
  $activate(_ctx, _activation) {
    this.host.load(manifest);
    return undefined;
  }
  $answered(ctx) {
    this.host.absorb(ctx);
  }
}
export class Language {
  keywords = [];
  types = [];
  line_comments = [];
  block_comment = undefined;
  quotes = "";
  sigils = false;
  keyed = false;
  markup = false;
}
export class Options {
  functions = false;
  types = false;
  operators = false;
}
const plugin = new Shiki();
register({
  code_block(request) {
    return plugin.$code_block(request);
  },
  activate(data) {
    plugin.$activate({}, data);
  },
  event(batch) {
    if (batch.results.length) plugin.$answered(batch);
  },
});
