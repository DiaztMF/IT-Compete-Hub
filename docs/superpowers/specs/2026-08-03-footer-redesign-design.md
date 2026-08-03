# Minimalist Footer Design Specification

**Goal:** Redesign the footer in [app/page.tsx](file:///d:/Project/Web%20Project/Enuma/ItCompeteHub/IT-Compete-Hub/app/page.tsx) into a sleek, inset capsule card without tech stack labels.

**Design Read:**
- **Page Kind:** IT Competition Aggregator & Discovery Platform.
- **Vibe:** Clean, minimalist tech footer.
- **Design System:** Tailwind design tokens (`bg-surface-alt`, `border-line`, `text-fg`, `text-fg-muted`, `text-fg-subtle`, `text-accent-text`, `text-ok`).

---

## 1. Structure & Layout

### Wrapper
- `footer` tag at the bottom of the page wrapper: `<footer className="mt-auto max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full my-8">`

### Inner Card Surface
- Capsule card styling: `bg-surface-alt/70 border border-line rounded-2xl p-5 sm:p-6 backdrop-blur-sm shadow-sm`
- Flex alignment: `flex flex-col sm:flex-row items-center justify-between gap-4 text-xs`

---

## 2. Content & Elements

### Left Side: Brand & Copyright
- **Logo & Title:** `flex items-center gap-2`
  - `Trophy` icon (`w-4 h-4 text-accent-text`)
  - Title: `IT Compete`<span className="text-accent-text">Hub</span> (`font-bold text-fg text-sm`)
- **Copyright Label:** `text-fg-subtle` reading `© {new Date().getFullYear()} IT Compete Hub. All rights reserved.`

### Right Side: Status Indicator & Links
- **Status Capsule:** `flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface border border-line text-xs`
  - Animated pulsing dot: `w-2 h-2 rounded-full bg-ok animate-pulse`
  - Label: `All Systems Operational` (`text-fg-muted font-medium`)
