import { describe, it, expect } from "vitest";
import {
  updateCompetitionUserStatus,
  UserTrackedItem,
  TrackerStatus,
} from "../lib/user-tracker";

describe("Personal Competition Tracker State Machine", () => {
  const sampleItems: UserTrackedItem[] = [
    {
      sourceUrl: "https://example.com/defcon",
      status: "Bookmarked",
      updatedAt: "2026-07-30T10:00:00.000Z",
      notes: "Interested in CTF",
    },
  ];

  it("should update existing competition tracker status to Registered", () => {
    const updated = updateCompetitionUserStatus(
      sampleItems,
      "https://example.com/defcon",
      "Registered",
      "Registered with Team Alpha"
    );

    expect(updated.length).toBe(1);
    expect(updated[0].status).toBe("Registered");
    expect(updated[0].notes).toBe("Registered with Team Alpha");
  });

  it("should add a new competition item if not previously tracked", () => {
    const updated = updateCompetitionUserStatus(
      sampleItems,
      "https://example.com/icpc",
      "Submitted",
      "Submitted code solution"
    );

    expect(updated.length).toBe(2);
    const newItem = updated.find((i: UserTrackedItem) => i.sourceUrl === "https://example.com/icpc");
    expect(newItem).toBeDefined();
    expect(newItem?.status).toBe("Submitted");
    expect(newItem?.notes).toBe("Submitted code solution");
  });

  it("should remove tracking item if status set to None", () => {
    const updated = updateCompetitionUserStatus(
      sampleItems,
      "https://example.com/defcon",
      "None"
    );

    expect(updated.length).toBe(0);
  });
});
