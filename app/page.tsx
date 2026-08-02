"use client";

import React, { useState, useEffect, useTransition, useMemo } from "react";
import { useTheme } from "next-themes";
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
  Bot,
  Search,
  Plus,
  RefreshCw,
  Clock,
  ShieldCheck,
  Zap,
  Globe,
  Database,
  Layers,
  BarChart3,
  Bookmark,
} from "lucide-react";

export default function HomePage() {
  const { theme, setTheme } = useTheme();
  const [competitions, setCompetitions] = useState<Competition[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isPending, startTransition] = useTransition();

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

  // Theme logic is now handled by next-themes
  const isDarkMode = theme === "dark";

  const handleToggleTheme = () => {
    setTheme(isDarkMode ? "light" : "dark");
  };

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
    <div className={`min-h-screen flex flex-col font-sans transition-colors duration-300 ${isDarkMode ? "bg-slate-950 text-slate-100" : "bg-slate-50 text-slate-900"}`}>
      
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
        isDarkMode={isDarkMode}
        onToggleTheme={handleToggleTheme}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Hero Welcome Banner */}
        <div className="relative rounded-3xl bg-white dark:bg-gradient-to-r dark:from-slate-900 dark:via-indigo-950/40 dark:to-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-6 sm:p-8 overflow-hidden shadow-xl shadow-indigo-500/5 dark:shadow-2xl">
          <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-indigo-500/10 dark:bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 -mb-8 w-64 h-64 bg-cyan-500/10 dark:bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-3xl space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 text-xs font-mono font-semibold text-indigo-600 dark:text-indigo-300">
              <Zap className="w-3.5 h-3.5 text-indigo-500 dark:text-indigo-400" />
              <span>Gemini 3.6 Flash Structured Output Engine Active</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
              Automated IT Competition Scraper & Discovery Engine
            </h2>

            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              Discover real-time hackathons, cyber security CTFs, competitive programming contests, and UI/UX design challenges. Paste any URL to let Gemini AI extract deadlines, prize pools, and eligibility instantly.
            </p>

            <div className="pt-2 flex flex-wrap items-center gap-3">
              <button
                onClick={() => setIsScrapeModalOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-lg shadow-indigo-600/25 transition-all flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Scrape Target Website URL</span>
              </button>

              <button
                onClick={() => setIsRecommendModalOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-indigo-50/80 dark:bg-indigo-950/80 hover:bg-indigo-900 border border-indigo-300/30 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-300 text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer shadow-md"
              >
                <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400 animate-pulse" />
                <span>AI Skill Match</span>
              </button>

              <button
                onClick={() => setIsAnalyticsModalOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer"
              >
                <BarChart3 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span>View Analytics</span>
              </button>

              <button
                onClick={() => setIsCronModalOpen(true)}
                className="px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:hover:bg-slate-800 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer"
              >
                <Globe className="w-4 h-4 text-cyan-600 dark:text-cyan-400" />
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
                className="h-80 rounded-2xl bg-white/60 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800/80 animate-pulse p-6 space-y-4"
              >
                <div className="w-full h-32 bg-slate-100/60 dark:bg-slate-800/60 rounded-xl" />
                <div className="w-2/3 h-5 bg-slate-100/60 dark:bg-slate-800/60 rounded-lg" />
                <div className="w-full h-4 bg-slate-100/40 dark:bg-slate-800/40 rounded-lg" />
                <div className="w-1/2 h-4 bg-slate-100/40 dark:bg-slate-800/40 rounded-lg" />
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
          <div className="rounded-3xl bg-white dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800/80 p-12 text-center space-y-4 max-w-lg mx-auto my-12 shadow-sm">
            <div className="w-12 h-12 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-100 dark:border-slate-800 flex items-center justify-center mx-auto text-slate-500 dark:text-slate-400">
              {showOnlyBookmarked ? <Bookmark className="w-6 h-6 text-amber-500 dark:text-amber-400" /> : <Search className="w-6 h-6" />}
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
                {showOnlyBookmarked ? "No saved bookmarks yet" : "No competitions found"}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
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
                className="px-4 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-medium transition-colors cursor-pointer"
              >
                Reset All Filters
              </button>
              {competitions.length === 0 && (
                <button
                  onClick={handleResetSeed}
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-medium transition-colors cursor-pointer"
                >
                  Reload Sample Data
                </button>
              )}
            </div>
          </div>
        )}

      </main>

      {/* Footer */}
      <footer className="mt-auto border-t border-slate-200/80 dark:border-slate-800/80 bg-white dark:bg-slate-950 py-6 text-center text-xs text-slate-500 dark:text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-indigo-500 dark:text-indigo-400" />
            <span className="font-semibold text-slate-700 dark:text-slate-300">IT Compete Hub</span>
            <span>&copy; {new Date().getFullYear()}</span>
          </div>
          <div className="flex items-center gap-4 text-slate-600 dark:text-slate-400 font-mono text-[11px]">
            <span>Next.js 16 App Router</span>
            <span>&bull;</span>
            <span>Gemini 3.6 Flash</span>
            <span>&bull;</span>
            <span>Neon Postgres & Drizzle ORM</span>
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

