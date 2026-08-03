# Navbar Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign `components/navbar.tsx` into a Linear-style command-center header with clean responsiveness and refined design tokens.

**Architecture:** Refactor `components/navbar.tsx` to streamline desktop and mobile layouts. Remove the status tag pill next to the logo, enhance live metrics capsules, refine the grouped action toolbar, and enforce design tokens from `app/globals.css`.

**Tech Stack:** Next.js 15 (App Router), React 19, Tailwind CSS v4, next-themes, lucide-react, Vitest.

## Global Constraints

- **Design tokens:** Use semantic tokens from `app/globals.css` (`bg-surface`, `bg-surface-alt`, `border-line`, `text-fg`, `text-fg-muted`, `text-fg-subtle`, `text-accent-text`, `bg-accent`, `text-accent-fg`, `bg-accent-soft`, `text-ok`, `text-warn`).
- **No raw palette colors:** `bg-slate-*`, `text-indigo-*`, and `text-white` (outside `text-accent-fg`) are prohibited and enforced by `npm run lint:design`.
- **Corner radius:** `rounded-xl` for buttons/capsules, `rounded-full` for dots, `rounded-[10px]` for inner logo icon tile.
- **Control states:** Every interactive button must carry `active:scale-[0.98]`, `transition-colors duration-200`, and `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50`.
- **Preserve behavior & props:** `NavbarProps` interface and click handlers (`onOpenScrapeModal`, `onOpenCronModal`, `onOpenAnalyticsModal`, `onOpenRecommendationModal`, `onRefresh`) must remain intact.

---

### Task 1: Redesign Navbar Component Structure

**Files:**
- Modify: `components/navbar.tsx`

**Interfaces:**
- Consumes: `NavbarProps` interface (`totalCount`, `activeCount`, `totalPrizePoolSum`, `isDbConnected`, `onOpenScrapeModal`, `onOpenCronModal`, `onOpenAnalyticsModal`, `onOpenRecommendationModal`, `onRefresh`, `isSyncing`)
- Produces: Redesigned command-center `Navbar` component

- [ ] **Step 1: Update component markup in `components/navbar.tsx`**

Replace `components/navbar.tsx` with:

