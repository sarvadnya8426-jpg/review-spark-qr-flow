import { useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { SegmentedControl } from "@/components/motion/segmented-control";
import { toReviewMode, type ReviewMode } from "@/lib/prewritten";

export function ModeToggle({
  businessId,
  onChange,
}: {
  businessId: string;
  onChange?: (mode: ReviewMode) => void;
}) {
  const [mode, setMode] = useState<ReviewMode | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void supabase
      .from("businesses")
      .select("review_mode")
      .eq("id", businessId)
      .maybeSingle()
      .then(({ data }) => {
        if (cancelled) return;
        const next = toReviewMode(data?.review_mode);
        setMode(next);
        onChange?.(next);
      });
    return () => {
      cancelled = true;
    };
    // onChange is a state setter supplied by the parent.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [businessId]);

  async function choose(next: ReviewMode) {
    if (next === mode) return;
    setBusy(true);
    const { data, error } = await supabase
      .from("businesses")
      .update({ review_mode: next })
      .eq("id", businessId)
      .select("id");
    setBusy(false);
    if (error || !data?.length) {
      toast.error("Couldn't change the review mode.");
      return;
    }
    setMode(next);
    onChange?.(next);
    toast.success("Review mode saved");
  }

  return (
    <SegmentedControl
      label="Review mode"
      value={mode}
      disabled={busy || mode === null}
      onChange={(next) => void choose(next)}
      options={[
        { value: "keywords", label: "Keywords" },
        { value: "prewritten", label: "Pre-written" },
      ]}
    />
  );
}
