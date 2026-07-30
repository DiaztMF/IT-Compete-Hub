# IT Compete Hub — Superpowers Master Design Specification

> **Date**: 2026-07-30  
> **Status**: Approved Design  
> **Architecture**: Automated Web Scraper + Gemini 3.6 Flash AI Extraction Engine  
> **Stack**: Next.js 15/16 (App Router), React 19, TypeScript, Drizzle ORM, Neon PostgreSQL, Tailwind CSS v4, Lucide React, Cheerio, `@google/genai`

---

## 1. Executive Summary & Product Vision

**IT Compete Hub** is a centralized automated aggregator and discovery engine for technology competitions, hackathons, competitive programming contests, cyber security CTFs, and UI/UX design challenges. 

By utilizing Cheerio web fetching and Gemini 3.6 Flash structured output schemas, users can paste any competition URL to automatically parse registration deadlines, eligibility, prize pools, categories, and organizer details without manual data entry.

### Core Objectives
1. **Automated Competition Ingestion**: Convert raw HTML web pages into clean, validated competition objects using Cheerio & Gemini AI structured output.
2. **Real-time Deadline Tracking & Status**: Calculate event status (`Active`, `Closing Soon`, `Ended`) dynamically based on registration deadlines with countdown indicators.
3. **Automated Cron Syncing**: Periodic background scraping via `/api/cron/scrape` endpoint secured with secret bearer authentication.
4. **Interactive Discovery UI**: Instant client-side search, multi-category filtering, CSV/JSON data export, analytics breakdown, and bookmarking.

---

## 2. Target User Persona & Key User Stories

### Target User
Students, software engineers, security researchers, and competitive programmers looking for upcoming IT competitions to join, benchmark skills, or win prize money.

### Key User Stories
- **As a user**, I want to paste a URL of a hackathon or CTF page so Gemini AI extracts the deadline, prize pool, category, and fee automatically.
- **As a user**, I want to search and filter competitions by category (e.g., Cyber Security, Competitive Programming, AI/ML) and status (`Active`, `Closing Soon`).
- **As a user**, I want to bookmark competitions to my local storage so I can return to them quickly.
- **As a user**, I want to export filtered competition lists as CSV or JSON for reporting or offline viewing.
- **As an admin/system**, I want a cron API endpoint to automatically refresh competition deadlines and discover new entries.

---

## 3. High-Level System Architecture

```mermaid
graph TD
    User([User / Browser UI]) -->|1. Submit URL / Filter / Search| NextApp[Next.js App Router]
    NextApp -->|2. Fetch Target Webpage| Scraper[Cheerio HTML Fetcher]
    Scraper -->|Raw Cleaned Text| Gemini[Gemini 3.6 Flash AI Engine]
    Gemini -->|Structured JSON Output| NextApp
    NextApp -->|3. Upsert Competition Data| NeonDB[(Neon PostgreSQL + Drizzle ORM)]
    Cron[Vercel Cron / Scheduled Task] -->|Periodic POST /api/cron/scrape| NextApp
    NeonDB -->|Active Competitions List| User
```

For detailed architecture diagrams and fallback handling, see [system-overview.md](../architecture/system-overview.md).

---

## 4. UI/UX Design System & Principles

### Aesthetic Direction
- **Modern Dark/Light Theme**: Sleek slate/zinc color palette (`bg-slate-950` / `bg-slate-900`) with vibrant indigo (`indigo-600`) and cyan highlights.
- **Card-Based Grid**: Responsive card grid with countdown timer badges, category pills, organizer badges, and action buttons (`Re-scrape`, `Bookmark`, `Delete`).
- **Micro-Animations**: Smooth Framer Motion & CSS transitions for modals, search bar filters, and toast notifications (via Sonner).
- **Typography**: Crisp sans-serif fonts with monospace accent badges for technical metadata (e.g. `Gemini 3.6 Flash`).

---

## 5. Superpowers Documentation Suite Map

This design spec is supported by modular documents located in `docs/superpowers/`:

- 📐 **Master Spec**: [2026-07-30-it-compete-hub-design.md](2026-07-30-it-compete-hub-design.md)
- 🏗️ **Architecture & Data Flow**: [system-overview.md](../architecture/system-overview.md)
- 🔌 **API & Scraper Specs**: [scraper-gemini-endpoints.md](../api/scraper-gemini-endpoints.md)
- 🗄️ **Database & Schema**: [schema-spec.md](../database/schema-spec.md)
- 📋 **Implementation Plan**: [2026-07-30-it-compete-hub-implementation-plan.md](../plans/2026-07-30-it-compete-hub-implementation-plan.md)
