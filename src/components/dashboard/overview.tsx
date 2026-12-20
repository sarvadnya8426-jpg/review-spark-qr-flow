import { useMemo } from "react";
import { ArrowRight, Copy, MousePointerClick, Percent, QrCode } from "lucide-react";
import { changeText, weeklyCounts } from "@/lib/weekly";
import {
  conversionPercent,
  dailyBuckets,
  eventLabel,
  greeting,
  LANGUAGE_NAME,
  recentEvents,
  timeAgo,
  type ActivityEvent,
} from "@/lib/dashboard-view";

type Props = {
  shopName: string;
  events: ActivityEvent[];
  planLabel: string;
  planDaysLeft: number;
  planExpired: boolean;
  onOpenActivity: () => void;
  onOpenPlan: () => void;
};

export function Overview({
  shopName,
  events,
  planLabel,
  planDaysLeft,
  planExpired,
  onOpenActivity,
  onOpenPlan,
}: Props) {
  const { thisWeek, lastWeek } = useMemo(() => weeklyCounts(events), [events]);
  const days = useMemo(() => dailyBuckets(events), [events]);
  const recent = useMemo(() => recentEvents(events), [events]);
  const peak = Math.max(1, ...days.map((day) => day.scans + day.copies));
  const rate = conversionPercent(thisWeek.scans, thisWeek.clicks);
  const lastRate = conversionPercent(lastWeek.scans, lastWeek.clicks);

  const stats = [
    {
      label: "Reviews copied",
      value: thisWeek.copies,
      note: changeText(thisWeek.copies, lastWeek.copies),
      Icon: Copy,
    },
    {
      label: "Google clicks",
      value: thisWeek.clicks,
      note: changeText(thisWeek.clicks, lastWeek.clicks),
      Icon: MousePointerClick,
    },
    {
      label: "Conversion",
      value: `${rate}%`,
      note:
        rate === lastRate
          ? "same as last week"
          : `${rate > lastRate ? "+" : ""}${rate - lastRate} pts vs last week`,
      Icon: Percent,
    },
  ];

  return (
    <div className="space-y-6">
      <section className="dash-hero" aria-label="This week">
        <p className="dash-hero-eyebrow">
          {greeting(new Date().getHours())}, {shopName}
        </p>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm opacity-80">QR scans this week</p>
            <p className="dash-hero-number">{thisWeek.scans}</p>
            <p className="text-sm opacity-80">{changeText(thisWeek.scans, lastWeek.scans)}</p>
          </div>
          <span className="dash-hero-icon" aria-hidden>
            <QrCode className="h-8 w-8" />
          </span>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(({ label, value, note, Icon }) => (
          <div key={label} className="dash-stat">
            <span className="dash-stat-icon" aria-hidden>
              <Icon className="h-4 w-4" />
            </span>
            <p className="text-sm text-muted-foreground">{label}</p>
            <p className="dash-stat-value">{value}</p>
            <p className="text-xs text-muted-foreground">{note}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card-premium p-6" aria-label="Last 7 days">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-xl text-navy">Last 7 days</h2>
              <p className="text-sm text-muted-foreground">Scans and copies each day</p>
            </div>
            <div className="flex gap-3 text-xs">
              <span className="dash-key dash-key-scans">Scans</span>
              <span className="dash-key dash-key-copies">Copies</span>
            </div>
          </div>
          <div
            className="dash-bars"
            role="img"
            aria-label="Bar chart of scans and copies for the last 7 days"
          >
            {days.map((day, index) => (
              <div key={`${day.label}-${index}`} className="dash-bar-col">
                <div className="dash-bar-stack">
                  <span
                    className="dash-bar dash-bar-copies"
                    style={{ height: `${(day.copies / peak) * 100}%` }}
                  />
                  <span
                    className="dash-bar dash-bar-scans"
                    style={{ height: `${(day.scans / peak) * 100}%` }}
                  />
                </div>
                <span className="text-[11px] text-muted-foreground">{day.label}</span>
              </div>
            ))}
          </div>
          <button type="button" className="dash-link mt-4" onClick={onOpenActivity}>
            See full activity <ArrowRight className="h-4 w-4" />
          </button>
        </section>

        <section className="card-premium p-6" aria-label="Recent activity">
          <h2 className="text-xl text-navy">Recent activity</h2>
          {recent.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Nothing yet. Scan your QR code once to see it appear here.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-border">
              {recent.map((event, index) => (
                <li
                  key={`${event.created_at}-${index}`}
                  className="flex items-center justify-between gap-3 py-2.5 text-sm"
                >
                  <span className="font-medium">{eventLabel(event.type)}</span>
                  <span className="text-xs text-muted-foreground">
                    {event.language ? `${LANGUAGE_NAME[event.language] ?? event.language} · ` : ""}
                    {timeAgo(event.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <button type="button" className="dash-plan-line" onClick={onOpenPlan}>
        <span>
          Plan: <strong>{planLabel}</strong>
        </span>
        <span className={planExpired ? "text-destructive" : "text-muted-foreground"}>
          {planExpired ? "Expired" : `${planDaysLeft} days left`}
        </span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}
