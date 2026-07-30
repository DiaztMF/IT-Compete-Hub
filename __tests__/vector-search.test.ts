import { describe, it, expect } from "vitest";
import { calculateSemanticRelevance, filterBySemanticQuery } from "../lib/vector-search";
import { Competition } from "../db/schema";

describe("Vector Search & Semantic Reranking Helper", () => {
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
      title: "ICPC Competitive Programming World Finals",
      organizer: "ICPC Foundation",
      category: "Competitive Programming",
      description: "Algorithms, data structures, dynamic programming, graph theory, and C++ coding competition for college teams.",
      sourceUrl: "https://example.com/icpc",
      registrationDeadline: new Date("2026-10-15"),
      eventDate: null,
      fee: "Free",
      prizePool: "$50,000",
      imageUrl: null,
      isVerified: true,
      lastScrapedAt: new Date(),
      createdAt: new Date(),
    },
  ];

  it("should compute high score and reason for exact domain keyword match", () => {
    const result = calculateSemanticRelevance("reverse engineering CTF cryptography", sampleCompetitions[0]);
    expect(result.score).toBeGreaterThanOrEqual(85);
    expect(result.matchReason).toContain("reverse");
    expect(result.matchReason).toContain("engineering");
  });

  it("should filter and rank competition list by semantic relevance", () => {
    const ranked = filterBySemanticQuery("algorithms C++ graph theory", sampleCompetitions);
    expect(ranked.length).toBeGreaterThan(0);
    expect(ranked[0].competition.sourceUrl).toBe("https://example.com/icpc");
    expect(ranked[0].relevance.score).toBeGreaterThan(75);
  });

  it("should return score 0 for empty or whitespace queries", () => {
    const result = calculateSemanticRelevance("   ", sampleCompetitions[0]);
    expect(result.score).toBe(0);
    expect(result.matchReason).toBe("No search query provided.");
  });
});
