import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { MAX_BULK, parseBulkReviews } from "@/lib/bulk-reviews";
import { PREVIEW_COUNT } from "@/lib/prewritten";
import type { Lang } from "@/lib/review";

type Review = Tables<"prewritten_reviews">;

/** For the admin, and owners the admin has allowed. */
export function PrewrittenManager({ businessId }: { businessId: string }) {
  const [lang, setLang] = useState<Lang>("en");
  const [reviews, setReviews] = useState<Review[]>([]);
  const [text, setText] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [bulk, setBulk] = useState<string | null>(null);
  const [expanded, setExpanded] = useState(false);

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from("prewritten_reviews")
      .select("*")
      .eq("business_id", businessId)
      .order("created_at", { ascending: false });
    if (error) toast.error("Couldn't load reviews.");
    else setReviews(data);
  }, [businessId]);

  useEffect(() => {
    void load();
  }, [load]);

  function reset() {
    setText("");
    setEditing(null);
  }

  async function save() {
    const body = text.trim();
    if (body.length < 10) {
      toast.error("Write at least 10 characters.");
      return;
    }
    setBusy(true);
    const table = supabase.from("prewritten_reviews");
    const { error } = editing
      ? await table.update({ body }).eq("id", editing)
      : await table.insert({ business_id: businessId, language: lang, body });
    setBusy(false);
    if (error) {
      toast.error("Couldn't save the review.");
      return;
    }
    reset();
    await load();
  }

  async function saveBulk() {
    const parsed = parseBulkReviews(
      bulk ?? "",
      reviews.filter((review) => review.language === lang).map((review) => review.body),
    );
    if (parsed.ready.length === 0) {
      toast.error("No new reviews to add.");
      return;
    }
    setBusy(true);
    const { error } = await supabase
      .from("prewritten_reviews")
      .insert(parsed.ready.map((body) => ({ business_id: businessId, language: lang, body })));
    setBusy(false);
    if (error) {
      toast.error("Couldn't add the reviews.");
      return;
    }
    toast.success(`${parsed.ready.length} reviews added`);
    setBulk(null);
    await load();
  }

  async function remove(id: string) {
    if (!window.confirm("Delete this review?")) return;
    const { error } = await supabase.from("prewritten_reviews").delete().eq("id", id);
    if (error) toast.error("Couldn't delete the review.");
    if (editing === id) reset();
    await load();
  }

  const inLang = reviews.filter((review) => review.language === lang);
  const visible = expanded ? inLang : inLang.slice(0, PREVIEW_COUNT);

  return (
    <div className="space-y-4">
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
              reset();
            }}
            className={lang === key ? "btn-gold !py-2" : "btn-outline !py-2"}
          >
            {label} ({reviews.filter((r) => r.language === key).length})
          </button>
        ))}
      </div>

      {bulk === null ? (
        <>
          <textarea
            className="input-ivory text-sm"
            rows={3}
            maxLength={600}
            lang={lang}
            aria-label="Review text"
            placeholder="Type a review"
            value={text}
            onChange={(event) => setText(event.target.value)}
          />

          <div className="flex gap-2">
            <button
              type="button"
              className="btn-gold flex-1 !py-2"
              disabled={busy}
              onClick={() => void save()}
            >
              {editing ? "Save changes" : "Add review"}
            </button>
            {editing && (
              <button type="button" className="btn-outline !py-2" onClick={reset}>
                Cancel
              </button>
            )}
          </div>

          <button
            type="button"
            className="text-sm font-medium text-navy underline"
            onClick={() => {
              reset();
              setBulk("");
            }}
          >
            Add many at once
          </button>
        </>
      ) : (
        <>
          <textarea
            className="input-ivory text-sm"
            rows={8}
            lang={lang}
            aria-label="Many reviews, one per line"
            placeholder={"Paste one review per line (up to " + MAX_BULK + ")"}
            value={bulk}
            onChange={(event) => setBulk(event.target.value)}
          />
          {bulk.trim() && (
            <p className="text-sm text-muted-foreground">
              {(() => {
                const r = parseBulkReviews(
                  bulk,
                  inLang.map((review) => review.body),
                );
                return (
                  `${r.ready.length} ready to add` +
                  (r.duplicates ? `, ${r.duplicates} already added` : "") +
                  (r.tooShort ? `, ${r.tooShort} too short` : "") +
                  (r.tooLong ? `, ${r.tooLong} too long` : "") +
                  (r.overLimit ? `, ${r.overLimit} over the limit` : "")
                );
              })()}
            </p>
          )}
          <div className="flex gap-2">
            <button
              type="button"
              className="btn-gold flex-1 !py-2"
              disabled={busy}
              onClick={() => void saveBulk()}
            >
              Add all
            </button>
            <button type="button" className="btn-outline !py-2" onClick={() => setBulk(null)}>
              Cancel
            </button>
          </div>
        </>
      )}

      <p className="text-xs text-muted-foreground">
        Add many different reviews. Identical reviews may be removed by Google.
      </p>

      <ul className="space-y-2">
        {visible.map((review) => (
          <li key={review.id} className="rounded-xl border border-border p-3 text-sm">
            <p lang={lang}>{review.body}</p>
            <p className="mt-1 text-xs text-muted-foreground">Used {review.use_count} times</p>
            <div className="mt-2 flex gap-4 font-medium">
              <button
                type="button"
                className="text-navy underline"
                onClick={() => {
                  setEditing(review.id);
                  setText(review.body);
                }}
              >
                Edit
              </button>
              <button
                type="button"
                className="text-destructive underline"
                onClick={() => void remove(review.id)}
              >
                Delete
              </button>
            </div>
          </li>
        ))}
      </ul>

      {inLang.length > PREVIEW_COUNT && (
        <button
          type="button"
          className="text-sm font-medium text-navy underline"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Show less" : `Show more (${inLang.length - PREVIEW_COUNT} more)`}
        </button>
      )}
    </div>
  );
}
