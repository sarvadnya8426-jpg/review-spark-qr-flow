import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PrewrittenPicker } from "@/components/reviews/prewritten-picker";
import { ReviewList } from "@/components/reviews/review-list";
import { pickReviews, toReviewMode } from "@/lib/prewritten";

const reviews = Array.from({ length: 6 }, (_, i) => ({ id: `${i}`, body: `Sample review number ${i}` }));

describe("pre-written reviews", () => {
  it("defaults to keyword mode", () => {
    expect(toReviewMode(undefined)).toBe("keywords");
    expect(toReviewMode("prewritten")).toBe("prewritten");
  });

  it("shows unseen reviews first", () => {
    const next = pickReviews(reviews, reviews.slice(0, 4));
    expect(next.slice(0, 2).map((r) => r.id).sort()).toEqual(["4", "5"]);
    expect(next).toHaveLength(4);
  });

  it("uses a tapped review", () => {
    const onUse = vi.fn();
    render(<PrewrittenPicker lang="en" reviews={reviews.slice(0, 1)} onUse={onUse} />);
    fireEvent.click(screen.getByText("Sample review number 0"));
    expect(onUse).toHaveBeenCalledOnce();
  });

  it("offers a text box when there are no reviews", () => {
    render(<PrewrittenPicker lang="en" reviews={[]} onUse={() => {}} />);
    expect(screen.getByRole("textbox")).toBeTruthy();
  });
});

describe("owner review list", () => {
  it("shows reviews without edit or delete controls", () => {
    render(<ReviewList reviews={[{ id: "1", language: "en", body: "A sample owner review" }]} />);
    expect(screen.getByText("A sample owner review")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /edit|delete|add/i })).toBeNull();
  });
});

describe("star rating", () => {
  it("starts with an empty box for low ratings", () => {
    render(<PrewrittenPicker lang="en" stars={2} reviews={reviews} onUse={() => {}} />);
    expect(screen.getByRole("textbox")).toBeTruthy();
  });
});
