"use client";

import React, { useState } from "react";
import { Competition } from "@/db/schema";
import { RecommendationResult } from "@/app/api/gemini/recommend/route";
import { toast } from "sonner";
import {
  Sparkles,
  X,
  Bot,
  Trophy,
  ExternalLink,
  ChevronRight,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";

interface RecommendationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  competitions: Competition[];
  onOpenDetail: (comp: Competition) => void;
}

const SKILL_PRESETS = [
  "⚡ Fullstack Next.js 15 & React 19",
  "🛡️ CTF, Cyber Security & Ethical Hacking",
  "🏆 Competitive Programming & Algorithms (ICPC/Codeforces)",
  "🤖 AI/ML & LLM Applications (Gemini/PyTorch)",
  "🎨 UI/UX & Product Design (Figma)",
  "📊 Data Science & Kaggle Analytics",
];

export function RecommendationDialog({
  isOpen,
  onClose,
  competitions,
  onOpenDetail,
}: RecommendationDialogProps) {
  const [userProfile, setUserProfile] = useState("Fullstack Web Developer with Next.js 15, React 19, TypeScript, and AI integrations");
  const [isLoading, setIsLoading] = useState(false);
  const [recommendations, setRecommendations] = useState<RecommendationResult[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  if (!isOpen) return null;

  const handleGetRecommendations = async (profileText?: string) => {
    const textToSubmit = profileText || userProfile;
    if (!textToSubmit.trim()) {
      toast.error("Please enter your tech skills or select a skill preset.");
      return;
    }

    setIsLoading(true);
    setHasSearched(true);
    const toastId = toast.loading("Gemini AI is analyzing active competitions for best match...");

    try {
      const res = await fetch("/api/gemini/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userProfile: textToSubmit,
          competitions,
        }),
      });

      const data = await res.json();

      if (res.ok && data.recommendations) {
        setRecommendations(data.recommendations);
        toast.success(`Found ${data.recommendations.length} AI competition matches!`, { id: toastId });
      } else {
        toast.error(`Error: ${data.error || "Failed to fetch recommendations"}`, { id: toastId });
      }
    } catch (err) {
      toast.error("Failed to connect to AI recommendation service.", { id: toastId });
    } finally {
      setIsLoading(false);
    }
  };

  const getMatchedComp = (sourceUrl: string) => {
    return competitions.find((c) => c.sourceUrl === sourceUrl);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0f172a]/60 backdrop-blur-sm animate-in fade-in duration-200">
      
      {/* Dialog Container */}
      <div className="relative w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl bg-surface border border-line shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="p-6 border-b border-line bg-surface-alt flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-accent-soft border border-accent/25 flex items-center justify-center text-accent-text">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-fg flex items-center gap-2">
                <span>AI Competition Recommender</span>
                <span className="px-2 py-0.5 rounded-full bg-accent-soft text-accent-text text-xs font-mono border border-accent/25">
                  Gemini 3.6 Flash
                </span>
              </h3>
              <p className="text-xs text-fg-muted">
                Describe your tech stack or interests to get personalized hackathon & contest matches.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close dialog"
            className="p-2 rounded-xl bg-surface-alt hover:bg-line text-fg-muted hover:text-fg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Dialog Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm">
          
          {/* Skill Profile Input Area */}
          <div className="space-y-3">
            <label className="text-xs font-semibold text-fg flex items-center justify-between">
              <span>Your Skills & Tech Preferences:</span>
              <span className="text-xs text-fg-subtle font-mono">e.g. React 19, Python, CTF, Algorithms</span>
            </label>

            <textarea
              value={userProfile}
              onChange={(e) => setUserProfile(e.target.value)}
              placeholder="e.g., Senior Frontend Engineer with experience in Next.js, Tailwind, and building AI tools..."
              rows={2}
              className="w-full px-4 py-3 rounded-xl bg-surface-alt border border-line focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:border-accent text-fg text-xs placeholder:text-fg-subtle transition-colors"
            />

            {/* Presets */}
            <div className="space-y-1.5">
              <span className="text-xs text-fg-muted font-medium">Quick Skill Presets:</span>
              <div className="flex flex-wrap gap-1.5">
                {SKILL_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    onClick={() => {
                      setUserProfile(preset);
                      handleGetRecommendations(preset);
                    }}
                    className="px-3 py-1 rounded-xl bg-surface-alt hover:bg-accent-soft border border-line hover:border-accent/25 text-fg-muted hover:text-accent-text text-xs font-medium transition-colors cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            {/* Action Submit Button */}
            <button
              onClick={() => handleGetRecommendations()}
              disabled={isLoading}
              className="w-full py-3 rounded-xl bg-accent hover:bg-accent/90 text-accent-fg text-xs font-semibold shadow-lg shadow-accent/20 transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Gemini AI Reranking Competitions...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Recommended Competitions</span>
                </>
              )}
            </button>
          </div>

          {/* Results List */}
          {hasSearched && (
            <div className="space-y-4 pt-4 border-t border-line">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-fg uppercase tracking-wider font-mono flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-warn" />
                  <span>AI Recommended Matches ({recommendations.length})</span>
                </h4>
              </div>

              {recommendations.length > 0 ? (
                <div className="space-y-3">
                  {recommendations.map((rec) => {
                    const comp = getMatchedComp(rec.sourceUrl);
                    if (!comp) return null;

                    return (
                      <div
                        key={rec.sourceUrl}
                        className="p-4 rounded-xl bg-surface-alt border border-line hover:border-accent/40 transition-colors flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 group"
                      >
                        <div className="space-y-1.5 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full bg-ok/15 border border-ok/30 text-ok text-xs font-bold font-mono">
                              {rec.matchScore}% Match
                            </span>
                            <span className="text-xs text-fg-subtle font-medium">
                              {comp.category} &bull; {comp.organizer}
                            </span>
                          </div>

                          <h5 className="text-sm font-bold text-fg group-hover:text-accent-text transition-colors">
                            {comp.title}
                          </h5>

                          <p className="text-xs text-fg-muted flex items-start gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-accent-text shrink-0 mt-0.5" />
                            <span>{rec.matchReason}</span>
                          </p>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-center">
                          <button
                            onClick={() => {
                              onClose();
                              onOpenDetail(comp);
                            }}
                            className="px-3 py-2 rounded-xl bg-surface-alt hover:bg-line border border-line text-fg-muted hover:text-fg text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
                          >
                            <span>Details</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>

                          <a
                            href={comp.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-xl bg-accent hover:bg-accent/90 text-accent-fg text-xs font-semibold transition-colors cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
                            title="Open Official Site"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="p-8 text-center bg-surface-alt rounded-xl border border-line text-fg-subtle text-xs">
                  No direct matching competitions found for this query. Try choosing another skill preset above.
                </div>
              )}
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
