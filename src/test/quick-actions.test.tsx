import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { QuickActions } from "@/components/quick-actions";

describe("quick actions", () => {
  it("links to the page, the QR code and WhatsApp sharing", () => {
    render(<QuickActions link="https://example.com/r/car" shopName="Car Studio" />);
    expect(screen.getByRole("link", { name: /preview my page/i }).getAttribute("href")).toBe(
      "https://example.com/r/car",
    );
    expect(screen.getByRole("link", { name: /my qr code/i }).getAttribute("href")).toBe("#qr-code");
    const share =
      screen.getByRole("link", { name: /share on whatsapp/i }).getAttribute("href") ?? "";
    expect(share).toContain("https://wa.me/?text=");
    expect(decodeURIComponent(share)).toContain("https://example.com/r/car");
    expect(screen.getByRole("button", { name: /copy link/i })).toBeTruthy();
  });
});
