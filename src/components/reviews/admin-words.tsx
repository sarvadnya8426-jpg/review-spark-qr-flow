import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { WordsPanel } from "./words-panel";

export function AdminWords({ businessId }: { businessId: string }) {
  const [biz, setBiz] = useState<Tables<"businesses"> | null>(null);
  const [tags, setTags] = useState<Tables<"tags">[]>([]);

  const load = useCallback(async () => {
    const [business, words] = await Promise.all([
      supabase.from("businesses").select("*").eq("id", businessId).maybeSingle(),
      supabase
        .from("tags")
        .select("*")
        .or(`business_id.is.null,business_id.eq.${businessId}`)
        .order("sort_order"),
    ]);
    if (business.error || words.error) {
      toast.error("Couldn't load the words.");
      return;
    }
    setBiz(business.data);
    setTags(words.data);
  }, [businessId]);

  useEffect(() => {
    void load();
  }, [load]);

  if (!biz) return <p className="text-sm text-muted-foreground">Loading words...</p>;

  return (
    <WordsPanel compact biz={biz} tags={tags} onChange={() => void load()} onSaved={() => {}} />
  );
}
