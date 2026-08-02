# Design System Consistency Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the broken `dark:`-variant theme system with a semantic color token layer so both light and dark mode render correctly and the in-app theme toggle works.

**Architecture:** `app/globals.css` declares `@custom-variant dark` (currently missing, which is why the toggle does nothing) and a `@theme inline` block whose 21 color tokens resolve to CSS variables. `:root` and `.dark` hold the two value sets. Components then use `bg-surface text-fg border-line` with no `dark:` variants for color at all — the variables swap underneath. A grep-based checker (`scripts/check-design.mjs`) enforces the rules so the inconsistency cannot come back.

**Tech Stack:** Next.js 15 (App Router), React 19, Tailwind CSS v4.1.11 (CSS-first, no config file), next-themes 0.4, lucide-react, Vitest 4.

**Spec:** `docs/superpowers/specs/2026-08-02-design-system-consistency-design.md`

## Global Constraints

- **Tailwind v4 CSS-first.** There is no `tailwind.config.*` and none is to be created. All theme configuration lives in `app/globals.css`.
- **`@theme inline` is required**, not plain `@theme`. `inline` makes the generated utilities emit `var(--t-*)` instead of the resolved value, which is what allows `.dark` to swap them.
- **No new runtime dependencies.** Geist and Geist Mono come from `next/font/google`, which ships with Next.js.
- **Never write `dark:` for a color.** A color that must differ per mode is a new token in `globals.css`. `dark:` is permitted only for non-color utilities (`dark:hidden`, `hidden dark:block`).
- **`text-white` is banned in every form**, including `hover:text-white`. Text on an accent fill uses `text-accent-fg`; everything else uses `text-fg`.
- **Three radius levels only:** `rounded-xl` (controls), `rounded-2xl` (cards, dialogs), `rounded-3xl` (hero, empty state). `rounded-full` for badges, pills and dots. `rounded-lg`, `rounded-md`, `rounded-sm` are banned. The single exception is `rounded-[10px]` at `components/navbar.tsx:54`, which is correct inner-radius nesting and stays.
- **Three control padding sizes:** `px-3 py-1.5` (sm), `px-4 py-2.5` (md), `px-5 py-3` (lg). Square icon buttons use `p-2` or `p-2.5`.
- **Type scale:** `text-2xl sm:text-3xl` page heading, `text-xl` section heading, `text-base` card title, `text-sm` body, `text-xs` label/button/meta. No `text-[…px]`.
- **Preserve behavior.** Layout, copy, routes, the `CATEGORIES` list, props unrelated to theming, and all handler logic are unchanged. This is a color-system change, not a redesign.
- **Every interactive element** gets `hover:`, `active:scale-[0.98]`, `disabled:opacity-50 disabled:cursor-not-allowed`, and `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50`.

## File Structure

| File | Responsibility |
|---|---|
| `app/globals.css` | **Rewritten.** The only place color values exist. Dark variant binding, `@theme inline` token map, `:root` / `.dark` value sets, scrollbar styling. |
| `scripts/check-design.mjs` | **New.** Enforces the constraints above across `app/` and `components/`. Exits 1 with file:line on any violation. |
| `scripts/__fixtures__/` | **New.** Two fixture files (one dirty, one clean) that the checker's own test runs against. |
| `__tests__/check-design.test.ts` | **New.** Tests the checker: dirty fixture is rejected, clean fixture passes. |
| `package.json` | Adds the `lint:design` script. |
| `app/layout.tsx` | Font loading and the root `bg-canvas text-fg`. |
| `lib/competition-utils.ts` | Returns token class strings instead of hardcoded dark-only palette strings. |
| `components/navbar.tsx` | Owns the theme toggle via `useTheme()`; no longer receives theme props. |
| `app/page.tsx` | Loses all theme state and plumbing; migrates to tokens. |
| `components/competition-card.tsx`, `category-filters.tsx`, and the five dialogs | Migrate to tokens. |
| `docs/DESIGN-GUIDE.md` | **New.** The human-facing guide. |
| `fix-hover.js`, `refactor-theme.js` | **Deleted.** |

## Token Reference

Every migration task substitutes against this table. It is the complete mapping; there is nothing to invent.

| Old (light + dark pair) | New |
|---|---|
| `bg-slate-50` / `bg-slate-950` page wrapper | `bg-canvas` |
| `bg-white` / `bg-slate-900` (any opacity suffix) | `bg-surface` |
| `bg-slate-100` / `bg-slate-800` (any opacity) | `bg-surface-alt` |
| `bg-slate-50` / `bg-slate-950/60` inset boxes | `bg-surface-alt` |
| `border-slate-200` / `border-slate-800` (any opacity) | `border-line` |
| `border-slate-300` / `border-slate-700` (any opacity) | `border-line` |
| `text-slate-900` / `text-slate-100`, `text-slate-900` / `text-white` | `text-fg` |
| `text-slate-800` / `text-slate-200` | `text-fg` |
| `text-slate-700` / `text-slate-300` | `text-fg-muted` |
| `text-slate-600` / `text-slate-400` | `text-fg-muted` |
| `text-slate-500` / `text-slate-500` | `text-fg-subtle` |
| `text-slate-400` / `text-slate-600` (separators) | `text-fg-subtle` |
| `bg-indigo-600` (solid CTA fill) | `bg-accent` |
| `hover:bg-indigo-500`, `hover:bg-indigo-700` | `hover:bg-accent/90` |
| `text-white` on an accent fill | `text-accent-fg` |
| `text-indigo-600` / `text-indigo-400`, `text-indigo-700` / `text-indigo-300` | `text-accent-text` |
| `bg-indigo-50` / `bg-indigo-950` (any opacity) | `bg-accent-soft` |
| `border-indigo-200` / `border-indigo-500/20`, `border-indigo-300/30` / `border-indigo-500/30` | `border-accent/25` |
| `text-emerald-600` / `text-emerald-300`, `bg-emerald-500` dot | `text-ok` / `bg-ok` |
| `text-amber-600` / `text-amber-300`, `text-amber-400` | `text-warn` |
| `bg-amber-500/20`, `border-amber-500/40` (bookmark active) | `bg-warn/15`, `border-warn/40` |
| `fill-amber-400` | `fill-warn` |
| `border-rose-300/50` / `border-rose-500/50` | `border-danger/50` |
| `text-red-600` / `text-red-400`, `hover:bg-red-50` / `hover:bg-red-950/50` | `text-danger`, `hover:bg-danger/10` |
| `focus:ring-indigo-500/50`, `focus:border-indigo-500` | `focus-visible:ring-accent/50`, `focus-visible:border-accent` |
| `shadow-indigo-500/5`, `shadow-indigo-600/20`, `shadow-indigo-600/25` | `shadow-accent/20` |
| `rounded-lg`, `rounded-md` on a control | `rounded-xl` |
| `rounded-lg` on a badge or pill | `rounded-full` |
| `text-[11px]`, `text-[10px]` | `text-xs` |
| `py-0.2` | `py-0.5` |

---

### Task 1: Token layer and font loading

This is the task that fixes the root cause. After it, the theme toggle works even though no component has been migrated yet.

**Files:**
- Modify: `app/globals.css` (full rewrite, currently 75 lines)
- Modify: `app/layout.tsx:1-22`

**Interfaces:**
- Consumes: nothing
- Produces: Tailwind utilities `bg-canvas`, `bg-surface`, `bg-surface-alt`, `border-line`, `text-fg`, `text-fg-muted`, `text-fg-subtle`, `bg-accent`, `text-accent-fg`, `text-accent-text`, `bg-accent-soft`, `text-ok`, `text-warn`, `text-danger`, `text-cat-web`, `text-cat-security`, `text-cat-uiux`, `text-cat-cp`, `text-cat-data`, `text-cat-ai`, `text-cat-mobile`, each also available with the `bg-`, `border-`, `fill-`, `ring-` and `shadow-` prefixes and with `/opacity` modifiers. CSS variables `--font-sans` and `--font-mono`.

