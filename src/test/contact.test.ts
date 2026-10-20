import { describe, expect, it } from "vitest";
import { daysLeft, isExpired } from "@/lib/contact";

const now = Date.parse("2026-01-01T00:00:00Z");
describe("plan expiry", () => {
  it("is expired once past the expiry date", () => {
    expect(isExpired("2025-12-31T23:00:00Z", now)).toBe(true);
    expect(isExpired("2026-01-02T00:00:00Z", now)).toBe(false);
  });
  it("counts 14 days left for a fresh trial", () => {
    expect(daysLeft("2026-01-15T00:00:00Z", now)).toBe(14);
  });
});
