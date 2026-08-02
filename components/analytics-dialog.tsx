"use client";

import React from "react";
import { Competition } from "@/db/schema";
import { getCompetitionStatus } from "@/lib/competition-utils";
import {
  X,
  BarChart3,
  Trophy,
  Calendar,
  Layers,
  DollarSign,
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
  let paidCount = 0;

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
    } else {
      paidCount++;
    }
  });

  const sortedCategories = Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-300/20 dark:border-indigo-500/20 text-indigo-600 dark:text-indigo-400">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Competition Aggregator Analytics</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">Real-time breakdown of aggregated IT competitions</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1 text-sm text-slate-700 dark:text-slate-300">
          
          {/* Top Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="p-4 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
              <div className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" /> Total Listings
              </div>
              <p className="text-xl font-extrabold text-white">{competitions.length}</p>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
              <div className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-emerald-400" /> Active Now
              </div>
              <p className="text-xl font-extrabold text-emerald-400">{activeCount + closingSoonCount}</p>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
              <div className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" /> Free Entry
              </div>
              <p className="text-xl font-extrabold text-amber-600 dark:text-amber-300">{freeCount}</p>
            </div>

            <div className="p-4 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-200 dark:border-slate-800 space-y-1">
              <div className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-red-400" /> Closing Soon
              </div>
              <p className="text-xl font-extrabold text-red-400">{closingSoonCount}</p>
            </div>
          </div>

          {/* Category Distribution Progress Bars */}
          <div className="p-5 bg-slate-50 dark:bg-slate-950/50 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-mono font-semibold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-2">
                <PieChart className="w-4 h-4 text-indigo-600 dark:text-indigo-400" /> Category Breakdown
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-500 font-mono">{sortedCategories.length} Categories</span>
            </div>

            <div className="space-y-3">
              {sortedCategories.map(([category, count]) => {
                const percentage = Math.round((count / (competitions.length || 1)) * 100);
                return (
                  <div key={category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-slate-800 dark:text-slate-200">{category}</span>
                      <span className="font-mono text-slate-600 dark:text-slate-400">{count} competitions ({percentage}%)</span>
                    </div>
                    <div className="w-full h-2 rounded-full bg-white dark:bg-slate-900 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-cyan-400 transition-all duration-500"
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
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition-colors cursor-pointer"
          >
            Close Analytics
          </button>
        </div>

      </div>
    </div>
  );
}