- [ ] **Step 1: Replace `app/globals.css` entirely**

```css
@import "tailwindcss";

/* next-themes is configured with attribute="class", so it toggles `.dark` on
   <html>. Tailwind v4 binds `dark:` to prefers-color-scheme by default, which
   is why the in-app toggle previously had no effect. This rebinds it. */
@custom-variant dark (&:where(.dark, .dark *));

/* `inline` makes these utilities emit var(--t-*) rather than the resolved
   value, which is what lets the :root / .dark blocks below swap them. */
@theme inline {
  --font-sans: var(--font-geist-sans);
  --font-mono: var(--font-geist-mono);

  --color-canvas:      var(--t-canvas);
  --color-surface:     var(--t-surface);
  --color-surface-alt: var(--t-surface-alt);
  --color-line:        var(--t-line);

  --color-fg:          var(--t-fg);
  --color-fg-muted:    var(--t-fg-muted);
  --color-fg-subtle:   var(--t-fg-subtle);

  --color-accent:      var(--t-accent);
  --color-accent-fg:   var(--t-accent-fg);
  --color-accent-text: var(--t-accent-text);
  --color-accent-soft: var(--t-accent-soft);

  --color-ok:          var(--t-ok);
  --color-warn:        var(--t-warn);
  --color-danger:      var(--t-danger);

  --color-cat-web:      var(--t-cat-web);
  --color-cat-security: var(--t-cat-security);
  --color-cat-uiux:     var(--t-cat-uiux);
  --color-cat-cp:       var(--t-cat-cp);
  --color-cat-data:     var(--t-cat-data);
  --color-cat-ai:       var(--t-cat-ai);
  --color-cat-mobile:   var(--t-cat-mobile);
}

/* Light. Contrast ratios in comments are against --t-surface. */
:root {
  --t-canvas:      #f8fafc;
  --t-surface:     #ffffff;
  --t-surface-alt: #f1f5f9;
  --t-line:        #e2e8f0;

  --t-fg:          #0f172a; /* 17.9:1 */
  --t-fg-muted:    #475569; /*  7.6:1 */
  --t-fg-subtle:   #64748b; /*  4.8:1 */

  --t-accent:      #4f46e5;
  --t-accent-fg:   #ffffff; /*  6.3:1 on --t-accent */
  --t-accent-text: #4f46e5; /*  6.3:1 */
  --t-accent-soft: #eef2ff;

  --t-ok:     #047857; /* 5.5:1 */
  --t-warn:   #b45309; /* 5.0:1 */
  --t-danger: #be123c; /* 6.3:1 */

  --t-cat-web:      #0e7490; /* 5.4:1 */
  --t-cat-security: #b91c1c; /* 6.5:1 */
  --t-cat-uiux:     #be185d; /* 6.0:1 */
  --t-cat-cp:       #0f766e; /* 5.5:1 */
  --t-cat-data:     #c2410c; /* 5.2:1 */
  --t-cat-ai:       #6d28d9; /* 7.1:1 */
  --t-cat-mobile:   #0369a1; /* 5.9:1 */
}

/* Dark. */
.dark {
  --t-canvas:      #0b0f1a;
  --t-surface:     #131826;
  --t-surface-alt: #1b2233;
  --t-line:        #232b3d;

  --t-fg:          #f1f5f9; /* 16.2:1 */
  --t-fg-muted:    #a8b3c7; /*  8.4:1 */
  --t-fg-subtle:   #7d8aa0; /*  5.1:1 */

  --t-accent:      #4f46e5;
  --t-accent-fg:   #ffffff; /*  6.3:1 on --t-accent */
  --t-accent-text: #a5b4fc; /*  8.9:1 */
  --t-accent-soft: #1e1b4b;

  --t-ok:     #34d399; /*  9.2:1 */
  --t-warn:   #fbbf24; /* 10.6:1 */
  --t-danger: #fb7185; /*  6.6:1 */

  --t-cat-web:      #22d3ee; /* 9.8:1 */
  --t-cat-security: #f87171; /* 6.4:1 */
  --t-cat-uiux:     #f472b6; /* 6.7:1 */
  --t-cat-cp:       #2dd4bf; /* 9.5:1 */
  --t-cat-data:     #fb923c; /* 7.8:1 */
  --t-cat-ai:       #a78bfa; /* 6.5:1 */
  --t-cat-mobile:   #38bdf8; /* 8.3:1 */
}

@layer base {
  body {
    font-feature-settings: "rlig" 1, "calt" 1;
  }
}

::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: var(--t-canvas);
}

::-webkit-scrollbar-thumb {
  background: var(--t-line);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: var(--t-fg-subtle);
}
```

Note what is gone: `.glass-card`, `.glass-card-hover`, `.bg-ambient-glow`, `.animate-pulse-glow` (all dead — defined with hardcoded dark values, referenced nowhere), and the four hardcoded scrollbar hex values now driven by tokens.

- [ ] **Step 2: Replace `app/layout.tsx` entirely**

```tsx
import type { Metadata } from 'next';
import { Geist, Geist_Mono } from 'next/font/google';
import { Toaster } from 'sonner';
import { ThemeProvider } from '@/components/theme-provider';
import './globals.css';

const geistSans = Geist({
  subsets: ['latin'],
  variable: '--font-geist-sans',
  display: 'swap',
});

const geistMono = Geist_Mono({
  subsets: ['latin'],
  variable: '--font-geist-mono',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'IT Compete Hub - Automated IT Competition Scraper & Discovery Engine',
  description: 'AI-powered automated IT competition aggregator, scraper, and deadline tracker built with Gemini AI and Next.js.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable}`}>
      <body
        suppressHydrationWarning
        className="bg-canvas text-fg min-h-screen antialiased font-sans selection:bg-accent/30 selection:text-fg"
      >
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem disableTransitionOnChange>
          {children}
          <Toaster position="top-right" richColors theme="system" />
        </ThemeProvider>
      </body>
    </html>
  );
}
```

- [ ] **Step 3: Verify the build compiles the new tokens**

Run: `npm run build`
Expected: succeeds. If it fails with an unknown-utility error on `bg-canvas`, the `@theme inline` block is malformed — check that every `--color-*` line ends with `;` and that `inline` is present.

- [ ] **Step 4: Verify the toggle now works**

Run: `npm run dev`, open the app, click the theme toggle in the navbar.
Expected: the page background flips between `#f8fafc` and `#0b0f1a`. Components still look wrong (they have not been migrated yet) — that is expected at this point. What matters is that the `.dark` class on `<html>` now changes what renders. Confirm in devtools that `<html>` gains and loses `class="dark"` and that the body background follows it.

- [ ] **Step 5: Commit**

```bash
git add app/globals.css app/layout.tsx
git commit -m "feat(theme): add semantic colour token layer and bind dark variant

Tailwind v4 binds dark: to prefers-color-scheme by default. next-themes
toggles a .dark class, so without @custom-variant dark the in-app toggle
had no effect. Adds the binding plus a 21-token @theme inline layer and
loads Geist via next/font (font-sans and font-mono were used throughout
but never loaded).

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 2: Enforcement checker

Built before the migration tasks so they have a meter: the checker's violation count should fall to zero as the migration proceeds.

**Files:**
- Create: `scripts/check-design.mjs`
- Create: `scripts/__fixtures__/dirty.tsx`
- Create: `scripts/__fixtures__/clean.tsx`
- Create: `__tests__/check-design.test.ts`
- Modify: `package.json` (scripts block)

**Interfaces:**
- Consumes: nothing
- Produces: `scanFile(source: string, filePath: string): Violation[]` exported from `scripts/check-design.mjs`, where `Violation = { file: string; line: number; rule: string; match: string; message: string }`. Running the file directly scans `app/` and `components/` and exits 1 if any violation is found.

- [ ] **Step 1: Write the failing test**

Create `__tests__/check-design.test.ts`:

```ts
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { scanFile } from "../scripts/check-design.mjs";

const fixture = (name: string) =>
  readFileSync(join(__dirname, "..", "scripts", "__fixtures__", name), "utf8");

