# Navbar Redesign Specification

**Goal:** Redesign the header/navbar component (`components/navbar.tsx`) to adopt a Linear-style command-center aesthetic with high visual polish, clean responsive layout, and refined design tokens.

**Design Read:**
- **Page Kind:** IT Competition Aggregator & Discovery Platform.
- **Vibe:** Linear / Command-Center tech aesthetic.
- **Design System:** Tailwind design tokens (`bg-surface`, `bg-surface-alt`, `border-line`, `text-fg`, `text-accent-text`, `bg-accent`, `text-accent-fg`).

---

## 1. Component Architecture & Props

### File
- [components/navbar.tsx](file:///d:/Project/Web%20Project/Enuma/ItCompeteHub/IT-Compete-Hub/components/navbar.tsx)

### Props Interface (`NavbarProps`)
- `totalCount: number` — total competitions count
- `activeCount: number` — active competitions count
- `totalPrizePoolSum: string` — formatted prize pool sum
- `isDbConnected: boolean` — database connection status flag
- `onOpenScrapeModal: () => void` — opens scrape dialog
- `onOpenCronModal: () => void` — opens cron API dialog
- `onOpenAnalyticsModal: () => void` — opens analytics dialog
- `onOpenRecommendationModal?: () => void` — opens AI match recommendation dialog
- `onRefresh: () => void` — triggers competition list reload
- `isSyncing: boolean` — loading state for list refresh

---

## 2. Visual Layout & Structure

### Header Wrapper
- Sticky top header: `sticky top-0 z-40 border-b border-line bg-surface/80 backdrop-blur-md`
- Container: `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3`
- Row Alignment: `flex flex-col md:flex-row md:items-center md:justify-between gap-4`

### Section A: Brand & Logo (Left)
- **Logo Badge:** 40×40px `rounded-xl` with gradient border `bg-gradient-to-br from-[#6366f1] to-[#06b6d4] p-0.5 shadow-md shadow-accent/20`. Inner block `w-full h-full bg-surface rounded-[10px]` with `Trophy` icon (`w-5 h-5 text-accent-text`).
- **Brand Name:** `IT Compete` + `<span className="text-accent-text">Hub</span>` (`text-xl font-bold tracking-tight text-fg font-sans`).
- **Subtitle:** `Automated IT Competition Aggregator & Gemini AI Parser` (`text-xs text-fg-muted`).
- *(Status badge removed)*.

### Section B: Live Command Capsules (Center - `lg:flex`)
- **Active Contests Capsule:** `flex items-center gap-2 px-3 py-1.5 rounded-xl bg-surface-alt border border-line text-xs`
  - Green pulsing dot: `w-2 h-2 rounded-full bg-ok animate-pulse`
  - Label: `Active Competitions: <font-semibold text-ok>{activeCount}</font-semibold> / {totalCount} total`
- **Database Engine Capsule:** `flex items-center gap-2 px-3 py-1.5 rounded-xl bg-surface-alt border border-line text-xs`
  - `Database` icon (`w-3.5 h-3.5 text-fg-muted`)
  - Label: `Engine: {isDbConnected ? "Neon Postgres" : "Local Store"}`

### Section C: Action Toolbar (Right)
- **Theme Switcher:** `Sun` / `Moon` icons toggle via `next-themes` (`useTheme()`), `p-2.5 rounded-xl bg-surface-alt hover:bg-line border border-line text-fg-muted hover:text-fg`.
- **Analytics Button:** `BarChart3` icon + `Stats` text, `p-2.5 rounded-xl bg-surface-alt hover:bg-line border border-line text-fg-muted hover:text-fg text-xs font-medium`.
- **AI Match Button:** `Sparkles` pulsing icon + `AI Match` text, `px-3 py-2.5 rounded-xl bg-accent-soft hover:bg-accent/15 border border-accent/25 text-accent-text text-xs font-medium`.
- **Refresh Sync Button:** `RefreshCw` icon with spin animation when `isSyncing`, `p-2.5 rounded-xl bg-surface-alt hover:bg-line border border-line text-fg-muted hover:text-fg text-xs`.
- **Cron API Button:** `Terminal` icon + `Cron API` text, `px-3 py-2.5 rounded-xl bg-surface-alt hover:bg-line border border-line text-fg-muted hover:text-fg text-xs font-medium`.
- **Primary CTA (`+ Scrape URL`):** `px-4 py-2.5 rounded-xl bg-accent hover:bg-accent/90 text-accent-fg shadow-lg shadow-accent/20 text-xs font-semibold flex items-center gap-2 whitespace-nowrap`.

---

## 3. Interactive States & Accessibility

- **Active Scale:** Every interactive button includes `active:scale-[0.98]` and `transition-colors duration-200`.
- **Focus Rings:** All buttons include `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50`.
- **Disabled State:** Refresh button includes `disabled:opacity-50 disabled:cursor-not-allowed`.
