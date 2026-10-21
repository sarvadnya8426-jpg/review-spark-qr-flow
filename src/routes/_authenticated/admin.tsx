import { createFileRoute, redirect } from "@tanstack/react-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { ArrowUpDown, Download, ExternalLink, Pencil, Search, Trash2, Loader2, Store, ScanLine, Copy, MousePointerClick } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import "@/components/dashboard/panels.css";
import { Button } from "@/components/ui/button";
import { AppHeader } from "@/components/app-header";
import { Skeleton } from "@/components/brand";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { isValidGoogleUrl, SLUG_RE } from "@/lib/review";
import { isExpired, PLAN_LABEL, type Plan } from "@/lib/contact";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: async ({ context }) => {
    const { data } = await supabase.from("user_roles").select("role").eq("user_id", context.user.id).eq("role", "admin");
    if (!data?.length) throw redirect({ to: "/dashboard" });
  },
  head: () => ({ meta: [{ title: "Super Admin — Review Spark" }, { name: "description", content: "Manage Review Spark businesses, plans and platform activity." }, { property: "og:title", content: "Super Admin — Review Spark" }, { property: "og:description", content: "Business management and real platform activity for Review Spark administrators." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Admin,
});

type Row = { id: string; owner_email: string | null; slug: string; name: string; google_review_url: string; is_active: boolean; created_at: string; plan: string; plan_expires_at: string; scans: number; copies: number; clicks: number };
type SortKey = "name" | "owner_email" | "slug" | "scans" | "copies" | "clicks" | "is_active" | "created_at" | "plan" | "plan_expires_at";

function Admin() {
  const [rows, setRows] = useState<Row[] | null>(null);
  const [loadError, setLoadError] = useState(false);
  const [q, setQ] = useState("");
  const [sort, setSort] = useState<{ k: SortKey; dir: 1 | -1 }>({ k: "created_at", dir: -1 });
  const [edit, setEdit] = useState<Row | null>(null);
  const [del, setDel] = useState<Row | null>(null);

  const load = useCallback(async () => {
    setLoadError(false);
    const { data, error } = await supabase.rpc("admin_businesses_v2");
    if (error) { toast.error("Couldn't load businesses."); setLoadError(true); setRows([]); return; }
    setRows((data ?? []).map((r) => ({ ...r, scans: Number(r.scans), copies: Number(r.copies), clicks: Number(r.clicks) })));
  }, []);
  useEffect(() => { load(); }, [load]);

  const view = useMemo(() => {
    const s = q.toLowerCase();
    return (rows ?? [])
      .filter((r) => [r.name, r.slug, r.owner_email ?? ""].some((v) => v.toLowerCase().includes(s)))
      .sort((a, b) => {
        const x = a[sort.k] ?? "", y = b[sort.k] ?? "";
        return (x > y ? 1 : x < y ? -1 : 0) * sort.dir;
      });
  }, [rows, q, sort]);

  const totals = useMemo(() => (rows ?? []).reduce((t, r) => ({ b: t.b + 1, s: t.s + r.scans, c: t.c + r.copies, k: t.k + r.clicks }), { b: 0, s: 0, c: 0, k: 0 }), [rows]);

  async function toggle(r: Row) {
    const { error } = await supabase.from("businesses").update({ is_active: !r.is_active }).eq("id", r.id);
    if (error) { toast.error("Couldn't update status."); return; }
    toast.success(r.is_active ? "Business deactivated" : "Business activated");
    load();
  }
  async function confirmDelete() {
    if (!del) return;
    const { error } = await supabase.from("businesses").delete().eq("id", del.id);
    setDel(null);
    if (error) { toast.error("Couldn't delete."); return; }
    toast.success("Business deleted");
    load();
  }
  function exportCsv() {
    const head = ["Name", "Owner email", "Slug", "Scans", "Copies", "Google clicks", "Status", "Plan", "Expires", "Created"];
    const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const lines = [head, ...view.map((r) => [r.name, r.owner_email, r.slug, r.scans, r.copies, r.clicks, r.is_active ? "Active" : "Inactive", r.plan, r.plan_expires_at.slice(0, 10), r.created_at.slice(0, 10)])].map((l) => l.map(esc).join(","));
    const url = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/csv" }));
    const a = document.createElement("a"); a.href = url; a.download = "reviewspark-businesses.csv"; a.click(); URL.revokeObjectURL(url);
  }

  const Th = ({ k, children }: { k: SortKey; children: React.ReactNode }) => (
    <th className="px-3 py-3 text-left font-medium">
      <Button variant="ghost" className="inline-flex items-center gap-1 hover:text-navy" onClick={() => setSort({ k, dir: sort.k === k ? (-sort.dir as 1 | -1) : 1 })}>{children}<ArrowUpDown className="h-3 w-3" /></Button>
    </th>
  );

  return (
    <div className="dashboard-theme min-h-screen">
      <AppHeader panel="admin" />
      <main className="mx-auto max-w-7xl space-y-6 px-5 py-8">
        <div className="animate-fade-up"><p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Platform management</p><h1 className="text-4xl text-navy">Super Admin</h1><p className="mt-2 text-sm text-muted-foreground">Businesses, plans and review activity.</p></div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {([["Businesses", totals.b, Store], ["Scans", totals.s, ScanLine], ["Copies", totals.c, Copy], ["Google clicks", totals.k, MousePointerClick]] as const).map(([l, v, Icon], i) => (
            <div key={l} className="panel-stat card-premium animate-fade-up p-5" style={{ animationDelay: `${i * 60}ms` }}>
              <div className="mb-4 flex items-center justify-between gap-2"><p className="text-sm text-muted-foreground">{l}</p><Icon className="panel-stat-icon shrink-0" /></div>
              {rows ? <p className="mt-1 font-serif text-4xl text-navy">{v}</p> : <Skeleton className="mt-2 h-10 w-20" />}
            </div>
          ))}
        </div>
        <section id="businesses" className="panel-table border border-border rounded-lg bg-card">
          <div className="panel-table-tools"><div className="mb-4 flex items-center justify-between gap-3"><h2>All businesses</h2><span className="text-xs text-muted-foreground">{view.length} businesses</span></div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-48 flex-1"><Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" /><input className="input-ivory !pl-9" aria-label="Search businesses" placeholder="Search name, slug or email" value={q} onChange={(e) => setQ(e.target.value)} /></div>
            <Button variant="ghost" className="btn-gold" onClick={exportCsv}><Download className="h-4 w-4" />Export CSV</Button>
          </div>
          </div>
          <div className="overflow-x-auto">
            {loadError ? (
              <div role="alert" className="p-10 text-center"><Store className="mx-auto mb-3 h-8 w-8 text-muted-foreground" /><h2>Couldn't load businesses</h2><p className="mt-2 text-sm text-muted-foreground">Please try again to see current data.</p><Button className="btn-gold mt-4" onClick={load}>Try again</Button></div>
            ) : !rows ? (
              <div className="space-y-2">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-12" />)}</div>
            ) : view.length === 0 ? (
              <div className="py-12 text-center"><Store className="mx-auto mb-3 h-8 w-8 text-muted-foreground" /><h2>{q ? "No matching businesses" : "No businesses yet"}</h2><p className="mt-2 text-sm text-muted-foreground">{q ? "Try a different shop name, page link or email." : "Businesses will appear here when owners set up their shops."}</p>{q && <Button variant="outline" className="mt-4" onClick={() => setQ("")}>Clear search</Button>}</div>
            ) : (
              <table className="w-full text-sm">
                <thead className="text-muted-foreground"><tr className="border-b border-border">
                  <Th k="name">Name</Th><Th k="owner_email">Owner</Th><Th k="slug">Slug</Th><Th k="scans">Scans</Th><Th k="copies">Copies</Th><Th k="clicks">Clicks</Th><Th k="is_active">Status</Th><Th k="plan">Plan</Th><Th k="plan_expires_at">Expires</Th><Th k="created_at">Created</Th><th />
                </tr></thead>
                <tbody>
                  {view.map((r) => (
                    <tr key={r.id} className="border-b border-border/60 last:border-0">
                      <td className="px-3 py-3 font-medium text-navy">{r.name}</td>
                      <td className="px-3 py-3">{r.owner_email}</td>
                      <td className="px-3 py-3 text-muted-foreground">{r.slug}</td>
                      <td className="px-3 py-3">{r.scans}</td><td className="px-3 py-3">{r.copies}</td><td className="px-3 py-3">{r.clicks}</td>
                      <td className="px-3 py-3"><div className="flex items-center gap-2"><Switch checked={r.is_active} onCheckedChange={() => toggle(r)} aria-label={`Active status for ${r.name}`} /><span className="panel-status" data-active={r.is_active}>{r.is_active ? "Active" : "Off"}</span></div></td>
                      <td className="px-3 py-3">{PLAN_LABEL[r.plan as Plan] ?? r.plan}</td>
                      <td className="px-3 py-3"><div className="flex items-center gap-2 whitespace-nowrap">{new Date(r.plan_expires_at).toLocaleDateString()}{isExpired(r.plan_expires_at) && <span className="rounded-md bg-destructive px-2 py-0.5 text-xs font-semibold text-destructive-foreground">Expired</span>}</div></td>
                      <td className="px-3 py-3 text-muted-foreground">{new Date(r.created_at).toLocaleDateString()}</td>
                      <td className="px-3 py-3"><div className="flex gap-1">
                        <a href={`/r/${r.slug}`} target="_blank" rel="noreferrer" className="btn-outline !p-2" aria-label="Open page"><ExternalLink className="h-4 w-4" /></a>
                        <Button variant="ghost" className="btn-outline !p-2" onClick={() => setEdit(r)} aria-label={`Edit ${r.name}`} title="Edit business"><Pencil className="h-4 w-4" /></Button>
                        <Button variant="ghost" className="btn-outline !p-2 hover:text-destructive" onClick={() => setDel(r)} aria-label={`Delete ${r.name}`} title="Delete business"><Trash2 className="h-4 w-4" /></Button>
                      </div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </section>
      </main>

      {edit && <EditDialog row={edit} onClose={() => setEdit(null)} onSaved={() => { setEdit(null); load(); }} />}
      <AlertDialog open={!!del} onOpenChange={(o) => !o && setDel(null)}>
        <AlertDialogContent className="dashboard-theme panel-dialog">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-serif text-navy">Delete {del?.name}?</AlertDialogTitle>
            <AlertDialogDescription>This removes the business, its words and all its stats. This can't be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-md">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="rounded-md bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

function EditDialog({ row, onClose, onSaved }: { row: Row; onClose: () => void; onSaved: () => void }) {
  const [name, setName] = useState(row.name);
  const [slug, setSlug] = useState(row.slug);
  const [url, setUrl] = useState(row.google_review_url);
  const [plan, setPlan] = useState<Plan>(row.plan as Plan);
  const [exp, setExp] = useState(row.plan_expires_at.slice(0, 10));
  const [busy, setBusy] = useState(false);
  async function save() {
    if (!exp) { toast.error("Please choose an expiry date."); return; }
    if (!name.trim()) { toast.error("Name is required."); return; }
    if (!SLUG_RE.test(slug)) { toast.error("Slug: lowercase letters, numbers and hyphens only."); return; }
    if (!isValidGoogleUrl(url)) { toast.error("Google link must start with https://g.page/, https://search.google.com/ or https://maps.app.goo.gl/"); return; }
    setBusy(true);
    const { data: free } = await supabase.rpc("slug_available", { _slug: slug, _exclude: row.id });
    if (!free) { setBusy(false); { toast.error("That slug is taken."); return; } }
    const { error } = await supabase.from("businesses").update({ name: name.trim(), slug, google_review_url: url.trim(), plan, plan_expires_at: new Date(`${exp}T23:59:59`).toISOString() }).eq("id", row.id);
    setBusy(false);
    if (error) { toast.error("Couldn't save."); return; }
    toast.success("Business updated");
    onSaved();
  }
  return (
    <Dialog open onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="dashboard-theme panel-dialog">
        <DialogHeader><DialogTitle className="font-serif text-navy">Edit business</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <label className="block text-sm font-medium">Shop name<input className="input-ivory mt-1" value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" /></label>
          <label className="block text-sm font-medium">Page link<input className="input-ivory mt-1" value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase())} placeholder="slug" /></label>
          <label className="block text-sm font-medium">Google review link<input className="input-ivory mt-1" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Google review link" /></label>
          <div className="grid grid-cols-2 gap-3">
            <label className="text-sm">Plan
              <select className="input-ivory mt-1" value={plan} onChange={(e) => setPlan(e.target.value as Plan)}>
                {(Object.keys(PLAN_LABEL) as Plan[]).map((p) => <option key={p} value={p}>{PLAN_LABEL[p]}</option>)}
              </select>
            </label>
            <label className="text-sm">Expires on
              <input type="date" className="input-ivory mt-1" value={exp} onChange={(e) => setExp(e.target.value)} />
            </label>
          </div>
          <Button variant="ghost" className="btn-gold w-full" onClick={save} disabled={busy}>{busy && <Loader2 className="h-4 w-4 animate-spin" />}Save</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
