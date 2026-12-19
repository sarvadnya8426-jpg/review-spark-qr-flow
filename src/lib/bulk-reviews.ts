export const MIN_REVIEW = 10;
export const MAX_REVIEW = 600;
export const MAX_BULK = 100;

export type BulkResult = {
  ready: string[];
  tooShort: number;
  tooLong: number;
  duplicates: number;
  overLimit: number;
};

const normalize = (text: string) => text.toLowerCase().replace(/\s+/g, " ").trim();

/** One review per line. Removes bullets and numbering, and skips duplicates. */
export function parseBulkReviews(input: string, existing: string[] = []): BulkResult {
  const seen = new Set(existing.map(normalize));
  const result: BulkResult = { ready: [], tooShort: 0, tooLong: 0, duplicates: 0, overLimit: 0 };

  for (const raw of input.split(/\r?\n/)) {
    const line = raw
      .replace(/^\s*(?:[-*\u2022]|\d{1,3}[.)])\s+/, "")
      .replace(/\s+/g, " ")
      .trim();
    if (!line) continue;
    if (line.length < MIN_REVIEW) result.tooShort++;
    else if (line.length > MAX_REVIEW) result.tooLong++;
    else if (seen.has(normalize(line))) result.duplicates++;
    else if (result.ready.length >= MAX_BULK) result.overLimit++;
    else {
      seen.add(normalize(line));
      result.ready.push(line);
    }
  }
  return result;
}
