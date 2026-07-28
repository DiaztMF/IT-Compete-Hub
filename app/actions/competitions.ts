"use server";

import { scrapeWebPage } from "@/lib/scraper";
import { getAllCompetitions, upsertCompetition, deleteCompetitionById, seedDefaults } from "@/lib/competitions-store";
import { Competition } from "@/db/schema";

export async function fetchCompetitions(): Promise<Competition[]> {
  try {
    return await getAllCompetitions();
  } catch (err) {
    console.error("Error fetching competitions:", err);
    return [];
  }
}

export async function scrapeAndStoreCompetition(url: string): Promise<{
  success: boolean;
  competition?: Competition;
  stats?: {
    rawTextLength: number;
    extractedTitle: string;
  };
  error?: string;
}> {
  try {
    if (!url || typeof url !== "string") {
      return { success: false, error: "URL is required" };
    }

    const trimmedUrl = url.trim();
    if (!trimmedUrl.startsWith("http://") && !trimmedUrl.startsWith("https://")) {
      return { success: false, error: "URL must start with http:// or https://" };
    }

    // Step 1: Scrape & Extract with Gemini AI
    const result = await scrapeWebPage(trimmedUrl);

    // Step 2: Store / Upsert in Postgres or Memory Store
    const savedCompetition = await upsertCompetition({
      title: result.data.title,
      organizer: result.data.organizer,
      category: result.data.category,
      description: result.data.description,
      sourceUrl: trimmedUrl,
      registrationDeadline: result.data.registrationDeadline ? new Date(result.data.registrationDeadline) : null,
      eventDate: result.data.eventDate ? new Date(result.data.eventDate) : null,
      fee: result.data.fee,
      prizePool: result.data.prizePool,
      imageUrl: result.data.imageUrl,
      isVerified: true,
    });

    return {
      success: true,
      competition: savedCompetition,
      stats: {
        rawTextLength: result.rawTextLength,
        extractedTitle: result.extractedTitle,
      },
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to scrape competition webpage";
    console.error("Scrape and store error:", err);
    return { success: false, error: message };
  }
}

export async function deleteCompetitionAction(id: number): Promise<{ success: boolean; error?: string }> {
  try {
    await deleteCompetitionById(id);
    return { success: true };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to delete competition";
    return { success: false, error: message };
  }
}

export async function reScrapeCompetitionAction(url: string): Promise<{
  success: boolean;
  competition?: Competition;
  error?: string;
}> {
  return scrapeAndStoreCompetition(url);
}

export async function seedDefaultsAction(): Promise<Competition[]> {
  return seedDefaults();
}
