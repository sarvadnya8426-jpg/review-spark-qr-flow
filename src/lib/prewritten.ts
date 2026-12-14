export type ReviewMode = "keywords" | "prewritten";

export function toReviewMode(value: unknown): ReviewMode {
  return value === "prewritten" ? "prewritten" : "keywords";
}

/** Random selection that prefers items not in the previous selection. */
export function pickReviews<T extends { id: string }>(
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
  const seen = new Set(previous.map((item) => item.id));
  return [
    ...shuffle(all.filter((item) => !seen.has(item.id))),
    ...shuffle(all.filter((item) => seen.has(item.id))),
  ].slice(0, count);
}
