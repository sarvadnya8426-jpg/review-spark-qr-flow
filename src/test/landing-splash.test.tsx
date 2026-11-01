import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { LandingSplash } from "@/components/landing-splash";

describe("Homepage splash behavior", () => {
  beforeEach(() => { sessionStorage.clear(); vi.useFakeTimers(); });
  afterEach(() => { cleanup(); vi.useRealTimers(); vi.restoreAllMocks(); });

  it("finishes after 2.2 seconds", () => {
    render(<LandingSplash />);
    act(() => { vi.advanceTimersByTime(2199); });
    expect(screen.queryByRole("button")).not.toBeNull();
    act(() => { vi.advanceTimersByTime(1); });
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("shows only once per browser session", () => {
    const first = render(<LandingSplash />);
    expect(screen.queryByRole("button")).not.toBeNull();
    first.unmount();
    render(<LandingSplash />);
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("allows click or tap to skip immediately", () => {
    render(<LandingSplash />);
    fireEvent.click(screen.getByRole("button"));
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("finishes in 0.3 seconds with reduced motion", () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
    render(<LandingSplash />);
    act(() => { vi.advanceTimersByTime(299); });
    expect(screen.queryByRole("button")).not.toBeNull();
    act(() => { vi.advanceTimersByTime(1); });
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("still finishes when session storage is unavailable", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("Unavailable"); });
    render(<LandingSplash />);
    expect(screen.queryByRole("button")).not.toBeNull();
    act(() => { vi.advanceTimersByTime(2200); });
    expect(screen.queryByRole("button")).toBeNull();
  });
});