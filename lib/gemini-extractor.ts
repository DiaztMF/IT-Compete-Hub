import { GoogleGenAI, Type } from "@google/genai";

export interface ExtractedCompetitionData {
  title: string;
  organizer: string;
  category: string;
  description: string;
  registrationDeadline: string | null;
  eventDate: string | null;
  fee: string;
  prizePool: string;
  imageUrl: string | null;
}

const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY environment variable is not configured.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
};

export async function extractCompetitionFromHTML(
  htmlContent: string,
  sourceUrl: string
): Promise<ExtractedCompetitionData> {
  const ai = getGeminiClient();

  const prompt = `
You are an expert IT Competition Scraper & Parser. Analyze the web page content from ${sourceUrl} and extract structured competition details.

Instructions:
1. Extract official title, organizer name, primary category, clear description summary, registration deadline, event date, entry fee, prize pool, and cover/banner image URL.
2. Select the category from one of:
   - "Web Dev"
   - "Cyber Security"
   - "UI/UX"
   - "Competitive Programming"
   - "Data Science"
   - "AI/ML"
   - "Mobile Dev"
   - "Hackathon"
   - "Other"
3. Format registrationDeadline and eventDate strictly as ISO dates (YYYY-MM-DD or YYYY-MM-DDTHH:mm:ssZ). If not specified, return null.
4. If fee is free or 0, return "Free".
5. For prizePool, format with clear numbers and currency (e.g. "$10,000 USD", "Rp 50.000.000", "Certificates & Swag").

Web Page Content:
${htmlContent.slice(0, 16000)}
`;

  const response = await ai.models.generateContent({
    model: "gemini-3.6-flash",
    contents: prompt,
    config: {
      temperature: 0.1,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING, description: "Official competition title" },
          organizer: { type: Type.STRING, description: "Host organization, university, or tech company" },
          category: {
            type: Type.STRING,
            description: "Category: Web Dev, Cyber Security, UI/UX, Competitive Programming, Data Science, AI/ML, Mobile Dev, Hackathon, or Other"
          },
          description: { type: Type.STRING, description: "Detailed description of competition, track rules, and eligibility" },
          registrationDeadline: { type: Type.STRING, description: "ISO YYYY-MM-DD date string or null" },
          eventDate: { type: Type.STRING, description: "ISO YYYY-MM-DD event/final date string or null" },
          fee: { type: Type.STRING, description: "Registration fee status, e.g. Free, $25, etc." },
          prizePool: { type: Type.STRING, description: "Total prize pool or awards" },
          imageUrl: { type: Type.STRING, description: "Main logo or banner image URL if present, or null" },
        },
        required: ["title", "organizer", "category", "fee"],
      },
    },
  });

  const jsonText = response.text || "{}";
  const parsed = JSON.parse(jsonText);

  return {
    title: parsed.title || "IT Competition",
    organizer: parsed.organizer || "Community Host",
    category: parsed.category || "Hackathon",
    description: parsed.description || "An exciting IT competition for tech talents.",
    registrationDeadline: parsed.registrationDeadline || null,
    eventDate: parsed.eventDate || null,
    fee: parsed.fee || "Free",
    prizePool: parsed.prizePool || "Rewards & Badges",
    imageUrl: parsed.imageUrl || null,
  };
}
