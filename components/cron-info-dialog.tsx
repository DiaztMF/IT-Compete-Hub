"use client";

import React, { useState } from "react";
import {
  X,
  Terminal,
  Copy,
  Check,
  Play,
  RefreshCw,
  Clock,
  ShieldCheck,
  Code2,
} from "lucide-react";

interface CronInfoDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onTriggerCron: () => Promise<void>;
}

export function CronInfoDialog({
  isOpen,
  onClose,
  onTriggerCron,
}: CronInfoDialogProps) {
  const [copied, setCopied] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);

  if (!isOpen) return null;

  const cronSecret = "it-compete-hub-cron-secret-2026";
  const curlSnippet = `curl -X POST "${typeof window !== "undefined" ? window.location.origin : ""}/api/cron/scrape" \\
  -H "Authorization: Bearer ${cronSecret}"`;

  const handleCopy = () => {
    navigator.clipboard.writeText(curlSnippet);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRunNow = async () => {
    setIsExecuting(true);
    await onTriggerCron();
    setIsExecuting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-50 dark:bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="p-6 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border border-indigo-300/20 dark:border-indigo-500/20">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">Vercel Cron Automation Endpoint</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Automated recurring competition status & deadline updates
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5 text-sm text-slate-700 dark:text-slate-300">
          
          <div className="p-4 bg-slate-50 dark:bg-slate-950/60 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono text-indigo-600 dark:text-indigo-400 font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>Route: /api/cron/scrape</span>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              This endpoint loops over stored competition URLs, re-scrapes the latest HTML, parses updated deadlines and prize changes with Gemini AI, and updates Neon Postgres entries.
            </p>
          </div>

          {/* cURL Code Block */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-slate-600 dark:text-slate-400">
              <span>cURL Trigger Command</span>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:hover:text-indigo-300 transition-colors cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied!" : "Copy"}</span>
              </button>
            </div>

            <pre className="p-3.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200/80 dark:border-slate-800/80 font-mono text-xs text-indigo-700 dark:text-indigo-300 overflow-x-auto">
              {curlSnippet}
            </pre>
          </div>

          {/* Trigger Cron Now CTA */}
          <div className="p-4 bg-indigo-50/30 dark:bg-indigo-950/30 border border-indigo-800/40 rounded-xl flex items-center justify-between gap-4">
            <div>
              <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200">Test Cron Execution Now</h4>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Trigger re-scraping for all target competition URLs in real time.
              </p>
            </div>

            <button
              onClick={handleRunNow}
              disabled={isExecuting}
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-md transition-all flex items-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-50"
            >
              {isExecuting ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Syncing...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Execute Cron Job</span>
                </>
              )}
            </button>
          </div>

        </div>

      </div>
    </div>
  );
}
