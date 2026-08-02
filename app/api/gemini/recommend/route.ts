import { NextResponse } from "next/server";
import { GoogleGenAI, Type } from "@google/genai";
import { Competition } from "@/db/schema";

export const dynamic = "force-dynamic";

export interface RecommendationResult {
  sourceUrl: string;
  matchScore: number;
  matchReason: string;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userProfile, competitions }: { userProfile: string; competitions: Competition[] } = body;

    if (!userProfile || !userProfile.trim()) {
      return NextResponse.json({ error: "User profile or skills prompt is required." }, { status: 400 });
    }

    if (!competitions || competitions.length === 0) {
      return NextResponse.json({ recommendations: [] });
    }

    const apiKey = process.env.GEMINI_API_KEY;

    // Fallback heuristic scoring if no GEMINI_API_KEY
    if (!apiKey) {
      const q = userProfile.toLowerCase();
      const recommendations: RecommendationResult[] = competitions.map((c) => {
        let score = 70;
        const text = `${c.title} ${c.category} ${c.description} ${c.organizer}`.toLowerCase();
        
        const matches = q.split(/\s+/).filter((word) => word.length > 2 && text.includes(word));
        score += matches.length * 8;
        if (score > 98) score = 98;

        return {
          sourceUrl: c.sourceUrl,
          matchScore: score,
          matchReason: matches.length > 0
            ? `Matches your keywords: ${matches.join(", ")}.`
            : `Matches ${c.category} competition domain.`,
        };
      }).sort((a, b) => b.matchScore - a.matchScore).slice(0, 4);

      return NextResponse.json({ recommendations });
    }

    // Call Gemini 3.6 Flash / 2.5 Flash for intelligent match reasoning
    const ai = new GoogleGenAI({ apiKey });

    const prompt = `
You are an AI Career & Hackathon Coach for IT Compete Hub.
A user provided their tech skills and interest profile: "${userProfile}".

Analyze the following list of active IT competitions and evaluate which ones match the user best.
Assign a matchScore (0 to 100) and a concise 1-sentence matchReason explaining why this competition suits their skills.

Competitions List:
${JSON.stringify(competitions.map((c) => ({
  sourceUrl: c.sourceUrl,
  title: c.title,
  category: c.category,
  organizer: c.organizer,
  description: c.description,
  prizePool: c.prizePool,
})))}
`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: prompt,
      config: {
        temperature: 0.2,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  sourceUrl: { type: Type.STRING },
                  matchScore: { type: Type.NUMBER },
                  matchReason: { type: Type.STRING },
                },
                required: ["sourceUrl", "matchScore", "matchReason"],
              },
            },
          },
          required: ["recommendations"],
        },
      },
    });

    const jsonText = response.text || "{}";
    const parsed = JSON.parse(jsonText);

    return NextResponse.json({
      recommendations: parsed.recommendations || [],
    });
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : "Failed to compute recommendations.";
    console.error("Gemini Recommendation Error:", error);
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
