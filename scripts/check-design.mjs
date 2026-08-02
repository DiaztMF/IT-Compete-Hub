#!/usr/bin/env node
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOTS = ["app", "components"];

const PALETTE = [
  "slate", "gray", "zinc", "neutral", "stone",
  "red", "orange", "amber", "yellow", "lime", "green", "emerald", "teal",
  "cyan", "sky", "blue", "indigo", "violet", "purple", "fuchsia", "pink", "rose",
].join("|");

const PROP = [
  "bg", "text", "border", "ring", "from", "via", "to", "fill", "stroke",
  "shadow", "divide", "placeholder", "decoration", "outline", "caret", "accent",
].join("|");

// Any number of Tailwind variant prefixes, e.g. `dark:hover:`.
const V = String.raw`(?:[a-z][a-z0-9-]*:)*`;

const RULES = [
  {
    id: "doubled-variant",
    re: new RegExp(String.raw`\b${V}(hover|focus|active|disabled|group-hover|group-focus):\1:`, "g"),
    message: "doubled variant - the class does not compile (codemod damage)",
  },
  {
    id: "text-white",
    re: new RegExp(String.raw`\b${V}text-white\b`, "g"),
    message: "white is not a token - use text-accent-fg on an accent fill, text-fg otherwise",
  },
  {
    id: "raw-palette",
    re: new RegExp(String.raw`\b${V}(?:${PROP})-(?:${PALETTE})-\d{2,3}\b`, "g"),
    message: "raw palette colour - route it through a semantic token",
  },
  {
    id: "radius",
    re: new RegExp(String.raw`\b${V}rounded-(?:sm|md|lg)\b`, "g"),
    message: "outside the three radius levels - use rounded-xl, rounded-2xl or rounded-3xl",
  },
  {
    id: "arbitrary-type",
    re: new RegExp(String.raw`\b${V}text-\[[^\]]*px\]`, "g"),
    message: "arbitrary type scale - use text-xs, text-sm, text-base, text-xl or text-2xl",
  },
];

export function scanFile(source, filePath) {
  const out = [];
  source.split("\n").forEach((text, i) => {
    for (const rule of RULES) {
      rule.re.lastIndex = 0;
      for (const m of text.matchAll(rule.re)) {
        out.push({
          file: filePath,
          line: i + 1,
          rule: rule.id,
          match: m[0],
          message: rule.message,
        });
      }
    }
  });
  return out;
}

function walk(dir, acc = []) {
  for (const entry of readdirSync(dir)) {
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) walk(full, acc);
    else if (full.endsWith(".tsx")) acc.push(full);
  }
  return acc;
}

function main() {
  const cwd = process.cwd();
  const violations = ROOTS.flatMap((root) =>
    walk(join(cwd, root)).flatMap((file) =>
      scanFile(readFileSync(file, "utf8"), relative(cwd, file).replace(/\\/g, "/")),
    ),
  );

  if (violations.length === 0) {
    console.log("check-design: clean");
    return;
  }

  for (const v of violations) {
    console.error(`${v.file}:${v.line}  [${v.rule}]  ${v.match}\n    ${v.message}`);
  }
  console.error(`\ncheck-design: ${violations.length} violation(s). See docs/DESIGN-GUIDE.md`);
  process.exit(1);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main();
