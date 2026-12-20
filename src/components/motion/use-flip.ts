import { useEffect, useLayoutEffect, useRef } from "react";
import { prefersReducedMotion } from "./reduced-motion";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;
const EASING = "cubic-bezier(0.2, 0.8, 0.2, 1)";

function runningOffset(element: HTMLElement): number {
  const transform = getComputedStyle(element).transform;
  return transform && transform !== "none" ? new DOMMatrixReadOnly(transform).m42 : 0;
}

/**
 * Animates list items to their new place when the order changes.
 * Put the ref on a positioned container whose direct children have data-flip-id.
 * Changing the order again mid-move starts from where each item is right now.
 */
export function useFlip<T extends HTMLElement>(orderKey: string) {
  const ref = useRef<T>(null);
  const tops = useRef(new Map<string, number>());
  const first = useRef(true);

  const items = (root: T) =>
    Array.from(root.querySelectorAll<HTMLElement>(":scope > [data-flip-id]"));

  useIsoLayoutEffect(() => {
    const root = ref.current;
    if (!root) return;
    const list = items(root);
    const reduced = prefersReducedMotion() || typeof list[0]?.animate !== "function";

    // Where each item looks like it is now: its old spot plus any move still running.
    const visual = new Map<string, number>();
    for (const element of list) {
      const id = element.getAttribute("data-flip-id")!;
      const old = tops.current.get(id);
      if (old !== undefined) visual.set(id, old + runningOffset(element));
    }

    const next = new Map<string, number>();
    for (const element of list) {
      element.getAnimations?.().forEach((animation) => animation.cancel());
      next.set(element.getAttribute("data-flip-id")!, element.offsetTop);
    }

    if (!reduced && !first.current) {
      for (const element of list) {
        const id = element.getAttribute("data-flip-id")!;
        const from = visual.get(id);
        const to = next.get(id)!;
        if (from === undefined) {
          element.animate(
            [
              { opacity: 0, transform: "translateY(10px)" },
              { opacity: 1, transform: "translateY(0)" },
            ],
            { duration: 280, easing: EASING },
          );
        } else if (Math.abs(from - to) > 1) {
          element.animate(
            [{ transform: `translateY(${from - to}px)` }, { transform: "translateY(0)" }],
            { duration: 320, easing: EASING },
          );
        }
      }
    }

    first.current = false;
    tops.current = next;
  }, [orderKey]);

  // Cards can grow or shrink without the order changing, so keep the positions fresh.
  useEffect(() => {
    const root = ref.current;
    if (!root || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      const next = new Map<string, number>();
      for (const element of items(root))
        next.set(element.getAttribute("data-flip-id")!, element.offsetTop);
      tops.current = next;
    });
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  return ref;
}
