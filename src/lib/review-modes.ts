export const REVIEW_MODES = ["keywords", "prewritten"] as const;

export type ReviewMode = (typeof REVIEW_MODES)[number];

export function normalizeReviewMode(value: string | null | undefined): ReviewMode {
  return value === "prewritten" ? "prewritten" : "keywords";
}

export function isValidPrewrittenReviewBody(body: string): boolean {
  const length = body.trim().length;
  return length >= 10 && length <= 600;
}

export function sampleReviews<T>(
  items: readonly T[],
  count: number,
  seed: number,
): T[] {
  const shuffled = [...items];
  let state = seed >>> 0;
  const random = () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };

  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    const current = shuffled[index];
    const swap = shuffled[swapIndex];
    if (current === undefined || swap === undefined) continue;
    shuffled[index] = swap;
    shuffled[swapIndex] = current;
  }

  return shuffled.slice(0, Math.max(0, Math.min(Math.floor(count), shuffled.length)));
}