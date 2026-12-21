import { register, type Batch, type CodeBlock, type Span } from "@yapfast/sdk";
import manifest from "./yapfast-plugin.json?settings" with { type: "json" };
import * as h from "../../kit/helpers";
import { Host } from "../../kit/host";

type SyntaxTone = NonNullable<Span["tone"]>;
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
    block_comment: ["/*", "*/"] as [string, string],
    quotes: "\"'",
    sigils: false,
    keyed: false,
    markup: false,
  },
);

/** The language a fence names, by the names people write. */
export function language(name: string) {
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
      block_comment: ["/*", "*/"] as [string, string],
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
      block_comment: ["/*", "*/"] as [string, string],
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
      block_comment: ["/*", "*/"] as [string, string],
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
      block_comment: ["--[[", "]]"] as [string, string],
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
      block_comment: ["/*", "*/"] as [string, string],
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
      block_comment: ["<!--", "-->"] as [string, string],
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
      block_comment: ["/*", "*/"] as [string, string],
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
      block_comment: ["/*", "*/"] as [string, string],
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
      block_comment: ["/*", "*/"] as [string, string],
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
      block_comment: ["/*", "*/"] as [string, string],
      quotes: "\"'",
      sigils: false,
      keyed: false,
      markup: false,
    },
  );
  return (() => {
    const asStrResult = name.trim().toLowerCase();
    if (asStrResult === "rust" || asStrResult === "rs") return RUST;
    if (
      asStrResult === "js" ||
      asStrResult === "javascript" ||
      asStrResult === "jsx" ||
      asStrResult === "ts" ||
      asStrResult === "typescript" ||
      asStrResult === "tsx" ||
      asStrResult === "mjs" ||
      asStrResult === "cjs"
    )
      return JS;
    if (asStrResult === "py" || asStrResult === "python" || asStrResult === "python3") return PYTHON;
    if (asStrResult === "go" || asStrResult === "golang") return GO;
    if (
      asStrResult === "sh" ||
      asStrResult === "bash" ||
      asStrResult === "zsh" ||
      asStrResult === "shell" ||
      asStrResult === "console" ||
      asStrResult === "fish" ||
      asStrResult === "ps1" ||
      asStrResult === "powershell"
    )
      return SHELL;
    if (asStrResult === "lua" || asStrResult === "luau") return LUA;
    if (
      asStrResult === "sql" ||
      asStrResult === "sqlite" ||
      asStrResult === "postgres" ||
      asStrResult === "mysql"
    )
      return SQL;
    if (
      asStrResult === "yaml" ||
      asStrResult === "yml" ||
      asStrResult === "toml" ||
      asStrResult === "ini" ||
      asStrResult === "properties"
    )
      return DATA;
    if (asStrResult === "json" || asStrResult === "jsonc" || asStrResult === "json5") return JSON;
    if (
      asStrResult === "html" ||
      asStrResult === "xml" ||
      asStrResult === "svg" ||
      asStrResult === "vue" ||
      asStrResult === "svelte"
    )
      return MARKUP;
    if (asStrResult === "css" || asStrResult === "scss" || asStrResult === "sass" || asStrResult === "less")
      return CSS;
    if (asStrResult === "php") return PHP;
    if (asStrResult === "rb" || asStrResult === "ruby") return RUBY;
    if (asStrResult === "kotlin" || asStrResult === "kt" || asStrResult === "swift") return KOTLIN_SWIFT;
    if (
      asStrResult === "java" ||
      asStrResult === "cs" ||
      asStrResult === "csharp" ||
      asStrResult === "c#" ||
      asStrResult === "dart" ||
      asStrResult === "scala"
    )
      return CSHARP_JAVA;
    if (
      asStrResult === "c" ||
      asStrResult === "h" ||
      asStrResult === "cpp" ||
      asStrResult === "c++" ||
      asStrResult === "cc" ||
      asStrResult === "hpp" ||
      asStrResult === "cxx" ||
      asStrResult === "objc" ||
      asStrResult === "glsl" ||
      asStrResult === "hlsl" ||
      asStrResult === "zig"
    )
      return C_LIKE;
  })();
}

