import { describe, expect, it } from "vitest";
import {
  isValidPrewrittenReviewBody,
  normalizeReviewMode,
  sampleReviews,
} from "@/lib/review-modes";

describe("business review modes", () => {
  it("keeps existing businesses in keyword mode unless pre-written mode is selected", () => {
    expect(normalizeReviewMode(null)).toBe("keywords");
    expect(normalizeReviewMode("keywords")).toBe("keywords");
    expect(normalizeReviewMode("prewritten")).toBe("prewritten");
  });

  it("accepts pre-written review text from 10 through 600 characters", () => {
    expect(isValidPrewrittenReviewBody("123456789")).toBe(false);
    expect(isValidPrewrittenReviewBody("1234567890")).toBe(true);
    expect(isValidPrewrittenReviewBody("x".repeat(600))).toBe(true);
    expect(isValidPrewrittenReviewBody("x".repeat(601))).toBe(false);
  });

  it("samples at most four distinct reviews and reshuffles with a new seed", () => {
    const reviews = ["A", "B", "C", "D", "E", "F"];
    const first = sampleReviews(reviews, 4, 17);
    const repeated = sampleReviews(reviews, 4, 17);
    const reshuffled = sampleReviews(reviews, 4, 18);

    expect(first).toHaveLength(4);
    expect(new Set(first).size).toBe(4);
    expect(repeated).toEqual(first);
    expect(reshuffled).not.toEqual(first);
    expect(sampleReviews(["A", "B"], 4, 17)).toHaveLength(2);
  });
});