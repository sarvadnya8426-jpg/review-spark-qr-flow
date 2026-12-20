import { describe, expect, it } from "vitest";
import {
  conversionPercent,
  dailyBuckets,
  greeting,
  recentEvents,
  tabForHash,
  timeAgo,
} from "@/lib/dashboard-view";

const now = new Date(2026, 11, 20, 15, 0, 0);
const at = (daysAgo: number, type: string) => ({
  type,
  created_at: new Date(2026, 11, 20 - daysAgo, 10, 0, 0).toISOString(),
});

describe("dashboard view helpers", () => {
  it("opens the right tab for old section links", () => {
    expect(tabForHash("qr-code")).toBe("page");
    expect(tabForHash("review-mode")).toBe("words");
    expect(tabForHash("plan")).toBe("plan");
    expect(tabForHash("unknown")).toBeNull();
  });

  it("greets by time of day", () => {
    expect([greeting(8), greeting(14), greeting(20)]).toEqual([
      "Good morning",
      "Good afternoon",
      "Good evening",
    ]);
  });

  it("counts per day, oldest first, ending today", () => {
    const days = dailyBuckets(
      [at(0, "scan"), at(0, "scan"), at(0, "copy"), at(2, "scan"), at(10, "scan")],
      now,
    );
    expect(days).toHaveLength(7);
    expect(days[6]).toMatchObject({ scans: 2, copies: 1 });
    expect(days[4]).toMatchObject({ scans: 1 });
    expect(days.reduce((sum, d) => sum + d.scans, 0)).toBe(3);
  });

  it("works out conversion and recent events", () => {
    expect(conversionPercent(0, 0)).toBe(0);
    expect(conversionPercent(10, 4)).toBe(40);
    expect(
      recentEvents([at(3, "scan"), at(1, "copy"), at(2, "scan")], 2).map((e) => e.type),
    ).toEqual(["copy", "scan"]);
  });

  it("describes how long ago", () => {
    const t = now.getTime();
    expect(timeAgo(new Date(t - 5 * 6e4).toISOString(), t)).toBe("5 min ago");
    expect(timeAgo(new Date(t - 3 * 36e5).toISOString(), t)).toBe("3 hr ago");
    expect(timeAgo(new Date(t - 30 * 36e5).toISOString(), t)).toBe("Yesterday");
  });
});