```tsx
"use client";

import React from "react";
import {
  Sparkles,
  Database,
  Plus,
  RefreshCw,
  Trophy,
  Terminal,
  BarChart3,
  Moon,
  Sun,
} from "lucide-react";
import { useTheme } from "next-themes";

interface NavbarProps {
  totalCount: number;
  activeCount: number;
  totalPrizePoolSum: string;
  isDbConnected: boolean;
  onOpenScrapeModal: () => void;
  onOpenCronModal: () => void;
  onOpenAnalyticsModal: () => void;
  onOpenRecommendationModal?: () => void;
  onRefresh: () => void;
  isSyncing: boolean;
}

export function Navbar({
  totalCount,
  activeCount,
  totalPrizePoolSum,
  isDbConnected,
  onOpenScrapeModal,
  onOpenCronModal,
  onOpenAnalyticsModal,
  onOpenRecommendationModal,
  onRefresh,
  isSyncing,
}: NavbarProps) {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">

          {/* Brand Logo & Title */}
          <div className="flex items-center gap-3">
            {/* brand gradient: fixed in both themes by design */}
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-[#6366f1] to-[#06b6d4] p-0.5 shadow-md shadow-accent/20">
              <div className="w-full h-full bg-surface rounded-[10px] flex items-center justify-center">
                <Trophy className="w-5 h-5 text-accent-text" />
              </div>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-fg font-sans">
                IT Compete<span className="text-accent-text">Hub</span>
              </h1>
              <p className="text-xs text-fg-muted">
                Automated IT Competition Aggregator & Gemini AI Parser
              </p>
            </div>
          </div>

          {/* Quick Metrics Capsules (Center) */}
          <div className="hidden lg:flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-surface-alt border border-line text-xs">
              <span className="w-2 h-2 rounded-full bg-ok animate-pulse" />
              <span className="text-fg-muted">Active Competitions:</span>
              <span className="font-semibold text-ok">{activeCount}</span>
              <span className="text-fg-subtle">/</span>
              <span className="text-fg-muted">{totalCount} total</span>
            </div>

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-surface-alt border border-line text-xs">
              <Database className="w-3.5 h-3.5 text-fg-muted" />
              <span className="text-fg-muted">Engine:</span>
              <span className="font-mono text-xs text-fg font-medium">
                {isDbConnected ? "Neon Postgres" : "Local Store"}
              </span>
            </div>
          </div>

          {/* Action Toolbar (Right) */}
          <div className="flex items-center gap-2">

            {/* Theme Toggle */}
            <button
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
              aria-label="Toggle colour theme"
              className="p-2.5 rounded-xl bg-surface-alt hover:bg-line border border-line text-fg-muted hover:text-fg transition-colors flex items-center justify-center cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <Sun className="w-4 h-4 hidden dark:block text-warn" />
              <Moon className="w-4 h-4 dark:hidden text-accent-text" />
            </button>

            {/* Analytics Button */}
            <button
              onClick={onOpenAnalyticsModal}
              title="View Aggregator Analytics"
              className="p-2.5 sm:px-3 sm:py-2.5 rounded-xl bg-surface-alt hover:bg-line border border-line text-fg-muted hover:text-fg transition-colors text-xs font-medium flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <BarChart3 className="w-4 h-4 text-accent-text" />
              <span className="hidden sm:inline font-medium">Stats</span>
            </button>

            {/* AI Recommender Button */}
            {onOpenRecommendationModal && (
              <button
                onClick={onOpenRecommendationModal}
                title="Get AI Competition Match Recommendations"
                className="px-3 py-2.5 rounded-xl bg-accent-soft hover:bg-accent/15 border border-accent/25 text-accent-text transition-colors text-xs font-medium flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
              >
                <Sparkles className="w-4 h-4 text-accent-text animate-pulse" />
                <span className="hidden sm:inline font-medium">AI Match</span>
              </button>
            )}

            {/* Refresh Button */}
            <button
              onClick={onRefresh}
              disabled={isSyncing}
              title="Refresh competitions list"
              className="p-2.5 rounded-xl bg-surface-alt hover:bg-line border border-line text-fg-muted hover:text-fg transition-colors text-xs flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer shadow-sm active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <RefreshCw className={`w-4 h-4 ${isSyncing ? "animate-spin text-accent-text" : ""}`} />
            </button>

            {/* Cron Modal Button */}
            <button
              onClick={onOpenCronModal}
              className="px-3 py-2.5 rounded-xl bg-surface-alt hover:bg-line border border-line text-fg-muted hover:text-fg transition-colors text-xs font-medium flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <Terminal className="w-3.5 h-3.5 text-fg-muted" />
              <span className="hidden sm:inline">Cron API</span>
            </button>

            {/* Primary CTA Scrape URL Button */}
            <button
              onClick={onOpenScrapeModal}
              className="px-4 py-2.5 rounded-xl bg-accent hover:bg-accent/90 text-accent-fg shadow-lg shadow-accent/20 transition-colors text-xs font-semibold flex items-center gap-2 whitespace-nowrap cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span className="hidden sm:inline">Scrape URL</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
}
```

- [ ] **Step 2: Commit Task 1**

```bash
git add components/navbar.tsx
git commit -m "refactor(navbar): redesign command bar layout and remove status badge tag"
```

---

### Task 2: Verification and Quality Checks

**Files:**
- Modify/Verify: `components/navbar.tsx`

- [ ] **Step 1: Run design enforcement checker**

Run: `npm run lint:design`
Expected: `check-design: clean`

- [ ] **Step 2: Run type check**

Run: `npx tsc --noEmit`
Expected: 0 errors

- [ ] **Step 3: Run unit tests**

Run: `npm run test`
Expected: 34 tests passed

- [ ] **Step 4: Run production build**

Run: `npm run build`
Expected: `Compiled successfully`

- [ ] **Step 5: Commit Task 2 verification**

```bash
git add .
git commit -m "test(navbar): verify redesigned navbar compiles cleanly and passes all test gates"
```