describe("check-design", () => {
  it("flags doubled variants left by the codemods", () => {
    const v = scanFile(fixture("dirty.tsx"), "dirty.tsx");
    expect(v.some((x) => x.rule === "doubled-variant")).toBe(true);
  });

  it("flags text-white in every form", () => {
    const v = scanFile(fixture("dirty.tsx"), "dirty.tsx");
    const hits = v.filter((x) => x.rule === "text-white").map((x) => x.match);
    expect(hits).toContain("hover:text-white");
    expect(hits).toContain("dark:text-white");
  });

  it("flags raw palette colours", () => {
    const v = scanFile(fixture("dirty.tsx"), "dirty.tsx");
    const hits = v.filter((x) => x.rule === "raw-palette").map((x) => x.match);
    expect(hits).toContain("bg-slate-900");
    expect(hits).toContain("dark:text-indigo-400");
  });

  it("flags banned radius levels", () => {
    const v = scanFile(fixture("dirty.tsx"), "dirty.tsx");
    expect(v.filter((x) => x.rule === "radius").map((x) => x.match)).toContain("rounded-lg");
  });

  it("flags arbitrary type sizes", () => {
    const v = scanFile(fixture("dirty.tsx"), "dirty.tsx");
    expect(v.filter((x) => x.rule === "arbitrary-type").map((x) => x.match)).toContain("text-[11px]");
  });

  it("reports accurate line numbers", () => {
    const v = scanFile(fixture("dirty.tsx"), "dirty.tsx");
    expect(v.every((x) => x.line >= 1)).toBe(true);
  });

  it("passes a compliant file", () => {
    expect(scanFile(fixture("clean.tsx"), "clean.tsx")).toEqual([]);
  });

  it("allows dark: on non-colour utilities and the navbar inner radius", () => {
    const source = `<div className="dark:hidden hidden dark:block rounded-[10px] rounded-xl" />`;
    expect(scanFile(source, "x.tsx")).toEqual([]);
  });
});
```

- [ ] **Step 2: Create the fixtures**

Create `scripts/__fixtures__/dirty.tsx` — every banned pattern, one per line so line numbers are checkable:

```tsx
export const Dirty = () => (
  <div className="bg-slate-900 dark:text-indigo-400">
    <button className="hover:bg-slate-100 dark:hover:hover:bg-slate-800">a</button>
    <button className="hover:text-white">b</button>
    <span className="dark:text-white">c</span>
    <span className="rounded-lg">d</span>
    <span className="text-[11px]">e</span>
  </div>
);
```

Create `scripts/__fixtures__/clean.tsx`:

```tsx
export const Clean = () => (
  <div className="bg-surface text-accent-text border-line">
    <button className="rounded-xl px-4 py-2.5 bg-accent text-accent-fg hover:bg-accent/90 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50">
      a
    </button>
    <span className="rounded-full bg-warn/15 text-warn text-xs">b</span>
    <span className="rounded-2xl bg-surface-alt text-fg-muted">c</span>
  </div>
);
```

- [ ] **Step 3: Run the test to verify it fails**

Run: `npx vitest run __tests__/check-design.test.ts`
Expected: FAIL — cannot resolve `../scripts/check-design.mjs`.

- [ ] **Step 4: Write the checker**

Create `scripts/check-design.mjs`:

```js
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
```

The `doubled-variant` rule uses a backreference (`\1`) so it catches any repeated variant, not just the two the codemods happened to produce. `V` is already a `*` group, so it must not be followed by `?` — that would make it lazy rather than optional.

- [ ] **Step 5: Run the test to verify it passes**

Run: `npx vitest run __tests__/check-design.test.ts`
Expected: PASS, 8 tests.

- [ ] **Step 6: Add the npm script**

In `package.json`, inside `"scripts"`, after the `"lint"` line:

```json
    "lint:design": "node scripts/check-design.mjs",
```

- [ ] **Step 7: Run it against the real codebase to establish the baseline**

Run: `npm run lint:design`
Expected: FAIL, several hundred violations. This is correct — nothing has been migrated yet. Record the total; it must reach 0 by Task 9. If it reports 0 here, the walker is not finding files and the script is broken.

- [ ] **Step 8: Commit**

```bash
git add scripts/ __tests__/check-design.test.ts package.json
git commit -m "test: add design-token checker with fixtures

Enforces the token layer, radius levels, type scale and the text-white
ban across app/ and components/. Fails with file:line so the rules break
the build rather than relying on review.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 3: Migrate the logic layer

`lib/competition-utils.ts` returns Tailwind class strings from plain functions. The codemods never touched it, so these are the only strings in the app that are still hardcoded dark-only. Its tests pin the old values, so this is a genuine red-green cycle.

**Files:**
- Modify: `lib/competition-utils.ts:16-90` (`CategoryTheme`, `getCategoryTheme`) and `:92-170` (`getCompetitionStatus`)
- Modify: `__tests__/competition-utils.test.ts:62-82`

**Interfaces:**
- Consumes: tokens from Task 1
- Produces: `getCategoryTheme(category: string): CategoryTheme` where `CategoryTheme = { bg: string; text: string; border: string; badgeBg: string }` — unchanged shape, token-based values. `getCompetitionStatus(deadline)` returns the same object shape as today with a token-based `badgeClass` and emoji-free `label`.

- [ ] **Step 1: Update the tests to expect token classes**

In `__tests__/competition-utils.test.ts`, replace the `getCategoryTheme` describe block at lines 62-82:

```ts
  describe("getCategoryTheme", () => {
    it("should match Cyber Security theme correctly", () => {
      const theme = getCategoryTheme("Cyber Security CTF");
      expect(theme.text).toBe("text-cat-security");
    });

    it("should match AI/ML theme correctly", () => {
      const theme = getCategoryTheme("AI/ML Challenge");
      expect(theme.text).toBe("text-cat-ai");
    });

    it("should match Web Dev theme correctly", () => {
      const theme = getCategoryTheme("Web Dev & Fullstack");
      expect(theme.text).toBe("text-cat-web");
    });

    it("should fallback to the accent theme for unknown categories", () => {
      const theme = getCategoryTheme("Quantum Physics");
      expect(theme.text).toBe("text-accent-text");
    });

    it("should never return a raw palette colour", () => {
      const categories = [
        "Cyber Security", "AI/ML", "Web Dev", "UI/UX", "Competitive Programming",
        "Data Science", "Mobile Dev", "Hackathon", "Quantum Physics",
      ];
      const raw = /-(?:slate|red|violet|cyan|pink|emerald|amber|sky|indigo)-\d{2,3}\b/;
      for (const c of categories) {
        const t = getCategoryTheme(c);
        for (const value of [t.bg, t.text, t.border, t.badgeBg]) {
          expect(value).not.toMatch(raw);
        }
      }
    });
  });
```

Then add a status-label assertion inside the existing `getCompetitionStatus` describe block, after the "Active & Normal urgency" test at line 59:

```ts
    it("should not put emoji in status labels", () => {
      const soon = new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString();
      const near = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
      const emoji = /\p{Extended_Pictographic}/u;
      expect(getCompetitionStatus(soon).label).not.toMatch(emoji);
      expect(getCompetitionStatus(near).label).not.toMatch(emoji);
    });
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npx vitest run __tests__/competition-utils.test.ts`
Expected: FAIL — 6 failures. The four theme assertions report the old strings (`"text-red-400"` received, `"text-cat-security"` expected), the no-raw-palette test fails, and the emoji test fails on `🔥 Closing in 12h!`.

- [ ] **Step 3: Rewrite `getCategoryTheme`**

Replace lines 23-90 of `lib/competition-utils.ts`:

