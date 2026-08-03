"use client";

import React from "react";
import { Competition } from "@/db/schema";
import {
  getCategoryTheme,
  getCompetitionStatus,
  formatDateString,
  getGoogleCalendarUrl,
  downloadIcsFile,
} from "@/lib/competition-utils";
import { toast } from "sonner";
import {
  X,
  Calendar,
  Trophy,
  ExternalLink,
  Building2,
  ShieldCheck,
  Clock,
  Sparkles,
  DollarSign,
  Link2,
  Download,
  Share2,
} from "lucide-react";

interface CompetitionDetailDialogProps {
  competition: Competition | null;
  onClose: () => void;
  onReScrape: (url: string) => void;
}

export function CompetitionDetailDialog({
  competition,
  onClose,
  onReScrape,
}: CompetitionDetailDialogProps) {
  if (!competition) return null;

  const categoryTheme = getCategoryTheme(competition.category);
  const statusInfo = getCompetitionStatus(competition.registrationDeadline);

  const googleCalUrl = getGoogleCalendarUrl(competition);

  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(competition.sourceUrl);
      toast.success("Source URL copied to clipboard!");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0f172a]/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-surface border border-line rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        
        {/* Modal Header */}
        <div className="p-6 border-b border-line bg-surface-alt flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${categoryTheme.badgeBg}`}>
                {competition.category}
              </span>
              <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border flex items-center gap-1 ${statusInfo.badgeClass}`}>
                <Clock className="w-3 h-3" />
                <span>{statusInfo.label}</span>
              </span>
              {competition.isVerified && (
                <span className="px-2.5 py-0.5 rounded-full bg-accent-soft text-accent-text border border-accent/25 text-xs font-medium flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-accent-text" />
                  Verified
                </span>
              )}
            </div>
            <h2 className="text-xl font-bold text-fg leading-snug">
              {competition.title}
            </h2>
            <div className="flex items-center gap-1.5 text-sm text-accent-text font-medium">
              <Building2 className="w-4 h-4 shrink-0" />
              <span>Hosted by {competition.organizer}</span>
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

        {/* Modal Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm text-fg-muted">
          
          {/* Key Facts Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 bg-surface-alt rounded-xl border border-line">
              <div className="text-xs text-fg-muted flex items-center gap-1 mb-1">
                <Trophy className="w-3.5 h-3.5 text-warn" /> Prize Pool
              </div>
              <p className="font-bold text-warn text-sm">{competition.prizePool || "TBA"}</p>
            </div>

            <div className="p-3 bg-surface-alt rounded-xl border border-line">
              <div className="text-xs text-fg-muted flex items-center gap-1 mb-1">
                <Calendar className="w-3.5 h-3.5 text-accent-text" /> Registration Deadline
              </div>
              <p className="font-bold text-fg text-sm">{formatDateString(competition.registrationDeadline)}</p>
            </div>

            <div className="p-3 bg-surface-alt rounded-xl border border-line">
              <div className="text-xs text-fg-muted flex items-center gap-1 mb-1">
                <Calendar className="w-3.5 h-3.5 text-accent-text" /> Main Event Date
              </div>
              <p className="font-bold text-fg text-sm">{formatDateString(competition.eventDate)}</p>
            </div>

            <div className="p-3 bg-surface-alt rounded-xl border border-line">
              <div className="text-xs text-fg-muted flex items-center gap-1 mb-1">
                <DollarSign className="w-3.5 h-3.5 text-ok" /> Entry Fee
              </div>
              <p className="font-bold text-ok text-sm">{competition.fee || "Free"}</p>
            </div>
          </div>

          {/* Calendar Sync Shortcuts */}
          <div className="p-3.5 bg-surface-alt rounded-xl border border-line flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs">
              <Calendar className="w-4 h-4 text-accent-text shrink-0" />
              <span className="text-fg-muted font-medium">Add Deadline to Calendar:</span>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <a
                href={googleCalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-xl bg-accent-soft hover:bg-accent/15 border border-accent/25 text-accent-text text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Google Calendar</span>
              </a>
              <button
                onClick={() => downloadIcsFile(competition)}
                className="px-3 py-1.5 rounded-xl bg-surface-alt hover:bg-line border border-line text-fg-muted hover:text-fg text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
              >
                <Download className="w-3.5 h-3.5" />
                <span>iCal (.ics)</span>
              </button>
            </div>
          </div>

          {/* Description Section */}
          <div className="space-y-2">
            <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-fg-muted flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-accent-text" /> Gemini AI Extracted Overview
            </h3>
            <div className="p-4 bg-surface-alt rounded-xl border border-line leading-relaxed text-fg whitespace-pre-line">
              {competition.description || "No detailed description extracted."}
            </div>
          </div>

          {/* Metadata & Source Link */}
          <div className="space-y-2 pt-2 border-t border-line">
            <div className="text-xs text-fg-muted flex items-center gap-2">
              <Link2 className="w-3.5 h-3.5 text-accent-text" />
              <span className="font-mono">Source URL:</span>
              <a
                href={competition.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-accent-text hover:underline truncate max-w-md"
              >
                {competition.sourceUrl}
              </a>
            </div>

            <div className="text-xs text-fg-subtle font-mono flex items-center justify-between">
              <span>Last Scraped: {competition.lastScrapedAt ? new Date(competition.lastScrapedAt).toLocaleString() : "Recently"}</span>
              <button
                onClick={handleCopyLink}
                className="text-fg-subtle hover:text-accent-text flex items-center gap-1 cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 rounded-xl px-1"
              >
                <Share2 className="w-3 h-3" /> Copy URL
              </button>
            </div>
          </div>

        </div>

        {/* Modal Footer Actions */}
        <div className="p-4 border-t border-line bg-surface-alt flex items-center justify-between gap-3">
          <button
            onClick={() => {
              onReScrape(competition.sourceUrl);
              onClose();
            }}
            className="px-4 py-2.5 rounded-xl bg-surface-alt hover:bg-line border border-line text-fg-muted hover:text-fg text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            <Sparkles className="w-3.5 h-3.5 text-accent-text" />
            <span>Re-Parse with Gemini</span>
          </button>

          <a
            href={competition.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-3 rounded-xl bg-accent hover:bg-accent/90 text-accent-fg text-xs font-semibold flex items-center gap-2 transition-colors shadow-lg shadow-accent/20 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            <span>Visit Official Website</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

      </div>
    </div>
  );
}
