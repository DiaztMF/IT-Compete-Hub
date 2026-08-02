# Design System Consistency — Design Spec

**Date:** 2026-08-02
**Status:** Approved for planning
**Scope:** Semantic color token layer + repair of theme-system damage across `app/`, `components/`, `lib/`

---

## 1. Problem

The application was originally built dark-only. Light mode was added later by two regex codemods committed at the repo root (`refactor-theme.js`, `fix-hover.js`) that mechanically inserted `dark:` variants into every `.tsx` file. The result is two theme systems running against each other, plus a class of mechanical damage the codemods introduced.

### 1.1 Root cause

`app/globals.css` contains only `@import "tailwindcss";`. There is no `tailwind.config.*` and no `@custom-variant dark` declaration.

**In Tailwind v4, the `dark:` variant defaults to `prefers-color-scheme`, not the `.dark` class.** Meanwhile `next-themes` is configured with `attribute="class"` (`app/layout.tsx:15`), so it toggles a `.dark` class on `<html>` that nothing responds to except two `::-webkit-scrollbar` rules in `globals.css:57,65`.

Consequence: the theme toggle in the navbar is effectively decorative. Roughly 200 `dark:` utilities follow the OS setting. The only thing the toggle changes is the inline ternary at `app/page.tsx:327`, which swaps the page wrapper background while every component below it stays on the OS setting. On an OS set to dark, clicking "light mode" produces a light wrapper containing dark components.

### 1.2 Inventory of defects

| # | Defect | Locations |
|---|---|---|
| 1 | `dark:` bound to `prefers-color-scheme`, not `.dark`; toggle non-functional | `app/globals.css` (missing `@custom-variant`) |
| 2 | Dark-only Tailwind strings returned from the logic layer, never touched by the codemod | `lib/competition-utils.ts:23-170` — 8 category themes (4 strings each), 5 status badge classes |
| 3 | Doubled variants `dark:hover:hover:` / `dark:group-hover:group-hover:` — invalid, silently do not compile | 18 occurrences across 7 files |
| 4 | `hover:text-white` with no dark pair, over light surfaces (`bg-slate-100`, `bg-white/80`) — white text on near-white background | 11 occurrences across 7 files |
| 5 | `hover:bg-indigo-900` on a light `bg-indigo-50` button; hover flips to dark fill while text stays `indigo-700` | `app/page.tsx:378` |
| 6 | `placeholder:text-slate-500 dark:text-slate-500` — codemod split the variant, so the dark rule targets input text, not the placeholder | `components/category-filters.tsx:66` |
| 7 | Dead CSS: `.glass-card`, `.glass-card-hover`, `.bg-ambient-glow`, `.animate-pulse-glow` defined with hardcoded dark values, referenced nowhere | `app/globals.css:9-46` |
| 8 | Dead classes `scrollbar-none no-scrollbar` — no plugin provides them | `components/category-filters.tsx:159` |
| 9 | No font loaded. `font-sans` and `font-mono` used 20+ times, no `next/font` anywhere; falls back to system defaults | `app/layout.tsx` |
| 10 | Radius sprawl: `rounded-xl` (61), `rounded-lg` (14), `rounded-2xl` (13), `rounded-full` (9), `rounded-md` (3), `rounded-3xl` (3) — six scales with no rule | across `components/` |
| 11 | Type scale collapse: `text-xs` used 87 times for buttons, body, labels and meta alike; plus arbitrary `text-[11px]` (12) and `text-[10px]` (2) | across `components/` |
| 12 | Control padding sprawl: 17 distinct `px-* py-*` combinations, including `py-0.2` which is not a Tailwind step and emits nothing | `components/category-filters.tsx:94` and others |
| 13 | Duplicated theme plumbing: `layout.tsx` sets body colors, `page.tsx` sets them again via a `isDarkMode` ternary and drills 2 theme props into `Navbar`. `theme` is `undefined` on first render | `app/layout.tsx:14`, `app/page.tsx:44-75,327` |
| 14 | Emoji (`🔥`, `⏳`) embedded in status labels, mixed with lucide icons in the same badge | `lib/competition-utils.ts:143,154` |

---

## 2. Decisions

Settled during brainstorming:

- **Light and dark are both first-class.** Both modes must be correct and pass WCAG AA. The toggle must work.
- **Approach: semantic token layer** (`@theme inline` + `.dark` variable override), not spot-fixes and not a component-library adoption. Rationale: spot-fixes leave every color written twice in every component, which is the condition that made the codemods seem necessary in the first place. Removing the need for `dark:` in components removes the class of error.
- **Visual language is preserved, not redesigned.** Indigo accent and slate neutrals stay. Layout, copy, information architecture, and component structure are unchanged.

