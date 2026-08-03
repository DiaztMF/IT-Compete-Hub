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
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-fg-subtle pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by title, organizer, prize, or keyword (e.g. Gemini, DEFCON, Figma)..."
            className="w-full pl-10 pr-9 py-2.5 bg-surface border border-line rounded-xl text-sm text-fg placeholder:text-fg-subtle focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 focus-visible:border-accent transition-colors"
          />
          {searchQuery && (
            <button
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-xl text-fg-subtle hover:text-fg transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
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
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-colors cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 ${
                showOnlyBookmarked
                  ? "bg-warn/15 text-warn border-warn/40 font-semibold"
                  : "bg-surface border-line text-fg-muted hover:text-fg hover:bg-surface-alt"
              }`}
            >
              <Bookmark className={`w-3.5 h-3.5 ${showOnlyBookmarked ? "fill-warn text-warn" : "text-warn/80"}`} />
              <span>Saved</span>
              {bookmarkedCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-warn/15 text-warn text-xs font-mono">
                  {bookmarkedCount}
                </span>
              )}
            </button>
          )}

          {/* Status Filter */}
          <div className="flex items-center gap-2 bg-surface border border-line rounded-xl px-3 py-1.5 text-xs">
            <Filter className="w-3.5 h-3.5 text-fg-subtle" />
            <select
              value={selectedStatus}
              onChange={(e) => onSelectStatus(e.target.value)}
              className="bg-transparent text-fg font-medium focus-visible:outline-none cursor-pointer pr-1"
            >
              <option value="All" className="bg-surface text-fg">All Statuses</option>
              <option value="Active" className="bg-surface text-fg">Active Competitions</option>
              <option value="Closing Soon" className="bg-surface text-fg">Closing Soon (&lt; 5d)</option>
              <option value="Ended" className="bg-surface text-fg">Ended / Past</option>
            </select>
          </div>

          {/* Sort By Dropdown */}
          <div className="flex items-center gap-2 bg-surface border border-line rounded-xl px-3 py-1.5 text-xs">
            <ArrowUpDown className="w-3.5 h-3.5 text-fg-subtle" />
            <select
              value={sortBy}
              onChange={(e) => onSortChange(e.target.value)}
              className="bg-transparent text-fg font-medium focus-visible:outline-none cursor-pointer pr-1"
            >
              <option value="deadline" className="bg-surface text-fg">Deadline: Soonest</option>
              <option value="recent" className="bg-surface text-fg">Recently Added/Scraped</option>
              <option value="title" className="bg-surface text-fg">Title: A-Z</option>
            </select>
          </div>

          {/* Export Buttons */}
          {(onExportCsv || onExportJson) && (
            <div className="flex items-center gap-1 bg-surface border border-line rounded-xl p-1 text-xs">
              {onExportCsv && (
                <button
                  onClick={onExportCsv}
                  title="Export filtered competitions to CSV"
                  className="px-3 py-1.5 rounded-xl text-fg-muted hover:text-fg hover:bg-surface-alt font-mono transition-colors cursor-pointer flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
                >
                  <Download className="w-3 h-3 text-ok" /> CSV
                </button>
              )}
              {onExportJson && (
                <button
                  onClick={onExportJson}
                  title="Export filtered competitions to JSON"
                  className="px-3 py-1.5 rounded-xl text-fg-muted hover:text-fg hover:bg-surface-alt font-mono transition-colors cursor-pointer flex items-center gap-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
                >
                  JSON
                </button>
              )}
            </div>
          )}

        </div>

      </div>

      {/* Category Pills Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {CATEGORIES.map((cat) => {
          const isSelected = selectedCategory === cat && !showOnlyBookmarked;
          return (
            <button
              key={cat}
              onClick={() => onSelectCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors whitespace-nowrap cursor-pointer flex items-center gap-1.5 border active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 ${
                isSelected
                  ? "bg-accent text-accent-fg border-accent font-semibold shadow-sm shadow-accent/20"
                  : "bg-surface text-fg-muted border-line hover:text-fg hover:bg-surface-alt"
              }`}
            >
              {cat === "All" && <Tag className="w-3 h-3" />}
              <span>{cat}</span>
            </button>
          );
        })}

        <div className="ml-auto text-xs font-mono text-fg-subtle whitespace-nowrap pl-2">
          Showing <span className="text-fg font-semibold">{totalFilteredCount}</span> results
        </div>
      </div>
    </div>
  );
}
