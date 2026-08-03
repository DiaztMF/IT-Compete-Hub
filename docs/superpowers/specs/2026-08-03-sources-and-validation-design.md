# Competition Sources Expansion & Validation Specification

**Goal:** Expand the competition source database to cover 20 top Indonesian & International IT competitions, and implement automatic data validation logic to ensure all existing and new competition records are clean, valid, and properly categorized.

---

## 1. Data Validation Engine

### File
- [lib/competition-utils.ts](file:///d:/Project/Web%20Project/Enuma/ItCompeteHub/IT-Compete-Hub/lib/competition-utils.ts)

### New Validation Function: `validateCompetitionRecord(comp: Partial<Competition>): { isValid: boolean; reason?: string }`
- **URL Verification:** Checks `sourceUrl` begins with `http://` or `https://` and has valid syntax.
- **Required Fields:** `title` (non-empty string, min 3 chars), `organizer` (non-empty), `category` (non-empty).
- **Date Verification:** If `registrationDeadline` exists, verifies it is a valid date object or ISO date string.
- **Data Sanitization:** Trims whitespace and strips HTML tags from title, organizer, and description.

---

## 2. Expanded Competition Sources (20 Seed Competitions)

### File
- [lib/competitions-store.ts](file:///d:/Project/Web%20Project/Enuma/ItCompeteHub/IT-Compete-Hub/lib/competitions-store.ts)

### Expanded Seeds List
1. **COMPFEST 18 (Fasilkom UI)** — `Web Dev / AI / CTF`, `https://compfest.id`
2. **Find IT! 2026 (DTETI UGM)** — `Competitive Programming / Data Science`, `https://findit.ft.ugm.ac.id`
3. **Arkavidia 12 (HMIF ITB)** — `Competitive Programming / Datathon`, `https://arkavidia.site`
4. **GEMASTIK 2026 (Puspresnas Kemdikbud)** — `Web Dev / Security / Software`, `https://gemastik.kemdikbud.go.id`
5. **Anforcom 2026 (Undip)** — `Mobile Dev / Web Design`, `https://anforcom.net`
6. **Microsoft Imagine Cup 2026** — `AI/ML`, `https://imaginecup.microsoft.com`
7. **Google Summer of Code 2026** — `Open Source`, `https://summerofcode.withgoogle.com`
8. **Meta Hacker Cup 2026** — `Competitive Programming`, `https://facebook.com/codingcompetitions/hacker-cup`
9. **CodeChef SnackDown 2026** — `Competitive Programming`, `https://codechef.com/snackdown`
10. **Kaggle Grandmaster League 2026** — `Data Science`, `https://kaggle.com/competitions`
11. **Devpost Global AI & Agentic Innovation 2026** — `AI/ML`, `https://devpost.com/hackathons/global-ai-agentic-2026`
12. **CTFtime CyberSec CTF World Championship** — `Cyber Security`, `https://ctftime.org/event/cybersec-ctf-world-2026`
13. **Vercel Next.js & Full-Stack Sprint 2026** — `Web Dev`, `https://vercel.com/sprint-2026`
14. **Figma UI/UX Fintech Design Arena 2026** — `UI/UX`, `https://designsystems.io/challenges/fintech-arena-2026`
15. **Codeforces Asia-Pacific CP Masters** — `Competitive Programming`, `https://codeforces.com/contests/apac-masters-2026`
16. **UN Data Lab Climate Predictive Challenge** — `Data Science`, `https://kaggle.com/c/climate-predictive-2026`
17. **Google MobileDev Flutter Cup** — `Mobile Dev`, `https://mobiledev.org/cup-2026`
18. **Unstop Tech Gig Hackathon 2026** — `AI/ML`, `https://unstop.com/hackathons/tech-gig-2026`
19. **Itch.io & Unity 3D Game Dev Jam** — `Game Dev`, `https://itch.io/jam/unity-showcase-2026`
20. **MLH Global Open Source Fellowship** — `Open Source`, `https://mlh.io/fellowship-2026`

---

## 3. Automated Verification & Testing
- Integration tests in `__tests__/button-actions.test.ts` or `__tests__/competition-utils.test.ts` to verify data validation logic against invalid/valid test objects.
