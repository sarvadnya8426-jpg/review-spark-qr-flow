import { describe, expect, it } from "vitest";
import { parseBulkReviews } from "@/lib/bulk-reviews";

describe("bulk reviews", () => {
  it("cleans numbering and skips blanks, short lines and duplicates", () => {
    const result = parseBulkReviews(
      ["1. Good collection of laminates.", "- Friendly staff and fair prices.", "", "short", "good collection of LAMINATES.", "Already there review text"].join("\n"),
      ["Already there review text"],
    );
    expect(result.ready).toEqual(["Good collection of laminates.", "Friendly staff and fair prices."]);
    expect(result.tooShort).toBe(1);
    expect(result.duplicates).toBe(2);
  });

  it("limits one paste to 100 reviews", () => {
    const lines = Array.from({ length: 105 }, (_, i) => `Review number ${i} is long enough`).join("\n");
    const result = parseBulkReviews(lines);
    expect(result.ready).toHaveLength(100);
    expect(result.overLimit).toBe(5);
  });
});
