import { Competition } from "@/db/schema";
import { getCompetitionStatus } from "./competition-utils";

export interface AlertPayload {
  urgentCount: number;
  alertMessage: string;
  digestItems: Competition[];
}

export function generateClosingAlertPayload(competitions: Competition[]): AlertPayload {
  if (!competitions || competitions.length === 0) {
    return {
      urgentCount: 0,
      alertMessage: "No active competitions found.",
      digestItems: [],
    };
  }

  const digestItems = competitions.filter((comp) => {
    const statusInfo = getCompetitionStatus(comp.registrationDeadline);
    return statusInfo.status === "Closing Soon" || statusInfo.urgency === "critical" || statusInfo.urgency === "warning";
  });

  const urgentCount = digestItems.length;

  return {
    urgentCount,
    alertMessage: `${urgentCount} IT competition(s) closing soon! Check registration deadlines.`,
    digestItems,
  };
}

export function formatTelegramMarkdownAlert(comp: Competition): string {
  const statusInfo = getCompetitionStatus(comp.registrationDeadline);

  return [
    `*🚨 CLOSING SOON ALERT*`,
    ``,
    `🏆 *${comp.title}*`,
    `🏢 Organizer: ${comp.organizer}`,
    `🏷️ Category: ${comp.category}`,
    `💰 Prize Pool: ${comp.prizePool || "TBA"}`,
    `⏰ Status: ${statusInfo.label}`,
    ``,
    `🔗 [Official Website](${comp.sourceUrl})`,
  ].join("\n");
}
