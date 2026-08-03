"use client";

import React, { useState } from "react";
import {
  X,
  Terminal,
  Copy,
  Check,
  Play,
  RefreshCw,
  ShieldCheck,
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0f172a]/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-xl bg-surface border border-line rounded-2xl shadow-2xl overflow-hidden">
        
        {/* Header */}
        <div className="p-6 border-b border-line bg-surface-alt flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-accent-soft text-accent-text border border-accent/25">
              <Terminal className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-fg">Vercel Cron Automation Endpoint</h2>
              <p className="text-xs text-fg-muted">
                Automated recurring competition status & deadline updates
              </p>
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

        {/* Content Body */}
        <div className="p-6 space-y-5 text-sm text-fg-muted">
          
          <div className="p-4 bg-surface-alt rounded-xl border border-line space-y-2">
            <div className="flex items-center gap-2 text-xs font-mono text-accent-text font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>Route: /api/cron/scrape</span>
            </div>
            <p className="text-xs text-fg-muted leading-relaxed">
              This endpoint loops over stored competition URLs, re-scrapes the latest HTML, parses updated deadlines and prize changes with Gemini AI, and updates Neon Postgres entries.
            </p>
          </div>

          {/* cURL Code Block */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-mono text-fg-muted">
              <span>cURL Trigger Command</span>
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 text-accent-text hover:text-accent-text/80 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50 rounded-xl px-1"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? "Copied!" : "Copy"}</span>
              </button>
            </div>

            <pre className="p-3.5 bg-surface-alt rounded-xl border border-line font-mono text-xs text-accent-text overflow-x-auto">
              {curlSnippet}
            </pre>
          </div>

          {/* Trigger Cron Now CTA */}
          <div className="p-4 bg-accent-soft border border-accent/25 rounded-xl flex items-center justify-between gap-4">
            <div>
              <h4 className="text-xs font-bold text-fg">Test Cron Execution Now</h4>
              <p className="text-xs text-fg-muted">
                Trigger re-scraping for all target competition URLs in real time.
              </p>
            </div>

            <button
              onClick={handleRunNow}
              disabled={isExecuting}
              className="px-4 py-2.5 rounded-xl bg-accent hover:bg-accent/90 text-accent-fg text-xs font-semibold shadow-md transition-colors flex items-center gap-2 whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent/50"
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