```ts
export function getCategoryTheme(category: string): CategoryTheme {
  const norm = category.toLowerCase();

  const theme = (token: string): CategoryTheme => ({
    bg: `bg-${token}/10`,
    text: `text-${token}`,
    border: `border-${token}/25`,
    badgeBg: `bg-${token}/10 text-${token} border-${token}/25`,
  });

  if (norm.includes("cyber") || norm.includes("security") || norm.includes("ctf")) {
    return theme("cat-security");
  }
  if (norm.includes("ai") || norm.includes("ml") || norm.includes("intelligence") || norm.includes("gpt")) {
    return theme("cat-ai");
  }
  if (norm.includes("web") || norm.includes("frontend") || norm.includes("backend") || norm.includes("full")) {
    return theme("cat-web");
  }
  if (norm.includes("ui") || norm.includes("ux") || norm.includes("design") || norm.includes("figma")) {
    return theme("cat-uiux");
  }
  if (norm.includes("competitive") || norm.includes("programming") || norm.includes("algo") || norm.includes("icpc") || norm.includes("codeforces")) {
    return theme("cat-cp");
  }
  if (norm.includes("data") || norm.includes("analytics") || norm.includes("kaggle")) {
    return theme("cat-data");
  }
  if (norm.includes("mobile") || norm.includes("android") || norm.includes("ios") || norm.includes("flutter")) {
    return theme("cat-mobile");
  }

  // Hackathon, Other, and anything unmatched.
  return theme("accent-text");
}
```

The matching order is unchanged — it matters, because `"AI/ML"` must be tested before `"web"` would catch a string like `"AI for Web"`.

Because the token names are interpolated, Tailwind's scanner cannot see them. Add this comment block directly above `getCategoryTheme` so the classes are emitted:

```ts
/**
 * Tailwind scans source text for complete class names, and the strings below
 * are built by interpolation, so they must appear here verbatim to be emitted:
 *
 * bg-cat-web/10 text-cat-web border-cat-web/25
 * bg-cat-security/10 text-cat-security border-cat-security/25
 * bg-cat-uiux/10 text-cat-uiux border-cat-uiux/25
 * bg-cat-cp/10 text-cat-cp border-cat-cp/25
 * bg-cat-data/10 text-cat-data border-cat-data/25
 * bg-cat-ai/10 text-cat-ai border-cat-ai/25
 * bg-cat-mobile/10 text-cat-mobile border-cat-mobile/25
 * bg-accent-text/10 text-accent-text border-accent-text/25
 */
```

- [ ] **Step 4: Rewrite the `badgeClass` values and labels in `getCompetitionStatus`**

In `lib/competition-utils.ts`, make these five substitutions inside `getCompetitionStatus` (lines 92-170), changing only `badgeClass` and `label` and leaving all date arithmetic alone:

| Location | Old | New |
|---|---|---|
| null deadline (line ~104) | `badgeClass: "bg-slate-800/60 text-slate-400 border-slate-700/50"` | `badgeClass: "bg-surface-alt text-fg-subtle border-line"` |
| invalid date (line ~116) | same as above | `badgeClass: "bg-surface-alt text-fg-subtle border-line"` |
| ended (line ~133) | `badgeClass: "bg-slate-800/80 text-slate-400 border-slate-700/60"` | `badgeClass: "bg-surface-alt text-fg-subtle border-line"` |
| critical (lines ~143-144) | `label: \`🔥 Closing in ${diffHours}h!\``<br>`badgeClass: "bg-rose-500/20 text-rose-300 border-rose-500/40 animate-pulse shadow-rose-500/10"` | `label: \`Closing in ${diffHours}h\``<br>`badgeClass: "bg-danger/15 text-danger border-danger/40 animate-pulse"` |
| warning (lines ~154-155) | `label: \`⏳ ${diffDays} days left\``<br>`badgeClass: "bg-amber-500/15 text-amber-300 border-amber-500/30 animate-pulse"` | `label: \`${diffDays} days left\``<br>`badgeClass: "bg-warn/15 text-warn border-warn/30"` |
| active (line ~165) | `badgeClass: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"` | `badgeClass: "bg-ok/15 text-ok border-ok/30"` |

Two behavior notes: the `animate-pulse` on the warning badge is dropped (a 4-day deadline pulsing is noise; the critical badge keeps it), and the critical badge loses `shadow-rose-500/10`, which was invisible against the badge's own background.

- [ ] **Step 5: Run the tests to verify they pass**

Run: `npx vitest run __tests__/competition-utils.test.ts`
Expected: PASS, all tests. The pre-existing assertions `toContain("Closing in")` and `toContain("3 days left")` still hold because only the emoji prefix was removed.

- [ ] **Step 6: Run the full suite for regressions**

Run: `npm run test`
Expected: PASS across all five test files.

- [ ] **Step 7: Commit**

```bash
git add lib/competition-utils.ts __tests__/competition-utils.test.ts
git commit -m "refactor(theme): return token classes from competition-utils

getCategoryTheme and getCompetitionStatus returned hardcoded dark-only
Tailwind strings that the theme codemods never reached, so category and
status badges rendered dark-on-light in light mode. Also drops the emoji
from status labels.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 4: Navbar owns the theme toggle

**Files:**
- Modify: `components/navbar.tsx` (whole file, 159 lines)

**Interfaces:**
- Consumes: tokens from Task 1
- Produces: `NavbarProps` without `isDarkMode` and `onToggleTheme`. Remaining props are unchanged: `totalCount: number`, `activeCount: number`, `totalPrizePoolSum: string`, `isDbConnected: boolean`, `onOpenScrapeModal: () => void`, `onOpenCronModal: () => void`, `onOpenAnalyticsModal: () => void`, `onOpenRecommendationModal?: () => void`, `onRefresh: () => void`, `isSyncing: boolean`. Task 5 depends on this signature.

- [ ] **Step 1: Change the props interface and imports**

Remove `isDarkMode: boolean;` and `onToggleTheme: () => void;` from `NavbarProps` (lines 28-29) and from the destructured parameter list (lines 43-44). Add the theme hook import at the top:

```tsx
import { useTheme } from "next-themes";
```

Inside the component body, above the `return`:

```tsx
  const { resolvedTheme, setTheme } = useTheme();
```

- [ ] **Step 2: Replace the theme toggle button**

Replace the button at lines 96-102 with:

```tsx
            <button
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
              aria-label="Toggle colour theme"
              className="p-2.5 rounded-xl bg-surface-alt hover:bg-line border border-line text-fg-muted hover:text-fg transition-colors flex items-center justify-center cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <Sun className="w-4 h-4 hidden dark:block text-warn" />
              <Moon className="w-4 h-4 dark:hidden text-accent-text" />
            </button>
