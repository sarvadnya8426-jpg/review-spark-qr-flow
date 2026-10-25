import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Check,
  Copy,
  Download,
  ExternalLink,
  Info,
  Loader2,
  Plus,
  Trash2,
  Store,
  Printer,
  MessageCircle,
  Mail,
  Crown,
  ScanLine,
  MousePointerClick,
  TrendingUp,
  Upload,
} from "lucide-react";

import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import "@/components/dashboard/panels.css";
import "@/components/dashboard/dashboard-redesign.css";
import { Button } from "@/components/ui/button";
import { AppHeader } from "@/components/app-header";
import { Skeleton, HonestFooter } from "@/components/brand";
import { isValidGoogleUrl, slugify, SLUG_RE } from "@/lib/review";
import { googleMapsUrlSchema, hasBusinessMobile, mobileNumberSchema } from "@/lib/business-details";
import {
  CONTACT,
  daysLeft,
  isExpired,
  PLAN_LABEL,
  type Plan,
} from "@/lib/contact";
import {
  downloadDataUrl,
  qrCardDataUrl,
  qrDataUrl,
  QR_CARD_TEMPLATES,
  type QrCardTemplate,
} from "@/lib/qr";


import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";


export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Business Dashboard — Review Spark" },
      {
        name: "description",
        content:
          "Manage your shop, review words, QR code and review activity with Review Spark.",
      },
      { property: "og:title", content: "Business Dashboard — Review Spark" },
      {
        property: "og:description",
        content:
          "Your shop details, review activity and QR tools in one workspace.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Dashboard,
});

type Biz = Tables<"businesses">;
type Tag = Tables<"tags">;
type Ev = Pick<Tables<"events">, "type" | "created_at">;

const flag = (id: string, key: string) =>
  typeof window !== "undefined" &&
  localStorage.getItem(`rb:${id}:${key}`) === "1";

const setFlag = (id: string, key: string) =>
  localStorage.setItem(`rb:${id}:${key}`, "1");

function isValidInstagramUrl(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return (
      url.protocol === "https:" &&
      ["instagram.com", "www.instagram.com", "m.instagram.com"].includes(url.hostname.toLowerCase()) &&
      url.pathname.split("/").filter(Boolean).length >= 1
    );
  } catch {
    return false;
  }
}

