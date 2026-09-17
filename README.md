# IT-Compete-Hub

An intelligent discovery platform that aggregates, tracks, and recommends IT competitions for students and tech enthusiasts, powered by Gemini AI and Next.js 15.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org/)
[![Drizzle ORM](https://img.shields.io/badge/Drizzle-ORM-orange)](https://orm.drizzle.team/)
[![Neon Postgres](https://img.shields.io/badge/Neon-Postgres-green)](https://neon.tech/)

## Installation

Clone the repository and install dependencies using pnpm:

```bash
git clone https://github.com/DiaztMF/IT-Compete-Hub.git
cd IT-Compete-Hub
pnpm install
```

## Quick Start

1. Copy `.env.example` to `.env.local` and provide your credentials:

```bash
DATABASE_URL="postgresql://user:password@endpoint.neon.tech/neondb?sslmode=require"
GEMINI_API_KEY="your-gemini-api-key"
CRON_SECRET="your-cron-secret-key"
```

2. Push the schema to your Neon database and start the development server:

```bash
pnpm db:push
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## What is IT-Compete-Hub?

`IT-Compete-Hub` is a full-stack platform built to solve the fragmentation of information regarding national and international IT competitions (hackathons, competitive programming, UI/UX, capture-the-flag). It provides automated web scraping to keep competition lists fresh, personalized recommendations based on student skills and experience, and timeline reminders so participants never miss registration deadlines.

## Why IT-Compete-Hub?

Finding tech competitions typically requires manual searches across dozens of university websites, social media channels, and discord servers. Information quickly goes stale and deadlines pass unnoticed. `IT-Compete-Hub` centralizes these opportunities into a clean interface with intelligent filtering and automated discovery loops.

## API / Routes

### Server Actions
- `getCompetitions(filters)`: Queries active competitions with category, location, and deadline filters.
- `getCompetitionById(id)`: Fetches complete competition details, prize breakdown, and registration links.

### Route Handlers
- `POST /api/gemini/recommend`: Analyzes user profile/interests and returns AI-ranked competition recommendations.
- `GET /api/cron/scrape`: Automated cron endpoint verifying and indexing new competition listings.

## Examples

Request AI-driven competition matching from the client:

```typescript
import { useState } from 'react';

export function RecommendationWidget() {
  const [skills, setSkills] = useState(['Next.js', 'PostgreSQL', 'AI']);
  const [results, setResults] = useState([]);

  async function getRecommendations() {
    const res = await fetch('/api/gemini/recommend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ skills, level: 'Undergraduate' }),
    });
    const data = await res.json();
    setResults(data.recommendations);
  }

  return (
    <button onClick={getRecommendations} className="px-4 py-2 bg-primary text-white rounded-md">
      Find Matching Competitions
    </button>
  );
}
```

## Architecture & Development Guides

- App Architecture: Next.js 15 App Router with React Server Components, server actions, and Route Handlers.
- Database & ORM: Drizzle ORM connecting to Neon Serverless Postgres.
- AI Layer: `@google/genai` integration with Gemini models for semantic recommendations.
- Validation & Styling: Zod schema validation, Tailwind CSS v4, Motion for smooth interactions.

## License

MIT License. See [LICENSE](LICENSE) for full details.