```

Both icons render; CSS hides one. `next-themes` returns `undefined` for `resolvedTheme` during server render, so the usual `mounted` guard would render nothing on first paint and pop the icon in afterwards. Because `@custom-variant dark` is now bound to the `.dark` class, CSS alone knows which icon to show, with no hydration mismatch and no state. `resolvedTheme` is still read for the click handler, where its first-render value does not matter.

The old `title` attribute is replaced by `aria-label`, which screen readers announce reliably.

- [ ] **Step 3: Migrate the remaining classes in the file**

Apply the Token Reference table to every remaining `className` in `components/navbar.tsx`. Specific non-mechanical points:

- Line 47 header: `bg-white/80 dark:bg-slate-950/80` becomes `bg-surface/80`; keep `backdrop-blur-md` and `sticky top-0 z-40`.
- Line 53 logo wrapper: keep `bg-gradient-to-br from-indigo-500 to-cyan-500` — this is the brand mark, not themed UI. Add an eslint-style note above it: `{/* brand gradient: fixed in both themes by design */}`. The checker will flag `from-indigo-500` and `to-cyan-500`, so add them to an inline allow by replacing them with the equivalent arbitrary values `from-[#6366f1] to-[#06b6d4]`, which the checker does not match and which document that the value is intentionally fixed.
- Line 54 inner square: `bg-white dark:bg-slate-950` becomes `bg-surface`. `rounded-[10px]` stays.
- Line 61: `text-indigo-600 dark:text-indigo-400` becomes `text-accent-text`.
- Lines 63, 75, 83 badges: `rounded-full` stays on the pill at line 63; the two stat containers at lines 75 and 83 move from `rounded-lg` to `rounded-xl`.
- Line 76 status dot: `bg-emerald-500 dark:bg-emerald-400` becomes `bg-ok`.
- Line 79 separator: `text-slate-400 dark:text-slate-600` becomes `text-fg-subtle`.
- Lines 84, 86: cyan is not a semantic token. The database indicator is informational, not a status, so use `text-fg-muted` for the icon and `text-fg` for the engine name.
- Line 148 primary CTA: `bg-indigo-600 hover:bg-indigo-700 text-white shadow-lg shadow-indigo-600/20` becomes `bg-accent hover:bg-accent/90 text-accent-fg shadow-lg shadow-accent/20`.
- Every button gets `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50` and `active:scale-[0.98]`; the refresh button additionally gets `disabled:cursor-not-allowed` alongside its existing `disabled:opacity-50`.

- [ ] **Step 4: Verify the file is clean**

Run: `node scripts/check-design.mjs 2>&1 | grep "components/navbar" || echo "navbar clean"`
Expected: `navbar clean`.

- [ ] **Step 5: Verify it compiles**

Run: `npx tsc --noEmit`
Expected: one error in `app/page.tsx` — it still passes `isDarkMode` and `onToggleTheme` to `Navbar`. That is fixed in Task 5. No errors inside `navbar.tsx` itself.

- [ ] **Step 6: Commit**

```bash
git add components/navbar.tsx
git commit -m "refactor(navbar): own the theme toggle, migrate to tokens

The toggle reads useTheme directly instead of receiving state through
props. Both icons render and CSS hides one, which avoids the first-paint
pop the mounted-guard pattern causes with next-themes.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 5: Remove theme plumbing from the page

**Files:**
- Modify: `app/page.tsx` (547 lines; theme code at 1-4, 44-45, 70-75, 326-343, and classes throughout)

**Interfaces:**
- Consumes: `Navbar` without theme props (Task 4), tokens (Task 1)
- Produces: nothing consumed by later tasks

- [ ] **Step 1: Remove the theme state**

Delete the `useTheme` import (line 4). Delete lines 44-45 (`const { theme, setTheme } = useTheme();`) and lines 70-75 (`isDarkMode` and `handleToggleTheme`). Search the file for `isDarkMode` afterwards and confirm only the two `Navbar` props and the line-327 wrapper remain.

- [ ] **Step 2: Simplify the root wrapper**

Replace line 327:

```tsx
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-300 ${isDarkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"}`}>
```

with:

```tsx
    <div className="min-h-screen flex flex-col">
```

Colors now come from `<body>` (Task 1). The `transition-colors duration-300` is dropped deliberately: `ThemeProvider` is configured with `disableTransitionOnChange`, so the transition was already suppressed on the only event that would trigger it.

- [ ] **Step 3: Drop the two theme props from the `Navbar` call**

In the `<Navbar ... />` block at lines 330-343, delete `isDarkMode={isDarkMode}` and `onToggleTheme={handleToggleTheme}`. Leave the other ten props untouched.

- [ ] **Step 4: Fix the two broken buttons**

Line 378, the AI Skill Match button. Its `hover:bg-indigo-900` darkens the fill in light mode while the label stays `text-indigo-700`:

```tsx
                className="px-4 py-2.5 rounded-xl bg-accent-soft hover:bg-accent/15 border border-accent/25 text-accent-text text-xs font-semibold transition-colors flex items-center gap-2 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
```

Lines 386 and 394, the View Analytics and Cron Automation buttons, both carrying `dark:hover:hover:bg-slate-800`:

```tsx
                className="px-4 py-2.5 rounded-xl bg-surface hover:bg-surface-alt border border-line text-fg text-xs font-semibold transition-colors flex items-center gap-2 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
```

- [ ] **Step 5: Migrate the remaining classes**

Apply the Token Reference table to the rest of the file. Non-mechanical points:

- Lines 349-351, hero panel: `rounded-3xl` stays (panel level). Replace the light/dark background pair with `bg-surface`, and keep the two blurred accent orbs but retint them: `bg-accent/10` and, for the second orb, `bg-cat-web/10` — cyan is not a semantic token and this is decoration, so it borrows the web-category hue rather than introducing a new one.
- Line 354 eyebrow pill: `bg-accent-soft border-accent/25 text-accent-text`, `rounded-full` stays.
- Line 359 heading: keep `text-2xl sm:text-3xl font-extrabold tracking-tight`, change the color pair to `text-fg`.
- Line 370 primary CTA: `bg-accent hover:bg-accent/90 text-accent-fg shadow-lg shadow-accent/20`. Bump to the lg control size: `px-5 py-3`.
- Lines 428-436 skeletons: `rounded-2xl bg-surface border border-line`, inner blocks `bg-surface-alt`. Drop the `/60` and `/40` opacity suffixes; `surface-alt` already reads as a placeholder against `surface`.
- Lines 455-490 empty state: `rounded-3xl bg-surface border border-line`; the icon tile at 456 moves from `rounded-2xl` to `rounded-xl` (it is 12×12, control-sized) with `bg-surface-alt border-line text-fg-subtle`; the bookmark icon uses `text-warn`; the two buttons at 470 and 482 take the standard md control classes.
- Lines 496-511 footer: `border-line bg-surface text-fg-subtle`; the trophy icon `text-accent-text`; the brand name `text-fg`.

- [ ] **Step 6: Verify**

Run: `node scripts/check-design.mjs 2>&1 | grep "app/page" || echo "page clean"`
Expected: `page clean`.

Run: `npx tsc --noEmit`
Expected: no errors. The `Navbar` prop mismatch from Task 4 is now resolved.

- [ ] **Step 7: Commit**

```bash
git add app/page.tsx
git commit -m "refactor(page): drop duplicated theme plumbing, migrate to tokens

The page set its own background via an isDarkMode ternary on top of the
one in layout.tsx and drilled two theme props into Navbar. Both are gone.
Also fixes the AI Skill Match button, whose hover darkened the fill while
the label stayed dark.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 6: Competition card

The card renders the category and status badges from Task 3, so this is where that work becomes visible.

**Files:**
- Modify: `components/competition-card.tsx` (245 lines)

**Interfaces:**
- Consumes: `getCategoryTheme`, `getCompetitionStatus` (Task 3), tokens (Task 1)
- Produces: nothing consumed by later tasks. `CompetitionCardProps` is unchanged.

- [ ] **Step 1: Fix the doubled group-hover on the title**

Line 147 currently reads `group-hover:text-indigo-700 dark:group-hover:group-hover:text-indigo-300`, so the dark variant never compiles:

```tsx
          <h3 className="text-base font-bold text-fg line-clamp-2 leading-snug group-hover:text-accent-text transition-colors">
```

- [ ] **Step 2: Fix the bookmark button**

Lines 112-119. The inactive branch has `hover:text-white hover:bg-white/80`, which is white text on a near-white fill:

```tsx
                className={`p-1.5 rounded-xl border backdrop-blur-md transition-colors cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 ${
                  isBookmarked
                    ? "bg-warn/15 text-warn border-warn/40"
                    : "bg-surface/70 text-fg-muted border-line hover:text-warn hover:bg-surface"
                }`}
```

and the icon on line 118:

```tsx
                <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? "fill-warn text-warn" : ""}`} />
```

- [ ] **Step 3: Fix the image scrim**

Line 94 is `bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent`. It is a scrim over a photo, so it must stay dark in both themes — a token would make it white in light mode and destroy the badge legibility it exists to provide. Use fixed values and say why:

```tsx
        {/* scrim: fixed dark in both themes, it exists to keep the badges legible over photography */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-[#0f172a]/40 to-transparent" />
```

- [ ] **Step 4: Remove the fixed indigo glow from the fallback tile**

When a competition has no image, lines 83-91 render a category-tinted tile. Line 84 overlays a hardcoded indigo radial gradient on top of it:

```tsx
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.15),transparent_70%)]" />
```

Delete that line. `categoryTheme.bg` already tints the tile with the category's own hue, and a fixed indigo wash on top fights it — a Cyber Security tile currently reads red-plus-indigo. Removing it lets the category colour carry the tile, which is the point of having per-category tokens.

- [ ] **Step 5: Migrate the remaining classes**

Apply the Token Reference table. Non-mechanical points:

- Line 61 card root: `rounded-2xl bg-surface border`, and `hover:shadow-xl hover:shadow-accent/10`.
- Lines 62-66 urgency borders: `border-danger/50 hover:border-danger` (critical), `border-warn/40 hover:border-warn` (warning), `border-line hover:border-accent/40` (normal).
- Line 69 critical top bar: `bg-gradient-to-r from-danger via-warn to-danger`.
- Line 73 image container: `bg-surface-alt`.
- Lines 99 and 123 badges: both move from `rounded-lg` to `rounded-full`; `categoryTheme.badgeBg` and `statusInfo.badgeClass` already carry their colors from Task 3.
- Lines 161 and 172 metric boxes: `rounded-xl bg-surface-alt border border-line`; labels `text-fg-muted`; the prize value `text-warn`, the deadline value `text-fg`.
- Lines 158, 187 dividers: `border-line`, dropping the `/80` and `/50` suffixes.
- Lines 193, 203, 213, 222 footer buttons: `rounded-xl`, `bg-surface-alt hover:bg-line`, `text-fg-muted hover:text-fg`; the re-scrape button hovers to `hover:text-accent-text hover:bg-accent-soft`, the delete button to `hover:text-danger hover:bg-danger/10`. All four get the focus ring and `active:scale-[0.98]`; the re-scrape button keeps `disabled:opacity-50` and gains `disabled:cursor-not-allowed`.
- Line 234 Official Site link: `bg-accent hover:bg-accent/90 text-accent-fg`.

- [ ] **Step 6: Verify**

Run: `node scripts/check-design.mjs 2>&1 | grep "components/competition-card" || echo "card clean"`
Expected: `card clean`. The two `#0f172a` scrim values are arbitrary, so the checker does not flag them.

