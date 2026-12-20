import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { PrewrittenPicker } from "@/components/reviews/prewritten-picker";
import { ReviewList } from "@/components/reviews/review-list";
import { pickReviews, toReviewMode } from "@/lib/prewritten";

const reviews = Array.from({ length: 6 }, (_, i) => ({
  id: `${i}`,
  body: `Sample review number ${i}`,
}));

describe("pre-written reviews", () => {
  it("defaults to keyword mode", () => {
    expect(toReviewMode(undefined)).toBe("keywords");
    expect(toReviewMode("prewritten")).toBe("prewritten");
  });

  it("shows unseen reviews first", () => {
    const next = pickReviews(reviews, reviews.slice(0, 4));
    expect(
      next
        .slice(0, 2)
        .map((r) => r.id)
        .sort(),
    ).toEqual(["4", "5"]);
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

describe("rotation", () => {
  it("shows the least-used reviews first", () => {
    const list = [
      { id: "a", use_count: 9 },
      { id: "b", use_count: 0 },
      { id: "c", use_count: 3 },
      { id: "d", use_count: 1 },
      { id: "e", use_count: 20 },
    ];
    expect(pickReviews(list).map((r) => r.id)).toEqual(["b", "d", "c", "a"]);
  });

  it("gives fresh reviews on reshuffle", () => {
    const list = Array.from({ length: 8 }, (_, i) => ({ id: `${i}`, use_count: i }));
    const first = pickReviews(list);
    const second = pickReviews(list, first);
    expect(second.map((r) => r.id).sort()).toEqual(["4", "5", "6", "7"]);
  });
});

describe("review list preview", () => {
  const many = Array.from({ length: 6 }, (_, i) => ({
    id: `${i}`,
    language: "en",
    body: `Owner review number ${i}`,
  }));
  // Folded-away reviews stay in the page (so they can animate) but are not reachable.
  const open = () =>
    screen.getAllByText(/Owner review number/).filter((el) => !el.closest("[inert]")).length;

  it("shows four reviews and a show more button", () => {
    render(<ReviewList reviews={many} />);
    expect(open()).toBe(4);
    fireEvent.click(screen.getByRole("button", { name: /show more \(2 more\)/i }));
    expect(open()).toBe(6);
    fireEvent.click(screen.getByRole("button", { name: /show less/i }));
    expect(open()).toBe(4);
  });
});
