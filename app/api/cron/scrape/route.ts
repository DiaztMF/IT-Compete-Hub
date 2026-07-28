import { NextRequest, NextResponse } from "next/server";
import { getAllCompetitions } from "@/lib/competitions-store";
import { scrapeAndStoreCompetition } from "@/app/actions/competitions";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  return handleCronExecution(req);
}

export async function POST(req: NextRequest) {
  return handleCronExecution(req);
}

async function handleCronExecution(req: NextRequest) {
  const startTime = Date.now();
  const authHeader = req.headers.get("authorization");
  const expectedSecret = process.env.CRON_SECRET || "it-compete-hub-cron-secret-2026";
  const searchParams = req.nextUrl.searchParams;
  const urlSecret = searchParams.get("secret");

  // Verify secret token (Bearer token or URL param)
  const isAuthorized =
    authHeader === `Bearer ${expectedSecret}` ||
    urlSecret === expectedSecret ||
    process.env.NODE_ENV !== "production";

  if (!isAuthorized) {
    return NextResponse.json(
      {
        error: "Unauthorized. Missing or invalid Bearer CRON_SECRET authorization.",
      },
      { status: 401 }
    );
  }

  const logs: Array<{ url: string; status: "success" | "error"; message?: string; title?: string }> = [];

  try {
    const existingCompetitions = await getAllCompetitions();
    const urlsToScrape = existingCompetitions.map((c) => c.sourceUrl);

    // Default target list if DB is empty
    if (urlsToScrape.length === 0) {
      urlsToScrape.push(
        "https://devpost.com/hackathons",
        "https://ctftime.org/event/list/",
        "https://kaggle.com/competitions"
      );
    }

    let successCount = 0;
    let errorCount = 0;

    for (const url of urlsToScrape) {
      try {
        const res = await scrapeAndStoreCompetition(url);
        if (res.success && res.competition) {
          successCount++;
          logs.push({
            url,
            status: "success",
            title: res.competition.title,
          });
        } else {
          errorCount++;
          logs.push({
            url,
            status: "error",
            message: res.error || "Unknown error during scrape",
          });
        }
      } catch (err: unknown) {
        errorCount++;
        const msg = err instanceof Error ? err.message : "Scrape failed";
        logs.push({
          url,
          status: "error",
          message: msg,
        });
      }
    }

    const durationMs = Date.now() - startTime;

    return NextResponse.json({
      success: true,
      timestamp: new Date().toISOString(),
      summary: {
        totalTargeted: urlsToScrape.length,
        scrapedCount: successCount,
        failedCount: errorCount,
        durationMs,
      },
      logs,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Cron job failed";
    return NextResponse.json(
      {
        success: false,
        error: message,
      },
      { status: 500 }
    );
  }
}