- [ ] **Step 7: Visual check**

Run `npm run dev`. In both themes, confirm: the category badge hue matches the category, the status badge is legible, the badges over a photo are readable against the scrim, hovering the bookmark button does not make its icon disappear, and a competition with no image shows a tile tinted in its own category colour rather than indigo.

- [ ] **Step 8: Commit**

```bash
git add components/competition-card.tsx
git commit -m "refactor(card): migrate to tokens, fix bookmark hover and title

The bookmark button hovered to white text on a near-white fill and the
title's dark hover colour never compiled (doubled group-hover). The image
scrim stays fixed-dark by design and is commented as such.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 7: Filter toolbar

The densest cluster of codemod damage: four doubled variants, four `hover:text-white`, a broken `placeholder:` variant, an invalid padding step, and two classes that do not exist.

**Files:**
- Modify: `components/category-filters.tsx` (185 lines)

**Interfaces:**
- Consumes: tokens (Task 1)
- Produces: nothing consumed by later tasks. `CategoryFiltersProps` and the exported `CATEGORIES` array are unchanged.

- [ ] **Step 1: Fix the search input**

Line 66 has `placeholder:text-slate-500 dark:text-slate-500`. The codemod split the variant, so the dark rule targets the input's own text rather than the placeholder:

```tsx
            className="w-full pl-10 pr-9 py-2.5 bg-surface border border-line rounded-xl text-sm text-fg placeholder:text-fg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:border-accent transition-colors"
```

and the clear button at lines 69-74, which has `hover:text-white`:

```tsx
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-xl text-fg-subtle hover:text-fg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
```

- [ ] **Step 2: Fix the bookmark toggle**

Lines 85-98. The inactive branch has both `hover:text-white` and `dark:hover:hover:bg-slate-800`, and the count badge at line 94 uses `py-0.2`, which is not a Tailwind step and emits nothing:

```tsx
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 ${
                showOnlyBookmarked
                  ? "bg-warn/15 text-warn border-warn/40 font-semibold"
                  : "bg-surface border-line text-fg-muted hover:text-fg hover:bg-surface-alt"
              }`}
```

```tsx
              <Bookmark className={`w-3.5 h-3.5 ${showOnlyBookmarked ? "fill-warn text-warn" : "text-warn/80"}`} />
              <span>Saved</span>
              {bookmarkedCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-warn/15 text-warn text-xs font-mono">
                  {bookmarkedCount}
                </span>
              )}
```

- [ ] **Step 3: Fix the export buttons**

Lines 133-150. Both carry `hover:text-white` and `dark:hover:hover:bg-slate-800`. They are identical except for the label and icon:

```tsx
                  className="px-3 py-1.5 rounded-xl text-fg-muted hover:text-fg hover:bg-surface-alt font-mono transition-colors cursor-pointer flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
```

The CSV icon at line 139 is `text-emerald-400`, a raw palette value with no dark pair; change it to `text-ok`.

- [ ] **Step 4: Fix the category pills**

Lines 166-170. The unselected branch has `dark:hover:hover:text-slate-200`:

```tsx
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 border active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 ${
                isSelected
                  ? "bg-accent text-accent-fg border-accent font-semibold shadow-sm shadow-accent/20"
                  : "bg-surface text-fg-muted border-line hover:text-fg hover:bg-surface-alt"
              }`}
```

- [ ] **Step 5: Remove the dead scrollbar classes**

Line 159 carries `scrollbar-none no-scrollbar`. Neither exists — no plugin provides them, so the intended hiding never happened. Replace with a real rule. In `app/globals.css`, append:

```css
/* Horizontal filter rails scroll but should not show a bar. */
.no-scrollbar {
  scrollbar-width: none;
  -ms-overflow-style: none;
}

.no-scrollbar::-webkit-scrollbar {
  display: none;
}
```

and in `category-filters.tsx` line 159 keep only `no-scrollbar`:

```tsx
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
```

- [ ] **Step 6: Migrate the remaining classes**

Apply the Token Reference table to the two select wrappers (lines 102, 117) and the results counter (line 178). Both selects move from `rounded-xl` container styling to `bg-surface border border-line rounded-xl px-3 py-1.5`, with the `<select>` itself `bg-transparent text-fg`. The `<option>` elements at lines 109-112 and 124-126 need explicit `bg-surface text-fg` because native option lists do not inherit from the parent in every browser. The counter becomes `text-fg-subtle` with its inner count `text-fg`.

- [ ] **Step 7: Verify**

Run: `node scripts/check-design.mjs 2>&1 | grep "components/category-filters" || echo "filters clean"`
Expected: `filters clean`.

- [ ] **Step 8: Visual check**

Run `npm run dev`. In both themes: type in the search box and confirm the placeholder is legible and distinct from typed text; hover every button in the toolbar and confirm no label vanishes; confirm the category rail scrolls horizontally without a visible scrollbar; open both dropdowns and confirm the options are readable.

- [ ] **Step 9: Commit**

```bash
git add components/category-filters.tsx app/globals.css
git commit -m "refactor(filters): migrate to tokens, repair codemod damage

Fixes four doubled variants, four hover:text-white on light fills, a
placeholder: variant the codemod split so it targeted input text, an
invalid py-0.2, and two scrollbar-hiding classes that no plugin provided.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 8: Dialogs

Five files, the same migration in each. They are one task because the changes are mechanical and a reviewer reads them in a single pass.

**Files:**
- Modify: `components/competition-detail-dialog.tsx`
- Modify: `components/scrape-dialog.tsx`
- Modify: `components/recommendation-dialog.tsx`
- Modify: `components/cron-info-dialog.tsx`
- Modify: `components/analytics-dialog.tsx`

**Interfaces:**
- Consumes: `getCategoryTheme`, `getCompetitionStatus` (Task 3), tokens (Task 1)
- Produces: nothing. All five prop interfaces are unchanged.

- [ ] **Step 1: Apply the shared dialog shell**

