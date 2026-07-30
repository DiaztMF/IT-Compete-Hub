import { Competition } from "@/db/schema";

export interface SemanticRelevance {
  score: number;
  matchReason: string;
}

export interface RankedCompetition {
  competition: Competition;
  relevance: SemanticRelevance;
}

export function calculateSemanticRelevance(query: string, item: Competition): SemanticRelevance {
  if (!query || !query.trim()) {
    return {
      score: 0,
      matchReason: "No search query provided.",
    };
  }

  const queryTerms = query.toLowerCase().split(/\s+/).filter((t) => t.length > 1);
  if (queryTerms.length === 0) {
    return {
      score: 0,
      matchReason: "No search query provided.",
    };
  }

  const targetText = `${item.title} ${item.category} ${item.organizer} ${item.description || ""}`.toLowerCase();

  const matchedTerms: string[] = [];
  let score = 50; // base score for candidate evaluation

  for (const term of queryTerms) {
    if (targetText.includes(term)) {
      matchedTerms.push(term);
      score += 15;
    }
  }

  if (score > 99) score = 99;

  if (matchedTerms.length > 0) {
    return {
      score,
      matchReason: `Direct match for query concepts: ${matchedTerms.join(", ")}.`,
    };
  }

  return {
    score: 30,
    matchReason: `General match in ${item.category} domain.`,
  };
}

export function filterBySemanticQuery(query: string, items: Competition[]): RankedCompetition[] {
  if (!query || !query.trim() || !items || items.length === 0) {
    return items.map((c) => ({
      competition: c,
      relevance: { score: 50, matchReason: "All items active." },
    }));
  }

  return items
    .map((item) => ({
      competition: item,
      relevance: calculateSemanticRelevance(query, item),
    }))
    .filter((ranked) => ranked.relevance.score > 40)
    .sort((a, b) => b.relevance.score - a.relevance.score);
}