function Dashboard() {
  const { user } = Route.useRouteContext();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [biz, setBiz] = useState<Biz | null>(null);
  const [tags, setTags] = useState<Tag[]>([]);
  const [events, setEvents] = useState<Ev[]>([]);
  const [, force] = useState(0);

  const rerender = () => force((n) => n + 1);

  const load = useCallback(async () => {
    setLoadError(false);

    const { data: business, error: businessError } = await supabase
      .from("businesses")
      .select("*")
      .eq("owner_id", user.id)
      .maybeSingle();

    if (businessError) {
      console.error("Business loading failed:", businessError);
      setLoadError(true);
      setLoading(false);
      return;
    }

    setBiz(business);

    const tagQuery = supabase.from("tags").select("*").order("sort_order");

    const { data: tagData, error: tagError } = business
      ? await tagQuery.or(`business_id.is.null,business_id.eq.${business.id}`)
      : await tagQuery.is("business_id", null);

    if (tagError) {
      console.error("Tag loading failed:", tagError);
      setLoadError(true);
      setLoading(false);
      return;
    }

    setTags(tagData ?? []);

    if (business) {
      const since = new Date(Date.now() - 30 * 864e5).toISOString();

      const { data: eventData, error: eventError } = await supabase
        .from("events")
        .select("type,created_at")
        .eq("business_id", business.id)
        .gte("created_at", since)
        .limit(10000);

      if (eventError) {
        console.error("Event loading failed:", eventError);
        setLoadError(true);
        setLoading(false);
        return;
      }

      setEvents(eventData ?? []);
    } else {
      setEvents([]);
    }

    setLoading(false);
  }, [user.id]);

  useEffect(() => {
    void load();
  }, [load]);

  const link =
    biz && typeof window !== "undefined"
      ? `${window.location.origin}/r/${biz.slug}`
      : "";

  const scans = events.filter((event) => event.type === "scan").length;

  const steps = biz
    ? [
        { label: "Add shop details", done: hasBusinessMobile(biz.mobile_number) },
        {
          label: "Choose words",
          done:
            flag(biz.id, "words") ||
            biz.hidden_tag_ids.length > 0 ||
            tags.some((tag) => !!tag.business_id),
        },
        { label: "Download QR", done: flag(biz.id, "qr") },
        {
          label: "Test your page",
          done: flag(biz.id, "test") || scans > 0,
        },
      ]
    : [
        { label: "Add shop details", done: false },
        { label: "Choose words", done: false },
        { label: "Download QR", done: false },
        { label: "Test your page", done: false },
      ];

  return (
    <div className="dashboard-theme min-h-screen">
      <AppHeader panel="owner" />

      <main className="mx-auto max-w-6xl space-y-6 px-5 py-8">
        <div className="animate-fade-up flex flex-wrap items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="mb-2 text-xs font-semibold uppercase tracking-normal text-muted-foreground">
              Business workspace
            </p>

            {/* Circular business logo beside the business name */}
            <div className="flex min-w-0 items-center gap-3 sm:gap-4">
              {biz?.logo_url && (
                <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-white p-1 shadow-sm sm:h-14 sm:w-14">
                  <img
                    src={biz.logo_url}
                    alt={`${biz.name} logo`}
                    className="h-full w-full rounded-full object-contain"
                    loading="eager"
                    referrerPolicy="no-referrer"
                  />
                </div>
              )}

              <h1 className="min-w-0 break-words text-3xl text-navy sm:text-4xl">
                {biz ? biz.name : "Welcome to Review Spark"}
              </h1>
            </div>

            <p className="mt-1 text-muted-foreground">
              {biz
                ? "Here's how your review page is doing."
                : "Let's set up your shop in a few minutes."}
            </p>
          </div>

          {biz && (
            <span className="panel-status" data-active={biz.is_active}>
              {biz.is_active ? "Review page active" : "Review page inactive"}
            </span>
          )}
        </div>

        {loadError ? (
          <div
            role="alert"
            className="rounded-lg border border-border bg-card p-8 text-center"
          >
            <Store className="mx-auto mb-3 h-8 w-8 text-muted-foreground" />

            <h2>Couldn't load your workspace</h2>

            <p className="mt-2 text-sm text-muted-foreground">
              Your shop details are safe. Please try again.
            </p>

            <Button className="btn-gold mt-4" onClick={() => void load()}>
              Try again
            </Button>
          </div>
        ) : loading ? (
          <div className="grid gap-6 md:grid-cols-2">
            <Skeleton className="h-64" />
            <Skeleton className="h-64" />
            <Skeleton className="h-48 md:col-span-2" />
          </div>
        ) : (
          <>
            {!steps.every((step) => step.done) && (
              <Checklist steps={steps} />
            )}

            {biz && <PlanCard biz={biz} />}

            {biz && <Stats events={events} />}

            {biz && !hasBusinessMobile(biz.mobile_number) && (
              <div role="status" className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-muted p-4 text-sm">
                <span>Add your business mobile number to complete your profile.</span>
                <Button variant="ghost" className="btn-outline" onClick={() => {
                  document.getElementById("business-details")?.scrollIntoView({ block: "center" });
                  document.getElementById("business-mobile")?.focus({ preventScroll: true });
                }}>Complete Profile</Button>
              </div>
            )}

            <div className="grid gap-6 lg:grid-cols-2">
              <ShopForm
                biz={biz}
                userId={user.id}
                onSaved={() => void load()}
              />

              {biz ? (
                <QrPanel
                  biz={biz}
                  link={link}
                  onAction={(key) => {
                    setFlag(biz.id, key);
                    rerender();
                  }}
                />
              ) : (
                <div className="card-premium grid place-items-center p-10 text-center">
                  <div>
                    <Store className="mx-auto h-10 w-10 text-gold" />
                    <p className="mt-3 text-muted-foreground">
                      Save your shop details to get your QR code.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {biz && (
              <WordsPanel
                biz={biz}
                tags={tags}
                onChange={() => void load()}
                onSaved={() => {
                  setFlag(biz.id, "words");
                  rerender();
                }}
              />
            )}
          </>
        )}

        <HonestFooter />
      </main>
    </div>
  );
}

function Checklist({
  steps,
}: {
  steps: { label: string; done: boolean }[];
}) {
  const done = steps.filter((step) => step.done).length;

  return (
    <section className="animate-fade-up border-b border-border pb-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl text-navy">Getting started</h2>
        <span className="text-sm text-muted-foreground">
          {done}/{steps.length} done
        </span>
      </div>

      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          className="btn-gold h-full rounded-full !p-0 transition-all"
          style={{ width: `${(done / steps.length) * 100}%` }}
        />
      </div>

      <ol className="mt-5 grid gap-3 sm:grid-cols-4">
        {steps.map((step, index) => (
          <li key={step.label} className="flex items-center gap-3">
            <span
              className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-semibold ${
                step.done
                  ? "btn-gold !p-0"
                  : "border border-border text-muted-foreground"
              }`}
            >
              {step.done ? <Check className="h-4 w-4" /> : index + 1}
            </span>

            <span
              className={
                step.done
                  ? "text-navy line-through decoration-gold/60"
                  : "text-ink"
              }
            >
              {step.label}
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}

function PlanCard({ biz }: { biz: Biz }) {
  const left = daysLeft(biz.plan_expires_at);
  const expired = isExpired(biz.plan_expires_at);

  return (
    <section
      id="plan"
      className="animate-fade-up flex flex-col gap-4 border-y border-border p-6 sm:flex-row sm:items-center sm:justify-between"
    >
      <div className="flex items-center gap-4">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-navy text-gold-light">
          <Crown className="h-6 w-6" />
        </span>

        <div>
          <p className="text-sm text-muted-foreground">Your plan</p>
          <p className="font-serif text-2xl text-navy">
            {PLAN_LABEL[biz.plan as Plan] ?? biz.plan}
          </p>
          <p
            className={`text-sm ${
              expired ? "text-destructive" : "text-muted-foreground"
            }`}
          >
            {expired
              ? "Expired — contact us to renew"
              : `${left} day${left === 1 ? "" : "s"} left`}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <a
          className="btn-gold"
          href={CONTACT.whatsapp}
          target="_blank"
          rel="noreferrer"
        >
          <MessageCircle className="h-4 w-4" />
          Contact on WhatsApp
        </a>

        <a className="btn-outline" href={CONTACT.email}>
          <Mail className="h-4 w-4" />
          Email us
        </a>
      </div>
    </section>
  );
}




function Stats({ events }: { events: Ev[] }) {
  const [days, setDays] = useState<"today" | 7 | 30>(7);

  
const analytics = useMemo(() => {
  const now = new Date();

  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );

  const startDate =
    days === "today"
      ? startOfToday
      : new Date(now.getTime() - days * 24 * 60 * 60 * 1000);

  const filtered = events.filter((event) => {
    const time = new Date(event.created_at).getTime();
    return time >= startDate.getTime() && time <= now.getTime();
  });

  const count = (type: string) =>
    filtered.filter((event) => event.type === type).length;

  const chart: {
    dateKey: string;
    date: string;
    scans: number;
    copies: number;
    clicks: number;
  }[] = [];

  if (days === "today") {
    // One data point per hour, including the current hour.
    for (let hour = 0; hour <= now.getHours(); hour++) {
      chart.push({
        dateKey: `${startOfToday.toISOString().slice(0, 10)}-${String(hour).padStart(2, "0")}`,
        date: `${String(hour).padStart(2, "0")}:00`,
        scans: 0,
        copies: 0,
        clicks: 0,
      });
    }

    for (const event of filtered) {
      const hour = new Date(event.created_at).getHours();
      const bucket = chart[hour];

      if (!bucket) continue;

      if (event.type === "scan") bucket.scans += 1;
      if (event.type === "copy") bucket.copies += 1;
      if (event.type === "google_click") bucket.clicks += 1;
    }
  } else {
    const chartStart = new Date(startDate);
    chartStart.setHours(0, 0, 0, 0);

    const chartEnd = new Date(now);
    chartEnd.setHours(0, 0, 0, 0);

    const byDate = new Map<string, (typeof chart)[number]>();

    for (
      const day = new Date(chartStart);
      day <= chartEnd;
      day.setDate(day.getDate() + 1)
    ) {
      const dateKey = [
        day.getFullYear(),
        String(day.getMonth() + 1).padStart(2, "0"),
        String(day.getDate()).padStart(2, "0"),
      ].join("-");

      const bucket = {
        dateKey,
        date: day.toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
        }),
        scans: 0,
        copies: 0,
        clicks: 0,
      };

      chart.push(bucket);
      byDate.set(dateKey, bucket);
    }

    for (const event of filtered) {
      const eventDate = new Date(event.created_at);
      const dateKey = [
        eventDate.getFullYear(),
        String(eventDate.getMonth() + 1).padStart(2, "0"),
        String(eventDate.getDate()).padStart(2, "0"),
      ].join("-");

      const bucket = byDate.get(dateKey);
      if (!bucket) continue;

      if (event.type === "scan") bucket.scans += 1;
      if (event.type === "copy") bucket.copies += 1;
      if (event.type === "google_click") bucket.clicks += 1;
    }
  }

  return {
    scan: count("scan"),
    copy: count("copy"),
    click: count("google_click"),
    chart,
  };
}, [events, days]);


  const conversion = analytics.scan
    ? Math.round((analytics.click / analytics.scan) * 100)
    : 0;

  const cards = [
    ["Scans", analytics.scan, ScanLine],
    ["Copies", analytics.copy, Copy],
    ["Google clicks", analytics.click, MousePointerClick],
    ["Conversion", `${conversion}%`, TrendingUp],
  ] as const;

  return (
    <section id="activity" className="space-y-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl text-navy">Your numbers</h2>

        <div className="flex rounded-full bg-muted p-1 text-sm">
          {(
            [
              { value: "today", label: "Today" },
              { value: 7, label: "7 days" },
              { value: 30, label: "30 days" },
            ] as const
          ).map((option) => (
            <Button
              key={option.value}
              type="button"
              variant="ghost"
              aria-pressed={days === option.value}
              onClick={() => setDays(option.value)}
              className={`rounded-full px-3 py-1.5 transition-all sm:px-4 ${
                days === option.value
                  ? "bg-card text-navy shadow"
                  : "text-muted-foreground"
              }`}
            >
              {option.label}
            </Button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {cards.map(([label, value, Icon], index) => (
          <div
            key={label}
            className="panel-stat card-premium animate-fade-up p-5"
            style={{ animationDelay: `${index * 60}ms` }}
          >
            <div className="mb-4 flex items-center justify-between gap-2">
              <p className="text-sm text-muted-foreground">{label}</p>
              <Icon className="panel-stat-icon shrink-0" />
            </div>

            <p className="mt-1 font-serif text-4xl text-navy">{value}</p>
          </div>
        ))}
      </div>

      <p className="text-xs text-muted-foreground">
        Conversion = Google clicks ÷ scans.
      </p>

      <div className="card-premium p-4 sm:p-6">
        <div className="mb-5">
          
<h3 className="text-lg font-semibold text-navy">
  {days === "today" ? "Hourly activity" : "Daily activity"}
</h3>
<p className="mt-1 text-sm text-muted-foreground">
  {days === "today"
    ? "Scans, copies, and Google clicks by hour today."
    : "Scans, copies, and Google clicks for the selected period."}
</p>

        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={analytics.chart}
              margin={{ top: 8, right: 8, left: -18, bottom: 4 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="currentColor"
                opacity={0.12}
              />

              <XAxis
                dataKey="date"
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
              />

              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12 }}
                tickLine={false}
                axisLine={false}
                width={32}
              />

              <Tooltip
                labelFormatter={(_, payload) =>
                  payload?.[0]?.payload?.date
                    ? `${payload[0].payload.date}`
                    : ""
                }
              />

              <Legend wrapperStyle={{ fontSize: 12 }} />

              <Line
                type="linear"
                dataKey="scans"
                name="Scans"
                stroke="#17365D"
                strokeWidth={2.5}
                dot={{ r: 3, fill: "#17365D" }}
                activeDot={{ r: 5 }}
              />

              <Line
                type="linear"
                dataKey="copies"
                name="Copies"
                stroke="#C9A227"
                strokeWidth={3}
                strokeDasharray="6 4"
                dot={{
                  r: 4,
                  fill: "#C9A227",
                  stroke: "#FFFFFF",
                  strokeWidth: 1,
                }}
                activeDot={{ r: 6 }}
              />

              {/* IMPORTANT: the chart data property is "clicks". */}
              <Line
                type="linear"
                dataKey="clicks"
                name="Google clicks"
                stroke="#2F855A"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "#2F855A" }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {analytics.chart.every(
          (day) =>
            day.scans === 0 &&
            day.copies === 0 &&
            day.clicks === 0,
        ) && (
          <p className="mt-3 text-center text-sm text-muted-foreground">
            No review activity recorded for this period yet.
          </p>
        )}
      </div>
    </section>
  );
}





function ShopForm({
  biz,
  userId,
  onSaved,
}: {
  biz: Biz | null;
  userId: string;
  onSaved: () => void;
}) {
  const [name, setName] = useState(biz?.name ?? "");
  const [slug, setSlug] = useState(biz?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!!biz);
  const [url, setUrl] = useState(biz?.google_review_url ?? "");
  const [mobile, setMobile] = useState(biz?.mobile_number ?? (biz ? "" : "+91 "));
  const [mapsUrl, setMapsUrl] = useState(biz?.google_maps_url ?? "");
  const [instagramUrl, setInstagramUrl] = useState(biz?.instagram_url ?? "");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<
    Partial<Record<"name" | "slug" | "url" | "mobile" | "mapsUrl" | "instagramUrl", string>>
  >({});
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoBusy, setLogoBusy] = useState(false);

  useEffect(() => {
    setName(biz?.name ?? "");
    setSlug(biz?.slug ?? "");
    setSlugTouched(!!biz);
    setUrl(biz?.google_review_url ?? "");
    setMobile(biz?.mobile_number ?? (biz ? "" : "+91 "));
    setMapsUrl(biz?.google_maps_url ?? "");
    setInstagramUrl(biz?.instagram_url ?? "");
    setLogoFile(null);
  }, [biz?.id, biz?.name, biz?.slug, biz?.google_review_url, biz?.mobile_number, biz?.google_maps_url, biz?.instagram_url]);

  // Extract a Storage object path only from this bucket's public URL.
  function getLogoStoragePath(logoUrl: string | null | undefined) {
    if (!logoUrl) return null;

    try {
      const parsed = new URL(logoUrl);
      const marker = "/storage/v1/object/public/business-logos/";
      const index = parsed.pathname.indexOf(marker);

      if (index === -1) return null;

      const path = parsed.pathname.slice(index + marker.length);
      return path ? decodeURIComponent(path) : null;
    } catch {
      return null;
    }
  }

  async function uploadLogo() {
    if (!biz) {
      toast.error("Save your shop details before uploading a logo.");
      return;
    }

    if (!logoFile) {
      toast.error("Please choose a logo image first.");
      return;
    }

    if (!["image/png", "image/jpeg", "image/webp"].includes(logoFile.type)) {
      toast.error("Choose a PNG, JPG, or WebP image.");
      return;
    }

    if (logoFile.size > 2 * 1024 * 1024) {
      toast.error("Logo must be 2 MB or smaller.");
      return;
    }

    setLogoBusy(true);
    let uploadedPath: string | null = null;

    try {
      const safeName = logoFile.name.replace(/[^a-zA-Z0-9._-]/g, "-");
      uploadedPath = `${biz.id}/${crypto.randomUUID()}-${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from("business-logos")
        .upload(uploadedPath, logoFile, {
          cacheControl: "3600",
          upsert: false,
          contentType: logoFile.type,
        });

      if (uploadError) throw uploadError;

      const { data } = supabase.storage
        .from("business-logos")
        .getPublicUrl(uploadedPath);

      const oldPath = getLogoStoragePath(biz.logo_url);

      const { error: saveError } = await supabase
        .from("businesses")
        .update({ logo_url: data.publicUrl })
        .eq("id", biz.id)
        .eq("owner_id", userId);

      if (saveError) throw saveError;

      // The new logo is saved. Now clean up the previous file, if any.
      if (oldPath && oldPath !== uploadedPath) {
        const { error: oldFileError } = await supabase.storage
          .from("business-logos")
          .remove([oldPath]);

        if (oldFileError) {
          console.warn("Old logo could not be deleted:", oldFileError);
          toast.warning(
            "Logo updated, but the previous image could not be deleted from Storage.",
          );
        }
      }

      setLogoFile(null);
      toast.success("Business logo saved.");
      onSaved();
    } catch (error) {
      console.error("Logo upload failed:", error);

      // Clean up a newly uploaded file if saving its URL failed.
      if (uploadedPath) {
        const { error: cleanupError } = await supabase.storage
          .from("business-logos")
          .remove([uploadedPath]);

        if (cleanupError) {
          console.warn("Uploaded logo cleanup failed:", cleanupError);
        }
      }

      toast.error(
        "Couldn't upload the logo. Check your Supabase Storage policies and try again.",
      );
    } finally {
      setLogoBusy(false);
    }
  }

  async function removeLogo() {
  if (!biz?.logo_url) {
    toast.error("No business logo found.");
    return;
  }

  const confirmed = window.confirm(
    "Are you sure you want to permanently delete this business logo?"
  );

  if (!confirmed) return;

  setLogoBusy(true);

  try {
    const bucket = "business-logos";
    const logoUrl = new URL(biz.logo_url);
    const marker = `/storage/v1/object/public/${bucket}/`;
    const markerIndex = logoUrl.pathname.indexOf(marker);

    if (markerIndex === -1) {
      throw new Error(
        "Could not find the logo's storage path. The database was not changed."
      );
    }

    const storagePath = decodeURIComponent(
      logoUrl.pathname.slice(markerIndex + marker.length)
    );

    if (!storagePath || !storagePath.startsWith(`${biz.id}/`)) {
      throw new Error(
        "Invalid logo storage path. The database was not changed."
      );
    }

    // STEP 1: Delete the actual image from Supabase Storage.
    const { data: removedFiles, error: storageError } =
      await supabase.storage
        .from(bucket)
        .remove([storagePath]);

    console.log("Logo storage path:", storagePath);
    console.log("Storage deletion result:", removedFiles);
    console.log("Storage deletion error:", storageError);

    if (storageError) {
      throw new Error(
        `Storage deletion failed: ${storageError.message}`
      );
    }

    if (!removedFiles || removedFiles.length === 0) {
      throw new Error(
        "Supabase did not confirm deletion. Check the storage path and permissions."
      );
    }

    // STEP 2: Clear the logo URL from the database.
    const { error: databaseError } = await supabase
      .from("businesses")
      .update({ logo_url: null })
      .eq("id", biz.id)
      .eq("owner_id", userId);

    if (databaseError) {
      throw new Error(
        `Image deleted from Storage, but database update failed: ${databaseError.message}`
      );
    }

    // STEP 3: Update the dashboard.
    setLogoFile(null);

    toast.success("Logo deleted from Storage and database.");
    onSaved();
  } catch (error) {
    console.error("Logo deletion failed:", error);

    toast.error(
      error instanceof Error
        ? error.message
        : "Failed to delete the business logo."
    );
  } finally {
    setLogoBusy(false);
  }
}

  async function save(event: React.FormEvent) {
    event.preventDefault();

    const validationErrors: Partial<
      Record<"name" | "slug" | "url" | "mobile" | "mapsUrl" | "instagramUrl", string>
    > = {};

    if (!name.trim()) {
      validationErrors.name = "Please enter your shop name.";
    }

    if (!SLUG_RE.test(slug)) {
      validationErrors.slug =
        "Use lowercase letters, numbers and hyphens only.";
    }

    if (url.trim() && !isValidGoogleUrl(url)) {
      validationErrors.url =
        "Link must start with https://g.page/, https://search.google.com/ or https://maps.app.goo.gl/";
    }

    const mobileResult = mobileNumberSchema.safeParse(mobile);
    const mapsResult = googleMapsUrlSchema.safeParse(mapsUrl);
    if ((!biz || mobile.trim() || hasBusinessMobile(biz.mobile_number)) && !mobileResult.success) {
      validationErrors.mobile = mobileResult.error.issues[0]?.message ?? "Enter a valid business mobile number.";
    }
    if (!mapsResult.success) {
      validationErrors.mapsUrl = mapsResult.error.issues[0]?.message ?? "Enter a valid Google Maps link.";
    }
    if (instagramUrl.trim() && !isValidInstagramUrl(instagramUrl)) {
      validationErrors.instagramUrl = "Enter a valid Instagram profile URL (https://www.instagram.com/username).";
    }

    setErrors(validationErrors);
    if (Object.keys(validationErrors).length) return;

    setBusy(true);

    try {
      const { data: available, error: slugError } = await supabase.rpc(
        "slug_available",
        {
          _slug: slug,
          ...(biz ? { _exclude: biz.id } : {}),
        },
      );

      if (slugError) throw slugError;

      if (!available) {
        setErrors({ slug: "This link name is taken. Try another." });
        return;
      }

      const row = {
        name: name.trim(),
        slug,
        google_review_url: url.trim(),
        ...(mobileResult.success ? { mobile_number: mobileResult.data } : {}),
        google_maps_url: mapsResult.success ? mapsResult.data || null : null,
        instagram_url: instagramUrl.trim() || null,
      };

      const result = biz
        ? await supabase
            .from("businesses")
            .update(row)
            .eq("id", biz.id)
            .eq("owner_id", userId)
        : await supabase
            .from("businesses")
            .insert({ ...row, owner_id: userId });

      if (result.error) throw result.error;

      toast.success("Shop details saved.");
      onSaved();
    } catch (error) {
      console.error("Saving shop details failed:", error);
      toast.error("Couldn't save. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form
      id="shop-details"
      onSubmit={save}
      className="card-premium animate-fade-up space-y-4 p-6"
    >
      <h2 className="text-xl text-navy">Shop details</h2>

      <fieldset id="business-details" className="space-y-4 border-b border-border pb-4">
        <legend className="mb-3 text-lg font-medium text-navy">Business Details</legend>
        <Field label="Business Mobile Number" error={errors.mobile}>
          <input id="business-mobile" type="tel" autoComplete="tel" className="input-ivory" value={mobile}
            onChange={(event) => setMobile(event.target.value)} maxLength={32}
            required={!biz || hasBusinessMobile(biz.mobile_number)} placeholder="+91 98765 43210" />
        </Field>
        <Field label="Google Maps / Google Business Profile Link (optional)" error={errors.mapsUrl}>
          <input type="url" className="input-ivory" value={mapsUrl} onChange={(event) => setMapsUrl(event.target.value)}
            maxLength={2048} placeholder="https://maps.app.goo.gl/..." />
        </Field>
        <Field label="Instagram Profile URL (optional)" error={errors.instagramUrl}>
          <input
            type="url"
            className="input-ivory"
            value={instagramUrl}
            onChange={(event) => setInstagramUrl(event.target.value)}
            maxLength={2048}
            placeholder="https://www.instagram.com/yourshop/"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            Customers can open your Instagram profile from your review page.
          </p>
        </Field>
      </fieldset>

      <Field label="Shop name" error={errors.name}>
        <input
          className="input-ivory"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            if (!slugTouched) setSlug(slugify(event.target.value));
          }}
          placeholder="Sharma General Store"
        />
      </Field>

      <Field label="Page link" error={errors.slug}>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">/r/</span>
          <input
            className="input-ivory"
            value={slug}
            onChange={(event) => {
              setSlugTouched(true);
              setSlug(
                event.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""),
              );
            }}
            placeholder="sharma-general-store"
          />
        </div>
      </Field>

      <Field label="Google review link (required)" error={errors.url}>
        <input
          className="input-ivory"
          value={url}
          onChange={(event) => setUrl(event.target.value)}
          placeholder="https://g.page/r/..."
        />
        <p className="mt-2 flex gap-2 rounded-xl bg-muted p-3 text-xs text-muted-foreground">
          <Info className="h-4 w-4 shrink-0 text-gold" />
          Find this in your Google Business Profile using “Ask for reviews”
          or “Share review form”, then copy the link.
        </p>
      </Field>

      <div className="space-y-3">
        <div className="text-sm font-medium">Business logo</div>

        {biz?.logo_url && (
          <div className="flex flex-wrap items-center gap-4">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-white p-2 shadow-sm">
              <img
                src={biz.logo_url}
                alt={`${biz.name} logo`}
                className="h-full w-full rounded-full object-contain"
                loading="eager"
                referrerPolicy="no-referrer"
              />
            </div>

            <div className="space-y-2">
              <p className="text-sm font-medium">Current business logo</p>
              <Button
                type="button"
                variant="ghost"
                className="btn-outline text-destructive"
                onClick={() => void removeLogo()}
                disabled={logoBusy}
              >
                {logoBusy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Trash2 className="h-4 w-4" />
                )}
                Remove logo
              </Button>
            </div>
          </div>
        )}

        <input
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="input-ivory w-full"
          onChange={(event) =>
            setLogoFile(event.target.files?.[0] ?? null)
          }
          disabled={!biz || logoBusy}
          aria-label="Choose business logo"
        />

        <p className="text-xs text-muted-foreground">
          PNG, JPG, or WebP. Maximum 2 MB.
          {!biz && " Save your shop details first."}
        </p>

        <Button
          type="button"
          variant="ghost"
          className="btn-outline"
          onClick={() => void uploadLogo()}
          disabled={!biz || !logoFile || logoBusy}
        >
          {logoBusy ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Upload className="h-4 w-4" />
          )}
          {logoBusy ? "Working..." : "Upload logo"}
        </Button>
      </div>

      <Button
        variant="ghost"
        type="submit"
        className="btn-gold"
        disabled={busy || logoBusy}
      >
        {busy && <Loader2 className="h-4 w-4 animate-spin" />}
        Save details
      </Button>
    </form>
  );
}


function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string | undefined;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-medium">
        <span className="mb-1.5 block">{label}</span>
        {children}
      </label>

      {error && <p className="mt-1 text-sm text-destructive">{error}</p>}
    </div>
  );
}

