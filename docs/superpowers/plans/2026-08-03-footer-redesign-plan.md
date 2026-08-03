# Footer Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign the footer in `app/page.tsx` into a clean, inset capsule card with brand mark, copyright, and system status indicator (without tech stack labels).

**Architecture:** Modify the `footer` JSX structure at the bottom of `app/page.tsx`. Use an inset capsule card (`max-w-7xl mx-auto px-4 my-8` + `bg-surface-alt/70 border border-line rounded-2xl p-5 sm:p-6 backdrop-blur-sm shadow-sm`).

**Tech Stack:** Next.js 15 (App Router), React 19, Tailwind CSS v4, lucide-react, Vitest.

## Global Constraints

- **Design tokens:** Use semantic tokens from `app/globals.css` (`bg-surface-alt`, `border-line`, `text-fg`, `text-fg-muted`, `text-fg-subtle`, `text-accent-text`, `text-ok`).
- **No raw palette colors:** Enforced by `npm run lint:design`.
- **Corner radius:** `rounded-2xl` for the footer capsule container, `rounded-full` for status dots.

---

### Task 1: Redesign Footer in `app/page.tsx`

**Files:**
- Modify: `app/page.tsx:478-495`

**Interfaces:**
- Consumes: JSX markup in `app/page.tsx`
- Produces: Redesigned footer section in `app/page.tsx`

- [ ] **Step 1: Replace footer markup in `app/page.tsx`**

Replace the existing `<footer>` element in `app/page.tsx` with:

```tsx
      {/* Footer */}
      <footer className="mt-auto max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full my-8">
        <div className="bg-surface-alt/70 border border-line rounded-2xl p-5 sm:p-6 backdrop-blur-sm shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 text-center sm:text-left">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-accent-text" />
              <span className="font-bold text-fg text-sm">
                IT Compete<span className="text-accent-text">Hub</span>
              </span>
            </div>
            <span className="hidden sm:inline text-fg-subtle">&bull;</span>
            <span className="text-fg-subtle">&copy; {new Date().getFullYear()} IT Compete Hub. All rights reserved.</span>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface border border-line text-xs">
            <span className="w-2 h-2 rounded-full bg-ok animate-pulse" />
            <span className="text-fg-muted font-medium">All Systems Operational</span>
          </div>
        </div>
      </footer>
```

- [ ] **Step 2: Commit Task 1**

```bash
git add app/page.tsx
git commit -m "refactor(footer): redesign footer into inset capsule card with live status indicator"
```

---

### Task 2: Verification and Quality Checks

**Files:**
- Modify/Verify: `app/page.tsx`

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
git commit -m "test(footer): verify redesigned footer passes design linter, tsc, tests, and build"
```
