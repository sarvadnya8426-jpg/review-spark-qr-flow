import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

export const UNDO_MS = 6000;

/**
 * Delete with an Undo. The item is hidden right away (the list animates it out),
 * and only really deleted after the Undo time runs out. Undo brings it back.
 */
export function useUndoableDelete(commit: (id: string) => Promise<boolean>) {
  const [pending, setPending] = useState<Set<string>>(new Set());
  const timers = useRef(new Map<string, number>());
  const commitRef = useRef(commit);
  commitRef.current = commit;

  const release = useCallback((id: string) => {
    setPending((current) => {
      const next = new Set(current);
      next.delete(id);
      return next;
    });
  }, []);

  const remove = useCallback(
    (id: string, label: string) => {
      setPending((current) => new Set(current).add(id));

      const timer = window.setTimeout(() => {
        timers.current.delete(id);
        void commitRef.current(id).then((ok) => {
          if (!ok) toast.error("Couldn't delete. It has been put back.");
          release(id);
        });
      }, UNDO_MS);
      timers.current.set(id, timer);

      toast(`${label} deleted`, {
        duration: UNDO_MS,
        action: {
          label: "Undo",
          onClick: () => {
            window.clearTimeout(timer);
            timers.current.delete(id);
            release(id);
          },
        },
      });
    },
    [release],
  );

  // Leaving the screen before the time is up still finishes the delete.
  useEffect(() => {
    const running = timers.current;
    return () => {
      for (const [id, timer] of running) {
        window.clearTimeout(timer);
        void commitRef.current(id);
      }
      running.clear();
    };
  }, []);

  return { pending, remove };
}
