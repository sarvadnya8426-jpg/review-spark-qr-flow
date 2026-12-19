import { describe, expect, it } from "vitest";
import { reviewLinkIssue } from "@/lib/link-check";
import { changeText, weeklyCounts, weeklyMessage } from "@/lib/weekly";

const now = new Date("2026-12-20T10:00:00Z").getTime();
const ago = (days: number, type: string) => ({ type, created_at: new Date(now - days * 864e5).toISOString() });

describe("weekly report", () => {
  const events = [ago(1, "scan"), ago(2, "scan"), ago(3, "copy"), ago(9, "scan"), ago(20, "scan")];

  it("splits this week and last week", () => {
    const { thisWeek, lastWeek } = weeklyCounts(events, now);
    expect(thisWeek).toEqual({ scans: 2, copies: 1, clicks: 0 });
    expect(lastWeek).toEqual({ scans: 1, copies: 0, clicks: 0 });
  });

  it("describes the change", () => {
    expect(changeText(2, 1)).toBe("+1 vs last week");
    expect(changeText(1, 3)).toBe("-2 vs last week");
    expect(changeText(4, 0)).toBe("new this week");
  });

  it("writes the WhatsApp message", () => {
    expect(weeklyMessage("Car Studio", events, now)).toContain("QR scans: 2 (+1 vs last week)");
  });
});

describe("review link check", () => {
  it("accepts a normal review link", () => {
    expect(reviewLinkIssue("https://g.page/r/CSKzoaRzJRlsEAE/review")).toBeNull();
    expect(reviewLinkIssue("https://search.google.com/local/writereview?placeid=abc")).toBeNull();
  });

  it("flags missing and wrong links", () => {
    expect(reviewLinkIssue("")).toContain("No Google review link");
    expect(reviewLinkIssue("https://example.com/x")).toContain("doesn't look like");
    expect(reviewLinkIssue("https://g.page/r/abc")).toContain("/review");
    expect(reviewLinkIssue("https://maps.app.goo.gl/xyz")).toContain("Maps share link");
  });
});
