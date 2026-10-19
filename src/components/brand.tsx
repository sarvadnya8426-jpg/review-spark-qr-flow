import { Link } from "@tanstack/react-router";
import { Star } from "lucide-react";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <Link to="/" className="inline-flex items-center gap-2">
      <span className="grid h-9 w-9 place-items-center rounded-xl btn-gold !p-0">
        <Star className="h-4 w-4 fill-navy text-navy" />
      </span>
      <span className={`font-serif text-xl font-semibold ${light ? "text-ivory" : "text-navy"}`}>ReviewBoost</span>
    </Link>
  );
}

export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`skeleton-shimmer ${className}`} />;
}

export function HonestFooter() {
  return <p className="py-6 text-center text-xs text-muted-foreground">Please write an honest review.</p>;
}
