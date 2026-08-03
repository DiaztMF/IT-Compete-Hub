# Full-Width Minimalist Footer Specification

**Goal:** Redesign the footer in [app/page.tsx](file:///d:/Project/Web%20Project/Enuma/ItCompeteHub/IT-Compete-Hub/app/page.tsx) into a full-width (`w-full`) minimalist bar matching the Navbar's border and backdrop blur styling.

**Design Read:**
- **Page Kind:** IT Competition Aggregator & Discovery Platform.
- **Vibe:** Full-width minimalist tech footer mirroring the Navbar.
- **Design System:** Tailwind design tokens (`bg-surface`, `bg-surface-alt`, `border-line`, `text-fg`, `text-fg-subtle`, `text-accent-text`, `text-ok`).

---

## 1. Structure & Layout

### Outer Wrapper (Full-Width Header/Navbar Twin)
- `<footer className="w-full border-t border-line bg-surface/80 backdrop-blur-md py-4 mt-auto">`

### Inner Container
- `<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">`

---

## 2. Content & Elements

### Left Side: Brand & Copyright
- **Logo & Title:** `flex items-center gap-2`
  - `Trophy` icon (`w-4 h-4 text-accent-text`)
  - Title: `IT Compete`<span className="text-accent-text">Hub</span> (`font-bold text-fg text-sm`)
- **Copyright Label:** `<span className="text-fg-subtle">&bull;</span> <span className="text-fg-subtle">&copy; {new Date().getFullYear()} IT Compete Hub. All rights reserved.</span>`

### Right Side: System Status Capsule
- **Status Indicator:** `flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-alt border border-line text-xs`
  - Animated pulsing dot: `w-2 h-2 rounded-full bg-ok animate-pulse`
  - Label: `All Systems Operational` (`text-fg-muted font-medium`)