/** The block as `(tone, text)` spans that spell it exactly. */
export function colour(text: string, nextLanguage: Language, options: Options) {
  const chars = h.collect(h.chars(text));
  const out: [SyntaxTone, string][] = [];
  function push(tone: SyntaxTone, piece: string) {
    if (!piece) return;
    const previous = out.at(-1);
    if (previous?.[0] === tone) previous[1] += piece;
    else out.push([tone, piece]);
  }

  const starts = (at: number, pattern: string) => {
    const nextPattern = h.collect(h.chars(pattern));
    return (
      chars.length >= at + nextPattern.length &&
      h.equal(chars.slice(at, at + nextPattern.length), nextPattern.slice(0))
    );
  };
  let at = 0;
  let inTag = false;
  while (at < chars.length) {
    const c = chars[at];
    const block_comment = nextLanguage.block_comment;
    if (block_comment != null) {
      const [open, close] = block_comment;
      if (starts(at, open)) {
        let end = at + h.chars(open).count();
        while (end < chars.length && !starts(end, close)) {
          end += 1;
        }
        end = Math.min(end + h.chars(close).count(), chars.length);
        push("comment", h.joinText(h.iter(chars.slice(at, end))));
        at = end;
        continue;
      }
    }
    if (nextLanguage.line_comments.some((open) => starts(at, open))) {
      let end = at;
      while (end < chars.length && chars[end] !== "\n") {
        end += 1;
      }
      push("comment", h.joinText(h.iter(chars.slice(at, end))));
      at = end;
      continue;
    }
    if (nextLanguage.markup) {
      if (c === "<") {
        inTag = true;
        let end = at + 1;
        if (end < chars.length && (chars[end] === "/" || chars[end] === "!" || chars[end] === "?")) {
          end += 1;
        }
        push("punctuation", h.joinText(h.iter(chars.slice(at, end))));
        const nameEnd =
          h.find(h.range(end, chars.length), (item) => {
            const i = item;
            return !(h.is_alphanumeric(chars[i]) || chars[i] === "-" || chars[i] === ":");
          }) ?? chars.length;
        push("keyword", h.joinText(h.iter(chars.slice(end, nameEnd))));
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
        const end = Math.max(
          h.find(h.range(at, chars.length), (item) => {
            const i = item;
            return chars[i] === "<";
          }) ?? chars.length,
          at + 1,
        );
        push("plain", h.joinText(h.iter(chars.slice(at, end))));
        at = end;
        continue;
      }
    }
    if (h.contains(nextLanguage.quotes, c)) {
      let end = at + 1;
      while (end < chars.length && !h.equal(chars[end], c)) {
        if (chars[end] === "\\") {
          end += 1;
        }
        if (c !== "`" && end < chars.length && chars[end] === "\n") break;
        end += 1;
      }
      end = Math.min(end + 1, chars.length);
      const piece = h.joinText(h.iter(chars.slice(at, end)));
      const next = h.map(
        h.find(h.range(end, chars.length), (item) => {
          const i = item;
          return !h.is_whitespace(chars[i]);
        }),
        (i) => chars[i],
      );
      const nextTone =
        ((nextLanguage.keyed || nextLanguage.markup) && next === ":") || (nextLanguage.markup && next === "=")
          ? "variable"
          : "string";
      push(nextTone, piece);
      at = end;
      continue;
    }
    if (h.is_ascii_digit(c) || (c === "." && at + 1 < chars.length && h.is_ascii_digit(chars[at + 1]))) {
      let end = at + 1;
      while (
        end < chars.length &&
        (h.is_ascii_alphanumeric(chars[end]) || chars[end] === "." || chars[end] === "_")
      ) {
        end += 1;
      }
      push("number", h.joinText(h.iter(chars.slice(at, end))));
      at = end;
      continue;
    }
    if (
      nextLanguage.sigils &&
      (c === "$" || c === "@") &&
      at + 1 < chars.length &&
      (h.is_alphanumeric(chars[at + 1]) || chars[at + 1] === "_" || chars[at + 1] === "{")
    ) {
      let end = at + 1;
      while (end < chars.length && (h.is_alphanumeric(chars[end]) || h.contains("_{}", chars[end]))) {
        end += 1;
      }
      push("variable", h.joinText(h.iter(chars.slice(at, end))));
      at = end;
      continue;
    }
    if (h.is_alphabetic(c) || c === "_") {
      let end = at + 1;
      while (end < chars.length && (h.is_alphanumeric(chars[end]) || chars[end] === "_")) {
        end += 1;
      }
      const word = h.joinText(h.iter(chars.slice(at, end)));
      const next = h.map(
        h.find(h.range(end, chars.length), (item) => {
          const i = item;
          return chars[i] !== " ";
        }),
        (i) => chars[i],
      );
      let nextTone: SyntaxTone;
      if (h.contains(nextLanguage.keywords, word)) {
        nextTone = "keyword";
      } else if (h.contains(nextLanguage.types, word)) {
        nextTone = "type";
      } else if (nextLanguage.keyed && next === ":") {
        nextTone = "variable";
      } else if (nextLanguage.markup && inTag) {
        nextTone = "variable";
      } else if (options.functions && (next === "(" || next === "!")) {
        nextTone = "function";
      } else if (options.types && h.is_some_and(h.chars(word).next(), h.is_uppercase) && word.length > 1) {
        nextTone = "type";
      } else {
        nextTone = "plain";
      }
      push(nextTone, word);
      at = end;
      continue;
    }
    let tone: SyntaxTone;
    if (!options.operators || h.is_whitespace(c)) {
      tone = "plain";
    } else if (h.contains("+-*/%=<>!&|^~?:", c)) {
      tone = "operator";
    } else if (h.contains("(){}[];,.", c)) {
      tone = "punctuation";
    } else {
      tone = "plain";
    }
    push(tone, h.to_string(c));
    at += 1;
  }
  if (out.length > MOST_SPANS) {
    const tail = h.joinText(h.map(h.drain(out, h.range(MOST_SPANS - 1, undefined)), (item) => item[1]));
    out.push(["plain", tail]);
  }
  return out;
}

