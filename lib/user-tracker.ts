export type TrackerStatus = "Bookmarked" | "Registered" | "Submitted" | "Finished" | "None";

export interface UserTrackedItem {
  sourceUrl: string;
  status: TrackerStatus;
  updatedAt: string;
  notes?: string;
}

export function updateCompetitionUserStatus(
  currentList: UserTrackedItem[],
  sourceUrl: string,
  newStatus: TrackerStatus,
  notes?: string
): UserTrackedItem[] {
  if (!currentList) currentList = [];

  if (newStatus === "None") {
    return currentList.filter((item) => item.sourceUrl !== sourceUrl);
  }

  const existingIdx = currentList.findIndex((item) => item.sourceUrl === sourceUrl);
  const nowIso = new Date().toISOString();

  if (existingIdx >= 0) {
    const updated = [...currentList];
    updated[existingIdx] = {
      ...updated[existingIdx],
      status: newStatus,
      updatedAt: nowIso,
      notes: notes !== undefined ? notes : updated[existingIdx].notes,
    };
    return updated;
  }

  return [
    ...currentList,
    {
      sourceUrl,
      status: newStatus,
      updatedAt: nowIso,
      notes,
    },
  ];
}
