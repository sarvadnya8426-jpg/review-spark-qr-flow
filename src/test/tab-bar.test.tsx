import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { TabBar } from "@/components/dashboard/tab-bar";

describe("tab bar", () => {
  it("marks the open tab and reports clicks", () => {
    const onChange = vi.fn();
    render(<TabBar value="overview" onChange={onChange} />);
    expect(screen.getByRole("tab", { name: "Overview" }).getAttribute("aria-selected")).toBe(
      "true",
    );
    fireEvent.click(screen.getByRole("tab", { name: /my page/i }));
    expect(onChange).toHaveBeenCalledWith("page");
  });
});
