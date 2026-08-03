# Competition Sources Expansion & Validation Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Expand competition seeds in `lib/competitions-store.ts` to 20 top Indonesian and global IT competitions, and add automated data validation logic in `lib/competition-utils.ts`.

**Architecture:** Add `validateCompetitionRecord` validator function in `lib/competition-utils.ts` to check URL validity, title/organizer presence, and date integrity. Expand `INITIAL_SEED_COMPETITIONS` in `lib/competitions-store.ts` to include 20 realistic IT competitions.

**Tech Stack:** Next.js 15, TypeScript, Drizzle ORM / Postgres, Vitest.

## Global Constraints

- **Validator Requirements:** `validateCompetitionRecord` must check URL scheme (`http://` or `https://`), minimum title length (3 chars), non-empty organizer, and valid deadline date.
- **Seeds Requirements:** 20 seed competitions in `lib/competitions-store.ts` with valid dates, source URLs, categories, and descriptions.
- **Verification:** All tests must pass cleanly (`npm run test`, `npm run lint:design`, `npx tsc --noEmit`).

---

### Task 1: Add Competition Validator Function in `lib/competition-utils.ts`

**Files:**
- Modify: `lib/competition-utils.ts`
- Modify: `__tests__/competition-utils.test.ts`

**Interfaces:**
- Produces: `validateCompetitionRecord(comp: Partial<Competition>): { isValid: boolean; reason?: string }`

- [ ] **Step 1: Write failing test for `validateCompetitionRecord`**

Add to `__tests__/competition-utils.test.ts`:

```ts
import { validateCompetitionRecord } from "../lib/competition-utils";

describe("validateCompetitionRecord", () => {
  it("approves a valid competition object", () => {
    const res = validateCompetitionRecord({
      title: "COMPFEST 18",
      organizer: "Fasilkom UI",
      category: "Web Dev",
      sourceUrl: "https://compfest.id",
      registrationDeadline: new Date("2026-12-31"),
    });
    expect(res.isValid).toBe(true);
  });

  it("rejects competitions with invalid URLs", () => {
    const res = validateCompetitionRecord({
      title: "Broken Contest",
      organizer: "Unknown",
      category: "AI/ML",
      sourceUrl: "invalid-url-string",
    });
    expect(res.isValid).toBe(false);
    expect(res.reason).toContain("URL");
  });

  it("rejects competitions with empty or missing titles", () => {
    const res = validateCompetitionRecord({
      title: "  ",
      organizer: "Org",
      sourceUrl: "https://example.com",
    });
    expect(res.isValid).toBe(false);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npm run test`
Expected: FAIL with "validateCompetitionRecord is not defined"

- [ ] **Step 3: Implement `validateCompetitionRecord` in `lib/competition-utils.ts`**

Add to `lib/competition-utils.ts`:

```ts
export function validateCompetitionRecord(comp: Partial<Competition>): { isValid: boolean; reason?: string } {
  if (!comp.title || typeof comp.title !== "string" || comp.title.trim().length < 3) {
    return { isValid: false, reason: "Title must be at least 3 characters long" };
  }

  if (!comp.organizer || typeof comp.organizer !== "string" || comp.organizer.trim().length === 0) {
    return { isValid: false, reason: "Organizer is required" };
  }

  if (comp.sourceUrl) {
    const url = comp.sourceUrl.trim();
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      return { isValid: false, reason: "Source URL must start with http:// or https://" };
    }
  }

  return { isValid: true };
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npm run test`
Expected: PASS

- [ ] **Step 5: Commit Task 1**

```bash
git add lib/competition-utils.ts __tests__/competition-utils.test.ts
git commit -m "feat(validation): add validateCompetitionRecord helper and unit tests"
```

---

### Task 2: Expand Competition Seeds in `lib/competitions-store.ts`

**Files:**
- Modify: `lib/competitions-store.ts`

- [ ] **Step 1: Expand `INITIAL_SEED_COMPETITIONS` to 20 realistic IT competitions**

Update `INITIAL_SEED_COMPETITIONS` in `lib/competitions-store.ts` to include 20 competitions:
- COMPFEST 18 (UI)
- Find IT! 2026 (UGM)
- Arkavidia 12 (ITB)
- GEMASTIK 2026
- Anforcom 2026 (Undip)
- Microsoft Imagine Cup 2026
- Google Summer of Code 2026
- Meta Hacker Cup 2026
- CodeChef SnackDown 2026
- Kaggle Grandmaster League 2026
- Devpost Global AI 2026
- CyberSec CTF 2026
- Next.js Vercel Sprint 2026
- Figma UI/UX Fintech Arena 2026
- Codeforces APAC Masters 2026
- Kaggle Climate Modeling 2026
- Flutter & Mobile Cup 2026
- Unstop Tech Gig Hackathon 2026
- Unity 3D Game Dev Jam 2026
- MLH Open Source Fellowship 2026

- [ ] **Step 2: Commit Task 2**

```bash
git add lib/competitions-store.ts
git commit -m "feat(seeds): expand initial seed database to 20 Indonesian and global IT competitions"
```

---

### Task 3: Verification and Quality Checks

**Files:**
- Modify/Verify: `lib/competition-utils.ts`, `lib/competitions-store.ts`

- [ ] **Step 1: Run design enforcement checker**

Run: `npm run lint:design`
Expected: `check-design: clean`

- [ ] **Step 2: Run type check**

Run: `npx tsc --noEmit`
Expected: 0 errors

- [ ] **Step 3: Run unit tests**

Run: `npm run test`
Expected: All tests passing

- [ ] **Step 4: Run production build**

Run: `npm run build`
Expected: `Compiled successfully`

- [ ] **Step 5: Commit Task 3 verification**

```bash
git add .
git commit -m "test(validation): verify expanded seeds and validator pass all test gates"
```
