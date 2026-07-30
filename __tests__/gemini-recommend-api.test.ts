import { describe, it, expect } from "vitest";
import { POST } from "../app/api/gemini/recommend/route";
import { Competition } from "../db/schema";

describe("POST /api/gemini/recommend Route Handler", () => {
  const sampleCompetitions: Competition[] = [
    {
      id: 1,
      title: "DEF CON Cyber Security CTF 2026",
      organizer: "DEF CON",
      category: "Cyber Security",
      description: "Premier global capture the flag competition focusing on web exploitation, cryptography, and reverse engineering.",
      sourceUrl: "https://example.com/defcon",
      registrationDeadline: new Date("2026-11-01"),
      eventDate: null,
      fee: "Free",
      prizePool: "$100,000",
      imageUrl: null,
      isVerified: true,
      lastScrapedAt: new Date(),
      createdAt: new Date(),
    },
    {
      id: 2,
      title: "Google Summer of Code Web Track",
      organizer: "Google",
      category: "Web Dev",
      description: "Build open-source web projects using React, Next.js, and TypeScript.",
      sourceUrl: "https://example.com/gsoc",
      registrationDeadline: new Date("2026-09-15"),
      eventDate: null,
      fee: "Free",
      prizePool: "$6,000 Stipend",
      imageUrl: null,
      isVerified: true,
      lastScrapedAt: new Date(),
      createdAt: new Date(),
    },
  ];

  it("should return 400 Bad Request when userProfile is empty", async () => {
    const req = new Request("http://localhost/api/gemini/recommend", {
      method: "POST",
      body: JSON.stringify({ userProfile: "", competitions: sampleCompetitions }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);

    const body = await res.json();
    expect(body.error).toContain("required");
  });

  it("should return empty recommendations array when competitions list is empty", async () => {
    const req = new Request("http://localhost/api/gemini/recommend", {
      method: "POST",
      body: JSON.stringify({ userProfile: "React developer", competitions: [] }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);

    const body = await res.json();
    expect(body.recommendations).toEqual([]);
  });

  it("should fallback to heuristic keyword match scoring when GEMINI_API_KEY is not set", async () => {
    const req = new Request("http://localhost/api/gemini/recommend", {
      method: "POST",
      body: JSON.stringify({
        userProfile: "Cyber Security CTF cryptography web exploitation",
        competitions: sampleCompetitions,
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);

    const body = await res.json();
    expect(body.recommendations).toBeDefined();
    expect(body.recommendations.length).toBeGreaterThan(0);

    // DEF CON CTF should rank #1 for cyber security query
    const topMatch = body.recommendations[0];
    expect(topMatch.sourceUrl).toBe("https://example.com/defcon");
    expect(topMatch.matchScore).toBeGreaterThanOrEqual(70);
  });
});
