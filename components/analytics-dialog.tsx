"use client";

import React from "react";
import { Competition } from "@/db/schema";
import { getCompetitionStatus } from "@/lib/competition-utils";
import {
  X,
  BarChart3,
  Calendar,
  Layers,
  PieChart,
  Activity,
  Award,
} from "lucide-react";

interface AnalyticsDialogProps {
  isOpen: boolean;
  onClose: () => void;
  competitions: Competition[];
}

export function AnalyticsDialog({
  isOpen,
  onClose,
  competitions,
}: AnalyticsDialogProps) {
  if (!isOpen) return null;

  // Category breakdown
  const categoryCounts: Record<string, number> = {};
  let activeCount = 0;
  let closingSoonCount = 0;
  let freeCount = 0;

  competitions.forEach((comp) => {
    // Categories
    const cat = comp.category || "Other";
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;

    // Status
    const statusInfo = getCompetitionStatus(comp.registrationDeadline);
    if (statusInfo.status === "Active") activeCount++;
    if (statusInfo.status === "Closing Soon") closingSoonCount++;

    // Fee
    const feeStr = (comp.fee || "").toLowerCase();
    if (feeStr.includes("free") || feeStr.includes("gratis") || feeStr === "$0" || feeStr === "0") {
      freeCount++;
    }
  });

  const sortedCategories = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0f172a]/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-surface border border-line rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        
        {/* Modal Header */}
        <div className="p-6 border-b border-line bg-surface-alt flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-accent-soft text-accent-text border border-accent/25">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-fg">Competition Aggregator Analytics</h2>
              <p className="text-xs text-fg-muted">Real-time breakdown of aggregated IT competitions</p>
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

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm text-fg-muted">
          
          {/* Top Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 bg-surface-alt rounded-xl border border-line space-y-1">
              <div className="text-xs text-fg-muted flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-accent-text" /> Total Listings
              </div>
              <p className="text-xl font-extrabold text-fg">{competitions.length}</p>
            </div>

            <div className="p-4 bg-surface-alt rounded-xl border border-line space-y-1">
              <div className="text-xs text-fg-muted flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-ok" /> Active Now
              </div>
              <p className="text-xl font-extrabold text-ok">{activeCount + closingSoonCount}</p>
            </div>

            <div className="p-4 bg-surface-alt rounded-xl border border-line space-y-1">
              <div className="text-xs text-fg-muted flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-warn" /> Free Entry
              </div>
              <p className="text-xl font-extrabold text-warn">{freeCount}</p>
            </div>

            <div className="p-4 bg-surface-alt rounded-xl border border-line space-y-1">
              <div className="text-xs text-fg-muted flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-danger" /> Closing Soon
              </div>
              <p className="text-xl font-extrabold text-danger">{closingSoonCount}</p>
            </div>
          </div>

          {/* Category Distribution Progress Bars */}
          <div className="p-5 bg-surface-alt rounded-2xl border border-line space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-fg-muted flex items-center gap-2">
                <PieChart className="w-4 h-4 text-accent-text" /> Category Breakdown
              </h3>
              <span className="text-xs text-fg-subtle font-mono">{sortedCategories.length} Categories</span>
            </div>

            <div className="space-y-3">
              {sortedCategories.map(([category, count]) => {
                const percentage = Math.round((count / (competitions.length || 1)) * 100);
                return (
                  <div key={category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-fg">{category}</span>
                      <span className="font-mono text-fg-muted">{count} competitions ({percentage}%)</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-surface overflow-hidden">
                      <div
                        className="h-full rounded-full bg-accent transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-line bg-surface-alt flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl bg-accent hover:bg-accent/90 text-accent-fg text-xs font-semibold transition-colors cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
          >
            Close Analytics
          </button>
        </div>

      </div>
    </div>
  );
}