export class Shiki {
  host = new Host();

  codeBlock(request: CodeBlock) {
    const named = (request.language ?? "").trim().toLowerCase();
    const skip = this.host.string("skip").toLowerCase();
    if (named.length !== 0 && h.any(h.split(skip, ","), (one) => h.equal(one.trim(), named))) return;
    const nextLanguage = language(named) ?? (this.host.boolean("guess") ? C_LIKE : undefined);
    if (!nextLanguage) return;
    const options = Object.assign(new Options(), {
      functions: this.host.boolean("functions"),
      types: this.host.boolean("types"),
      operators: this.host.boolean("operators"),
    });
    const spans = colour(request.text, nextLanguage, options);
    if (
      spans.length === 0 ||
      spans.every((item) => {
        const tone = item[0];
        return tone === "plain";
      })
    )
      return;
    let typesAs: SyntaxTone;
    const asStrResult = this.host.string("types_as");
    if (asStrResult === "function") {
      typesAs = "function";
    } else if (asStrResult === "keyword") {
      typesAs = "keyword";
    } else {
      typesAs = "type";
    }
    return spans.map((item) => {
      const [tone, text] = item;
      return {
        text,
        tone: tone === "type" ? typesAs : tone,
      };
    });
  }

  activate() {
    this.host.load(manifest);
  }

  handleResults(ctx: Batch) {
    this.host.absorb(ctx);
  }
}

export class Language {
  keywords: string[] = [];
  types: string[] = [];
  line_comments: string[] = [];
  block_comment: [string, string] | undefined = undefined;
  quotes = "";

  /** `$name` and `@name` are variables, as in shells, PHP and Perl. */
  sigils = false;

  /** Keys before a colon are names, as in JSON and YAML. */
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
    return plugin.codeBlock(request);
  },

  activate() {
    plugin.activate();
  },

  event(batch) {
    if (batch.results.length) plugin.handleResults(batch);
  },
});