function QrPanel({
  biz,
  link,
  onAction,
}: {
  biz: Biz;
  link: string;
  onAction: (key: string) => void;
}) {
  const [qr, setQr] = useState("");
  const [showTemplates, setShowTemplates] = useState(false);
  const [selected, setSelected] =
    useState<QrCardTemplate>("premium-gold");
  const [previews, setPreviews] = useState<
    Partial<Record<QrCardTemplate, string>>
  >({});
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    let cancelled = false;

    qrDataUrl(link)
      .then((url) => {
        if (!cancelled) setQr(url);
      })
      .catch(() => {
        if (!cancelled) toast.error("Couldn't generate the QR code.");
      });

    return () => {
      cancelled = true;
    };
  }, [link]);

  useEffect(() => {
    if (!showTemplates) return;

    let cancelled = false;

    async function makePreviews() {
      try {
        const entries = await Promise.all(
          QR_CARD_TEMPLATES.map(async (template) => {
            const image = await qrCardDataUrl(
              biz.name,
              link,
              template.id,
              biz.logo_url,
            );

            return [template.id, image] as const;
          }),
        );

        if (!cancelled) {
          setPreviews(Object.fromEntries(entries));
        }
      } catch (error) {
        console.error("QR card preview generation failed:", error);
        if (!cancelled) toast.error("Couldn't create card previews.");
      }
    }

    void makePreviews();

    return () => {
      cancelled = true;
    };
  }, [showTemplates, biz.name, biz.logo_url, link]);

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(link);
      toast.success("Link copied");
    } catch {
      toast.error("Couldn't copy. Please copy it manually.");
    }
  }

  async function downloadSelected() {
    setGenerating(true);

    try {
      const image =
        previews[selected] ??
        (await qrCardDataUrl(biz.name, link, selected, biz.logo_url));

      downloadDataUrl(image, `${biz.slug}-${selected}-qr-card.png`);
      onAction("qr");
      setShowTemplates(false);

      toast.success(
        `${QR_CARD_TEMPLATES.find((template) => template.id === selected)?.name} card downloaded`,
      );
    } catch (error) {
      console.error("QR card download failed:", error);
      toast.error("Couldn't download the QR card. Please try again.");
    } finally {
      setGenerating(false);
    }
  }

  return (
    <section id="qr-code" className="card-premium animate-fade-up p-6">
      <h2 className="text-xl text-navy">Your QR code</h2>

      <div className="mt-4 flex flex-col items-center gap-5 xl:flex-row xl:items-start">
        {qr ? (
          <img
            src={qr}
            alt="QR code for your review page"
            className="h-44 w-44 rounded-2xl border border-border"
          />
        ) : (
          <Skeleton className="h-44 w-44" />
        )}

        <div className="w-full space-y-3">
          <div className="flex items-center gap-2 rounded-xl bg-muted p-2 pl-3 text-sm">
            <span className="truncate">{link}</span>

            <Button
              variant="ghost"
              onClick={() => void copyLink()}
              className="btn-outline ml-auto !px-3 !py-1.5"
              aria-label="Copy link"
            >
              <Copy className="h-4 w-4" />
            </Button>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="ghost"
              className="btn-gold"
              onClick={() => {
                if (!qr) return;
                downloadDataUrl(qr, `${biz.slug}-qr.png`);
                onAction("qr");
              }}
              disabled={!qr}
            >
              <Download className="h-4 w-4" />
              Download QR
            </Button>

            <Button
              variant="ghost"
              className="btn-outline"
              onClick={() => setShowTemplates(true)}
            >
              <Printer className="h-4 w-4" />
              Choose QR card design
            </Button>

            <a
              className="btn-outline"
              href={`/r/${biz.slug}`}
              target="_blank"
              rel="noreferrer"
              onClick={() => onAction("test")}
            >
              <ExternalLink className="h-4 w-4" />
              Preview my page
            </a>
          </div>

          {!biz.is_active && (
            <p className="text-sm text-destructive">
              Your page is currently turned off by an admin.
            </p>
          )}
        </div>
      </div>

      {showTemplates && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="qr-template-title"
        >
          <div className="my-auto w-full max-w-5xl rounded-2xl bg-background p-5 shadow-2xl sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 id="qr-template-title" className="text-2xl text-navy">
                  Choose your QR card design
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Select a design for {biz.name}. Your QR code links to your
                  review page.
                </p>
              </div>

              <Button
                variant="ghost"
                className="btn-outline"
                onClick={() => setShowTemplates(false)}
              >
                Close
              </Button>
            </div>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {QR_CARD_TEMPLATES.map((template) => {
                const active = selected === template.id;
                const preview = previews[template.id];

                return (
                  <button
                    key={template.id}
                    type="button"
                    onClick={() => setSelected(template.id)}
                    aria-pressed={active}
                    className={`overflow-hidden rounded-xl border-2 text-left transition ${
                      active
                        ? "border-amber-500 ring-2 ring-amber-500/20"
                        : "border-border hover:border-amber-300"
                    }`}
                  >
                    <div className="relative bg-muted p-3">
                      {preview ? (
                        <img
                          src={preview}
                          alt={`${template.name} preview for ${biz.name}`}
                          className="mx-auto max-h-64 w-auto rounded-md object-contain shadow"
                        />
                      ) : (
                        <div className="grid h-64 place-items-center">
                          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        </div>
                      )}

                      {active && (
                        <span className="absolute right-5 top-5 flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-semibold text-emerald-700 shadow">
                          <Check className="h-3.5 w-3.5" />
                          Selected
                        </span>
                      )}
                    </div>

                    <div className="p-3">
                      <p className="font-semibold text-foreground">
                        {template.name}
                      </p>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {template.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-border pt-5">
              <Button
                variant="ghost"
                className="btn-outline"
                onClick={() => setShowTemplates(false)}
              >
                Cancel
              </Button>

              <Button
                className="btn-gold"
                onClick={() => void downloadSelected()}
                disabled={generating}
              >
                {generating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Download className="h-4 w-4" />
                )}
                Download selected PNG
              </Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function WordsPanel({
  biz,
  tags,
  onChange,
  onSaved,
}: {
  biz: Biz;
  tags: Tag[];
  onChange: () => void;
  onSaved: () => void;
}) {
  const defaults = tags.filter((tag) => !tag.business_id);
  const custom = tags.filter((tag) => tag.business_id);

  const [hidden, setHidden] = useState<string[]>(biz.hidden_tag_ids);
  const [en, setEn] = useState("");
  const [hi, setHi] = useState("");
  const [mr, setMr] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setHidden(biz.hidden_tag_ids);
  }, [biz.id, biz.hidden_tag_ids]);

  async function saveWords() {
    setBusy(true);

    const { error } = await supabase
      .from("businesses")
      .update({ hidden_tag_ids: hidden })
      .eq("id", biz.id);

    setBusy(false);

    if (error) {
      toast.error("Couldn't save words.");
      return;
    }

    toast.success("Words saved");
    onSaved();
    onChange();
  }

  async function addWord(event: React.FormEvent) {
    event.preventDefault();

    if (!en.trim()) {
      toast.error("English word is required.");
      return;
    }

    const { error } = await supabase.from("tags").insert({
      business_id: biz.id,
      label_en: en.trim(),
      label_hi: hi.trim() || null,
      label_mr: mr.trim() || null,
      sort_order: 100 + custom.length,
    });

    if (error) {
      toast.error("Couldn't add word.");
      return;
    }

    setEn("");
    setHi("");
    setMr("");

    toast.success("Word added");
    onSaved();
    onChange();
  }

  async function remove(id: string) {
    const { error } = await supabase.from("tags").delete().eq("id", id);

    if (error) {
      toast.error("Couldn't remove word.");
      return;
    }

    toast.success("Word removed");
    onChange();
  }

  return (
    <section
      id="words"
      className="animate-fade-up border-t border-border pt-6"
    >
      <h2 className="text-xl text-navy">Choose words</h2>
      <p className="text-sm text-muted-foreground">
        Tap to show or hide words on your page.
      </p>

      <div className="mt-4 flex flex-wrap gap-2">
        {defaults.map((tag, index) => {
          const visible = !hidden.includes(tag.id);

          return (
            <Button
              variant="ghost"
              key={tag.id}
              aria-pressed={visible}
              data-selected={visible}
              className="chip animate-chip"
              style={{ animationDelay: `${index * 30}ms` }}
              onClick={() =>
                setHidden(
                  visible
                    ? [...hidden, tag.id]
                    : hidden.filter((hiddenId) => hiddenId !== tag.id),
                )
              }
            >
              {visible && <Check className="h-3.5 w-3.5" />}
              {tag.label_en}
            </Button>
          );
        })}
      </div>

      <Button
        variant="ghost"
        className="btn-gold mt-4"
        onClick={() => void saveWords()}
        disabled={busy}
      >
        {busy && <Loader2 className="h-4 w-4 animate-spin" />}
        Save words
      </Button>

      <h3 className="mt-8 text-lg text-navy">Your own words</h3>

      {custom.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">
          No custom words yet — add something special about your shop.
        </p>
      ) : (
        <ul className="mt-3 flex flex-wrap gap-2">
          {custom.map((tag) => (
            <li key={tag.id} className="chip" data-selected="true">
              {tag.label_en}
              {tag.label_hi && (
                <span lang="hi" className="opacity-70">
                  · {tag.label_hi}
                </span>
              )}
              {tag.label_mr && (
                <span lang="mr" className="opacity-70">
                  · {tag.label_mr}
                </span>
              )}

              <Button
                variant="ghost"
                onClick={() => void remove(tag.id)}
                aria-label={`Remove ${tag.label_en}`}
                className="ml-1 hover:text-destructive"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            </li>
          ))}
        </ul>
      )}

      <form
        onSubmit={addWord}
        className="mt-4 grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]"
      >
        <input
          className="input-ivory"
          aria-label="English custom word"
          placeholder="English (required)"
          value={en}
          onChange={(event) => setEn(event.target.value)}
        />

        <input
          className="input-ivory"
          lang="hi"
          aria-label="Hindi custom word"
          placeholder="हिंदी (optional)"
          value={hi}
          onChange={(event) => setHi(event.target.value)}
        />

        <input
          className="input-ivory"
          lang="mr"
          aria-label="Marathi custom word"
          placeholder="मराठी (optional)"
          value={mr}
          onChange={(event) => setMr(event.target.value)}
        />

        <Button variant="ghost" type="submit" className="btn-outline">
          <Plus className="h-4 w-4" />
          Add
        </Button>
      </form>
    </section>
  );
}