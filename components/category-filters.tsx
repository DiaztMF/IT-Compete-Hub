"use client";

import React from "react";
import { Search, X, Filter, ArrowUpDown, Tag, Bookmark, Download } from "lucide-react";

export const CATEGORIES = [
  "All",
  "Web Dev",
  "Cyber Security",
  "UI/UX",
  "Competitive Programming",
  "Data Science",
  "AI/ML",
  "Mobile Dev",
  "Hackathon",
] as const;

export type CategoryOption = (typeof CATEGORIES)[number];

interface CategoryFiltersProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  selectedStatus: string;
  onSelectStatus: (status: string) => void;
  sortBy: string;
  onSortChange: (sort: string) => void;
  totalFilteredCount: number;
  showOnlyBookmarked?: boolean;
  onToggleShowBookmarked?: () => void;
  bookmarkedCount?: number;
  onExportCsv?: () => void;
  onExportJson?: () => void;
}

export function CategoryFilters({
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  selectedStatus,
  onSelectStatus,
  sortBy,
  onSortChange,
  totalFilteredCount,
  showOnlyBookmarked = false,
  onToggleShowBookmarked,
  bookmarkedCount = 0,
  onExportCsv,
  onExportJson,
}: CategoryFiltersProps) {
  return (
    <div className="space-y-4">
      {/* Search & Select Dropdowns Row */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        
        {/* Search Bar */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 dark:text-slate-400 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by title, organizer, prize, or keyword (e.g. Gemini, DEFCON, Figma)..."
            className="w-full pl-10 pr-9 py-2.5 bg-white/90 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 dark:text-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-slate-600 dark:text-slate-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Dropdowns & Actions */}
        <div className="flex flex-wrap items-center gap-2.5">
          
          {/* Saved / Bookmarked Toggle Button */}
          {onToggleShowBookmarked && (
            <button
              onClick={onToggleShowBookmarked}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-medium transition-all cursor-pointer ${
                showOnlyBookmarked
                  ? "bg-amber-500/20 text-amber-600 dark:text-amber-300 border-amber-500/40 shadow-sm font-semibold"
                  : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:text-white hover:bg-slate-100 dark:hover:hover:bg-slate-800"
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${showOnlyBookmarked ? "fill-amber-400 text-amber-600 dark:text-amber-400" : "text-amber-600 dark:text-amber-400/80"}`} />
              <span>Saved</span>
              {bookmarkedCount > 0 && (
                <span className="px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-600 dark:text-amber-300 text-[10px] font-mono">
                  {bookmarkedCount}
                </span>
              )}
            </button>
          )}

          {/* Status Filter */}
          <div className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
            <select
              value={selectedStatus}
              onChange={(e) => onSelectStatus(e.target.value)}
              className="bg-transparent text-slate-800 dark:text-slate-200 font-medium focus:outline-none cursor-pointer pr-1"
            >
              <option value="All" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">All Statuses</option>
              <option value="Active" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">Active Competitions</option>
              <option value="Closing Soon" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">Closing Soon (&lt; 5d)</option>
              <option value="Ended" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">Ended / Past</option>
            </select>
          </div>

          {/* Sort By Dropdown */}
          <div className="flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-1.5 text-xs">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              className="bg-transparent text-slate-800 dark:text-slate-200 font-medium focus:outline-none cursor-pointer pr-1"
            >
              <option value="deadline" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">Deadline: Soonest</option>
              <option value="recent" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">Recently Added/Scraped</option>
              <option value="title" className="bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200">Title: A-Z</option>
            </select>
          </div>

          {/* Export Buttons */}
          {(onExportCsv || onExportJson) && (
            <div className="flex items-center gap-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-1 text-xs">
              {onExportCsv && (
                <button
                  onClick={onExportCsv}
                  title="Export filtered competitions to CSV"
                  className="px-2.5 py-1 rounded-lg text-slate-700 dark:text-slate-300 hover:text-white hover:bg-slate-100 dark:hover:hover:bg-slate-800 font-mono transition-colors cursor-pointer flex items-center gap-1"
                >
                  <Download className="w-3 h-3 text-emerald-400" /> CSV
                </button>
              )}
              {onExportJson && (
                <button
                  onClick={onExportJson}
                  title="Export filtered competitions to JSON"
                  className="px-2.5 py-1 rounded-lg text-slate-700 dark:text-slate-300 hover:text-white hover:bg-slate-100 dark:hover:hover:bg-slate-800 font-mono transition-colors cursor-pointer flex items-center gap-1"
                >
                  JSON
                </button>
              )}
            </div>
          )}

        </div>

      </div>

      {/* Category Pills Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none no-scrollbar">
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat && !showOnlyBookmarked;
          return (
            <button
              key={cat}
              onClick={() => onSelectCategory(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap cursor-pointer flex items-center gap-1.5 border ${
                isSelected
                  ? "bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-600/20 font-semibold"
                  : "bg-white/60 dark:bg-slate-900/60 text-slate-600 dark:text-slate-400 hover:text-slate-800 dark:hover:hover:text-slate-200 border-slate-200/80 dark:border-slate-800/80 hover:bg-slate-100/60 dark:hover:bg-slate-800/60"
              }`}
            >
              {cat === "All" && <Tag className="w-3 h-3" />}
              <span>{cat}</span>
            </button>
          );
        })}

        <div className="ml-auto text-xs font-mono text-slate-500 dark:text-slate-500 whitespace-nowrap pl-2">
          Showing <span className="text-slate-700 dark:text-slate-300 font-semibold">{totalFilteredCount}</span> results
        </div>
      </div>
    </div>
  );
}