Each dialog has a backdrop, a panel, and a close button. Standardise all three, in every file:

```tsx
{/* backdrop */}
<div className="fixed inset-0 z-50 bg-[#0f172a]/60 backdrop-blur-sm" onClick={onClose} />

{/* panel */}
<div className="... rounded-2xl bg-surface border border-line shadow-2xl">

{/* close button */}
<button
  onClick={onClose}
  aria-label="Close dialog"
  className="p-2 rounded-xl bg-surface-alt hover:bg-line text-fg-muted hover:text-fg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
>
```

The backdrop keeps a fixed dark value for the same reason as the card scrim: a backdrop that goes white in light mode does not read as a backdrop.

This close-button change fixes the `hover:text-white` at `competition-detail-dialog.tsx:86`, `scrape-dialog.tsx:127`, `recommendation-dialog.tsx:115`, `cron-info-dialog.tsx:68`, and `analytics-dialog.tsx:76` — all five had it.

- [ ] **Step 2: Fix the remaining doubled variants**

Nine remain across four files. Each is a secondary button or link; give them the standard secondary treatment `bg-surface-alt hover:bg-line text-fg-muted hover:text-fg` plus the focus ring:

| File | Line | Element |
|---|---|---|
| `competition-detail-dialog.tsx` | 144 | calendar action button |
| `competition-detail-dialog.tsx` | 197 | footer button |
| `competition-detail-dialog.tsx` | 181 | source link (`hover:text-white`) — use `text-fg-subtle hover:text-accent-text` |
| `scrape-dialog.tsx` | 150 | example-URL button |
| `scrape-dialog.tsx` | 152 | its inner label — `group-hover:text-accent-text` |
| `scrape-dialog.tsx` | 235 | cancel button |
| `recommendation-dialog.tsx` | 150 | skill-tag button — `hover:bg-accent-soft hover:border-accent/25 hover:text-accent-text` |
| `recommendation-dialog.tsx` | 209 | result title — `group-hover:text-accent-text` |
| `recommendation-dialog.tsx` | 225 | result action button |
| `cron-info-dialog.tsx` | 93 | docs link — `text-accent-text hover:text-accent-text/80` |

- [ ] **Step 3: Migrate the remaining classes in all five files**

Apply the Token Reference table. Points that recur:

- Code blocks (`cron-info-dialog.tsx:100` and similar): `bg-surface-alt border border-line rounded-xl font-mono text-xs text-accent-text`.
- Section headings styled `text-xs font-mono font-semibold uppercase tracking-wider`: keep the treatment, change the color to `text-fg-muted`.
- `analytics-dialog.tsx` bar charts: track `bg-surface-alt`, fill `bg-accent`, labels `text-fg-muted`, counts `text-fg` in `font-mono`.
- Any `rounded-lg` on a control becomes `rounded-xl`; on a badge, `rounded-full`.
- Primary actions: `bg-accent hover:bg-accent/90 text-accent-fg`.

- [ ] **Step 4: Verify**

Run: `npm run lint:design`
Expected: `check-design: clean`. Every file is migrated by this point, so this is the first run that should pass. If violations remain, they name the file and line.

- [ ] **Step 5: Verify types and tests**

Run: `npx tsc --noEmit && npm run test`
Expected: no type errors, all tests pass.

- [ ] **Step 6: Visual check**

Run `npm run dev`. Open all five dialogs in both themes. Confirm: the backdrop dims rather than washes out, every close button stays visible on hover, the code block in the cron dialog is legible, and the analytics bars are distinguishable from their tracks.

- [ ] **Step 7: Commit**

```bash
git add components/competition-detail-dialog.tsx components/scrape-dialog.tsx components/recommendation-dialog.tsx components/cron-info-dialog.tsx components/analytics-dialog.tsx
git commit -m "refactor(dialogs): migrate to tokens, standardise the shell

All five close buttons hovered to white text on a light fill, and nine
secondary controls carried doubled variants that never compiled. Backdrop,
panel and close button are now identical across the five dialogs.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

### Task 9: Guide, cleanup, and final verification

**Files:**
- Create: `docs/DESIGN-GUIDE.md`
- Delete: `fix-hover.js`, `refactor-theme.js`

**Interfaces:**
- Consumes: everything above
- Produces: the deliverable guide

- [ ] **Step 1: Write `docs/DESIGN-GUIDE.md`**

```markdown
# Design Guide

How to style this application. Enforced by `npm run lint:design`.

## The golden rule

**Never write `dark:` for a colour.**

`app/globals.css` holds every colour value in the project, twice: once under
`:root` and once under `.dark`. Components reference tokens, and the variables
swap underneath. If you need a colour that differs between themes, add a token
to `globals.css` — do not add a variant to a component.

`dark:` is still allowed for non-colour utilities, such as `dark:hidden` on the
theme-toggle icons.

This rule exists because the alternative was tried. Two codemods at the repo
root once inserted `dark:` variants into every file mechanically; they produced
17 classes that did not compile and 11 buttons whose labels turned white on a
white background. Both scripts are deleted. The checker exists so the same fix
cannot be attempted a third time.

## Tokens

Ratios are measured against `surface`. All meet WCAG AA (4.5:1) in both themes.

### Neutrals

| Token | Use | Light | Dark |
|---|---|---|---|
| `canvas` | page background | `#f8fafc` | `#0b0f1a` |
| `surface` | card, navbar, dialog | `#ffffff` | `#131826` |
| `surface-alt` | inset boxes, skeletons, secondary buttons | `#f1f5f9` | `#1b2233` |
| `line` | every border, and secondary-button hover | `#e2e8f0` | `#232b3d` |
| `fg` | headings, primary text | `#0f172a` (17.9:1) | `#f1f5f9` (16.2:1) |
| `fg-muted` | body copy, icons | `#475569` (7.6:1) | `#a8b3c7` (8.4:1) |
| `fg-subtle` | meta, captions, placeholders | `#64748b` (4.8:1) | `#7d8aa0` (5.1:1) |

In light mode `surface` sits only 1.04:1 from `canvas`, so a card is separated
from the page by its `line` border, not by luminance. The border is structural.
Do not drop it.

### Accent

`accent` is a fill, `accent-text` is a text colour. They differ in dark mode
because a fill and a label need opposite lightness there.

| Token | Use | Light | Dark |
|---|---|---|---|
| `accent` | primary CTA fill | `#4f46e5` | `#4f46e5` |
| `accent-fg` | text on an `accent` fill | `#ffffff` (6.3:1) | `#ffffff` (6.3:1) |
| `accent-text` | accent-coloured text and icons | `#4f46e5` (6.3:1) | `#a5b4fc` (8.9:1) |
| `accent-soft` | tinted accent background | `#eef2ff` | `#1e1b4b` |

### Status

Used as `bg-{token}/15 text-{token} border-{token}/30`.

| Token | Meaning | Light | Dark |
|---|---|---|---|
| `ok` | active, connected, success | `#047857` (5.5:1) | `#34d399` (9.2:1) |
| `warn` | closing soon, bookmarked, prize | `#b45309` (5.0:1) | `#fbbf24` (10.6:1) |
| `danger` | critical deadline, destructive action | `#be123c` (6.3:1) | `#fb7185` (6.6:1) |

### Category

Used as `bg-{token}/10 text-{token} border-{token}/25`, produced by
`getCategoryTheme()` in `lib/competition-utils.ts`.

| Token | Category | Light | Dark |
|---|---|---|---|
| `cat-web` | Web Dev | `#0e7490` (5.4:1) | `#22d3ee` (9.8:1) |
| `cat-security` | Cyber Security | `#b91c1c` (6.5:1) | `#f87171` (6.4:1) |
| `cat-uiux` | UI/UX | `#be185d` (6.0:1) | `#f472b6` (6.7:1) |
| `cat-cp` | Competitive Programming | `#0f766e` (5.5:1) | `#2dd4bf` (9.5:1) |
| `cat-data` | Data Science | `#c2410c` (5.2:1) | `#fb923c` (7.8:1) |
| `cat-ai` | AI/ML | `#6d28d9` (7.1:1) | `#a78bfa` (6.5:1) |
| `cat-mobile` | Mobile Dev | `#0369a1` (5.9:1) | `#38bdf8` (8.3:1) |

