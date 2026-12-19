
import { Link } from "@tanstack/react-router";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link
      to="/"
      className="inline-flex items-center gap-2.5"
      aria-label="Review Spark home"
    >
      <img
        src="/review-spark-logo.png"
        alt="Review Spark logo"
        className={`h-11 w-11 shrink-0 rounded-lg object-contain ${
          light ? "bg-ivory/95 p-0.5" : ""
        }`}
      />

      <span
        className={`logo-wordmark font-serif text-xl font-semibold tracking-tight ${
          light ? "text-ivory" : "text-navy"
        }`}
      >
        Review Spark
      </span>
    </Link>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`skeleton-shimmer ${className}`} />;
}

export function HonestFooter() {
  return (
    <p className="py-6 text-center text-xs text-muted-foreground">
      Turn Feedback Into Growth
    </p>
  );
}
