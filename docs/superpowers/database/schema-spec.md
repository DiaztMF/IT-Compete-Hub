# IT Compete Hub — Database & Schema Specification

> **Module**: Database & ORM  
> **Parent Document**: [2026-07-30-it-compete-hub-design.md](../specs/2026-07-30-it-compete-hub-design.md)

---

## 1. Drizzle ORM Schema Overview

The database uses **Drizzle ORM** with **Neon PostgreSQL** serverless connection (`@neondatabase/serverless`).

### Table Definitions

```typescript
// db/schema.ts
import { pgTable, serial, text, timestamp, boolean } from "drizzle-orm/pg-core";

export const competitions = pgTable("competitions", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  organizer: text("organizer").notNull(),
  category: text("category").notNull(), // Web Dev, Cyber Security, UI/UX, Competitive Programming, Data Science, AI/ML, Mobile Dev, Hackathon
  description: text("description"),
  sourceUrl: text("source_url").unique().notNull(),
  registrationDeadline: timestamp("registration_deadline"),
  eventDate: timestamp("event_date"),
  fee: text("fee").default("Free"), // Free, Paid, or Fee amount
  prizePool: text("prize_pool"),
  imageUrl: text("image_url"),
  isVerified: boolean("is_verified").default(true),
  lastScrapedAt: timestamp("last_scraped_at").defaultNow(),
  createdAt: timestamp("created_at").defaultNow(),
});

export type Competition = typeof competitions.$inferSelect;
export type NewCompetition = typeof competitions.$inferInsert;
```

---

## 2. Indexing & Query Optimization

- **Unique Index**: `source_url` field is unique to guarantee idempotent upsert operations during re-scraping or automated cron runs.
- **Timestamp Calculations**: Client-side utilities (`lib/competition-utils.ts`) compare `registrationDeadline` against `new Date()` to categorize items into `Active`, `Closing Soon` (< 3 days), or `Ended`.

---

## 3. Seed Fallback Architecture

When database connection is unconfigured or during offline demo mode, `lib/competitions-store.ts` provides a set of seed competitions covering major global IT events (e.g. ICPC World Finals, DEF CON CTF, Google Summer of Code, Kaggle Grand Prix).
