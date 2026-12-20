export type DashTab = "overview" | "activity" | "page" | "words" | "plan";

export const DASH_TABS: { id: DashTab; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "activity", label: "Activity" },
  { id: "page", label: "My page & QR" },
  { id: "words", label: "Words & mode" },
  { id: "plan", label: "Plan" },
];

const HASH_TO_TAB: Record<string, DashTab> = {
  overview: "overview",
  activity: "activity",
  page: "page",
  "shop-details": "page",
  "business-details": "page",
  "qr-code": "page",
  words: "words",
  "review-mode": "words",
  plan: "plan",
};

/** Which tab holds the section a link like #qr-code points to. */
export function tabForHash(id: string): DashTab | null {
  return HASH_TO_TAB[id] ?? null;
}

export function greeting(hour: number): string {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export type ActivityEvent = { type: string; created_at: string; language?: string | null };

export type DayBucket = { label: string; scans: number; copies: number; clicks: number };

/** Counts per local day for the last `days` days, oldest first, ending today. */
export function dailyBuckets(events: ActivityEvent[], now = new Date(), days = 7): DayBucket[] {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (days - 1));
  const buckets: DayBucket[] = Array.from({ length: days }, (_, i) => {
    const day = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    return {
      label: day.toLocaleDateString("en", { weekday: "short" }),
      scans: 0,
      copies: 0,
      clicks: 0,
    };
  });

  for (const event of events) {
    const time = new Date(event.created_at);
    const index = Math.floor(
      (new Date(time.getFullYear(), time.getMonth(), time.getDate()).getTime() - start.getTime()) /
        864e5,
    );
    const bucket = buckets[index];
    if (!bucket) continue;
    if (event.type === "scan") bucket.scans++;
    else if (event.type === "copy") bucket.copies++;
    else if (event.type === "google_click") bucket.clicks++;
  }
  return buckets;
}

/** Share of scans that ended in a Google click, as a whole percent. */
export function conversionPercent(scans: number, clicks: number): number {
  return scans === 0 ? 0 : Math.min(100, Math.round((clicks / scans) * 100));
}

export function recentEvents(events: ActivityEvent[], count = 6): ActivityEvent[] {
  return [...events].sort((a, b) => b.created_at.localeCompare(a.created_at)).slice(0, count);
}

export function eventLabel(type: string): string {
  if (type === "scan") return "QR scanned";
  if (type === "copy") return "Review copied";
  if (type === "google_click") return "Opened Google";
  return type;
}

export function timeAgo(iso: string, now = Date.now()): string {
  const minutes = Math.max(0, Math.floor((now - new Date(iso).getTime()) / 6e4));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "Yesterday" : `${days} days ago`;
}

export const LANGUAGE_NAME: Record<string, string> = { en: "English", hi: "हिंदी", mr: "मराठी" };
