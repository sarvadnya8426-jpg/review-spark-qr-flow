import { describe, it, expect } from "vitest";
import { generateReview, isValidGoogleUrl, slugify, SLUG_RE, TEMPLATE_COUNTS } from "@/lib/review";

describe("review rules", () => {
  it("accepts only the three Google review URL prefixes", () => {
    expect(isValidGoogleUrl("https://g.page/r/abc/review")).toBe(true);
    expect(isValidGoogleUrl("https://search.google.com/local/writereview?placeid=x")).toBe(true);
    expect(isValidGoogleUrl("https://maps.app.goo.gl/xyz")).toBe(true);
    expect(isValidGoogleUrl("http://g.page/r/abc")).toBe(false);
    expect(isValidGoogleUrl("https://example.com")).toBe(false);
  });
  it("slugs are lowercase letters, numbers, hyphens", () => {
    expect(slugify("Sharma General Store!")).toBe("sharma-general-store");
    expect(SLUG_RE.test("abc-12")).toBe(true);
    expect(SLUG_RE.test("Abc_12")).toBe(false);
  });
  it("has at least 5 templates per language and mood", () => {
    for (const l of ["en", "hi", "mr"] as const)
      for (const m of ["pos", "mid", "neg"] as const) expect(TEMPLATE_COUNTS(l, m)).toBeGreaterThanOrEqual(5);
  });
  it("produces drafts for every star rating", () => {
    for (let s = 1; s <= 5; s++) {
      const t = generateReview({ lang: "hi", shop: "Dukaan", words: ["सही दाम"], stars: s, length: "short", seed: 1 });
      expect(t.length).toBeGreaterThan(10);
    }
  });
});
