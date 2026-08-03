import { Competition } from "@/db/schema";

export type CompetitionCategory =
  | "Web Dev"
  | "Cyber Security"
  | "UI/UX"
  | "Competitive Programming"
  | "Data Science"
  | "AI/ML"
  | "Mobile Dev"
  | "Hackathon"
  | "Other";

export type CompetitionStatus = "Active" | "Closing Soon" | "Ended" | "TBA";

export interface CategoryTheme {
  bg: string;
  text: string;
  border: string;
  badgeBg: string;
}

/**
 * Validate a competition record for required fields and valid data structure
 */
export function validateCompetitionRecord(comp: Partial<Competition>): { isValid: boolean; reason?: string } {
  if (!comp.title || typeof comp.title !== "string" || comp.title.trim().length < 3) {
    return { isValid: false, reason: "Title must be at least 3 characters long" };
  }

  if (!comp.organizer || typeof comp.organizer !== "string" || comp.organizer.trim().length === 0) {
    return { isValid: false, reason: "Organizer is required" };
  }

  if (comp.sourceUrl) {
    const url = comp.sourceUrl.trim();
    if (!url.startsWith("http://") && !url.startsWith("https://")) {
      return { isValid: false, reason: "Source URL must start with http:// or https://" };
    }
  }

  return { isValid: true };
}

/**
 * Tailwind scans source text for complete class names, and the strings below
 * are built by interpolation, so they must appear here verbatim to be emitted:
 *
 * bg-cat-web/10 text-cat-web border-cat-web/25
 * bg-cat-security/10 text-cat-security border-cat-security/25
 * bg-cat-uiux/10 text-cat-uiux border-cat-uiux/25
 * bg-cat-cp/10 text-cat-cp border-cat-cp/25
 * bg-cat-data/10 text-cat-data border-cat-data/25
 * bg-cat-ai/10 text-cat-ai border-cat-ai/25
 * bg-cat-mobile/10 text-cat-mobile border-cat-mobile/25
 * bg-accent-text/10 text-accent-text border-accent-text/25
 */
export function getCategoryTheme(category: string): CategoryTheme {
  const norm = category.toLowerCase();

  const theme = (token: string): CategoryTheme => ({
    bg: `bg-${token}/10`,
    text: `text-${token}`,
    border: `border-${token}/25`,
    badgeBg: `bg-${token}/10 text-${token} border-${token}/25`,
  });

  if (norm.includes("cyber") || norm.includes("security") || norm.includes("ctf")) {
    return theme("cat-security");
  }
  if (norm.includes("ai") || norm.includes("ml") || norm.includes("intelligence") || norm.includes("gpt")) {
    return theme("cat-ai");
  }
  if (norm.includes("web") || norm.includes("frontend") || norm.includes("backend") || norm.includes("full")) {
    return theme("cat-web");
  }
  if (norm.includes("ui") || norm.includes("ux") || norm.includes("design") || norm.includes("figma")) {
    return theme("cat-uiux");
  }
  if (norm.includes("competitive") || norm.includes("programming") || norm.includes("algo") || norm.includes("icpc") || norm.includes("codeforces")) {
    return theme("cat-cp");
  }
  if (norm.includes("data") || norm.includes("analytics") || norm.includes("kaggle")) {
    return theme("cat-data");
  }
  if (norm.includes("mobile") || norm.includes("android") || norm.includes("ios") || norm.includes("flutter")) {
    return theme("cat-mobile");
  }

  // Hackathon, Other, and anything unmatched.
  return theme("accent-text");
}

export function getCompetitionStatus(deadlineDate: Date | string | null): {
  status: CompetitionStatus;
  label: string;
  badgeClass: string;
  daysRemaining: number | null;
  hoursRemaining: number | null;
  urgency: "critical" | "warning" | "normal" | "ended" | "tba";
} {
  if (!deadlineDate) {
    return {
      status: "TBA",
      label: "Deadline TBA",
      badgeClass: "bg-surface-alt text-fg-subtle border-line",
      daysRemaining: null,
      hoursRemaining: null,
      urgency: "tba",
    };
  }

  const date = new Date(deadlineDate);
  if (isNaN(date.getTime())) {
    return {
      status: "TBA",
      label: "Deadline TBA",
      badgeClass: "bg-surface-alt text-fg-subtle border-line",
      daysRemaining: null,
      hoursRemaining: null,
      urgency: "tba",
    };
  }

  const now = new Date();
  const diffMs = date.getTime() - now.getTime();
  const diffHours = Math.ceil(diffMs / (1000 * 60 * 60));
  const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (diffMs <= 0) {
    const absDays = Math.abs(diffDays);
    return {
      status: "Ended",
      label: absDays === 0 ? "Ended today" : `Ended ${absDays}d ago`,
      badgeClass: "bg-surface-alt text-fg-subtle border-line",
      daysRemaining: diffDays,
      hoursRemaining: diffHours,
      urgency: "ended",
    };
  }

  if (diffHours <= 24) {
    return {
      status: "Closing Soon",
      label: `Closing in ${diffHours}h`,
      badgeClass: "bg-danger/15 text-danger border-danger/40 animate-pulse",
      daysRemaining: diffDays,
      hoursRemaining: diffHours,
      urgency: "critical",
    };
  }

  if (diffDays <= 4) {
    return {
      status: "Closing Soon",
      label: `${diffDays} days left`,
      badgeClass: "bg-warn/15 text-warn border-warn/30",
      daysRemaining: diffDays,
      hoursRemaining: diffHours,
      urgency: "warning",
    };
  }

  return {
    status: "Active",
    label: `${diffDays} days left`,
    badgeClass: "bg-ok/15 text-ok border-ok/30",
    daysRemaining: diffDays,
    hoursRemaining: diffHours,
    urgency: "normal",
  };
}

