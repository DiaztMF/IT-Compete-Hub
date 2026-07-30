# IT Compete Hub — Future Development & Roadmap Specification

> **Document Type**: Feature Roadmap & Enhancement Proposal  
> **Project**: IT Compete Hub (`DiaztMF/IT-Compete-Hub`)  
> **Framework**: Superpowers Software Engineering Workflow  
> **Date**: 2026-07-30  
> **Status**: Proposed Roadmap  

---

## 1. Executive Summary & Product Vision

**IT Compete Hub** has successfully established its core foundation as an automated IT competition scraper and AI-powered discovery engine built with Next.js 15, React 19, Neon PostgreSQL, Drizzle ORM, Cheerio, and Gemini 3.6 Flash.

This roadmap outlines strategic future enhancements across **AI Capabilities**, **User Engagement**, **Scraper Ecosystem**, and **Platform Scalability** to evolve IT Compete Hub into the definitive global platform for tech competition discovery, team formation, and deadline tracking.

```mermaid
flowchart TD
    subgraph Current["Current Production State"]
        CheerioScraper["Cheerio HTML Fetcher"]
        GeminiFlash["Gemini 3.6 Flash Structured Output"]
        NeonDB["Neon PostgreSQL Database"]
        UI["Next.js 15 UI + AI Match"]
    end

    subgraph Phase1["Phase 1: Hybrid Vector RAG"]
        pgvector["pgvector 768d Embeddings"]
        GeminiEmbed["Gemini text-embedding-004"]
    end

    subgraph Phase2["Phase 2: Social & Teammates"]
        Auth["GitHub / Google OAuth"]
        TeamFinder["AI Team Matchmaking"]
        Notifications["Telegram / Email Alerts"]
    end

    subgraph Phase3["Phase 3: Scraper Scalability"]
        HeadlessWorker["Playwright / Puppeteer Worker"]
        CommunitySubmissions["Community Ingestion Portal"]
    end

    Current --> Phase1 --> Phase2 --> Phase3
```

---

## 2. Comprehensive Development Modules

### Module 1: Hybrid Vector RAG & Multi-Modal Vision Search (Q3 2026)

| Feature | Technical Specification | Business Impact |
| :--- | :--- | :--- |
| **Vector Semantic Search** | Implement `pgvector` with 768-dimension `text-embedding-004` cosine similarity queries in [schema-spec.md](file:///d:/Project/Web%20Project/Enuma/ItCompeteHub/IT-Compete-Hub/docs/superpowers/database/schema-spec.md). | Enables natural language intent search (e.g. *"find beginner-friendly CTFs with web exploitation tasks"*). |
| **Multi-Modal Poster OCR** | Use Gemini 2.5/3.6 Vision API to extract event dates, prize pools, and QR codes directly from competition flyer poster images. | Allows instant ingestion from Instagram/X flyer images without webpage URLs. |
| **Rerank & Match Explanation** | LLM pass over top candidate search results to provide 1-sentence contextual match explanations. | Increases user confidence in search relevance scores. |

---

### Module 2: User Authentication & Personalized Alerts (Q4 2026)

| Feature | Technical Specification | Business Impact |
| :--- | :--- | :--- |
| **OAuth Authentication** | Integrate NextAuth.js / Auth.js with GitHub and Google login providers. | Enables persistent user profiles, saved bookmarks, and custom calendar sync. |
| **Notification Engine** | Resend API for email digest + Telegram Bot webhook for closing deadline alerts ($\le 24$ hours). | Dramatically improves user retention and prevents missed registration deadlines. |
| **Personal Competition Tracker** | Kanban dashboard tracking status (`Bookmarked` → `Registered` → `Submitted` → `Won/Finished`). | Elevates platform utility from a mere aggregator to an end-to-end competition manager. |

---

### Module 3: AI Team Matchmaking & Participant Network (Q1 2027)

| Feature | Technical Specification | Business Impact |
| :--- | :--- | :--- |
| **LFG (Looking For Group) Portal** | Users post team recruitment requests (e.g. *"Need 1 Frontend Dev & 1 Security Researcher for DEF CON CTF"*). | Solves the #1 friction point for solo developers wanting to join team hackathons. |
| **AI Teammate Matcher** | Gemini LLM matches user skill profiles against open team requests based on complementary stack coverage. | Higher team completion rates and stronger community networking. |

---

### Module 4: Scalable Scraping Engine & Community Submissions (Q2 2027)

| Feature | Technical Specification | Business Impact |
| :--- | :--- | :--- |
| **Headless Browser Worker** | Deploy a background Playwright worker microservice for scraping SPA JavaScript-rendered websites (Devpost, Unstop, Kaggle). | Bypasses anti-scraping blocks and client-side rendering limitations. |
| **Community Submission Portal** | Open submission form for organizers to submit competition URLs with automated Gemini verification. | Decentralizes data growth and scales competition database exponentially. |

---

## 3. Recommended Implementation Priority Matrix

```mermaid
quadrantChart
    title Feature Priority & Value Matrix
    x-axis Low Technical Complexity --> High Technical Complexity
    y-axis Low User Value --> High User Value
    quadrant-1 Strategic Bets (Plan Carefully)
    quadrant-2 Quick Wins (Implement First)
    quadrant-3 Low Priority
    quadrant-4 Complex Infrastructure
    "Email / Telegram Notifications": [0.3, 0.85]
    "Hybrid Vector Search (pgvector)": [0.45, 0.90]
    "Multi-Modal Poster OCR": [0.55, 0.75]
    "AI Team Matchmaking": [0.70, 0.80]
    "Headless Playwright Scraper": [0.80, 0.65]
    "Community Submission Portal": [0.35, 0.60]
```

---

## 4. Execution Plan & Next Steps

1. **Step 1**: Review the system design spec in [2026-07-30-it-compete-hub-design.md](file:///d:/Project/Web%20Project/Enuma/ItCompeteHub/IT-Compete-Hub/docs/superpowers/specs/2026-07-30-it-compete-hub-design.md).
2. **Step 2**: Begin **Module 1 (Hybrid Vector RAG)** implementation by updating [schema.ts](file:///d:/Project/Web%20Project/Enuma/ItCompeteHub/IT-Compete-Hub/db/schema.ts) with `content_embeddings` vector table.
3. **Step 3**: Follow the Superpowers execution checklist in [README.md](file:///d:/Project/Web%20Project/Enuma/ItCompeteHub/IT-Compete-Hub/docs/superpowers/README.md) for rigid TypeScript type checking and verification.
