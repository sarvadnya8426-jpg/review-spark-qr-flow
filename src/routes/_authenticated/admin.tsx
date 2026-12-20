
import { createFileRoute, redirect } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  ChevronDown,
  Download,
  ExternalLink,
  Pencil,
  Search,
  Trash2,
  Loader2,
  Store,
  ScanLine,
  Copy,
  MousePointerClick,
  Percent,
  Phone,
  MessageCircle,
  Instagram,
  CalendarClock,
  RefreshCw,
  Building2,
  Mail,
  CalendarDays,
  CreditCard,
  Activity,
  ShieldCheck,
  AlertCircle,
  Clock3,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import "@/components/dashboard/panels.css";
import "@/components/motion/motion.css";
import { AnimatedNumber } from "@/components/motion/animated-number";
import { Expandable } from "@/components/motion/expandable";
import { useFlip } from "@/components/motion/use-flip";
import { Button } from "@/components/ui/button";
import { AppHeader } from "@/components/app-header";
import { Skeleton } from "@/components/brand";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { reviewLinkIssue } from "@/lib/link-check";
import { weeklyMessage } from "@/lib/weekly";
import { normalizeWhatsAppNumber } from "@/lib/whatsapp";
import { ReviewEditor } from "@/components/reviews/review-editor";
import { isValidGoogleUrl, SLUG_RE } from "@/lib/review";
import { PLAN_LABEL, type Plan } from "@/lib/contact";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: async ({ context }) => {
    const { data } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", context.user.id)
      .eq("role", "admin");

    if (!data?.length) throw redirect({ to: "/dashboard" });
  },
  head: () => ({
    meta: [
      { title: "Super Admin — Review Spark" },
      {
        name: "description",
        content: "Manage Review Spark businesses, plans and platform activity.",
      },
      { property: "og:title", content: "Super Admin — Review Spark" },
      { property: "og:description", content: "Manage Review Spark businesses, plans and platform activity." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Admin,
});

type Row = {
  id: string;
  owner_email: string | null;
  slug: string;
  name: string;
  google_review_url: string;
  mobile_number: string | null;
  instagram_url: string | null;
  is_active: boolean;
  created_at: string;
  plan: string;
  plan_expires_at: string;
  scans: number;
  copies: number;
  clicks: number;
};

type PlanStatus =
  | "All"
  | "Active"
  | "Expiring Soon"
  | "Expired"
  | "Inactive";

function getPlanStatus(row: Row): Exclude<PlanStatus, "All"> {
  if (!row.is_active) return "Inactive";
  if (!row.plan_expires_at) return "Expired";

  const expiry = new Date(row.plan_expires_at).getTime();

  if (Number.isNaN(expiry)) return "Expired";
  if (expiry < Date.now()) return "Expired";

  if (expiry <= Date.now() + 7 * 24 * 60 * 60 * 1000) {
    return "Expiring Soon";
  }

  return "Active";
}

function formatDate(value: string | null | undefined) {
  if (!value) return "Not set";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not set";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function normalizePhone(value: string | null | undefined) {
  let digits = (value ?? "").replace(/\D/g, "");

  if (digits.startsWith("00")) digits = digits.slice(2);

  if (digits.startsWith("0") && digits.length === 11) {
    digits = digits.slice(1);
  }

  // Assume Indian numbers without a country code use +91.
  if (digits.length === 10) digits = `91${digits}`;

  return digits;
}

async function sendWeeklyReport(row: Row, phoneDigits: string) {
  // Opened first so the browser doesn't block the pop-up while data loads.
  const popup = window.open("", "_blank");
  const since = new Date(Date.now() - 14 * 864e5).toISOString();
  const { data, error } = await supabase
    .from("events")
    .select("type,created_at")
    .eq("business_id", row.id)
    .gte("created_at", since)
    .limit(10000);

  if (error) {
    popup?.close();
    toast.error("Couldn't load this shop's activity.");
    return;
  }

  const link = `https://wa.me/${phoneDigits}?text=${encodeURIComponent(weeklyMessage(row.name, data ?? []))}`;
  if (popup) popup.location.href = link;
  else window.location.href = link;
}

type SortKey = "newest" | "scans" | "clicks" | "conversion" | "name";

const SORT_LABEL: Record<SortKey, string> = {
  newest: "Newest first",
  scans: "Most scans",
  clicks: "Most Google clicks",
  conversion: "Best conversion",
  name: "Name A to Z",
};

const rate = (r: { scans: number; clicks: number }) => (r.scans > 0 ? r.clicks / r.scans : 0);

const SORTERS: Record<SortKey, (a: Row, b: Row) => number> = {
  newest: (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
  scans: (a, b) => b.scans - a.scans || SORTERS.newest(a, b),
  clicks: (a, b) => b.clicks - a.clicks || SORTERS.newest(a, b),
  conversion: (a, b) => rate(b) - rate(a) || SORTERS.newest(a, b),
  name: (a, b) => a.name.localeCompare(b.name),
};

function renewalMessage(row: Row) {
  const status = getPlanStatus(row);
  const expiry = formatDate(row.plan_expires_at);
  const planName = PLAN_LABEL[row.plan as Plan] ?? row.plan ?? "current";

  let timing = `is scheduled to expire on ${expiry}`;

  if (status === "Expired") timing = `expired on ${expiry}`;
  if (status === "Expiring Soon") timing = `is due for renewal on ${expiry}`;

  return [
    "Hello! This is the Review Spark team.",
    "",
    `Your ${planName} plan for ${row.name} ${timing}.`,
    "Please contact us to renew your plan and continue enjoying Review Spark.",
    "",
    "Thank you!",
  ].join("\n");
}

function getStatusStyle(status: Exclude<PlanStatus, "All">) {
  switch (status) {
    case "Active":
      return "border-emerald-200 bg-emerald-50 text-emerald-700";
    case "Expiring Soon":
      return "border-amber-200 bg-amber-50 text-amber-800";
    case "Expired":
      return "border-rose-200 bg-rose-50 text-rose-700";
    case "Inactive":
      return "border-slate-200 bg-slate-100 text-slate-600";
  }
}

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

function Admin() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState<PlanStatus>("All");
  const [sort, setSort] = useState<SortKey>("newest");
  // Cards start folded to their heading. Clicking one opens the full details.
  const [openCards, setOpenCards] = useState<Set<string>>(new Set());
  const [edit, setEdit] = useState<Row | null>(null);
  const [reviewsFor, setReviewsFor] = useState<Row | null>(null);
  const [del, setDel] = useState<Row | null>(null);

  const load = useCallback(async () => {
    setLoadError(false);

    const { data, error } = await supabase.rpc("admin_businesses_v2");

    if (error) {
      console.error("Admin business query failed:", error);
      toast.error("Couldn't load businesses.");
      setLoadError(true);
      setRows([]);
      return;
    }

    const rawRows = data ?? [];
    const ids = rawRows.map((r) => r.id);

    // Keep the existing RPC unchanged and retrieve contact details separately.
    let phoneMap = new Map<string, string | null>();
    let instagramMap = new Map<string, string | null>();

    if (ids.length > 0) {
      const { data: phoneRows, error: phoneError } = await supabase
        .from("businesses")
        .select("id, mobile_number, instagram_url")
        .in("id", ids);

      if (phoneError) {
        console.error("Business phone lookup failed:", phoneError);
        toast.error(
          "Businesses loaded, but mobile numbers could not be retrieved.",
        );
      } else {
        phoneMap = new Map<string, string | null>(
          (phoneRows ?? []).map(
            (item) => [item.id, item.mobile_number] as [string, string | null],
          ),
        );
        instagramMap = new Map<string, string | null>(
          (phoneRows ?? []).map(
            (item) => [item.id, item.instagram_url] as [string, string | null],
          ),
        );
      }
    }

    setRows(
      rawRows.map((r) => ({
        ...r,
        mobile_number: phoneMap.get(r.id) ?? null,
        instagram_url: instagramMap.get(r.id) ?? null,
        scans: Number(r.scans),
        copies: Number(r.copies),
        clicks: Number(r.clicks),
      })),
    );
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const view = useMemo(() => {
    const search = q.trim().toLowerCase();

    return (rows ?? [])
      .filter((r) => {
        const matchesSearch = [
          r.name,
          r.slug,
          r.owner_email ?? "",
          r.mobile_number ?? "",
          r.instagram_url ?? "",
        ].some((value) => value.toLowerCase().includes(search));

        const matchesStatus =
          statusFilter === "All" || getPlanStatus(r) === statusFilter;

        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => SORTERS[sort](a, b));
  }, [rows, q, statusFilter, sort]);

  function toggleCard(id: string) {
    setOpenCards((current) => {
      const next = new Set(current);
      if (!next.delete(id)) next.add(id);
      return next;
    });
  }

  // Cards glide to their new place when the order changes.
  const listRef = useFlip<HTMLDivElement>(view.map((r) => r.id).join("|"));

  const totals = useMemo(
    () =>
      (rows ?? []).reduce(
        (t, r) => ({
          businesses: t.businesses + 1,
          active: t.active + (getPlanStatus(r) === "Active" ? 1 : 0),
          scans: t.scans + r.scans,
          copies: t.copies + r.copies,
          clicks: t.clicks + r.clicks,
          expiring:
            t.expiring + (getPlanStatus(r) === "Expiring Soon" ? 1 : 0),
          expired: t.expired + (getPlanStatus(r) === "Expired" ? 1 : 0),
        }),
        {
          businesses: 0,
          active: 0,
          scans: 0,
          copies: 0,
          clicks: 0,
          expiring: 0,
          expired: 0,
        },
      ),
    [rows],
  );

  async function toggle(r: Row) {
    const { error } = await supabase
      .from("businesses")
      .update({ is_active: !r.is_active })
      .eq("id", r.id);

    if (error) {
      console.error("Business status update failed:", error);
      toast.error("Couldn't update status.");
      return;
    }

    toast.success(r.is_active ? "Business deactivated" : "Business activated");
    await load();
  }

  async function confirmDelete() {
    if (!del) return;

    const { error } = await supabase
      .from("businesses")
      .delete()
      .eq("id", del.id);

    setDel(null);

    if (error) {
      console.error("Business deletion failed:", error);
      toast.error("Couldn't delete. Check the database permissions.");
      return;
    }

    toast.success("Business deleted");
    await load();
  }

  function exportCsv() {
    const head = [
      "Name",
      "Owner email",
      "Mobile number",
      "Instagram URL",
      "Slug",
      "Scans",
      "Copies",
      "Google clicks",
      "Account status",
      "Plan",
      "Plan status",
      "Expires",
      "Created",
    ];

    const esc = (v: unknown) =>
      `"${String(v ?? "").replace(/"/g, '""')}"`;

    const lines = [
      head,
      ...view.map((r) => [
        r.name,
        r.owner_email,
        r.mobile_number,
        r.instagram_url,
        r.slug,
        r.scans,
        r.copies,
        r.clicks,
        r.is_active ? "Active" : "Inactive",
        PLAN_LABEL[r.plan as Plan] ?? r.plan,
        getPlanStatus(r),
        formatDate(r.plan_expires_at),
        formatDate(r.created_at),
      ]),
    ].map((line) => line.map(esc).join(","));

    const url = URL.createObjectURL(
      new Blob(["\uFEFF", lines.join("\n")], {
        type: "text/csv;charset=utf-8;",
      }),
    );

    const a = document.createElement("a");
    a.href = url;
    a.download = "reviewspark-businesses.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="dashboard-theme min-h-screen bg-slate-50/70">
      <AppHeader panel="admin" />

      <main className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:py-10">
        {/* Page heading */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-indigo-50 px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-indigo-700">
              <ShieldCheck className="h-4 w-4" />
              Platform management
            </div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Super Admin
            </h1>

            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
              Manage business accounts, monitor platform activity and follow
              up on subscription renewals.
            </p>
          </div>

          <Button
            variant="outline"
            onClick={() => void load()}
            disabled={!rows}
            className="h-10 rounded-xl border-slate-200 bg-white shadow-sm"
          >
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh data
          </Button>
        </div>

        {/* Overview cards */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            {
              label: "Total businesses",
              value: totals.businesses,
              icon: Store,
              color: "bg-indigo-50 text-indigo-600",
            },
            {
              label: "Active plans",
              value: totals.active,
              icon: ShieldCheck,
              color: "bg-emerald-50 text-emerald-600",
            },
            {
              label: "Expiring soon",
              value: totals.expiring,
              icon: CalendarClock,
              color: "bg-amber-50 text-amber-600",
            },
            {
              label: "Expired plans",
              value: totals.expired,
              icon: AlertCircle,
              color: "bg-rose-50 text-rose-600",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md sm:p-5"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-slate-500">
                    {item.label}
                  </p>
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.color}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </div>

                {rows ? (
                  <p className="mt-4 text-3xl font-bold tracking-tight text-slate-900">
                    <AnimatedNumber value={item.value} />
                  </p>
                ) : (
                  <Skeleton className="mt-4 h-9 w-20" />
                )}

                <p className="mt-1 text-xs text-slate-400">
                  Across your platform
                </p>
              </div>
            );
          })}
        </div>

        
        {/* Activity summary */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {[
            {
              label: "Total QR scans",
              value: totals.scans,
              icon: ScanLine,
              color: "text-indigo-600 bg-indigo-50",
            },
            {
              label: "Reviews copied",
              value: totals.copies,
              icon: Copy,
              color: "text-violet-600 bg-violet-50",
            },
            {
              label: "Google review clicks",
              value: totals.clicks,
              icon: MousePointerClick,
              color: "text-emerald-600 bg-emerald-50",
            },
            {
              label: "Conversion",
              value:
                totals.scans > 0
                  ? Math.round((totals.clicks / totals.scans) * 100)
                  : 0,
              suffix: "%",
              icon: Percent,
              color: "text-amber-700 bg-amber-50",
            },
          ].map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.label}
                className="flex items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm"
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.color}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm text-slate-500">{item.label}</p>
                  {rows ? (
                    <p className="mt-0.5 text-2xl font-bold text-slate-900">
                      <AnimatedNumber value={item.value} suffix={"suffix" in item ? item.suffix : ""} />
                    </p>
                  ) : (
                    <Skeleton className="mt-2 h-7 w-20" />
                  )}
                </div>
              </div>
            );
          })}
        </div>


        {/* Businesses section */}
        <section id="businesses" className="space-y-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                All businesses
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                View business profiles, contact owners and manage plans.
              </p>
            </div>

            <Button
              variant="outline"
              onClick={exportCsv}
              disabled={!rows || view.length === 0}
              className="h-10 rounded-xl border-slate-200 bg-white shadow-sm"
            >
              <Download className="mr-2 h-4 w-4" />
              Export CSV
            </Button>
          </div>

          {/* Search and filters */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5">
            <div className="flex flex-col gap-3 md:flex-row">
              <div className="relative min-w-0 flex-1">
                <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-50"
                  aria-label="Search businesses"
                  placeholder="Search business, email, mobile, Instagram or slug..."
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                />
              </div>

              <select
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 md:w-56"
                aria-label="Filter by plan status"
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as PlanStatus)
                }
              >
                <option value="All">All plan statuses</option>
                <option value="Active">Active plans</option>
                <option value="Expiring Soon">Expiring in 7 days</option>
                <option value="Expired">Expired plans</option>
                <option value="Inactive">Inactive businesses</option>
              </select>

              <select
                className="h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-50 md:w-48"
                aria-label="Sort businesses"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortKey)}
              >
                {(Object.keys(SORT_LABEL) as SortKey[]).map((key) => (
                  <option key={key} value={key}>
                    {SORT_LABEL[key]}
                  </option>
                ))}
              </select>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-4">
              <p className="text-sm text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-900">
                  {view.length}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-slate-900">
                  {rows?.length ?? 0}
                </span>{" "}
                businesses
              </p>

              {(q || statusFilter !== "All") && (
                <button
                  type="button"
                  className="text-sm font-semibold text-indigo-600 hover:text-indigo-800"
                  onClick={() => {
                    setQ("");
                    setStatusFilter("All");
                  }}
                >
                  Clear filters
                </button>
              )}
            </div>
          </div>

          {/* Loading state */}
          {!rows && (
            <div className="space-y-4">
              {[0, 1].map((i) => (
                <div
                  key={i}
                  className="rounded-2xl border border-slate-200 bg-white p-5"
                >
                  <Skeleton className="h-12 w-2/3" />
                  <Skeleton className="mt-5 h-24 w-full" />
                  <Skeleton className="mt-4 h-12 w-full" />
                </div>
              ))}
            </div>
          )}

          {/* Error state */}
          {loadError && (
            <div
              role="alert"
              className="rounded-2xl border border-rose-200 bg-white px-6 py-12 text-center shadow-sm"
            >
              <AlertCircle className="mx-auto mb-3 h-9 w-9 text-rose-500" />
              <h3 className="font-semibold text-slate-900">
                Couldn't load businesses
              </h3>
              <p className="mt-2 text-sm text-slate-500">
                Please try again to load the latest business data.
              </p>
              <Button
                className="mt-5 rounded-xl"
                onClick={() => void load()}
              >
                Try again
              </Button>
            </div>
          )}

          {/* Empty state */}
          {rows && !loadError && view.length === 0 && (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-14 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100">
                <Store className="h-7 w-7 text-slate-500" />
              </div>
              <h3 className="mt-4 font-semibold text-slate-900">
                No matching businesses
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Try changing your search or plan-status filter.
              </p>
              <Button
                variant="outline"
                className="mt-4 rounded-xl"
                onClick={() => {
                  setQ("");
                  setStatusFilter("All");
                }}
              >
                Clear filters
              </Button>
            </div>
          )}

          {/* Vertical business cards */}
          {rows && !loadError && view.length > 0 && (
            <div ref={listRef} className="relative grid grid-cols-1 gap-5">
              {view.map((r) => {
                const phoneDigits = normalizePhone(r.mobile_number);
                const hasPhone =
                  phoneDigits.length >= 10 && phoneDigits.length <= 15;
                const planStatus = getPlanStatus(r);
                const planName = PLAN_LABEL[r.plan as Plan] ?? r.plan ?? "Free Trial";
                const whatsappUrl = hasPhone
                  ? `https://wa.me/${phoneDigits}?text=${encodeURIComponent(
                      renewalMessage(r),
                    )}`
                  : undefined;

                  const instagramUrl =
  r.instagram_url && isValidInstagramUrl(r.instagram_url)
    ? r.instagram_url
    : undefined;

                return (
                  <article
                    key={r.id}
                    data-flip-id={r.id}
                    className="overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition duration-200 hover:border-slate-300 hover:shadow-md"
                  >
                    {/* Card heading */}
                    <div
                      className={`flex cursor-pointer flex-col gap-4 bg-gradient-to-r from-white via-white to-slate-50/80 p-5 sm:flex-row sm:items-start sm:justify-between sm:p-6 ${
                        openCards.has(r.id) ? "border-b border-slate-100" : ""
                      }`}
                      onClick={(event) => {
                        // Links, buttons and the Active switch keep doing their own job.
                        if ((event.target as HTMLElement).closest("a,button,input,[role=switch]")) return;
                        toggleCard(r.id);
                      }}
                    >
                      <div className="flex min-w-0 items-start gap-4">
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-lg font-bold text-white shadow-sm">
                          {r.name?.trim().charAt(0).toUpperCase() || "B"}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="break-words text-lg font-bold tracking-tight text-slate-900 sm:text-xl">
                            {r.name}
                          </h3>

                          <a
                            href={`/r/${r.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-flex max-w-full items-center gap-1.5 break-all text-sm text-slate-500 transition hover:text-indigo-600"
                          >
                            /r/{r.slug}
                            <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                          </a>

                          <div className="mt-3 flex flex-wrap items-center gap-2">
                            <span
                              className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${getStatusStyle(
                                planStatus,
                              )}`}
                            >
                              <span className="h-1.5 w-1.5 rounded-full bg-current" />
                              {planStatus}
                            </span>

                            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-100 bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                              <CreditCard className="h-3.5 w-3.5" />
                              {planName}
                            </span>

                            {reviewLinkIssue(r.google_review_url) && (
                              <span
                                title={reviewLinkIssue(r.google_review_url) ?? undefined}
                                className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800"
                              >
                                <AlertCircle className="h-3.5 w-3.5" />
                                Check review link
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
<div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5 sm:min-w-36 sm:justify-center">
                        <div>
                          <p className="text-xs text-slate-500">
                            Account status
                          </p>
                          <p
                            className={`mt-0.5 text-sm font-semibold ${
                              r.is_active
                                ? "text-emerald-700"
                                : "text-slate-500"
                            }`}
                          >
                            {r.is_active ? "Active" : "Inactive"}
                          </p>
                        </div>
                        <Switch
                          checked={r.is_active}
                          onCheckedChange={() => void toggle(r)}
                          aria-label={`Active status for ${r.name}`}
                        />
                      </div>
                      <button
                        type="button"
                        className="card-chevron"
                        aria-expanded={openCards.has(r.id)}
                        aria-label={`${openCards.has(r.id) ? "Hide" : "Show"} details for ${r.name}`}
                        onClick={() => toggleCard(r.id)}
                      >
                        <ChevronDown className="h-5 w-5" />
                      </button>
                      </div>
                    </div>

                    <Expandable open={openCards.has(r.id)}>
                    {/* Contact and subscription information */}
                    <div className="grid grid-cols-1 gap-6 p-5 sm:p-6 lg:grid-cols-2">
                      <div>
                        <div className="mb-4 flex items-center gap-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                            <Building2 className="h-4 w-4" />
                          </div>
                          <h4 className="text-sm font-semibold text-slate-900">
                            Business & owner
                          </h4>
                        </div>

                        <div className="space-y-4 pl-1">
                          <div className="flex items-start gap-3">
                            <Mail className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                            <div className="min-w-0">
                              <p className="text-xs text-slate-500">
                                Owner email
                              </p>
                              <p className="mt-1 break-all text-sm font-medium text-slate-800">
                                {r.owner_email || "Not available"}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-start gap-3">
                            <Phone className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                            <div className="min-w-0">
                              <p className="text-xs text-slate-500">
                                Business mobile
                              </p>
                              <p className="mt-1 break-all text-sm font-medium text-slate-800">
                                {r.mobile_number || "Not provided"}
                              </p>
                            </div>
                          </div>

                          
<div className="flex flex-wrap gap-2 pt-1">
  {hasPhone ? (
    <>
      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#25D366] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#1fb85a] focus:outline-none focus:ring-4 focus:ring-emerald-100"
        title={`Message ${r.name} on WhatsApp`}
      >
        <MessageCircle className="h-4 w-4" />
        WhatsApp owner
      </a>

      <a
        href={`tel:+${phoneDigits}`}
        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-100"
        title={`Call ${r.name}`}
      >
        <Phone className="h-4 w-4" />
        Call
      </a>

      <button
        type="button"
        onClick={() => void sendWeeklyReport(r, phoneDigits)}
        className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-100"
        title={`Send ${r.name} their weekly report on WhatsApp`}
      >
        <Activity className="h-4 w-4" />
        Weekly report
      </button>
    </>
  ) : (
    <div className="flex items-start gap-2 rounded-xl border border-amber-100 bg-amber-50 p-3 text-xs leading-5 text-amber-800">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>
        No valid contact number. Use Edit details to add a mobile number.
      </span>
    </div>
  )}

  {r.instagram_url && isValidInstagramUrl(r.instagram_url) && (
    <a
      href={r.instagram_url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-10 items-center justify-center gap-2 rounded-xl border border-pink-200 bg-white px-4 py-2 text-sm font-semibold text-pink-700 shadow-sm transition hover:bg-pink-50 focus:outline-none focus:ring-4 focus:ring-pink-100"
      title={`Visit ${r.name} on Instagram`}
    >
      <Instagram className="h-4 w-4" />
      Instagram
    </a>
  )}
</div>

                        </div>
                      </div>

                      <div>
                        <div className="mb-4 flex items-center gap-2">
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
                            <CalendarClock className="h-4 w-4" />
                          </div>
                          <h4 className="text-sm font-semibold text-slate-900">
                            Subscription details
                          </h4>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                            <p className="text-xs text-slate-500">Current plan</p>
                            <p className="mt-1.5 break-words text-sm font-semibold text-slate-900">
                              {planName}
                            </p>
                          </div>

                          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                            <p className="text-xs text-slate-500">Plan status</p>
                            <p
                              className={`mt-1.5 text-sm font-semibold ${
                                planStatus === "Active"
                                  ? "text-emerald-700"
                                  : planStatus === "Expiring Soon"
                                    ? "text-amber-700"
                                    : planStatus === "Expired"
                                      ? "text-rose-700"
                                      : "text-slate-600"
                              }`}
                            >
                              {planStatus}
                            </p>
                          </div>

                          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                            <div className="flex items-center gap-1.5 text-slate-500">
                              <CalendarDays className="h-3.5 w-3.5" />
                              <p className="text-xs">Expires on</p>
                            </div>
                            <p className="mt-1.5 text-sm font-semibold text-slate-900">
                              {formatDate(r.plan_expires_at)}
                            </p>
                          </div>

                          <div className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5">
                            <div className="flex items-center gap-1.5 text-slate-500">
                              <Clock3 className="h-3.5 w-3.5" />
                              <p className="text-xs">Registered</p>
                            </div>
                            <p className="mt-1.5 text-sm font-semibold text-slate-900">
                              {formatDate(r.created_at)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                    {/* Activity statistics */}
                    <div className="border-y border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-6">
                      <div className="mb-3 flex items-center gap-2">
                        <Activity className="h-4 w-4 text-slate-500" />
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Business activity
                        </h4>
                      </div>

                      
<div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
  <div className="rounded-xl border border-slate-100 bg-white p-3 text-center sm:flex sm:items-center sm:gap-3 sm:p-4 sm:text-left">
    <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 sm:mx-0">
      <ScanLine className="h-4 w-4" />
    </div>
    <div className="mt-2 min-w-0 sm:mt-0">
      <p className="text-lg font-bold tabular-nums text-slate-900 sm:text-xl">
        <AnimatedNumber value={r.scans} />
      </p>
      <p className="text-xs text-slate-500">QR scans</p>
    </div>
  </div>

  <div className="rounded-xl border border-slate-100 bg-white p-3 text-center sm:flex sm:items-center sm:gap-3 sm:p-4 sm:text-left">
    <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600 sm:mx-0">
      <Copy className="h-4 w-4" />
    </div>
    <div className="mt-2 min-w-0 sm:mt-0">
      <p className="text-lg font-bold tabular-nums text-slate-900 sm:text-xl">
        <AnimatedNumber value={r.copies} />
      </p>
      <p className="text-xs text-slate-500">Reviews copied</p>
    </div>
  </div>

  <div className="rounded-xl border border-slate-100 bg-white p-3 text-center sm:flex sm:items-center sm:gap-3 sm:p-4 sm:text-left">
    <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 sm:mx-0">
      <MousePointerClick className="h-4 w-4" />
    </div>
    <div className="mt-2 min-w-0 sm:mt-0">
      <p className="text-lg font-bold tabular-nums text-slate-900 sm:text-xl">
        <AnimatedNumber value={r.clicks} />
      </p>
      <p className="text-xs text-slate-500">Google clicks</p>
    </div>
  </div>

  <div className="rounded-xl border border-slate-100 bg-white p-3 text-center sm:flex sm:items-center sm:gap-3 sm:p-4 sm:text-left">
    <div className="mx-auto flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700 sm:mx-0">
      <Percent className="h-4 w-4" />
    </div>
    <div className="mt-2 min-w-0 sm:mt-0">
      <p className="text-lg font-bold tabular-nums text-slate-900 sm:text-xl">
        <AnimatedNumber value={r.scans > 0 ? Math.round((r.clicks / r.scans) * 100) : 0} suffix="%" />
      </p>
      <p className="text-xs text-slate-500">Conversion</p>
    </div>
  </div>
</div>

                    </div>

                    {/* Card footer actions */}
                    <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                      <p className="text-xs text-slate-400">
                        Business ID: {r.id.slice(0, 8)}…
                      </p>

                      <div className="flex flex-wrap gap-2">



                        <a
                          href={`/r/${r.slug}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                          <ExternalLink className="h-4 w-4" />
                          Preview page
                        </a>

                        <Button
                          variant="outline"
                          className="h-9 rounded-xl border-slate-200"
                          onClick={() => setReviewsFor(r)}
                        >
                          <MessageCircle className="mr-2 h-4 w-4" />
                          Review mode
                        </Button>

                        <Button
                          variant="outline"
                          className="h-9 rounded-xl border-slate-200"
                          onClick={() => setEdit(r)}
                        >
                          <Pencil className="mr-2 h-4 w-4" />
                          Edit details
                        </Button>

                        <Button
                          variant="outline"
                          className="h-9 rounded-xl border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700"
                          onClick={() => setDel(r)}
                        >
                          <Trash2 className="mr-2 h-4 w-4" />
                          Delete
                        </Button>
                      </div>
                    </div>
                    </Expandable>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {/* Edit business dialog */}
      {edit && (
        <EditDialog
          row={edit}
          onClose={() => setEdit(null)}
          onSaved={() => {
            setEdit(null);
            void load();
          }}
        />
      )}

      <Dialog open={!!reviewsFor} onOpenChange={(open) => !open && setReviewsFor(null)}>
        <DialogContent className="dashboard-theme panel-dialog">
          <DialogHeader>
            <DialogTitle className="font-serif text-navy">
              Review mode: {reviewsFor?.name}
            </DialogTitle>
          </DialogHeader>
          <div className="max-h-[75vh] overflow-y-auto pr-1">
            {reviewsFor && <ReviewEditor businessId={reviewsFor.id} />}
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AlertDialog open={!!del} onOpenChange={(open) => !open && setDel(null)}>
        <AlertDialogContent className="dashboard-theme panel-dialog">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif text-navy">
              Delete {del?.name}?
            </AlertDialogTitle>
            <AlertDialogDescription>
              This removes the business, its words and all its stats. This
              can't be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-md">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => void confirmDelete()}
              className="rounded-md bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function EditDialog({
  row,
  onClose,
  onSaved,
}: {
  row: Row;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState(row.name);
  const [slug, setSlug] = useState(row.slug);
  const [url, setUrl] = useState(row.google_review_url);
  const [mobile, setMobile] = useState(row.mobile_number ?? "");
  const [instagramUrl, setInstagramUrl] = useState(row.instagram_url ?? "");
  // null until loaded, so saving never wipes a number that hasn't loaded yet.
  const [whatsapp, setWhatsapp] = useState<string | null>(null);

  useEffect(() => {
    void supabase
      .from("businesses")
      .select("whatsapp_number")
      .eq("id", row.id)
      .maybeSingle()
      .then(({ data }) => setWhatsapp(data?.whatsapp_number ?? ""));
  }, [row.id]);
  const [plan, setPlan] = useState<Plan>(row.plan as Plan);
  const [exp, setExp] = useState(row.plan_expires_at?.slice(0, 10) ?? "");
  const [busy, setBusy] = useState(false);

  async function save() {
    if (!exp) {
      toast.error("Please choose an expiry date.");
      return;
    }

    if (!name.trim()) {
      toast.error("Name is required.");
      return;
    }

    if (!SLUG_RE.test(slug)) {
      toast.error("Slug: lowercase letters, numbers and hyphens only.");
      return;
    }

    if (!isValidGoogleUrl(url)) {
      toast.error("Google link must be a valid supported Google review link.");
      return;
    }

    const cleanedMobile = mobile.trim();

    if (
      cleanedMobile &&
      (normalizePhone(cleanedMobile).length < 10 ||
        normalizePhone(cleanedMobile).length > 15)
    ) {
      toast.error("Please enter a valid mobile number.");
      return;
    }

    if (whatsapp?.trim() && !normalizeWhatsAppNumber(whatsapp)) {
      toast.error("Enter a valid WhatsApp number with country code.");
      return;
    }

    if (instagramUrl.trim() && !isValidInstagramUrl(instagramUrl)) {
      toast.error("Enter a valid Instagram profile URL.");
      return;
    }

    setBusy(true);

    const { data: free, error: slugError } = await supabase.rpc(
      "slug_available",
      { _slug: slug, _exclude: row.id },
    );

    if (slugError || !free) {
      setBusy(false);
      toast.error(
        slugError ? "Couldn't verify the page link." : "That slug is taken.",
      );
      return;
    }

    const { error } = await supabase
      .from("businesses")
      .update({
        name: name.trim(),
        slug,
        google_review_url: url.trim(),
        mobile_number: cleanedMobile || null,
        ...(whatsapp === null ? {} : { whatsapp_number: normalizeWhatsAppNumber(whatsapp) }),
        instagram_url: instagramUrl.trim() || null,
        plan,
        plan_expires_at: new Date(`${exp}T23:59:59`).toISOString(),
      })
      .eq("id", row.id);

    setBusy(false);

    if (error) {
      console.error("Business update failed:", error);
      toast.error("Couldn't save business changes.");
      return;
    }

    toast.success("Business updated");
    onSaved();
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="dashboard-theme panel-dialog">
        <DialogHeader>
          <DialogTitle className="font-serif text-navy">
            Edit business
          </DialogTitle>
        </DialogHeader>

        <div className="max-h-[75vh] space-y-4 overflow-y-auto pr-1">
          <label className="block text-sm font-medium">
            Shop name
            <input
              className="input-ivory mt-1"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Business name"
            />
          </label>

          <label className="block text-sm font-medium">
            Page link / slug
            <input
              className="input-ivory mt-1"
              value={slug}
              onChange={(e) => setSlug(e.target.value.toLowerCase())}
              placeholder="business-slug"
            />
          </label>

          <label className="block text-sm font-medium">
            Google review link
            <input
              className="input-ivory mt-1"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Google review link"
            />
          </label>

          <label className="block text-sm font-medium">
            Business mobile number
            <input
              className="input-ivory mt-1"
              type="tel"
              value={mobile}
              onChange={(e) => setMobile(e.target.value)}
              placeholder="e.g. +91 98765 43210"
            />
          </label>

          <label className="block text-sm font-medium">
            WhatsApp number (optional)
            <input
              className="input-ivory mt-1"
              type="tel"
              disabled={whatsapp === null}
              value={whatsapp ?? ""}
              onChange={(e) => setWhatsapp(e.target.value)}
              placeholder="e.g. +91 98765 43210"
            />
          </label>

          <label className="block text-sm font-medium">
            Instagram profile URL (optional)
            <input
              className="input-ivory mt-1"
              type="url"
              value={instagramUrl}
              onChange={(e) => setInstagramUrl(e.target.value)}
              placeholder="https://www.instagram.com/yourshop/"
            />
          </label>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <label className="text-sm font-medium">
              Plan
              <select
                className="input-ivory mt-1"
                value={plan}
                onChange={(e) => setPlan(e.target.value as Plan)}
              >
                {(Object.keys(PLAN_LABEL) as Plan[]).map((p) => (
                  <option key={p} value={p}>
                    {PLAN_LABEL[p]}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm font-medium">
              Expires on
              <input
                type="date"
                className="input-ivory mt-1"
                value={exp}
                onChange={(e) => setExp(e.target.value)}
              />
            </label>
          </div>

          <Button
            variant="ghost"
            className="btn-gold w-full"
            onClick={() => void save()}
            disabled={busy}
          >
            {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            {busy ? "Saving changes..." : "Save changes"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
