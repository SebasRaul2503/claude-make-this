// augur · analyzer
// extracts honest, language-agnostic structure from any code fragment.
// the prophecy engine consumes this and translates it into the lexicon's tongue.

// branching / control-flow keywords (rough cyclomatic proxy across many tongues)
const BRANCH_KEYWORDS = [
  // js / ts / java / c / c++ / go / rust / kotlin / swift
  "if", "else if", "elif", "case", "when", "for", "while", "do", "switch",
  "catch", "match", "guard", "select", "loop", "until", "unless", "rescue",
  // python
  "except", "elif",
];

const FUNCTION_PATTERNS = [
  /\bfunction\s+[A-Za-z_$][\w$]*\s*\(/g, // function foo(
  /\b([A-Za-z_$][\w$]*)\s*=\s*\(?[^)]*\)?\s*=>/g, // foo = () =>
  /\bdef\s+[A-Za-z_][\w]*\s*\(/g, // python
  /\bfn\s+[A-Za-z_][\w]*\s*[<(\b]/g, // rust
  /\bfunc\s+[A-Za-z_][\w]*\s*\(/g, // go
  /\bsub\s+[A-Za-z_][\w]*/g, // perl-ish
  /\bdefn?\s+[A-Za-z_][\w-]*/g, // clojure / elixir
  /\b(public|private|protected|static)?\s*[A-Za-z_][\w<>,\s]*\s+[A-Za-z_][\w]*\s*\([^)]*\)\s*\{/g, // c-style
];

const COMMENT_PATTERNS = [
  { rx: /\/\/[^\n]*/g, kind: "line" },
  { rx: /\/\*[\s\S]*?\*\//g, kind: "block" },
  { rx: /(^|\s)#[^\n]*/g, kind: "hash" },
  { rx: /--[^\n]*/g, kind: "lua" },
  { rx: /<!--[\s\S]*?-->/g, kind: "html" },
];

const STRING_PATTERNS = [
  /"(?:\\.|[^"\\\n])*"/g,
  /'(?:\\.|[^'\\\n])*'/g,
  /`(?:\\.|[^`\\])*`/g,
];

const IDIOMS = [
  { id: "async", rx: /\basync\b|\bawait\b/g, kind: "async" },
  { id: "promise", rx: /\.then\s*\(|\.catch\s*\(/g, kind: "async" },
  { id: "trycatch", rx: /\btry\b/g, kind: "defense" },
  { id: "empty_catch", rx: /\bcatch\s*\([^)]*\)\s*\{\s*\}/g, kind: "shadow" },
  { id: "todo", rx: /\b(TODO|FIXME|HACK|XXX|TEMP)\b/g, kind: "shadow" },
  { id: "console", rx: /\bconsole\.(log|debug|info|warn|error)\b|\bprint\s*\(|\bprintln\b|\bSystem\.out/g, kind: "speech" },
  { id: "regex", rx: /(?<![\w$])\/(?![*/])(?:\\.|[^/\\\n])+\/[gimsuy]*/g, kind: "rune" },
  { id: "spread", rx: /\.\.\./g, kind: "wind" },
  { id: "ternary", rx: /\?[^?:]+:[^;\n]+/g, kind: "fork" },
  { id: "lambda", rx: /=>|\\\w+\s*->|lambda\b/g, kind: "lambda" },
  { id: "recursion_hint", rx: /\b(self|this)\s*\.[a-z_]\w*\s*\(/gi, kind: "echo" },
  { id: "null_check", rx: /===?\s*null\b|!==?\s*null\b|\?\.|\?\?/g, kind: "void" },
  { id: "magic_number", rx: /(?<![\w.])\d{4,}(?![\w.])/g, kind: "numbers" },
];

// each entry produces a score; the augur picks the language with the strongest pull.
// "strong" markers (rust's `fn`, go's `package`, lisp's parens) are weighted heavier
// than weak ones (a single `#` comment).
function langScore(s, patterns) {
  let total = 0;
  for (const [rx, w] of patterns) {
    const matches = s.match(rx);
    if (matches) total += w * Math.min(matches.length, 4);
  }
  return total;
}

