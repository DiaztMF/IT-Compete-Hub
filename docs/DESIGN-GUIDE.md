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
