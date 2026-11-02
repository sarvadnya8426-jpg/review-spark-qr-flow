import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { splashBootstrap, splashLogic } from "@/lib/landing-splash";

function start() {
  document.body.innerHTML = '<div id="splash"></div>';
  window.eval(splashBootstrap);
  window.eval(splashLogic);
}
const visible = () => !document.documentElement.classList.contains("no-splash");

describe("Initial HTML splash behavior", () => {
  beforeEach(() => {
    sessionStorage.clear();
    document.documentElement.className = "";
    window.history.replaceState({}, "", "/");
    vi.useFakeTimers();
  });
  afterEach(() => { vi.clearAllTimers(); vi.useRealTimers(); vi.restoreAllMocks(); document.body.innerHTML = ""; });

  it("starts without React and exits at 2.2 seconds", () => {
    start();
    expect(visible()).toBe(true);
    vi.advanceTimersByTime(1800);
    expect(document.documentElement.classList.contains("rs-splash-leave")).toBe(true);
    vi.advanceTimersByTime(399);
    expect(visible()).toBe(true);
    vi.advanceTimersByTime(1);
    expect(visible()).toBe(false);
    expect(document.documentElement.classList.contains("splash-on")).toBe(false);
    expect(sessionStorage.getItem("rs_splash")).toBe("1");
  });
  it("shows only once per session", () => {
    start(); vi.advanceTimersByTime(2200); start();
    expect(visible()).toBe(false);
  });
  it("skips with the same 0.4-second exit", () => {
    start(); document.getElementById("splash")?.click();
    vi.advanceTimersByTime(399); expect(visible()).toBe(true);
    vi.advanceTimersByTime(1); expect(visible()).toBe(false);
  });
  it("finishes in 0.3 seconds with reduced motion", () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
    start(); vi.advanceTimersByTime(299); expect(visible()).toBe(true);
    vi.advanceTimersByTime(1); expect(visible()).toBe(false);
  });
  it("never displays on the customer review page", () => {
    window.history.replaceState({}, "", "/r/test-shop"); start();
    expect(visible()).toBe(false);
  });
  it("still exits if storage is unavailable", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("Unavailable"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("Unavailable"); });
    start(); expect(visible()).toBe(true); vi.advanceTimersByTime(2200); expect(visible()).toBe(false);
  });
  it("excludes other routes even when storage is unavailable", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("Unavailable"); });
    window.history.replaceState({}, "", "/login"); start(); expect(visible()).toBe(false);
  });
});