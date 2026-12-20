import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AnimatedNumber } from "@/components/motion/animated-number";
import { Expandable } from "@/components/motion/expandable";
import { SegmentedControl } from "@/components/motion/segmented-control";
import { UNDO_MS, useUndoableDelete } from "@/components/motion/use-undoable-delete";

vi.mock("sonner", () => ({ toast: Object.assign(vi.fn(), { error: vi.fn(), success: vi.fn() }) }));

describe("number counter", () => {
  it("always exposes the final number to screen readers", () => {
    render(<AnimatedNumber value={1234} suffix="%" />);
    expect(screen.getByText("1,234%", { selector: ".sr-only" })).toBeTruthy();
  });
});

describe("segmented control", () => {
  it("marks the chosen option and reports changes", () => {
    const onChange = vi.fn();
    render(
      <SegmentedControl
        label="Mode"
        value="a"
        onChange={onChange}
        options={[
          { value: "a", label: "A" },
          { value: "b", label: "B" },
        ]}
      />,
    );
    expect(screen.getByRole("button", { name: "A" }).getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: "B" }));
    expect(onChange).toHaveBeenCalledWith("b");
  });
});

describe("expandable", () => {
  it("keeps closed content out of reach", () => {
    const { container, rerender } = render(<Expandable open={false}>Hidden text</Expandable>);
    const root = container.firstElementChild as HTMLElement;
    expect(root.getAttribute("data-open")).toBe("false");
    expect(root.hasAttribute("inert")).toBe(true);
    rerender(<Expandable open>Hidden text</Expandable>);
    expect(root.getAttribute("data-open")).toBe("true");
    expect(root.hasAttribute("inert")).toBe(false);
  });
});

function Harness({ commit }: { commit: (id: string) => Promise<boolean> }) {
  const { pending, remove } = useUndoableDelete(commit);
  return (
    <button onClick={() => remove("x", "Item")}>{pending.has("x") ? "hidden" : "shown"}</button>
  );
}

describe("undoable delete", () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it("hides at once and deletes for real only after the undo time", async () => {
    const commit = vi.fn().mockResolvedValue(true);
    render(<Harness commit={commit} />);
    fireEvent.click(screen.getByRole("button"));
    expect(screen.getByRole("button").textContent).toBe("hidden");
    expect(commit).not.toHaveBeenCalled();
    await act(async () => {
      vi.advanceTimersByTime(UNDO_MS + 10);
    });
    expect(commit).toHaveBeenCalledWith("x");
    expect(screen.getByRole("button").textContent).toBe("shown");
  });

  it("still deletes if the screen closes before the time is up", () => {
    const commit = vi.fn().mockResolvedValue(true);
    const { unmount } = render(<Harness commit={commit} />);
    fireEvent.click(screen.getByRole("button"));
    unmount();
    expect(commit).toHaveBeenCalledWith("x");
  });
});
