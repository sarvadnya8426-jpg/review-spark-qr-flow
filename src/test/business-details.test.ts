import { describe, expect, it } from "vitest";
import { googleMapsUrlSchema, hasBusinessMobile, mobileNumberSchema } from "@/lib/business-details";

describe("business contact details", () => {
  it("requires a mobile and defaults Indian local numbers to +91", () => {
    expect(mobileNumberSchema.safeParse("").success).toBe(false);
    expect(mobileNumberSchema.parse("8767415075")).toBe("+918767415075");
    expect(mobileNumberSchema.parse("+91 87674 15075")).toBe("+918767415075");
    expect(mobileNumberSchema.safeParse("+911234567890").success).toBe(false);
    expect(mobileNumberSchema.safeParse("876741507").success).toBe(false);
  });
  it("validates explicit international numbers", () => {
    expect(mobileNumberSchema.parse("+44 7700 900123")).toBe("+447700900123");
    expect(mobileNumberSchema.safeParse("+1234567890123456").success).toBe(false);
  });
  it("allows an empty optional map link", () => {
    expect(googleMapsUrlSchema.parse("  ")).toBe("");
  });
  it("accepts Google Maps and Business Profile URLs only", () => {
    for (const url of ["https://maps.app.goo.gl/abc", "https://www.google.com/maps/place/shop", "https://google.co.in/maps?q=shop", "https://g.page/shop", "https://goo.gl/maps/abc", "https://maps.google.com/?q=shop"]) {
      expect(googleMapsUrlSchema.safeParse(url).success).toBe(true);
    }
    for (const url of ["https://example.com/maps", "https://google.com.evil.com/maps", "http://google.com/maps", "https://user@google.com/maps", "https://google.com/search", "javascript:alert(1)"]) {
      expect(googleMapsUrlSchema.safeParse(url).success).toBe(false);
    }
  });
  it("profile completeness depends on mobile, not the optional map link", () => {
    expect(hasBusinessMobile(null)).toBe(false);
    expect(hasBusinessMobile(" ")).toBe(false);
    expect(hasBusinessMobile("+918767415075")).toBe(true);
  });
});