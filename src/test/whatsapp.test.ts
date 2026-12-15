import { describe, expect, it } from "vitest";
import { getWhatsAppUrl, normalizeWhatsAppNumber } from "@/lib/whatsapp";

describe("WhatsApp link", () => {
  it("builds a link from the business mobile number", () => {
    expect(getWhatsAppUrl("+919876543210")).toBe("https://wa.me/919876543210");
    expect(getWhatsAppUrl("98765 43210")).toBe("https://wa.me/919876543210");
  });

  it("hides the button without a usable number", () => {
    expect(getWhatsAppUrl(null)).toBeNull();
    expect(getWhatsAppUrl("123")).toBeNull();
  });
});

describe("saved WhatsApp number", () => {
  it("is stored as plus and digits", () => {
    expect(normalizeWhatsAppNumber("98765 43210")).toBe("+919876543210");
    expect(normalizeWhatsAppNumber("abc")).toBeNull();
  });
});
