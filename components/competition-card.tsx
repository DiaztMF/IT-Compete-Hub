"use client";

import React, { useState } from "react";
import { Competition } from "@/db/schema";
import {
  getCategoryTheme,
  getCompetitionStatus,
  formatDateString,
} from "@/lib/competition-utils";
import { toast } from "sonner";
import {
  Calendar,
  Trophy,
  ExternalLink,
  ShieldCheck,
  RefreshCw,
  Info,
  Clock,
  Building2,
  Bookmark,
  Share2,
  Trash2,
} from "lucide-react";

interface CompetitionCardProps {
  competition: Competition;
  onOpenDetail: (comp: Competition) => void;
  onReScrape: (url: string) => void;
  onDelete?: (id: number) => void;
  isReScraping?: boolean;
  isBookmarked?: boolean;
  onToggleBookmark?: (comp: Competition) => void;
}

export function CompetitionCard({
  competition,
  onOpenDetail,
  onReScrape,
  onDelete,
  isReScraping = false,
  isBookmarked = false,
  onToggleBookmark,
}: CompetitionCardProps) {
  const [imageError, setImageError] = useState(false);

  const categoryTheme = getCategoryTheme(competition.category);
  const statusInfo = getCompetitionStatus(competition.registrationDeadline);

  // Fallback image gradient if image missing or errored
  const hasImage = competition.imageUrl && !imageError;

  const handleCopyLink = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (navigator.clipboard) {
      navigator.clipboard.writeText(competition.sourceUrl);
      toast.success("Competition URL copied to clipboard!");
    }
  };

  return (
    <div className={`group relative flex flex-col justify-between rounded-2xl bg-white/90 dark:bg-slate-900/90 border transition-all duration-300 hover:shadow-xl hover:shadow-indigo-500/5 overflow-hidden ${
      statusInfo.urgency === "critical"
        ? "border-rose-300/50 dark:border-rose-500/50 hover:border-rose-400"
        : statusInfo.urgency === "warning"
        ? "border-amber-500/40 hover:border-amber-400"
        : "border-slate-200/80 dark:border-slate-800/80 hover:border-indigo-300/40 dark:hover:border-indigo-500/40"
    }`}>
      {statusInfo.urgency === "critical" && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 via-amber-500 to-rose-500 z-20 animate-pulse" />
      )}
      
      {/* Top Banner / Image Header */}
      <div className="relative w-full h-44 overflow-hidden bg-slate-50 dark:bg-slate-950">
        {hasImage ? (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={competition.imageUrl!}
            alt={competition.title}
            onError={() => setImageError(true)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90 group-hover:opacity-100"
          />
        ) : (
          <div className={`w-full h-full ${categoryTheme.bg} flex items-center justify-center p-6 text-center relative overflow-hidden`}>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.15),transparent_70%)]" />
            <div className="z-10 flex flex-col items-center gap-2">
              <Trophy className={`w-10 h-10 ${categoryTheme.text} opacity-80`} />
              <span className={`text-xs font-mono tracking-wider font-semibold uppercase ${categoryTheme.text}`}>
                {competition.category}
              </span>
            </div>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/40 to-transparent" />

        {/* Floating Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          {/* Category Badge */}
          <span className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold tracking-wide border backdrop-blur-md shadow-sm ${categoryTheme.badgeBg}`}>
            {competition.category}
          </span>

          <div className="flex items-center gap-1.5">
            {/* Bookmark button */}
            {onToggleBookmark && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleBookmark(competition);
                }}
                title={isBookmarked ? "Remove Bookmark" : "Bookmark Competition"}
                className={`p-1.5 rounded-lg border backdrop-blur-md transition-all cursor-pointer ${
                  isBookmarked
                    ? "bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-500/40 shadow-sm"
                    : "bg-slate-50 dark:bg-slate-950/60 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-800 hover:text-white hover:bg-white/80 dark:hover:bg-slate-900/80"
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? "fill-amber-400 text-amber-600 dark:text-amber-400" : ""}`} />
              </button>
            )}

            {/* Status & Countdown Badge */}
            <span className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border backdrop-blur-md shadow-sm flex items-center gap-1.5 ${statusInfo.badgeClass}`}>
              <Clock className="w-3 h-3" />
              <span>{statusInfo.label}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Card Content Body */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        
        <div className="space-y-2">
          {/* Organizer */}
          <div className="flex items-center gap-1.5 text-xs text-indigo-600 dark:text-indigo-400 font-medium">
            <Building2 className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{competition.organizer}</span>
            {competition.isVerified && (
              <span title="Verified Competition Source">
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
              </span>
            )}
          </div>

          {/* Title */}
          <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 line-clamp-2 leading-snug group-hover:text-indigo-700 dark:group-hover:group-hover:text-indigo-300 transition-colors">
            {competition.title}
          </h3>

          {/* Description Preview */}
          <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
            {competition.description || "Automated Gemini extracted competition summary."}
          </p>
        </div>

        {/* Key Metrics Grid */}
        <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800/80 grid grid-cols-2 gap-2 text-xs">
          
          {/* Prize Pool */}
          <div className="bg-slate-50 dark:bg-slate-950/60 p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-800/60">
            <div className="flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-400 mb-0.5">
              <Trophy className="w-3 h-3 text-amber-600 dark:text-amber-400" />
              <span>Prize Pool</span>
            </div>
            <p className="font-bold text-amber-600 dark:text-amber-300 truncate">
              {competition.prizePool || "TBA"}
            </p>
          </div>

          {/* Registration Deadline */}
          <div className="bg-slate-50 dark:bg-slate-950/60 p-2.5 rounded-xl border border-slate-200/60 dark:border-slate-800/60">
            <div className="flex items-center gap-1 text-[11px] text-slate-600 dark:text-slate-400 mb-0.5">
              <Calendar className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
              <span>Deadline</span>
            </div>
            <p className="font-bold text-slate-800 dark:text-slate-200 truncate">
              {formatDateString(competition.registrationDeadline)}
            </p>
          </div>

        </div>

      </div>

      {/* Card Footer Action Buttons */}
      <div className="px-5 pb-5 pt-1 flex items-center justify-between gap-2 border-t border-slate-200/50 dark:border-slate-800/50 mt-1">
        
        <div className="flex items-center gap-1.5">
          {/* Detail Dialog Button */}
          <button
            onClick={() => onOpenDetail(competition)}
            className="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <Info className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
            <span>Details</span>
          </button>

          {/* Share Button */}
          <button
            onClick={handleCopyLink}
            title="Copy URL"
            className="p-2 rounded-xl bg-slate-50 dark:bg-slate-900/50 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700/50 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-all text-xs cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5" />
          </button>

          {/* AI Re-scrape Button */}
          <button
            onClick={() => onReScrape(competition.sourceUrl)}
            disabled={isReScraping}
            title="Re-scrape with Gemini AI parser"
            className="p-2 rounded-xl bg-slate-50 dark:bg-slate-900/50 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 border border-slate-200 dark:border-slate-700/50 hover:border-indigo-200 dark:hover:border-indigo-800 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-300 transition-all text-xs cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isReScraping ? "animate-spin text-indigo-500 dark:text-indigo-400" : ""}`} />
          </button>

          {onDelete && (
            <button
              onClick={() => onDelete(competition.id)}
              title="Delete from list"
              className="p-2 rounded-xl bg-slate-50 dark:bg-slate-900/50 hover:bg-red-50 dark:hover:bg-red-950/50 border border-slate-200 dark:border-slate-700/50 hover:border-red-200 dark:hover:border-red-800/50 text-slate-500 hover:text-red-600 dark:hover:text-red-400 transition-all text-xs cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Official Source Link */}
        <a
          href={competition.sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
        >
          <span>Official Site</span>
          <ExternalLink className="w-3 h-3" />
        </a>

      </div>

    </div>
  );
}

