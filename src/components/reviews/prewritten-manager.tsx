import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import type { Lang } from "@/lib/review";

type Review = Tables<"prewritten_reviews">;

/** For the admin, and owners the admin has allowed. */
export function PrewrittenManager({ businessId }: { businessId: string }) {
  const [lang, setLang] = useState<Lang>("en");
  const [reviews, setReviews] = useState<Review[]>([]);
  const [text, setText] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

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

  async function remove(id: string) {
    if (!window.confirm("Delete this review?")) return;
    const { error } = await supabase.from("prewritten_reviews").delete().eq("id", id);
    if (error) toast.error("Couldn't delete the review.");
    if (editing === id) reset();
    await load();
  }

  const visible = reviews.filter((review) => review.language === lang);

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
              reset();
            }}
            className={lang === key ? "btn-gold !py-2" : "btn-outline !py-2"}
          >
            {label} ({reviews.filter((r) => r.language === key).length})
          </button>
        ))}
      </div>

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

      <p className="text-xs text-muted-foreground">
        Add many different reviews. Identical reviews may be removed by Google.
      </p>

      <ul className="space-y-2">
        {visible.map((review) => (
          <li key={review.id} className="rounded-xl border border-border p-3 text-sm">
            <p lang={lang}>{review.body}</p>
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
    </div>
  );
}
