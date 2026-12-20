import { useMemo } from "react";
import { AnimatedNumber } from "@/components/motion/animated-number";
import { changeText, weeklyCounts, type WeeklyEvent } from "@/lib/weekly";

export function WeeklySummary({ events }: { events: WeeklyEvent[] }) {
  const { thisWeek, lastWeek } = useMemo(() => weeklyCounts(events), [events]);
  const items = [
    ["QR scans", thisWeek.scans, lastWeek.scans],
    ["Reviews copied", thisWeek.copies, lastWeek.copies],
    ["Google clicks", thisWeek.clicks, lastWeek.clicks],
  ] as const;

  return (
    <section className="card-premium p-6" aria-label="This week">
      <h2 className="text-2xl text-navy">This week</h2>
      <p className="text-sm text-muted-foreground">Last 7 days compared with the 7 days before.</p>
      <dl className="mt-4 grid grid-cols-3 gap-3 text-center">
        {items.map(([label, now, before]) => (
          <div key={label} className="rounded-xl border border-border p-3">
            <dd className="text-2xl font-semibold tabular-nums text-navy">
              <AnimatedNumber value={now} />
            </dd>
            <dt className="text-xs font-medium">{label}</dt>
            <p className="mt-1 text-[11px] text-muted-foreground">{changeText(now, before)}</p>
          </div>
        ))}
      </dl>
    </section>
  );
}
