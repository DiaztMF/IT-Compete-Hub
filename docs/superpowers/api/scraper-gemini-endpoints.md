# IT Compete Hub — Scraper & Gemini AI Endpoints Specification

> **Module**: API & AI Specifications  
> **Parent Document**: [2026-07-30-it-compete-hub-design.md](../specs/2026-07-30-it-compete-hub-design.md)

---

## 1. Server Actions & Route Handlers

### 1. `scrapeAndStoreCompetition(url: string)` (Server Action)

Fetches target HTML webpage using Cheerio, extracts structured competition metadata via Gemini 3.6 Flash, and stores it in Neon PostgreSQL.

#### Input
- `url`: `string` (Target webpage URL)

#### Output
```typescript
{
  success: boolean;
  competition?: Competition;
  error?: string;
}
```

---

### 2. `POST /api/cron/scrape` (Route Handler)

Automated background API endpoint for refreshing active competitions.

#### Headers
```http
Authorization: Bearer <CRON_SECRET>
```

#### Response Body (`200 OK`)
```json
{
  "success": true,
  "summary": {
    "scrapedCount": 5,
    "updatedCount": 5,
    "durationMs": 3420
  }
}
```

---

## 2. Gemini SDK Configuration & Schema Control

- **SDK Package**: `@google/genai`
- **Model**: `gemini-2.5-flash` / `gemini-1.5-flash` / `gemini-3.6-flash`
- **Structured Schema Enforcer**:
  Passes `responseSchema` option to `ai.models.generateContent()` with exact JSON primitive definitions (`STRING`, `ARRAY`, `OBJECT`) to guarantee zero JSON syntax errors.
