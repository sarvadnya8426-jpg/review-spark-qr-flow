import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Switch } from "@/components/ui/switch";

export type Permissions = { can_edit_words: boolean; can_edit_reviews: boolean };

const DEFAULTS: Permissions = { can_edit_words: true, can_edit_reviews: false };

/** null while loading. A business with no saved row uses the defaults. */
export function usePermissions(businessId: string | undefined) {
  const [permissions, setPermissions] = useState<Permissions | null>(null);

  const load = useCallback(async () => {
    if (!businessId) return;
    const { data } = await supabase
      .from("business_permissions")
      .select("can_edit_words, can_edit_reviews")
      .eq("business_id", businessId)
      .maybeSingle();
    setPermissions(data ?? DEFAULTS);
  }, [businessId]);

  useEffect(() => {
    void load();
  }, [load]);

  return { permissions, reload: load };
}

/** Admin only. */
export function PermissionSwitches({ businessId }: { businessId: string }) {
  const { permissions, reload } = usePermissions(businessId);

  async function change(next: Permissions) {
    const { error } = await supabase
      .from("business_permissions")
      .upsert({ business_id: businessId, ...next });
    if (error) toast.error("Couldn't save the permission.");
    else toast.success("Permission saved");
    await reload();
  }

  return (
    <fieldset className="space-y-3 rounded-xl border border-border p-3">
      <legend className="px-1 text-sm font-semibold">Owner permissions</legend>
      {(
        [
          ["can_edit_words", "Owner can change keywords"],
          ["can_edit_reviews", "Owner can change pre-written reviews"],
        ] as const
      ).map(([key, label]) => (
        <label key={key} className="flex items-center justify-between gap-3 text-sm">
          {label}
          <Switch
            checked={permissions?.[key] ?? false}
            disabled={!permissions}
            onCheckedChange={(value) =>
              permissions && void change({ ...permissions, [key]: value })
            }
          />
        </label>
      ))}
    </fieldset>
  );
}
