"use client";

import React, { useState, useEffect, useTransition, useMemo } from "react";
import { Competition } from "@/db/schema";
import {
  fetchCompetitions,
  scrapeAndStoreCompetition,
  reScrapeCompetitionAction,
  deleteCompetitionAction,
  seedDefaultsAction,
} from "@/app/actions/competitions";
import { Navbar } from "@/components/navbar";
import { CategoryFilters } from "@/components/category-filters";
import { CompetitionCard } from "@/components/competition-card";
import { CompetitionDetailDialog } from "@/components/competition-detail-dialog";
import { ScrapeDialog } from "@/components/scrape-dialog";
import { CronInfoDialog } from "@/components/cron-info-dialog";
import { AnalyticsDialog } from "@/components/analytics-dialog";
import { RecommendationDialog } from "@/components/recommendation-dialog";
import {
  getCompetitionStatus,
  exportCompetitionsCsv,
  exportCompetitionsJson,
} from "@/lib/competition-utils";
import { toast } from "sonner";
import {
  Sparkles,
  Trophy,
  Search,
  Plus,
  Zap,
  Globe,
  BarChart3,
  Bookmark,
} from "lucide-react";

export default function HomePage() {
  const [competitions, setCompetitions] = useState<Competition[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [, startTransition] = useTransition();

  // Filters & Search State
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<string>("All");
  const [sortBy, setSortBy] = useState<string>("deadline");
  const [showOnlyBookmarked, setShowOnlyBookmarked] = useState<boolean>(false);

  // Bookmarks State (Store sourceUrls)
  const [bookmarkedUrls, setBookmarkedUrls] = useState<string[]>(() => {
    if (typeof window !== "undefined") {
      try {
        const saved = localStorage.getItem("it-compete-hub-bookmarks");
        return saved ? JSON.parse(saved) : [];
      } catch {
        return [];
      }
    }
    return [];
  });

  // Save bookmarks to localStorage
  const handleToggleBookmark = (comp: Competition) => {
    setBookmarkedUrls((prev) => {
      const exists = prev.includes(comp.sourceUrl);
      let updated: string[];
      if (exists) {
        updated = prev.filter((u) => u !== comp.sourceUrl);
        toast.info(`Removed "${comp.title}" from saved bookmarks.`);
      } else {
        updated = [...prev, comp.sourceUrl];
        toast.success(`Saved "${comp.title}" to bookmarks!`);
      }
      try {
        localStorage.setItem("it-compete-hub-bookmarks", JSON.stringify(updated));
      } catch (e) {
        // ignore
      }
      return updated;
    });
  };

  // Load competitions on mount
  const loadData = async () => {
    setIsLoading(true);
    try {
      const data = await fetchCompetitions();
      setCompetitions(data);
    } catch (err) {
      console.error("Failed to load competitions:", err);
      toast.error("Failed to load competition data.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;
    fetchCompetitions()
      .then((data) => {
        if (isMounted) {
          setCompetitions(data);
          setIsLoading(false);
        }
      })
      .catch((err) => {
        if (isMounted) {
          console.error("Failed to load competitions:", err);
          toast.error("Failed to load competition data.");
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Handler to scrape & insert new URL
  const handleScrapeSubmit = async (url: string): Promise<boolean> => {
    const toastId = toast.loading("Fetching web page & parsing with Gemini AI...");
    try {
      const res = await scrapeAndStoreCompetition(url);
      if (res.success && res.competition) {
        toast.success(`Successfully scraped: "${res.competition.title}"`, {
          id: toastId,
          description: `Extracted ${res.competition.category} competition from host ${res.competition.organizer}`,
        });

        // Update list
        setCompetitions((prev) => {
          const idx = prev.findIndex((c) => c.sourceUrl === res.competition!.sourceUrl);
          if (idx >= 0) {
            const copy = [...prev];
            copy[idx] = res.competition!;
            return copy;
          }
          return [res.competition!, ...prev];
        });

        return true;
      } else {
        toast.error(`Scrape failed: ${res.error || "Unable to extract competition details"}`, {
          id: toastId,
        });
        return false;
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Scrape failed";
      toast.error(`Error: ${msg}`, { id: toastId });
      return false;
    }
  };

  // Handler to re-scrape individual competition
  const handleReScrape = async (url: string) => {
    setReScrapingUrl(url);
    const toastId = toast.loading("Re-parsing competition page with Gemini AI...");
    try {
      const res = await reScrapeCompetitionAction(url);
      if (res.success && res.competition) {
        toast.success(`Updated "${res.competition.title}"`, {
          id: toastId,
          description: "Latest registration deadline & prize pool synced.",
        });

        setCompetitions((prev) =>
          prev.map((c) => (c.sourceUrl === url ? res.competition! : c))
        );
      } else {
        toast.error(`Re-scrape failed: ${res.error}`, { id: toastId });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to re-scrape";
      toast.error(`Error: ${msg}`, { id: toastId });
    } finally {
      setReScrapingUrl(null);
    }
  };

  // Handler to delete
  const handleDelete = async (id: number) => {
    try {
      const res = await deleteCompetitionAction(id);
      if (res.success) {
        toast.success("Competition removed from aggregator list.");
        setCompetitions((prev) => prev.filter((c) => c.id !== id));
      }
    } catch (err) {
      toast.error("Failed to delete competition.");
    }
  };

  // Handler to trigger cron API
  const handleTriggerCron = async () => {
    const toastId = toast.loading("Executing /api/cron/scrape automation endpoint...");
    try {
      const response = await fetch("/api/cron/scrape", {
        method: "POST",
        headers: {
          Authorization: `Bearer it-compete-hub-cron-secret-2026`,
        },
      });

      const res = await response.json();
      if (res.success) {
        toast.success("Cron execution completed!", {
          id: toastId,
          description: `Scraped ${res.summary.scrapedCount} target competitions in ${res.summary.durationMs}ms.`,
        });
        await loadData();
      } else {
        toast.error(`Cron error: ${res.error}`, { id: toastId });
      }
    } catch (err) {
      toast.error("Failed to trigger cron endpoint.", { id: toastId });
    }
  };

  // Handler to reset seed defaults if list empty
  const handleResetSeed = async () => {
    const toastId = toast.loading("Seeding default realistic IT competitions...");
    try {
      const data = await seedDefaultsAction();
      setCompetitions(data);
      toast.success("Loaded default IT competitions!", { id: toastId });
    } catch (err) {
      toast.error("Failed to seed defaults.", { id: toastId });
    }
  };

  // Filter & Sort Logic
  const filteredCompetitions = useMemo(() => {
    return competitions
      .filter((comp) => {
        // Bookmarked filter
        if (showOnlyBookmarked) {
          if (!bookmarkedUrls.includes(comp.sourceUrl)) {
            return false;
          }
        }

        // Category filter
        if (selectedCategory !== "All" && !showOnlyBookmarked) {
          if (comp.category.toLowerCase() !== selectedCategory.toLowerCase()) {
            return false;
          }
        }

        // Status filter
        if (selectedStatus !== "All") {
          const statusInfo = getCompetitionStatus(comp.registrationDeadline);
          if (selectedStatus === "Active" && statusInfo.status !== "Active" && statusInfo.status !== "Closing Soon") {
            return false;
          }
          if (selectedStatus === "Closing Soon" && statusInfo.status !== "Closing Soon") {
            return false;
          }
          if (selectedStatus === "Ended" && statusInfo.status !== "Ended") {
            return false;
          }
        }

        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchTitle = comp.title.toLowerCase().includes(q);
          const matchOrg = comp.organizer.toLowerCase().includes(q);
          const matchCat = comp.category.toLowerCase().includes(q);
          const matchDesc = comp.description?.toLowerCase().includes(q) || false;
          const matchPrize = comp.prizePool?.toLowerCase().includes(q) || false;
          return matchTitle || matchOrg || matchCat || matchDesc || matchPrize;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "deadline") {
          const timeA = a.registrationDeadline ? new Date(a.registrationDeadline).getTime() : Infinity;
          const timeB = b.registrationDeadline ? new Date(b.registrationDeadline).getTime() : Infinity;
          return timeA - timeB;
        }
        if (sortBy === "recent") {
          const timeA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const timeB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return timeB - timeA;
        }
        if (sortBy === "title") {
          return a.title.localeCompare(b.title);
        }
        return 0;
      });
  }, [competitions, selectedCategory, selectedStatus, searchQuery, sortBy, showOnlyBookmarked, bookmarkedUrls]);

  // Derived stats
  const activeCount = useMemo(() => {
    return competitions.filter((c) => {
      const s = getCompetitionStatus(c.registrationDeadline);
      return s.status === "Active" || s.status === "Closing Soon";
    }).length;
  }, [competitions]);

  // Modals state
  const [selectedDetailComp, setSelectedDetailComp] = useState<Competition | null>(null);
  const [isScrapeModalOpen, setIsScrapeModalOpen] = useState(false);
  const [isCronModalOpen, setIsCronModalOpen] = useState(false);
  const [isAnalyticsModalOpen, setIsAnalyticsModalOpen] = useState(false);
  const [isRecommendModalOpen, setIsRecommendModalOpen] = useState(false);
  const [reScrapingUrl, setReScrapingUrl] = useState<string | null>(null);

  return (
    <div className="min-h-screen flex flex-col">
      
      {/* Top Navbar */}
      <Navbar
        totalCount={competitions.length}
        activeCount={activeCount}
        totalPrizePoolSum="$220,000+"
        isDbConnected={true}
        onOpenScrapeModal={() => setIsScrapeModalOpen(true)}
        onOpenCronModal={() => setIsCronModalOpen(true)}
        onOpenAnalyticsModal={() => setIsAnalyticsModalOpen(true)}
        onOpenRecommendationModal={() => setIsRecommendModalOpen(true)}
        onRefresh={loadData}
        isSyncing={isLoading}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Hero Welcome Banner */}
        <div className="relative rounded-3xl bg-surface border border-line p-6 sm:p-8 overflow-hidden shadow-xl shadow-accent/5">
          <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-accent/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 -mb-8 w-64 h-64 bg-cat-web/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-accent-soft border border-accent/25 text-xs font-mono font-semibold text-accent-text">
              <Zap className="w-3.5 h-3.5 text-accent-text" />
              <span>Gemini 3.6 Flash Structured Output Engine Active</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-fg leading-tight">
              Automated IT Competition Scraper & Discovery Engine
            </h2>

            <p className="text-sm text-fg-muted leading-relaxed">
              Discover real-time hackathons, cyber security CTFs, competitive programming contests, and UI/UX design challenges. Paste any URL to let Gemini AI extract deadlines, prize pools, and eligibility instantly.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={() => setIsScrapeModalOpen(true)}
                className="px-5 py-3 rounded-xl bg-accent hover:bg-accent/90 text-accent-fg text-xs font-semibold shadow-lg shadow-accent/20 transition-colors flex items-center gap-2 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
              >
                <Plus className="w-4 h-4" />
                <span>Scrape Target Website URL</span>
              </button>

              <button
                onClick={() => setIsRecommendModalOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-accent-soft hover:bg-accent/15 border border-accent/25 text-accent-text text-xs font-semibold transition-colors flex items-center gap-2 cursor-pointer shadow-md active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
              >
                <Sparkles className="w-4 h-4 text-accent-text animate-pulse" />
                <span>AI Skill Match</span>
              </button>

              <button
                onClick={() => setIsAnalyticsModalOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-surface hover:bg-surface-alt border border-line text-fg text-xs font-semibold transition-colors flex items-center gap-2 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
              >
                <BarChart3 className="w-4 h-4 text-accent-text" />
                <span>View Analytics</span>
              </button>

              <button
                onClick={() => setIsCronModalOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-surface hover:bg-surface-alt border border-line text-fg text-xs font-semibold transition-colors flex items-center gap-2 cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
              >
                <Globe className="w-4 h-4 text-accent-text" />
                <span>Cron Automation API</span>
              </button>
            </div>
          </div>
        </div>

        {/* Filter & Search Toolbar */}
        <CategoryFilters
          selectedCategory={selectedCategory}
          onSelectCategory={(cat) => {
            setSelectedCategory(cat);
            setShowOnlyBookmarked(false);
          }}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          selectedStatus={selectedStatus}
          onSelectStatus={setSelectedStatus}
          sortBy={sortBy}
          onSortChange={setSortBy}
          totalFilteredCount={filteredCompetitions.length}
          showOnlyBookmarked={showOnlyBookmarked}
          onToggleShowBookmarked={() => setShowOnlyBookmarked((prev) => !prev)}
          bookmarkedCount={bookmarkedUrls.length}
          onExportCsv={() => exportCompetitionsCsv(filteredCompetitions)}
          onExportJson={() => exportCompetitionsJson(filteredCompetitions)}
        />

        {/* Competition Cards Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-80 rounded-2xl bg-surface border border-line animate-pulse p-6 space-y-4"
              >
                <div className="w-full h-32 bg-surface-alt rounded-xl" />
                <div className="w-2/3 h-5 bg-surface-alt rounded-xl" />
                <div className="w-full h-4 bg-surface-alt rounded-xl" />
                <div className="w-1/2 h-4 bg-surface-alt rounded-xl" />
              </div>
            ))}
          </div>
        ) : filteredCompetitions.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCompetitions.map((comp) => (
              <CompetitionCard
                key={comp.id || comp.sourceUrl}
                competition={comp}
                onOpenDetail={(c) => setSelectedDetailComp(c)}
                onReScrape={handleReScrape}
                onDelete={handleDelete}
                isReScraping={reScrapingUrl === comp.sourceUrl}
                isBookmarked={bookmarkedUrls.includes(comp.sourceUrl)}
                onToggleBookmark={handleToggleBookmark}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl bg-surface border border-line p-12 text-center space-y-4 max-w-lg mx-auto my-12 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-surface-alt border border-line flex items-center justify-center mx-auto text-fg-subtle">
              {showOnlyBookmarked ? <Bookmark className="w-6 h-6 text-warn" /> : <Search className="w-6 h-6" />}
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-fg">
                {showOnlyBookmarked ? "No saved bookmarks yet" : "No competitions found"}
              </h3>
              <p className="text-xs text-fg-subtle">
                {showOnlyBookmarked
                  ? "Click the star / bookmark icon on any competition card to save it for quick access."
                  : "No results matched your search query or filter selection."}
              </p>
            </div>
            <div className="flex items-center justify-center gap-3 pt-2">
              <button
                onClick={() => {
                  setSelectedCategory("All");
                  setSelectedStatus("All");
                  setSearchQuery("");
                  setShowOnlyBookmarked(false);
                }}
                className="px-4 py-2.5 rounded-xl bg-surface-alt hover:bg-line border border-line text-fg-muted hover:text-fg text-xs font-medium transition-colors cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
              >
                Reset All Filters
              </button>
              {competitions.length === 0 && (
                <button
                  onClick={handleResetSeed}
                  className="px-4 py-2.5 rounded-xl bg-accent hover:bg-accent/90 text-accent-fg text-xs font-semibold transition-colors cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
                >
                  Reload Sample Data
                </button>
              )}
            </div>
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="mt-auto max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full my-8">
        <div className="bg-surface-alt/70 border border-line rounded-2xl p-5 sm:p-6 backdrop-blur-sm shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex flex-col sm:flex-row items-center gap-2 sm:gap-3 text-center sm:text-left">
            <div className="flex items-center gap-2">
              <Trophy className="w-4 h-4 text-accent-text" />
              <span className="font-bold text-fg text-sm">
                IT Compete<span className="text-accent-text">Hub</span>
              </span>
            </div>
            <span className="hidden sm:inline text-fg-subtle">&bull;</span>
            <span className="text-fg-subtle">&copy; {new Date().getFullYear()} IT Compete Hub. All rights reserved.</span>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface border border-line text-xs">
            <span className="w-2 h-2 rounded-full bg-ok animate-pulse" />
            <span className="text-fg-muted font-medium">All Systems Operational</span>
          </div>
        </div>
      </footer>

      {/* Dialog Modals */}
      <CompetitionDetailDialog
        competition={selectedDetailComp}
        onClose={() => setSelectedDetailComp(null)}
        onReScrape={handleReScrape}
      />

      <ScrapeDialog
        isOpen={isScrapeModalOpen}
        onClose={() => setIsScrapeModalOpen(false)}
        onScrapeSubmit={handleScrapeSubmit}
      />

      <CronInfoDialog
        isOpen={isCronModalOpen}
        onClose={() => setIsCronModalOpen(false)}
        onTriggerCron={handleTriggerCron}
      />

      <AnalyticsDialog
        isOpen={isAnalyticsModalOpen}
        onClose={() => setIsAnalyticsModalOpen(false)}
        competitions={competitions}
      />

      <RecommendationDialog
        isOpen={isRecommendModalOpen}
        onClose={() => setIsRecommendModalOpen(false)}
        competitions={competitions}
        onOpenDetail={(comp) => setSelectedDetailComp(comp)}
      />

    </div>
  );
}
