import { describe, it, expect } from "vitest";
import { generateClosingAlertPayload, formatTelegramMarkdownAlert } from "../lib/notifications";
import { Competition } from "../db/schema";

describe("Notification Alert & Telegram Webhook Generator", () => {
  const sampleCompetitions: Competition[] = [
    {
      id: 1,
      title: "DEF CON CTF 2026",
      organizer: "DEF CON",
      category: "Cyber Security",
      description: "Premier global CTF",
      sourceUrl: "https://example.com/defcon",
      registrationDeadline: new Date(Date.now() + 12 * 60 * 60 * 1000), // 12 hours from now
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
      title: "Google Code Jam Legacy",
      organizer: "Google",
      category: "Competitive Programming",
      description: "Algorithmic contest",
      sourceUrl: "https://example.com/codejam",
      registrationDeadline: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000), // 10 days from now
      eventDate: null,
      fee: "Free",
      prizePool: "$50,000",
      imageUrl: null,
      isVerified: true,
      lastScrapedAt: new Date(),
      createdAt: new Date(),
    },
  ];

  it("should extract closing soon competitions (<= 24h or <= 4d) into alert payload", () => {
    const payload = generateClosingAlertPayload(sampleCompetitions);
    expect(payload.urgentCount).toBe(1);
    expect(payload.digestItems.length).toBe(1);
    expect(payload.digestItems[0].sourceUrl).toBe("https://example.com/defcon");
    expect(payload.alertMessage).toContain("1 IT competition(s) closing soon");
  });

  it("should format markdown message for Telegram webhook broadcast", () => {
    const telegramMessage = formatTelegramMarkdownAlert(sampleCompetitions[0]);
    expect(telegramMessage).toContain("*🚨 CLOSING SOON ALERT*");
    expect(telegramMessage).toContain("DEF CON CTF 2026");
    expect(telegramMessage).toContain("[Official Website](https://example.com/defcon)");
  });
});
