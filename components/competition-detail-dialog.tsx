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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 flex items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`px-2.5 py-0.5 rounded-md text-xs font-semibold border ${categoryTheme.badgeBg}`}>
                {competition.category}
              </span>
              <span className={`px-2.5 py-0.5 rounded-md text-xs font-medium border flex items-center gap-1 ${statusInfo.badgeClass}`}>
                <Clock className="w-3 h-3" />
                <span>{statusInfo.label}</span>
              </span>
              {competition.isVerified && (
                <span className="px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-700 dark:text-indigo-300 border border-indigo-300/20 dark:border-indigo-500/20 text-xs font-medium flex items-center gap-1">
                  <ShieldCheck className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
                  Verified
                </span>
              )}
            </div>
            <h2 className="text-xl font-bold text-white leading-snug">
              {competition.title}
            </h2>
            <div className="flex items-center gap-1.5 text-sm text-indigo-600 dark:text-indigo-400">
              <Building2 className="w-4 h-4 shrink-0" />
              <span>Hosted by {competition.organizer}</span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-white hover:bg-slate-200 dark:hover:hover:bg-slate-700 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm text-slate-700 dark:text-slate-300">
          
          {/* Key Facts Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-3 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1 mb-1">
                <Trophy className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" /> Prize Pool
              </div>
              <p className="font-bold text-amber-600 dark:text-amber-300 text-sm">{competition.prizePool || "TBA"}</p>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1 mb-1">
                <Calendar className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> Registration Deadline
              </div>
              <p className="font-bold text-slate-900 dark:text-slate-100 text-sm">{formatDateString(competition.registrationDeadline)}</p>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1 mb-1">
                <Calendar className="w-3.5 h-3.5 text-cyan-600 dark:text-cyan-400" /> Main Event Date
              </div>
              <p className="font-bold text-slate-900 dark:text-slate-100 text-sm">{formatDateString(competition.eventDate)}</p>
            </div>

            <div className="p-3 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-200 dark:border-slate-800">
              <div className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1 mb-1">
                <DollarSign className="w-3.5 h-3.5 text-emerald-400" /> Entry Fee
              </div>
              <p className="font-bold text-emerald-600 dark:text-emerald-300 text-sm">{competition.fee || "Free"}</p>
            </div>
          </div>

          {/* Calendar Sync Shortcuts */}
          <div className="p-3.5 bg-slate-50 dark:bg-slate-950/50 rounded-xl border border-slate-200/80 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs">
              <Calendar className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
              <span className="text-slate-700 dark:text-slate-300 font-medium">Add Deadline to Calendar:</span>
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <a
                href={googleCalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-indigo-50/80 dark:bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-800/60 text-indigo-700 dark:text-indigo-300 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Google Calendar</span>
              </a>
              <button
                onClick={() => downloadIcsFile(competition)}
                className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>iCal (.ics)</span>
              </button>
            </div>
          </div>

          {/* Description Section */}
          <div className="space-y-2">
            <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> Gemini AI Extracted Overview
            </h3>
            <div className="p-4 bg-slate-50 dark:bg-slate-950/40 rounded-xl border border-slate-200/80 dark:border-slate-800/80 leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-line">
              {competition.description || "No detailed description extracted."}
            </div>
          </div>

          {/* Metadata & Source Link */}
          <div className="space-y-2 pt-2 border-t border-slate-200/80 dark:border-slate-800/80">
            <div className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-2">
              <Link2 className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
              <span className="font-mono">Source URL:</span>
              <a
                href={competition.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-indigo-600 dark:text-indigo-400 hover:underline truncate max-w-md"
              >
                {competition.sourceUrl}
              </a>
            </div>

            <div className="text-xs text-slate-500 dark:text-slate-500 font-mono flex items-center justify-between">
              <span>Last Scraped: {competition.lastScrapedAt ? new Date(competition.lastScrapedAt).toLocaleString() : "Recently"}</span>
              <button
                onClick={handleCopyLink}
                className="text-slate-600 dark:text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
              >
                <Share2 className="w-3 h-3" /> Copy URL
              </button>
            </div>
          </div>

        </div>

        {/* Modal Footer Actions */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 flex items-center justify-between gap-3">
          <button
            onClick={() => {
              onReScrape(competition.sourceUrl);
              onClose();
            }}
            className="px-4 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
            <span>Re-Parse with Gemini</span>
          </button>

          <a
            href={competition.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold flex items-center gap-2 transition-all shadow-lg shadow-indigo-600/25 cursor-pointer"
          >
            <span>Visit Official Website</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

      </div>
    </div>
  );
}