### 2.1 Explicitly out of scope

- Redesigning the hero section, card composition, or page layout
- Changing copy, routes, or the `CATEGORIES` list
- Replacing lucide with another icon library
- Visual regression testing (needs Playwright plus baseline images; disproportionate to a token-layer change)
- Stylelint or a custom ESLint plugin (one grep script covers the rules with no new dependency)

---

## 3. Token layer

**Principle: tokens only for what changes at runtime.** Color changes between light and dark, so color is tokenized. Radius, type scale, and control padding never change per theme; those are conventions documented over Tailwind's built-in scale, which keeps `globals.css` small.

### 3.1 Structure

```css
@import "tailwindcss";

/* Bind the dark: variant to the .dark class next-themes sets on <html>. */
@custom-variant dark (&:where(.dark, .dark *));

@theme inline {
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

:root { /* light values */ }
.dark { /* dark values */ }
```

`@theme inline` is required: it makes the generated utilities emit `var(--t-*)` rather than the resolved value, which is what lets `.dark` swap them. Tailwind v4 applies opacity modifiers (`bg-cat-security/10`) to `var()` colors via `color-mix()`, so the badge pattern works on tokens.

### 3.2 Values

21 tokens. Ratios below are computed against `surface`, the background these tokens are normally read on. All meet WCAG AA for body text (4.5:1) in both modes.

**Neutrals**

| Token | Role | Light | Dark |
|---|---|---|---|
| `canvas` | page background | `#f8fafc` | `#0b0f1a` |
| `surface` | card, navbar, dialog | `#ffffff` | `#131826` |
| `surface-alt` | metric boxes, skeletons, inset panels | `#f1f5f9` | `#1b2233` |
| `line` | every border | `#e2e8f0` | `#232b3d` |
| `fg` | headings, primary text | `#0f172a` (17.9:1) | `#f1f5f9` (16.2:1) |
| `fg-muted` | body copy | `#475569` (7.6:1) | `#a8b3c7` (8.4:1) |
| `fg-subtle` | meta, captions, placeholders | `#64748b` (4.8:1) | `#7d8aa0` (5.1:1) |

Neither mode uses pure `#000000` or `#ffffff` as a page background.

`surface` against `canvas` is only 1.04:1 in light mode, so a white card on the light canvas is nearly indistinguishable by luminance alone. Card separation in light mode comes from the `line` border, which is therefore not decorative and must not be dropped. Dark mode has the same property (1.1:1) for the same reason.

**Accent**

Accent carries two roles that need different lightness in dark mode: a solid button fill, and accent-colored text or icons. They are separate tokens.

| Token | Role | Light | Dark |
|---|---|---|---|
| `accent` | solid fill (primary CTA) | `#4f46e5` | `#4f46e5` |
| `accent-fg` | text on `accent` fill | `#ffffff` (6.3:1 on `accent`) | `#ffffff` (6.3:1 on `accent`) |
| `accent-text` | accent-colored text and icons | `#4f46e5` (6.3:1) | `#a5b4fc` (8.9:1) |
| `accent-soft` | tinted accent background | `#eef2ff` | `#1e1b4b` |

`accent` and `accent-fg` hold the same value in both modes: indigo-600 with white text reads correctly on either canvas, so the primary CTA stays visually identical across themes.

**Status**

Used as `bg-{token}/12 text-{token} border-{token}/30`. One token per status; the opacity modifier produces the tint in both modes.

| Token | Light | Dark |
|---|---|---|
| `ok` | `#047857` (5.5:1) | `#34d399` (9.2:1) |
| `warn` | `#b45309` (5.0:1) | `#fbbf24` (10.6:1) |
| `danger` | `#be123c` (6.3:1) | `#fb7185` (6.6:1) |

**Category**

Same badge pattern. Light values are 700-weight (readable on white), dark values are 400-weight (readable on dark surface). Hackathon and unknown categories fall back to `accent-text`.

