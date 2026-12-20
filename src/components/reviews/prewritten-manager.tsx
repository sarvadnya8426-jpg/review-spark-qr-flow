import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { Expandable } from "@/components/motion/expandable";
import { SegmentedControl } from "@/components/motion/segmented-control";
import { useUndoableDelete } from "@/components/motion/use-undoable-delete";
import { MAX_BULK, parseBulkReviews } from "@/lib/bulk-reviews";
import { PREVIEW_COUNT } from "@/lib/prewritten";
import type { Lang } from "@/lib/review";

type Review = Tables<"prewritten_reviews">;

const LANG_OPTIONS = [
  ["en", "EN"],
  ["hi", "हिंदी"],
  ["mr", "मराठी"],
] as const;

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

  const { pending, remove: removeWithUndo } = useUndoableDelete(async (id) => {
    const { error } = await supabase.from("prewritten_reviews").delete().eq("id", id);
    await load();
    return !error;
  });

  const inLang = reviews.filter((review) => review.language === lang);
  const live = inLang.filter((review) => !pending.has(review.id));

  return (
    <div className="space-y-4">
      <SegmentedControl
        label="Language"
        value={lang}
        onChange={(key) => {
          setLang(key);
          setExpanded(false);
          reset();
        }}
        options={LANG_OPTIONS.map(([key, label]) => ({
          value: key,
          label: `${label} (${reviews.filter((r) => r.language === key).length})`,
        }))}
      />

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

      <ul>
        {inLang.map((review) => (
          <Expandable
            key={review.id}
            as="li"
            open={live.includes(review) && (expanded || live.indexOf(review) < PREVIEW_COUNT)}
          >
            <div className="mb-2 rounded-xl border border-border p-3 text-sm">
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
                  onClick={() => {
                    if (editing === review.id) reset();
                    removeWithUndo(review.id, "Review");
                  }}
                >
                  Delete
                </button>
              </div>
            </div>
          </Expandable>
        ))}
      </ul>

      {live.length > PREVIEW_COUNT && (
        <button
          type="button"
          className="text-sm font-medium text-navy underline"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? "Show less" : `Show more (${live.length - PREVIEW_COUNT} more)`}
        </button>
      )}
    </div>
  );
}
