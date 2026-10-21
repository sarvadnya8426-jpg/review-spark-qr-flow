import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { Check, Copy, Download, ExternalLink, Info, Loader2, Plus, Trash2, Store, Printer, MessageCircle, Mail, Crown, ScanLine, MousePointerClick, TrendingUp } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import "@/components/dashboard/panels.css";
import { Button } from "@/components/ui/button";
import { AppHeader } from "@/components/app-header";
import { Skeleton, HonestFooter } from "@/components/brand";
import { isValidGoogleUrl, slugify, SLUG_RE } from "@/lib/review";
import { CONTACT, daysLeft, isExpired, PLAN_LABEL, type Plan } from "@/lib/contact";
import {
  downloadDataUrl,
  qrCardDataUrl,
  qrDataUrl,
  QR_CARD_TEMPLATES,
  type QrCardTemplate,
} from "@/lib/qr";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Business Dashboard — Review Spark" }, { name: "description", content: "Manage your shop, review words, QR code and review activity with Review Spark." }, { property: "og:title", content: "Business Dashboard — Review Spark" }, { property: "og:description", content: "Your shop details, review activity and QR tools in one workspace." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Dashboard,
});

type Biz = Tables<"businesses">;
type Tag = Tables<"tags">;
type Ev = Pick<Tables<"events">, "type" | "created_at">;

const flag = (id: string, k: string) => typeof window !== "undefined" && localStorage.getItem(`rb:${id}:${k}`) === "1";
const setFlag = (id: string, k: string) => localStorage.setItem(`rb:${id}:${k}`, "1");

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
    const { data: b, error: businessError } = await supabase.from("businesses").select("*").eq("owner_id", user.id).maybeSingle();
    if (businessError) { setLoadError(true); setLoading(false); return; }
    setBiz(b);
    const tagQ = supabase.from("tags").select("*").order("sort_order");
    const { data: t, error: tagError } = b ? await tagQ.or(`business_id.is.null,business_id.eq.${b.id}`) : await tagQ.is("business_id", null);
    if (tagError) { setLoadError(true); setLoading(false); return; }
    setTags(t ?? []);
    if (b) {
      const since = new Date(Date.now() - 30 * 864e5).toISOString();
      const { data: e, error: eventError } = await supabase.from("events").select("type,created_at").eq("business_id", b.id).gte("created_at", since).limit(10000);
      if (eventError) { setLoadError(true); setLoading(false); return; }
      setEvents(e ?? []);
    }
    setLoading(false);
  }, [user.id]);
  useEffect(() => { load(); }, [load]);

  const link = biz && typeof window !== "undefined" ? `${window.location.origin}/r/${biz.slug}` : "";
  const scans = events.filter((e) => e.type === "scan").length;
  const steps = biz
    ? [
        { label: "Add shop details", done: !!biz.google_review_url },
        { label: "Choose words", done: flag(biz.id, "words") || biz.hidden_tag_ids.length > 0 || tags.some((t) => t.business_id) },
        { label: "Download QR", done: flag(biz.id, "qr") },
        { label: "Test your page", done: flag(biz.id, "test") || scans > 0 },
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
          <div><p className="mb-2 text-xs font-semibold uppercase tracking-normal text-muted-foreground">Business workspace</p>
          <h1 className="text-4xl text-navy">{biz ? biz.name : "Welcome to Review Spark"}</h1>
          <p className="mt-1 text-muted-foreground">{biz ? "Here's how your review page is doing." : "Let's set up your shop in a few minutes."}</p></div>
          {biz && <span className="panel-status" data-active={biz.is_active}>{biz.is_active ? "Review page active" : "Review page inactive"}</span>}
        </div>
        {loadError ? (
          <div role="alert" className="border border-border rounded-lg bg-card p-8 text-center"><Store className="mx-auto mb-3 h-8 w-8 text-muted-foreground" /><h2>Couldn't load your workspace</h2><p className="mt-2 text-sm text-muted-foreground">Your shop details are safe. Please try again.</p><Button className="btn-gold mt-4" onClick={load}>Try again</Button></div>
        ) : loading ? (
          <div className="grid gap-6 md:grid-cols-2"><Skeleton className="h-64" /><Skeleton className="h-64" /><Skeleton className="h-48 md:col-span-2" /></div>
        ) : (
          <>
           {!steps.every((step) => step.done) && (
  <Checklist steps={steps} />
)}
            {biz && <PlanCard biz={biz} />}
            {biz && <Stats events={events} />}
            <div className="grid gap-6 lg:grid-cols-2">
              <ShopForm biz={biz} userId={user.id} onSaved={load} />
              {biz ? (
                <QrPanel biz={biz} link={link} onAction={(k) => { setFlag(biz.id, k); rerender(); }} />
              ) : (
                <div className="card-premium grid place-items-center p-10 text-center">
                  <div><Store className="mx-auto h-10 w-10 text-gold" /><p className="mt-3 text-muted-foreground">Save your shop details to get your QR code.</p></div>
                </div>
              )}
            </div>
            {biz && <WordsPanel biz={biz} tags={tags} onChange={load} onSaved={() => { setFlag(biz.id, "words"); rerender(); }} />}
          </>
        )}
        <HonestFooter />
      </main>
    </div>
  );
}

