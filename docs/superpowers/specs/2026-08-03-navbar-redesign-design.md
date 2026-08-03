# Decluttered Navbar Specification

**Goal:** Streamline the header/navbar component ([components/navbar.tsx](file:///d:/Project/Web%20Project/Enuma/ItCompeteHub/IT-Compete-Hub/components/navbar.tsx)) into a clean, clutter-free header by removing low-priority metrics, dropping subtitles, and consolidating secondary tools into an overflow menu.

**Design Read:**
- **Page Kind:** IT Competition Aggregator & Discovery Platform.
- **Vibe:** Minimalist & decluttered tech header.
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

### Header Shell
- Sticky top header: `sticky top-0 z-40 border-b border-line bg-surface/80 backdrop-blur-md`
- Container: `max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between`

### Section A: Brand Identity (Left)
- **Logo Badge:** 36×36px `rounded-xl` with gradient border `bg-gradient-to-br from-[#6366f1] to-[#06b6d4] p-0.5 shadow-md shadow-accent/20`. Inner tile `w-full h-full bg-surface rounded-[10px]` with `Trophy` icon (`w-4 h-4 text-accent-text`).
- **Brand Title:** `IT Compete` + `<span className="text-accent-text">Hub</span>` (`text-lg font-bold tracking-tight text-fg font-sans`).
- *(Subtitle and status badges removed to maximize breathing room)*.

### Section B: Center Section
- Clean empty space (metrics removed from navbar).

### Section C: Streamlined Toolbar (Right)
- **AI Match Button:** `Sparkles` pulsing icon + `AI Match` badge in `bg-accent-soft hover:bg-accent/15 border border-accent/25 text-accent-text text-xs font-medium px-3 py-2 rounded-xl`.
- **Primary CTA (`+ Scrape URL`):** `px-4 py-2 rounded-xl bg-accent hover:bg-accent/90 text-accent-fg shadow-lg shadow-accent/20 text-xs font-semibold flex items-center gap-2 whitespace-nowrap`.
- **Theme Switcher:** `Sun` / `Moon` icon toggle button (`p-2 rounded-xl bg-surface-alt hover:bg-line border border-line text-fg-muted hover:text-fg`).
- **Tools Menu (`MoreHorizontal` Overflow Dropdown):**
  - Dropdown button: `p-2 rounded-xl bg-surface-alt hover:bg-line border border-line text-fg-muted hover:text-fg`
  - Dropdown menu panel: `absolute right-0 mt-2 w-48 bg-surface border border-line rounded-xl shadow-xl p-1 z-50` containing:
    1. **Stats & Analytics:** `BarChart3` icon + "Stats" label (triggers `onOpenAnalyticsModal`)
    2. **Refresh Data:** `RefreshCw` icon + "Refresh List" label (triggers `onRefresh`)
    3. **Cron API:** `Terminal` icon + "Cron API" label (triggers `onOpenCronModal`)

---

## 3. Interactive States & Accessibility

- **Dropdown Menu:** Uses React state (`isMenuOpen`) with outside click handler or toggle button click.
- **Active Scale:** All buttons include `active:scale-[0.98]` and `transition-colors duration-200`.
- **Focus Rings:** All interactive controls include `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50`.
