import { useState } from "react";
import { PREVIEW_COUNT } from "@/lib/prewritten";
import type { Lang } from "@/lib/review";

export type ReadOnlyReview = { id: string; language: string; body: string };

/** View only: no add, edit or delete controls. */
export function ReviewList({ reviews }: { reviews: ReadOnlyReview[] }) {
  const [lang, setLang] = useState<Lang>("en");
  const [expanded, setExpanded] = useState(false);
  const all = reviews.filter((review) => review.language === lang);
  const visible = expanded ? all : all.slice(0, PREVIEW_COUNT);

  return (
    <div className="mt-4">
      <div className="grid grid-cols-3 gap-2">
        {(
          [
            ["en", "EN"],
            ["hi", "हिंदी"],
            ["mr", "मराठी"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            aria-pressed={lang === key}
            onClick={() => {
              setLang(key);
              setExpanded(false);
            }}
            className={lang === key ? "btn-gold !py-2" : "btn-outline !py-2"}
          >
            {label} ({reviews.filter((r) => r.language === key).length})
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="mt-3 text-sm text-muted-foreground">No reviews added in this language yet.</p>
      ) : (
        <ul className="mt-3 max-h-96 space-y-2 overflow-y-auto">
          {visible.map((review) => (
            <li key={review.id} lang={lang} className="rounded-xl border border-border p-3 text-sm">
              {review.body}
            </li>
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
