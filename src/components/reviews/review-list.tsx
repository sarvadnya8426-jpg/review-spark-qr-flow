import { useState } from "react";
import { Expandable } from "@/components/motion/expandable";
import { SegmentedControl } from "@/components/motion/segmented-control";
import { PREVIEW_COUNT } from "@/lib/prewritten";
import type { Lang } from "@/lib/review";

const LANG_OPTIONS = [
  ["en", "EN"],
  ["hi", "हिंदी"],
  ["mr", "मराठी"],
] as const;

export type ReadOnlyReview = { id: string; language: string; body: string };

/** View only: no add, edit or delete controls. */
export function ReviewList({ reviews }: { reviews: ReadOnlyReview[] }) {
  const [lang, setLang] = useState<Lang>("en");
  const [expanded, setExpanded] = useState(false);
  const all = reviews.filter((review) => review.language === lang);

  return (
    <div className="mt-4">
      <SegmentedControl
        label="Language"
        value={lang}
        onChange={(key) => {
          setLang(key);
          setExpanded(false);
        }}
        options={LANG_OPTIONS.map(([key, label]) => ({
          value: key,
          label: `${label} (${reviews.filter((r) => r.language === key).length})`,
        }))}
      />

      {all.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">No reviews added in this language yet.</p>
      ) : (
        <ul className="mt-3 max-h-96 overflow-y-auto">
          {all.map((review, index) => (
            <Expandable key={review.id} as="li" open={expanded || index < PREVIEW_COUNT}>
              <div lang={lang} className="mb-2 rounded-xl border border-border p-3 text-sm">
                {review.body}
              </div>
            </Expandable>
          ))}
        </ul>
      )}
      {all.length > PREVIEW_COUNT && (
        <button
          type="button"
          className="mt-3 text-sm font-medium text-navy underline"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Show less" : `Show more (${all.length - PREVIEW_COUNT} more)`}
        </button>
      )}
    </div>
  );
}