function Checklist({ steps }: { steps: { label: string; done: boolean }[] }) {
  const done = steps.filter((s) => s.done).length;
  return (
    <section className="animate-fade-up border-b border-border pb-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl text-navy">Getting started</h2>
        <span className="text-sm text-muted-foreground">{done}/{steps.length} done</span>
      </div>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full btn-gold !p-0 transition-all" style={{ width: `${(done / steps.length) * 100}%` }} /></div>
      <ol className="mt-5 grid gap-3 sm:grid-cols-4">
        {steps.map((s, i) => (
          <li key={s.label} className="flex items-center gap-3">
            <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-sm font-semibold ${s.done ? "btn-gold !p-0" : "border border-border text-muted-foreground"}`}>{s.done ? <Check className="h-4 w-4" /> : i + 1}</span>
            <span className={s.done ? "text-navy line-through decoration-gold/60" : "text-ink"}>{s.label}</span>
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
    <section id="plan" className="animate-fade-up border-y border-border flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        <span className="grid h-12 w-12 place-items-center rounded-2xl bg-navy text-gold-light"><Crown className="h-6 w-6" /></span>
        <div>
          <p className="text-sm text-muted-foreground">Your plan</p>
          <p className="font-serif text-2xl text-navy">{PLAN_LABEL[biz.plan as Plan] ?? biz.plan}</p>
          <p className={`text-sm ${expired ? "text-destructive" : "text-muted-foreground"}`}>{expired ? "Expired — contact us to renew" : `${left} day${left === 1 ? "" : "s"} left`}</p>
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        <a className="btn-gold" href={CONTACT.whatsapp} target="_blank" rel="noreferrer"><MessageCircle className="h-4 w-4" />Contact on WhatsApp</a>
        <a className="btn-outline" href={CONTACT.email}><Mail className="h-4 w-4" />Email us</a>
      </div>
    </section>
  );
}

function Stats({ events }: { events: Ev[] }) {
  const [days, setDays] = useState<7 | 30>(7);
  const s = useMemo(() => {
    const since = Date.now() - days * 864e5;
    const f = events.filter((e) => new Date(e.created_at).getTime() >= since);
    const c = (t: string) => f.filter((e) => e.type === t).length;
    return { scan: c("scan"), copy: c("copy"), click: c("google_click") };
  }, [events, days]);
  const conv = s.scan ? Math.round((s.click / s.scan) * 100) : 0;
  const cards = [["Scans", s.scan, ScanLine], ["Copies", s.copy, Copy], ["Google clicks", s.click, MousePointerClick], ["Conversion", `${conv}%`, TrendingUp]] as const;
  return (
    <section id="activity">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-xl text-navy">Your numbers</h2>
        <div className="rounded-full bg-muted p-1 text-sm">
          {([7, 30] as const).map((d) => (
            <Button variant="ghost" aria-pressed={days === d} key={d} onClick={() => setDays(d)} className={`rounded-full px-4 py-1.5 transition-all ${days === d ? "bg-card text-navy shadow" : "text-muted-foreground"}`}>{d} days</Button>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {cards.map(([l, v, Icon], i) => (
          <div key={l} className="panel-stat card-premium animate-fade-up p-5" style={{ animationDelay: `${i * 60}ms` }}>
            <div className="mb-4 flex items-center justify-between gap-2"><p className="text-sm text-muted-foreground">{l}</p><Icon className="panel-stat-icon shrink-0" /></div>
            <p className="mt-1 font-serif text-4xl text-navy">{v}</p>
          </div>
        ))}
      </div>
      <p className="mt-2 text-xs text-muted-foreground">Conversion = Google clicks ÷ scans.</p>
    </section>
  );
}

function ShopForm({ biz, userId, onSaved }: { biz: Biz | null; userId: string; onSaved: () => void }) {
  const [name, setName] = useState(biz?.name ?? "");
  const [slug, setSlug] = useState(biz?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(!!biz);
  const [url, setUrl] = useState(biz?.google_review_url ?? "");
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<"name" | "slug" | "url", string>>>({});

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const errs: Partial<Record<"name" | "slug" | "url", string>> = {};
    if (!name.trim()) errs.name = "Please enter your shop name.";
    if (!SLUG_RE.test(slug)) errs.slug = "Use lowercase letters, numbers and hyphens only.";
    if (!isValidGoogleUrl(url)) errs.url = "Link must start with https://g.page/, https://search.google.com/ or https://maps.app.goo.gl/";
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setBusy(true);
    const { data: free } = await supabase.rpc("slug_available", { _slug: slug, ...(biz ? { _exclude: biz.id } : {}) });
    if (!free) { setBusy(false); setErrors({ slug: "This link name is taken. Try another." }); return; }
    const row = { name: name.trim(), slug, google_review_url: url.trim() };
    const { error } = biz
      ? await supabase.from("businesses").update(row).eq("id", biz.id)
      : await supabase.from("businesses").insert({ ...row, owner_id: userId });
    setBusy(false);
    if (error) { toast.error("Couldn't save. Please try again."); return; }
    toast.success("Shop details saved");
    onSaved();
  }

  return (
    <form id="shop-details" onSubmit={save} className="card-premium animate-fade-up space-y-4 p-6">
      <h2 className="text-xl text-navy">Shop details</h2>
      <Field label="Shop name" error={errors.name}>
        <input className="input-ivory" value={name} onChange={(e) => { setName(e.target.value); if (!slugTouched) setSlug(slugify(e.target.value)); }} placeholder="Sharma General Store" />
      </Field>
      <Field label="Page link" error={errors.slug}>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">/r/</span>
          <input className="input-ivory" value={slug} onChange={(e) => { setSlugTouched(true); setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "")); }} placeholder="sharma-general-store" />
        </div>
      </Field>
      <Field label="Google review link" error={errors.url}>
        <input className="input-ivory" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://g.page/r/..." />
        <p className="mt-2 flex gap-2 rounded-xl bg-muted p-3 text-xs text-muted-foreground">
          <Info className="h-4 w-4 shrink-0 text-gold" />
          Where to find it: open Google Business Profile (search your shop on Google while signed in) → “Ask for reviews” or “Share review form” → copy the link.
        </p>
      </Field>
      <Button variant="ghost" type="submit" className="btn-gold" disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}Save details</Button>
    </form>
  );
}

function Field({ label, error, children }: { label: string; error?: string | undefined; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-sm font-medium"><span className="mb-1.5 block">{label}</span>
      {children}</label>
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
  onAction: (k: string) => void;
}) {
  const [qr, setQr] = useState("");
  const [showTemplates, setShowTemplates] = useState(false);
  const [selected, setSelected] = useState<QrCardTemplate>("premium-gold");
  const [previews, setPreviews] = useState<Partial<Record<QrCardTemplate, string>>>({});
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    let cancelled = false;

    qrDataUrl(link).then((url) => {
      if (!cancelled) setQr(url);
    }).catch(() => {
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
            const url = await qrCardDataUrl(biz.name, link, template.id);
            return [template.id, url] as const;
          }),
        );

        if (!cancelled) {
          setPreviews(Object.fromEntries(entries));
        }
      } catch {
        if (!cancelled) toast.error("Couldn't create card previews.");
      }
    }

    void makePreviews();

    return () => {
      cancelled = true;
    };
  }, [showTemplates, biz.name, link]);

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
        (await qrCardDataUrl(biz.name, link, selected));

      downloadDataUrl(image, `${biz.slug}-${selected}-qr-card.png`);
      onAction("qr");
      setShowTemplates(false);
      toast.success(`${QR_CARD_TEMPLATES.find((t) => t.id === selected)?.name} card downloaded`);
    } catch {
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
              onClick={copyLink}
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
                  Select a design for {biz.name}. Your QR code links to your review page.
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
                      <p className="font-semibold text-foreground">{template.name}</p>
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
                onClick={downloadSelected}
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


function WordsPanel({ biz, tags, onChange, onSaved }: { biz: Biz; tags: Tag[]; onChange: () => void; onSaved: () => void }) {
  const defaults = tags.filter((t) => !t.business_id);
  const custom = tags.filter((t) => t.business_id);
  const [hidden, setHidden] = useState<string[]>(biz.hidden_tag_ids);
  const [en, setEn] = useState(""), [hi, setHi] = useState(""), [mr, setMr] = useState("");
  const [busy, setBusy] = useState(false);

  async function saveWords() {
    setBusy(true);
    const { error } = await supabase.from("businesses").update({ hidden_tag_ids: hidden }).eq("id", biz.id);
    setBusy(false);
    if (error) { toast.error("Couldn't save words."); return; }
    toast.success("Words saved");
    onSaved(); onChange();
  }
  async function addWord(e: React.FormEvent) {
    e.preventDefault();
    if (!en.trim()) { toast.error("English word is required."); return; }
    const { error } = await supabase.from("tags").insert({ business_id: biz.id, label_en: en.trim(), label_hi: hi.trim() || null, label_mr: mr.trim() || null, sort_order: 100 + custom.length });
    if (error) { toast.error("Couldn't add word."); return; }
    setEn(""); setHi(""); setMr("");
    toast.success("Word added"); onSaved(); onChange();
  }
  async function remove(id: string) {
    const { error } = await supabase.from("tags").delete().eq("id", id);
    if (error) { toast.error("Couldn't remove word."); return; }
    toast.success("Word removed"); onChange();
  }

  return (
    <section id="words" className="animate-fade-up border-t border-border pt-6">
      <h2 className="text-xl text-navy">Choose words</h2>
      <p className="text-sm text-muted-foreground">Tap to show or hide words on your page.</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {defaults.map((t, i) => {
          const on = !hidden.includes(t.id);
          return (
            <Button variant="ghost" key={t.id} aria-pressed={on} data-selected={on} className="chip animate-chip" style={{ animationDelay: `${i * 30}ms` }}
              onClick={() => setHidden(on ? [...hidden, t.id] : hidden.filter((h) => h !== t.id))}>
              {on && <Check className="h-3.5 w-3.5" />}{t.label_en}
            </Button>
          );
        })}
      </div>
      <Button variant="ghost" className="btn-gold mt-4" onClick={saveWords} disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}Save words</Button>

      <h3 className="mt-8 text-lg text-navy">Your own words</h3>
      {custom.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">No custom words yet — add something special about your shop.</p>
      ) : (
        <ul className="mt-3 flex flex-wrap gap-2">
          {custom.map((t) => (
            <li key={t.id} className="chip" data-selected="true">
              {t.label_en}{t.label_hi && <span lang="hi" className="opacity-70">· {t.label_hi}</span>}{t.label_mr && <span lang="mr" className="opacity-70">· {t.label_mr}</span>}
              <Button variant="ghost" onClick={() => remove(t.id)} aria-label={`Remove ${t.label_en}`} className="ml-1 hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></Button>
            </li>
          ))}
        </ul>
      )}
      <form onSubmit={addWord} className="mt-4 grid gap-2 sm:grid-cols-[1fr_1fr_1fr_auto]">
        <input className="input-ivory" aria-label="English custom word" placeholder="English (required)" value={en} onChange={(e) => setEn(e.target.value)} />
        <input className="input-ivory" lang="hi" aria-label="Hindi custom word" placeholder="हिंदी (optional)" value={hi} onChange={(e) => setHi(e.target.value)} />
        <input className="input-ivory" lang="mr" aria-label="Marathi custom word" placeholder="मराठी (optional)" value={mr} onChange={(e) => setMr(e.target.value)} />
        <Button variant="ghost" type="submit" className="btn-outline"><Plus className="h-4 w-4" />Add</Button>
      </form>
    </section>
  );
}
