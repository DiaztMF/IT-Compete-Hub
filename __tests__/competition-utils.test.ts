import { describe, it, expect } from "vitest";
import {
  getCompetitionStatus,
  getCategoryTheme,
  formatDateString,
  getGoogleCalendarUrl,
  validateCompetitionRecord,
} from "../lib/competition-utils";
import { Competition } from "../db/schema";

describe("Competition Utils — Systematic Unit Tests", () => {
  describe("validateCompetitionRecord", () => {
    it("approves a valid competition object", () => {
      const res = validateCompetitionRecord({
        title: "COMPFEST 18",
        organizer: "Fasilkom UI",
        category: "Web Dev",
        sourceUrl: "https://compfest.id",
        registrationDeadline: new Date("2026-12-31"),
      });
      expect(res.isValid).toBe(true);
    });

    it("rejects competitions with invalid URLs", () => {
      const res = validateCompetitionRecord({
        title: "Broken Contest",
        organizer: "Unknown",
        category: "AI/ML",
        sourceUrl: "invalid-url-string",
      });
      expect(res.isValid).toBe(false);
      expect(res.reason).toContain("URL");
    });

    it("rejects competitions with empty or missing titles", () => {
      const res = validateCompetitionRecord({
        title: "  ",
        organizer: "Org",
        sourceUrl: "https://example.com",
      });
      expect(res.isValid).toBe(false);
    });
  });

  describe("getCompetitionStatus", () => {
    it("should return TBA for null or undefined deadline", () => {
      const result = getCompetitionStatus(null);
      expect(result.status).toBe("TBA");
      expect(result.label).toBe("Deadline TBA");
      expect(result.daysRemaining).toBeNull();
      expect(result.hoursRemaining).toBeNull();
      expect(result.urgency).toBe("tba");
    });

    it("should return TBA for invalid date string", () => {
      const result = getCompetitionStatus("not-a-valid-date");
      expect(result.status).toBe("TBA");
      expect(result.label).toBe("Deadline TBA");
      expect(result.daysRemaining).toBeNull();
      expect(result.urgency).toBe("tba");
    });

    it("should return Ended for past deadlines", () => {
      const pastDate = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString();
      const result = getCompetitionStatus(pastDate);
      expect(result.status).toBe("Ended");
      expect(result.urgency).toBe("ended");
      expect(result.label).toContain("ago");
    });

    it("should return Closing Soon & Critical urgency for deadline <= 24 hours", () => {
      const nearFutureDate = new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString();
      const result = getCompetitionStatus(nearFutureDate);
      expect(result.status).toBe("Closing Soon");
      expect(result.urgency).toBe("critical");
      expect(result.label).toContain("Closing in");
    });

    it("should return Closing Soon & Warning urgency for deadline within 2-4 days", () => {
      const threeDaysFuture = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
      const result = getCompetitionStatus(threeDaysFuture);
      expect(result.status).toBe("Closing Soon");
      expect(result.urgency).toBe("warning");
      expect(result.label).toContain("3 days left");
    });

    it("should return Active & Normal urgency for deadline > 4 days", () => {
      const tenDaysFuture = new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString();
      const result = getCompetitionStatus(tenDaysFuture);
      expect(result.status).toBe("Active");
      expect(result.urgency).toBe("normal");
      expect(result.label).toContain("10 days left");
    });

    it("should not put emoji in status labels", () => {
      const soon = new Date(Date.now() + 12 * 60 * 60 * 1000).toISOString();
      const near = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString();
      const emoji = /\p{Extended_Pictographic}/u;
      expect(getCompetitionStatus(soon).label).not.toMatch(emoji);
      expect(getCompetitionStatus(near).label).not.toMatch(emoji);
    });
  });

  describe("getCategoryTheme", () => {
    it("should match Cyber Security theme correctly", () => {
      const theme = getCategoryTheme("Cyber Security CTF");
      expect(theme.text).toBe("text-cat-security");
    });

    it("should match AI/ML theme correctly", () => {
      const theme = getCategoryTheme("AI/ML Challenge");
      expect(theme.text).toBe("text-cat-ai");
    });

    it("should match Web Dev theme correctly", () => {
      const theme = getCategoryTheme("Web Dev & Fullstack");
      expect(theme.text).toBe("text-cat-web");
    });

    it("should fallback to the accent theme for unknown categories", () => {
      const theme = getCategoryTheme("Quantum Physics");
      expect(theme.text).toBe("text-accent-text");
    });

    it("should never return a raw palette colour", () => {
      const categories = [
        "Cyber Security", "AI/ML", "Web Dev", "UI/UX", "Competitive Programming",
        "Data Science", "Mobile Dev", "Hackathon", "Quantum Physics",
      ];
      const raw = /-(?:slate|red|violet|cyan|pink|emerald|amber|sky|indigo)-\d{2,3}\b/;
      for (const c of categories) {
        const t = getCategoryTheme(c);
        for (const value of [t.bg, t.text, t.border, t.badgeBg]) {
          expect(value).not.toMatch(raw);
        }
      }
    });
  });

  describe("formatDateString", () => {
    it("should format valid ISO date strings", () => {
      const formatted = formatDateString("2026-12-25T00:00:00.000Z");
      expect(formatted).toContain("Dec 25, 2026");
    });

    it("should return 'Not specified' for null or invalid dates", () => {
      expect(formatDateString(null)).toBe("Not specified");
      expect(formatDateString("invalid")).toBe("Not specified");
    });
  });

  describe("getGoogleCalendarUrl", () => {
    it("should generate a valid Google Calendar URL", () => {
      const mockComp: Competition = {
        id: 1,
        title: "Global Hackathon 2026",
        organizer: "Tech Corp",
        category: "Hackathon",
        description: "Build AI apps",
        sourceUrl: "https://example.com/hackathon",
        registrationDeadline: new Date("2026-10-15T00:00:00Z"),
        eventDate: null,
        fee: "Free",
        prizePool: "$50,000",
        imageUrl: null,
        isVerified: true,
        lastScrapedAt: new Date(),
        createdAt: new Date(),
      };

      const url = getGoogleCalendarUrl(mockComp);
      expect(url).toContain("https://calendar.google.com/calendar/render");
      expect(url).toContain("Global%20Hackathon%202026");
    });
  });
});
