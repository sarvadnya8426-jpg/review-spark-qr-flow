import { useEffect, useLayoutEffect, useRef, useState } from "react";

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

type Option<T> = { value: T; label: React.ReactNode };

/** Pill buttons with an indicator that slides to the chosen one. */
export function SegmentedControl<T extends string | number>({
  options,
  value,
  onChange,
  label,
  variant = "gold",
  disabled = false,
  className = "",
}: {
  options: Option<T>[];
  value: T | null;
  onChange: (value: T) => void;
  label: string;
  variant?: "gold" | "soft";
  disabled?: boolean;
  className?: string;
}) {
  const root = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState<{ left: number; width: number } | null>(null);
  const [ready, setReady] = useState(false);

  useIsoLayoutEffect(() => {
    const element = root.current;
    if (!element) return;
    const measure = () => {
      const active = element.querySelector<HTMLElement>('[aria-pressed="true"]');
      setBox(active ? { left: active.offsetLeft, width: active.offsetWidth } : null);
    };
    measure();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
    observer?.observe(element);
    return () => observer?.disconnect();
  }, [value, options.length]);

  // Switch transitions on after the first position is set, so it doesn't slide in from the left.
  useEffect(() => {
    const id = window.requestAnimationFrame(() => setReady(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  return (
    <div ref={root} role="group" aria-label={label} className={`seg seg-${variant} ${className}`}>
      {box && (
        <span
          aria-hidden
          className="seg-indicator"
          data-ready={ready}
          style={{ width: box.width, transform: `translateX(${box.left}px)` }}
        />
      )}
      {options.map((option) => (
        <button
          key={String(option.value)}
          type="button"
          className="seg-btn"
          disabled={disabled}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
