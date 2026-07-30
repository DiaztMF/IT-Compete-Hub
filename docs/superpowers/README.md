# IT Compete Hub — Superpowers Documentation & Development Suite

> **Framework**: Superpowers Software Engineering Workflow  
> **Project**: IT Compete Hub (`DiaztMF/IT-Compete-Hub`)  
> **Last Updated**: 2026-07-30  
> **Status**: Active Superpowers Documentation Suite

---

## 1. Overview of the Superpowers Workflow

This documentation suite follows the **Superpowers Engineering Workflow**, providing clear, modular specifications, system topology, database models, API contracts, and actionable implementation plans.

```mermaid
flowchart LR
    subgraph Phase1["Phase 1: Brainstorming & Specs"]
        Spec["Master Design Spec\n(docs/superpowers/specs/)"]
        Arch["Architecture & Topology\n(docs/superpowers/architecture/)"]
        DB["Database & Schema\n(docs/superpowers/database/)"]
        API["API & AI Endpoints\n(docs/superpowers/api/)"]
    end

    subgraph Phase2["Phase 2: Planning"]
        Plan["Implementation Plans\n(docs/superpowers/plans/)"]
    end

    subgraph Phase3["Phase 3: Execution & Verification"]
        Exec["Task Execution"]
        Verif["Verification & Commit\n(tsc / lint / build)"]
    end

    Spec --> Arch & DB & API
    Arch & DB & API --> Plan
    Plan --> Exec --> Verif
```

---

## 2. Documentation Directory Index

| Directory | Description | Main Document Link |
| :--- | :--- | :--- |
| **`specs/`** | Product vision, features, UI/UX aesthetics, and persona scope. | [2026-07-30-it-compete-hub-design.md](file:///d:/Project/Web%20Project/Enuma/ItCompeteHub/IT-Compete-Hub/docs/superpowers/specs/2026-07-30-it-compete-hub-design.md) |
| **`architecture/`** | System topology, sequence diagrams, and fallback strategies. | [system-overview.md](file:///d:/Project/Web%20Project/Enuma/ItCompeteHub/IT-Compete-Hub/docs/superpowers/architecture/system-overview.md) |
| **`database/`** | Drizzle ORM schema, Neon PostgreSQL setup, and fallback store. | [schema-spec.md](file:///d:/Project/Web%20Project/Enuma/ItCompeteHub/IT-Compete-Hub/docs/superpowers/database/schema-spec.md) |
| **`api/`** | Cheerio HTML fetcher, Gemini 3.6 Flash JSON schema, and cron endpoint. | [scraper-gemini-endpoints.md](file:///d:/Project/Web%20Project/Enuma/ItCompeteHub/IT-Compete-Hub/docs/superpowers/api/scraper-gemini-endpoints.md) |
| **`plans/`** | Active implementation plan with task checkpoints. | [2026-07-30-it-compete-hub-implementation-plan.md](file:///d:/Project/Web%20Project/Enuma/ItCompeteHub/IT-Compete-Hub/docs/superpowers/plans/2026-07-30-it-compete-hub-implementation-plan.md) |
| **`plans/`** | Comprehensive future development roadmap & priority matrix. | [future-roadmap.md](file:///d:/Project/Web%20Project/Enuma/ItCompeteHub/IT-Compete-Hub/docs/superpowers/plans/future-roadmap.md) |

---

## 3. Superpowers Execution Rules

1. **Strict Type Safety**: All TypeScript modifications must pass `npx tsc --noEmit` with 0 errors.
2. **Build Verification**: Run `npm run build` to verify Next.js route generation before completing tasks.
3. **Atomic Commit Checkpoints**: Commit code with descriptive messages following conventional commit standards (`feat:`, `fix:`, `docs:`).

---

## 4. Key Project Commands

```bash
# Start local dev server
npm run dev

# TypeScript type check
npx tsc --noEmit

# ESLint audit
npm run lint

# Production build test
npm run build
```
