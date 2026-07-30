"use client";

import React from "react";
import {
  Sparkles,
  Bot,
  Database,
  Plus,
  RefreshCw,
  Trophy,
  Terminal,
  BarChart3,
  Moon,
  Sun,
} from "lucide-react";

interface NavbarProps {
  totalCount: number;
  activeCount: number;
  totalPrizePoolSum: string;
  isDbConnected: boolean;
  onOpenScrapeModal: () => void;
  onOpenCronModal: () => void;
  onOpenAnalyticsModal: () => void;
  onOpenRecommendationModal?: () => void;
  onRefresh: () => void;
  isSyncing: boolean;
  isDarkMode: boolean;
  onToggleTheme: () => void;
}

export function Navbar({
  totalCount,
  activeCount,
  totalPrizePoolSum,
  isDbConnected,
  onOpenScrapeModal,
  onOpenCronModal,
  onOpenAnalyticsModal,
  onOpenRecommendationModal,
  onRefresh,
  isSyncing,
  isDarkMode,
  onToggleTheme,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          {/* Brand Logo & Name */}
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 p-0.5 shadow-lg shadow-indigo-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Trophy className="w-5 h-5 text-indigo-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold tracking-tight text-white font-sans">
                  IT Compete<span className="text-indigo-400">Hub</span>
                </h1>
                <span className="inline-flex items-center gap-1 text-[11px] font-mono font-medium px-2 py-0.5 rounded-full bg-indigo-500/10 text-indigo-300 border border-indigo-500/20">
                  <Bot className="w-3 h-3 text-indigo-400" /> AI Scraper
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Automated IT Competition Aggregator & Gemini AI Parser
              </p>
            </div>
          </div>

          {/* Quick Stats Badges */}
          <div className="hidden lg:flex items-center gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-slate-400">Active Competitions:</span>
              <span className="font-semibold text-emerald-300">{activeCount}</span>
              <span className="text-slate-600">/</span>
              <span className="text-slate-300">{totalCount} total</span>
            </div>

            <div className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 text-xs">
              <Database className="w-3.5 h-3.5 text-cyan-400" />
              <span className="text-slate-400">Engine:</span>
              <span className="font-mono text-xs text-cyan-300">
                {isDbConnected ? "Neon Postgres" : "Local Store"}
              </span>
            </div>
          </div>

          {/* Action CTAs */}
          <div className="flex items-center gap-2">
            
            {/* Theme Toggle */}
            <button
              onClick={onToggleTheme}
              title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
              className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-all text-xs font-medium flex items-center justify-center cursor-pointer"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-400" />}
            </button>

            {/* Analytics Modal Button */}
            <button
              onClick={onOpenAnalyticsModal}
              title="View Aggregator Analytics"
              className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-all text-xs font-medium flex items-center gap-1.5 cursor-pointer"
            >
              <BarChart3 className="w-4 h-4 text-indigo-400" />
              <span className="hidden md:inline font-medium">Stats</span>
            </button>

            {/* AI Recommender Button */}
            {onOpenRecommendationModal && (
              <button
                onClick={onOpenRecommendationModal}
                title="Get AI Competition Match Recommendations"
                className="px-3 py-2.5 rounded-xl bg-indigo-950/80 hover:bg-indigo-900/90 border border-indigo-500/30 text-indigo-300 hover:text-white transition-all text-xs font-medium flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <Sparkles className="w-4 h-4 text-indigo-400 animate-pulse" />
                <span className="hidden sm:inline font-medium">AI Match</span>
              </button>
            )}

            {/* Refresh Button */}
            <button
              onClick={onRefresh}
              disabled={isSyncing}
              title="Refresh competitions list"
              className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-all text-xs font-medium flex items-center justify-center disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${isSyncing ? "animate-spin text-indigo-400" : ""}`} />
            </button>

            {/* Cron Modal Button */}
            <button
              onClick={onOpenCronModal}
              className="px-3 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 hover:text-white transition-all text-xs font-medium flex items-center gap-1.5 cursor-pointer"
            >
              <Terminal className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden sm:inline">Cron API</span>
            </button>

            {/* Scrape URL Button */}
            <button
              onClick={onOpenScrapeModal}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-600/25 transition-all text-xs font-semibold flex items-center gap-2 whitespace-nowrap cursor-pointer active:scale-95"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span className="hidden sm:inline">Scrape URL</span>
            </button>
          </div>

        </div>
      </div>
    </header>
  );
}

