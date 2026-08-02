"use client";

import React, { useState } from "react";
import {
  X,
  Globe,
  Sparkles,
  Bot,
  Database,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ArrowRight,
  ExternalLink,
  Code2,
  Shield,
  Trophy,
} from "lucide-react";

interface ScrapeDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onScrapeSubmit: (url: string) => Promise<boolean>;
}

const SAMPLE_PRESETS = [
  {
    name: "Devpost AI Hackathons",
    url: "https://devpost.com/hackathons",
    category: "AI/ML",
  },
  {
    name: "CTFtime Security Events",
    url: "https://ctftime.org/event/list/",
    category: "Cyber Security",
  },
  {
    name: "Kaggle Data Competitions",
    url: "https://kaggle.com/competitions",
    category: "Data Science",
  },
  {
    name: "Codeforces Contests",
    url: "https://codeforces.com/contests",
    category: "Competitive Programming",
  },
  {
    name: "Unstop Global Contests",
    url: "https://unstop.com/hackathons",
    category: "Web Dev",
  },
  {
    name: "HackerEarth Challenges",
    url: "https://hackerearth.com/challenges",
    category: "AI/ML",
  },
];

export function ScrapeDialog({
  isOpen,
  onClose,
  onScrapeSubmit,
}: ScrapeDialogProps) {
  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [activeStep, setActiveStep] = useState<number>(0); // 0: idle, 1: fetching, 2: cleaning, 3: gemini, 4: saving, 5: done
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (targetUrl: string) => {
    if (!targetUrl.trim()) return;
    setIsLoading(true);
    setErrorMsg(null);
    setActiveStep(1);

    try {
      // Simulate step progress feedback
      const timer2 = setTimeout(() => setActiveStep(2), 600);
      const timer3 = setTimeout(() => setActiveStep(3), 1200);

      const success = await onScrapeSubmit(targetUrl.trim());

      clearTimeout(timer2);
      clearTimeout(timer3);

      if (success) {
        setActiveStep(4);
        setTimeout(() => {
          setIsLoading(false);
          setActiveStep(0);
          setUrl("");
          onClose();
        }, 800);
      } else {
        setIsLoading(false);
        setActiveStep(0);
      }
    } catch (err: unknown) {
      setIsLoading(false);
      setActiveStep(0);
      setErrorMsg(err instanceof Error ? err.message : "Failed to scrape URL");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-300/20 dark:border-indigo-500/20">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Manual URL AI Scraper</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Extract & store competition details from any website via Gemini AI
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={isLoading}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 text-sm">
          
          {/* Preset Buttons */}
          <div className="space-y-2">
            <label className="text-xs font-mono font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wider">
              Quick Test Presets
            </label>
            <div className="grid grid-cols-2 gap-2">
              {SAMPLE_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  disabled={isLoading}
                  onClick={() => {
                    setUrl(preset.url);
                  }}
                  className="p-2.5 text-left rounded-xl bg-slate-50 dark:bg-slate-950/60 hover:bg-slate-100 dark:hover:hover:bg-slate-800 border border-slate-200/80 dark:border-slate-800/80 hover:border-indigo-300/40 dark:hover:border-indigo-500/40 transition-all group cursor-pointer disabled:opacity-50"
                >
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 group-hover:text-indigo-700 dark:group-hover:group-hover:text-indigo-300">
                    {preset.name}
                  </div>
                  <div className="text-[11px] font-mono text-slate-500 dark:text-slate-500 truncate">
                    {preset.url}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Form Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit(url);
            }}
            className="space-y-4"
          >
            <div className="space-y-2">
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                Target Competition Web URL
              </label>
              <div className="relative">
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example-competition.com/hackathon-2026"
                  required
                  disabled={isLoading}
                  className="w-full px-4 py-3 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 font-mono text-xs"
                />
              </div>
            </div>

            {/* Error banner */}
            {errorMsg && (
              <div className="p-3 bg-red-950/50 border border-red-800/50 rounded-xl text-xs text-red-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Step Progress Visualizer when loading */}
            {isLoading && (
              <div className="p-4 bg-slate-50 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 rounded-xl space-y-3">
                <div className="text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-400 flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Gemini AI Extraction Pipeline Running...
                </div>

                <div className="space-y-2 text-xs">
                  <div className={`flex items-center gap-2 ${activeStep >= 1 ? "text-slate-800 dark:text-slate-200" : "text-slate-600"}`}>
                    <CheckCircle2 className={`w-3.5 h-3.5 ${activeStep >= 1 ? "text-emerald-400" : "text-slate-700"}`} />
                    <span>1. Fetching web HTML DOM</span>
                  </div>

                  <div className={`flex items-center gap-2 ${activeStep >= 2 ? "text-slate-800 dark:text-slate-200" : "text-slate-600"}`}>
                    <CheckCircle2 className={`w-3.5 h-3.5 ${activeStep >= 2 ? "text-emerald-400" : "text-slate-700"}`} />
                    <span>2. Stripping tags & cleaning text with Cheerio</span>
                  </div>

                  <div className={`flex items-center gap-2 ${activeStep >= 3 ? "text-slate-800 dark:text-slate-200" : "text-slate-600"}`}>
                    <CheckCircle2 className={`w-3.5 h-3.5 ${activeStep >= 3 ? "text-indigo-600 dark:text-indigo-400 animate-pulse" : "text-slate-700"}`} />
                    <span>3. Running Gemini 3.6 Flash Structured Parser</span>
                  </div>

                  <div className={`flex items-center gap-2 ${activeStep >= 4 ? "text-slate-800 dark:text-slate-200" : "text-slate-600"}`}>
                    <CheckCircle2 className={`w-3.5 h-3.5 ${activeStep >= 4 ? "text-emerald-400" : "text-slate-700"}`} />
                    <span>4. Storing / Upserting into Neon Postgres DB</span>
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isLoading || !url.trim()}
                className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Extracting...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Scrape & Extract</span>
                  </>
                )}
              </button>
            </div>
          </form>

        </div>

      </div>
    </div>
  );
}
