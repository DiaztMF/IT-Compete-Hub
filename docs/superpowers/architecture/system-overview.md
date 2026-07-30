# IT Compete Hub — System Architecture & Data Flow Overview

> **Module**: System Architecture  
> **Parent Document**: [2026-07-30-it-compete-hub-design.md](../specs/2026-07-30-it-compete-hub-design.md)

---

## 1. System Topology & Stack Interaction

```mermaid
flowchart TB
    subgraph Frontend["Frontend Layer (Next.js 15 App Router)"]
        UI[HomePage / page.tsx]
        Nav[Navbar Component]
        Filter[CategoryFilters Component]
        Card[CompetitionCard Component]
        Modal[ScrapeDialog Modal]
        Analytics[AnalyticsDialog Modal]
    end

    subgraph Actions["Server Actions & API Routes"]
        ScrapeAction["app/actions/competitions.ts (scrapeAndStoreCompetition)"]
        FetchAction["app/actions/competitions.ts (fetchCompetitions)"]
        CronRoute["app/api/cron/scrape/route.ts (Cron Automation)"]
    end

    subgraph Services["Core Scraping & AI Engine"]
        Cheerio["lib/scraper.ts (HTML Fetcher & Scraper)"]
        Gemini["lib/gemini-extractor.ts (@google/genai 3.6 Flash)"]
    end

    subgraph Database["Database Storage"]
        NeonDB[("Neon PostgreSQL + Drizzle ORM (db/schema.ts)")]
    end

    UI --> ScrapeAction
    UI --> FetchAction
    Modal --> ScrapeAction
    CronRoute --> Cheerio
    ScrapeAction --> Cheerio
    Cheerio --> Gemini
    Gemini --> NeonDB
    FetchAction --> NeonDB
```

---

## 2. Core Operational Workflows

### A. URL Scraping & AI Parsing Pipeline
1. User submits a target URL via `ScrapeDialog` (e.g. `https://icpc.global` or `https://ctftime.org`).
2. `scrapeAndStoreCompetition(url)` Server Action is invoked.
3. `fetchPageText(url)` uses Cheerio to strip unnecessary scripts/styles and extract visible body text.
4. `extractCompetitionWithGemini(pageText, url)` invokes `@google/genai` SDK with strict JSON schema:
   - `title`: Competition name
   - `organizer`: Organization or host
   - `category`: `Web Dev` | `Cyber Security` | `Competitive Programming` | `UI/UX` | `AI/ML` | `Mobile Dev` | `Data Science` | `Hackathon`
   - `description`: 2-3 sentence overview
   - `registrationDeadline`: ISO 8601 timestamp string
   - `eventDate`: ISO 8601 timestamp string
   - `fee`: `Free` | `Paid` | Specific amount
   - `prizePool`: USD or IDR monetary prize string
5. Drizzle ORM upserts the record into the Neon PostgreSQL `competitions` table on `sourceUrl`.
6. Client UI state is dynamically updated, and Sonner toast notifies the user of success.

### B. Automated Background Cron Syncing
1. Vercel Cron or external scheduler sends a `POST` request to `/api/cron/scrape`.
2. Request validates `Authorization: Bearer <CRON_SECRET>`.
3. System iterates over registered competition source URLs, re-scraping HTML content.
4. Gemini AI checks for deadline extensions or prize pool adjustments.
5. Returns a JSON summary report (`scrapedCount`, `updatedCount`, `durationMs`).

---

## 3. Resilience & Degradation Strategy

| Failure Scenario | Fallback Action | User Impact |
| :--- | :--- | :--- |
| Gemini API Rate Limit / Key Error | Fallback to regex heuristic parser for title, date, and domain organizer. | Basic data extracted without rich summary. |
| Target Webpage Blocks Scraper | Server Action returns descriptive error message to user dialog. | User notified to double-check URL accessibility. |
| Neon DB Disconnected / Maintenance | Fallback to in-memory realistic seed defaults (`lib/competitions-store.ts`). | Application remains fully functional with cached/sample data. |
