import { Link } from "@tanstack/react-router";
import logoAsset from "@/assets/review-spark-logo.png.asset.json";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2" aria-label="Review Spark home">
      <img
        src={logoAsset.url}
        alt="Review Spark"
        className={`h-12 w-auto rounded-lg ${light ? "bg-ivory/95 p-0.5" : ""}`}
      />
    </Link>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`skeleton-shimmer ${className}`} />;
}

export function HonestFooter() {
  return <p className="py-6 text-center text-xs text-muted-foreground">Turn Feedback Into Growth</p>;
}
