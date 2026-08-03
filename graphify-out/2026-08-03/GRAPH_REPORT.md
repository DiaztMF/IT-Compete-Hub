# Graph Report - .  (2026-07-30)

## Corpus Check
- Corpus is ~12,031 words - fits in a single context window. You may not need a graph.

## Summary
- 195 nodes · 264 edges · 24 communities (14 shown, 10 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8
- Community 9
- Community 10
- Community 11
- Community 14
- Community 15
- Community 16
- Community 17
- Community 18
- Community 19
- Community 20
- Community 21
- Community 22

## God Nodes (most connected - your core abstractions)
1. `compilerOptions` - 16 edges
2. `Competition` - 11 edges
3. `HomePage()` - 9 edges
4. `getCompetitionStatus()` - 9 edges
5. `scrapeAndStoreCompetition()` - 8 edges
6. `CompetitionDetailDialog()` - 7 edges
7. `getAllCompetitions()` - 6 edges
8. `scripts` - 6 edges
9. `handleCronExecution()` - 5 edges
10. `CompetitionCard()` - 5 edges

## Surprising Connections (you probably didn't know these)
- `scrapeAndStoreCompetition()` --calls--> `scrapeWebPage()`  [EXTRACTED]
  app/actions/competitions.ts → lib/scraper.ts
- `HomePage()` --calls--> `getCompetitionStatus()`  [EXTRACTED]
  app/page.tsx → lib/competition-utils.ts
- `AnalyticsDialogProps` --references--> `Competition`  [EXTRACTED]
  components/analytics-dialog.tsx → db/schema.ts
- `CompetitionCardProps` --references--> `Competition`  [EXTRACTED]
  components/competition-card.tsx → db/schema.ts
- `CompetitionDetailDialogProps` --references--> `Competition`  [EXTRACTED]
  components/competition-detail-dialog.tsx → db/schema.ts

## Import Cycles
- None detected.

## Communities (24 total, 10 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.05
Nodes (36): autoprefixer, cheerio, class-variance-authority, clsx, drizzle-orm, @google/genai, @hookform/resolvers, useIsMobile() (+28 more)

### Community 1 - "Community 1"
Cohesion: 0.14
Nodes (24): deleteCompetitionAction(), fetchCompetitions(), reScrapeCompetitionAction(), scrapeAndStoreCompetition(), seedDefaultsAction(), GET(), handleCronExecution(), POST() (+16 more)

### Community 2 - "Community 2"
Cohesion: 0.07
Nodes (27): drizzle-kit, eslint, eslint-config-next, firebase-tools, devDependencies, drizzle-kit, eslint, eslint-config-next (+19 more)

### Community 3 - "Community 3"
Cohesion: 0.25
Nodes (15): AnalyticsDialog(), AnalyticsDialogProps, CompetitionCard(), CompetitionCardProps, CompetitionDetailDialog(), CompetitionDetailDialogProps, Competition, CategoryTheme (+7 more)

### Community 4 - "Community 4"
Cohesion: 0.11
Nodes (19): dom, dom.iterable, esnext, compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules (+11 more)

### Community 5 - "Community 5"
Cohesion: 0.20
Nodes (9): name, private, scripts, build, clean, dev, lint, start (+1 more)

### Community 6 - "Community 6"
Cohesion: 0.25
Nodes (4): metadata, extends, nextConfig, next

### Community 7 - "Community 7"
Cohesion: 0.25
Nodes (7): next-env.d.ts, .next/types/**/*.ts, node_modules, **/*.ts, **/*.tsx, exclude, include

### Community 8 - "Community 8"
Cohesion: 0.60
Nodes (4): extractCompetitionFromHTML(), ExtractedCompetitionData, getGeminiClient(), scrapeWebPage()

### Community 9 - "Community 9"
Cohesion: 0.40
Nodes (4): CATEGORIES, CategoryFilters(), CategoryFiltersProps, CategoryOption

### Community 10 - "Community 10"
Cohesion: 0.50
Nodes (3): SAMPLE_PRESETS, ScrapeDialog(), ScrapeDialogProps

## Knowledge Gaps
- **80 isolated node(s):** `extends`, `metadata`, `CATEGORIES`, `CategoryOption`, `CategoryFiltersProps` (+75 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **10 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `dependencies` connect `Community 0` to `Community 5`?**
  _High betweenness centrality (0.104) - this node is a cross-community bridge._
- **Why does `devDependencies` connect `Community 2` to `Community 5`?**
  _High betweenness centrality (0.082) - this node is a cross-community bridge._
- **What connects `extends`, `metadata`, `CATEGORIES` to the rest of the system?**
  _80 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.05405405405405406 - nodes in this community are weakly interconnected._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.1350806451612903 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.07407407407407407 - nodes in this community are weakly interconnected._
- **Should `Community 4` be split into smaller, more focused modules?**
  _Cohesion score 0.10526315789473684 - nodes in this community are weakly interconnected._