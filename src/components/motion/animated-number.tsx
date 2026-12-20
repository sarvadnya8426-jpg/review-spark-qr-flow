import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "./reduced-motion";

/**
 * Counts up to `value`. If the value changes mid-count, it carries on from the
 * number on screen instead of jumping back, so it can be interrupted at any time.
 */
export function AnimatedNumber({
  value,
  suffix = "",
  duration = 700,
}: {
  value: number;
  suffix?: string;
  duration?: number;
}) {
  const [shown, setShown] = useState(0);
  const onScreen = useRef(0);

  useEffect(() => {
    if (prefersReducedMotion() || typeof requestAnimationFrame === "undefined") {
      onScreen.current = value;
      setShown(value);
      return;
    }
    const from = onScreen.current;
    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      onScreen.current = from + (value - from) * eased;
      setShown(Math.round(onScreen.current));
      if (progress < 1) frame = requestAnimationFrame(tick);
      else onScreen.current = value;
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, duration]);

  return (
    <>
      <span aria-hidden className="tabular-nums">
        {shown.toLocaleString()}
        {suffix}
      </span>
      <span className="sr-only">
        {value.toLocaleString()}
        {suffix}
      </span>
    </>
  );
}
