# Decluttered Navbar Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign `components/navbar.tsx` into a decluttered, minimal header by removing subtitles, removing center metrics capsules, and consolidating secondary tools (`Stats`, `Refresh`, `Cron API`) into a sleek overflow dropdown menu (`MoreHorizontal`).

**Architecture:** Update `components/navbar.tsx` with a single-row flex layout. Implement a dropdown menu state (`isMenuOpen`) for overflow actions, keep `AI Match`, `+ Scrape URL`, and `Theme Toggle` as primary visible actions, and enforce all Tailwind v4 semantic tokens from `app/globals.css`.

**Tech Stack:** Next.js 15 (App Router), React 19, Tailwind CSS v4, next-themes, lucide-react, Vitest.

## Global Constraints

- **Design tokens:** Use semantic tokens from `app/globals.css` (`bg-surface`, `bg-surface-alt`, `border-line`, `text-fg`, `text-fg-muted`, `text-fg-subtle`, `text-accent-text`, `bg-accent`, `text-accent-fg`, `bg-accent-soft`, `text-ok`).
- **No raw palette colors:** `bg-slate-*`, `text-indigo-*`, and `text-white` (outside `text-accent-fg`) are prohibited and enforced by `npm run lint:design`.
- **Corner radius:** `rounded-xl` for buttons/capsules/dropdown, `rounded-full` for dots, `rounded-[10px]` for inner logo tile.
- **Control states:** Interactive buttons must carry `active:scale-[0.98]`, `transition-colors duration-200`, and `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50`.
- **Preserve behavior & props:** `NavbarProps` interface and click handlers (`onOpenScrapeModal`, `onOpenCronModal`, `onOpenAnalyticsModal`, `onOpenRecommendationModal`, `onRefresh`) must remain fully functional.

---

### Task 1: Refactor Navbar with Decluttered Layout & Tools Overflow Menu

**Files:**
- Modify: `components/navbar.tsx`

**Interfaces:**
- Consumes: `NavbarProps` interface (`totalCount`, `activeCount`, `totalPrizePoolSum`, `isDbConnected`, `onOpenScrapeModal`, `onOpenCronModal`, `onOpenAnalyticsModal`, `onOpenRecommendationModal`, `onRefresh`, `isSyncing`)
- Produces: Decluttered `Navbar` component with tools overflow menu

- [ ] **Step 1: Write implementation in `components/navbar.tsx`**

Replace `components/navbar.tsx` with:

```tsx
"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Sparkles,
  Plus,
  RefreshCw,
  Trophy,
  Terminal,
  BarChart3,
  Moon,
  Sun,
  MoreHorizontal,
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
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between">

        {/* Brand Logo & Name (Simplified) */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-9 h-9 rounded-xl bg-gradient-to-br from-[#6366f1] to-[#06b6d4] p-0.5 shadow-md shadow-accent/20">
            <div className="w-full h-full bg-surface rounded-[10px] flex items-center justify-center">
              <Trophy className="w-4 h-4 text-accent-text" />
            </div>
          </div>
          <h1 className="text-lg font-bold tracking-tight text-fg font-sans">
            IT Compete<span className="text-accent-text">Hub</span>
          </h1>
        </div>

        {/* Action Toolbar (Right) */}
        <div className="flex items-center gap-2">

          {/* AI Recommender Button */}
          {onOpenRecommendationModal && (
            <button
              onClick={onOpenRecommendationModal}
              title="Get AI Competition Match Recommendations"
              className="px-3 py-2 rounded-xl bg-accent-soft hover:bg-accent/15 border border-accent/25 text-accent-text transition-colors text-xs font-medium flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <Sparkles className="w-4 h-4 text-accent-text animate-pulse" />
              <span className="font-medium">AI Match</span>
            </button>
          )}

          {/* Primary CTA Scrape URL Button */}
          <button
            onClick={onOpenScrapeModal}
            className="px-4 py-2 rounded-xl bg-accent hover:bg-accent/90 text-accent-fg shadow-lg shadow-accent/20 transition-colors text-xs font-semibold flex items-center gap-2 whitespace-nowrap cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span className="hidden sm:inline">Scrape URL</span>
          </button>

          {/* Theme Toggle */}
          <button
            onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
            aria-label="Toggle colour theme"
            className="p-2 rounded-xl bg-surface-alt hover:bg-line border border-line text-fg-muted hover:text-fg transition-colors flex items-center justify-center cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            <Sun className="w-4 h-4 hidden dark:block text-warn" />
            <Moon className="w-4 h-4 dark:hidden text-accent-text" />
          </button>

          {/* Tools Overflow Menu */}
          <div className="relative" ref={menuRef}>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="More tools menu"
              title="More Options"
              className="p-2 rounded-xl bg-surface-alt hover:bg-line border border-line text-fg-muted hover:text-fg transition-colors flex items-center justify-center cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              <MoreHorizontal className="w-4 h-4" />
            </button>

            {isMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-surface border border-line rounded-xl shadow-xl p-1 z-50 animate-in fade-in zoom-in-95 duration-150">
                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    onOpenAnalyticsModal();
                  }}
                  className="w-full px-3 py-2 rounded-lg text-xs text-fg-muted hover:text-fg hover:bg-surface-alt flex items-center gap-2 transition-colors text-left cursor-pointer"
                >
                  <BarChart3 className="w-4 h-4 text-accent-text" />
                  <span>Stats & Analytics</span>
                </button>

                <button
                  onClick={() => {
                    onRefresh();
                  }}
                  disabled={isSyncing}
                  className="w-full px-3 py-2 rounded-lg text-xs text-fg-muted hover:text-fg hover:bg-surface-alt flex items-center gap-2 transition-colors text-left disabled:opacity-50 cursor-pointer"
                >
                  <RefreshCw className={`w-4 h-4 ${isSyncing ? "animate-spin text-accent-text" : ""}`} />
                  <span>Refresh Data</span>
                </button>

                <button
                  onClick={() => {
                    setIsMenuOpen(false);
                    onOpenCronModal();
                  }}
                  className="w-full px-3 py-2 rounded-lg text-xs text-fg-muted hover:text-fg hover:bg-surface-alt flex items-center gap-2 transition-colors text-left cursor-pointer"
                >
                  <Terminal className="w-4 h-4 text-fg-muted" />
                  <span>Cron API Endpoint</span>
                </button>
              </div>
            )}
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
git commit -m "refactor(navbar): declutter header layout and consolidate secondary tools into overflow menu"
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
git commit -m "test(navbar): verify decluttered navbar passes design linter, tsc, tests, and build"
```