export function formatDateString(dateVal: Date | string | null): string {
  if (!dateVal) return "Not specified";
  const date = new Date(dateVal);
  if (isNaN(date.getTime())) return "Not specified";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

// Generate Google Calendar Link
export function getGoogleCalendarUrl(comp: Competition): string {
  const title = encodeURIComponent(`[IT Compete] ${comp.title}`);
  const details = encodeURIComponent(
    `Organizer: ${comp.organizer}\nCategory: ${comp.category}\nPrize Pool: ${comp.prizePool || "N/A"}\nSource URL: ${comp.sourceUrl}\n\n${comp.description || ""}`
  );
  
  let dateStr = "";
  if (comp.registrationDeadline) {
    const d = new Date(comp.registrationDeadline);
    if (!isNaN(d.getTime())) {
      const iso = d.toISOString().replace(/-|:|\.\d\d\d/g, "");
      // Event lasting 2 hours on deadline date
      const endD = new Date(d.getTime() + 2 * 60 * 60 * 1000);
      const isoEnd = endD.toISOString().replace(/-|:|\.\d\d\d/g, "");
      dateStr = `${iso}/${isoEnd}`;
    }
  }

  if (!dateStr) {
    const now = new Date();
    const iso = now.toISOString().replace(/-|:|\.\d\d\d/g, "");
    dateStr = `${iso}/${iso}`;
  }

  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&dates=${dateStr}`;
}

// Download .ics Calendar File
export function downloadIcsFile(comp: Competition): void {
  const title = comp.title.replace(/[\r\n]+/g, " ");
  const description = (comp.description || "").replace(/[\r\n]+/g, "\\n");
  const nowStr = new Date().toISOString().replace(/-|:|\.\d\d\d/g, "");
  
  let startStr = nowStr;
  let endStr = nowStr;

  if (comp.registrationDeadline) {
    const d = new Date(comp.registrationDeadline);
    if (!isNaN(d.getTime())) {
      startStr = d.toISOString().replace(/-|:|\.\d\d\d/g, "");
      const endD = new Date(d.getTime() + 2 * 60 * 60 * 1000);
      endStr = endD.toISOString().replace(/-|:|\.\d\d\d/g, "");
    }
  }

  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//IT Compete Hub//NONSGML v1.0//EN",
    "BEGIN:VEVENT",
    `UID:comp-${comp.id || Date.now()}@itcompetehub.com`,
    `DTSTAMP:${nowStr}`,
    `DTSTART:${startStr}`,
    `DTEND:${endStr}`,
    `SUMMARY:${title}`,
    `DESCRIPTION:${description}\\n\\nOrganizer: ${comp.organizer}\\nCategory: ${comp.category}\\nOfficial Link: ${comp.sourceUrl}`,
    `URL:${comp.sourceUrl}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");

  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `${comp.title.substring(0, 20).replace(/[^a-z0-9]/gi, "_")}_deadline.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Export Competitions to CSV
export function exportCompetitionsCsv(competitions: Competition[]): void {
  if (!competitions || competitions.length === 0) return;

  const headers = [
    "ID",
    "Title",
    "Organizer",
    "Category",
    "Prize Pool",
    "Fee",
    "Registration Deadline",
    "Event Date",
    "Source URL",
    "Description",
  ];

  const escapeCsv = (str: string | null | undefined) => {
    if (!str) return '""';
    const escaped = str.replace(/"/g, '""');
    return `"${escaped}"`;
  };

  const rows = competitions.map((c) => [
    c.id,
    escapeCsv(c.title),
    escapeCsv(c.organizer),
    escapeCsv(c.category),
    escapeCsv(c.prizePool),
    escapeCsv(c.fee),
    escapeCsv(c.registrationDeadline ? new Date(c.registrationDeadline).toISOString() : null),
    escapeCsv(c.eventDate ? new Date(c.eventDate).toISOString() : null),
    escapeCsv(c.sourceUrl),
    escapeCsv(c.description),
  ]);

  const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `IT_Competitions_Export_${new Date().toISOString().split("T")[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

// Export Competitions to JSON
export function exportCompetitionsJson(competitions: Competition[]): void {
  if (!competitions || competitions.length === 0) return;
  const jsonStr = JSON.stringify(competitions, null, 2);
  const blob = new Blob([jsonStr], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `IT_Competitions_Export_${new Date().toISOString().split("T")[0]}.json`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
