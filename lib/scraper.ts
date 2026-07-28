import * as cheerio from "cheerio";
import { extractCompetitionFromHTML, ExtractedCompetitionData } from "./gemini-extractor";

export async function scrapeWebPage(url: string): Promise<{
  data: ExtractedCompetitionData;
  rawTextLength: number;
  extractedTitle: string;
}> {
  // Validate URL format
  let validUrl: URL;
  try {
    validUrl = new URL(url);
  } catch {
    throw new Error("Invalid URL provided. Please enter a complete web address including http:// or https://");
  }

  // Fetch HTML with browser-like user agent
  const response = await fetch(validUrl.toString(), {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
      Accept:
        "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
      "Accept-Language": "en-US,en;q=0.9",
    },
    redirect: "follow",
  });

  if (!response.ok) {
    throw new Error(`Failed to fetch web page (${response.status} ${response.statusText})`);
  }

  const rawHtml = await response.text();

  // Parse and clean HTML body with cheerio
  const $ = cheerio.load(rawHtml);

  // Extract meta tags before stripping head
  const pageTitle = $("title").text().trim() || $("meta[property='og:title']").attr("content") || "";
  const metaDescription = $("meta[name='description']").attr("content") || $("meta[property='og:description']").attr("content") || "";
  const ogImage = $("meta[property='og:image']").attr("content") || $("meta[name='twitter:image']").attr("content") || "";

  // Remove non-content DOM nodes
  $("script, style, svg, iframe, noscript, nav, footer, header, form, button, style").remove();

  // Extract cleaned text content
  const bodyText = $("body").text().replace(/\s+/g, " ").trim();

  // Combine title, meta, and clean body text for Gemini context
  const contentSnippet = `
PAGE TITLE: ${pageTitle}
META DESCRIPTION: ${metaDescription}
META OG IMAGE: ${ogImage}

CLEANED BODY TEXT:
${bodyText}
`.trim();

  // Parse via Gemini AI Structured Model
  const extractedData = await extractCompetitionFromHTML(contentSnippet, validUrl.toString());

  // If Gemini didn't find image URL but og:image exists, fallback to og:image
  if (!extractedData.imageUrl && ogImage) {
    try {
      extractedData.imageUrl = new URL(ogImage, validUrl.origin).toString();
    } catch {
      extractedData.imageUrl = ogImage;
    }
  }

  return {
    data: extractedData,
    rawTextLength: bodyText.length,
    extractedTitle: extractedData.title || pageTitle || "Scraped Competition",
  };
}