| Token | Category match | Light | Dark |
|---|---|---|---|
| `cat-web` | web, frontend, backend, fullstack | `#0e7490` (5.4:1) | `#22d3ee` (9.8:1) |
| `cat-security` | cyber, security, ctf | `#b91c1c` (6.5:1) | `#f87171` (6.4:1) |
| `cat-uiux` | ui, ux, design, figma | `#be185d` (6.0:1) | `#f472b6` (6.7:1) |
| `cat-cp` | competitive, programming, algo, icpc, codeforces | `#0f766e` (5.5:1) | `#2dd4bf` (9.5:1) |
| `cat-data` | data, analytics, kaggle | `#c2410c` (5.2:1) | `#fb923c` (7.8:1) |
| `cat-ai` | ai, ml, intelligence, gpt | `#6d28d9` (7.1:1) | `#a78bfa` (6.5:1) |
| `cat-mobile` | mobile, android, ios, flutter | `#0369a1` (5.9:1) | `#38bdf8` (8.3:1) |

Category matching rules in `getCategoryTheme()` are unchanged; only the returned strings change.

`cat-cp` uses teal rather than emerald and `cat-data` uses orange rather than amber, so that no category hue collides with a status hue. A card shows its category badge and its status badge side by side in the same header row; emerald for both "Competitive Programming" and "Active" would make the two read as one signal. The seven category hues and the three status hues are mutually distinguishable.

### 3.3 Conventions (not tokens)

**Radius** — three levels, plus `rounded-full` for badges, pills, and dots only.

| Level | Class | Applies to |
|---|---|---|
| control | `rounded-xl` | buttons, inputs, selects, icon buttons |
| card | `rounded-2xl` | cards, dialog panels, metric boxes |
| panel | `rounded-3xl` | hero banner, empty state |

`rounded-lg` and `rounded-md` are removed.

One arbitrary radius is kept: `rounded-[10px]` at `components/navbar.tsx:54`. It is the inner square of the logo badge, nested inside a `rounded-xl` (12px) parent with `p-0.5` (2px) padding, so 10px is the correct inner radius. Arbitrary radius is permitted only for this kind of optical nesting, never as a standalone choice.

**Typography** — roles map onto Tailwind's built-in scale. No arbitrary values.

| Role | Class |
|---|---|
| page heading | `text-2xl sm:text-3xl font-bold tracking-tight` |
| section / brand heading | `text-xl font-bold tracking-tight` |
| card title | `text-base font-bold` |
| body | `text-sm` |
| label, button text, meta | `text-xs` |

`text-[11px]` and `text-[10px]` round to `text-xs`.

**Control padding** — three sizes replacing the current 17 combinations.

| Size | Class | Applies to |
|---|---|---|
| sm | `px-3 py-1.5` | pills, filter chips, inline actions |
| md | `px-4 py-2.5` | standard buttons |
| lg | `px-5 py-3` | primary CTA in the hero |

Square icon buttons use `p-2` (sm) or `p-2.5` (md).

---

## 4. Migration

14 files change, 2 are deleted.

| File | Change |
|---|---|
| `app/globals.css` | Rewrite: `@custom-variant dark`, `@theme inline`, `:root` / `.dark` value sets. Delete `.glass-card`, `.glass-card-hover`, `.bg-ambient-glow`, `.animate-pulse-glow`. Scrollbar rules use `surface-alt` and `line` tokens instead of hardcoded hex |
| `app/layout.tsx` | Load Geist and Geist Mono via `next/font/google` (no new dependency) and wire them to `--font-sans` / `--font-mono`. Body becomes `bg-canvas text-fg` |
| `app/page.tsx` | Remove `useTheme`, `isDarkMode`, the wrapper ternary at line 327, and the two theme props passed to `Navbar`. Migrate ~60 `dark:` pairs to tokens. Fix `hover:bg-indigo-900` (line 378) and two `dark:hover:hover:` (lines 386, 394) |
| `components/navbar.tsx` | Own the theme toggle via `useTheme()` directly; drop `isDarkMode` and `onToggleTheme` from `NavbarProps`. Migrate to tokens |
| `components/competition-card.tsx` | Tokens; fix `dark:group-hover:group-hover:` (147) and `hover:text-white` (115) |
| `components/category-filters.tsx` | Tokens; fix 4 doubled variants (88, 137, 146, 169), 4 `hover:text-white` (71, 88, 137, 146), the `placeholder:` split (66), `py-0.2` (94), and the dead `scrollbar-none no-scrollbar` (159) |
| `components/competition-detail-dialog.tsx` | Tokens; 3 doubled variants (86, 144, 197), 2 `hover:text-white` (86, 181) |
| `components/scrape-dialog.tsx` | Tokens; 2 doubled variants (150, 152), 1 `hover:text-white` (127) |
| `components/recommendation-dialog.tsx` | Tokens; 3 doubled variants (150, 209, 225), 1 `hover:text-white` (115) |
| `components/cron-info-dialog.tsx` | Tokens; 1 doubled variant (93), 1 `hover:text-white` (68) |
| `components/analytics-dialog.tsx` | Tokens; 1 `hover:text-white` (76) |
| `lib/competition-utils.ts` | `getCategoryTheme()` and `getCompetitionStatus()` return token strings. Remove `🔥` and `⏳` from status labels |
| `__tests__/competition-utils.test.ts` | Update the 4 assertions at lines 65, 70, 75, 80 that pin the old class strings. Status assertions use `toContain("Closing in")` and `toContain("3 days left")`, which still pass after emoji removal |
| `components/theme-provider.tsx` | Unchanged; the wrapper is already correct |
| `fix-hover.js`, `refactor-theme.js` | **Deleted.** These are the tools that caused the damage; leaving them at the repo root invites a third run |

