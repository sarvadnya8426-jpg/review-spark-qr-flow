import { useState } from "react";
import type { ReviewMode } from "@/lib/prewritten";
import { AdminWords } from "./admin-words";
import { ModeToggle } from "./mode-toggle";
import { PermissionSwitches } from "./permissions";
import { PrewrittenManager } from "./prewritten-manager";

/** Admin popup for one business. */
export function ReviewEditor({ businessId }: { businessId: string }) {
  const [mode, setMode] = useState<ReviewMode | null>(null);

  return (
    <div className="space-y-4">
      <PermissionSwitches businessId={businessId} />
      <ModeToggle businessId={businessId} onChange={setMode} />
      {mode === "keywords" && <AdminWords businessId={businessId} />}
      {mode === "prewritten" && <PrewrittenManager businessId={businessId} />}
    </div>
  );
}
