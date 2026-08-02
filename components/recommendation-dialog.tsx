"use client";

import React, { useState } from "react";
import { Competition } from "@/db/schema";
import { RecommendationResult } from "@/app/api/gemini/recommend/route";
import { toast } from "sonner";
import {
  Sparkles,
  X,
  Bot,
  Zap,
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      
      {/* Dialog Container */}
      <div className="relative w-full max-w-3xl max-h-[90vh] flex flex-col rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-200/80 dark:border-slate-800/80 bg-gradient-to-r from-slate-900 via-indigo-950/30 to-slate-900 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 border border-indigo-300/20 dark:border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <span>AI Competition Recommender</span>
                <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 text-[10px] font-mono border border-indigo-300/30 dark:border-indigo-500/30">
                  Gemini 3.6 Flash
                </span>
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Describe your tech stack or interests to get personalized hackathon & contest matches.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-100/60 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:hover:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Dialog Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          
          {/* Skill Profile Input Area */}
          <div className="space-y-3">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between">
              <span>Your Skills & Tech Preferences:</span>
              <span className="text-[11px] text-slate-500 dark:text-slate-500">e.g. React 19, Python, CTF, Algorithms</span>
            </label>

            <textarea
              value={userProfile}
              onChange={(e) => setUserProfile(e.target.value)}
              placeholder="e.g., Senior Frontend Engineer with experience in Next.js, Tailwind, and building AI tools..."
              rows={2}
              className="w-full px-4 py-3 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:border-indigo-500 text-slate-800 dark:text-slate-200 text-xs placeholder:text-slate-600 focus:outline-none transition-colors"
            />

            {/* Presets */}
            <div className="space-y-1.5">
              <span className="text-[11px] text-slate-600 dark:text-slate-400 font-medium">Quick Skill Presets:</span>
              <div className="flex flex-wrap gap-1.5">
                {SKILL_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    onClick={() => {
                      setUserProfile(preset);
                      handleGetRecommendations(preset);
                    }}
                    className="px-2.5 py-1 rounded-xl bg-slate-100/60 dark:bg-slate-800/60 hover:bg-indigo-50/80 dark:hover:bg-indigo-950/80 border border-slate-200 dark:border-slate-800 hover:border-indigo-300/40 dark:hover:border-indigo-500/40 text-slate-700 dark:text-slate-300 hover:text-indigo-700 dark:hover:hover:text-indigo-300 text-[11px] font-medium transition-all cursor-pointer"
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
              className="w-full py-3 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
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
            <div className="space-y-4 pt-4 border-t border-slate-200/80 dark:border-slate-800/80">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider font-mono flex items-center gap-2">
                  <Trophy className="w-4 h-4 text-amber-600 dark:text-amber-400" />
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
                        className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-950/70 border border-slate-200 dark:border-slate-800 hover:border-indigo-300/40 dark:hover:border-indigo-500/40 transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 group"
                      >
                        <div className="space-y-1.5 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[11px] font-bold">
                              {rec.matchScore}% Match
                            </span>
                            <span className="text-[11px] text-slate-600 dark:text-slate-400 font-medium">
                              {comp.category} &bull; {comp.organizer}
                            </span>
                          </div>

                          <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-indigo-700 dark:group-hover:group-hover:text-indigo-300 transition-colors">
                            {comp.title}
                          </h5>

                          <p className="text-xs text-slate-600 dark:text-slate-400 flex items-start gap-1.5">
                            <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                            <span>{rec.matchReason}</span>
                          </p>
                        </div>

                        <div className="flex items-center gap-2 self-end sm:self-center">
                          <button
                            onClick={() => {
                              onClose();
                              onOpenDetail(comp);
                            }}
                            className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <span>Details</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>

                          <a
                            href={comp.sourceUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="p-2 rounded-xl bg-indigo-600/80 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors cursor-pointer"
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
                <div className="p-8 text-center bg-slate-50 dark:bg-slate-950/40 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 text-xs">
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