Hackathon and unmatched categories fall back to `accent-text`.

`cat-cp` is teal rather than emerald and `cat-data` is orange rather than amber
so that no category hue collides with a status hue. A card shows both badges in
the same header row, and emerald for both "Competitive Programming" and "Active"
would read as one signal.

Adding a category means adding a token. Pick a hue not already in the two tables
above, verify it clears 4.5:1 against `#ffffff` and against `#131826`, and record
the measured ratio here.

## Fixed colours

Three surfaces stay fixed in both themes, each for a stated reason. They use
arbitrary hex values, which the checker does not flag. Do not add a fourth
without the same justification.

| Where | Value | Why |
|---|---|---|
| Logo gradient, `navbar.tsx` | `#6366f1` to `#06b6d4` | Brand mark, not themed UI |
| Card image scrim, `competition-card.tsx` | `#0f172a` gradient | Exists to keep badges legible over photography; inverting it defeats the purpose |
| Dialog backdrop, all dialogs | `#0f172a`/60 | A backdrop that goes white does not read as a backdrop |

## Radius

Three levels. `rounded-sm`, `rounded-md` and `rounded-lg` are banned.

| Class | Applies to |
|---|---|
| `rounded-xl` | buttons, inputs, selects, icon buttons, inset boxes |
| `rounded-2xl` | cards, dialog panels |
| `rounded-3xl` | hero panel, empty state |
| `rounded-full` | badges, pills, dots, category chips |

Arbitrary radius is permitted only for optical nesting inside a rounded parent.
The sole instance is `rounded-[10px]` at `navbar.tsx:54`: a `rounded-xl` (12px)
parent with `p-0.5` (2px) leaves 10px for the child.

## Typography

Geist and Geist Mono, loaded in `app/layout.tsx` via `next/font`. Use `font-mono`
for numbers, URLs, code and identifiers; `font-sans` everywhere else.

| Role | Class |
|---|---|
| Page heading | `text-2xl sm:text-3xl font-extrabold tracking-tight` |
| Section or brand heading | `text-xl font-bold tracking-tight` |
| Card title | `text-base font-bold` |
| Body | `text-sm` |
| Label, button, meta | `text-xs` |

No `text-[…px]`. Hierarchy comes from weight and colour, not from inventing sizes.

## Controls

Three padding sizes:

| Size | Class | Use |
|---|---|---|
| sm | `px-3 py-1.5` | pills, chips, inline actions |
| md | `px-4 py-2.5` | standard buttons |
| lg | `px-5 py-3` | the hero's primary CTA |

Square icon buttons: `p-2` or `p-2.5`.

Every interactive element carries all four states:

```tsx
className="... hover:bg-surface-alt active:scale-[0.98]
           disabled:opacity-50 disabled:cursor-not-allowed
           focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
```

`focus-visible` is not optional. Keyboard users have no other way to see where
they are.

Three button kinds:

```tsx
{/* primary */}
className="px-4 py-2.5 rounded-xl bg-accent hover:bg-accent/90 text-accent-fg text-xs font-semibold"

{/* secondary */}
className="px-4 py-2.5 rounded-xl bg-surface-alt hover:bg-line border border-line text-fg-muted hover:text-fg text-xs font-medium"

{/* accent-tinted */}
className="px-4 py-2.5 rounded-xl bg-accent-soft hover:bg-accent/15 border border-accent/25 text-accent-text text-xs font-semibold"
```

**Never `text-white`,** in any variant. Text on an accent fill is `text-accent-fg`.
Everything else is `text-fg`. `hover:text-white` over `bg-surface-alt` is the
exact bug that shipped eleven times.

## Icons

lucide-react only, already installed. Do not add a second icon library and do not
hand-roll SVG paths. Sizes: `w-3 h-3` inside badges, `w-3.5 h-3.5` inside small
buttons, `w-4 h-4` in standard buttons and the navbar, `w-5 h-5` and up for
feature or empty-state icons.

No emoji in UI strings. Status labels once read `🔥 Closing in 12h!`; they now
read `Closing in 12h` with a lucide `Clock` beside them.

## Banned patterns

`npm run lint:design` fails on each of these.

| Pattern | Why |
|---|---|
| `hover:hover:`, `group-hover:group-hover:` | Does not compile. Codemod damage. |
| `text-white` in any variant | Not a token; caused eleven invisible labels |
| `bg-slate-*`, `text-indigo-*`, and every other raw palette class | Colour must route through a token |
| `rounded-sm`, `rounded-md`, `rounded-lg` | Outside the three levels |
| `text-[…px]` | Arbitrary type scale |

## Adding a component

1. Compose from `canvas`, `surface`, `surface-alt`, `line`, `fg`, `fg-muted`, `fg-subtle`
2. One accent. Status colour only where it carries meaning
3. Pick a radius level; do not invent one
4. Give every interactive element all four states
5. Run `npm run lint:design`
6. Look at it in both themes before opening a PR
```

- [ ] **Step 2: Delete the codemods**

```bash
git rm --cached fix-hover.js refactor-theme.js 2>/dev/null || true
rm -f fix-hover.js refactor-theme.js
```

They are untracked, so `git rm --cached` will report nothing to remove; the `rm` is what matters. Leaving them at the repo root invites a third run against a codebase that no longer needs them.

- [ ] **Step 3: Full verification**

Run each and confirm before moving on:

```bash
npm run lint:design    # check-design: clean
npm run lint           # no errors
npm run test           # all suites pass
npm run build          # succeeds
```

- [ ] **Step 4: Manual verification in both themes**

Run `npm run dev`. Walk this list in light mode, then repeat every item in dark mode:

1. Toggle the theme. The whole page changes together — no section keeps the other theme's colours
2. Reload while in light mode. The page stays light, with no dark flash
3. Set the OS to the opposite theme and confirm the in-app toggle still wins
4. Category badges: each hue matches its category and is legible on the card
5. Status badges: `Closing in Xh` is legible and carries no emoji
6. Cards separate visibly from the page background via their border
7. Search placeholder is legible and clearly lighter than typed text
8. Hover every button in the navbar, toolbar, card footer, and all five dialogs. No label or icon disappears
9. Tab through the page. Every focused control shows a visible ring
10. Open all five dialogs. The backdrop dims the page rather than washing it out
11. Bookmark a competition. The active state is legible in both themes
12. The empty state, reached by searching for a string that matches nothing

Item 8 is the one that matters most: `hover:text-white` shipped eleven times and only shows up on hover.

- [ ] **Step 5: Confirm nothing raw survived**

```bash
grep -rn "dark:" app components | grep -v "dark:hidden\|dark:block"
```

Expected: no output. Every remaining `dark:` should be one of the two theme-toggle icon utilities.

- [ ] **Step 6: Commit**

```bash
git add docs/DESIGN-GUIDE.md
git rm --ignore-unmatch fix-hover.js refactor-theme.js
git commit -m "docs: add design guide, delete the theme codemods

Documents the token layer, the three fixed-colour exceptions, radius and
type scales, control states, and the banned patterns the checker enforces.
Removes the two regex codemods that caused the damage.

Co-Authored-By: Claude Opus 5 <noreply@anthropic.com>"
```

---

## Verification Summary

| Gate | Command | Passes from |
|---|---|---|
| Tokens compile | `npm run build` | Task 1 |
| Checker self-test | `npx vitest run __tests__/check-design.test.ts` | Task 2 |
| Unit tests | `npm run test` | Task 3 |
| Types | `npx tsc --noEmit` | Task 5 |
| Design rules | `npm run lint:design` | Task 8 |
| Both themes by hand | see Task 9 Step 4 | Task 9 |

The manual pass is the one that cannot be skipped. Every defect in the spec is a rendering defect, and only the first five gates are automatable.
