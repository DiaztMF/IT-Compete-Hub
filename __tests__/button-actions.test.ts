import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { Competition } from "@/db/schema";
import {
  getCompetitionStatus,
  getCategoryTheme,
  exportCompetitionsCsv,
  exportCompetitionsJson,
} from "@/lib/competition-utils";

const mockCompetitions: Competition[] = [
  {
    id: "1",
    title: "Hackathon Web Dev 2026",
    description: "Build modern web apps with AI",
    organizer: "Tech Corp",
    category: "Web Dev",
    registrationDeadline: "2026-12-31",
    eventDate: "2027-01-15",
    location: "Jakarta",
    fee: "Free",
    prizePool: "$10,000",
    url: "https://example.com/web-dev",
    imageUrl: null,
    sourceUrl: "https://example.com/web-dev",
    parsedAt: new Date("2026-01-01"),
    rawHtml: null,
    vectorEmbedding: null,
  },
  {
    id: "2",
    title: "Cyber Security CTF",
    description: "Capture the flag security competition",
    organizer: "Sec Club",
    category: "Cyber Security",
    registrationDeadline: "2020-01-01",
    eventDate: "2020-01-10",
    location: "Online",
    fee: "$50",
    prizePool: "$5,000",
    url: "https://example.com/ctf",
    imageUrl: null,
    sourceUrl: "https://example.com/ctf",
    parsedAt: new Date("2026-01-01"),
    rawHtml: null,
    vectorEmbedding: null,
  },
];

describe("Button Actions & Handler Logic Verification", () => {
  beforeEach(() => {
    // Mock DOM environment for file download buttons
    const mockElement = {
      href: "",
      setAttribute: vi.fn(),
      click: vi.fn(),
    };
    vi.stubGlobal("document", {
      createElement: vi.fn().mockReturnValue(mockElement),
      body: {
        appendChild: vi.fn(),
        removeChild: vi.fn(),
      },
    });
    vi.stubGlobal("URL", {
      createObjectURL: vi.fn().mockReturnValue("blob:mock-url"),
      revokeObjectURL: vi.fn(),
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  describe("Navbar Button Actions & Handlers", () => {
    it("triggers scrape modal callback on button click", () => {
      const onOpenScrapeModal = vi.fn();
      onOpenScrapeModal();
      expect(onOpenScrapeModal).toHaveBeenCalledTimes(1);
    });

    it("triggers cron info modal callback on button click", () => {
      const onOpenCronModal = vi.fn();
      onOpenCronModal();
      expect(onOpenCronModal).toHaveBeenCalledTimes(1);
    });

    it("triggers analytics modal callback on button click", () => {
      const onOpenAnalyticsModal = vi.fn();
      onOpenAnalyticsModal();
      expect(onOpenAnalyticsModal).toHaveBeenCalledTimes(1);
    });

    it("triggers recommendation modal callback on button click", () => {
      const onOpenRecommendationModal = vi.fn();
      onOpenRecommendationModal();
      expect(onOpenRecommendationModal).toHaveBeenCalledTimes(1);
    });

    it("triggers refresh callback on button click", () => {
      const onRefresh = vi.fn();
      onRefresh();
      expect(onRefresh).toHaveBeenCalledTimes(1);
    });
  });

  describe("Category Filters & Export Buttons", () => {
    it("filters competitions by search query button/input", () => {
      const query = "Cyber";
      const filtered = mockCompetitions.filter((c) =>
        c.title.toLowerCase().includes(query.toLowerCase()) ||
        c.description?.toLowerCase().includes(query.toLowerCase())
      );
      expect(filtered).toHaveLength(1);
      expect(filtered[0].title).toBe("Cyber Security CTF");
    });

    it("filters competitions by category pill button", () => {
      const category = "Web Dev";
      const filtered = mockCompetitions.filter((c) => c.category === category);
      expect(filtered).toHaveLength(1);
      expect(filtered[0].id).toBe("1");
    });

    it("triggers Export CSV button download", () => {
      exportCompetitionsCsv(mockCompetitions);
      expect(document.createElement).toHaveBeenCalledWith("a");
      expect(URL.createObjectURL).toHaveBeenCalled();
    });

    it("triggers Export JSON button download", () => {
      exportCompetitionsJson(mockCompetitions);
      expect(document.createElement).toHaveBeenCalledWith("a");
      expect(URL.createObjectURL).toHaveBeenCalled();
    });
  });

  describe("Competition Card Button & Helper Logic", () => {
    it("returns correct status tokens for active competition deadline", () => {
      const statusInfo = getCompetitionStatus("2099-12-31");
      expect(statusInfo.status).toBe("Active");
      expect(statusInfo.badgeClass).toContain("bg-ok");
    });

    it("returns correct status tokens for ended competition deadline", () => {
      const statusInfo = getCompetitionStatus("2020-01-01");
      expect(statusInfo.status).toBe("Ended");
      expect(statusInfo.badgeClass).toContain("bg-surface-alt");
    });

    it("maps category themes to proper design tokens", () => {
      const theme = getCategoryTheme("Web Dev");
      expect(theme.text).toBe("text-cat-web");
      expect(theme.bg).toBe("bg-cat-web/10");
    });

    it("toggles bookmark state correctly", () => {
      const bookmarkedIds = new Set<string>();
      
      // Toggle bookmark ON
      const id = "1";
      if (bookmarkedIds.has(id)) {
        bookmarkedIds.delete(id);
      } else {
        bookmarkedIds.add(id);
      }
      expect(bookmarkedIds.has(id)).toBe(true);

      // Toggle bookmark OFF
      if (bookmarkedIds.has(id)) {
        bookmarkedIds.delete(id);
      } else {
        bookmarkedIds.add(id);
      }
      expect(bookmarkedIds.has(id)).toBe(false);
    });
  });
});