const LANG_FINGERPRINTS = [
  { id: "python",
    score: (s) => langScore(s, [
      [/\bdef\s+\w+\s*\(/g, 3],
      [/^\s*#[^!]/mg, 0.4],
      [/:\s*$/mg, 0.6],
      [/\bself\b/g, 0.6],
      [/\b__\w+__\b/g, 1.2],
    ]) },
  { id: "javascript",
    score: (s) => langScore(s, [
      [/\bfunction\s+\w+\s*\(/g, 2],
      [/=>\s/g, 1],
      [/\bconst\s+\w+\s*=/g, 1.2],
      [/\blet\s+\w+\s*=/g, 1],
      [/\bawait\s+\w/g, 1.4],
      [/\brequire\(/g, 1.4],
      [/\bconsole\.\w+\(/g, 0.8],
    ]) },
  { id: "typescript",
    score: (s) => langScore(s, [
      [/:\s*(string|number|boolean|any|void|unknown|never)\b/g, 2],
      [/\binterface\s+\w+/g, 2.4],
      [/<[A-Z]\w*[^>]*>/g, 0.6],
      [/\btype\s+\w+\s*=/g, 1.4],
    ]) },
  { id: "rust",
    score: (s) => langScore(s, [
      [/\bfn\s+\w+\s*[<(]/g, 3],
      [/\blet\s+mut\b/g, 2.4],
      [/::<|::\w+/g, 0.8],
      [/\bimpl\s+\w/g, 2.4],
      [/&mut\s+self/g, 2.4],
      [/\bpub\s+(fn|struct|enum|mod)\b/g, 2],
    ]) },
  { id: "go",
    score: (s) => langScore(s, [
      [/\bfunc\s+\(?[\w*\s]+\)?\s*\w*\s*\(/g, 3],
      [/\bpackage\s+\w+/g, 3.5],
      [/\bgo\s+\w+\(/g, 2.4],
      [/\bchan\s+\w/g, 2.4],
      [/\binterface\s*\{/g, 1.2],
      [/^import\s*\(/m, 2],
    ]) },
  { id: "c++",
    score: (s) => langScore(s, [
      [/#include\s*</g, 3],
      [/\bstd::/g, 1.6],
      [/\btemplate\s*</g, 2],
      [/->\w/g, 0.4],
    ]) },
  { id: "java",
    score: (s) => langScore(s, [
      [/\bpublic\s+(static\s+)?(class|void|int)/g, 3],
      [/\bSystem\.(out|err)\./g, 2.4],
      [/@Override\b/g, 2],
      [/\bimport\s+java\./g, 3],
    ]) },
  { id: "ruby",
    score: (s) => langScore(s, [
      [/\bdef\s+\w+\b(?![\(\s]*[A-Z])/g, 1.6],
      [/\bend\b/g, 0.6],
      [/\bdo\s*\|/g, 2],
      [/\bputs\b/g, 1.4],
    ]) },
  { id: "lisp",
    score: (s) => langScore(s, [
      [/\(defn?\s/g, 2.6],
      [/\(let\s+\[/g, 2],
      [/\(fn\s+\[/g, 2.4],
    ]) },
  { id: "shell",
    score: (s) => langScore(s, [
      [/^#!\/.*sh\b/m, 4],
      [/^\s*(echo|export|alias|sudo|cd)\s+/mg, 0.8],
      [/\$\{?\w+\}?/g, 0.4],
    ]) },
  { id: "sql",
    score: (s) => langScore(s, [
      [/\b(SELECT|FROM|WHERE|JOIN|GROUP BY|HAVING|INSERT INTO|UPDATE|DELETE FROM)\b/gi, 2.4],
    ]) },
  { id: "html",
    score: (s) => langScore(s, [
      [/<\/?(div|span|html|body|head|p|a|button)\b/g, 2],
      [/<!DOCTYPE\s+html/i, 4],
    ]) },
];

// shannon entropy of character distribution, bits/char
function shannonEntropy(s) {
  if (!s.length) return 0;
  const freq = new Map();
  for (const c of s) freq.set(c, (freq.get(c) || 0) + 1);
  let H = 0;
  for (const n of freq.values()) {
    const p = n / s.length;
    H -= p * Math.log2(p);
  }
  return H;
}

// max nesting depth — use bracket balance + indentation (whichever is greater)
function nestingDepth(s) {
  let depth = 0;
  let max = 0;
  for (const c of s) {
    if (c === "{" || c === "[" || c === "(") {
      depth++;
      if (depth > max) max = depth;
    } else if (c === "}" || c === "]" || c === ")") {
      depth = Math.max(0, depth - 1);
    }
  }
  // indentation pass (for python-y code)
  let indentMax = 0;
  for (const line of s.split("\n")) {
    const m = line.match(/^(\s*)/)[1];
    const lvl = m.replace(/\t/g, "    ").length;
    if (lvl > indentMax) indentMax = lvl;
  }
  const indentDepth = Math.floor(indentMax / 2);
  return Math.max(max, indentDepth);
}

function countMatches(s, rx) {
  return (s.match(rx) || []).length;
}

function detectLanguage(s) {
  const scores = LANG_FINGERPRINTS.map((f) => ({ id: f.id, w: f.score(s) }));
  scores.sort((a, b) => b.w - a.w);
  if (scores[0].w === 0) return "unknown tongue";
  return scores[0].id;
}

function clampTo(value, max) {
  return Math.min(1, value / max);
}

/**
 * @param {string} code raw text
 * @returns rich metrics object
 */
export function analyze(code) {
  const trimmed = code ?? "";
  const length = trimmed.length;
  const lines = trimmed.split("\n");
  const lineCount = lines.length;
  const nonEmpty = lines.filter((l) => l.trim().length > 0).length;
  const blank = lineCount - nonEmpty;

  // strip strings/comments for token analysis (but remember their density first)
  const stringChars = STRING_PATTERNS
    .map((rx) => (trimmed.match(rx) || []).reduce((a, m) => a + m.length, 0))
    .reduce((a, b) => a + b, 0);

  let commentChars = 0;
  let commentCount = 0;
  for (const { rx } of COMMENT_PATTERNS) {
    const matches = trimmed.match(rx) || [];
    commentCount += matches.length;
    commentChars += matches.reduce((a, m) => a + m.length, 0);
  }
  const commentRatio = length ? commentChars / length : 0;
  const stringRatio = length ? stringChars / length : 0;

  // branching
  let branches = 0;
  for (const kw of BRANCH_KEYWORDS) {
    const rx = new RegExp("\\b" + kw.replace(/\s+/g, "\\s+") + "\\b", "g");
    branches += countMatches(trimmed, rx);
  }
  // include short-circuits and ternaries
  branches += countMatches(trimmed, /&&|\|\|/g) / 2; // each shorty is half
  branches += countMatches(trimmed, /\?[^?:]+:/g) * 0.5;

  // functions
  let functions = 0;
  for (const rx of FUNCTION_PATTERNS) functions += countMatches(trimmed, rx);

  const depth = nestingDepth(trimmed);

  // identifiers (rough): camelCase, snake_case, kebab-case
  const idMatches = trimmed.match(/[A-Za-z_][\w$-]{1,}/g) || [];
  const idSet = new Set(idMatches);
  const idCount = idMatches.length;
  const idUnique = idSet.size;
  const lexicalDiversity = idCount ? idUnique / idCount : 0;

  // average line length
  const avgLine = nonEmpty ? trimmed.split("\n").reduce((a, l) => a + l.length, 0) / nonEmpty : 0;
  const longLines = lines.filter((l) => l.length > 100).length;

  // operator density
  const operators = countMatches(trimmed, /[+\-*/%=<>!&|^~?]/g);
  const operatorDensity = length ? operators / length : 0;

  // entropy
  const entropy = shannonEntropy(trimmed);

  // idiom counts
  const idiom = {};
  for (const { id, rx } of IDIOMS) idiom[id] = countMatches(trimmed, rx);

  // case mix (camel vs snake)
  const camel = (trimmed.match(/\b[a-z][a-z0-9]*[A-Z][\w$]*\b/g) || []).length;
  const snake = (trimmed.match(/\b[a-z][a-z0-9]*_[a-z0-9_]+\b/g) || []).length;
  const upper = (trimmed.match(/\b[A-Z][A-Z0-9_]{2,}\b/g) || []).length;

  // language sniff
  const tongue = detectLanguage(trimmed);

  // empty-handed offering
  const empty = trimmed.trim().length === 0;

  // synthesized "aspects" — 0..1 normalized signals the prophecy engine can swing on
  const aspects = {
    weight: clampTo(length, 4000),
    tension: clampTo(branches / Math.max(1, nonEmpty), 0.5),
    depth: clampTo(depth, 8),
    bloom: clampTo(functions, 12),
    lexicalDiversity,
    marginalia: clampTo(commentRatio, 0.3),
    speech: clampTo(idiom.console || 0, 6),
    void: clampTo(idiom.null_check || 0, 8),
    wind: clampTo(idiom.spread || 0, 6),
    shadow: clampTo(
      (idiom.todo || 0) + (idiom.empty_catch || 0) * 3,
      4
    ),
    rune: clampTo(idiom.regex || 0, 4),
    fork: clampTo(idiom.ternary || 0, 6),
    echo: clampTo(idiom.recursion_hint || 0, 5),
    numbers: clampTo(idiom.magic_number || 0, 4),
    defense: clampTo(idiom.trycatch || 0, 4),
    entropy: clampTo(entropy / 6, 1),
    operators: clampTo(operatorDensity * 100, 12),
    longLines: clampTo(longLines, 8),
    stillness: empty ? 1 : 0,
  };

  // dominant aspect — used to color the sigil and pick a prophetic register
  const dominant = Object.entries(aspects)
    .filter(([k]) => k !== "stillness" && k !== "lexicalDiversity")
    .sort((a, b) => b[1] - a[1])[0];

  return {
    empty,
    length,
    lineCount,
    nonEmpty,
    blank,
    branches: Math.round(branches),
    functions,
    depth,
    idCount,
    idUnique,
    lexicalDiversity,
    avgLine,
    longLines,
    operators,
    operatorDensity,
    entropy,
    commentRatio,
    commentCount,
    stringRatio,
    camel,
    snake,
    upper,
    idiom,
    tongue,
    aspects,
    dominant: dominant ? { name: dominant[0], value: dominant[1] } : { name: "stillness", value: 1 },
  };
}