### 4.1 Theme toggle rendering

The toggle renders both icons and hides one with CSS (`dark:hidden` on the sun, `hidden dark:block` on the moon) rather than gating on a `mounted` state flag.

`next-themes` returns `theme === undefined` during server render, so the common `mounted` pattern renders nothing on the first paint and then pops the icon in. The CSS approach has no hydration mismatch and needs no state, because after `@custom-variant dark` is in place the `.dark` class is the single source of truth for which icon is visible.

### 4.2 Interaction states

Every interactive element gets the full set, which the current code applies inconsistently:

- `hover:` — shift the background to `surface-alt` or the text to `accent-text`. Never `hover:text-white`; that is the pattern behind defect 4
- `active:` — `active:scale-[0.98]`
- `disabled:` — `disabled:opacity-50 disabled:cursor-not-allowed`
- `focus-visible:` — `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50`

Focus rings are currently missing on most controls; this is an accessibility fix, not a style preference.

---

## 5. Deliverable: `docs/DESIGN-GUIDE.md`

The guide requested by the task. Prescriptive and short, aimed at whoever adds the next component.

1. **Tokens** — the table from Section 3.2: name, role, light value, dark value, contrast ratio
2. **The golden rule** — never write `dark:` for a color. A color that must differ per mode is a new token in `globals.css`, not a variant in a component
3. **Category and status colors** — category-to-token map, and why values differ per mode (contrast, not taste)
4. **Radius** — the three levels and when `rounded-full` applies
5. **Typography** — role-to-class map; no arbitrary values
6. **Controls** — the three padding sizes, the required interaction states, the button contrast rule
7. **Icons** — one family (lucide, already installed), uniform `strokeWidth`, no emoji
8. **Banned patterns** — the list from Section 6, each with the defect it caused

---

## 6. Enforcement: `scripts/check-design.mjs`

A Node script wired to `"lint:design"` in `package.json`. It scans `app/` and `components/` and exits 1 on any match, printing file and line.

| Pattern | Reason |
|---|---|
| `hover:hover:`, `group-hover:group-hover:`, `focus:focus:`, `active:active:` | Codemod damage; the class does not compile |
| `text-white` in any variant (`hover:`, `group-hover:`, bare) | White is not a token. Text on an accent fill uses `text-accent-fg`; everything else uses `text-fg`. Banned outright rather than conditionally, so the rule needs no per-element context to evaluate |
| `bg-slate-*`, `text-slate-*`, `border-slate-*`, `bg-indigo-*`, `text-indigo-*`, and the other raw palette families | Colors must go through tokens |
| `rounded-lg`, `rounded-md`, bare `rounded-` | Outside the three radius levels |
| `text-[…px]` | Arbitrary type scale |

This is what makes the guide real. Without it, `DESIGN-GUIDE.md` is a document that goes stale and nothing prevents a third codemod. With it, the rule fails in CI rather than in review.

The script is deliberately a single grep-style pass with no new dependency. It reports every violation in one run rather than stopping at the first.

---

## 7. Verification

Done means all of the following, in order:

1. `npm run lint:design` — clean
2. `npm run lint` — clean
3. `npm run test` — green, including the updated `competition-utils` assertions
4. `npm run build` — succeeds
5. Manual check in the running app: toggle the theme and confirm both modes render correctly, with specific attention to the surfaces the codemods broke — category badges on cards, status badges, the search input placeholder, the filter pills, the export buttons, and every dialog close button
6. Toggle the OS theme independently of the in-app toggle and confirm the in-app toggle still wins

Step 5 is the one that matters most: every defect in Section 1.2 is a rendering defect, and only steps 1 to 4 are automatable.
