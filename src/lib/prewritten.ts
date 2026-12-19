/** How many reviews a list shows before "Show more". */
export const PREVIEW_COUNT = 4;

export type ReviewMode = "keywords" | "prewritten";

export function toReviewMode(value: unknown): ReviewMode {
  return value === "prewritten" ? "prewritten" : "keywords";
}

/**
 * Picks reviews to show: least-used first, random order among equals.
 * Reviews shown in the previous pick go last, so "New reviews" gives fresh ones.
 */
export function pickReviews<T extends { id: string; use_count?: number }>(
  all: T[],
  previous: T[] = [],
  count = 4,
): T[] {
  const shuffle = (list: T[]) => {
    const copy = [...list];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j] as T, copy[i] as T];
    }
    return copy;
  };
  // Sorting a shuffled list keeps ties in random order (sort is stable).
  const leastUsed = (list: T[]) =>
    shuffle(list).sort((a, b) => (a.use_count ?? 0) - (b.use_count ?? 0));
  const seen = new Set(previous.map((item) => item.id));
  return [
    ...leastUsed(all.filter((item) => !seen.has(item.id))),
    ...leastUsed(all.filter((item) => seen.has(item.id))),
  ].slice(0, count);
}
