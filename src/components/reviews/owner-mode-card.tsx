import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { ReviewMode } from "@/lib/prewritten";
import { ModeToggle } from "./mode-toggle";
import { usePermissions } from "./permissions";
import { PrewrittenManager } from "./prewritten-manager";
import { ReviewList, type ReadOnlyReview } from "./review-list";

export function OwnerModeCard({
  businessId,
  onChange,
}: {
  businessId: string;
  onChange: (mode: ReviewMode) => void;
}) {
  const [mode, setMode] = useState<ReviewMode>("keywords");
  const [reviews, setReviews] = useState<ReadOnlyReview[] | null>(null);
  const [failed, setFailed] = useState(false);
  const canEdit = usePermissions(businessId).permissions?.can_edit_reviews ?? false;

  useEffect(() => {
    if (mode !== "prewritten") return;
    void supabase
      .from("prewritten_reviews")
      .select("id, language, body")
      .eq("business_id", businessId)
      .order("created_at", { ascending: false })
      .then(({ data, error }) => {
        setFailed(!!error);
        setReviews(data ?? []);
      });
  }, [businessId, mode]);

  return (
    <section className="card-premium p-6">
      <h2 className="mb-3 text-2xl text-navy">Review mode</h2>
      <ModeToggle
        businessId={businessId}
        onChange={(next) => {
          setMode(next);
          onChange(next);
        }}
      />
      {mode === "prewritten" && canEdit && (
        <div className="mt-4">
          <PrewrittenManager businessId={businessId} />
        </div>
      )}
      {mode === "prewritten" && !canEdit && (
        <>
          <p className="mt-3 text-sm text-muted-foreground">
            Pre-written reviews are added by the Review Spark admin. You can view them here.
          </p>
          {failed ? (
            <p className="mt-3 text-sm text-destructive">
              Couldn't load the reviews. Refresh the page.
            </p>
          ) : (
            reviews && <ReviewList reviews={reviews} />
          )}
        </>
      )}
    </section>
  );
}
