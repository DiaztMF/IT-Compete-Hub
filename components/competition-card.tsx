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
    <div className={`group relative flex flex-col justify-between rounded-2xl bg-surface border transition-all duration-300 hover:shadow-xl hover:shadow-accent/10 overflow-hidden ${
      statusInfo.urgency === "critical"
        ? "border-danger/50 hover:border-danger"
        : statusInfo.urgency === "warning"
        ? "border-warn/40 hover:border-warn"
        : "border-line hover:border-accent/40"
    }`}>
      {statusInfo.urgency === "critical" && (
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-danger via-warn to-danger z-20 animate-pulse" />
      )}
      
      {/* Top Banner / Image Header */}
      <div className="relative w-full h-44 overflow-hidden bg-surface-alt">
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
            <div className="z-10 flex flex-col items-center gap-2">
              <Trophy className={`w-10 h-10 ${categoryTheme.text} opacity-80`} />
              <span className={`text-xs font-mono tracking-wider font-semibold uppercase ${categoryTheme.text}`}>
                {competition.category}
              </span>
            </div>
          </div>
        )}

        {/* scrim: fixed dark in both themes, it exists to keep the badges legible over photography */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#0f172a] via-[#0f172a]/40 to-transparent" />

        {/* Floating Top Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
          {/* Category Badge */}
          <span className={`px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide border backdrop-blur-md shadow-sm ${categoryTheme.badgeBg}`}>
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
                className={`p-1.5 rounded-xl border backdrop-blur-md transition-colors cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 ${
                  isBookmarked
                    ? "bg-warn/15 text-warn border-warn/40"
                    : "bg-surface/70 text-fg-muted border-line hover:text-warn hover:bg-surface"
                }`}
              >
                <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? "fill-warn text-warn" : ""}`} />
              </button>
            )}

            {/* Status & Countdown Badge */}
            <span className={`px-2.5 py-1 rounded-full text-xs font-medium border backdrop-blur-md shadow-sm flex items-center gap-1.5 ${statusInfo.badgeClass}`}>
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
          <div className="flex items-center gap-1.5 text-xs text-accent-text font-medium">
            <Building2 className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">{competition.organizer}</span>
            {competition.isVerified && (
              <span title="Verified Competition Source">
                <ShieldCheck className="w-3.5 h-3.5 text-accent-text shrink-0" />
              </span>
            )}
          </div>

          {/* Title */}
          <h3 className="text-base font-bold text-fg line-clamp-2 leading-snug group-hover:text-accent-text transition-colors">
            {competition.title}
          </h3>

          {/* Description Preview */}
          <p className="text-xs text-fg-muted line-clamp-2 leading-relaxed">
            {competition.description || "Automated Gemini extracted competition summary."}
          </p>
        </div>

        {/* Key Metrics Grid */}
        <div className="pt-3 border-t border-line grid grid-cols-2 gap-2 text-xs">
          
          {/* Prize Pool */}
          <div className="bg-surface-alt p-2.5 rounded-xl border border-line">
            <div className="flex items-center gap-1 text-xs text-fg-muted mb-0.5">
              <Trophy className="w-3 h-3 text-warn" />
              <span>Prize Pool</span>
            </div>
            <p className="font-bold text-warn truncate">
              {competition.prizePool || "TBA"}
            </p>
          </div>

          {/* Registration Deadline */}
          <div className="bg-surface-alt p-2.5 rounded-xl border border-line">
            <div className="flex items-center gap-1 text-xs text-fg-muted mb-0.5">
              <Calendar className="w-3 h-3 text-accent-text" />
              <span>Deadline</span>
            </div>
            <p className="font-bold text-fg truncate">
              {formatDateString(competition.registrationDeadline)}
            </p>
          </div>

        </div>

      </div>

      {/* Card Footer Action Buttons */}
      <div className="px-5 pb-5 pt-1 flex items-center justify-between gap-2 border-t border-line mt-1">
        
        <div className="flex items-center gap-1.5">
          {/* Detail Dialog Button */}
          <button
            onClick={() => onOpenDetail(competition)}
            className="px-3 py-2 rounded-xl bg-surface-alt hover:bg-line text-fg-muted hover:text-fg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            <Info className="w-3.5 h-3.5 text-accent-text" />
            <span>Details</span>
          </button>

          {/* Share Button */}
          <button
            onClick={handleCopyLink}
            title="Copy URL"
            className="p-2 rounded-xl bg-surface-alt hover:bg-line border border-line text-fg-muted hover:text-fg transition-colors text-xs cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            <Share2 className="w-3.5 h-3.5" />
          </button>

          {/* AI Re-scrape Button */}
          <button
            onClick={() => onReScrape(competition.sourceUrl)}
            disabled={isReScraping}
            title="Re-scrape with Gemini AI parser"
            className="p-2 rounded-xl bg-surface-alt hover:bg-accent-soft border border-line hover:border-accent/25 text-fg-muted hover:text-accent-text transition-colors text-xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isReScraping ? "animate-spin text-accent-text" : ""}`} />
          </button>

          {onDelete && (
            <button
              onClick={() => onDelete(competition.id)}
              title="Delete from list"
              className="p-2 rounded-xl bg-surface-alt hover:bg-danger/10 border border-line hover:border-danger/50 text-fg-muted hover:text-danger transition-colors text-xs cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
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
          className="px-3.5 py-2 rounded-xl bg-accent hover:bg-accent/90 text-accent-fg text-xs font-semibold flex items-center gap-1.5 transition-colors shadow-sm cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
        >
          <span>Official Site</span>
          <ExternalLink className="w-3 h-3" />
        </a>

      </div>

    </div>
  );
}
