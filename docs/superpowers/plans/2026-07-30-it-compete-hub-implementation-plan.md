# IT Compete Hub — Implementation & Feature Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement tasks in this plan step-by-step.

**Goal:** Expand IT Compete Hub features with AI-assisted competition recommendations, notification alerts for closing deadlines, and enhanced analytics visualizer.

---

## Task List

### Task 1: Add Deadline Countdown Alerts & Notification Banner

**Files:**
- Modify: `components/competition-card.tsx`
- Modify: `lib/competition-utils.ts`

- [ ] **Step 1: Update `getCompetitionStatus` utility to compute exact days & hours remaining**
- [ ] **Step 2: Render animated countdown badge on `CompetitionCard` for items closing in < 3 days**
- [ ] **Step 3: Run static type check**: `npx tsc --noEmit`
- [ ] **Step 4: Commit checkpoint**: `git commit -m "feat(ui): add visual countdown badge on closing competition cards"`

---

### Task 2: AI Competition Match Recommender Endpoint

**Files:**
- Create: `app/api/gemini/recommend/route.ts`
- Create: `components/recommendation-dialog.tsx`
- Modify: `components/navbar.tsx`

- [ ] **Step 1: Write API handler to accept user skill profile and return top 3 recommended competitions**
- [ ] **Step 2: Create dialog for inputting user skills (e.g. "React, Python, CTF") and presenting AI match reasons**
- [ ] **Step 3: Verify TypeScript compilation**: `npx tsc --noEmit`
- [ ] **Step 4: Commit checkpoint**: `git commit -m "feat(ai): add personalized competition recommendation dialog"`
