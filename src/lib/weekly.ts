export type WeeklyEvent = { type: string; created_at: string };
export type Counts = { scans: number; copies: number; clicks: number };

const DAY = 864e5;

function count(events: WeeklyEvent[], from: number, to: number): Counts {
  const inRange = events.filter((event) => {
    const time = new Date(event.created_at).getTime();
    return time >= from && time < to;
  });
  const of = (type: string) => inRange.filter((event) => event.type === type).length;
  return { scans: of("scan"), copies: of("copy"), clicks: of("google_click") };
}

/** Last 7 days, and the 7 days before that. */
export function weeklyCounts(events: WeeklyEvent[], now = Date.now()) {
  return {
    thisWeek: count(events, now - 7 * DAY, now + 1),
    lastWeek: count(events, now - 14 * DAY, now - 7 * DAY),
  };
}

export function changeText(current: number, previous: number): string {
  if (previous === 0) return current === 0 ? "no change" : "new this week";
  const diff = current - previous;
  if (diff === 0) return "same as last week";
  return `${diff > 0 ? "+" : ""}${diff} vs last week`;
}

export function weeklyMessage(shopName: string, events: WeeklyEvent[], now = Date.now()): string {
  const { thisWeek, lastWeek } = weeklyCounts(events, now);
  const line = (label: string, a: number, b: number) => `• ${label}: ${a} (${changeText(a, b)})`;
  return [
    "Hello! This is the Review Spark team.",
    "",
    `Weekly report for ${shopName} (last 7 days):`,
    line("QR scans", thisWeek.scans, lastWeek.scans),
    line("Reviews copied", thisWeek.copies, lastWeek.copies),
    line("Google clicks", thisWeek.clicks, lastWeek.clicks),
    "",
    "Keep your QR code at the counter so more happy customers can review you.",
    "Thank you!",
  ].join("\n");
}
